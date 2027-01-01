export interface LyricLine {
  /** Seconds from the start of the track. */
  time: number;
  text: string;
}

export interface LyricsResult {
  found: boolean;
  source: 'lrclib' | 'none';
  synced: boolean;
  lines: LyricLine[];
  plain?: string | null;
}

/** Parses an LRC file into timed lines, ignoring metadata tags. */
export function parseLrc(raw: string): LyricLine[] {
  const lines: LyricLine[] = [];
  for (const row of raw.split(/\r?\n/)) {
    const stamps = [...row.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    if (stamps.length === 0) continue;
    const text = row.replace(/\[[^\]]*\]/g, '').trim();
    if (!text) continue;
    for (const stamp of stamps) {
      const minutes = Number(stamp[1]);
      const seconds = Number(stamp[2]);
      const fraction = stamp[3] ? Number(`0.${stamp[3]}`) : 0;
      lines.push({ time: minutes * 60 + seconds + fraction, text });
    }
  }
  return lines.sort((a, b) => a.time - b.time);
}

/** Index of the line that should be lit at this position, or -1 before the first line. */
export function activeLyricIndex(lines: LyricLine[], positionSec: number): number {
  let index = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].time <= positionSec + 0.15) index = i;
    else break;
  }
  return index;
}

const cache = new Map<string, { at: number; result: LyricsResult }>();
const TTL_MS = 6 * 60 * 60 * 1000;

/**
 * Timed lyrics from lrclib.net: free, no key, no account. When the exact match misses it
 * falls back to their search, and when both miss the caller gets found:false so the panel
 * can say there are no lyrics instead of showing something invented.
 */
export async function fetchLyrics(params: {
  title: string;
  artist?: string | null;
  album?: string | null;
  durationSec?: number | null;
}): Promise<LyricsResult> {
  const title = params.title.trim();
  if (!title) return { found: false, source: 'none', synced: false, lines: [] };
  const key = `${title}|${params.artist ?? ''}|${params.album ?? ''}|${params.durationSec ?? ''}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < TTL_MS) return cached.result;

  const empty: LyricsResult = { found: false, source: 'none', synced: false, lines: [] };
  const timeout = (ms: number) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  };

  try {
    const query = new URLSearchParams({ track_name: title });
    if (params.artist) query.set('artist_name', params.artist);
    if (params.album) query.set('album_name', params.album);
    if (params.durationSec) query.set('duration', String(Math.round(params.durationSec)));
    const exact = await fetch(`https://lrclib.net/api/get?${query.toString()}`, {
      headers: { 'User-Agent': 'NUSA/1.3.1 (https://nusa-sigma.vercel.app)' },
      signal: timeout(5000),
    });
    if (exact.ok) {
      const body = (await exact.json()) as { syncedLyrics?: string | null; plainLyrics?: string | null };
      if (body.syncedLyrics) {
        const result: LyricsResult = {
          found: true,
          source: 'lrclib',
          synced: true,
          lines: parseLrc(body.syncedLyrics),
          plain: body.plainLyrics ?? null,
        };
        cache.set(key, { at: Date.now(), result });
        return result;
      }
    }

    const searchQuery = new URLSearchParams({ track_name: title });
    if (params.artist) searchQuery.set('artist_name', params.artist);
    const search = await fetch(`https://lrclib.net/api/search?${searchQuery.toString()}`, {
      headers: { 'User-Agent': 'NUSA/1.3.1 (https://nusa-sigma.vercel.app)' },
      signal: timeout(5000),
    });
    if (search.ok) {
      const rows = (await search.json()) as Array<{ syncedLyrics?: string | null; plainLyrics?: string | null }>;
      const withSynced = rows.find((row) => row.syncedLyrics);
      if (withSynced?.syncedLyrics) {
        const result: LyricsResult = {
          found: true,
          source: 'lrclib',
          synced: true,
          lines: parseLrc(withSynced.syncedLyrics),
          plain: withSynced.plainLyrics ?? null,
        };
        cache.set(key, { at: Date.now(), result });
        return result;
      }
    }
  } catch {
    // Offline or lrclib is down: report no lyrics rather than inventing them.
  }

  cache.set(key, { at: Date.now(), result: empty });
  return empty;
}
