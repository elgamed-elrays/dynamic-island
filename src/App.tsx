import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AncMode,
  ClipboardEntry,
  DesktopAppItem,
  DropItem,
  IslandConfig,
  IslandMode,
  IslandSettings,
  Language,
  LocalCalendarEvent,
  NotificationItem,
  OsdState,
  PetMood,
  PowerProfile,
  PrayerTimeItem,
  SettingsSectionId,
  TodoItem,
  WeatherSummary,
  WindowAppId,
  WindowAppTab,
} from './types/island';
import {
  DEFAULT_ISLAND_CONFIG,
  DEFAULT_ISLAND_SETTINGS,
  STORAGE_KEY_CLIPBOARD,
  STORAGE_KEY_CONFIG,
  STORAGE_KEY_EVENTS,
  STORAGE_KEY_LANG,
  STORAGE_KEY_SETTINGS,
  STORAGE_KEY_TODOS,
  STORAGE_KEY_WATER,
  applyPrayerFineTune,
  buildAdhanAnnouncementText,
  buildPrayerAlertNotification,
  buildSystemEventOsd,
  closeWindowTab,
  computeAstronomicalPrayerSchedule,
  computeIslandDimensions,
  createNextWindowTab,
  DuePrayerAlert,
  enqueueUniqueNotification,
  filterApps,
  findDueCalendarReminder,
  findDuePrayerAlert,
  formatDateTo12Hour,
  formatFileSize,
  getNextPomodoroPhase,
  getNextPrayer,
  getNotchScaleFactor,
  getPomodoroPhaseMeta,
  INACTIVITY_MASCOT_MS,
  PET_PRE_SLEEP_MS,
  PET_WAKE_SEQUENCE_MS,
  PomodoroPhaseState,
  PrayerAlertKind,
  resolveBatteryToastVisuals,
  resolveCollapsedMode,
  resolveEffectiveDockPages,
  resolveNotificationApp,
  resolveNotificationCategory,
  resolvePrayerCoordinates,
  sanitizeConfig,
  sanitizeSettings,
  shouldShowExternalLyricsPill,
  shouldShowPetInCompact,
  shouldTriggerSleepLookAround,
  shouldTriggerWaterReminder,
  SystemEventInput,
} from './utils/islandLogic';
import type { PerformanceSnapshot } from './utils/systemPerformance';
import type { DownloadItem } from './utils/downloadWatcher';
import { previewOf, pushClipboardEntry } from './utils/clipboardWatcher';
import { getCitySolarOffset, getGovernorateForCity } from './data/prayerLocations';
import { audioEngine } from './utils/audioEngine';
import { getTranslations } from './i18n/translations';
import {
  createInitialCalendarEvents,
  INITIAL_CLIPBOARD_ENTRIES,
  INITIAL_DROP_ITEMS,
  INITIAL_TODOS,
  SEED_APPS,
  SEED_NOTIFICATIONS,
  SEED_TRACKS,
} from './data/seedData';
import { DynamicIsland } from './components/DynamicIsland';
import { WindowsExportModal } from './components/WindowsExportModal';
import { MobileTransferView } from './components/MobileTransferView';
import { SettingsModal } from './components/SettingsModal';
import { NusaDownloadLanding } from './components/NusaDownloadLanding';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';

function loadSavedConfig(): IslandConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (!raw) return { ...DEFAULT_ISLAND_CONFIG };
    return sanitizeConfig(JSON.parse(raw) as Partial<IslandConfig>);
  } catch {
    return { ...DEFAULT_ISLAND_CONFIG };
  }
}

function loadSavedSettings(): IslandSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return { ...DEFAULT_ISLAND_SETTINGS };
    return sanitizeSettings(JSON.parse(raw) as Partial<IslandSettings>);
  } catch {
    return { ...DEFAULT_ISLAND_SETTINGS };
  }
}

function loadSavedLang(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LANG);
    return raw === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

function loadSavedWater(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WATER);
    const parsed = raw ? Number(raw) : 1250;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 1250;
  } catch {
    return 1250;
  }
}

function loadSavedTodos(): TodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TODOS);
    if (!raw) return INITIAL_TODOS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TODOS;
  } catch {
    return INITIAL_TODOS;
  }
}

function loadSavedClipboard(): ClipboardEntry[] {
  // Only real copies: the desktop shell fills this from the Windows clipboard.
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CLIPBOARD);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedCalendarEvents(): LocalCalendarEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EVENTS);
    if (!raw) return createInitialCalendarEvents();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createInitialCalendarEvents();
  } catch {
    return createInitialCalendarEvents();
  }
}

