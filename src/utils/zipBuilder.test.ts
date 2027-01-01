import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { buildZipArchive, computeCrc32 } from './zipBuilder';

function parseZipEntries(zipBuf: Buffer): Array<{ name: string; data: Buffer }> {
  const results: Array<{ name: string; data: Buffer }> = [];
  let cursor = 0;
  while (cursor + 30 <= zipBuf.length && zipBuf.readUInt32LE(cursor) === 0x04034b50) {
    const method = zipBuf.readUInt16LE(cursor + 8);
    const expectedCrc = zipBuf.readUInt32LE(cursor + 14);
    const compSize = zipBuf.readUInt32LE(cursor + 18);
    const uncompSize = zipBuf.readUInt32LE(cursor + 22);
    const nameLen = zipBuf.readUInt16LE(cursor + 26);
    const extraLen = zipBuf.readUInt16LE(cursor + 28);
    const nameStart = cursor + 30;
    const name = zipBuf.subarray(nameStart, nameStart + nameLen).toString('utf8');
    const dataStart = nameStart + nameLen + extraLen;
    const payload = zipBuf.subarray(dataStart, dataStart + compSize);
    const data = method === 8 ? zlib.inflateRawSync(payload) : Buffer.from(payload);

    assert.equal(data.length, uncompSize);
    assert.equal(computeCrc32(data), expectedCrc);

    results.push({ name, data });
    cursor = dataStart + compSize;
  }
  return results;
}

test('computeCrc32 matches IEEE 802.3 standard test vector', () => {
  assert.equal(computeCrc32(Buffer.from('123456789', 'ascii')), 0xcbf43926);
  assert.equal(computeCrc32(Buffer.alloc(0)), 0x00000000);
});

test('buildZipArchive packages text, binary, and empty entries with valid PKZIP structure', () => {
  const repeatedText = 'NUSA Dynamic Notch for Windows 11\n'.repeat(25);
  const binaryIcon = Buffer.from([0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x10, 0x10, 0xff, 0xaa]);

  const archive = buildZipArchive(
    [
      { name: 'README.txt', data: repeatedText },
      { name: '/icons\\nusa-icon.ico', data: binaryIcon },
      { name: 'empty.txt', data: '' },
    ],
    new Date('2026-11-22T15:00:00Z'),
  );

  // Local file header magic at start, EOCD magic at end
  assert.equal(archive.readUInt32LE(0), 0x04034b50);
  assert.equal(archive.readUInt32LE(archive.length - 22), 0x06054b50);
  assert.equal(archive.readUInt16LE(archive.length - 12), 3);

  const parsed = parseZipEntries(archive);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].name, 'README.txt');
  assert.equal(parsed[0].data.toString('utf8'), repeatedText);
  assert.equal(parsed[1].name, 'icons/nusa-icon.ico');
  assert.deepEqual(parsed[1].data, binaryIcon);
  assert.equal(parsed[2].name, 'empty.txt');
  assert.equal(parsed[2].data.length, 0);
});
