import fs from 'fs';
import os from 'os';
import path from 'path';

export interface DownloadItem {
  id: string;
  name: string;
  bytes: number;
  totalBytes: number | null;
  percent: number | null;
  state: 'downloading' | 'done';
  updatedAt: number;
}

interface Tracked {
  name: string;
  bytes: number;
  totalBytes: number | null;
  lastGrowthAt: number;
  state: 'downloading' | 'done';
}

/** Partial-file suffixes browsers use while a download is still being written. */
const PARTIAL_SUFFIXES = ['.crdownload', '.part', '.partial', '.download', '.opdownload', '.tmp'];

export function isPartialName(name: string): boolean {
  return PARTIAL_SUFFIXES.some((suffix) => name.toLowerCase().endsWith(suffix));
}

/** "report.pdf.crdownload" -> "report.pdf" */
export function displayName(name: string): string {
  const lower = name.toLowerCase();
  for (const suffix of PARTIAL_SUFFIXES) {
    if (lower.endsWith(suffix)) return name.slice(0, name.length - suffix.length);
  }
  return name;
}

export function computePercent(bytes: number, totalBytes: number | null): number | null {
  if (!totalBytes || totalBytes <= 0) return null;
  return Math.min(100, Math.max(0, Math.round((bytes / totalBytes) * 100)));
}

/** Default folders to watch: the user's Downloads, plus any extra path given. */
export function downloadFolders(extra?: string): string[] {
  const folders = new Set<string>();
  if (extra) folders.add(extra);
  const home = os.homedir();
  if (home) folders.add(path.join(home, 'Downloads'));
  return [...folders];
}

export class DownloadWatcher {
  private tracked = new Map<string, Tracked>();
  private readonly folders: string[];
  private readonly stableMs: number;
  private readonly keepDoneMs: number;

  constructor(options: { folders: string[]; stableMs?: number; keepDoneMs?: number }) {
    this.folders = options.folders;
    this.stableMs = options.stableMs ?? 1500;
    this.keepDoneMs = options.keepDoneMs ?? 6000;
  }

  /** A total size we know because the app itself started the download. */
  trackTotal(name: string, totalBytes: number | null): void {
    const existing = this.tracked.get(name);
    if (existing) {
      existing.totalBytes = totalBytes;
      return;
    }
    this.tracked.set(name, {
      name,
      bytes: 0,
      totalBytes,
      lastGrowthAt: Date.now(),
      state: 'downloading',
    });
  }

  /** One poll. Cheap: a stat per candidate file in at most two folders. */
  scan(now = Date.now()): DownloadItem[] {
    for (const folder of this.folders) {
      let entries: fs.Dirent[];
      try {
        entries = fs.readdirSync(folder, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const full = path.join(folder, entry.name);
        let stat: fs.Stats;
        try {
          stat = fs.statSync(full);
        } catch {
          continue;
        }
        // Only files touched in the last two minutes are interesting.
        if (now - stat.mtimeMs > 120_000) continue;

        const key = displayName(entry.name);
        const previous = this.tracked.get(key);
        if (!previous) {
          this.tracked.set(key, {
            name: key,
            bytes: stat.size,
            totalBytes: null,
            lastGrowthAt: now,
            state: 'downloading',
          });
          continue;
        }
        if (stat.size > previous.bytes) {
          previous.bytes = stat.size;
          previous.lastGrowthAt = now;
          previous.state = 'downloading';
        }
      }
    }

    const items: DownloadItem[] = [];
    for (const [key, item] of this.tracked) {
      const quietFor = now - item.lastGrowthAt;
      if (item.state === 'downloading' && quietFor > this.stableMs) {
        item.state = 'done';
      }
      if (item.state === 'done' && quietFor > this.keepDoneMs) {
        this.tracked.delete(key);
        continue;
      }
      items.push({
        id: key,
        name: item.name,
        bytes: item.bytes,
        totalBytes: item.totalBytes,
        percent: computePercent(item.bytes, item.totalBytes),
        state: item.state,
        updatedAt: item.lastGrowthAt,
      });
    }
    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  }
}
