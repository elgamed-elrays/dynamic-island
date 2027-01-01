import test from 'node:test';
import assert from 'node:assert/strict';
import { previewOf, pushClipboardEntry, type ClipboardItem } from './clipboardWatcher';

test('newest copy comes first, duplicates move to the top', () => {
  let entries: ClipboardItem[] = [];
  entries = pushClipboardEntry(entries, 'first', 1000);
  entries = pushClipboardEntry(entries, 'second', 2000);
  assert.deepEqual(entries.map((e) => e.text), ['second', 'first']);
  entries = pushClipboardEntry(entries, 'first', 3000);
  assert.deepEqual(entries.map((e) => e.text), ['first', 'second']);
});

test('blank copies are ignored and the list is capped', () => {
  let entries: ClipboardItem[] = [];
  entries = pushClipboardEntry(entries, '   ', 1000);
  assert.equal(entries.length, 0);
  for (let i = 0; i < 40; i += 1) entries = pushClipboardEntry(entries, `item ${i}`, 1000 + i);
  assert.equal(entries.length, 30);
  assert.equal(entries[0].text, 'item 39');
});

test('preview collapses whitespace and trims long text', () => {
  assert.equal(previewOf('  hello\n\n  world  '), 'hello world');
  assert.equal(previewOf('x'.repeat(120)).length, 90);
});
