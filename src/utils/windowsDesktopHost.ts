/**
 * Generates the real Windows 10/11 desktop host (NUSA-Desktop.ps1) and
 * 1-click installers that run the FULL compiled NUSA React application
 * inside a borderless, always-on-top top-center Notch window powered by
 * a built-in zero-dependency PowerShell HttpListener (100% offline capable).
 */

export interface DesktopHostOptions {
  startWithWindows?: boolean;
  defaultPort?: number;
}

/**
 * Generates NUSA-Desktop.ps1 (pure ASCII + UTF-8 BOM) which:
 * 1. Serves %LOCALAPPDATA%\NUSA\app (the full built NUSA React SPA) on 127.0.0.1:<port>
 * 2. Launches Edge/Chrome in isolated --app mode pointing to http://127.0.0.1:<port>/?notch=1&desktop=1
 * 3. Strips the titlebar/borders via Win32 SetWindowLong + SetWindowPos(HWND_TOPMOST) + SetWindowRgn
 * 4. Dynamically resizes & reshapes the borderless Notch window when React posts to /__nusa_win
 * 5. Bridges real Windows Battery, Charger, CapsLock, and Media Keys via /__nusa_sys & /__nusa_media
 * 6. Runs a real Windows System Tray icon (nusa-icon.ico) with Show/Hide, Settings, Startup, Exit
 */
