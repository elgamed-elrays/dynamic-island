/**
 * Generates the real, production-grade Electron desktop package for Windows 10/11:
 * - True frameless, transparent, click-through, always-on-top Dynamic Notch window
 * - Native Windows System Tray (nusa-icon.ico) + native Start with Windows
 * - In-process Node.js HTTP server on 127.0.0.1:0 serving the compiled NUSA React SPA offline
 * - Visible, bulletproof 1-INSTALL-AND-RUN-NUSA.bat (auto-checks/installs Node.js + installs Electron)
 * - Optional 2-BUILD-STANDALONE-EXE.bat to compile a portable NUSA.exe via electron-builder
 * - Clean Uninstall-NUSA.bat
 */

export function generateElectronPackageJson(version = '1.3.1'): string {
  const pkg = {
    name: 'nusa-desktop',
    version,
    description: 'NUSA Dynamic Notch for Windows 11 - Made by YAMEN ELRAYS STUDIO',
    main: 'electron-main.cjs',
    scripts: {
      start: 'electron .',
      'build:exe': 'electron-builder --win portable --x64',
    },
    dependencies: {
      '@google/genai': '^3.3.0',
      dotenv: '^17.2.3',
      express: '^4.21.2',
      'msedge-tts': '^2.1.1',
      qrcode: '^1.5.4',
    },
    devDependencies: {
      electron: '^33.3.1',
    },
    build: {
      appId: 'com.yamenelrays.nusa',
      productName: 'NUSA',
      directories: {
        output: 'dist-exe',
      },
      files: ['electron-main.cjs', 'preload.cjs', 'app/**/*', 'package.json'],
      win: {
        target: ['portable'],
        icon: 'app/nusa-icon.ico',
      },
      portable: {
        artifactName: 'NUSA-Portable-${version}.exe',
      },
    },
  };
  return JSON.stringify(pkg, null, 2) + '\n';
}

export function generateElectronPreloadCjs(): string {
  return `'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nusaElectron', {
  isElectron: true,
  setIgnoreMouse(ignore) {
    ipcRenderer.send('nusa:ignore-mouse', Boolean(ignore));
  },
  setModalMode(isModal) {
    ipcRenderer.send('nusa:modal-mode', Boolean(isModal));
  },
  sendMediaKey(action) {
    ipcRenderer.send('nusa:media-key', String(action || ''));
  },
  onOpenSettings(callback) {
    if (typeof callback !== 'function') return () => {};
    const handler = () => callback();
    ipcRenderer.on('nusa:open-settings', handler);
    return () => {
      ipcRenderer.removeListener('nusa:open-settings', handler);
    };
  },
});
`;
}

