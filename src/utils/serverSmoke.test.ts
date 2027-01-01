import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Guards the two failures that made the downloaded app look broken:
// the static root not being served, and the service worker / manifest missing from the build.
const root = process.cwd();
const serverBundle = path.join(root, 'server.mjs');
const distIndex = path.join(root, 'dist', 'index.html');

async function waitForHealth(port: number, timeoutMs = 20000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/health`);
      if (res.ok) return;
    } catch {
      // server not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('server did not become healthy in time');
}

test('production server serves the app shell, the service worker and the API', async (t) => {
  if (!fs.existsSync(distIndex)) {
    t.skip('dist/ is not built - run `npm run build` first');
    return;
  }
  const serverSrc = path.join(root, 'server.ts');
  const bundleIsStale =
    !fs.existsSync(serverBundle) ||
    (fs.existsSync(serverSrc) && fs.statSync(serverSrc).mtimeMs > fs.statSync(serverBundle).mtimeMs);
  if (bundleIsStale) {
    execFileSync('npm', ['run', 'build:server'], { cwd: root, stdio: 'ignore' });
  }

  const port = 3900 + Math.floor(Math.random() * 90);
  const child = spawn(process.execPath, [serverBundle], {
    cwd: root,
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port) },
    stdio: 'ignore',
  });

  try {
    await waitForHealth(port);

    const health = await (await fetch(`http://127.0.0.1:${port}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.ok(health.version, 'health reports the app version');

    for (const asset of ['/', '/sw.js', '/manifest.webmanifest', '/registerSW.js', '/apple-touch-icon.png']) {
      const res = await fetch(`http://127.0.0.1:${port}${asset}`);
      assert.equal(res.status, 200, `${asset} must be served from the packaged layout`);
    }

    const shell = await (await fetch(`http://127.0.0.1:${port}/`)).text();
    assert.match(shell, /<div id="root">/, 'the app shell is served, not a 404 page');
  } finally {
    child.kill('SIGKILL');
  }
});
