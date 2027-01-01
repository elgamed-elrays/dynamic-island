import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSelfExtractingBundleCmd,
  generateWindowsDesktopHostScript,
  generateZipFolderInstallerCmd,
} from './windowsDesktopHost';
import { buildZipArchive } from './zipBuilder';

test('generateWindowsDesktopHostScript starts with UTF-8 BOM and contains pure ASCII with zero mojibake', () => {
  const script = generateWindowsDesktopHostScript({ startWithWindows: true, defaultPort: 47321 });
  assert.equal(script.charCodeAt(0), 0xfeff, 'must begin with UTF-8 BOM for PowerShell 5.1');

  const body = script.slice(1);
  for (let i = 0; i < body.length; i++) {
    const code = body.charCodeAt(i);
    assert.ok(
      code <= 0x7f,
      `expected pure ASCII after BOM, found char code ${code} at index ${i}`,
    );
  }

  assert.ok(body.includes('#Requires -Version 5.1'));
  assert.ok(body.includes('NUSA_DESKTOP_NOTCH_HOST'));
  assert.ok(body.includes('/__nusa_win'));
  assert.ok(body.includes('/__nusa_sys'));
  assert.ok(body.includes('/__nusa_media'));
  assert.ok(body.includes('/api/prayer-times'));
  assert.ok(body.includes('/api/adhan-audio'));
  assert.ok(body.includes('GetWindowRect'));
  assert.ok(body.includes('CreateRoundRectRgn'));
  assert.ok(body.includes("http://127.0.0.1:$port/?notch=1&desktop=1"));
  assert.ok(body.includes("$relPath.Replace('..', '')"), 'must use literal .Replace for path sanitization');
  assert.ok(!body.includes("-replace '..', ''"), 'must NEVER emit regex -replace .. which wipes all asset paths');
  assert.ok(body.includes('[0-9]{1,2}:[0-9]{2}'), 'prayer time parser must match digits properly');
  assert.ok(!body.includes('(d{1,2}:d{2})'), 'must never emit stripped backslash d regex');
  assert.ok(body.includes("'/registerSW.js'"), 'must serve no-op /registerSW.js on local host');
  assert.ok(!body.includes('localhost:3000'), 'must never reference dev server localhost:3000');
});

test('generateZipFolderInstallerCmd validates extracted app bundle and creates launcher & shortcut', () => {
  const cmd = generateZipFolderInstallerCmd({ startWithWindows: true });
  assert.ok(cmd.includes('if not exist "%SRC_DIR%app\\index.html"'));
  assert.ok(cmd.includes('xcopy "%SRC_DIR%app\\*" "%APP_DIR%\\"'));
  assert.ok(cmd.includes('NUSA-Desktop.ps1'));
  assert.ok(cmd.includes('NUSA-Launch.vbs'));
  assert.ok(cmd.includes('NUSA.lnk'));
  assert.ok(cmd.includes('copy /Y "%LAUNCHER_VBS%" "%STARTUP_VBS%"'));
  assert.ok(!cmd.includes('localhost:3000'));
});

test('generateSelfExtractingBundleCmd embeds valid Base64 ZIP payload cleanly after exit /b 0', () => {
  const sampleZip = buildZipArchive([
    { name: 'NUSA-Desktop.ps1', data: Buffer.from('# sample ps1', 'utf8') },
    { name: 'app/index.html', data: Buffer.from('<!doctype html><title>NUSA</title>', 'utf8') },
  ]);

  const cmd = generateSelfExtractingBundleCmd(sampleZip, { startWithWindows: true });
  const markerLine = '\r\n:::NUSA_BUNDLE_ZIP_BASE64:::\r\n';
  const exitIdx = cmd.indexOf('exit /b 0');
  const markerIdx = cmd.indexOf(markerLine);

  assert.ok(exitIdx > 0, 'cmd must exit cleanly before embedded payload');
  assert.ok(markerIdx > exitIdx, 'payload marker line must appear after exit /b 0');
  assert.ok(cmd.includes('System.IO.Compression.FileSystem'));
  assert.ok(cmd.includes('ExtractToDirectory'));

  const payloadB64 = cmd
    .slice(markerIdx + markerLine.length)
    .replace(/\r?\n/g, '')
    .trim();
  const decoded = Buffer.from(payloadB64, 'base64');

  assert.deepEqual(decoded, sampleZip, 'decoded Base64 payload must match original ZIP bytes');
  assert.equal(decoded[0], 0x50, 'decoded payload must start with PKZIP magic byte P');
  assert.equal(decoded[1], 0x4b, 'decoded payload must start with PKZIP magic byte K');
});