export function generateWindowsDesktopHostScript(options?: DesktopHostOptions): string {
  const startWithWindows = options?.startWithWindows !== false;
  const basePort = options?.defaultPort ?? 47321;

  // Prefix UTF-8 BOM so Windows PowerShell 5.1 always parses cleanly without mojibake
  return `\uFEFF#Requires -Version 5.1
<#
  NUSA for Windows 10 / 11 - Full Desktop Notch Host
  Made by YAMEN ELRAYS STUDIO
  Serves the full compiled NUSA app locally (100% offline) in a borderless,
  always-on-top top-center Dynamic Notch window with Windows System Tray support.
#>

$ErrorActionPreference = 'SilentlyContinue'

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Web

$InstallDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $InstallDir) { $InstallDir = Join-Path $env:LOCALAPPDATA 'NUSA' }
$AppDir     = Join-Path $InstallDir 'app'
$ProfileDir = Join-Path $InstallDir 'profile'
$PidFile    = Join-Path $InstallDir 'host.pid'
$IconPath   = Join-Path $AppDir 'nusa-icon.ico'
$RunRegPath = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'
$RunRegName = 'NUSADesktopNotch'
$LauncherVbs = Join-Path $InstallDir 'NUSA-Launch.vbs'

# Stop any previous NUSA host cleanly before starting
if (Test-Path $PidFile) {
    try {
        $oldPid = [int](Get-Content -LiteralPath $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
        if ($oldPid -gt 0 -and $oldPid -ne $PID) {
            Stop-Process -Id $oldPid -Force -ErrorAction SilentlyContinue
            Start-Sleep -Milliseconds 180
        }
    } catch {}
}
try { Set-Content -LiteralPath $PidFile -Value $PID -Encoding Ascii } catch {}

function Set-NusaStartup([bool]$Enable) {
    try {
        if ($Enable) {
            if (-not (Test-Path $RunRegPath)) { New-Item -Path $RunRegPath -Force | Out-Null }
            if (Test-Path $LauncherVbs) {
                $cmd = "wscript.exe \`"$LauncherVbs\`""
            } else {
                $selfPath = $MyInvocation.MyCommand.Path
                $cmd = "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \`"$selfPath\`""
            }
            Set-ItemProperty -Path $RunRegPath -Name $RunRegName -Value $cmd -Force
        } else {
            Remove-ItemProperty -Path $RunRegPath -Name $RunRegName -ErrorAction SilentlyContinue
        }
    } catch {}
}

function Test-NusaStartup {
    try {
        $v = Get-ItemProperty -Path $RunRegPath -Name $RunRegName -ErrorAction SilentlyContinue
        return ($null -ne $v)
    } catch { return $false }
}

if ($${startWithWindows ? 'true' : 'false'}) {
    Set-NusaStartup -Enable $true
}

# Win32 APIs for borderless topmost window shaping, media keys, and CapsLock
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;

public static class NusaWin32 {
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern int GetWindowLong(IntPtr hWnd, int nIndex);

    [DllImport("user32.dll")]
    public static extern int SetWindowLong(IntPtr hWnd, int nIndex, int dwNewLong);

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

    [DllImport("user32.dll")]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll")]
    public static extern bool PostMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);

    [DllImport("gdi32.dll")]
    public static extern IntPtr CreateRoundRectRgn(int x1, int y1, int x2, int y2, int cx, int cy);

    [DllImport("user32.dll")]
    public static extern int SetWindowRgn(IntPtr hWnd, IntPtr hRgn, bool bRedraw);

    [DllImport("dwmapi.dll")]
    public static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

    [DllImport("user32.dll")]
    public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

    [DllImport("user32.dll")]
    public static extern short GetKeyState(int nVirtKey);

    [DllImport("user32.dll")]
    public static extern uint GetDpiForWindow(IntPtr hwnd);

    [DllImport("user32.dll")]
    public static extern bool SetProcessDPIAware();

    public const int GWL_STYLE   = -16;
    public const int GWL_EXSTYLE = -20;

    public const int WS_CAPTION     = 0x00C00000;
    public const int WS_THICKFRAME  = 0x00040000;
    public const int WS_MINIMIZEBOX = 0x00020000;
    public const int WS_MAXIMIZEBOX = 0x00010000;
    public const int WS_SYSMENU     = 0x00080000;
    public const int WS_BORDER      = 0x00800000;
    public const int WS_POPUP       = unchecked((int)0x80000000);

    public const int WS_EX_TOOLWINDOW = 0x00000080;
    public const int WS_EX_APPWINDOW  = 0x00040000;
    public const int WS_EX_TOPMOST    = 0x00000008;

    public static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
    public const uint SWP_NOACTIVATE   = 0x0010;
    public const uint SWP_FRAMECHANGED = 0x0020;
    public const uint SWP_SHOWWINDOW   = 0x0040;
    public const uint WM_CLOSE         = 0x0010;

    public const byte VK_MEDIA_NEXT_TRACK = 0xB0;
    public const byte VK_MEDIA_PREV_TRACK = 0xB1;
    public const byte VK_MEDIA_PLAY_PAUSE = 0xB3;
    public const byte VK_VOLUME_MUTE      = 0xAD;
    public const byte VK_VOLUME_DOWN      = 0xAE;
    public const byte VK_VOLUME_UP        = 0xAF;
    public const int  VK_CAPITAL          = 0x14;
    public const uint KEYEVENTF_KEYUP     = 0x0002;

    public static void SendKey(byte vk) {
        keybd_event(vk, 0, 0, UIntPtr.Zero);
        keybd_event(vk, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
    }

    public static bool IsCapsLockOn() {
        return (GetKeyState(VK_CAPITAL) & 0x0001) != 0;
    }

    public static IntPtr FindNusaWindow() {
        IntPtr found = IntPtr.Zero;
        EnumWindows((hWnd, lParam) => {
            if (!IsWindowVisible(hWnd)) return true;
            var cls = new StringBuilder(64);
            GetClassName(hWnd, cls, cls.Capacity);
            string clsName = cls.ToString();
            if (clsName != "Chrome_WidgetWin_1") return true;

            var sb = new StringBuilder(256);
            GetWindowText(hWnd, sb, sb.Capacity);
            string title = sb.ToString();
            if (title.Contains("NUSA_DESKTOP_NOTCH_HOST")) {
                found = hWnd;
                return false;
            }
            return true;
        }, IntPtr.Zero);
        return found;
    }

    public static void ApplyNotchFrame(IntPtr hWnd, int cssW, int cssH, int cssRadius, bool modalCenter, int screenW, int screenH) {
        if (hWnd == IntPtr.Zero || !IsWindow(hWnd)) return;

        double scale = 1.0;
        try {
            uint dpi = GetDpiForWindow(hWnd);
            if (dpi >= 96 && dpi <= 384) scale = dpi / 96.0;
        } catch {}

        int w = Math.Max(120, (int)Math.Round(cssW * scale));
        int h = Math.Max(28,  (int)Math.Round(cssH * scale));
        int r = Math.Max(8,   (int)Math.Round(cssRadius * scale));

        int style = GetWindowLong(hWnd, GWL_STYLE);
        style &= ~(WS_CAPTION | WS_THICKFRAME | WS_MINIMIZEBOX | WS_MAXIMIZEBOX | WS_SYSMENU | WS_BORDER);
        style |= WS_POPUP;
        SetWindowLong(hWnd, GWL_STYLE, style);

        int exStyle = GetWindowLong(hWnd, GWL_EXSTYLE);
        exStyle |= (WS_EX_TOOLWINDOW | WS_EX_TOPMOST);
        exStyle &= ~WS_EX_APPWINDOW;
        SetWindowLong(hWnd, GWL_EXSTYLE, exStyle);

        try {
            int cornerPref = 1; // DWMWCP_DONOTROUND (we shape the exact region ourselves)
            DwmSetWindowAttribute(hWnd, 33, ref cornerPref, sizeof(int));
        } catch {}

        int left = Math.Max(0, (screenW - w) / 2);
        int top  = modalCenter ? Math.Max(24, (screenH - h) / 2) : 0;

        SetWindowPos(hWnd, HWND_TOPMOST, left, top, w, h, SWP_FRAMECHANGED | SWP_NOACTIVATE | SWP_SHOWWINDOW);

        // Read actual window bounds in case Edge/Chrome enforced a minimum window width/height
        int actualW = w;
        int actualH = h;
        RECT rect;
        if (GetWindowRect(hWnd, out rect)) {
            int rw = rect.Right - rect.Left;
            int rh = rect.Bottom - rect.Top;
            if (rw > 0) actualW = rw;
            if (rh > 0) actualH = rh;
        }

        if (actualW != w || (modalCenter && actualH != h)) {
            int adjLeft = Math.Max(0, (screenW - actualW) / 2);
            int adjTop  = modalCenter ? Math.Max(24, (screenH - actualH) / 2) : 0;
            SetWindowPos(hWnd, HWND_TOPMOST, adjLeft, adjTop, actualW, actualH, SWP_NOACTIVATE | SWP_SHOWWINDOW);
        }

        if (modalCenter) {
            IntPtr modalRgn = CreateRoundRectRgn(0, 0, actualW + 1, actualH + 1, r * 2, r * 2);
            if (modalRgn != IntPtr.Zero) {
                SetWindowRgn(hWnd, modalRgn, true);
            }
        } else {
            // Center the Notch clip horizontally inside actualW so the centered React Notch is never offset
            int x1 = Math.Max(0, (actualW - w) / 2);
            int x2 = Math.Min(actualW, x1 + w);
            IntPtr rgn = CreateRoundRectRgn(x1, -r, x2 + 1, h + 1, r * 2, r * 2);
            if (rgn != IntPtr.Zero) {
                SetWindowRgn(hWnd, rgn, true);
            }
        }
    }
}
"@

try { [NusaWin32]::SetProcessDPIAware() | Out-Null } catch {}

# Pick a free local port on 127.0.0.1 (no admin needed)
$listener = $null
$port = ${basePort}
for ($p = ${basePort}; $p -lt (${basePort} + 20); $p++) {
    try {
        $tryListener = New-Object System.Net.HttpListener
        $tryListener.Prefixes.Add("http://127.0.0.1:$p/")
        $tryListener.Start()
        $listener = $tryListener
        $port = $p
        break
    } catch {
        try { $tryListener.Close() } catch {}
    }
}

if ($null -eq $listener) {
    [System.Windows.Forms.MessageBox]::Show("Could not start local NUSA service on 127.0.0.1.", "NUSA", "OK", "Error") | Out-Null
    exit 1
}

# Shared thread-safe state between background HTTP server and UI timer
$shared = [System.Collections.Hashtable]::Synchronized(@{
    Running      = $true
    Dirty        = $true
    Width        = 170
    Height       = 34
    Radius       = 18
    Modal        = $false
    OpenSettings = $false
    Hidden       = $false
    AppDir       = $AppDir
    Listener     = $listener
})

# Background HTTP server runspace serving the full built NUSA React app + local Windows bridge APIs
$serverRunspace = [runspacefactory]::CreateRunspace()
$serverRunspace.Open()
$serverPS = [powershell]::Create()
$serverPS.Runspace = $serverRunspace
[void]$serverPS.AddScript({
    param($shared)

    function Get-MimeType([string]$ext) {
        switch ($ext.ToLowerInvariant()) {
            '.html' { return 'text/html; charset=utf-8' }
            '.js'   { return 'application/javascript; charset=utf-8' }
            '.mjs'  { return 'application/javascript; charset=utf-8' }
            '.css'  { return 'text/css; charset=utf-8' }
            '.json' { return 'application/json; charset=utf-8' }
            '.webmanifest' { return 'application/manifest+json; charset=utf-8' }
            '.svg'  { return 'image/svg+xml' }
            '.png'  { return 'image/png' }
            '.ico'  { return 'image/x-icon' }
            '.webp' { return 'image/webp' }
            '.woff2'{ return 'font/woff2' }
            default { return 'application/octet-stream' }
        }
    }

    function Send-Json($resp, $obj, [int]$code = 200) {
        $json = ($obj | ConvertTo-Json -Depth 6 -Compress)
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $resp.StatusCode = $code
        $resp.ContentType = 'application/json; charset=utf-8'
        $resp.ContentLength64 = $bytes.Length
        $resp.OutputStream.Write($bytes, 0, $bytes.Length)
        $resp.OutputStream.Close()
    }

    $listener = $shared.Listener
    $appDir   = $shared.AppDir

    while ($shared.Running -and $listener.IsListening) {
        try {
            $ctx = $listener.GetContext()
        } catch {
            break
        }
        try {
            $req  = $ctx.Request
            $resp = $ctx.Response
            $resp.Headers.Add('Cache-Control', 'no-store')
            $path = $req.Url.AbsolutePath

            if ($path -eq '/__nusa_win' -and $req.HttpMethod -eq 'POST') {
                $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                $body = $reader.ReadToEnd()
                $reader.Close()
                try {
                    $data = $body | ConvertFrom-Json
                    if ($data.width)  { $shared.Width  = [int]$data.width }
                    if ($data.height) { $shared.Height = [int]$data.height }
                    if ($data.radius) { $shared.Radius = [int]$data.radius }
                    $shared.Modal = [bool]$data.modal
                    $shared.Dirty = $true
                } catch {}
                Send-Json $resp @{ ok = $true }
                continue
            }

            if ($path -eq '/__nusa_sys') {
                $power = [System.Windows.Forms.SystemInformation]::PowerStatus
                $pct = if ($power.BatteryChargeStatus -eq 'NoSystemBattery') { 100 } else { [int][math]::Round($power.BatteryLifePercent * 100) }
                $charging = ($power.PowerLineStatus -eq [System.Windows.Forms.PowerLineStatus]::Online)
                $caps = [NusaWin32]::IsCapsLockOn()
                $openSettings = [bool]$shared.OpenSettings
                if ($openSettings) { $shared.OpenSettings = $false }
                Send-Json $resp @{
                    batteryLevel = $pct
                    isCharging   = $charging
                    capsLock     = $caps
                    openSettings = $openSettings
                }
                continue
            }

            if ($path -eq '/__nusa_media' -and $req.HttpMethod -eq 'POST') {
                $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                $body = $reader.ReadToEnd()
                $reader.Close()
                try {
                    $data = $body | ConvertFrom-Json
                    switch ($data.action) {
                        'playpause' { [NusaWin32]::SendKey([NusaWin32]::VK_MEDIA_PLAY_PAUSE) }
                        'next'      { [NusaWin32]::SendKey([NusaWin32]::VK_MEDIA_NEXT_TRACK) }
                        'prev'      { [NusaWin32]::SendKey([NusaWin32]::VK_MEDIA_PREV_TRACK) }
                        'volup'     { [NusaWin32]::SendKey([NusaWin32]::VK_VOLUME_UP) }
                        'voldown'   { [NusaWin32]::SendKey([NusaWin32]::VK_VOLUME_DOWN) }
                        'mute'      { [NusaWin32]::SendKey([NusaWin32]::VK_VOLUME_MUTE) }
                    }
                } catch {}
                Send-Json $resp @{ ok = $true }
                continue
            }

            if ($path -eq '/api/prayer-times') {
                try {
                    $q = [System.Web.HttpUtility]::ParseQueryString($req.Url.Query)
                    $city = if ($q['city']) { $q['city'] } else { 'Cairo' }
                    $country = if ($q['country']) { $q['country'] } else { 'Egypt' }
                    $method = if ($q['method']) { $q['method'] } else { 'Egyptian Survey' }
                    $mId = 5
                    if ($method -match 'Qura') { $mId = 4 }
                    elseif ($method -match 'ISNA') { $mId = 2 }
                    elseif ($method -match 'Karachi') { $mId = 1 }
                    elseif ($method -match 'MWL|Muslim World') { $mId = 3 }
                    $dateStr = (Get-Date).ToString('dd-MM-yyyy')
                    $apiUrl = "https://api.aladhan.com/v1/timingsByCity/$dateStr?city=$([uri]::EscapeDataString($city))&country=$([uri]::EscapeDataString($country))&method=$mId"
                    $res = Invoke-RestMethod -Uri $apiUrl -TimeoutSec 5
                    if ($res -and $res.data -and $res.data.timings) {
                        $t = $res.data.timings
                        $clean = { param($v) if ($v -match '([0-9]{1,2}:[0-9]{2})') { $parts = $Matches[1].Split(':'); return ($parts[0].PadLeft(2,'0') + ':' + $parts[1]) } return '00:00' }
                        $timings = @(
                            @{ id = 'fajr';    nameAr = 'Fajr';    nameEn = 'Fajr';    time = (& $clean $t.Fajr) },
                            @{ id = 'dhuhr';   nameAr = 'Dhuhr';   nameEn = 'Dhuhr';   time = (& $clean $t.Dhuhr) },
                            @{ id = 'asr';     nameAr = 'Asr';     nameEn = 'Asr';     time = (& $clean $t.Asr) },
                            @{ id = 'maghrib'; nameAr = 'Maghrib'; nameEn = 'Maghrib'; time = (& $clean $t.Maghrib) },
                            @{ id = 'isha';    nameAr = 'Isha';    nameEn = 'Isha';    time = (& $clean $t.Isha) }
                        )
                        Send-Json $resp @{ timings = $timings; source = 'aladhan-live' }
                        continue
                    }
                } catch {}
                Send-Json $resp @{ error = 'offline' } 502
                continue
            }

            if ($path -eq '/api/adhan-audio') {
                $q = [System.Web.HttpUtility]::ParseQueryString($req.Url.Query)
                $voice = if ($q['voice']) { $q['voice'] } else { 'mishary' }
                $audioMap = @{
                    'mishary'       = 'https://cdn.aladhan.com/audio/adhans/a1.mp3'
                    'nafees'        = 'https://cdn.aladhan.com/audio/adhans/a2.mp3'
                    'zahrani'       = 'https://cdn.aladhan.com/audio/adhans/a3.mp3'
                    'makkah'        = 'https://cdn.aladhan.com/audio/adhans/a4.mp3'
                    'madinah'       = 'https://cdn.aladhan.com/audio/adhans/a7.mp3'
                    'egypt'         = 'https://cdn.aladhan.com/audio/adhans/a9.mp3'
                    'mustafa'       = 'https://cdn.aladhan.com/audio/adhans/a1.mp3'
                    'alafasy_dubai' = 'https://cdn.aladhan.com/audio/adhans/a2.mp3'
                }
                $targetAudio = if ($audioMap.ContainsKey($voice)) { $audioMap[$voice] } else { $audioMap['mishary'] }
                $resp.StatusCode = 302
                $resp.RedirectLocation = $targetAudio
                $resp.OutputStream.Close()
                continue
            }

            if ($path -eq '/api/health') {
                Send-Json $resp @{ ok = $true; host = 'windows-desktop' }
                continue
            }

            if ($path -eq '/registerSW.js') {
                $noopJs = [System.Text.Encoding]::UTF8.GetBytes('/* local desktop host */')
                $resp.StatusCode = 200
                $resp.ContentType = 'application/javascript; charset=utf-8'
                $resp.ContentLength64 = $noopJs.Length
                $resp.OutputStream.Write($noopJs, 0, $noopJs.Length)
                $resp.OutputStream.Close()
                continue
            }

            # Static file serving from %LOCALAPPDATA%\\NUSA\\app
            $relPath = $path.TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = 'index.html' }
            $safeRel = $relPath.Replace('..', '')
            $winRel = $safeRel.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
            $fullPath = Join-Path $appDir $winRel
            if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
                if (-not [System.IO.Path]::HasExtension($safeRel)) {
                    $fullPath = Join-Path $appDir 'index.html'
                }
            }
            if (Test-Path -LiteralPath $fullPath -PathType Leaf) {
                $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                $ext = [System.IO.Path]::GetExtension($fullPath)
                $resp.StatusCode = 200
                $resp.ContentType = Get-MimeType $ext
                $resp.ContentLength64 = $bytes.Length
                $resp.OutputStream.Write($bytes, 0, $bytes.Length)
                $resp.OutputStream.Close()
            } else {
                $resp.StatusCode = 404
                $resp.OutputStream.Close()
            }
        } catch {
            try { $ctx.Response.OutputStream.Close() } catch {}
        }
    }
}).AddArgument($shared)
$serverAsync = $serverPS.BeginInvoke()

# Locate Edge or Chrome executable
function Find-ChromiumBrowser {
    $candidates = @(
        (Join-Path $env:ProgramFiles 'Microsoft\\Edge\\Application\\msedge.exe'),
        (Join-Path \${env:ProgramFiles(x86)} 'Microsoft\\Edge\\Application\\msedge.exe'),
        (Join-Path $env:LOCALAPPDATA 'Microsoft\\Edge\\Application\\msedge.exe'),
        (Join-Path $env:ProgramFiles 'Google\\Chrome\\Application\\chrome.exe'),
        (Join-Path \${env:ProgramFiles(x86)} 'Google\\Chrome\\Application\\chrome.exe'),
        (Join-Path $env:LOCALAPPDATA 'Google\\Chrome\\Application\\chrome.exe')
    )
    foreach ($c in $candidates) {
        if ($c -and (Test-Path -LiteralPath $c)) { return $c }
    }
    return 'msedge.exe'
}

if (-not (Test-Path -LiteralPath $ProfileDir)) {
    New-Item -ItemType Directory -Path $ProfileDir -Force | Out-Null
}

$browserExe = Find-ChromiumBrowser
$screenBounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$initLeft = [int](($screenBounds.Width - 190) / 2)
$notchUrl = "http://127.0.0.1:$port/?notch=1&desktop=1"
$browserArgs = "--app=\`"$notchUrl\`" --user-data-dir=\`"$ProfileDir\`" --window-size=190,42 --window-position=$initLeft,0 --no-first-run --no-default-browser-check --disable-features=msEdgeSidebarV2 --force-dark-mode"

$browserProc = Start-Process -FilePath $browserExe -ArgumentList $browserArgs -PassThru

# Create Windows System Tray Icon
$trayIcon = New-Object System.Windows.Forms.NotifyIcon
if (Test-Path -LiteralPath $IconPath) {
    try { $trayIcon.Icon = New-Object System.Drawing.Icon($IconPath) } catch {}
}
if ($null -eq $trayIcon.Icon) {
    $trayIcon.Icon = [System.Drawing.SystemIcons]::Application
}
$trayIcon.Text = 'NUSA for Windows'
$trayIcon.Visible = $true

$script:nusaHwnd = [IntPtr]::Zero
$script:frameReapplyCount = 0

$trayMenu = New-Object System.Windows.Forms.ContextMenuStrip

$showHideItem = $trayMenu.Items.Add('Show / Hide Notch')
$showHideItem.Add_Click({
    if ($script:nusaHwnd -ne [IntPtr]::Zero -and [NusaWin32]::IsWindow($script:nusaHwnd)) {
        if ($shared.Hidden) {
            $shared.Hidden = $false
            [NusaWin32]::ShowWindow($script:nusaHwnd, 4) | Out-Null
            $shared.Dirty = $true
        } else {
            $shared.Hidden = $true
            [NusaWin32]::ShowWindow($script:nusaHwnd, 0) | Out-Null
        }
    }
})

$settingsItem = $trayMenu.Items.Add('Settings')
$settingsItem.Add_Click({
    $shared.OpenSettings = $true
    if ($script:nusaHwnd -ne [IntPtr]::Zero -and $shared.Hidden) {
        $shared.Hidden = $false
        [NusaWin32]::ShowWindow($script:nusaHwnd, 4) | Out-Null
    }
})

$startupItem = $trayMenu.Items.Add('Start with Windows')
$startupItem.CheckOnClick = $true
$startupItem.Checked = (Test-NusaStartup)
$startupItem.Add_Click({
    Set-NusaStartup -Enable $startupItem.Checked
})

$trayMenu.Items.Add('-') | Out-Null

$exitItem = $trayMenu.Items.Add('Exit NUSA')
$exitItem.Add_Click({
    $shared.Running = $false
    try {
        if ($script:nusaHwnd -ne [IntPtr]::Zero -and [NusaWin32]::IsWindow($script:nusaHwnd)) {
            [NusaWin32]::PostMessage($script:nusaHwnd, [NusaWin32]::WM_CLOSE, [IntPtr]::Zero, [IntPtr]::Zero) | Out-Null
        }
    } catch {}
    try { $listener.Stop(); $listener.Close() } catch {}
    try { $trayIcon.Visible = $false; $trayIcon.Dispose() } catch {}
    [System.Windows.Forms.Application]::Exit()
})

$trayIcon.ContextMenuStrip = $trayMenu
$trayIcon.Add_MouseClick({
    param($s, $e)
    if ($e.Button -eq [System.Windows.Forms.MouseButtons]::Left) {
        if ($script:nusaHwnd -ne [IntPtr]::Zero -and [NusaWin32]::IsWindow($script:nusaHwnd)) {
            $shared.Hidden = $false
            [NusaWin32]::ShowWindow($script:nusaHwnd, 4) | Out-Null
            $shared.Dirty = $true
        }
    }
})

# UI Timer: acquires Edge HWND, strips titlebar, applies topmost + dynamic Notch geometry
$uiTimer = New-Object System.Windows.Forms.Timer
$uiTimer.Interval = 50
$script:ticksSinceStart = 0

$uiTimer.Add_Tick({
    $script:ticksSinceStart++

    if ($script:nusaHwnd -eq [IntPtr]::Zero -or -not [NusaWin32]::IsWindow($script:nusaHwnd)) {
        $found = [NusaWin32]::FindNusaWindow()
        if ($found -ne [IntPtr]::Zero) {
            $script:nusaHwnd = $found
            $script:frameReapplyCount = 6
            $shared.Dirty = $true
        } elseif ($script:ticksSinceStart -gt 300) {
            # If user closed the window and didn't relaunch after 15s, keep tray alive or wait
        }
        return
    }

    if (-not $shared.Hidden -and ($shared.Dirty -or $script:frameReapplyCount -gt 0)) {
        $shared.Dirty = $false
        if ($script:frameReapplyCount -gt 0) { $script:frameReapplyCount-- }
        $sb = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
        [NusaWin32]::ApplyNotchFrame(
            $script:nusaHwnd,
            [int]$shared.Width,
            [int]$shared.Height,
            [int]$shared.Radius,
            [bool]$shared.Modal,
            $sb.Width,
            $sb.Height
        )
    }
})
$uiTimer.Start()

try {
    [System.Windows.Forms.Application]::Run()
} finally {
    $shared.Running = $false
    try { $uiTimer.Stop(); $uiTimer.Dispose() } catch {}
    try { $listener.Stop(); $listener.Close() } catch {}
    try { $serverPS.Dispose(); $serverRunspace.Close() } catch {}
    try { $trayIcon.Visible = $false; $trayIcon.Dispose() } catch {}
    try { Remove-Item -LiteralPath $PidFile -Force -ErrorAction SilentlyContinue } catch {}
}
`;
}

