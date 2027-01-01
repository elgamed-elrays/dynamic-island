import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  generateBuildExeBat,
  generateElectronInstallBat,
  generateElectronMainCjs,
  generateElectronPackageJson,
  generateElectronPreloadCjs,
  generateElectronSelfExtractingCmd,
  generateUninstallBat,
} from './electronDesktopPackage';
import { buildZipArchive } from './zipBuilder';

test('generateElectronPackageJson produces valid JSON with Electron 33 and portable exe build config', () => {
  const pkg = JSON.parse(generateElectronPackageJson());
  assert.equal(pkg.main, 'electron-main.cjs');
  assert.ok(pkg.devDependencies.electron, 'must include electron dependency');
  assert.equal(pkg.build.win.icon, 'app/nusa-icon.ico');
  assert.ok(Array.isArray(pkg.build.files) && pkg.build.files.includes('app/**/*'));
});

test('generateElectronMainCjs and generateElectronPreloadCjs pass real node --check syntax validation', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nusa-electron-test-'));
  try {
    const mainPath = path.join(tmpDir, 'electron-main.cjs');
    const preloadPath = path.join(tmpDir, 'preload.cjs');
    const mainSrc = generateElectronMainCjs();
    const preloadSrc = generateElectronPreloadCjs();

    fs.writeFileSync(mainPath, mainSrc, 'utf8');
    fs.writeFileSync(preloadPath, preloadSrc, 'utf8');

    // Syntax check both generated CommonJS files with real Node.js parser
    execFileSync(process.execPath, ['--check', mainPath], { stdio: 'pipe' });
    execFileSync(process.execPath, ['--check', preloadPath], { stdio: 'pipe' });

    assert.ok(mainSrc.includes('transparent: true'));
    assert.ok(mainSrc.includes('frame: false'));
    assert.ok(mainSrc.includes('setIgnoreMouseEvents'));
    assert.ok(mainSrc.includes('requestSingleInstanceLock'));
    assert.ok(mainSrc.includes('/?notch=1&transparent=1&electron=1'));
    assert.ok(mainSrc.includes("server.listen(0, '127.0.0.1'"));
    assert.ok(mainSrc.includes('/api/prayer-times'));
    assert.ok(mainSrc.includes('/api/adhan-audio'));
    assert.ok(!mainSrc.includes('localhost:3000'));

    assert.ok(preloadSrc.includes("contextBridge.exposeInMainWorld('nusaElectron'"));
    assert.ok(preloadSrc.includes('nusa:ignore-mouse'));
    assert.ok(preloadSrc.includes('nusa:modal-mode'));
    assert.ok(preloadSrc.includes('nusa:media-key'));
    assert.ok(preloadSrc.includes('nusa:open-settings'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Electron installer, EXE builder, uninstaller, and self-extracting CMD round-trip cleanly', () => {
  const installBat = generateElectronInstallBat();
  assert.ok(installBat.includes('where node'));
  assert.ok(installBat.includes('winget install -e --id OpenJS.NodeJS.LTS'));
  assert.ok(installBat.includes('call npm install --no-audit --no-fund'));
  assert.ok(installBat.includes('electron.exe'));
  assert.ok(installBat.includes('NUSA.lnk'));

  const buildBat = generateBuildExeBat();
  assert.ok(buildBat.includes('electron-builder --win portable --x64'));

  const uninstallBat = generateUninstallBat();
  assert.ok(uninstallBat.includes('NUSA-Desktop'));
  assert.ok(uninstallBat.includes('NUSA.lnk'));

  const sampleZip = buildZipArchive([
    { name: 'package.json', data: Buffer.from(generateElectronPackageJson(), 'utf8') },
    { name: 'electron-main.cjs', data: Buffer.from(generateElectronMainCjs(), 'utf8') },
  ]);
  const selfCmd = generateElectronSelfExtractingCmd(sampleZip);
  const marker = '\r\n:::NUSA_ELECTRON_ZIP_BASE64:::\r\n';
  const exitIdx = selfCmd.indexOf('exit /b 0');
  const markerIdx = selfCmd.indexOf(marker);
  assert.ok(exitIdx > 0 && markerIdx > exitIdx);
  const decoded = Buffer.from(selfCmd.slice(markerIdx + marker.length).replace(/\r?\n/g, '').trim(), 'base64');
  assert.deepEqual(decoded, sampleZip);
});
