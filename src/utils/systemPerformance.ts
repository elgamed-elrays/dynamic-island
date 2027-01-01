import os from 'os';
import { execFile } from 'child_process';

export interface GameProcess {
  name: string;
  pid: number;
}

export interface PerformanceSnapshot {
  supported: boolean;
  at: number;
  game: GameProcess | null;
  cpuPercent: number | null;
  gpuPercent: number | null;
  ram: { usedGb: number; totalGb: number; percent: number };
  tempC: number | null;
  /** Frame rate is deliberately absent: see the note in the module docs. */
  fps: null;
  note?: string;
}

/**
 * Executables that are games, matched case-insensitively against the running process name.
 * Kept as data so it can be extended without touching the detection logic, and so the
 * heuristic stays explainable: we look for a known game, we do not guess from CPU load.
 */
export const KNOWN_GAME_EXECUTABLES: string[] = [
  'cs2.exe',
  'csgo.exe',
  'valorant.exe',
  'leagueoflegends.exe',
  'dota2.exe',
  'fortniteclient-win64-shipping.exe',
  'gta5.exe',
  'gtav.exe',
  'rdr2.exe',
  'minecraft.exe',
  'javaw.exe',
  'fifa23.exe',
  'fc24.exe',
  'fc25.exe',
  'pes2021.exe',
  'efootball.exe',
  'rocketleague.exe',
  'apex_legends.exe',
  'r5apex.exe',
  'overwatch.exe',
  'pubg.exe',
  'tslgame.exe',
  'rainbowsix.exe',
  'rainbowsix_dx11.exe',
  'destiny2.exe',
  'warframe.x64.exe',
  'eldenring.exe',
  'cyberpunk2077.exe',
  'witcher3.exe',
  'bg3.exe',
  'baldursgate3.exe',
  'genshinimpact.exe',
  'yuanshen.exe',
  'starrail.exe',
  'wutheringwaves.exe',
  'hoyoplay.exe',
  'assettocorsa.exe',
  'forzahorizon5.exe',
  'beamng.drive.x64.exe',
  'farming simulator 22.exe',
  'amongus.exe',
  'robloxplayerbeta.exe',
  'brawlhalla.exe',
  'fallguys_client.exe',
  'toweroffantasy.exe',
  'cs2',
  'valorant',
  'dota2',
  'gta5',
  'minecraft',
];

/** Parses `tasklist /FO CSV /NH` output: "name","pid","session","session#","mem". */
export function parseTasklistCsv(raw: string): GameProcess[] {
  const out: GameProcess[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('INFO:')) continue;
    const cells = trimmed.split('","').map((cell) => cell.replace(/^"|"$/g, ''));
    if (cells.length < 2) continue;
    const pid = Number(cells[1]);
    if (!Number.isFinite(pid)) continue;
    out.push({ name: cells[0], pid });
  }
  return out;
}

/** Parses `ps -eo comm=,pid=` output: "name 1234". */
export function parsePsList(raw: string): GameProcess[] {
  const out: GameProcess[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const match = line.trim().match(/^(.+?)\s+(\d+)$/);
    if (!match) continue;
    out.push({ name: match[1].trim(), pid: Number(match[2]) });
  }
  return out;
}

/** First running process whose executable is a known game, or null. */
export function findRunningGame(
  processes: GameProcess[],
  known: string[] = KNOWN_GAME_EXECUTABLES,
): GameProcess | null {
  const knownSet = new Set(known.map((name) => name.toLowerCase()));
  for (const process of processes) {
    const base = process.name.split(/[\\/]/).pop()?.toLowerCase() ?? '';
    if (knownSet.has(base)) return process;
  }
  return null;
}

/** CPU busy percentage between two os.cpus() samples. */
export function computeCpuPercent(
  previous: Array<{ idle: number; total: number }>,
  current: Array<{ idle: number; total: number }>,
): number | null {
  if (!previous.length || previous.length !== current.length) return null;
  let idleDelta = 0;
  let totalDelta = 0;
  for (let i = 0; i < current.length; i += 1) {
    idleDelta += current[i].idle - previous[i].idle;
    totalDelta += current[i].total - previous[i].total;
  }
  if (totalDelta <= 0) return null;
  const busy = 100 - (idleDelta / totalDelta) * 100;
  return Math.min(100, Math.max(0, Math.round(busy)));
}

