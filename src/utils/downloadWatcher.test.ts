import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DownloadWatcher, computePercent, displayName, isPartialName } from './downloadWatcher';

test('browser partial files are recognised and shown without their suffix', () => {
  assert.equal(isPartialName('film.mp4.crdownload'), true);
  assert.equal(isPartialName('film.mp4'), false);
  assert.equal(displayName('film.mp4.crdownload'), 'film.mp4');
  assert.equal(displayName('film.mp4'), 'film.mp4');
});

test('percent is only reported when the total is known', () => {
  assert.equal(computePercent(50, 100), 50);
  assert.equal(computePercent(50, null), null);
  assert.equal(computePercent(50, 0), null);
  assert.equal(computePercent(150, 100), 100);
});

test('the watcher reports a growing file as downloading, then done', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nusa-dl-'));
  const file = path.join(dir, 'setup.zip.crdownload');
  fs.writeFileSync(file, Buffer.alloc(1000));
  const watcher = new DownloadWatcher({ folders: [dir], stableMs: 500, keepDoneMs: 5000 });

  const first = watcher.scan();
  assert.equal(first.length, 1);
  assert.equal(first[0].name, 'setup.zip');
  assert.equal(first[0].state, 'downloading');
  assert.equal(first[0].percent, null);

  fs.appendFileSync(file, Buffer.alloc(1000));
  const second = watcher.scan();
  assert.equal(second[0].bytes, 2000);
  assert.equal(second[0].state, 'downloading');

  // No growth for longer than the stability window: the download is finished.
  const third = watcher.scan(Date.now() + 5000);
  assert.equal(third[0].state, 'done');

  // And it disappears once the done state has been shown long enough.
  const fourth = watcher.scan(Date.now() + 20000);
  assert.equal(fourth.length, 0);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a known total turns into a real percentage', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nusa-dl2-'));
  fs.writeFileSync(path.join(dir, 'app.zip'), Buffer.alloc(250));
  const watcher = new DownloadWatcher({ folders: [dir] });
  watcher.trackTotal('app.zip', 1000);
  const items = watcher.scan();
  assert.equal(items[0].percent, 25);
  fs.rmSync(dir, { recursive: true, force: true });
});