export function generateElectronMainCjs(): string {
  return `'use strict';

const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage } = require('electron');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const APP_DIR = path.join(__dirname, 'app');
const NOTCH_WIN_WIDTH = 860;
const NOTCH_WIN_HEIGHT = 640;

let mainWindow = null;
let tray = null;
let localServer = null;
let modalActive = false;
let isQuiting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const ADHAN_AUDIO_MAP = {
  mishary: 'https://cdn.aladhan.com/audio/adhans/a1.mp3',
  nafees: 'https://cdn.aladhan.com/audio/adhans/a2.mp3',
  zahrani: 'https://cdn.aladhan.com/audio/adhans/a3.mp3',
  makkah: 'https://cdn.aladhan.com/audio/adhans/a4.mp3',
  madinah: 'https://cdn.aladhan.com/audio/adhans/a7.mp3',
  egypt: 'https://cdn.aladhan.com/audio/adhans/a9.mp3',
  mustafa: 'https://cdn.aladhan.com/audio/adhans/a1.mp3',
  alafasy_dubai: 'https://cdn.aladhan.com/audio/adhans/a2.mp3',
};

function sendJson(res, obj, statusCode = 200) {
  const payload = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': payload.length,
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function fetchHttpsJson(url, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: timeoutMs }, (resp) => {
      if (resp.statusCode < 200 || resp.statusCode >= 300) {
        resp.resume();
        return reject(new Error('HTTP ' + resp.statusCode));
      }
      let data = '';
      resp.setEncoding('utf8');
      resp.on('data', (chunk) => {
        data += chunk;
      });
      resp.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('timeout', () => {
      req.destroy(new Error('timeout'));
    });
    req.on('error', reject);
  });
}

function normalizeTime(raw) {
  const match = String(raw || '').match(/([0-9]{1,2}:[0-9]{2})/);
  if (!match) return '00:00';
  const parts = match[1].split(':');
  return parts[0].padStart(2, '0') + ':' + parts[1];
}

function resolveMethodId(methodName) {
  const m = String(methodName || '').toLowerCase();
  if (m.includes('qura')) return 4;
  if (m.includes('isna')) return 2;
  if (m.includes('karachi')) return 1;
  if (m.includes('mwl') || m.includes('muslim world')) return 3;
  return 5;
}

// Runs the shipped NUSA server (server.mjs) on a free local port so prayer times,
// weather, exchange rates, the AI assistant, the Adhan audio and file transfer all work.
function startShippedServer(serverPath) {
  return new Promise((resolve, reject) => {
    const port = 4100 + Math.floor(Math.random() * 800);
    const child = spawn(process.execPath, [serverPath], {
      cwd: __dirname,
      env: Object.assign({}, process.env, {
        ELECTRON_RUN_AS_NODE: '1',
        NODE_ENV: 'production',
        PORT: String(port),
      }),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let settled = false;
    const fail = (message) => {
      if (settled) return;
      settled = true;
      try {
        child.kill();
      } catch (_) {}
      reject(new Error(message));
    };
    child.stdout.on('data', (d) => console.log('[nusa-server]', String(d).trim()));
    child.stderr.on('data', (d) => console.error('[nusa-server]', String(d).trim()));
    child.on('exit', (code) => fail('NUSA server exited with code ' + code));
    const started = Date.now();
    const probe = () => {
      if (settled) return;
      if (Date.now() - started > 25000) return fail('NUSA server did not become ready');
      const req = http.get('http://127.0.0.1:' + port + '/api/health', (resp) => {
        resp.resume();
        if (resp.statusCode === 200) {
          settled = true;
          resolve({ server: { close: () => { try { child.kill(); } catch (_) {} } }, port });
        } else {
          setTimeout(probe, 300);
        }
      });
      req.on('error', () => setTimeout(probe, 300));
    };
    probe();
  });
}

function startLocalAppServer() {
  const shippedServer = path.join(__dirname, 'server.mjs');
  if (fs.existsSync(shippedServer)) {
    return startShippedServer(shippedServer);
  }
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const parsed = new URL(req.url || '/', 'http://127.0.0.1');
        const pathname = parsed.pathname;

        if (pathname === '/api/health') {
          return sendJson(res, { ok: true, host: 'electron' });
        }

        if (pathname === '/registerSW.js') {
          const noop = Buffer.from('/* electron desktop mode */', 'utf8');
          res.writeHead(200, {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Content-Length': noop.length,
            'Cache-Control': 'no-store',
          });
          return res.end(noop);
        }

        if (pathname === '/api/adhan-audio') {
          const voice = parsed.searchParams.get('voice') || 'mishary';
          const target = ADHAN_AUDIO_MAP[voice] || ADHAN_AUDIO_MAP.mishary;
          res.writeHead(302, { Location: target, 'Cache-Control': 'no-store' });
          return res.end();
        }

        if (pathname === '/api/prayer-times') {
          const city = parsed.searchParams.get('city') || 'Cairo';
          const country = parsed.searchParams.get('country') || 'Egypt';
          const method = resolveMethodId(parsed.searchParams.get('method'));
          const now = new Date();
          const dateStr =
            String(now.getDate()).padStart(2, '0') +
            '-' +
            String(now.getMonth() + 1).padStart(2, '0') +
            '-' +
            now.getFullYear();
          const apiUrl =
            'https://api.aladhan.com/v1/timingsByCity/' +
            dateStr +
            '?city=' +
            encodeURIComponent(city) +
            '&country=' +
            encodeURIComponent(country) +
            '&method=' +
            method;
          try {
            const json = await fetchHttpsJson(apiUrl, 5000);
            if (json && json.data && json.data.timings) {
              const t = json.data.timings;
              const timings = [
                { id: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr', time: normalizeTime(t.Fajr) },
                { id: 'dhuhr', nameAr: 'الظهر', nameEn: 'Dhuhr', time: normalizeTime(t.Dhuhr) },
                { id: 'asr', nameAr: 'العصر', nameEn: 'Asr', time: normalizeTime(t.Asr) },
                { id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib', time: normalizeTime(t.Maghrib) },
                { id: 'isha', nameAr: 'العشاء', nameEn: 'Isha', time: normalizeTime(t.Isha) },
              ];
              return sendJson(res, { timings, source: 'aladhan-live' });
            }
          } catch (_) {
            // Offline fallback handled cleanly by the React astronomical calculator
          }
          return sendJson(res, { error: 'offline' }, 502);
        }

        let rel = decodeURIComponent(pathname).replace(/^\\/+/, '');
        if (!rel) rel = 'index.html';
        const safeRel = path.normalize(rel).replace(/^(\\.\\.(\\/|\\\\|$))+/, '');
        let filePath = path.join(APP_DIR, safeRel);

        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          if (!path.extname(safeRel)) {
            filePath = path.join(APP_DIR, 'index.html');
          } else {
            res.writeHead(404);
            return res.end('Not Found');
          }
        }

        const ext = path.extname(filePath).toLowerCase();
        const data = fs.readFileSync(filePath);
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Content-Length': data.length,
          'Cache-Control': 'no-store',
        });
        res.end(data);
      } catch (err) {
        res.writeHead(500);
        res.end('Internal Error');
      }
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function sendWindowsMediaKey(action) {
  if (process.platform !== 'win32') return;
  const vkMap = {
    playpause: 179, // VK_MEDIA_PLAY_PAUSE
    next: 176, // VK_MEDIA_NEXT_TRACK
    prev: 177, // VK_MEDIA_PREV_TRACK
    mute: 173, // VK_VOLUME_MUTE
    voldown: 174, // VK_VOLUME_DOWN
    volup: 175, // VK_VOLUME_UP
  };
  const vk = vkMap[action];
  if (!vk) return;
  const psScript =
    '$w = New-Object -ComObject WScript.Shell; $w.SendKeys([char]' + vk + ')';
  try {
    spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', psScript], {
      windowsHide: true,
      stdio: 'ignore',
    });
  } catch (_) {}
}

function positionNotchWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const display = screen.getPrimaryDisplay();
  if (modalActive) {
    const area = display.workArea;
    mainWindow.setBounds({
      x: area.x,
      y: area.y,
      width: area.width,
      height: area.height,
    });
    mainWindow.setIgnoreMouseEvents(false);
    mainWindow.focus();
  } else {
    const b = display.bounds;
    const width = Math.min(NOTCH_WIN_WIDTH, b.width);
    const height = Math.min(NOTCH_WIN_HEIGHT, b.height);
    const x = Math.round(b.x + (b.width - width) / 2);
    const y = b.y;
    mainWindow.setBounds({ x, y, width, height });
  }
}

function resolveAppIcon() {
  const candidates = [
    path.join(APP_DIR, 'nusa-icon.ico'),
    path.join(APP_DIR, 'nusa-icon-192.png'),
    path.join(APP_DIR, 'nusa-icon-512.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function createTray() {
  const iconPath = resolveAppIcon();
  const icon = iconPath ? nativeImage.createFromPath(iconPath) : nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip('NUSA for Windows');

  const rebuildMenu = () => {
    let openAtLogin = false;
    try {
      openAtLogin = Boolean(app.getLoginItemSettings().openAtLogin);
    } catch (_) {}

    const menu = Menu.buildFromTemplate([
      {
        label: 'Show / Hide Notch',
        click: () => {
          if (!mainWindow || mainWindow.isDestroyed()) return;
          if (mainWindow.isVisible()) {
            mainWindow.hide();
          } else {
            mainWindow.showInactive();
            positionNotchWindow();
          }
        },
      },
      {
        label: 'Settings',
        click: () => {
          if (!mainWindow || mainWindow.isDestroyed()) return;
          modalActive = true;
          mainWindow.show();
          positionNotchWindow();
          mainWindow.webContents.send('nusa:open-settings');
        },
      },
      {
        label: 'Start with Windows',
        type: 'checkbox',
        checked: openAtLogin,
        click: (item) => {
          try {
            app.setLoginItemSettings({ openAtLogin: Boolean(item.checked) });
          } catch (_) {}
          rebuildMenu();
        },
      },
      { type: 'separator' },
      {
        label: 'Exit NUSA',
        click: () => {
          isQuiting = true;
          app.quit();
        },
      },
    ]);
    tray.setContextMenu(menu);
  };

  rebuildMenu();
  tray.on('click', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (!mainWindow.isVisible()) {
      mainWindow.showInactive();
      positionNotchWindow();
    }
  });
}

function createMainWindow(port) {
  const b = screen.getPrimaryDisplay().bounds;
  const width = Math.min(NOTCH_WIN_WIDTH, b.width);
  const height = Math.min(NOTCH_WIN_HEIGHT, b.height);
  const x = Math.round(b.x + (b.width - width) / 2);
  const y = b.y;

  mainWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    show: false,
    icon: resolveAppIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  mainWindow.once('ready-to-show', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.showInactive();
    mainWindow.setIgnoreMouseEvents(true, { forward: true });
    positionNotchWindow();
  });

  mainWindow.on('close', (e) => {
    if (!isQuiting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  const appUrl = 'http://127.0.0.1:' + port + '/?notch=1&transparent=1&electron=1';
  mainWindow.loadURL(appUrl);
}

ipcMain.on('nusa:ignore-mouse', (_event, ignore) => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (modalActive) {
    mainWindow.setIgnoreMouseEvents(false);
    return;
  }
  mainWindow.setIgnoreMouseEvents(Boolean(ignore), { forward: true });
});

ipcMain.on('nusa:modal-mode', (_event, isModal) => {
  modalActive = Boolean(isModal);
  positionNotchWindow();
  if (!modalActive && mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setIgnoreMouseEvents(true, { forward: true });
  }
});

ipcMain.on('nusa:media-key', (_event, action) => {
  sendWindowsMediaKey(action);
});

app.on('second-instance', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.showInactive();
    positionNotchWindow();
  }
});

app.whenReady().then(async () => {
  const started = await startLocalAppServer();
  localServer = started.server;
  createMainWindow(started.port);
  createTray();

  screen.on('display-metrics-changed', positionNotchWindow);
  screen.on('display-added', positionNotchWindow);
  screen.on('display-removed', positionNotchWindow);
});

app.on('before-quit', () => {
  isQuiting = true;
  if (localServer) {
    try {
      localServer.close();
    } catch (_) {}
  }
});

app.on('window-all-closed', () => {
  if (isQuiting) app.quit();
});
`;
}