function sampleCpus(): Array<{ idle: number; total: number }> {
  return os.cpus().map((cpu) => {
    const times = cpu.times;
    const total = times.user + times.nice + times.sys + times.idle + times.irq;
    return { idle: times.idle, total };
  });
}

function run(command: string, args: string[], timeoutMs = 4000): Promise<string> {
  return new Promise((resolve) => {
    execFile(command, args, { timeout: timeoutMs, windowsHide: true }, (error, stdout) => {
      resolve(error ? '' : String(stdout || ''));
    });
  });
}

async function readProcesses(): Promise<GameProcess[]> {
  if (process.platform === 'win32') {
    return parseTasklistCsv(await run('tasklist', ['/FO', 'CSV', '/NH']));
  }
  return parsePsList(await run('ps', ['-eo', 'comm=,pid=']));
}

async function readGpuPercent(): Promise<number | null> {
  if (process.platform !== 'win32') return null;
  // PDH through PowerShell: no native module, no extra binary to ship.
  const raw = await run('powershell', [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    "(Get-Counter '\\GPU Engine(*)\\Utilization Percentage' -ErrorAction SilentlyContinue).CounterSamples | " +
      'Measure-Object -Property CookedValue -Sum | Select-Object -ExpandProperty Sum',
  ], 6000);
  const value = Number(String(raw).trim().split(/\r?\n/).pop());
  if (!Number.isFinite(value)) return null;
  return Math.min(100, Math.max(0, Math.round(value)));
}

async function readTemperature(): Promise<number | null> {
  if (process.platform !== 'win32') return null;
  // ACPI thermal zone, in tenths of a Kelvin. Often unavailable, so it is optional.
  const raw = await run('powershell', [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    '(Get-CimInstance -Namespace root/WMI -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction SilentlyContinue | ' +
      'Measure-Object -Property CurrentTemperature -Average).Average',
  ], 6000);
  const tenthsKelvin = Number(String(raw).trim().split(/\r?\n/).pop());
  if (!Number.isFinite(tenthsKelvin) || tenthsKelvin <= 0) return null;
  const celsius = tenthsKelvin / 10 - 273.15;
  if (celsius < 10 || celsius > 120) return null;
  return Math.round(celsius);
}

let previousSample = sampleCpus();

/**
 * One live reading. Cheap on purpose: os.cpus() and os.freemem() cost nothing, the
 * process list is a single short-lived spawn, and GPU/temperature are Windows-only.
 *
 * FPS is intentionally not implemented. Reading another process's frame rate needs
 * either an injected hook (a DLL inside the game, which is exactly the kind of thing
 * that gets an app flagged by anti-cheat) or Intel PresentMon (a separate signed
 * binary to ship and keep updated). Neither belongs in a 22MB notch app, so the panel
 * reports CPU, GPU, RAM and temperature only.
 */
export async function readPerformanceSnapshot(): Promise<PerformanceSnapshot> {
  const currentSample = sampleCpus();
  const cpuPercent = computeCpuPercent(previousSample, currentSample);
  previousSample = currentSample;

  const totalGb = os.totalmem() / 1024 ** 3;
  const freeGb = os.freemem() / 1024 ** 3;
  const usedGb = Math.max(0, totalGb - freeGb);

  const processes = await readProcesses();
  const game = findRunningGame(processes);

  const [gpuPercent, tempC] = await Promise.all([
    game ? readGpuPercent() : Promise.resolve(null),
    game ? readTemperature() : Promise.resolve(null),
  ]);

  return {
    supported: process.platform === 'win32' || process.platform === 'linux',
    at: Date.now(),
    game,
    cpuPercent,
    gpuPercent,
    ram: {
      usedGb: Number(usedGb.toFixed(1)),
      totalGb: Number(totalGb.toFixed(1)),
      percent: totalGb > 0 ? Math.round((usedGb / totalGb) * 100) : 0,
    },
    tempC,
    fps: null,
  };
}