export default function App() {
  // Check if opened directly via QR scan on a phone, or launched in standalone Notch-Only mode (?notch=1)
  const searchFlags = useMemo(() => {
    if (typeof window === 'undefined') {
      return { transfer: null, notch: false, transparent: false, desktop: false, electron: false };
    }
    const params = new URLSearchParams(window.location.search);
    const code = params.get('transfer');
    const dir = params.get('dir') === 'upload' ? 'upload' : 'download';
    const hasElectronBridge = Boolean(
      (window as unknown as { nusaElectron?: { isElectron?: boolean } }).nusaElectron?.isElectron,
    );
    const isElectron = params.get('electron') === '1' || hasElectronBridge;
    return {
      transfer: code ? { code, dir: dir as 'download' | 'upload' } : null,
      notch: params.get('notch') === '1' || isElectron,
      transparent: params.get('transparent') === '1' || isElectron,
      desktop: params.get('desktop') === '1' && !isElectron,
      electron: isElectron,
    };
  }, []);
  const urlParams = searchFlags.transfer;

  const [isPinned, setIsPinned] = useState(false);
  const isOnline = useOnlineStatus();
  const { isInstalled: isStandalonePwa } = usePWAInstall();
  const showDownloadPage =
    !searchFlags.notch &&
    !searchFlags.transparent &&
    !searchFlags.desktop &&
    !searchFlags.electron &&
    !isStandalonePwa;

  const [lang, setLang] = useState<Language>(loadSavedLang);
  const [config, setConfig] = useState<IslandConfig>(loadSavedConfig);
  const [settings, setSettings] = useState<IslandSettings>(loadSavedSettings);
  const [exportOpen, setExportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsInitialSection, setSettingsInitialSection] =
    useState<SettingsSectionId>('general');

  const [mode, setMode] = useState<IslandMode>('resting');
  const [expanded, setExpanded] = useState(false);

  // Interactive Pet Eyes state
  const [petMood, setPetMood] = useState<PetMood>('awake');
  const [petLook, setPetLook] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const inactivityTimerRef = useRef<number | null>(null);
  const sleepFollowupTimerRef = useRef<number | null>(null);
  const petReactionTimerRef = useRef<number | null>(null);
  const petAutoIdleRef = useRef(false);

  // Real system clock
  const [now, setNow] = useState<Date>(() => new Date());
  const [livePrayerSchedule, setLivePrayerSchedule] = useState<PrayerTimeItem[]>(() => {
    const initialSettings = loadSavedSettings();
    return computeAstronomicalPrayerSchedule(
      new Date(),
      initialSettings.prayerCountry,
      getCitySolarOffset(initialSettings.prayerCountry, initialSettings.prayerCity),
      initialSettings.prayerMethod,
      initialSettings.prayerCity,
    );
  });
  const [activeAdhanPrayer, setActiveAdhanPrayer] = useState<PrayerTimeItem | null>(null);
  const musicPausedForAdhanRef = useRef(false);

  // Media player state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState(0);
  const [volume, setVolume] = useState(68);
  const [isMuted, setIsMuted] = useState(false);

  // Focus timer state
  const [pomoPhase, setPomoPhase] = useState<PomodoroPhaseState>({
    kind: 'focus',
    session: 1,
  });
  const [timerSeconds, setTimerSeconds] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);

  // Shelf & QR transfer state
  const [dropItems, setDropItems] = useState<DropItem[]>(() =>
    loadSavedSettings().shelfStartEmpty ? [] : INITIAL_DROP_ITEMS,
  );
  const [activeQrItem, setActiveQrItem] = useState<DropItem | null>(null);
  const [qrDirection, setQrDirection] = useState<'download' | 'upload'>('download');
  const [qrTransferCode, setQrTransferCode] = useState('');
  const [phonePreviewOpen, setPhonePreviewOpen] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [notificationIndex, setNotificationIndex] = useState(0);

  // Water hydration tracker
  const [waterMl, setWaterMl] = useState<number>(loadSavedWater);

  // Clipboard, To-do & Local Calendar Events
  const [clipboardEntries, setClipboardEntries] = useState<ClipboardEntry[]>(loadSavedClipboard);
  const [todos, setTodos] = useState<TodoItem[]>(loadSavedTodos);
  const [calendarEvents, setCalendarEvents] = useState<LocalCalendarEvent[]>(
    loadSavedCalendarEvents,
  );
  const [ocrActive, setOcrActive] = useState(false);

  // Headphones & Charging
  const [ancMode, setAncMode] = useState<AncMode>('anc');
  const [headphoneBattery] = useState(88);
  const [isCharging, setIsCharging] = useState(true);
  const [batteryLevel, setBatteryLevel] = useState(94);
  const [powerProfile, setPowerProfile] = useState<PowerProfile>('balanced');

  // Incoming call state
  const [callAccepted, setCallAccepted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);

  // Hardware OSD & Universal System Events state
  const [brightness, setBrightness] = useState(95);
  const [micMuted, setMicMuted] = useState(false);
  const [wifiConnected, setWifiConnected] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiSignalPct, setWifiSignalPct] = useState(0);
  const [ethernetConnected, setEthernetConnected] = useState(false);
  const [usbConnected, setUsbConnected] = useState(false);
  const [bluetoothConnected, setBluetoothConnected] = useState(true);
  const [hdmiConnected, setHdmiConnected] = useState(false);
  const [airplaneMode, setAirplaneMode] = useState(false);
  const [dndMode, setDndMode] = useState(false);
  const [nightLight, setNightLight] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [inputLang, setInputLang] = useState<'en' | 'ar'>('en');
  const [performance, setPerformance] = useState<PerformanceSnapshot | null>(null);
  const [downloads, setDownloads] = useState<DownloadItem[] | null>(null);
  const [nowPlaying, setNowPlaying] = useState<{
    available: boolean;
    title: string | null;
    artist: string | null;
    album: string | null;
    positionSec: number | null;
    durationSec: number | null;
    playing: boolean;
  } | null>(null);
  const [lyrics, setLyrics] = useState<{
    loaded: boolean;
    found: boolean;
    lines: Array<{ time: number; text: string }>;
  } | null>(null);
  const [wifiState, setWifiState] = useState<{
    available: boolean;
    ssid: string | null;
    signalPct: number | null;
    connected: boolean;
  } | null>(null);
  const [osd, setOsd] = useState<OsdState>({
    kind: 'volume',
    value: 68,
    label: 'Speakers (Realtek Audio)',
  });

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [weatherData, setWeatherData] = useState<WeatherSummary>({
    tempC: 24,
    symbolCode: 'partlycloudy_day',
    condition: 'partly cloudy',
    cityLabel: settings.prayerCity || 'Cairo',
    source: 'fallback',
  });

  // Open App Window state (Black Top Strip mode)
  const [openTabs, setOpenTabs] = useState<WindowAppTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [appMinimized, setAppMinimized] = useState(false);

  const osdReturnTimerRef = useRef<number | null>(null);
  const notifReturnTimerRef = useRef<number | null>(null);
  const prevNonOsdModeRef = useRef<IslandMode>('resting');
  const modeRef = useRef<IslandMode>(mode);
  const settingsRef = useRef<IslandSettings>(settings);
  const langRef = useRef<Language>(lang);
  const wifiSsidRef = useRef(wifiSsid);
  const wifiSignalRef = useRef(wifiSignalPct);
  const capsLockRef = useRef(capsLockOn);
  const inputLangRef = useRef(inputLang);
  const isPlayingRef = useRef(isPlaying);
  const timerRunningRef = useRef(timerRunning);
  const callAcceptedRef = useRef(callAccepted);
  const expandedRef = useRef(expanded);
  const petMoodRef = useRef(petMood);
  const petLookTimerRef = useRef<number | null>(null);
  const petWakeHappyTimerRef = useRef<number | null>(null);
  const petWakingRef = useRef(false);
  const petManualSleepingRef = useRef(false);
  const lastPetSleepAtRef = useRef(0);
  const calendarEventsRef = useRef(calendarEvents);
  const livePrayerScheduleRef = useRef(livePrayerSchedule);
  const firedPrayerAlertsRef = useRef<Set<string>>(
    (() => {
      try {
        const raw = sessionStorage.getItem('winisland-fired-prayer-alerts');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return new Set<string>(parsed.filter((item): item is string => typeof item === 'string'));
          }
        }
      } catch {
        // Ignore storage errors
      }
      return new Set<string>();
    })(),
  );
  const ocrActiveRef = useRef(ocrActive);
  const dndModeRef = useRef(dndMode);
  const waterMlRef = useRef(waterMl);
  const lastWaterReminderAtRef = useRef<number>(Date.now());
  modeRef.current = mode;
  settingsRef.current = settings;
  langRef.current = lang;
  wifiSsidRef.current = wifiSsid;
  wifiSignalRef.current = wifiSignalPct;
  capsLockRef.current = capsLockOn;
  inputLangRef.current = inputLang;
  isPlayingRef.current = isPlaying;
  timerRunningRef.current = timerRunning;
  callAcceptedRef.current = callAccepted;
  expandedRef.current = expanded;
  petMoodRef.current = petMood;
  calendarEventsRef.current = calendarEvents;
  livePrayerScheduleRef.current = livePrayerSchedule;
  waterMlRef.current = waterMl;
  ocrActiveRef.current = ocrActive;
  dndModeRef.current = dndMode;

  // Ensure compact notch never shows paused/unstarted activities unless actively running
  useEffect(() => {
    if (
      expanded ||
      mode === 'osd' ||
      mode === 'notification' ||
      mode === 'adhan' ||
      mode === 'closed' ||
      mode === 'search' ||
      mode === 'ask'
    ) {
      return;
    }
    const resolved = resolveCollapsedMode(mode, {
      isPlaying,
      timerRunning,
      callAccepted,
    });
    if (resolved !== mode) {
      setMode(resolved);
    }
  }, [expanded, mode, isPlaying, timerRunning, callAccepted]);

  // Game performance: only the desktop shell asks for it, and only a running game puts
  // the notch into the performance panel. No game, no mode, no panel, no polling cost.
  useEffect(() => {
    if (!searchFlags.desktop && !searchFlags.electron) return;
    let cancelled = false;
    let timer: number | null = null;

    const poll = async () => {
      try {
        const res = await fetch('/api/system/performance');
        if (!res.ok) throw new Error('performance unavailable');
        const snapshot = (await res.json()) as PerformanceSnapshot;
        if (cancelled) return;
        if (snapshot.game) {
          setPerformance(snapshot);
          setMode((current) => (current === 'performance' ? current : 'performance'));
        } else {
          setPerformance(null);
          setMode((current) => (current === 'performance' ? 'resting' : current));
        }
      } catch {
        if (!cancelled) setPerformance(null);
      } finally {
        if (!cancelled) timer = window.setTimeout(poll, 2000);
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [searchFlags.desktop, searchFlags.electron]);

  // Downloads: the desktop shell watches the Downloads folder. Nothing is shown, and
  // nothing is polled, when no file is moving.
  useEffect(() => {
    if (!searchFlags.desktop && !searchFlags.electron) return;
    let cancelled = false;
    let timer: number | null = null;

    const poll = async () => {
      try {
        const res = await fetch('/api/downloads');
        if (!res.ok) throw new Error('downloads unavailable');
        const payload = (await res.json()) as { items: DownloadItem[] };
        if (cancelled) return;
        const items = Array.isArray(payload.items) ? payload.items : [];
        setDownloads(items.length > 0 ? items : null);
        if (items.length > 0) {
          setMode((current) => (current === 'downloads' || current === 'performance' ? current : 'downloads'));
        } else {
          setMode((current) => (current === 'downloads' ? 'resting' : current));
        }
      } catch {
        if (!cancelled) setDownloads(null);
      } finally {
        if (!cancelled) timer = window.setTimeout(poll, 1200);
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [searchFlags.desktop, searchFlags.electron]);

  // Clipboard history: the desktop shell reads the real clipboard and keeps the list.
  useEffect(() => {
    if (!searchFlags.desktop && !searchFlags.electron) return;
    let cancelled = false;
    let timer: number | null = null;
    let lastText = '';

    const poll = async () => {
      try {
        const res = await fetch('/api/clipboard');
        if (!res.ok) throw new Error('clipboard unavailable');
        const reading = (await res.json()) as { supported: boolean; text: string };
        if (!cancelled && reading.supported && reading.text && reading.text !== lastText) {
          lastText = reading.text;
          setClipboardEntries((prev) => pushClipboardEntry(prev, reading.text));
        }
      } catch {
        // A clipboard read can fail when nothing is focused; just try again next tick.
      } finally {
        if (!cancelled) timer = window.setTimeout(poll, 1500);
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [searchFlags.desktop, searchFlags.electron]);

  // Real now-playing and Wi-Fi, desktop shell only. A browser visitor never asks.
  useEffect(() => {
    if (!searchFlags.desktop && !searchFlags.electron) return;
    let cancelled = false;
    let timer: number | null = null;

    const poll = async () => {
      try {
        const [playingRes, wifiRes] = await Promise.all([
          fetch('/api/system/now-playing'),
          fetch('/api/system/wifi'),
        ]);
        if (cancelled) return;
        if (playingRes.ok) setNowPlaying((await playingRes.json()) as typeof nowPlaying);
        if (wifiRes.ok) setWifiState((await wifiRes.json()) as typeof wifiState);
      } catch {
        // No system source available: the panel stays honest and empty.
      } finally {
        if (!cancelled) timer = window.setTimeout(poll, 2000);
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [searchFlags.desktop, searchFlags.electron]);

  useEffect(() => {
    if (!wifiState) return;
    setWifiSsid(wifiState.ssid ?? '');
    setWifiSignalPct(wifiState.signalPct ?? 0);
  }, [wifiState]);

  // Lyrics for the track that is actually playing, from lrclib (free, no key).
  useEffect(() => {
    // ?track=&artist= previews the lyrics panel for a named song when no player is
    // connected (used by the site preview and by tests); real playback always wins.
    const previewParams = new URLSearchParams(window.location.search);
    const previewTitle = previewParams.get('track');
    const title = nowPlaying?.available ? nowPlaying.title : previewTitle;
    const previewArtist = previewParams.get('artist');
    if (!title) {
      setLyrics(null);
      return;
    }
    let cancelled = false;
    const params = new URLSearchParams({ title });
    const artistForQuery = nowPlaying?.available ? nowPlaying.artist : previewArtist;
    if (artistForQuery) params.set('artist', artistForQuery);
    if (nowPlaying?.album) params.set('album', nowPlaying.album);
    if (nowPlaying?.durationSec) params.set('duration', String(nowPlaying.durationSec));
    fetch(`/api/lyrics?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : { found: false, lines: [] }))
      .then((body: { found: boolean; lines: Array<{ time: number; text: string }> }) => {
        if (cancelled) return;
        setLyrics({ loaded: true, found: Boolean(body.found), lines: body.lines ?? [] });
      })
      .catch(() => {
        if (!cancelled) setLyrics({ loaded: true, found: false, lines: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [nowPlaying?.available, nowPlaying?.title, nowPlaying?.artist, nowPlaying?.album, nowPlaying?.durationSec]);

  const t = useMemo(() => getTranslations(lang), [lang]);
  const currentTrack = SEED_TRACKS[trackIndex % SEED_TRACKS.length];
  const filteredApps = useMemo(
    () => filterApps(searchQuery, SEED_APPS),
    [searchQuery],
  );

  // Sync HTML dir/lang attributes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  // Persist config, water, todos, clipboard
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    } catch {
      // Ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_WATER, String(waterMl));
    } catch {
      // Ignore
    }
  }, [waterMl]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TODOS, JSON.stringify(todos));
    } catch {
      // Ignore
    }
  }, [todos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CLIPBOARD, JSON.stringify(clipboardEntries));
    } catch {
      // Ignore
    }
  }, [clipboardEntries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(calendarEvents));
    } catch {
      // Ignore
    }
  }, [calendarEvents]);

  // Clock tick (1s) — lighter on battery/memory when tab is hidden; refresh immediately on wake
  useEffect(() => {
    const syncClock = () => {
      if (!document.hidden) {
        setNow(new Date());
      }
    };
    const id = window.setInterval(syncClock, 1000);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, []);

  const pushNotchNotification = (
    notif: NotificationItem,
    options?: {
      durationMs?: number;
      sound?: 'osd' | 'timer' | 'none';
      forceShow?: boolean;
    },
  ) => {
    const forceShow = Boolean(options?.forceShow);
    setNotifications((prev) => enqueueUniqueNotification(prev, notif));
    setNotificationIndex(0);

    if (!forceShow && (dndModeRef.current || !settingsRef.current.showNotifications)) {
      return;
    }

    if (osdReturnTimerRef.current !== null) {
      window.clearTimeout(osdReturnTimerRef.current);
      osdReturnTimerRef.current = null;
    }
    if (notifReturnTimerRef.current !== null) {
      window.clearTimeout(notifReturnTimerRef.current);
      notifReturnTimerRef.current = null;
    }
    if (
      modeRef.current !== 'osd' &&
      modeRef.current !== 'notification' &&
      modeRef.current !== 'adhan'
    ) {
      prevNonOsdModeRef.current = modeRef.current;
    }

    setMode('notification');
    setExpanded(false);

    const soundKind = options?.sound ?? 'osd';
    if (soundKind !== 'none' && (settingsRef.current.reminderSounds || forceShow)) {
      audioEngine.playUiTone(soundKind);
    }

    const durationMs = options?.durationMs ?? 6500;
    notifReturnTimerRef.current = window.setTimeout(() => {
      setMode(
        resolveCollapsedMode(
          prevNonOsdModeRef.current === 'notification' || prevNonOsdModeRef.current === 'adhan'
            ? 'resting'
            : prevNonOsdModeRef.current,
          {
            isPlaying: isPlayingRef.current,
            timerRunning: timerRunningRef.current,
            callAccepted: callAcceptedRef.current,
          },
        ),
      );
      setExpanded(false);
      notifReturnTimerRef.current = null;
    }, durationMs);
  };

  // Pre-event local calendar reminders (15 min before start)
  useEffect(() => {
    const checkReminders = () => {
      if (document.hidden || modeRef.current === 'closed') return;
      const due = findDueCalendarReminder(calendarEventsRef.current, new Date(), 15);
      if (!due) return;
      setCalendarEvents((prev) =>
        prev.map((ev) => (ev.id === due.id ? { ...ev, reminded: true } : ev)),
      );
      const reminderNotif: NotificationItem = {
        id: `cal-rem-${due.id}`,
        app: 'Calendar',
        sender: 'Calendar Reminder',
        senderAr: 'تذكير التقويم',
        targetApp: 'browser',
        titleAr: due.title,
        titleEn: due.title,
        bodyAr: `يبدأ ${due.title} الساعة ${due.time24}`,
        bodyEn: `${due.title} starts at ${due.time24}`,
        timeLabel: '15m',
        unreadCount: 1,
      };
      pushNotchNotification(reminderNotif, { durationMs: 7500, sound: 'osd' });
    };
    checkReminders();
    const id = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Periodic water hydration reminders directly on the Notch during active hours
  useEffect(() => {
    const checkWaterReminder = () => {
      if (document.hidden || modeRef.current === 'closed') return;
      const curSettings = settingsRef.current;
      const curWater = waterMlRef.current;
      const due = shouldTriggerWaterReminder({
        enabled: curSettings.waterReminders,
        waterMl: curWater,
        dailyGoalMl: curSettings.waterDailyGoalMl,
        activeFromHour: curSettings.waterActiveFromHour,
        activeUntilHour: curSettings.waterActiveUntilHour,
        now: new Date(),
        lastReminderAtMs: lastWaterReminderAtRef.current,
      });
      if (!due) return;
      lastWaterReminderAtRef.current = Date.now();
      const remainingMl = Math.max(0, curSettings.waterDailyGoalMl - curWater);
      pushNotchNotification(
        {
          id: `water-rem-${Date.now()}`,
          app: 'Water',
          sender: 'Hydration',
          senderAr: 'تذكير شرب الماء',
          titleAr: `حان وقت شرب كوب ماء (${curSettings.waterBottleMl} مل)`,
          titleEn: `Time to drink water (+${curSettings.waterBottleMl} ml)`,
          bodyAr: `المتبقي لهدفك اليومي: ${remainingMl} مل`,
          bodyEn: `${remainingMl} ml left to reach your daily goal.`,
          timeLabel: 'now',
          unreadCount: 1,
        },
        { durationMs: 7000, sound: 'osd' },
      );
    };
    const id = window.setInterval(checkWaterReminder, 60000);
    return () => window.clearInterval(id);
  }, []);

  // Cleanup real Adhan audio on unmount
  useEffect(() => {
    return () => {
      audioEngine.stopAdhan();
    };
  }, []);

  const triggerPrayerAlert = (
    alert: DuePrayerAlert,
    options?: { isPreview?: boolean },
  ) => {
    const isPreview = Boolean(options?.isPreview);
    const curSettings = settingsRef.current;
    const prayerNotif = buildPrayerAlertNotification(
      alert,
      curSettings.prayerCity || undefined,
      isPreview ? `prayer-preview-${alert.kind}-${Date.now()}` : undefined,
    );

    setNotifications((prev) => enqueueUniqueNotification(prev, prayerNotif));
    setNotificationIndex(0);

    if (alert.kind === 'at_time' && curSettings.prayerPauseMedia && isPlayingRef.current) {
      setIsPlaying(false);
      audioEngine.stop();
    }

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(langRef.current === 'ar' ? prayerNotif.titleAr : prayerNotif.titleEn, {
          body: langRef.current === 'ar' ? prayerNotif.bodyAr : prayerNotif.bodyEn,
          tag: alert.key,
          silent: !curSettings.prayerSound,
        });
      } catch {
        // Ignore browser notification restrictions
      }
    }

    if (dndModeRef.current && !isPreview) return;

    if (osdReturnTimerRef.current !== null) {
      window.clearTimeout(osdReturnTimerRef.current);
      osdReturnTimerRef.current = null;
    }
    if (notifReturnTimerRef.current !== null) {
      window.clearTimeout(notifReturnTimerRef.current);
      notifReturnTimerRef.current = null;
    }
    if (modeRef.current !== 'osd' && modeRef.current !== 'notification' && modeRef.current !== 'adhan') {
      prevNonOsdModeRef.current = modeRef.current;
    }

    const isAdhanTime = alert.kind === 'at_time';
    const shouldPlayAdhanAudio = curSettings.prayerSound || isPreview;
    // Pause the system player with the same media key the music panel uses, and resume
    // it when the adhan is dismissed. Windows media keys are a toggle, so it is sent once
    // on the way in and once on the way out.
    const mediaBridge = (
      window as unknown as { nusaElectron?: { sendMediaKey?: (a: string) => void } }
    ).nusaElectron;
    const pauseSystemMusic = () => {
      if (!searchFlags.electron || !mediaBridge?.sendMediaKey) return false;
      mediaBridge.sendMediaKey('playpause');
      return true;
    };
    if (isAdhanTime) {
      setActiveAdhanPrayer(alert.prayer);
      setMode('adhan');
      setExpanded(false);
      musicPausedForAdhanRef.current = pauseSystemMusic();
      if (shouldPlayAdhanAudio) {
        audioEngine.playRealAdhan(curSettings.prayerAdhanVoice || 'mishary', {
          prayerId: alert.prayer.id,
          announcementText: buildAdhanAnnouncementText(alert.prayer, 'ar'),
          announcementLang: 'ar',
          onEnded: () => {
            if (modeRef.current === 'adhan') {
              handleDismissAdhan();
            }
          },
          onFallback: () => {
            // Chime fallback already played inside audioEngine
          },
        });
      }
    } else {
      setMode('notification');
      setExpanded(false);
      if (shouldPlayAdhanAudio) {
        audioEngine.playPrayerReminderVoice(alert.prayer.id, 'ar');
      }
    }

    notifReturnTimerRef.current = window.setTimeout(() => {
      if (isAdhanTime) {
        audioEngine.stopAdhan();
        setActiveAdhanPrayer(null);
      }
      setMode(
        resolveCollapsedMode(
          prevNonOsdModeRef.current === 'notification' || prevNonOsdModeRef.current === 'adhan'
            ? 'resting'
            : prevNonOsdModeRef.current,
          {
            isPlaying: isPlayingRef.current,
            timerRunning: timerRunningRef.current,
            callAccepted: callAcceptedRef.current,
          },
        ),
      );
      setExpanded(false);
      notifReturnTimerRef.current = null;
    }, isAdhanTime ? (shouldPlayAdhanAudio ? 180000 : 18000) : 10000);
  };

  // Real-time prayer Adhan & 10-minutes-before reminder scheduler
  useEffect(() => {
    const checkPrayerAlerts = () => {
      if (modeRef.current === 'closed') return;
      const curSettings = settingsRef.current;
      if (!curSettings.prayerAtTime && !curSettings.prayerTenMinBefore) return;
      const adjustedSchedule = applyPrayerFineTune(
        livePrayerScheduleRef.current,
        curSettings.prayerShifts,
      );
      const due = findDuePrayerAlert(adjustedSchedule, new Date(), {
        atTime: curSettings.prayerAtTime,
        tenMinBefore: curSettings.prayerTenMinBefore,
        firedKeys: firedPrayerAlertsRef.current,
      });
      if (!due) return;

      firedPrayerAlertsRef.current.add(due.key);
      try {
        const recent = Array.from(firedPrayerAlertsRef.current).slice(-20);
        sessionStorage.setItem('winisland-fired-prayer-alerts', JSON.stringify(recent));
      } catch {
        // Ignore storage errors
      }
      triggerPrayerAlert(due);
    };

    checkPrayerAlerts();
    const id = window.setInterval(checkPrayerAlerts, 2000);
    document.addEventListener('visibilitychange', checkPrayerAlerts);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', checkPrayerAlerts);
    };
  }, []);

  // Pre-warm the realistic studio voice intro, 10-min reminder, and trimmed Muezzin MP3 so playback is instant
  const upcomingPrayerId = getNextPrayer(
    now,
    applyPrayerFineTune(livePrayerSchedule, settings.prayerShifts),
  ).next.id;
  const activeAdhanVoice = settings.prayerAdhanVoice || 'mishary';
  useEffect(() => {
    if (!settings.prayerSound) return;
    const controller = new AbortController();
    let cancelled = false;
    const warmUp = async () => {
      try {
        await fetch(
          `/api/adhan-intro?prayer=${encodeURIComponent(upcomingPrayerId)}&lang=ar&kind=adhan&v=5`,
          { signal: controller.signal },
        );
      } catch {
        // Ignore background warm-up errors
      }
      if (cancelled) return;
      try {
        await fetch(
          `/api/adhan-intro?prayer=${encodeURIComponent(upcomingPrayerId)}&lang=ar&kind=reminder&v=5`,
          { signal: controller.signal },
        );
      } catch {
        // Ignore background warm-up errors
      }
      if (cancelled) return;
      try {
        await fetch(`/api/adhan-audio?voice=${encodeURIComponent(activeAdhanVoice)}&v=5`, {
          headers: { Range: 'bytes=0-1023' },
          signal: controller.signal,
        });
      } catch {
        // Ignore background warm-up errors
      }
    };
    void warmUp();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [upcomingPrayerId, activeAdhanVoice, settings.prayerSound]);

  // Fetch official Aladhan prayer times with instant solar astronomical calculation fallback
  const prayerDateKey = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
  useEffect(() => {
    const cityOffset = getCitySolarOffset(settings.prayerCountry, settings.prayerCity);
    const coords = resolvePrayerCoordinates(
      settings.prayerCountry,
      settings.prayerCity,
      cityOffset,
    );
    const solarSchedule = computeAstronomicalPrayerSchedule(
      new Date(),
      settings.prayerCountry,
      cityOffset,
      settings.prayerMethod,
      settings.prayerCity,
    );
    setLivePrayerSchedule(solarSchedule);

    const controller = new AbortController();
    let active = true;
    const gov = getGovernorateForCity(settings.prayerCountry, settings.prayerCity) ?? '';
    const resolvedLat =
      settings.prayerLocationMode === 'auto' && typeof settings.prayerAutoLat === 'number'
        ? settings.prayerAutoLat
        : coords.lat;
    const resolvedLng =
      settings.prayerLocationMode === 'auto' && typeof settings.prayerAutoLng === 'number'
        ? settings.prayerAutoLng
        : coords.lng;
    const params = new URLSearchParams({
      date: prayerDateKey,
      city: settings.prayerCity,
      governorate: gov,
      country: settings.prayerCountry,
      method: settings.prayerMethod,
      lat: String(resolvedLat),
      lng: String(resolvedLng),
      tz: coords.timezone,
    });

    fetch(`/api/prayer-times?${params.toString()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.timings) || data.timings.length !== 5) {
          return;
        }
        setLivePrayerSchedule(data.timings as PrayerTimeItem[]);
      })
      .catch(() => {
        // Keep accurate astronomical schedule on network failure / abort
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    prayerDateKey,
    settings.prayerCountry,
    settings.prayerCity,
    settings.prayerMethod,
    settings.prayerLocationMode,
    settings.prayerAutoLat,
    settings.prayerAutoLng,
  ]);

  // Fetch MET Norway weather forecast for selected city / coordinates
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const cityOffset = getCitySolarOffset(settings.prayerCountry, settings.prayerCity);
    const coords = resolvePrayerCoordinates(
      settings.prayerCountry,
      settings.prayerCity,
      cityOffset,
    );
    const resolvedLat =
      settings.prayerLocationMode === 'auto' && typeof settings.prayerAutoLat === 'number'
        ? settings.prayerAutoLat
        : coords.lat;
    const resolvedLng =
      settings.prayerLocationMode === 'auto' && typeof settings.prayerAutoLng === 'number'
        ? settings.prayerAutoLng
        : coords.lng;

    const loadWeather = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const params = new URLSearchParams({
        lat: String(resolvedLat),
        lng: String(resolvedLng),
        city: settings.prayerCity || 'Cairo',
      });
      fetch(`/api/weather?${params.toString()}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: WeatherSummary | null) => {
          if (active && data && typeof data.tempC === 'number') {
            setWeatherData(data);
          }
        })
        .catch(() => {
          // Keep current weather summary when offline
        });
    };

    loadWeather();
    const id = window.setInterval(loadWeather, 30 * 60 * 1000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(id);
    };
  }, [
    settings.prayerCountry,
    settings.prayerCity,
    settings.prayerLocationMode,
    settings.prayerAutoLat,
    settings.prayerAutoLng,
  ]);

  // Real browser Battery Status API listener (pops Charging / Charger unplugged / Low / Full)
  useEffect(() => {
    type BatteryManagerLike = EventTarget & {
      charging: boolean;
      level: number;
    };
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<BatteryManagerLike>;
    };
    if (typeof nav.getBattery !== 'function') return;

    let active = true;
    let batteryObj: BatteryManagerLike | null = null;
    let prevCharging: boolean | null = null;
    let prevLevelPct: number | null = null;

    const popBatteryToast = (nextLevel: number, nextCharging: boolean) => {
      if (!settingsRef.current.popupBattery) return;
      const visuals = resolveBatteryToastVisuals(nextLevel, nextCharging, langRef.current);
      if (modeRef.current !== 'osd') {
        prevNonOsdModeRef.current = modeRef.current;
      }
      setOsd({
        kind: 'battery',
        value: visuals.percent,
        charging: nextCharging,
        label: visuals.title,
      });
      setMode('osd');
      setExpanded(false);
      audioEngine.playUiTone('osd');
      if (osdReturnTimerRef.current !== null) {
        window.clearTimeout(osdReturnTimerRef.current);
      }
      osdReturnTimerRef.current = window.setTimeout(() => {
        setMode(prevNonOsdModeRef.current);
        osdReturnTimerRef.current = null;
      }, 3200);
    };

    const onChargingChange = () => {
      if (!active || !batteryObj) return;
      const nextCharging = Boolean(batteryObj.charging);
      const nextLevel = Math.round((batteryObj.level ?? 0.94) * 100);
      setIsCharging(nextCharging);
      setBatteryLevel(nextLevel);
      if (prevCharging !== null && prevCharging !== nextCharging) {
        popBatteryToast(nextLevel, nextCharging);
      }
      prevCharging = nextCharging;
      prevLevelPct = nextLevel;
    };

    const onLevelChange = () => {
      if (!active || !batteryObj) return;
      const nextLevel = Math.round((batteryObj.level ?? 0.94) * 100);
      const chargingNow = Boolean(batteryObj.charging);
      setBatteryLevel(nextLevel);
      if (prevLevelPct !== null) {
        if (!chargingNow && nextLevel <= 20 && prevLevelPct > 20) {
          popBatteryToast(nextLevel, false);
        } else if (chargingNow && nextLevel === 100 && prevLevelPct < 100) {
          popBatteryToast(100, true);
        }
      }
      prevLevelPct = nextLevel;
    };

    nav
      .getBattery()
      .then((bat) => {
        if (!active || !bat) return;
        batteryObj = bat;
        prevCharging = Boolean(bat.charging);
        prevLevelPct = Math.round((bat.level ?? 0.94) * 100);
        setIsCharging(Boolean(bat.charging));
        setBatteryLevel(prevLevelPct);
        bat.addEventListener('chargingchange', onChargingChange);
        bat.addEventListener('levelchange', onLevelChange);
      })
      .catch(() => {
        // Battery API unavailable or blocked; simulator controls handle testing
      });

    return () => {
      active = false;
      if (batteryObj) {
        batteryObj.removeEventListener('chargingchange', onChargingChange);
        batteryObj.removeEventListener('levelchange', onLevelChange);
      }
    };
  }, []);

  // Real browser Network (online/offline/NetworkInformation), Clipboard Copy, and Fullscreen listeners
  useEffect(() => {
    type NetworkInformationLike = EventTarget & {
      type?: string;
      effectiveType?: string;
      downlink?: number;
    };
    const nav = navigator as Navigator & {
      connection?: NetworkInformationLike;
    };

    const popToast = (event: SystemEventInput, durationMs = 3400) => {
      if (event.type === 'wifi' && !settingsRef.current.popupWifi) return;
      if (event.type === 'bluetooth' && !settingsRef.current.popupBluetooth) return;
      if (event.type === 'capslock' && !settingsRef.current.hudCapsLock) return;
      if (event.type === 'lang' && !settingsRef.current.hudInputLang) return;
      if (modeRef.current !== 'osd') {
        prevNonOsdModeRef.current = modeRef.current;
      }
      setOsd(buildSystemEventOsd(event, langRef.current));
      setMode('osd');
      setExpanded(false);
      audioEngine.playUiTone('osd');
      if (osdReturnTimerRef.current !== null) {
        window.clearTimeout(osdReturnTimerRef.current);
      }
      osdReturnTimerRef.current = window.setTimeout(() => {
        setMode(prevNonOsdModeRef.current);
        osdReturnTimerRef.current = null;
      }, durationMs);
    };

    const onOffline = () => {
      setWifiConnected(false);
      setEthernetConnected(false);
      popToast({
        type: 'wifi',
        connected: false,
        ssid: wifiSsidRef.current,
        signalPct: 0,
      });
    };

    const onOnline = () => {
      const conn = nav.connection;
      if (conn?.type === 'ethernet') {
        setEthernetConnected(true);
        setWifiConnected(true);
        setAirplaneMode(false);
        popToast({
          type: 'ethernet',
          connected: true,
          speedLabel: conn.downlink ? `${Math.round(conn.downlink)} Mbps` : '1 Gbps',
        });
        return;
      }
      const inferredPct = conn?.downlink
        ? Math.min(100, Math.max(35, Math.round(conn.downlink * 10)))
        : wifiSignalRef.current;
      const speedLabel = conn?.downlink
        ? `${conn.downlink >= 1 ? Math.round(conn.downlink) : conn.downlink} Mbps`
        : conn?.effectiveType?.toUpperCase();
      setWifiConnected(true);
      setWifiSignalPct(inferredPct);
      setAirplaneMode(false);
      popToast({
        type: 'wifi',
        connected: true,
        ssid: wifiSsidRef.current,
        signalPct: inferredPct,
        speedLabel,
      });
    };

    const onConnectionChange = () => {
      const conn = nav.connection;
      if (!navigator.onLine) {
        onOffline();
        return;
      }
      if (conn?.type === 'ethernet') {
        setEthernetConnected(true);
        popToast({
          type: 'ethernet',
          connected: true,
          speedLabel: conn.downlink ? `${Math.round(conn.downlink)} Mbps` : '1 Gbps',
        });
      }
    };

    const onCopy = () => {
      const selected = window.getSelection()?.toString()?.trim() ?? '';
      const preview = selected || 'Copied item';
      if (selected && settingsRef.current.clipboardEnabled) {
        const nowStr = new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
        setClipboardEntries((prev) =>
          [
            {
              id: `clip-${Date.now()}`,
              text: selected,
              source: 'System',
              pinned: false,
              copiedAt: nowStr,
            },
            ...prev,
          ].slice(0, settingsRef.current.clipboardKeepMax),
        );
      }
      popToast({ type: 'clipboard', preview }, 2600);
    };

    const onFullscreenChange = () => {
      const isFs = Boolean(document.fullscreenElement);
      popToast(
        {
          type: 'display',
          connected: isFs,
          monitorName: isFs ? 'Fullscreen View Active' : 'Desktop View Active',
        },
        2600,
      );
    };

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    window.addEventListener('copy', onCopy);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    nav.connection?.addEventListener?.('change', onConnectionChange);

    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('copy', onCopy);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      nav.connection?.removeEventListener?.('change', onConnectionChange);
    };
  }, []);

  // Auto-sleep mascot after 30s inactivity: look around twice + blink twice -> sleep
  const startPreSleepSequence = (manualTrigger = false) => {
    if (inactivityTimerRef.current !== null) {
      window.clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    if (sleepFollowupTimerRef.current !== null) {
      window.clearTimeout(sleepFollowupTimerRef.current);
      sleepFollowupTimerRef.current = null;
    }
    if (petLookTimerRef.current !== null) {
      window.clearTimeout(petLookTimerRef.current);
      petLookTimerRef.current = null;
    }
    if (petWakeHappyTimerRef.current !== null) {
      window.clearTimeout(petWakeHappyTimerRef.current);
      petWakeHappyTimerRef.current = null;
    }
    petWakingRef.current = false;
    petManualSleepingRef.current = manualTrigger;
    petAutoIdleRef.current = !manualTrigger;
    setPetMood('looking');
    sleepFollowupTimerRef.current = window.setTimeout(() => {
      sleepFollowupTimerRef.current = null;
      petManualSleepingRef.current = false;
      lastPetSleepAtRef.current = Date.now();
      setPetMood('sleep');
    }, PET_PRE_SLEEP_MS);
  };

  const resetSleepTimer = () => {
    if (inactivityTimerRef.current !== null) {
      window.clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    if (sleepFollowupTimerRef.current !== null) {
      window.clearTimeout(sleepFollowupTimerRef.current);
      sleepFollowupTimerRef.current = null;
    }
    petManualSleepingRef.current = false;
    if (petAutoIdleRef.current) {
      petAutoIdleRef.current = false;
      setPetMood('awake');
    }
    inactivityTimerRef.current = window.setTimeout(() => {
      startPreSleepSequence(false);
    }, INACTIVITY_MASCOT_MS);
  };

  useEffect(() => {
    resetSleepTimer();
    const triggerWakeUpSequence = () => {
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      if (sleepFollowupTimerRef.current !== null) {
        window.clearTimeout(sleepFollowupTimerRef.current);
        sleepFollowupTimerRef.current = null;
      }
      if (petLookTimerRef.current !== null) {
        window.clearTimeout(petLookTimerRef.current);
        petLookTimerRef.current = null;
      }
      if (petWakeHappyTimerRef.current !== null) {
        window.clearTimeout(petWakeHappyTimerRef.current);
        petWakeHappyTimerRef.current = null;
      }
      petAutoIdleRef.current = false;
      petManualSleepingRef.current = false;
      petWakingRef.current = true;
      setPetMood('waking');
      petWakeHappyTimerRef.current = window.setTimeout(() => {
        petWakeHappyTimerRef.current = null;
        petWakingRef.current = false;
        setPetMood('awake');
        resetSleepTimer();
      }, PET_WAKE_SEQUENCE_MS);
    };

    const handleActivity = (event: Event) => {
      if (petWakingRef.current || petMoodRef.current === 'waking') {
        return;
      }
      const isKeyboard = event.type === 'keydown';
      if (petMoodRef.current === 'looking' && petManualSleepingRef.current && !isKeyboard) {
        return;
      }
      const currentMood = petMoodRef.current;
      if (currentMood === 'sleep') {
        if (
          shouldTriggerSleepLookAround(
            currentMood,
            lastPetSleepAtRef.current,
            Date.now(),
            isKeyboard,
          )
        ) {
          triggerWakeUpSequence();
        }
        return;
      }
      resetSleepTimer();
    };

    window.addEventListener('keydown', handleActivity);
    window.addEventListener('mousemove', handleActivity, { passive: true });
    window.addEventListener('mousedown', handleActivity, { passive: true });
    window.addEventListener('wheel', handleActivity, { passive: true });
    window.addEventListener('touchstart', handleActivity, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('wheel', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
      }
      if (sleepFollowupTimerRef.current !== null) {
        window.clearTimeout(sleepFollowupTimerRef.current);
      }
      if (petLookTimerRef.current !== null) {
        window.clearTimeout(petLookTimerRef.current);
      }
      if (petWakeHappyTimerRef.current !== null) {
        window.clearTimeout(petWakeHappyTimerRef.current);
      }
    };
  }, []);

  // Poll backend when waiting for Phone -> PC QR upload
  useEffect(() => {
    if (mode !== 'shelf' || qrDirection !== 'upload' || !qrTransferCode) return;
    const id = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/transfer/${encodeURIComponent(qrTransferCode)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data?.record?.receivedFromPhone) {
          const rec = data.record;
          setDropItems((prev) => {
            if (prev.some((p) => p.id === `phone-${rec.code}`)) return prev;
            return [
              {
                id: `phone-${rec.code}`,
                name: rec.fileName,
                sizeLabel: rec.sizeLabel,
                kind: 'file',
                content: rec.textContent,
                dataUrl: rec.contentBase64,
                addedAt: formatDateTo12Hour(now),
              },
              ...prev,
            ];
          });
          setQrTransferCode('');
          setActiveQrItem(null);
          setQrDirection('download');
        }
      } catch {
        // Ignore transient poll failure
      }
    }, 1800);
    return () => window.clearInterval(id);
  }, [mode, qrDirection, qrTransferCode, now]);

  // Media playback tick + Web Audio sync
  useEffect(() => {
    audioEngine.setVolume(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  useEffect(() => {
    if (!isPlaying) {
      audioEngine.stop();
      return;
    }
    audioEngine.setBaseFreq(currentTrack.baseFreq);
    audioEngine.start(currentTrack.baseFreq);

    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      setTrackProgress((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack.baseFreq]);

  useEffect(() => {
    if (isPlaying && trackProgress >= currentTrack.duration) {
      setTrackProgress(0);
      setTrackIndex((idx) => (idx + 1) % SEED_TRACKS.length);
    }
  }, [isPlaying, trackProgress, currentTrack.duration]);

  // Focus timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const triggerPomodoroDonePill = (completedPhase: PomodoroPhaseState) => {
    setTimerRunning(false);
    setTimerSeconds(0);
    const nextPhase = getNextPomodoroPhase(completedPhase);
    const nextMeta = getPomodoroPhaseMeta(nextPhase, {
      focusMin: settings.pomodoroFocusMin,
      shortMin: settings.pomodoroShortBreakMin,
      longMin: settings.pomodoroLongBreakMin,
    });
    const isFocusDone = completedPhase.kind === 'focus';
    const label = isFocusDone ? 'Focus done' : 'Break done';
    const subtitle = isFocusDone
      ? nextPhase.kind === 'long'
        ? `Time for a ${nextMeta.targetMinutes} min long break`
        : `Time for a ${nextMeta.targetMinutes} min break`
      : `Time for a ${nextMeta.targetMinutes} min focus`;
    const actionLabel = isFocusDone ? 'Break' : 'Focus';

    if (settings.reminderSounds) {
      audioEngine.playUiTone('timer');
    }

    showTransientOsd(
      {
        kind: 'pomodoro-done',
        value: 100,
        label,
        subtitle,
        actionLabel,
        phaseCompleted: completedPhase.kind,
        tone: isFocusDone ? 'emerald' : 'violet',
      },
      25000,
    );
  };

  const handlePomodoroDoneAction = () => {
    if (osdReturnTimerRef.current !== null) {
      window.clearTimeout(osdReturnTimerRef.current);
      osdReturnTimerRef.current = null;
    }
    const nextPhase = getNextPomodoroPhase(pomoPhase);
    const nextMeta = getPomodoroPhaseMeta(nextPhase, {
      focusMin: settings.pomodoroFocusMin,
      shortMin: settings.pomodoroShortBreakMin,
      longMin: settings.pomodoroLongBreakMin,
    });
    setPomoPhase(nextPhase);
    setTimerSeconds(nextMeta.targetMinutes * 60);
    setTimerRunning(true);
    setMode('timer');
    setExpanded(false);
    audioEngine.playUiTone('osd');
  };

  const handleDismissPomodoroDone = () => {
    if (osdReturnTimerRef.current !== null) {
      window.clearTimeout(osdReturnTimerRef.current);
      osdReturnTimerRef.current = null;
    }
    const nextPhase = getNextPomodoroPhase(pomoPhase);
    const nextMeta = getPomodoroPhaseMeta(nextPhase, {
      focusMin: settings.pomodoroFocusMin,
      shortMin: settings.pomodoroShortBreakMin,
      longMin: settings.pomodoroLongBreakMin,
    });
    setPomoPhase(nextPhase);
    setTimerSeconds(nextMeta.targetMinutes * 60);
    setTimerRunning(false);
    setMode('resting');
    setExpanded(false);
  };

  // Trigger exact "Focus done" Notch pill when Pomodoro timer reaches zero
  useEffect(() => {
    if (!timerRunning || timerSeconds > 0) return;
    triggerPomodoroDonePill(pomoPhase);
  }, [timerRunning, timerSeconds]);

  // Active call duration tick
  useEffect(() => {
    if (!callAccepted || mode !== 'call') return;
    const id = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [callAccepted, mode]);

  // Global Ctrl+K, Ctrl+Alt+Space (Ask), Ctrl+Alt+T (Smart OCR) & accurate CapsLock / hardware keys
  useEffect(() => {
    const syncCapsLock = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const nextCaps =
        typeof e.getModifierState === 'function'
          ? e.getModifierState('CapsLock')
          : !capsLockRef.current;
      if (nextCaps === capsLockRef.current) return;
      capsLockRef.current = nextCaps;
      setCapsLockOn(nextCaps);
      if (settings.hudCapsLock) {
        triggerSystemToast({ type: 'capslock', enabled: nextCaps }, 2400);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ocrActiveRef.current) {
        e.preventDefault();
        setOcrActive(false);
        return;
      }
      if (e.ctrlKey && e.altKey && (e.code === 'Space' || e.key === ' ')) {
        e.preventDefault();
        handleSetMode('ask', true);
        return;
      }
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        setOcrActive(true);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMode('search');
        setExpanded(true);
        return;
      }
      if (e.key === 'CapsLock') {
        syncCapsLock(e);
        return;
      }
      if ((e.altKey && e.key === 'Shift') || (e.shiftKey && e.key === 'Alt')) {
        const nextLang = inputLangRef.current === 'en' ? 'ar' : 'en';
        setInputLang(nextLang);
        if (settings.hudInputLang) {
          triggerSystemToast({ type: 'lang', inputLang: nextLang }, 2400);
        }
        return;
      }
      if (
        e.key === 'PrintScreen' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's')
      ) {
        e.preventDefault();
        triggerSystemToast({ type: 'screenshot' }, 2800);
        return;
      }
      if (e.key === 'AudioVolumeUp') {
        e.preventDefault();
        const nextVol = Math.min(100, (isMuted ? 0 : volume) + 2);
        handleVolumeTrigger(nextVol);
        return;
      }
      if (e.key === 'AudioVolumeDown') {
        e.preventDefault();
        const nextVol = Math.max(0, (isMuted ? 0 : volume) - 2);
        handleVolumeTrigger(nextVol);
        return;
      }
      if (e.key === 'AudioVolumeMute') {
        e.preventDefault();
        const nextMuted = !isMuted;
        setIsMuted(nextMuted);
        if (settings.hudVolume) {
          showTransientOsd({
            kind: 'volume',
            value: nextMuted ? 0 : volume,
            muted: nextMuted,
            label: lang === 'ar' ? 'الصوت الرئيسي' : 'Speakers (Realtek)',
          });
        }
        return;
      }
      if (e.key === 'MediaPlayPause') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'CapsLock') {
        syncCapsLock(e);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [volume, isMuted, settings.hudVolume, settings.hudCapsLock, settings.hudInputLang, lang]);

  // Dedicated mobile route if opened by scanning QR code on a phone
  if (urlParams) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080B12] p-4">
        <MobileTransferView
          code={urlParams.code}
          direction={urlParams.dir}
          lang={lang}
        />
      </div>
    );
  }

  const handleSetMode = (nextMode: IslandMode, shouldExpand?: boolean) => {
    resetSleepTimer();
    if (osdReturnTimerRef.current !== null) {
      window.clearTimeout(osdReturnTimerRef.current);
      osdReturnTimerRef.current = null;
    }
    if (notifReturnTimerRef.current !== null) {
      window.clearTimeout(notifReturnTimerRef.current);
      notifReturnTimerRef.current = null;
    }
    if (nextMode !== 'osd' && nextMode !== 'notification' && nextMode !== 'adhan') {
      prevNonOsdModeRef.current = nextMode;
    }
    if (nextMode !== 'adhan') {
      audioEngine.stopAdhan();
      setActiveAdhanPrayer(null);
    }
    if (nextMode !== 'call') {
      setCallAccepted(false);
      setCallSeconds(0);
    }
    setMode(nextMode);
    if (nextMode === 'closed') {
      setExpanded(false);
      return;
    }
    if (typeof shouldExpand === 'boolean') {
      setExpanded(shouldExpand);
    }
    if (nextMode === 'notification' && shouldExpand === false) {
      if (notifications.length === 0) {
        setNotifications([SEED_NOTIFICATIONS[0]]);
        setNotificationIndex(0);
      }
      if (!dndModeRef.current) {
        audioEngine.playUiTone('osd');
      }
      notifReturnTimerRef.current = window.setTimeout(() => {
        setMode(
          resolveCollapsedMode(prevNonOsdModeRef.current, {
            isPlaying: isPlayingRef.current,
            timerRunning: timerRunningRef.current,
            callAccepted: callAcceptedRef.current,
          }),
        );
        setExpanded(false);
        notifReturnTimerRef.current = null;
      }, 3600);
    }
  };

  const handleDismissNotification = () => {
    if (notifReturnTimerRef.current !== null) {
      window.clearTimeout(notifReturnTimerRef.current);
      notifReturnTimerRef.current = null;
    }
    if (notifications.length === 0) {
      const target =
        prevNonOsdModeRef.current === 'notification' ? 'resting' : prevNonOsdModeRef.current;
      handleSetMode(target, target === 'resting' ? false : expanded);
      return;
    }
    const activeIdx = notificationIndex % notifications.length;
    const remaining = notifications.filter((_, idx) => idx !== activeIdx);
    setNotifications(remaining);
    setNotificationIndex(remaining.length > 0 ? activeIdx % remaining.length : 0);

    if (remaining.length === 0 || !expanded) {
      const target =
        prevNonOsdModeRef.current === 'notification' ? 'resting' : prevNonOsdModeRef.current;
      handleSetMode(target, target === 'resting' ? false : expanded);
    }
  };

  const handleDesktopPointerMove = (xNorm: number, yNorm: number) => {
    setPetLook({ x: xNorm, y: yNorm });
  };

  const handleSetPetMoodManual = (mood: PetMood) => {
    if (petReactionTimerRef.current !== null) {
      window.clearTimeout(petReactionTimerRef.current);
      petReactionTimerRef.current = null;
    }
    if (petLookTimerRef.current !== null) {
      window.clearTimeout(petLookTimerRef.current);
      petLookTimerRef.current = null;
    }
    if (petWakeHappyTimerRef.current !== null) {
      window.clearTimeout(petWakeHappyTimerRef.current);
      petWakeHappyTimerRef.current = null;
    }
    petWakingRef.current = false;
    petAutoIdleRef.current = false;
    if (mood === 'sleep') {
      startPreSleepSequence(true);
      return;
    }
    petManualSleepingRef.current = false;
    setPetMood(mood);
    if (mood === 'awake') {
      resetSleepTimer();
    }
  };

  const handlePetTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    petAutoIdleRef.current = false;
    petWakingRef.current = false;
    if (petLookTimerRef.current !== null) {
      window.clearTimeout(petLookTimerRef.current);
      petLookTimerRef.current = null;
    }
    if (petWakeHappyTimerRef.current !== null) {
      window.clearTimeout(petWakeHappyTimerRef.current);
      petWakeHappyTimerRef.current = null;
    }
    resetSleepTimer();
    audioEngine.playUiTone('osd');

    if (petReactionTimerRef.current !== null) {
      window.clearTimeout(petReactionTimerRef.current);
    }

    // If sleeping, waking up shows Heart Eyes! Otherwise cycle playful reactions
    const nextMood: PetMood =
      petMood === 'sleep' || petMood === 'looking'
        ? 'hearts'
        : petMood === 'hearts'
          ? 'happy'
          : petMood === 'happy'
            ? 'wink'
            : 'hearts';

    setPetMood(nextMood);
    petReactionTimerRef.current = window.setTimeout(() => {
      setPetMood('awake');
      petReactionTimerRef.current = null;
    }, 3200);
  };

  const showTransientOsd = (nextOsd: OsdState, durationMs = 2800) => {
    resetSleepTimer();
    if (modeRef.current !== 'osd') {
      prevNonOsdModeRef.current = modeRef.current;
    }
    setOsd(nextOsd);
    setMode('osd');
    setExpanded(false);
    audioEngine.playUiTone('osd');

    if (osdReturnTimerRef.current !== null) {
      window.clearTimeout(osdReturnTimerRef.current);
    }
    osdReturnTimerRef.current = window.setTimeout(() => {
      const targetMode = expandedRef.current
        ? prevNonOsdModeRef.current
        : resolveCollapsedMode(prevNonOsdModeRef.current, {
            isPlaying: isPlayingRef.current,
            timerRunning: timerRunningRef.current,
            callAccepted: callAcceptedRef.current,
          });
      setMode(targetMode);
      osdReturnTimerRef.current = null;
    }, durationMs);
  };

  const triggerSystemToast = (event: SystemEventInput, durationMs = 3200) => {
    showTransientOsd(buildSystemEventOsd(event, langRef.current), durationMs);
  };

  const handleToggleChargingOsd = () => {
    const nextCharging = !isCharging;
    setIsCharging(nextCharging);
    if (!settings.popupBattery) return;
    const visuals = resolveBatteryToastVisuals(batteryLevel, nextCharging, lang);
    showTransientOsd(
      {
        kind: 'battery',
        value: visuals.percent,
        charging: nextCharging,
        label: visuals.title,
      },
      3000,
    );
  };

  const handleChangeBatteryLevel = (nextLevel: number) => {
    const crossedIntoLow = nextLevel <= 20 && batteryLevel > 20;
    setBatteryLevel(nextLevel);
    if (!isCharging && crossedIntoLow && settings.popupBattery) {
      const visuals = resolveBatteryToastVisuals(nextLevel, false, lang);
      showTransientOsd(
        {
          kind: 'battery',
          value: visuals.percent,
          charging: false,
          label: visuals.title,
        },
        3200,
      );
    }
  };

  const handleToggleWifiOsd = () => {
    const nextWifi = !wifiConnected;
    setWifiConnected(nextWifi);
    if (nextWifi) {
      setAirplaneMode(false);
    }
    triggerSystemToast(
      {
        type: 'wifi',
        connected: nextWifi,
        ssid: wifiSsid,
        signalPct: nextWifi ? wifiSignalPct : 0,
      },
      3400,
    );
  };

  const handleChangeWifiSignal = (nextPct: number) => {
    setWifiSignalPct(nextPct);
    if (wifiConnected) {
      triggerSystemToast(
        {
          type: 'wifi',
          connected: true,
          ssid: wifiSsid,
          signalPct: nextPct,
        },
        2600,
      );
    }
  };

  const handleToggleEthernetOsd = () => {
    const nextEth = !ethernetConnected;
    setEthernetConnected(nextEth);
    if (nextEth) {
      setAirplaneMode(false);
    }
    triggerSystemToast(
      {
        type: 'ethernet',
        connected: nextEth,
        speedLabel: '1 Gbps',
      },
      3400,
    );
  };

  const handleToggleUsbOsd = () => {
    const nextUsb = !usbConnected;
    setUsbConnected(nextUsb);
    triggerSystemToast({
      type: 'usb',
      connected: nextUsb,
      driveName: 'USB Drive (D:)',
      sizeLabel: '64 GB',
    });
  };

  const handleToggleDisplayOsd = () => {
    const nextHdmi = !hdmiConnected;
    setHdmiConnected(nextHdmi);
    triggerSystemToast({
      type: 'display',
      connected: nextHdmi,
      monitorName: 'HDMI Display (2560×1440)',
    });
  };

  const handleToggleAirplaneOsd = () => {
    const nextPlane = !airplaneMode;
    setAirplaneMode(nextPlane);
    if (nextPlane) {
      setWifiConnected(false);
      setEthernetConnected(false);
      setBluetoothConnected(false);
    } else {
      setWifiConnected(true);
    }
    triggerSystemToast({ type: 'airplane', enabled: nextPlane });
  };

  const handleToggleDndOsd = () => {
    const nextDnd = !dndMode;
    setDndMode(nextDnd);
    triggerSystemToast({ type: 'dnd', enabled: nextDnd });
  };

  const handleToggleDndQuiet = () => {
    setDndMode((prev) => !prev);
  };

  const handleToggleNightLight = () => {
    setNightLight((prev) => !prev);
  };

  const handleToggleCapsLockOsd = () => {
    const nextCaps = !capsLockOn;
    setCapsLockOn(nextCaps);
    triggerSystemToast({ type: 'capslock', enabled: nextCaps }, 2400);
  };

  const handleToggleInputLangOsd = () => {
    const nextLang = inputLang === 'en' ? 'ar' : 'en';
    setInputLang(nextLang);
    triggerSystemToast({ type: 'lang', inputLang: nextLang }, 2400);
  };

  const handleTriggerScreenshotOsd = () => {
    triggerSystemToast({ type: 'screenshot' }, 2800);
  };

  const handleTriggerCopyToast = (text: string) => {
    triggerSystemToast({ type: 'clipboard', preview: text }, 2500);
  };

  const handleVolumeTrigger = (nextVol: number) => {
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
    if (!settings.hudVolume) return;
    showTransientOsd({
      kind: 'volume',
      value: nextVol,
      muted: nextVol === 0,
      label: lang === 'ar' ? 'الصوت الرئيسي' : 'Speakers (Realtek)',
    });
  };

  const handleBrightnessTrigger = (nextVal: number) => {
    setBrightness(nextVal);
    // Real screen brightness through the OS; the overlay is drawn either way, but the
    // number on it is the value the panel actually took.
    if (searchFlags.desktop || searchFlags.electron) {
      fetch('/api/system/brightness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ percent: nextVal }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((body: { available: boolean; percent: number | null } | null) => {
          if (body?.available && typeof body.percent === 'number') setBrightness(body.percent);
        })
        .catch(() => {});
    }
    if (!settings.hudBrightness) return;
    showTransientOsd({
      kind: 'brightness',
      value: nextVal,
      label: lang === 'ar' ? 'سطوع الشاشة' : 'Display Brightness',
    });
  };

  const handleBluetoothTrigger = () => {
    const nextBt = !bluetoothConnected;
    setBluetoothConnected(nextBt);
    if (!settings.popupBluetooth) return;
    triggerSystemToast({
      type: 'bluetooth',
      connected: nextBt,
      deviceName: 'AirPods Pro',
      batteryPct: headphoneBattery,
    });
  };

  const handleMicToggle = () => {
    const nextMuted = !micMuted;
    setMicMuted(nextMuted);
    showTransientOsd({
      kind: 'mic',
      value: nextMuted ? 0 : 100,
      muted: nextMuted,
      label: nextMuted ? t.micMutedLabel : t.micLiveLabel,
      subtitle: nextMuted
        ? lang === 'ar'
          ? 'تم كتم الميكروفون'
          : 'Microphone muted'
        : lang === 'ar'
          ? 'الميكروفون قيد التشغيل'
          : 'Microphone active',
      badge: nextMuted ? 'MUTED' : 'LIVE',
      tone: nextMuted ? 'rose' : 'emerald',
    });
  };

  const createQrSessionForItem = async (item: DropItem) => {
    setActiveQrItem(item);
    setQrDirection('download');
    try {
      const res = await fetch('/api/transfer/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          direction: 'pc-to-phone',
          fileName: item.name,
          sizeLabel: item.sizeLabel,
          mimeType: item.mimeType || 'text/plain',
          contentBase64: item.dataUrl,
          textContent: item.content || item.name,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setQrTransferCode(data.code);
        return;
      }
    } catch {
      // Fallback code
    }
    setQrTransferCode(Math.random().toString(36).substring(2, 8).toUpperCase());
  };

  const handleStartReceiveQr = async () => {
    setActiveQrItem(null);
    setQrDirection('upload');
    try {
      const res = await fetch('/api/transfer/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction: 'phone-to-pc' }),
      });
      if (res.ok) {
        const data = await res.json();
        setQrTransferCode(data.code);
        return;
      }
    } catch {
      // Fallback code
    }
    setQrTransferCode(Math.random().toString(36).substring(2, 8).toUpperCase());
  };

  const handleDropFiles = (
    fileList: FileList | null,
    desktopFile?: { name: string; sizeLabel: string; content: string; kind?: 'file' | 'folder' | 'note' },
  ) => {
    const timeTag = formatDateTo12Hour(now);
    if (desktopFile) {
      const nextItem: DropItem = {
        id: `drop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: desktopFile.name,
        sizeLabel: desktopFile.sizeLabel,
        kind: desktopFile.kind ?? 'file',
        content: desktopFile.content,
        addedAt: timeTag,
      };
      setDropItems((prev) => [nextItem, ...prev]);
      handleSetMode('shelf', true);
      void createQrSessionForItem(nextItem);
      return;
    }
    if (!fileList || fileList.length === 0) return;

    Array.from(fileList).forEach((f, idx) => {
      const looksLikeFolder = f.size === 0 && !f.type && !f.name.includes('.');
      if (looksLikeFolder) {
        const folderItem: DropItem = {
          id: `drop-${Date.now()}-${idx}-${f.name}`,
          name: f.name,
          sizeLabel: 'Folder',
          kind: 'folder',
          addedAt: timeTag,
        };
        setDropItems((prev) => [folderItem, ...prev]);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const nextItem: DropItem = {
          id: `drop-${Date.now()}-${idx}-${f.name}`,
          name: f.name,
          sizeLabel: formatFileSize(f.size),
          kind: 'file',
          mimeType: f.type || 'application/octet-stream',
          dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
          addedAt: timeTag,
        };
        setDropItems((prev) => [nextItem, ...prev]);
        if (idx === 0) {
          void createQrSessionForItem(nextItem);
        }
      };
      reader.readAsDataURL(f);
    });
    handleSetMode('shelf', true);
  };

  const handleAddDropNote = (text: string) => {
    const timeTag = formatDateTo12Hour(now);
    const nextItem: DropItem = {
      id: `note-${Date.now()}`,
      name: text.slice(0, 28) || 'Quick Note.txt',
      sizeLabel: `${text.length} ch`,
      kind: 'note',
      content: text,
      addedAt: timeTag,
    };
    setDropItems((prev) => [nextItem, ...prev]);
  };

  const handleLaunchApp = (app: DesktopAppItem) => {
    setSearchQuery('');
    handleSetMode(app.actionMode, true);
  };

  const handleOpenAppWindow = (appId?: WindowAppId) => {
    resetSleepTimer();
    if (openTabs.length > 0 && appMinimized && !appId) {
      setAppMinimized(false);
      return;
    }
    if (openTabs.length > 0 && !appMinimized && appId) {
      const existing = openTabs.find((t) => t.appId === appId);
      if (existing) {
        setActiveTabId(existing.id);
        return;
      }
    }
    const created = createNextWindowTab(openTabs, appId ?? 'browser');
    setOpenTabs(created.tabs);
    setActiveTabId(created.activeId);
    setAppMinimized(false);
    setExpanded(false);
  };

  const handleAddAppTab = () => {
    resetSleepTimer();
    const created = createNextWindowTab(openTabs);
    setOpenTabs(created.tabs);
    setActiveTabId(created.activeId);
    setAppMinimized(false);
  };

  const handleCloseAppTab = (id: string) => {
    const res = closeWindowTab(openTabs, id, activeTabId);
    setOpenTabs(res.tabs);
    setActiveTabId(res.activeId);
    if (res.tabs.length === 0) {
      setAppMinimized(false);
    }
  };

  const handleToggleAppWindow = () => {
    if (openTabs.length > 0 && !appMinimized) {
      setOpenTabs([]);
      setActiveTabId(null);
      setAppMinimized(false);
    } else if (openTabs.length > 0 && appMinimized) {
      setAppMinimized(false);
    } else {
      handleOpenAppWindow('browser');
    }
  };

  const handleOpenNotificationApp = (notif: NotificationItem) => {
    resetSleepTimer();
    if (notifReturnTimerRef.current !== null) {
      window.clearTimeout(notifReturnTimerRef.current);
      notifReturnTimerRef.current = null;
    }
    const category = resolveNotificationCategory(notif.app);
    if (category === 'prayer') {
      prevNonOsdModeRef.current = 'prayer';
      setMode('prayer');
      setExpanded(true);
      return;
    }
    if (category === 'water') {
      prevNonOsdModeRef.current = 'water';
      setMode('water');
      setExpanded(true);
      return;
    }
    if (category === 'timer') {
      prevNonOsdModeRef.current = 'timer';
      setMode('timer');
      setExpanded(true);
      return;
    }
    if (category === 'todo') {
      prevNonOsdModeRef.current = 'todo';
      setMode('todo');
      setExpanded(true);
      return;
    }
    if (category === 'calendar') {
      prevNonOsdModeRef.current = 'resting';
      setMode('resting');
      setExpanded(true);
      return;
    }
    const targetApp = notif.targetApp || resolveNotificationApp(notif.app);
    const created = createNextWindowTab(openTabs, targetApp, {
      title: notif.sender || notif.app,
      contextSender: notif.sender || notif.app,
      contextMessage: langRef.current === 'ar' ? notif.bodyAr : notif.bodyEn,
    });
    setOpenTabs(created.tabs);
    setActiveTabId(created.activeId);
    setAppMinimized(false);
    setExpanded(false);
    setMode(
      resolveCollapsedMode(prevNonOsdModeRef.current === 'notification' ? 'resting' : prevNonOsdModeRef.current, {
        isPlaying: isPlayingRef.current,
        timerRunning: timerRunningRef.current,
        callAccepted: callAcceptedRef.current,
      }),
    );
  };

  const handleDismissAdhan = () => {
    audioEngine.stopAdhan();
    if (musicPausedForAdhanRef.current) {
      const bridge = (
        window as unknown as { nusaElectron?: { sendMediaKey?: (a: string) => void } }
      ).nusaElectron;
      bridge?.sendMediaKey?.('playpause');
      musicPausedForAdhanRef.current = false;
    }
    if (notifReturnTimerRef.current !== null) {
      window.clearTimeout(notifReturnTimerRef.current);
      notifReturnTimerRef.current = null;
    }
    setActiveAdhanPrayer(null);
    const target =
      prevNonOsdModeRef.current === 'notification' || prevNonOsdModeRef.current === 'adhan'
        ? 'resting'
        : prevNonOsdModeRef.current;
    setExpanded(false);
    setMode(
      resolveCollapsedMode(target, {
        isPlaying: isPlayingRef.current,
        timerRunning: timerRunningRef.current,
        callAccepted: callAcceptedRef.current,
      }),
    );
  };

  const handleTestPrayerAlert = (kind: PrayerAlertKind) => {
    resetSleepTimer();
    const adjustedSchedule = applyPrayerFineTune(
      livePrayerScheduleRef.current,
      settingsRef.current.prayerShifts,
    );
    const nextPrayer = getNextPrayer(new Date(), adjustedSchedule).next;
    setSettingsOpen(false);
    triggerPrayerAlert(
      {
        key: `preview:${nextPrayer.id}:${kind}`,
        kind,
        prayer: nextPrayer,
        minutesBefore: kind === 'ten_min_before' ? 10 : 0,
      },
      { isPreview: true },
    );
  };

  const handleTestWaterReminder = () => {
    resetSleepTimer();
    setSettingsOpen(false);
    const curSettings = settingsRef.current;
    const remainingMl = Math.max(0, curSettings.waterDailyGoalMl - waterMlRef.current);
    pushNotchNotification(
      {
        id: `water-preview-${Date.now()}`,
        app: 'Water',
        sender: 'Hydration',
        senderAr: 'تذكير شرب الماء',
        titleAr: `حان وقت شرب كوب ماء (${curSettings.waterBottleMl} مل)`,
        titleEn: `Time to drink water (+${curSettings.waterBottleMl} ml)`,
        bodyAr: `المتبقي لهدفك اليومي: ${remainingMl} مل`,
        bodyEn: `${remainingMl} ml left to reach your daily goal.`,
        timeLabel: 'now',
        unreadCount: 1,
      },
      { durationMs: 7000, sound: 'osd', forceShow: true },
    );
  };

  const handleTestTodoReminder = () => {
    resetSleepTimer();
    setSettingsOpen(false);
    const nextPending = todos.find((item) => !item.done);
    const taskTitle = nextPending?.title || (langRef.current === 'ar' ? 'مراجعة المهام اليومية' : 'Review daily tasks');
    pushNotchNotification(
      {
        id: `todo-preview-${Date.now()}`,
        app: 'To-do',
        sender: 'To-do',
        senderAr: 'تذكير المهام',
        titleAr: `مهمة قيد الانتظار: ${taskTitle}`,
        titleEn: `Task due: ${taskTitle}`,
        bodyAr: 'اضغط لفتح قائمة مهامك داخل النوتش.',
        bodyEn: 'Click to open your To-do list inside the Notch.',
        timeLabel: 'now',
        unreadCount: 1,
      },
      { durationMs: 7000, sound: 'osd', forceShow: true },
    );
  };

  const handleTestNotchNotification = () => {
    resetSleepTimer();
    setSettingsOpen(false);
    pushNotchNotification(
      {
        id: `msg-preview-${Date.now()}`,
        app: 'Messages',
        sender: 'Sherly',
        senderAr: 'رسالة جديدة',
        targetApp: 'browser',
        titleAr: 'أهلاً! الرسائل تظهر الآن مباشرة على النوتش.',
        titleEn: 'Hey! Messages now pop directly on the Notch.',
        bodyAr: 'اضغط على الإشعار لفتح المحادثة مباشرة.',
        bodyEn: 'Click the pill to jump straight into the conversation.',
        timeLabel: 'now',
        unreadCount: 1,
      },
      { durationMs: 7000, sound: 'osd', forceShow: true },
    );
  };

  const handleAddCalendarEvent = (ev: Omit<LocalCalendarEvent, 'id'>) => {
    const newEv: LocalCalendarEvent = {
      ...ev,
      id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setCalendarEvents((prev) => [...prev, newEv]);
  };

  const handleDeleteCalendarEvent = (id: string) => {
    setCalendarEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const handleCompleteOcr = (text: string) => {
    setOcrActive(false);
    const clean = text.trim();
    if (!clean) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(clean).catch(() => {
        // Clipboard permission ignored in headless mode
      });
    }
    if (settingsRef.current.clipboardEnabled) {
      const timeTag = formatDateTo12Hour(new Date());
      setClipboardEntries((prev) =>
        [
          {
            id: `ocr-${Date.now()}`,
            text: clean,
            source: 'Smart OCR',
            pinned: false,
            copiedAt: timeTag,
          },
          ...prev,
        ].slice(0, settingsRef.current.clipboardKeepMax),
      );
    }
    triggerSystemToast({ type: 'clipboard', preview: `OCR: ${clean}` }, 2800);
  };

  const clockText = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const dateText = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const handleUpdateSettings = (patch: Partial<IslandSettings>) => {
    setSettings((prev) => {
      const next = sanitizeSettings({ ...prev, ...patch });
      if (
        typeof patch.pomodoroFocusMin === 'number' &&
        !timerRunning &&
        prev.pomodoroFocusMin !== next.pomodoroFocusMin
      ) {
        setTimerSeconds(next.pomodoroFocusMin * 60);
      }
      return next;
    });
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (searchFlags.electron || searchFlags.transparent) {
      document.documentElement.style.backgroundColor = 'transparent';
      document.body.style.backgroundColor = 'transparent';
      if (searchFlags.electron) {
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
      }
    } else if (searchFlags.desktop) {
      document.title = 'NUSA_DESKTOP_NOTCH_HOST';
      document.documentElement.style.backgroundColor = '#000000';
      document.body.style.backgroundColor = '#000000';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.backgroundColor = '';
      document.body.style.backgroundColor = '';
    }
  }, [searchFlags.transparent, searchFlags.desktop, searchFlags.electron]);

  // Real Electron Desktop Bridge: native click-through hit-testing, modal framing, and tray Settings IPC
  const electronIgnoreRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (!searchFlags.electron || typeof window === 'undefined') return;
    const bridge = (
      window as unknown as {
        nusaElectron?: {
          setIgnoreMouse?: (ignore: boolean) => void;
          setModalMode?: (isModal: boolean) => void;
          onOpenSettings?: (cb: () => void) => () => void;
        };
      }
    ).nusaElectron;
    if (!bridge) return;

    const modalActive = settingsOpen || phonePreviewOpen || exportOpen;
    bridge.setModalMode?.(modalActive);
    if (modalActive) {
      electronIgnoreRef.current = false;
      bridge.setIgnoreMouse?.(false);
    }

    const updateHitTest = (clientX: number, clientY: number) => {
      if (settingsOpen || phonePreviewOpen || exportOpen) {
        if (electronIgnoreRef.current !== false) {
          electronIgnoreRef.current = false;
          bridge.setIgnoreMouse?.(false);
        }
        return;
      }
      const el = document.elementFromPoint(clientX, clientY);
      const isOverInteractive = Boolean(
        el &&
          (el.closest('[data-testid="dynamic-island-shell"]') ||
            el.closest('[data-testid="island-top-hover-zone"]') ||
            el.closest('[data-nusa-interactive="true"]') ||
            el.closest('[role="dialog"]')),
      );
      const shouldIgnore = !isOverInteractive;
      if (electronIgnoreRef.current !== shouldIgnore) {
        electronIgnoreRef.current = shouldIgnore;
        bridge.setIgnoreMouse?.(shouldIgnore);
      }
    };

    const handleMove = (e: MouseEvent) => updateHitTest(e.clientX, e.clientY);
    const handleLeave = () => {
      if (!(settingsOpen || phonePreviewOpen || exportOpen)) {
        electronIgnoreRef.current = true;
        bridge.setIgnoreMouse?.(true);
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    const unsubSettings = bridge.onOpenSettings?.(() => {
      setSettingsOpen(true);
    });

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      unsubSettings?.();
    };
  }, [searchFlags.electron, settingsOpen, phonePreviewOpen, exportOpen]);

  // Windows Desktop Host Bridge: dynamically resize/shape the real borderless top-center HWND
  useEffect(() => {
    if (!searchFlags.desktop) return;
    const modalActive = settingsOpen || phonePreviewOpen || exportOpen;
    if (modalActive) {
      void fetch('/__nusa_win', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ width: 780, height: 580, radius: 22, modal: true }),
      }).catch(() => {});
      return;
    }

    const showExtLyrics = shouldShowExternalLyricsPill(mode, expanded, isPlaying, settings.showLyrics);
    const showPetCompact = shouldShowPetInCompact(settings.mascotEnabled, petMood);
    const dims = computeIslandDimensions(mode, expanded, config, {
      inOpenApp: false,
      externalLyrics: showExtLyrics,
      showLyrics: settings.showLyrics,
      showPetInCompact: showPetCompact,
      osdKind: osd.kind,
    });
    const scale = getNotchScaleFactor(settings.notchSize);
    const baseW =
      settings.minimalNotch && !expanded && mode === 'resting' && !showExtLyrics && !showPetCompact
        ? Math.min(dims.width, 144)
        : dims.width;
    const width = Math.round(baseW * scale);
    const height = Math.round(dims.height * scale);
    const radius = Math.round(dims.radius * scale);

    void fetch('/__nusa_win', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ width, height, radius, modal: false }),
    }).catch(() => {});
  }, [
    searchFlags.desktop,
    mode,
    expanded,
    config,
    settings.notchSize,
    settings.minimalNotch,
    settings.showLyrics,
    settings.mascotEnabled,
    isPlaying,
    petMood,
    osd.kind,
    settingsOpen,
    phonePreviewOpen,
    exportOpen,
  ]);

  // Windows Desktop Host Bridge: sync real Windows battery, charger, CapsLock, and tray actions
  const lastDesktopChargingRef = useRef<boolean | null>(null);
  const lastDesktopCapsRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (!searchFlags.desktop) return;
    let cancelled = false;

    const pollDesktopSys = async () => {
      try {
        const resp = await fetch('/__nusa_sys', { cache: 'no-store' });
        if (!resp.ok || cancelled) return;
        const data = (await resp.json()) as {
          batteryLevel?: number;
          isCharging?: boolean;
          capsLock?: boolean;
          openSettings?: boolean;
        };
        if (typeof data.batteryLevel === 'number' && Number.isFinite(data.batteryLevel)) {
          setBatteryLevel(Math.max(0, Math.min(100, Math.round(data.batteryLevel))));
        }
        if (typeof data.isCharging === 'boolean') {
          if (
            lastDesktopChargingRef.current !== null &&
            lastDesktopChargingRef.current !== data.isCharging &&
            settings.popupBattery
          ) {
            const pct = typeof data.batteryLevel === 'number' ? data.batteryLevel : batteryLevel;
            const visuals = resolveBatteryToastVisuals(pct, data.isCharging, langRef.current);
            showTransientOsd(
              {
                kind: 'battery',
                value: visuals.percent,
                charging: data.isCharging,
                label: visuals.title,
              },
              3000,
            );
          }
          lastDesktopChargingRef.current = data.isCharging;
          setIsCharging(data.isCharging);
        }
        if (typeof data.capsLock === 'boolean') {
          if (
            lastDesktopCapsRef.current !== null &&
            lastDesktopCapsRef.current !== data.capsLock &&
            settings.hudCapsLock
          ) {
            triggerSystemToast({ type: 'capslock', enabled: data.capsLock }, 2200);
          }
          lastDesktopCapsRef.current = data.capsLock;
          capsLockRef.current = data.capsLock;
          setCapsLockOn(data.capsLock);
        }
        if (data.openSettings) {
          setSettingsOpen(true);
        }
      } catch {
        // Ignore transient poll errors
      }
    };

    void pollDesktopSys();
    const id = window.setInterval(() => {
      void pollDesktopSys();
    }, 1400);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [searchFlags.desktop, settings.popupBattery, settings.hudCapsLock]);

  const sendDesktopMediaAction = (action: 'playpause' | 'next' | 'prev' | 'volup' | 'voldown' | 'mute') => {
    const bridge = (
      window as unknown as { nusaElectron?: { sendMediaKey?: (a: string) => void } }
    ).nusaElectron;
    if (searchFlags.electron && bridge?.sendMediaKey) {
      bridge.sendMediaKey(action);
      return;
    }
    if (!searchFlags.desktop) return;
    void fetch('/__nusa_media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    }).catch(() => {});
  };

  // To-do reminders: same idea as the water and prayer alerts, driven by the due time.
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      const due = todos.find(
        (todo) => !todo.done && todo.dueAt && todo.dueAt <= now && !todo.remindedAt,
      );
      if (!due) return;
      setTodos((prev) =>
        prev.map((todo) => (todo.id === due.id ? { ...todo, remindedAt: now } : todo)),
      );
      pushNotchNotification(
        {
          id: `todo-${due.id}-${now}`,
          app: 'To-do',
          titleAr: 'مهمة مستحقة',
          titleEn: 'Task due now',
          bodyAr: due.title,
          bodyEn: due.title,
          timeLabel: new Date(now).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        },
        { durationMs: 9000, sound: 'osd', forceShow: true },
      );
    };
    const interval = window.setInterval(check, 20_000);
    check();
    return () => window.clearInterval(interval);
  }, [todos, lang, pushNotchNotification]);

  const sharedIslandProps = {
    mode,
    performance,
    downloads,
    nowPlaying,
    lyrics,
    wifi: wifiState,
    expanded,
    config,
    settings,
    lang,
    t,
    now,
    prayerSchedule: livePrayerSchedule,
    activeAdhanPrayer,
    onDismissAdhan: handleDismissAdhan,
    clockText,
    petMood,
    petLook,
    isPlaying,
    track: currentTrack,
    trackProgress,
    volume,
    isMuted,
    pomoPhase,
    timerSeconds,
    timerRunning,
    dropItems,
    activeQrItem,
    qrDirection,
    qrTransferCode,
    notifications,
    notificationIndex,
    waterMl,
    clipboardEntries,
    todos,
    ancMode,
    headphoneBattery,
    isCharging,
    batteryLevel,
    powerProfile,
    callAccepted,
    callSeconds,
    osd,
    searchQuery,
    filteredApps,
    nightLight,
    dndMode,
    onToggleNightLight: handleToggleNightLight,
    onToggleDnd: handleToggleDndQuiet,
    onPetTap: handlePetTap,
    onToggleExpand: () => {
      resetSleepTimer();
      if (notifReturnTimerRef.current !== null) {
        window.clearTimeout(notifReturnTimerRef.current);
        notifReturnTimerRef.current = null;
      }
      if (petMood === 'sleep') {
        setPetMood('hearts');
        window.setTimeout(() => setPetMood('awake'), 2600);
      }
      if (!expanded && mode === 'resting') {
        const firstPage = resolveEffectiveDockPages(settings)[0] ?? 'music';
        setMode(firstPage);
        setExpanded(true);
        return;
      }
      if (expanded) {
        setMode(
          resolveCollapsedMode(mode, {
            isPlaying,
            timerRunning,
            callAccepted,
          }),
        );
        setExpanded(false);
        return;
      }
      setExpanded(true);
    },
    onCollapse: () => {
      const baseMode = mode === 'notification' ? prevNonOsdModeRef.current : mode;
      setMode(
        resolveCollapsedMode(baseMode, {
          isPlaying,
          timerRunning,
          callAccepted,
        }),
      );
      setExpanded(false);
    },
    desktopMode: searchFlags.desktop,
    onSetMode: handleSetMode,
    onTogglePlay: () => {
      setIsPlaying((p) => !p);
      sendDesktopMediaAction('playpause');
    },
    onPrevTrack: () => {
      setTrackIndex((i) => (i - 1 + SEED_TRACKS.length) % SEED_TRACKS.length);
      setTrackProgress(0);
      if (!isPlaying && trackProgress === 0) setIsPlaying(true);
      sendDesktopMediaAction('prev');
    },
    onNextTrack: () => {
      setTrackIndex((i) => (i + 1) % SEED_TRACKS.length);
      setTrackProgress(0);
      if (!isPlaying && trackProgress === 0) setIsPlaying(true);
      sendDesktopMediaAction('next');
    },
    onSeekTrack: (sec: number) => setTrackProgress(sec),
    onChangeVolume: (vol: number) => {
      if (searchFlags.desktop || searchFlags.electron) {
        if (vol > volume) sendDesktopMediaAction('volup');
        else if (vol < volume) sendDesktopMediaAction('voldown');
      }
      setVolume(vol);
      setIsMuted(vol === 0);
    },
    onToggleMute: () => {
      setIsMuted((m) => !m);
      sendDesktopMediaAction('mute');
    },
    onSelectPomoPhase: (nextPhase: PomodoroPhaseState) => {
      setPomoPhase(nextPhase);
      const nextMeta = getPomodoroPhaseMeta(nextPhase, {
        focusMin: settings.pomodoroFocusMin,
        shortMin: settings.pomodoroShortBreakMin,
        longMin: settings.pomodoroLongBreakMin,
      });
      setTimerRunning(false);
      setTimerSeconds(nextMeta.targetMinutes * 60);
    },
    onCompletePomodoroPhase: () => triggerPomodoroDonePill(pomoPhase),
    onPomodoroDoneAction: handlePomodoroDoneAction,
    onDismissPomodoroDone: handleDismissPomodoroDone,
    onToggleTimer: () => setTimerRunning((r) => !r),
    onResetTimer: (sec?: number) => {
      setTimerRunning(false);
      setTimerSeconds(typeof sec === 'number' ? sec : settings.pomodoroFocusMin * 60);
    },
    onAddFiveMin: () => setTimerSeconds((s) => Math.min(5400, s + 300)),
    onDropFiles: handleDropFiles,
    onAddDropNote: handleAddDropNote,
    onRemoveDropItem: (id: string) =>
      setDropItems((prev) => prev.filter((item) => item.id !== id)),
    onClearDropItems: () => {
      setDropItems([]);
      setActiveQrItem(null);
    },
    onShareItemQr: (item: DropItem) => void createQrSessionForItem(item),
    onStartReceiveQr: () => void handleStartReceiveQr(),
    onClearQrView: () => {
      setActiveQrItem(null);
      setQrDirection('download');
      setQrTransferCode('');
    },
    onOpenPhonePreview: () => setPhonePreviewOpen(true),
    onNextNotification: () =>
      setNotificationIndex((i) =>
        notifications.length > 0 ? (i + 1) % notifications.length : 0,
      ),
    onDismissNotification: handleDismissNotification,
    onAddWater: (ml: number) => setWaterMl((w) => Math.min(4000, w + ml)),
    onResetWater: () => setWaterMl(0),
    onAddClipboard: (text: string) =>
      setClipboardEntries((prev) =>
        [
          {
            id: `clip-${Date.now()}`,
            text,
            source: 'NUSA',
            pinned: false,
            copiedAt: clockText,
          },
          ...prev,
        ].slice(0, settings.clipboardKeepMax),
      ),
    onTogglePinClipboard: (id: string) =>
      setClipboardEntries((prev) =>
        prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)),
      ),
    onDeleteClipboard: (id: string) =>
      setClipboardEntries((prev) => prev.filter((c) => c.id !== id)),
    onAddTodo: (title: string, dueAt?: number | null) =>
      setTodos((prev) => [
        { id: `todo-${Date.now()}`, title, done: false, dueAt: dueAt ?? null, remindedAt: null },
        ...prev,
      ]),
    onToggleTodo: (id: string) =>
      setTodos((prev) =>
        prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
      ),
    onDeleteTodo: (id: string) =>
      setTodos((prev) => prev.filter((item) => item.id !== id)),
    onSetAncMode: setAncMode,
    onToggleCharging: () => setIsCharging((c) => !c),
    onSetPowerProfile: setPowerProfile,
    onAcceptCall: () => {
      setCallAccepted(true);
      setCallSeconds(0);
    },
    onDeclineCall: () => {
      setCallAccepted(false);
      setCallSeconds(0);
      handleSetMode('resting', false);
    },
    onSearchChange: setSearchQuery,
    onLaunchApp: handleLaunchApp,
    onCopyToast: handleTriggerCopyToast,
    isPinned,
    onTogglePin: () => setIsPinned((p) => !p),
    onOpenSettings: (section?: SettingsSectionId) => {
      setSettingsInitialSection(section ?? 'general');
      setSettingsOpen(true);
    },
    onToggleLyrics: () =>
      handleUpdateSettings({ showLyrics: !settings.showLyrics }),
    onToggleWaterReminders: () =>
      handleUpdateSettings({ waterReminders: !settings.waterReminders }),
    calendarEvents,
    onAddCalendarEvent: handleAddCalendarEvent,
    onDeleteCalendarEvent: handleDeleteCalendarEvent,
    onOpenNotificationApp: handleOpenNotificationApp,
    onUpdateSettings: handleUpdateSettings,
    weatherData,
  };

  return (
    <div
      dir="ltr"
      data-testid="notch-only-stage"
      onMouseMove={(e) => {
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        handleDesktopPointerMove((e.clientX / w) * 2 - 1, (e.clientY / h) * 2 - 1);
      }}
      className={`relative min-h-screen w-full overflow-x-hidden ${
        searchFlags.electron || searchFlags.transparent
          ? 'bg-transparent overflow-hidden'
          : searchFlags.desktop
            ? 'bg-[#000000] overflow-hidden'
            : 'bg-[#04060A]'
      }`}
    >
      {/* LIVE NUSA DYNAMIC NOTCH AT THE TOP (SETTINGS INSIDE THE NOTCH).
          Not on the landing page: the preview inside the mockup frame is the only notch
          there, so nothing floats above the hero. */}
      {!showDownloadPage && <DynamicIsland {...sharedIslandProps} />}

      {/* CLEAN ENGLISH DOWNLOAD & FEATURES SECTION BELOW THE NOTCH */}
      {showDownloadPage && (
        <NusaDownloadLanding
          onDownloadWindows={() => setExportOpen(true)}
          onPreviewFeature={(targetMode) => {
            handleSetMode(targetMode, true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* OFFLINE INDICATOR (ONLY WHEN OFFLINE) */}
      {!isOnline && !searchFlags.transparent && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-[11px] font-medium text-amber-200 backdrop-blur-xl"
        >
          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          <span>{lang === 'ar' ? 'وضع عدم الاتصال' : 'Offline Mode'}</span>
        </div>
      )}

      <SettingsModal
        open={settingsOpen}
        initialSection={settingsInitialSection}
        lang={lang}
        config={config}
        settings={settings}
        waterMl={waterMl}
        weatherData={weatherData}
        prayerSchedule={livePrayerSchedule}
        onSetLanguage={setLang}
        onUpdateConfig={(patch) =>
          setConfig((prev) => sanitizeConfig({ ...prev, ...patch }))
        }
        onUpdateSettings={handleUpdateSettings}
        onSyncIcalEvents={(syncedEvents) =>
          setCalendarEvents((prev) => [
            ...prev.filter((ev) => !ev.id.startsWith('ical-')),
            ...syncedEvents,
          ])
        }
        onResetWater={() => setWaterMl(0)}
        onTestPrayerAlert={handleTestPrayerAlert}
        onTestWaterReminder={handleTestWaterReminder}
        onTestTodoReminder={handleTestTodoReminder}
        onTestNotification={handleTestNotchNotification}
        onOpenExport={() => setExportOpen(true)}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Phone QR Transfer Preview Modal (only opens when triggered from Shelf QR) */}
      {phonePreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Phone QR Transfer Preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <MobileTransferView
            code={qrTransferCode || 'DEMO12'}
            direction={qrDirection}
            lang={lang}
            localFallbackFile={
              activeQrItem
                ? {
                    name: activeQrItem.name,
                    sizeLabel: activeQrItem.sizeLabel,
                    content: activeQrItem.content,
                    dataUrl: activeQrItem.dataUrl,
                  }
                : undefined
            }
            onClose={() => setPhonePreviewOpen(false)}
            onSimulateUploadSuccess={(uploaded) => {
              const nextItem: DropItem = {
                id: `phone-sim-${Date.now()}`,
                name: uploaded.name,
                sizeLabel: uploaded.sizeLabel,
                kind: 'file',
                content: uploaded.content,
                dataUrl: uploaded.dataUrl,
                addedAt: clockText,
              };
              setDropItems((prev) => [nextItem, ...prev]);
              setActiveQrItem(null);
              setQrDirection('download');
              setQrTransferCode('');
              setPhonePreviewOpen(false);
            }}
          />
        </div>
      )}

      <WindowsExportModal
        open={exportOpen}
        config={config}
        settings={settings}
        lang={lang}
        t={t}
        onUpdateSettings={handleUpdateSettings}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );


}
