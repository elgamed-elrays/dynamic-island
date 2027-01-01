import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCpuPercent,
  findRunningGame,
  parsePsList,
  parseTasklistCsv,
} from './systemPerformance';

test('parseTasklistCsv reads name and pid and skips the INFO line', () => {
  const raw = [
    '"System Idle Process","0","Services","0","8 K"',
    '"cs2.exe","4211","Console","1","1,204,332 K"',
    'INFO: No tasks are running which match the specified criteria.',
  ].join('\r\n');
  const parsed = parseTasklistCsv(raw);
  assert.deepEqual(parsed[0], { name: 'System Idle Process', pid: 0 });
  assert.deepEqual(parsed[1], { name: 'cs2.exe', pid: 4211 });
  assert.equal(parsed.length, 2);
});

test('parsePsList reads the comm and pid columns', () => {
  const parsed = parsePsList('node 120\ncs2 4311\nbash 88\n');
  assert.deepEqual(parsed, [
    { name: 'node', pid: 120 },
    { name: 'cs2', pid: 4311 },
    { name: 'bash', pid: 88 },
  ]);
});

test('findRunningGame matches a known executable case-insensitively', () => {
  const processes = [
    { name: 'chrome.exe', pid: 1 },
    { name: 'CS2.EXE', pid: 2 },
  ];
  assert.deepEqual(findRunningGame(processes), { name: 'CS2.EXE', pid: 2 });
});

test('findRunningGame ignores a process that only looks similar', () => {
  const processes = [
    { name: 'cs2-launcher.exe', pid: 3 },
    { name: 'notagame.exe', pid: 4 },
  ];
  assert.equal(findRunningGame(processes), null);
});

test('computeCpuPercent measures the busy share between two samples', () => {
  const previous = [
    { idle: 100, total: 200 },
    { idle: 100, total: 200 },
  ];
  const current = [
    { idle: 120, total: 300 },
    { idle: 120, total: 300 },
  ];
  // 40 idle out of 200 total -> 80% busy
  assert.equal(computeCpuPercent(previous, current), 80);
});

test('computeCpuPercent returns null when the samples do not line up', () => {
  assert.equal(computeCpuPercent([], [{ idle: 1, total: 2 }]), null);
  assert.equal(computeCpuPercent([{ idle: 1, total: 2 }], [{ idle: 1, total: 2 }]), null);
});