export function generateElectronInstallBat(): string {
  return [
    '@echo off',
    'setlocal EnableExtensions',
    'chcp 65001 >nul',
    'title NUSA for Windows - Guaranteed Desktop Installer (Electron)',
    'echo.',
    'echo  ==============================================================',
    'echo   NUSA for Windows 10/11  ^|  Made by YAMEN ELRAYS STUDIO',
    'echo   Real Transparent Frameless Dynamic Notch (Electron Engine)',
    'echo  ==============================================================',
    'echo.',
    'set "SRC_DIR=%~dp0"',
    'set "INSTALL_DIR=%LOCALAPPDATA%\\NUSA-Desktop"',
    'set "DESKTOP_LNK=%USERPROFILE%\\Desktop\\NUSA.lnk"',
    'set "LAUNCHER_VBS=%INSTALL_DIR%\\Launch-NUSA-Silent.vbs"',
    '',
    'if not exist "%SRC_DIR%app\\index.html" (',
    '  echo  [ERROR] Please extract ALL files from NusaSetup.zip first!',
    '  echo  Right-click NusaSetup.zip ^> Extract All ^> then run this file.',
    '  echo.',
    '  pause',
    '  exit /b 1',
    ')',
    '',
    'echo  [Step 1/5] Checking Node.js...',
    'where node >nul 2>&1',
    'if errorlevel 1 (',
    '  echo.',
    '  echo  Node.js is required once to install the real Electron desktop engine.',
    '  where winget >nul 2>&1',
    '  if not errorlevel 1 (',
    '    echo  Installing Node.js LTS automatically via Windows winget...',
    '    winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements',
    '    echo.',
    '    echo  Node.js finished installing! Please CLOSE this window and double-click',
    '    echo  1-INSTALL-AND-RUN-NUSA.bat one more time so Windows loads Node.js.',
    '    echo.',
    '    pause',
    '    exit /b 0',
    '  ) else (',
    '    echo  Opening https://nodejs.org/ in your browser...',
    '    echo  1. Download and install the LTS version (Next ^> Next ^> Finish).',
    '    echo  2. Then double-click 1-INSTALL-AND-RUN-NUSA.bat again.',
    '    start "" "https://nodejs.org/"',
    '    echo.',
    '    pause',
    '    exit /b 1',
    '  )',
    ')',
    'for /f "delims=" %%v in (\'node -v\') do echo  Found Node.js %%v',
    '',
    'echo.',
    'echo  [Step 2/5] Stopping any older NUSA instance and copying files...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match \'NUSA-(Notch|Desktop)\\.ps1\' -or $_.CommandLine -match \'NUSA\\\\profile\' -or $_.CommandLine -match \'NUSA-Desktop\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1',
    'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
    'if not exist "%INSTALL_DIR%\\app" mkdir "%INSTALL_DIR%\\app"',
    'if /I not "%SRC_DIR%"=="%INSTALL_DIR%\\" (',
    '  xcopy "%SRC_DIR%app\\*" "%INSTALL_DIR%\\app\\" /E /I /Y /Q >nul',
    '  copy /Y "%SRC_DIR%electron-main.cjs" "%INSTALL_DIR%\\electron-main.cjs" >nul',
    '  copy /Y "%SRC_DIR%preload.cjs" "%INSTALL_DIR%\\preload.cjs" >nul',
    '  copy /Y "%SRC_DIR%package.json" "%INSTALL_DIR%\\package.json" >nul',
    '  if exist "%SRC_DIR%2-BUILD-STANDALONE-EXE.bat" copy /Y "%SRC_DIR%2-BUILD-STANDALONE-EXE.bat" "%INSTALL_DIR%\\2-BUILD-STANDALONE-EXE.bat" >nul',
    '  if exist "%SRC_DIR%Uninstall-NUSA.bat" copy /Y "%SRC_DIR%Uninstall-NUSA.bat" "%INSTALL_DIR%\\Uninstall-NUSA.bat" >nul',
    ')',
    '',
    'echo.',
    'echo  [Step 3/5] Installing official Electron desktop engine (first time takes ~30-60s)...',
    'pushd "%INSTALL_DIR%"',
    'if not exist "%INSTALL_DIR%\\node_modules\\electron\\dist\\electron.exe" (',
    '  call npm install --no-audit --no-fund',
    '  if errorlevel 1 (',
    '    popd',
    '    echo.',
    '    echo  [ERROR] npm install failed. Check your internet connection and try again.',
    '    pause',
    '    exit /b 1',
    '  )',
    ') else (',
    '  echo  Electron engine already installed!',
    ')',
    'popd',
    '',
    'if not exist "%INSTALL_DIR%\\node_modules\\electron\\dist\\electron.exe" (',
    '  echo  [ERROR] electron.exe was not found after npm install.',
    '  pause',
    '  exit /b 1',
    ')',
    '',
    'echo.',
    'echo  [Step 4/5] Creating silent launcher and Desktop shortcut (NUSA)...',
    '(',
    '  echo Set WshShell = CreateObject("WScript.Shell"^)',
    '  echo WshShell.Run """%INSTALL_DIR%\\node_modules\\electron\\dist\\electron.exe"" ""%INSTALL_DIR%\\electron-main.cjs""", 0, False',
    ') > "%LAUNCHER_VBS%"',
    '',
    'set "NUSA_LNK=%DESKTOP_LNK%"',
    'set "NUSA_VBS=%LAUNCHER_VBS%"',
    'set "NUSA_DIR=%INSTALL_DIR%"',
    'set "NUSA_ICO=%INSTALL_DIR%\\app\\nusa-icon.ico"',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut($env:NUSA_LNK); $s.TargetPath = \'wscript.exe\'; $s.Arguments = \'\"\' + $env:NUSA_VBS + \'\"\'; $s.WorkingDirectory = $env:NUSA_DIR; if (Test-Path $env:NUSA_ICO) { $s.IconLocation = $env:NUSA_ICO }; $s.Description = \'NUSA Dynamic Notch for Windows\'; $s.Save()" >nul 2>&1',
    '',
    'echo.',
    'echo  [Step 5/5] Launching NUSA Dynamic Notch...',
    'start "" wscript.exe "%LAUNCHER_VBS%"',
    'echo.',
    'echo  ==============================================================',
    'echo   SUCCESS! NUSA is now running at the top center of your screen.',
    'echo   - Hover over the Notch at the top of your screen to open it.',
    'echo   - Right-click the NUSA icon in your System Tray (bottom-right)',
    'echo     to toggle Start with Windows, open Settings, or Exit.',
    'echo  ==============================================================',
    'echo.',
    'timeout /t 4 /nobreak >nul',
    'endlocal',
    'exit /b 0',
    '',
  ].join('\r\n');
}