/**
 * Generates Install-NUSA.cmd placed INSIDE NusaSetup.zip.
 * Copies app/ + NUSA-Desktop.ps1 into %LOCALAPPDATA%\NUSA, creates silent launcher,
 * Desktop shortcut with nusa-icon.ico, optional Start with Windows, and launches immediately.
 */
export function generateZipFolderInstallerCmd(options?: {
  startWithWindows?: boolean;
}): string {
  const autoStart = options?.startWithWindows !== false;
  return [
    '@echo off',
    'setlocal EnableExtensions',
    'title NUSA for Windows - Installer',
    'echo.',
    'echo  ====================================================',
    'echo   NUSA for Windows 11  ^|  Made by YAMEN ELRAYS STUDIO',
    'echo   Full Dynamic Notch (100%% Offline Local Bundle)',
    'echo  ====================================================',
    'echo.',
    'set "SRC_DIR=%~dp0"',
    'set "INSTALL_DIR=%LOCALAPPDATA%\\NUSA"',
    'set "APP_DIR=%INSTALL_DIR%\\app"',
    'set "PS_FILE=%INSTALL_DIR%\\NUSA-Desktop.ps1"',
    'set "LAUNCHER_VBS=%INSTALL_DIR%\\NUSA-Launch.vbs"',
    'set "STARTUP_VBS=%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\NUSA-Notch.vbs"',
    'set "DESKTOP_LNK=%USERPROFILE%\\Desktop\\NUSA.lnk"',
    'set "ICON_FILE=%APP_DIR%\\nusa-icon.ico"',
    '',
    'if not exist "%SRC_DIR%app\\index.html" (',
    '  echo ERROR: Please extract ALL files from NusaSetup.zip first, then run Install-NUSA.cmd.',
    '  pause',
    '  exit /b 1',
    ')',
    '',
    'echo [1/4] Stopping any previous NUSA instance and copying files to %INSTALL_DIR%...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match \'NUSA-(Notch|Desktop)\\.ps1\' -or $_.CommandLine -match \'NUSA\\\\profile\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1',
    'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
    'if not exist "%APP_DIR%" mkdir "%APP_DIR%"',
    'xcopy "%SRC_DIR%app\\*" "%APP_DIR%\\" /E /I /Y /Q >nul',
    'copy /Y "%SRC_DIR%NUSA-Desktop.ps1" "%PS_FILE%" >nul',
    '',
    'echo [2/4] Creating silent Windows launcher...',
    '(',
    '  echo Set WshShell = CreateObject("WScript.Shell"^)',
    '  echo WshShell.Run "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File ""%PS_FILE%""", 0, False',
    ') > "%LAUNCHER_VBS%"',
    '',
    autoStart
      ? 'copy /Y "%LAUNCHER_VBS%" "%STARTUP_VBS%" >nul'
      : 'if exist "%STARTUP_VBS%" del /f /q "%STARTUP_VBS%"',
    '',
    'echo [3/4] Creating Desktop shortcut (NUSA)...',
    'set "NUSA_LNK=%DESKTOP_LNK%"',
    'set "NUSA_VBS=%LAUNCHER_VBS%"',
    'set "NUSA_DIR=%INSTALL_DIR%"',
    'set "NUSA_ICO=%ICON_FILE%"',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut($env:NUSA_LNK); $s.TargetPath = \'wscript.exe\'; $s.Arguments = \'\"\' + $env:NUSA_VBS + \'\"\'; $s.WorkingDirectory = $env:NUSA_DIR; if (Test-Path $env:NUSA_ICO) { $s.IconLocation = $env:NUSA_ICO }; $s.Description = \'NUSA Dynamic Notch for Windows\'; $s.Save()" >nul 2>&1',
    '',
    'echo [4/4] Launching NUSA Dynamic Notch...',
    'start "" wscript.exe "%LAUNCHER_VBS%"',
    'echo.',
    'echo  Done! NUSA is now running at the top of your screen.',
    'echo  Look for the NUSA icon in your System Tray (bottom-right).',
    'timeout /t 2 /nobreak >nul',
    'endlocal',
    'exit /b 0',
    '',
  ].join('\r\n');
}

