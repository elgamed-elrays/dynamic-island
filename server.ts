import express from 'express';
import http from 'http';
import { Readable } from 'stream';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { buildZipArchive } from './src/utils/zipBuilder';
import { readPerformanceSnapshot } from './src/utils/systemPerformance';
import { DownloadWatcher, downloadFolders } from './src/utils/downloadWatcher';
import { readClipboard } from './src/utils/clipboardWatcher';
import { fetchLyrics } from './src/utils/lyrics';
import { readBrightness, readNowPlaying, readWifi, setBrightness } from './src/utils/systemSources';
import {
  generateBuildExeBat,
  generateElectronInstallBat,
  generateElectronMainCjs,
  generateElectronPackageJson,
  generateElectronPreloadCjs,
  generateElectronSelfExtractingCmd,
  generateUninstallBat,
} from './src/utils/electronDesktopPackage';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// Single source for the version: the README we ship and the app must never drift apart.
const APP_VERSION = (() => {
  try {
    return String(JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).version || '1.3.1');
  } catch {
    return '1.3.1';
  }
})();

// Small in-memory per-IP limiter. This server is public and several routes spend real
// money (Gemini, Edge TTS), so every one of them gets a budget.
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(name: string, windowMs: number, max: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const ip = forwarded || req.socket.remoteAddress || 'unknown';
    const key = `${name}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= max) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      res.status(429).json({ error: 'Too many requests. Try again in a moment.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets) {
    if (now > bucket.resetAt) rateBuckets.delete(key);
  }
}, 5 * 60 * 1000).unref();

interface TransferRecord {
  code: string;
  direction: 'pc-to-phone' | 'phone-to-pc';
  fileName: string;
  sizeLabel: string;
  mimeType: string;
  contentBase64?: string;
  textContent?: string;
  createdAt: number;
  receivedFromPhone: boolean;
}

const transferStore = new Map<string, TransferRecord>();
const MAX_TRANSFER_SESSIONS = 200;

// Clean up expired transfers every 10 minutes
setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [key, val] of transferStore.entries()) {
    if (val.createdAt < cutoff) {
      transferStore.delete(key);
    }
  }
}, 10 * 60 * 1000);

function makeCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

interface CachedPrayerPayload {
  fetchedAt: number;
  timings: Array<{ id: string; nameAr: string; nameEn: string; time: string }>;
  methodId: number;
  resolvedBy: string;
}

const prayerCache = new Map<string, CachedPrayerPayload>();

function resolveAladhanMethodId(methodName: string): number {
  const normalized = methodName.toLowerCase();
  if (normalized.includes('qura')) return 4;
  if (normalized.includes('isna')) return 2;
  if (normalized.includes('karachi')) return 1;
  if (normalized.includes('mwl') || normalized.includes('muslim world')) return 3;
  return 5; // Egyptian General Authority of Survey
}

function normalizeAladhanTime(raw: unknown): string {
  const str = String(raw ?? '').trim();
  const match = str.match(/(\d{1,2}:\d{2})/);
  if (!match) return '00:00';
  const [hh, mm] = match[1].split(':');
  return `${hh.padStart(2, '0')}:${mm}`;
}

async function queryAladhan(url: string): Promise<Record<string, string> | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) return null;
    const json = (await response.json()) as {
      code?: number;
      data?: { timings?: Record<string, string> };
    };
    if (json?.code !== 200 || !json?.data?.timings) return null;
    return json.data.timings;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  // PORT is injectable so the desktop package can run the real server on a free port.
  const PORT = Number(process.env.PORT || 3000);

  // Small bodies everywhere. The transfer routes take files, so they carry their own parser.
  app.use(express.json({ limit: '1mb' }));

  // Create a QR transfer session (either PC -> Phone file share, or Phone -> PC dropbox)
  app.post(
    '/api/transfer/create',
    rateLimit('transfer-create', 60_000, 10),
    express.json({ limit: '12mb' }),
    (req, res) => {
      if (transferStore.size >= MAX_TRANSFER_SESSIONS) {
        res.status(429).json({ error: 'Too many open transfer sessions. Try again shortly.' });
        return;
      }
    const {
      direction = 'pc-to-phone',
      fileName = 'Shared-File.txt',
      sizeLabel = '1 KB',
      mimeType = 'text/plain',
      contentBase64,
      textContent,
    } = req.body ?? {};

    const code = makeCode();
    const record: TransferRecord = {
      code,
      direction: direction === 'phone-to-pc' ? 'phone-to-pc' : 'pc-to-phone',
      fileName: String(fileName).slice(0, 140),
      sizeLabel: String(sizeLabel).slice(0, 32),
      mimeType: String(mimeType).slice(0, 80),
      contentBase64: typeof contentBase64 === 'string' ? contentBase64 : undefined,
      textContent: typeof textContent === 'string' ? textContent : undefined,
      createdAt: Date.now(),
      receivedFromPhone: false,
    };

    transferStore.set(code, record);
    res.json({ code, record });
    },
  );

  // Poll or inspect a transfer session
  app.get('/api/transfer/:code', (req, res) => {
    const code = String(req.params.code || '').toUpperCase();
    const record = transferStore.get(code);
    if (!record) {
      res.status(404).json({ error: 'Transfer session not found or expired' });
      return;
    }
    res.json({ record });
  });

  // Phone uploads a file into an existing Phone -> PC transfer session
  app.post('/api/transfer/:code/upload', rateLimit('transfer-upload', 60_000, 20), express.json({ limit: '12mb' }), (req, res) => {
    const code = String(req.params.code || '').toUpperCase();
    const existing = transferStore.get(code);
    if (!existing) {
      res.status(404).json({ error: 'Transfer session not found or expired' });
      return;
    }

    const { fileName, sizeLabel, mimeType, contentBase64, textContent } = req.body ?? {};
    existing.fileName = String(fileName || 'Phone-Upload.txt').slice(0, 140);
    existing.sizeLabel = String(sizeLabel || '2 KB').slice(0, 32);
    existing.mimeType = String(mimeType || 'application/octet-stream').slice(0, 80);
    existing.contentBase64 = typeof contentBase64 === 'string' ? contentBase64 : undefined;
    existing.textContent = typeof textContent === 'string' ? textContent : undefined;
    existing.receivedFromPhone = true;
    transferStore.set(code, existing);

    res.json({ ok: true, record: existing });
  });

  // Direct download endpoint for mobile QR scans
  app.get('/api/transfer/:code/download', (req, res) => {
    const code = String(req.params.code || '').toUpperCase();
    const record = transferStore.get(code);
    if (!record) {
      res.status(404).send('Transfer expired or not found.');
      return;
    }

    const safeName = record.fileName.replace(/["\r\n]/g, '_');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Content-Type', record.mimeType || 'application/octet-stream');

    if (record.contentBase64) {
      const stripped = record.contentBase64.includes(',')
        ? record.contentBase64.split(',')[1]
        : record.contentBase64;
      res.send(Buffer.from(stripped, 'base64'));
      return;
    }

    res.send(record.textContent ?? `WinIsland shared file: ${record.fileName}`);
  });

  app.get('/api/prayer-times', rateLimit('prayer-times', 60_000, 90), async (req, res) => {
    const city = String(req.query.city || 'Cairo').trim();
    const governorate = String(req.query.governorate || '').trim();
    const country = String(req.query.country || 'Egypt').trim();
    const method = String(req.query.method || 'Egyptian Survey').trim();
    const tz = String(req.query.tz || '').trim();
    const latNum = req.query.lat !== undefined ? Number(req.query.lat) : NaN;
    const lngNum = req.query.lng !== undefined ? Number(req.query.lng) : NaN;
    const hasCoords = Number.isFinite(latNum) && Number.isFinite(lngNum);
    const methodId = resolveAladhanMethodId(method);

    const now = new Date();
    const defaultDate = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
    const dateParam = /^\d{2}-\d{2}-\d{4}$/.test(String(req.query.date || ''))
      ? String(req.query.date)
      : defaultDate;

    const coordKey = hasCoords ? `${latNum.toFixed(3)},${lngNum.toFixed(3)}` : 'no-coords';
    const cacheKey = `${dateParam}|${country}|${city}|${coordKey}|${methodId}`;
    const cached = prayerCache.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAt < 6 * 60 * 60 * 1000) {
      res.json({
        timings: cached.timings,
        methodId: cached.methodId,
        resolvedBy: cached.resolvedBy,
        source: 'aladhan-cache',
      });
      return;
    }

    let rawTimings: Record<string, string> | null = null;
    let resolvedBy = 'city';

    if (hasCoords) {
      const tzQuery = tz ? `&timezonestring=${encodeURIComponent(tz)}` : '';
      rawTimings = await queryAladhan(
        `https://api.aladhan.com/v1/timings/${dateParam}?latitude=${latNum}&longitude=${lngNum}&method=${methodId}${tzQuery}`,
      );
      resolvedBy = 'coordinates';
    }

    if (!rawTimings) {
      rawTimings = await queryAladhan(
        `https://api.aladhan.com/v1/timingsByCity/${dateParam}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${methodId}`,
      );
      resolvedBy = 'city';
    }

    if (!rawTimings) {
      rawTimings = await queryAladhan(
        `https://api.aladhan.com/v1/timingsByAddress/${dateParam}?address=${encodeURIComponent(`${city}, ${country}`)}&method=${methodId}`,
      );
      resolvedBy = 'address';
    }

    if (!rawTimings && governorate && governorate !== city) {
      rawTimings = await queryAladhan(
        `https://api.aladhan.com/v1/timingsByCity/${dateParam}?city=${encodeURIComponent(governorate)}&country=${encodeURIComponent(country)}&method=${methodId}`,
      );
      resolvedBy = 'governorate';
    }

    if (!rawTimings) {
      res.status(502).json({ error: 'Unable to fetch official prayer times' });
      return;
    }

    const timings = [
      { id: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr', time: normalizeAladhanTime(rawTimings.Fajr) },
      { id: 'dhuhr', nameAr: 'الظهر', nameEn: 'Dhuhr', time: normalizeAladhanTime(rawTimings.Dhuhr) },
      { id: 'asr', nameAr: 'العصر', nameEn: 'Asr', time: normalizeAladhanTime(rawTimings.Asr) },
      { id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib', time: normalizeAladhanTime(rawTimings.Maghrib) },
      { id: 'isha', nameAr: 'العشاء', nameEn: 'Isha', time: normalizeAladhanTime(rawTimings.Isha) },
    ];

    prayerCache.set(cacheKey, {
      fetchedAt: Date.now(),
      timings,
      methodId,
      resolvedBy,
    });

    res.json({ timings, methodId, resolvedBy, source: 'aladhan' });
  });

  const ADHAN_AUDIO_URLS: Record<string, string> = {
    mishary: 'https://cdn.aladhan.com/audio/adhans/a9.mp3',
    nafees: 'https://cdn.aladhan.com/audio/adhans/a1.mp3',
    zahrani: 'https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3',
    mustafa: 'https://cdn.aladhan.com/audio/adhans/a2.mp3',
    alafasy_dubai: 'https://cdn.aladhan.com/audio/adhans/a4.mp3',
    makkah: 'https://www.islamcan.com/audio/adhan/azan1.mp3',
    madinah: 'https://www.islamcan.com/audio/adhan/azan2.mp3',
    egypt: 'https://www.islamcan.com/audio/adhan/azan15.mp3',
  };
  const adhanAudioCache = new Map<string, Buffer>();
  const adhanAudioInFlight = new Map<string, Promise<Buffer | null>>();

  async function runFfmpegBuffer(input: Buffer, args: string[]): Promise<Buffer | null> {
    const { spawn } = await import('child_process');
    return new Promise((resolve) => {
      try {
        const proc = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], {
          stdio: ['pipe', 'pipe', 'ignore'],
        });
        const chunks: Buffer[] = [];
        const timer = setTimeout(() => {
          try {
            proc.kill('SIGKILL');
          } catch {
            // Ignore kill error
          }
          resolve(null);
        }, 5000);
        proc.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
        proc.on('error', () => {
          clearTimeout(timer);
          resolve(null);
        });
        proc.on('close', (code) => {
          clearTimeout(timer);
          if (code === 0) {
            const out = Buffer.concat(chunks);
            resolve(out.length > 256 ? out : null);
          } else {
            resolve(null);
          }
        });
        proc.stdin.on('error', () => {
          // Ignore EPIPE when ffmpeg exits early
        });
        proc.stdin.end(input);
      } catch {
        resolve(null);
      }
    });
  }

  // The Adhan recordings ship pre-trimmed in public/audio/adhan, so no ffmpeg and no
  // network call is needed at runtime. The upstream fetch stays as a last resort.
  const ADHAN_BUNDLED_DIRS = [
    path.join(__dirname, 'public', 'audio', 'adhan'),
    path.join(__dirname, 'dist', 'audio', 'adhan'),
    path.join(__dirname, 'app', 'audio', 'adhan'),
  ];

  function readBundledAdhan(voice: string): Buffer | null {
    const fileName = `${voice}.mp3`;
    for (const dir of ADHAN_BUNDLED_DIRS) {
      try {
        const full = path.join(dir, fileName);
        if (fs.existsSync(full)) {
          const buf = fs.readFileSync(full);
          if (buf.length > 4096) return buf;
        }
      } catch {
        // try the next location
      }
    }
    return null;
  }

  async function loadTrimmedAdhanAudio(voice: string): Promise<Buffer | null> {
    const bundled = readBundledAdhan(voice);
    if (bundled) return bundled;
    const targetUrl = ADHAN_AUDIO_URLS[voice] || ADHAN_AUDIO_URLS.mishary;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const upstream = await fetch(targetUrl, {
        headers: { Accept: 'audio/mpeg, audio/*;q=0.9, */*;q=0.5' },
        signal: controller.signal,
      });
      if (!upstream.ok) return null;
      const rawBuf = Buffer.from(await upstream.arrayBuffer());
      if (rawBuf.length < 4096) return null;
      return rawBuf;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  function sendBufferWithRange(
    req: express.Request,
    res: express.Response,
    buf: Buffer,
    contentType: string,
    maxAgeSec: number,
  ): void {
    const total = buf.length;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', `public, max-age=${maxAgeSec}`);

    const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : '';
    const match = rangeHeader.match(/^bytes=(\d*)-(\d*)$/);
    if (match) {
      let start = match[1] ? Number(match[1]) : 0;
      let end = match[2] ? Number(match[2]) : total - 1;
      if (!match[1] && match[2]) {
        const suffixLen = Number(match[2]);
        start = Math.max(0, total - suffixLen);
        end = total - 1;
      }
      if (!Number.isFinite(start) || !Number.isFinite(end) || start >= total || start > end) {
        res.status(416);
        res.setHeader('Content-Range', `bytes */${total}`);
        res.end();
        return;
      }
      end = Math.min(end, total - 1);
      const slice = buf.subarray(start, end + 1);
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(slice.length));
      res.send(slice);
      return;
    }

    res.status(200);
    res.setHeader('Content-Length', String(total));
    res.send(buf);
  }

  app.get('/api/adhan-audio', rateLimit('adhan-audio', 60_000, 60), async (req, res) => {
    const rawVoice = String(req.query.voice || 'mishary').trim().toLowerCase();
    const voiceKey = rawVoice in ADHAN_AUDIO_URLS ? rawVoice : 'mishary';

    const cached = adhanAudioCache.get(voiceKey);
    if (cached) {
      sendBufferWithRange(req, res, cached, 'audio/mpeg', 604800);
      return;
    }

    try {
      let pending = adhanAudioInFlight.get(voiceKey);
      if (!pending) {
        pending = loadTrimmedAdhanAudio(voiceKey).finally(() => {
          adhanAudioInFlight.delete(voiceKey);
        });
        adhanAudioInFlight.set(voiceKey, pending);
      }
      const buf = await pending;
      if (!buf) {
        res.status(502).json({ error: 'Unable to stream Adhan audio' });
        return;
      }
      adhanAudioCache.set(voiceKey, buf);
      sendBufferWithRange(req, res, buf, 'audio/mpeg', 604800);
    } catch {
      if (!res.headersSent) {
        res.status(502).json({ error: 'Adhan audio stream failed' });
      }
    }
  });

  const ADHAN_INTRO_PHRASES: Record<string, Record<string, string>> = {
    ar: {
      fajr: 'حَانَ الْآنَ مَوْعِدُ أَذَانِ الْفَجْر',
      dhuhr: 'حَانَ الْآنَ مَوْعِدُ أَذَانِ الظُّهْر',
      asr: 'حَانَ الْآنَ مَوْعِدُ أَذَانِ الْعَصْر',
      maghrib: 'حَانَ الْآنَ مَوْعِدُ أَذَانِ الْمَغْرِب',
      isha: 'حَانَ الْآنَ مَوْعِدُ أَذَانِ الْعِشَاء',
    },
    en: {
      fajr: 'It is now time for Fajr prayer',
      dhuhr: 'It is now time for Dhuhr prayer',
      asr: 'It is now time for Asr prayer',
      maghrib: 'It is now time for Maghrib prayer',
      isha: 'It is now time for Isha prayer',
    },
  };
  const ADHAN_REMINDER_PHRASES: Record<string, Record<string, string>> = {
    ar: {
      fajr: 'مُتَبَقِّي عَشْرُ دَقَائِقَ عَلَى أَذَانِ الْفَجْر',
      dhuhr: 'مُتَبَقِّي عَشْرُ دَقَائِقَ عَلَى أَذَانِ الظُّهْر',
      asr: 'مُتَبَقِّي عَشْرُ دَقَائِقَ عَلَى أَذَانِ الْعَصْر',
      maghrib: 'مُتَبَقِّي عَشْرُ دَقَائِقَ عَلَى أَذَانِ الْمَغْرِب',
      isha: 'مُتَبَقِّي عَشْرُ دَقَائِقَ عَلَى أَذَانِ الْعِشَاء',
    },
    en: {
      fajr: '10 minutes remaining until Fajr prayer',
      dhuhr: '10 minutes remaining until Dhuhr prayer',
      asr: '10 minutes remaining until Asr prayer',
      maghrib: '10 minutes remaining until Maghrib prayer',
      isha: '10 minutes remaining until Isha prayer',
    },
  };
  const adhanIntroCache = new Map<string, { buf: Buffer; mime: string }>();
  const adhanIntroInFlight = new Map<string, Promise<{ buf: Buffer; mime: string } | null>>();

  async function masterPrayerAnnouncementAudio(
    buf: Buffer,
    mime: string,
    isAdhanIntro: boolean,
  ): Promise<{ buf: Buffer; mime: string }> {
    const isMp3 = mime.includes('mpeg') || mime.includes('mp3');
    const isPcm = mime.includes('L16') || mime.includes('pcm');
    const inputArgs = isPcm
      ? ['-f', 's16le', '-ar', '24000', '-ac', '1', '-i', 'pipe:0']
      : ['-f', isMp3 ? 'mp3' : 'wav', '-i', 'pipe:0'];

    // Studio broadcast voice mastering: clean sub-bass, warm radio baritone EQ, gentle reverb & smooth fade
    const filterChain = isAdhanIntro
      ? 'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,highpass=f=75,equalizer=f=175:width_type=o:width=1.4:g=3.2,equalizer=f=2900:width_type=o:width=1.5:g=1.8,aecho=0.82:0.88:32:0.14,dynaudnorm=f=150:g=11:p=0.92'
      : 'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,highpass=f=80,equalizer=f=190:width_type=o:width=1.3:g=2.4,dynaudnorm=f=150:g=11:p=0.92';

    const mastered = await runFfmpegBuffer(buf, [
      ...inputArgs,
      '-af',
      filterChain,
      '-ar',
      '44100',
      '-ac',
      '2',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '128k',
      '-f',
      'mp3',
      'pipe:1',
    ]);
    if (mastered && mastered.length > 512) {
      return { buf: mastered, mime: 'audio/mpeg' };
    }
    return { buf, mime };
  }

  let edgeTtsQueue: Promise<unknown> = Promise.resolve();

  function runEdgeTtsSerialized<T>(task: () => Promise<T>): Promise<T> {
    const next = edgeTtsQueue.then(task, task);
    edgeTtsQueue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async function synthesizeSingleEdgeAttempt(
    phrase: string,
    voiceName: string,
    kind: 'adhan' | 'reminder',
  ): Promise<Buffer | null> {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(phrase, {
        rate: kind === 'adhan' ? '-7%' : '-4%',
        pitch: kind === 'adhan' ? '-2Hz' : '0Hz',
      });
      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Edge TTS timeout')), 7000);
        audioStream.on('data', (chunk: Buffer) => chunks.push(chunk));
        audioStream.on('end', () => {
          clearTimeout(timer);
          resolve();
        });
        audioStream.on('error', (err: Error) => {
          clearTimeout(timer);
          reject(err);
        });
      });
      const buf = Buffer.concat(chunks);
      return buf.length > 512 ? buf : null;
    } catch {
      return null;
    } finally {
      try {
        tts.close();
      } catch {
        // Ignore close errors
      }
    }
  }

  async function synthesizeEdgeNeuralIntro(
    phrase: string,
    lang: 'ar' | 'en',
    kind: 'adhan' | 'reminder',
  ): Promise<{ buf: Buffer; mime: string } | null> {
    // ar-EG-ShakirNeural delivers dignified Egyptian Qur'an Radio pronunciation
    const voiceCandidates =
      lang === 'ar'
        ? ['ar-EG-ShakirNeural', 'ar-EG-ShakirNeural', 'ar-SA-HamedNeural']
        : ['en-US-AndrewMultilingualNeural', 'en-US-GuyNeural'];

    const rawBuf = await runEdgeTtsSerialized(async () => {
      for (let i = 0; i < voiceCandidates.length; i += 1) {
        const buf = await synthesizeSingleEdgeAttempt(phrase, voiceCandidates[i], kind);
        if (buf) return buf;
        await new Promise((r) => setTimeout(r, 250));
      }
      return null;
    });

    if (rawBuf) {
      return masterPrayerAnnouncementAudio(rawBuf, 'audio/mpeg', kind === 'adhan');
    }
    return null;
  }

  async function synthesizeAdhanIntro(
    phrase: string,
    lang: 'ar' | 'en',
    kind: 'adhan' | 'reminder' = 'adhan',
  ): Promise<{ buf: Buffer; mime: string } | null> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const promptText =
        lang === 'ar'
          ? kind === 'reminder'
            ? `Read this Arabic prayer reminder in a warm, calm, dignified Egyptian radio announcer male voice: ${phrase}`
            : `Read this Arabic call-to-prayer announcement slowly with deep reverence, warmth, and authentic Egyptian Qur'an Radio announcer resonance: ${phrase}`
          : `Read this prayer announcement in a warm, calm, dignified male voice: ${phrase}`;

      try {
        const response = await Promise.race([
          ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Orus' },
                },
              },
            },
          }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 5500)),
        ]);

        const part = response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        const base64Audio = part?.inlineData?.data;
        if (base64Audio) {
          const buf = Buffer.from(base64Audio, 'base64');
          if (buf.length > 100) {
            return masterPrayerAnnouncementAudio(
              buf,
              part?.inlineData?.mimeType || 'audio/L16;rate=24000',
              kind === 'adhan',
            );
          }
        }
      } catch {
        // Fall through immediately to studio-mastered Edge Neural Egyptian voice
      }
    }

    return synthesizeEdgeNeuralIntro(phrase, lang, kind);
  }

  app.get('/api/adhan-intro', rateLimit('adhan-intro', 60_000, 20), async (req, res) => {
    const rawPrayer = String(req.query.prayer || 'asr').trim().toLowerCase();
    const rawLang: 'ar' | 'en' =
      String(req.query.lang || 'ar').trim().toLowerCase() === 'en' ? 'en' : 'ar';
    const rawKind: 'adhan' | 'reminder' =
      String(req.query.kind || 'adhan').trim().toLowerCase() === 'reminder' ? 'reminder' : 'adhan';
    const phraseGroup = rawKind === 'reminder' ? ADHAN_REMINDER_PHRASES : ADHAN_INTRO_PHRASES;
    const langTable = phraseGroup[rawLang];
    const prayerKey = rawPrayer in langTable ? rawPrayer : 'asr';
    const phrase = langTable[prayerKey];
    const cacheKey = `v5:${rawKind}:${rawLang}:${prayerKey}`;

    const cached = adhanIntroCache.get(cacheKey);
    if (cached) {
      sendBufferWithRange(req, res, cached.buf, cached.mime, 604800);
      return;
    }

    try {
      let pending = adhanIntroInFlight.get(cacheKey);
      if (!pending) {
        pending = synthesizeAdhanIntro(phrase, rawLang, rawKind).finally(() => {
          adhanIntroInFlight.delete(cacheKey);
        });
        adhanIntroInFlight.set(cacheKey, pending);
      }

      const result = await pending;
      if (!result) {
        res.status(502).json({ error: 'Unable to synthesize realistic prayer voice' });
        return;
      }

      adhanIntroCache.set(cacheKey, result);
      sendBufferWithRange(req, res, result.buf, result.mime, 604800);
    } catch {
      if (!res.headersSent) {
        res.status(502).json({ error: 'Prayer voice synthesis failed' });
      }
    }
  });

  const STATIC_USD_RATES: Record<string, number> = {
    USD: 1,
    IDR: 16205,
    EGP: 49.5,
    SAR: 3.75,
    AED: 3.6725,
    EUR: 0.92,
    GBP: 0.79,
    TRY: 34.4,
    MYR: 4.42,
    JPY: 154.2,
    KWD: 0.307,
    QAR: 3.64,
  };
  let exchangeCache: { fetchedAt: number; rates: Record<string, number>; source: string } = {
    fetchedAt: 0,
    rates: STATIC_USD_RATES,
    source: 'offline-fallback',
  };

  app.get('/api/exchange-rates', rateLimit('exchange-rates', 60_000, 60), async (_req, res) => {
    const twelveHoursMs = 12 * 60 * 60 * 1000;
    if (exchangeCache.fetchedAt > 0 && Date.now() - exchangeCache.fetchedAt < twelveHoursMs) {
      res.json({
        base: 'USD',
        rates: exchangeCache.rates,
        source: 'cache',
        fetchedAt: exchangeCache.fetchedAt,
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const response = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (response.ok) {
        const json = (await response.json()) as {
          result?: string;
          rates?: Record<string, number>;
        };
        if (json?.rates && typeof json.rates === 'object' && json.rates.USD) {
          const merged = { ...STATIC_USD_RATES, ...json.rates };
          exchangeCache = { fetchedAt: Date.now(), rates: merged, source: 'live' };
          res.json({
            base: 'USD',
            rates: merged,
            source: 'live',
            fetchedAt: exchangeCache.fetchedAt,
          });
          return;
        }
      }
    } catch {
      // Fallback to cached/static rates when offline
    }

    exchangeCache = {
      fetchedAt: Date.now(),
      rates: exchangeCache.rates,
      source: 'offline-fallback',
    };
    res.json({
      base: 'USD',
      rates: exchangeCache.rates,
      source: 'offline-fallback',
      fetchedAt: exchangeCache.fetchedAt,
    });
  });

  const weatherCache = new Map<
    string,
    { fetchedAt: number; tempC: number; symbolCode: string; condition: string }
  >();

  app.get('/api/weather', rateLimit('weather', 60_000, 60), async (req, res) => {
    const rawLat = Number(req.query.lat ?? 30.0444);
    const rawLng = Number(req.query.lng ?? 31.2357);
    const lat = Number.isFinite(rawLat) ? Math.max(-85, Math.min(85, rawLat)) : 30.0444;
    const lng = Number.isFinite(rawLng) ? Math.max(-180, Math.min(180, rawLng)) : 31.2357;
    const cityLabel = String(req.query.city ?? 'Cairo').slice(0, 60);
    const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
    const cached = weatherCache.get(cacheKey);
    const thirtyMinMs = 30 * 60 * 1000;

    if (cached && Date.now() - cached.fetchedAt < thirtyMinMs) {
      res.json({
        tempC: cached.tempC,
        symbolCode: cached.symbolCode,
        condition: cached.condition,
        cityLabel,
        source: 'met-norway',
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(2)}&lon=${lng.toFixed(2)}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': `WinIslandStudio/${APP_VERSION} (https://winisland.app)`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (response.ok) {
        const json = (await response.json()) as {
          properties?: {
            timeseries?: Array<{
              data?: {
                instant?: { details?: { air_temperature?: number } };
                next_1_hours?: { summary?: { symbol_code?: string } };
              };
            }>;
          };
        };
        const first = json?.properties?.timeseries?.[0];
        const tempRaw = first?.data?.instant?.details?.air_temperature;
        const symbolCode =
          first?.data?.next_1_hours?.summary?.symbol_code || 'partlycloudy_day';
        if (typeof tempRaw === 'number' && Number.isFinite(tempRaw)) {
          const tempC = Math.round(tempRaw);
          const condition = symbolCode.replace(/_/g, ' ').replace(/\b(day|night)\b/g, '').trim();
          weatherCache.set(cacheKey, {
            fetchedAt: Date.now(),
            tempC,
            symbolCode,
            condition,
          });
          res.json({
            tempC,
            symbolCode,
            condition,
            cityLabel,
            source: 'met-norway',
          });
          return;
        }
      }
    } catch {
      // Fallback when MET Norway is unreachable
    }

    res.json({
      tempC: cached?.tempC ?? 24,
      symbolCode: cached?.symbolCode ?? 'partlycloudy_day',
      condition: cached?.condition ?? 'partly cloudy',
      cityLabel,
      source: 'fallback',
    });
  });

  app.post('/api/ask', rateLimit('ask', 60_000, 20), async (req, res) => {
    const prompt = String(req.body?.prompt ?? '').trim().slice(0, 1200);
    const lang = req.body?.lang === 'ar' ? 'ar' : 'en';

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // A closed tab must stop the upstream generation, not just ignore its output.
    let clientGone = false;
    req.on('close', () => {
      clientGone = true;
    });
    const sendChunk = (chunk: string) => {
      if (clientGone) return;
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    };
    const sendDone = () => {
      if (clientGone) return;
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    };

    if (!prompt) {
      sendChunk(
        lang === 'ar'
          ? 'اكتب سؤالك أو معادلة تنتهي بعلامة = أو اضغط Tab للترجمة الفورية.'
          : 'Type a question, a math sum ending with =, or press Tab to translate.',
      );
      sendDone();
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const offlineMsg =
        lang === 'ar'
          ? `اسأل WinIsland: "${prompt}". يمكنك أيضاً حساب المعادلات (مثل 12 * 7 =) أو تحويل العملات (مثل 100 usd to idr =) أو الترجمة بالضغط على Tab بدون اتصال.`
          : `WinIsland Notch ready for "${prompt}". Tip: type sums ending in = for Quick Math, "100 usd to idr =" for Currency, or press Tab for Translate.`;
      for (const word of offlineMsg.split(/(?<=\s)/)) {
        sendChunk(word);
      }
      sendDone();
      return;
    }

    const slowTimer = setTimeout(() => {
      try {
        res.write(`data: ${JSON.stringify({ status: 'slow' })}\n\n`);
      } catch {
        // Ignore if response already closed
      }
    }, 6500);

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are WinIsland, a concise Windows 11 Dynamic Island assistant. Answer clearly in 1 to 3 crisp sentences that fit comfortably inside a compact top-screen notch card. Reply in the user language.',
        },
      });

      let emitted = false;
      for await (const chunk of stream) {
        if (clientGone) break;
        const text = chunk.text;
        if (text) {
          if (!emitted) clearTimeout(slowTimer);
          emitted = true;
          sendChunk(text);
        }
      }
      clearTimeout(slowTimer);
      if (!emitted) {
        sendChunk(
          lang === 'ar'
            ? 'تم حظر الرد بواسطة مرشح الأمان — جرّب صياغة السؤال بشكل مختلف.'
            : 'Response was filtered or empty — try rephrasing your question.',
        );
      }
      sendDone();
    } catch (err) {
      clearTimeout(slowTimer);
      const errMsg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      let friendlyMsg: string;
      if (errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('rate')) {
        friendlyMsg =
          lang === 'ar'
            ? 'تم تجاوز حد الطلبات مؤقتاً — حاول مرة أخرى بعد لحظات (الحاسبة = والـ OCR يعملان بدون اتصال).'
            : 'Gemini rate limit reached — please try again in a moment (Quick math = & OCR work offline).';
      } else if (errMsg.includes('safety') || errMsg.includes('blocked') || errMsg.includes('403')) {
        friendlyMsg =
          lang === 'ar'
            ? 'تعذر تنفيذ الطلب (محظور أو مرفوض من الخادم) — جرّب صياغة أخرى أو تأكد من صلاحية المفتاح.'
            : 'Request was blocked by Gemini safety or access policy — try rephrasing or check permissions.';
      } else if (
        errMsg.includes('timeout') ||
        errMsg.includes('abort') ||
        errMsg.includes('deadline')
      ) {
        friendlyMsg =
          lang === 'ar'
            ? 'الاستجابة بطيئة حالياً من Gemini — حاول مجدداً بعد قليل.'
            : 'Gemini is responding slowly right now — please try again shortly.';
      } else {
        friendlyMsg =
          lang === 'ar'
            ? 'أنت غير متصل أو تعذر الوصول لـ Gemini — الحاسبة (=) والعملات وOCR يعملون دون إنترنت.'
            : 'Gemini is offline or unreachable — Quick math (=), Currency, and Smart OCR work offline.';
      }
      sendChunk(friendlyMsg);
      sendDone();
    }
  });

  app.post('/api/translate', rateLimit('translate', 60_000, 30), async (req, res) => {
    const text = String(req.body?.text ?? '').trim().slice(0, 1000);
    const targetLang = String(req.body?.targetLang || 'English').trim();
    const sourceLang = String(req.body?.sourceLang || 'Auto').trim();

    if (!text) {
      res.json({ detectedLang: sourceLang === 'Auto' ? 'English' : sourceLang, translation: '' });
      return;
    }

    const offlineDictionary: Record<string, Record<string, string>> = {
      'good morning': {
        Indonesian: 'Selamat pagi',
        Arabic: 'صباح الخير',
        English: 'Good morning',
        Spanish: 'Buenos días',
      },
      'selamat pagi': {
        English: 'Good morning',
        Arabic: 'صباح الخير',
        Indonesian: 'Selamat pagi',
      },
      'صباح الخير': {
        English: 'Good morning',
        Indonesian: 'Selamat pagi',
        Arabic: 'صباح الخير',
      },
      'thank you': {
        Indonesian: 'Terima kasih',
        Arabic: 'شكراً لك',
        English: 'Thank you',
        Spanish: 'Gracias',
      },
      'terima kasih': {
        English: 'Thank you',
        Arabic: 'شكراً لك',
        Indonesian: 'Terima kasih',
      },
      'hello': {
        Indonesian: 'Halo',
        Arabic: 'مرحباً',
        English: 'Hello',
        Spanish: 'Hola',
      },
    };

    const detectOfflineLang = (input: string): string => {
      if (/[\u0600-\u06FF]/.test(input)) return 'Arabic';
      if (/\b(selamat|terima kasih|apa kabar|bagaimana|pagi|malam)\b/i.test(input)) {
        return 'Indonesian';
      }
      return sourceLang && sourceLang !== 'Auto' ? sourceLang : 'English';
    };

    const offlineLookup = () => {
      const detectedLang = detectOfflineLang(text);
      const exact = offlineDictionary[text.toLowerCase()]?.[targetLang];
      return {
        detectedLang,
        translation: exact || `[${targetLang}] ${text}`,
      };
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.json(offlineLookup());
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Translate the following text to ${targetLang}${sourceLang !== 'Auto' ? ` from ${sourceLang}` : ''}. Text: """${text}"""`,
        config: {
          systemInstruction:
            'Detect the source language name in English (e.g. Indonesian, Arabic, English, Spanish) and provide an accurate natural translation.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLang: { type: Type.STRING },
              translation: { type: Type.STRING },
            },
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        detectedLang?: string;
        translation?: string;
      };
      if (parsed?.translation) {
        res.json({
          detectedLang: parsed.detectedLang || detectOfflineLang(text),
          translation: parsed.translation,
        });
        return;
      }
    } catch {
      // Fallback gracefully
    }

    res.json(offlineLookup());
  });

  app.post('/api/ical-events', rateLimit('ical-events', 60_000, 20), async (req, res) => {
    const rawUrl = String(req.body?.url ?? '').trim();
    if (!rawUrl) {
      res.status(400).json({ error: 'Calendar iCal URL is required' });
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: 'Invalid URL format' });
      return;
    }

    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      res.status(400).json({ error: 'Only http/https iCal links are supported' });
      return;
    }

    const host = parsedUrl.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('169.254.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.')
    ) {
      res.status(400).json({ error: 'Local or private network URLs are not allowed' });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(parsedUrl.toString(), {
        signal: controller.signal,
        headers: { Accept: 'text/calendar, text/plain, */*' },
      });
      clearTimeout(timeout);
      if (!response.ok) {
        res.status(502).json({ error: `Calendar feed returned HTTP ${response.status}` });
        return;
      }
      const text = await response.text();
      if (!text.includes('BEGIN:VCALENDAR')) {
        res.status(422).json({ error: 'URL did not return a valid iCal (.ics) feed' });
        return;
      }
      res.json({ ok: true, icsText: text.slice(0, 500_000) });
    } catch {
      res.status(502).json({ error: 'Could not reach the calendar iCal link' });
    }
  });

  function collectElectronDesktopBundle(): Array<{ name: string; data: Buffer | string }> {
    const distDir = path.join(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    const distAssetsDir = path.join(distDir, 'assets');

    // Ensure production dist/ exists (auto-build once if missing)
    const hasDistJs =
      fs.existsSync(distIndex) &&
      fs.existsSync(distAssetsDir) &&
      fs.readdirSync(distAssetsDir).some((f) => f.endsWith('.js'));

    if (!hasDistJs) {
      execSync('npm run build', { cwd: __dirname, stdio: 'pipe', timeout: 60000 });
    }

    // Bundle the real NUSA server so the desktop app answers every /api/* call
    // exactly like the site does instead of failing with 404.
    const serverBundlePath = path.join(__dirname, 'server.mjs');
    const serverSrcPath = path.join(__dirname, 'server.ts');
    const needsServerBundle =
      !fs.existsSync(serverBundlePath) ||
      (fs.existsSync(serverSrcPath) &&
        fs.statSync(serverSrcPath).mtimeMs > fs.statSync(serverBundlePath).mtimeMs);
    if (needsServerBundle) {
      // esbuild is a devDependency: on a production deploy without dev deps this fails.
      // Degrade to the in-process fallback server instead of failing the whole download.
      try {
        execSync('npm run build:server', { cwd: __dirname, stdio: 'pipe', timeout: 180000 });
      } catch (err) {
        console.error('server.mjs bundle failed; shipping without it:', err);
      }
    }

    const bundle: Array<{ name: string; data: Buffer | string }> = [
      { name: '1-INSTALL-AND-RUN-NUSA.bat', data: generateElectronInstallBat() },
      { name: '2-BUILD-STANDALONE-EXE.bat', data: generateBuildExeBat(APP_VERSION) },
      { name: 'Uninstall-NUSA.bat', data: generateUninstallBat() },
      { name: 'package.json', data: generateElectronPackageJson(APP_VERSION) },
      { name: 'electron-main.cjs', data: generateElectronMainCjs() },
      { name: 'preload.cjs', data: generateElectronPreloadCjs() },
    ];

    if (fs.existsSync(serverBundlePath)) {
      bundle.push({ name: 'server.mjs', data: fs.readFileSync(serverBundlePath) });
    }

    // Ship the entire production build, root files included: sw.js, registerSW.js,
    // manifest.webmanifest, workbox-*.js and every icon the built index.html references.
    const walkDist = (dir: string, prefix: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        // Never ship user reference screenshots in the user's app bundle
        if (entry.name === 'aistudio') continue;
        const full = path.join(dir, entry.name);
        const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          walkDist(full, rel);
        } else if (entry.isFile()) {
          bundle.push({ name: `app/${rel}`, data: fs.readFileSync(full) });
        }
      }
    };
    if (fs.existsSync(distDir)) {
      walkDist(distDir, '');
    }

    const iconFiles = [
      'nusa-icon.ico',
      'nusa-icon-512.png',
      'nusa-icon-192.png',
      'favicon.ico',
      'winisland-tray-icon.svg',
    ];
    for (const iconName of iconFiles) {
      const fromDist = path.join(distDir, iconName);
      const fromPublic = path.join(__dirname, 'public', iconName);
      const chosen = fs.existsSync(fromDist) ? fromDist : fs.existsSync(fromPublic) ? fromPublic : null;
      // Never add an entry the dist walk already shipped: duplicate zip entries break extractors.
      if (chosen && !bundle.some((entry) => entry.name === `app/${iconName}`)) {
        bundle.push({ name: `app/${iconName}`, data: fs.readFileSync(chosen) });
      }
    }

    return bundle;
  }

  // Building the package runs a vite build, so it must never happen inside a request.
  // Build once, keep it for a while, and warm it in the background after boot.
  let desktopPackageCache: { builtAt: number; zip: Buffer; installer: Buffer } | null = null;
  const DESKTOP_PACKAGE_TTL_MS = 10 * 60 * 1000;

  function getDesktopPackage(): { builtAt: number; zip: Buffer; installer: Buffer } {
    if (desktopPackageCache && Date.now() - desktopPackageCache.builtAt < DESKTOP_PACKAGE_TTL_MS) {
      return desktopPackageCache;
    }
    const coreBundle = collectElectronDesktopBundle();
    const innerZip = buildZipArchive(coreBundle);
    const installer = Buffer.from(generateElectronSelfExtractingCmd(innerZip), 'utf8');
    const readme = [
      `NUSA for Windows 10/11 - Version ${APP_VERSION} (Real Electron Desktop Edition)`,
      'Made by YAMEN ELRAYS STUDIO',
      '======================================================================',
      '',
      'GUARANTEED INSTALLATION (3 STEPS):',
      '1. Right-click NusaSetup.zip and choose "Extract All...".',
      '2. Double-click "1-INSTALL-AND-RUN-NUSA.bat".',
      '   - Checks Node.js (and installs Node.js LTS via winget or opens nodejs.org if missing).',
      '   - Installs the official Electron desktop engine once (~30-60s).',
      '   - Creates a Desktop shortcut (NUSA) with the official icon and launches',
      '     the true frameless, transparent, click-through Dynamic Notch at the top of your screen!',
      '3. (Optional) Double-click "2-BUILD-STANDALONE-EXE.bat" anytime to compile a',
      `   standalone portable NUSA-Portable-${APP_VERSION}.exe.`,
      '',
      'UNINSTALL:',
      '- Double-click "Uninstall-NUSA.bat" anytime to remove NUSA completely.',
    ].join('\r\n');
    const zip = buildZipArchive([...coreBundle, { name: 'README.txt', data: readme }]);
    desktopPackageCache = { builtAt: Date.now(), zip, installer };
    return desktopPackageCache;
  }

  app.get('/api/download-installer', rateLimit('download', 60_000, 10), (_req, res) => {
    try {
      const buf = getDesktopPackage().installer;
      res.status(200);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', 'attachment; filename="Install-NUSA.cmd"');
      res.setHeader('Content-Length', String(buf.length));
      res.setHeader('Cache-Control', 'no-store');
      res.send(buf);
    } catch (err) {
      console.error('Failed to build Install-NUSA.cmd:', err);
      res.status(500).json({ error: 'Unable to generate Install-NUSA.cmd' });
    }
  });

  app.get('/api/download-zip', rateLimit('download', 60_000, 10), (_req, res) => {
    try {
      const zipBuffer = getDesktopPackage().zip;
      res.status(200);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="NusaSetup.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.send(zipBuffer);
    } catch (err) {
      console.error('Failed to package NusaSetup.zip:', err);
      res.status(500).json({ error: 'Unable to package NusaSetup.zip' });
    }
  });

  // Live device performance for the notch. Cached so a 1s client poll costs one sample,
  // and cheap when no game is running: the process list is the only spawn involved.
  let performanceCache: { at: number; snapshot: Awaited<ReturnType<typeof readPerformanceSnapshot>> } | null = null;
  const PERFORMANCE_TTL_MS = 1500;

  app.get('/api/system/performance', rateLimit('performance', 60_000, 240), async (req, res) => {
    try {
      const now = Date.now();
      if (!performanceCache || now - performanceCache.at >= PERFORMANCE_TTL_MS) {
        performanceCache = { at: now, snapshot: await readPerformanceSnapshot() };
      }
      const snapshot = performanceCache.snapshot;
      if (req.query.probe === '1') {
        res.json({ supported: snapshot.supported, game: snapshot.game, at: snapshot.at });
        return;
      }
      res.json(snapshot);
    } catch (err) {
      console.error('Performance snapshot failed:', err);
      res.status(500).json({ supported: false, game: null, error: 'performance unavailable' });
    }
  });

  // Downloads: the app's own Downloads folder, watched without hooks. A browser partial
  // file has no total size we can read, so the percentage is only reported when the app
  // itself started the download and told us the size.
  const downloadWatcher = new DownloadWatcher({
    folders: downloadFolders(process.env.NUSA_DOWNLOAD_DIR),
  });

  app.get('/api/downloads', rateLimit('downloads', 60_000, 300), (_req, res) => {
    try {
      res.json({ items: downloadWatcher.scan() });
    } catch (err) {
      console.error('Download scan failed:', err);
      res.json({ items: [] });
    }
  });

  app.post('/api/downloads/track', rateLimit('downloads-track', 60_000, 120), (req, res) => {
    const name = String(req.body?.name ?? '').slice(0, 160).trim();
    const total = Number(req.body?.totalBytes);
    if (name) {
      downloadWatcher.trackTotal(name, Number.isFinite(total) && total > 0 ? total : null);
    }
    res.json({ ok: true });
  });

  // The desktop shell asks for the clipboard text; the client keeps the history so the
  // server holds no state. Reading is one short-lived command, only while a window is open.
  app.get('/api/clipboard', rateLimit('clipboard', 60_000, 600), async (_req, res) => {
    try {
      const reading = await readClipboard();
      res.json(reading);
    } catch (err) {
      console.error('Clipboard read failed:', err);
      res.json({ supported: false, text: '' });
    }
  });

  // What Windows is actually playing, so the music panel can show it instead of a placeholder.
  let nowPlayingCache: { at: number; value: Awaited<ReturnType<typeof readNowPlaying>> } | null = null;
  app.get('/api/system/now-playing', rateLimit('now-playing', 60_000, 300), async (_req, res) => {
    const now = Date.now();
    if (!nowPlayingCache || now - nowPlayingCache.at > 1200) {
      nowPlayingCache = { at: now, value: await readNowPlaying() };
    }
    res.json(nowPlayingCache.value);
  });

  // Timed lyrics for whatever is playing (lrclib.net, free and keyless).
  app.get('/api/lyrics', rateLimit('lyrics', 60_000, 60), async (req, res) => {
    const title = String(req.query.title ?? '').slice(0, 160).trim();
    const artist = String(req.query.artist ?? '').slice(0, 120).trim() || null;
    const album = String(req.query.album ?? '').slice(0, 120).trim() || null;
    const durationSec = Number(req.query.duration);
    try {
      const result = await fetchLyrics({
        title,
        artist,
        album,
        durationSec: Number.isFinite(durationSec) ? durationSec : null,
      });
      res.json(result);
    } catch (err) {
      console.error('Lyrics lookup failed:', err);
      res.json({ found: false, source: 'none', synced: false, lines: [] });
    }
  });

  // Real Wi-Fi and screen brightness. Both are Windows calls; elsewhere they report
  // unavailable and the UI says so instead of drawing a number.
  let wifiCache: { at: number; value: Awaited<ReturnType<typeof readWifi>> } | null = null;
  app.get('/api/system/wifi', rateLimit('wifi', 60_000, 120), async (_req, res) => {
    const now = Date.now();
    if (!wifiCache || now - wifiCache.at > 5000) wifiCache = { at: now, value: await readWifi() };
    res.json(wifiCache.value);
  });

  app.get('/api/system/brightness', rateLimit('brightness', 60_000, 120), async (_req, res) => {
    res.json(await readBrightness());
  });

  app.post('/api/system/brightness', rateLimit('brightness-set', 60_000, 120), async (req, res) => {
    const percent = Number(req.body?.percent);
    if (!Number.isFinite(percent)) {
      res.status(400).json({ available: false, percent: null, error: 'percent is required' });
      return;
    }
    res.json(await setBrightness(percent));
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      version: APP_VERSION,
      adhanAudio: 'bundled',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';

    // When HMR is disabled, Vite 8 still injects /@vite/client which tries to open a WebSocket
    // on port 24678 and throws "WebSocket closed without opened.". Serve a clean no-WS shim
    // that preserves CSS style injection and HMR module API exports without opening any socket.
    if (hmrDisabled) {
      const noWsViteClient = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const search = url.slice(pathname.length);
  const hashIdx = search.indexOf('#');
  const query = hashIdx >= 0 ? search.slice(0, hashIdx) : search;
  const hash = hashIdx >= 0 ? search.slice(hashIdx) : '';
  return pathname + (query ? query + '&' + queryToInject : '?' + queryToInject) + hash;
}
export class ErrorOverlay extends HTMLElement {}
`;
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(noWsViteClient);
      });
    }

    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: hmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
      }),
    );

    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    // The desktop package ships the build in app/ instead of dist/.
    const distDir = fs.existsSync(path.join(__dirname, 'dist'))
      ? path.join(__dirname, 'dist')
      : path.join(__dirname, 'app');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`WinIsland Studio server running on http://localhost:${PORT}`);
    // Warm the download package so the first visitor does not pay for the vite build.
    setTimeout(() => {
      try {
        getDesktopPackage();
        console.log('Desktop package warmed and cached.');
      } catch (err) {
        console.error('Desktop package warm-up failed:', err);
      }
    }, 2000);
  });
}

startServer().catch((err) => {
  console.error('Failed to start WinIsland Studio server:', err);
  process.exit(1);
});