export function generateBuildExeBat(version = '1.3.1'): string {
  return [
    '@echo off',
    'setlocal EnableExtensions',
    'chcp 65001 >nul',
    'title NUSA - Build Standalone NUSA-Portable.exe',
    'echo.',
    'echo  ==============================================================',
    'echo   Building Standalone Windows NUSA-Portable.exe',
    'echo  ==============================================================',
    'echo.',
    'set "WORK_DIR=%~dp0"',
    'if not exist "%WORK_DIR%package.json" set "WORK_DIR=%LOCALAPPDATA%\\NUSA-Desktop"',
    'pushd "%WORK_DIR%"',
    'where node >nul 2>&1',
    'if errorlevel 1 (',
    '  echo  [ERROR] Please install Node.js LTS from https://nodejs.org/ first.',
    '  pause',
    '  exit /b 1',
    ')',
    'if not exist "node_modules\\electron\\dist\\electron.exe" (',
    '  echo  Installing Electron first...',
    '  call npm install --no-audit --no-fund',
    ')',
    `echo  Packaging standalone NUSA-Portable-${version}.exe (takes ~1-2 minutes)...`,
    'call npx --yes electron-builder --win portable --x64',
    'if errorlevel 1 (',
    '  popd',
    '  echo.',
    '  echo  [ERROR] Build failed. See the error message above.',
    '  pause',
    '  exit /b 1',
    ')',
    'echo.',
    'echo  SUCCESS! Your standalone EXE is ready inside dist-exe\\',
    'explorer "%WORK_DIR%dist-exe"',
    'popd',
    'pause',
    'endlocal',
    'exit /b 0',
    '',
  ].join('\r\n');
}