/**
 * Generates a single standalone self-extracting Install-NUSA.cmd (NO ZIP extraction needed!)
 * that embeds the entire compressed NUSA bundle ZIP (app/* + NUSA-Desktop.ps1) as Base64
 * after :::NUSA_BUNDLE_ZIP_BASE64:::, extracts it to %LOCALAPPDATA%\NUSA, and launches immediately.
 */
export function generateSelfExtractingBundleCmd(
  bundleZipBuffer: Buffer,
  options?: { startWithWindows?: boolean },
): string {
  const autoStart = options?.startWithWindows !== false;
  const b64 = bundleZipBuffer.toString('base64');
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 76) {
    lines.push(b64.slice(i, i + 76));
  }

  return [
    '@echo off',
    'setlocal EnableExtensions',
    'title NUSA for Windows - 1-Click Installer',
    'echo.',
    'echo  ====================================================',
    'echo   NUSA for Windows 11  ^|  Made by YAMEN ELRAYS STUDIO',
    'echo   Full Dynamic Notch (1-Click Offline Installer)',
    'echo  ====================================================',
    'echo.',
    'set "INSTALL_DIR=%LOCALAPPDATA%\\NUSA"',
    'set "APP_DIR=%INSTALL_DIR%\\app"',
    'set "PS_FILE=%INSTALL_DIR%\\NUSA-Desktop.ps1"',
    'set "LAUNCHER_VBS=%INSTALL_DIR%\\NUSA-Launch.vbs"',
    'set "STARTUP_VBS=%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\NUSA-Notch.vbs"',
    'set "DESKTOP_LNK=%USERPROFILE%\\Desktop\\NUSA.lnk"',
    'set "ICON_FILE=%APP_DIR%\\nusa-icon.ico"',
    'set "NUSA_SELF=%~f0"',
    'set "NUSA_DIR=%INSTALL_DIR%"',
    '',
    'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
    '',
    'echo [1/4] Stopping any previous NUSA instance and extracting full app bundle...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match \'NUSA-(Notch|Desktop)\\.ps1\' -or $_.CommandLine -match \'NUSA\\\\profile\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; $lines = [System.IO.File]::ReadAllLines($env:NUSA_SELF); $idx = [Array]::IndexOf($lines, \':::NUSA_BUNDLE_ZIP_BASE64:::\'); if ($idx -lt 0) { exit 2 }; $b64 = ($lines[($idx + 1)..($lines.Length - 1)] -join \'\').Trim(); $zipPath = Join-Path $env:TEMP (\'nusa-bundle-\' + $PID + \'.zip\'); [System.IO.File]::WriteAllBytes($zipPath, [System.Convert]::FromBase64String($b64)); $appDir = Join-Path $env:NUSA_DIR \'app\'; if (Test-Path $appDir) { Remove-Item -LiteralPath $appDir -Recurse -Force -ErrorAction SilentlyContinue }; $psFile = Join-Path $env:NUSA_DIR \'NUSA-Desktop.ps1\'; if (Test-Path $psFile) { Remove-Item -LiteralPath $psFile -Force -ErrorAction SilentlyContinue }; [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $env:NUSA_DIR); Remove-Item -LiteralPath $zipPath -Force -ErrorAction SilentlyContinue"',
    'if errorlevel 1 (',
    '  echo ERROR: Could not extract NUSA bundle.',
    '  pause',
    '  exit /b 1',
    ')',
    '',
    'echo [2/4] Creating silent Windows launcher...',
    '(',
    '  echo Set WshShell = CreateObject("WScript.Shell"^)',
    '  echo WshShell.Run "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File ""%PS_FILE%""", 0, False',
    ') > "%LAUNCHER_VBS%"',
    '',
    autoStart
      ? 'copy /Y "%LAUNCHER_VBS%" "%STARTUP_VBS%" >nul'
      : 'if exist "%STARTUP_VBS%" del /f /q "%STARTUP_VBS%"',
    '',
    'echo [3/4] Creating Desktop shortcut (NUSA)...',
    'set "NUSA_LNK=%DESKTOP_LNK%"',
    'set "NUSA_VBS=%LAUNCHER_VBS%"',
    'set "NUSA_ICO=%ICON_FILE%"',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut($env:NUSA_LNK); $s.TargetPath = \'wscript.exe\'; $s.Arguments = \'\"\' + $env:NUSA_VBS + \'\"\'; $s.WorkingDirectory = $env:NUSA_DIR; if (Test-Path $env:NUSA_ICO) { $s.IconLocation = $env:NUSA_ICO }; $s.Description = \'NUSA Dynamic Notch for Windows\'; $s.Save()" >nul 2>&1',
    '',
    'echo [4/4] Launching NUSA Dynamic Notch...',
    'start "" wscript.exe "%LAUNCHER_VBS%"',
    'echo.',
    'echo  Done! NUSA is now running at the top of your screen.',
    'echo  Look for the NUSA icon in your System Tray (bottom-right).',
    'timeout /t 2 /nobreak >nul',
    'endlocal',
    'exit /b 0',
    ':::NUSA_BUNDLE_ZIP_BASE64:::',
    ...lines,
    '',
  ].join('\r\n');
}
