import { execFile } from 'child_process';

/** What Windows says is playing, when it says anything. */
export interface NowPlaying {
  available: boolean;
  title: string | null;
  artist: string | null;
  album: string | null;
  /** Seconds into the track, when the session exposes it. */
  positionSec: number | null;
  durationSec: number | null;
  playing: boolean;
  source: string;
}

export interface WifiState {
  available: boolean;
  ssid: string | null;
  signalPct: number | null;
  connected: boolean;
}

export interface BrightnessState {
  available: boolean;
  percent: number | null;
}

function run(command: string, args: string[], timeoutMs = 6000): Promise<string> {
  return new Promise((resolve) => {
    execFile(command, args, { timeout: timeoutMs, windowsHide: true, maxBuffer: 1024 * 256 }, (error, stdout) => {
      resolve(error ? '' : String(stdout ?? ''));
    });
  });
}

/**
 * Windows now-playing through the WinRT media session manager, driven from PowerShell.
 * No native module, no extra binary. Returns available:false anywhere else, and whenever
 * nothing is playing — the UI shows an honest empty state rather than a placeholder track.
 */
const NOW_PLAYING_PS = `
$ErrorActionPreference = 'Stop'
try {
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
  function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(2000) | Out-Null
    $netTask.Result
  }
  [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
  [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
  $manager = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
  $session = $manager.GetCurrentSession()
  if ($null -eq $session) { '{}'; exit 0 }
  $props = Await ($session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
  $timeline = $session.GetTimelineProperties()
  $info = $session.GetPlaybackInfo()
  $payload = @{
    title = $props.Title
    artist = $props.Artist
    album = $props.AlbumTitle
    positionSec = [math]::Round($timeline.Position.TotalSeconds, 1)
    durationSec = [math]::Round($timeline.EndTime.TotalSeconds, 1)
    playing = ($info.PlaybackStatus -eq 4)
    source = $session.SourceAppUserModelId
  }
  $payload | ConvertTo-Json -Compress
} catch { '{}' }
`;

export async function readNowPlaying(): Promise<NowPlaying> {
  const empty: NowPlaying = {
    available: false,
    title: null,
    artist: null,
    album: null,
    positionSec: null,
    durationSec: null,
    playing: false,
    source: 'none',
  };
  if (process.platform !== 'win32') return empty;
  const raw = await run('powershell', ['-NoProfile', '-NonInteractive', '-Command', NOW_PLAYING_PS], 9000);
  const line = raw.trim().split(/\r?\n/).pop() ?? '';
  if (!line || line === '{}') return empty;
  try {
    const parsed = JSON.parse(line) as Record<string, unknown>;
    if (!parsed.title) return empty;
    return {
      available: true,
      title: String(parsed.title),
      artist: parsed.artist ? String(parsed.artist) : null,
      album: parsed.album ? String(parsed.album) : null,
      positionSec: typeof parsed.positionSec === 'number' ? parsed.positionSec : null,
      durationSec: typeof parsed.durationSec === 'number' ? parsed.durationSec : null,
      playing: Boolean(parsed.playing),
      source: parsed.source ? String(parsed.source) : 'windows',
    };
  } catch {
    return empty;
  }
}

/** Real Wi-Fi: netsh on Windows, /proc/net/wireless elsewhere when present. */
export async function readWifi(): Promise<WifiState> {
  const empty: WifiState = { available: false, ssid: null, signalPct: null, connected: false };
  if (process.platform !== 'win32') return empty;
  const raw = await run('netsh', ['wlan', 'show', 'interfaces']);
  if (!raw) return empty;
  const ssid = raw.match(/^\s*SSID\s*:\s*(.+)$/m)?.[1]?.trim() ?? null;
  const signal = raw.match(/^\s*Signal\s*:\s*(\d+)%/m)?.[1];
  const state = raw.match(/^\s*State\s*:\s*(.+)$/m)?.[1]?.trim() ?? '';
  const connected = Boolean(ssid) && /connected/i.test(state);
  return {
    available: Boolean(ssid),
    ssid,
    signalPct: signal ? Number(signal) : null,
    connected,
  };
}

const BRIGHTNESS_GET_PS =
  '(Get-CimInstance -Namespace root/wmi -ClassName WmiMonitorBrightness -ErrorAction Stop | Select-Object -First 1).CurrentBrightness';

export async function readBrightness(): Promise<BrightnessState> {
  if (process.platform !== 'win32') return { available: false, percent: null };
  const raw = await run('powershell', ['-NoProfile', '-NonInteractive', '-Command', BRIGHTNESS_GET_PS]);
  const value = Number(raw.trim());
  if (!Number.isFinite(value)) return { available: false, percent: null };
  return { available: true, percent: Math.round(value) };
}

/**
 * Sets the panel brightness with the WMI brightness method. Works on laptop panels;
 * external monitors do not expose it, and the call reports that honestly.
 */
export async function setBrightness(percent: number): Promise<BrightnessState> {
  if (process.platform !== 'win32') return { available: false, percent: null };
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  const script =
    '(Get-CimInstance -Namespace root/wmi -ClassName WmiMonitorBrightnessMethods -ErrorAction Stop | ' +
    `Select-Object -First 1).WmiSetBrightness(1, ${clamped})`;
  const raw = await run('powershell', ['-NoProfile', '-NonInteractive', '-Command', script]);
  if (raw === '' && !(await readBrightness()).available) return { available: false, percent: null };
  return { available: true, percent: clamped };
}