export function generateUninstallBat(): string {
  return [
    '@echo off',
    'setlocal EnableExtensions',
    'title Uninstall NUSA for Windows',
    'echo.',
    'echo  Removing NUSA for Windows completely...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match \'NUSA-(Notch|Desktop)\\.ps1\' -or $_.CommandLine -match \'NUSA\\\\profile\' -or $_.CommandLine -match \'NUSA-Desktop\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1',
    'timeout /t 1 /nobreak >nul',
    'if exist "%USERPROFILE%\\Desktop\\NUSA.lnk" del /f /q "%USERPROFILE%\\Desktop\\NUSA.lnk"',
    'if exist "%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\NUSA-Notch.vbs" del /f /q "%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\NUSA-Notch.vbs"',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Remove-ItemProperty -Path \'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\' -Name \'NUSADesktopNotch\' -ErrorAction SilentlyContinue; Remove-ItemProperty -Path \'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\' -Name \'com.yamenelrays.nusa\' -ErrorAction SilentlyContinue" >nul 2>&1',
    'if exist "%LOCALAPPDATA%\\NUSA" rmdir /s /q "%LOCALAPPDATA%\\NUSA"',
    'if exist "%LOCALAPPDATA%\\NUSA-Desktop" rmdir /s /q "%LOCALAPPDATA%\\NUSA-Desktop"',
    'echo.',
    'echo  Done! NUSA has been completely removed from your PC.',
    'echo.',
    'pause',
    'endlocal',
    'exit /b 0',
    '',
  ].join('\r\n');
}

