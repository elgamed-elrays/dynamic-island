export interface ClipboardItem {
  id: string;
  text: string;
  copiedAt: string;
  source: string;
  pinned: boolean;
}

export interface ClipboardReading {
  supported: boolean;
  text: string;
}

/**
 * Reads the system clipboard.
 *
 * Windows: PowerShell Get-Clipboard, which is the only reliable way to read the clipboard
 * of the whole desktop from a process that is not the focused window.
 * Linux: xclip or wl-paste when they exist, so the feature can be exercised outside Windows.
 * NUSA_CLIPBOARD_CMD overrides the reader entirely, for tests.
 */
export function clipboardReaderCommand(): { command: string; args: string[] } | null {
  const override = process.env.NUSA_CLIPBOARD_CMD;
  if (override) {
    return { command: 'sh', args: ['-c', override] };
  }
  if (process.platform === 'win32') {
    return { command: 'powershell', args: ['-NoProfile', '-NonInteractive', '-Command', 'Get-Clipboard -Raw'] };
  }
  if (process.platform === 'linux') {
    if (process.env.WAYLAND_DISPLAY) {
      return { command: 'wl-paste', args: ['--no-newline'] };
    }
    return { command: 'xclip', args: ['-selection', 'clipboard', '-o'] };
  }
  return null;
}

export async function readClipboard(timeoutMs = 3000): Promise<ClipboardReading> {
  const reader = clipboardReaderCommand();
  if (!reader) return { supported: false, text: '' };
  // Imported here so this module stays safe to import from the browser bundle: only the
  // server ever calls readClipboard.
  const { execFile } = await import('node:child_process');
  return new Promise((resolve) => {
    execFile(reader.command, reader.args, { timeout: timeoutMs, windowsHide: true, maxBuffer: 1024 * 512 }, (error, stdout) => {
      if (error) {
        resolve({ supported: false, text: '' });
        return;
      }
      resolve({ supported: true, text: String(stdout ?? '').replace(/\r\n/g, '\n') });
    });
  });
}

/** Keeps the newest first, drops duplicates and blanks, and caps the list. */
export function pushClipboardEntry<T extends ClipboardItem>(
  entries: T[],
  text: string,
  now = Date.now(),
  limit = 30,
): T[] {
  const trimmed = text.trim();
  if (!trimmed) return entries;
  const withoutDuplicate = entries.filter((entry) => entry.text !== trimmed);
  const entry = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    text: trimmed,
    source: 'Windows clipboard',
    pinned: false,
    copiedAt: new Date(now).toISOString(),
  } as T;
  return [entry, ...withoutDuplicate].slice(0, limit);
}

export function previewOf(text: string, max = 90): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}