export function generateElectronSelfExtractingCmd(bundleZipBuffer: Buffer): string {
  const b64 = bundleZipBuffer.toString('base64');
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 76) {
    lines.push(b64.slice(i, i + 76));
  }

  return [
    '@echo off',
    'setlocal EnableExtensions',
    'chcp 65001 >nul',
    'title NUSA for Windows - 1-Click Electron Installer',
    'set "NUSA_SELF=%~f0"',
    'set "NUSA_DIR=%LOCALAPPDATA%\\NUSA-Desktop"',
    'echo.',
    'echo  Extracting NUSA Electron Desktop package to %NUSA_DIR%...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match \'NUSA-(Notch|Desktop)\\.ps1\' -or $_.CommandLine -match \'NUSA\\\\profile\' -or $_.CommandLine -match \'NUSA-Desktop\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1',
    'if not exist "%NUSA_DIR%" mkdir "%NUSA_DIR%"',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; $lines = [System.IO.File]::ReadAllLines($env:NUSA_SELF); $idx = [Array]::IndexOf($lines, \':::NUSA_ELECTRON_ZIP_BASE64:::\'); if ($idx -lt 0) { exit 2 }; $b64 = ($lines[($idx + 1)..($lines.Length - 1)] -join \'\').Trim(); $zipPath = Join-Path $env:TEMP (\'nusa-electron-\' + $PID + \'.zip\'); [System.IO.File]::WriteAllBytes($zipPath, [System.Convert]::FromBase64String($b64)); $appDir = Join-Path $env:NUSA_DIR \'app\'; if (Test-Path $appDir) { Remove-Item -LiteralPath $appDir -Recurse -Force -ErrorAction SilentlyContinue }; foreach ($f in @(\'electron-main.cjs\',\'preload.cjs\',\'package.json\',\'1-INSTALL-AND-RUN-NUSA.bat\',\'2-BUILD-STANDALONE-EXE.bat\',\'Uninstall-NUSA.bat\')) { $p = Join-Path $env:NUSA_DIR $f; if (Test-Path $p) { Remove-Item -LiteralPath $p -Force -ErrorAction SilentlyContinue } }; [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $env:NUSA_DIR); Remove-Item -LiteralPath $zipPath -Force -ErrorAction SilentlyContinue"',
    'if errorlevel 1 (',
    '  echo  [ERROR] Could not extract NUSA package.',
    '  pause',
    '  exit /b 1',
    ')',
    'call "%NUSA_DIR%\\1-INSTALL-AND-RUN-NUSA.bat"',
    'endlocal',
    'exit /b 0',
    ':::NUSA_ELECTRON_ZIP_BASE64:::',
    ...lines,
    '',
  ].join('\r\n');
}
