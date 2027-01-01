import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PerformancePanel } from './PerformancePanel';
import { DownloadsPanel } from './DownloadsPanel';
import type { DownloadItem } from '../utils/downloadWatcher';
import type { PerformanceSnapshot } from '../utils/systemPerformance';
import QRCode from 'qrcode';
import {
  Activity,
  ArrowLeftRight,
  BatteryCharging,
  Bell,
  BellOff,
  Bluetooth,
  Cable,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Cloud,
  CloudRain,
  CloudSun,
  Code2,
  Copy,
  Download,
  Droplets,
  FileText,
  FolderOpen,
  Globe,
  HardDrive,
  Headphones,
  Home,
  Inbox,
  Languages,
  LayoutGrid,
  ListChecks,
  Mail,
  MessageCircle,
  Mic,
  MicOff,
  Monitor,
  Moon,
  Music2,
  Pause,
  Pencil,
  Phone,
  PhoneOff,
  Pin,
  Plane,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Send,
  Settings,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Timer,
  Trash2,
  Type,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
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
  MediaTrack,
  NotificationItem,
  OsdState,
  PetMood,
  PowerProfile,
  PrayerTimeItem,
  SettingsSectionId,
  TodoItem,
  WeatherSummary,
} from '../types/island';
import { Translations } from '../i18n/translations';
import {
  applyPrayerFineTune,
  buildCalendarMonthGrid,
  buildMusicAmbientBackground,
  computeAstronomicalPrayerSchedule,
  computeHydrationProgress,
  computeIslandDimensions,
  computePrayerProgressFraction,
  computeSolarArcPoint,
  computeSolarSunProgress,
  computeStatusRingPercent,
  SOLAR_ARC_SLOTS,
  computeTodoStats,
  convertCurrencyAmount,
  DEFAULT_EXCHANGE_RATES_USD,
  evaluateQuickMath,
  formatCountdownHms,
  formatCurrencyResult,
  formatDuration,
  formatExchangeRateNote,
  formatLiters,
  formatMusicHeaderDate,
  formatPrayerRemainingShort,
  formatTime24To12,
  getActiveLyricIndex,
  getNextPrayer,
  getNotchScaleFactor,
  getPomodoroPhaseMeta,
  getShelfItemTypeLabel,
  NotificationCategory,
  parseCurrencyQuery,
  PomodoroPhaseState,
  resolveBatteryToastVisuals,
  resolveEffectiveDockPages,
  resolveNotificationCategory,
  resolveWeatherAppearance,
  shouldAutoHideIsland,
  shouldShowExternalLyricsPill,
  shouldShowPetInCompact,
  splitClock12Parts,
  toLocalDateIso,
} from '../utils/islandLogic';
import { audioEngine } from '../utils/audioEngine';
import {
  getCitySolarOffset,
  getLocalizedCityName,
} from '../data/prayerLocations';
import { CALLER_AVATAR_URL } from '../data/seedData';
import { IslandPetEyes } from './IslandPetEyes';
import { MusicVolumeControl } from './MusicVolumeControl';

interface DynamicIslandProps {
  mode: IslandMode;
  performance?: PerformanceSnapshot | null;
  downloads?: DownloadItem[] | null;
  nowPlaying?: { available: boolean; title: string | null; artist: string | null; album: string | null; positionSec: number | null; durationSec: number | null; playing: boolean } | null;
  lyrics?: { loaded: boolean; found: boolean; lines: Array<{ time: number; text: string }> } | null;
  wifi?: { available: boolean; ssid: string | null; signalPct: number | null; connected: boolean } | null;
  expanded: boolean;
  config: IslandConfig;
  lang: Language;
  t: Translations;
  now: Date;
  prayerSchedule?: PrayerTimeItem[];
  activeAdhanPrayer?: PrayerTimeItem | null;
  onDismissAdhan?: () => void;
  clockText: string;
  petMood: PetMood;
  petLook: { x: number; y: number };
  isPlaying: boolean;
  track: MediaTrack;
  trackProgress: number;
  volume: number;
  isMuted: boolean;
  pomoPhase?: PomodoroPhaseState;
  timerSeconds: number;
  timerRunning: boolean;
  dropItems: DropItem[];
  activeQrItem: DropItem | null;
  qrDirection: 'download' | 'upload';
  qrTransferCode: string;
  notifications: NotificationItem[];
  notificationIndex: number;
  waterMl: number;
  clipboardEntries: ClipboardEntry[];
  todos: TodoItem[];
  ancMode: AncMode;
  headphoneBattery: number;
  isCharging: boolean;
  batteryLevel: number;
  powerProfile: PowerProfile;
  callAccepted: boolean;
  callSeconds: number;
  osd: OsdState;
  searchQuery: string;
  filteredApps: DesktopAppItem[];
  onPetTap: (e: React.MouseEvent) => void;
  onToggleExpand: () => void;
  onCollapse?: () => void;
  onSetMode: (mode: IslandMode, expand?: boolean) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeekTrack: (seconds: number) => void;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onSelectPomoPhase?: (phase: PomodoroPhaseState) => void;
  onCompletePomodoroPhase?: () => void;
  onPomodoroDoneAction?: () => void;
  onDismissPomodoroDone?: () => void;
  onToggleTimer: () => void;
  onResetTimer: (seconds?: number) => void;
  onAddFiveMin: () => void;
  onDropFiles: (
    files: FileList | null,
    desktopFile?: { name: string; sizeLabel: string; content: string; kind?: 'file' | 'folder' | 'note' },
  ) => void;
  onAddDropNote: (text: string) => void;
  onRemoveDropItem: (id: string) => void;
  onClearDropItems: () => void;
  onShareItemQr: (item: DropItem) => void;
  onStartReceiveQr: () => void;
  onClearQrView: () => void;
  onOpenPhonePreview: () => void;
  onNextNotification: () => void;
  onDismissNotification: () => void;
  onAddWater: (ml: number) => void;
  onResetWater: () => void;
  onAddClipboard: (text: string) => void;
  onTogglePinClipboard: (id: string) => void;
  onDeleteClipboard: (id: string) => void;
  onAddTodo: (title: string, dueAt?: number | null) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onSetAncMode: (mode: AncMode) => void;
  onToggleCharging: () => void;
  onSetPowerProfile: (profile: PowerProfile) => void;
  onAcceptCall: () => void;
  onDeclineCall: () => void;
  onSearchChange: (q: string) => void;
  onLaunchApp: (app: DesktopAppItem) => void;
  inOpenApp?: boolean;
  desktopMode?: boolean;
  isPinned?: boolean;
  onTogglePin?: () => void;
  settings: IslandSettings;
  onOpenSettings: (section?: SettingsSectionId) => void;
  onToggleLyrics: () => void;
  onToggleWaterReminders: () => void;
  onCopyToast?: (text: string) => void;
  calendarEvents?: LocalCalendarEvent[];
  onAddCalendarEvent?: (ev: Omit<LocalCalendarEvent, 'id'>) => void;
  onDeleteCalendarEvent?: (id: string) => void;
  onOpenNotificationApp?: (notif: NotificationItem) => void;
  onUpdateSettings?: (patch: Partial<IslandSettings>) => void;
  weatherData?: WeatherSummary;
  nightLight?: boolean;
  dndMode?: boolean;
  onToggleNightLight?: () => void;
  onToggleDnd?: () => void;
}

function renderNotifBadge(
  category: NotificationCategory,
  size: 'compact' | 'expanded' = 'compact',
): React.ReactNode {
  const iconCls = size === 'compact' ? 'h-4 w-4' : 'h-3 w-3';
  const boxCls =
    size === 'compact'
      ? 'flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] text-white shadow-sm'
      : 'flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white shadow-sm';

  switch (category) {
    case 'prayer':
      return (
        <span
          data-notif-icon="prayer"
          className={`${boxCls} bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-amber-500/30`}
        >
          <Moon className={iconCls} />
        </span>
      );
    case 'water':
      return (
        <span
          data-notif-icon="water"
          className={`${boxCls} bg-gradient-to-br from-sky-400 to-cyan-600 shadow-sky-500/30`}
        >
          <Droplets className={iconCls} />
        </span>
      );
    case 'timer':
      return (
        <span
          data-notif-icon="timer"
          className={`${boxCls} bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-violet-500/30`}
        >
          <Timer className={iconCls} />
        </span>
      );
    case 'calendar':
      return (
        <span
          data-notif-icon="calendar"
          className={`${boxCls} bg-gradient-to-br from-teal-400 to-emerald-600 shadow-teal-500/30`}
        >
          <Calendar className={iconCls} />
        </span>
      );
    case 'todo':
      return (
        <span
          data-notif-icon="todo"
          className={`${boxCls} bg-gradient-to-br from-emerald-400 to-green-600 shadow-emerald-500/30`}
        >
          <CheckSquare className={iconCls} />
        </span>
      );
    case 'message':
      return (
        <span
          data-notif-icon="message"
          className={`${boxCls} bg-gradient-to-br from-emerald-400 to-green-600 shadow-emerald-500/30`}
        >
          <MessageCircle className={iconCls} />
        </span>
      );
    case 'mail':
      return (
        <span
          data-notif-icon="mail"
          className={`${boxCls} bg-gradient-to-br from-sky-500 to-blue-600 shadow-blue-500/30`}
        >
          <Mail className={iconCls} />
        </span>
      );
    case 'code':
      return (
        <span
          data-notif-icon="code"
          className={`${boxCls} bg-gradient-to-br from-indigo-500 to-violet-600 shadow-indigo-500/30`}
        >
          <Code2 className={iconCls} />
        </span>
      );
    case 'call':
      return (
        <span
          data-notif-icon="call"
          className={`${boxCls} bg-gradient-to-br from-green-400 to-emerald-600 shadow-green-500/30`}
        >
          <Phone className={iconCls} />
        </span>
      );
    case 'power':
      return (
        <span
          data-notif-icon="power"
          className={`${boxCls} bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/30`}
        >
          <Zap className={iconCls} />
        </span>
      );
    case 'clipboard':
      return (
        <span
          data-notif-icon="clipboard"
          className={`${boxCls} bg-gradient-to-br from-purple-500 to-indigo-600 shadow-purple-500/30`}
        >
          <ClipboardCheck className={iconCls} />
        </span>
      );
    case 'update':
      return (
        <span
          data-notif-icon="update"
          className={`${boxCls} bg-gradient-to-br from-cyan-400 to-sky-600 shadow-cyan-500/30`}
        >
          <Sparkles className={iconCls} />
        </span>
      );
    case 'system':
    default:
      return (
        <span
          data-notif-icon="system"
          className={`${boxCls} bg-gradient-to-br from-indigo-500 to-slate-700 shadow-indigo-500/25`}
        >
          <Bell className={iconCls} />
        </span>
      );
  }
}

function getMaterialSurfaceStyle(config: IslandConfig): React.CSSProperties {
  if (config.material === 'acrylic') {
    return {
      background: 'rgba(15, 23, 42, 0.76)',
      backdropFilter: 'blur(32px) saturate(180%)',
      color: '#F8FAFC',
      borderColor: 'rgba(255, 255, 255, 0.16)',
      boxShadow: '0 20px 44px -12px rgba(0, 0, 0, 0.65)',
    };
  }
  return {
    background: 'rgba(7, 9, 14, 0.97)',
    backdropFilter: 'blur(20px)',
    color: '#F8FAFC',
    borderColor: 'rgba(255, 255, 255, 0.10)',
    boxShadow: '0 22px 48px -10px rgba(0, 0, 0, 0.85)',
  };
}

export const DynamicIsland: React.FC<DynamicIslandProps> = (props) => {
  const {
    mode,
    expanded,
    config,
    lang,
    t,
    now,
    clockText,
    petMood,
    petLook,
    isPlaying,
    track,
    trackProgress,
    volume,
    isMuted,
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
    settings,
    weatherData,
  } = props;
  const nightLight = Boolean(props.nightLight);
  const dndActive = Boolean(props.dndMode);

  const [isDragOver, setIsDragOver] = useState(false);
  const [isHoverPeeking, setIsHoverPeeking] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [todoInput, setTodoInput] = useState('');
  const [todoTime, setTodoTime] = useState('');
  const [clipInput, setClipInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [localPomoPhase, setLocalPomoPhase] = useState<PomodoroPhaseState>({
    kind: 'focus',
    session: 1,
  });
  const pomoPhase = props.pomoPhase ?? localPomoPhase;
  const setPomoPhase = (next: PomodoroPhaseState) => {
    setLocalPomoPhase(next);
    props.onSelectPomoPhase?.(next);
  };
  const [addingTodo, setAddingTodo] = useState(false);
  const [editingTodo, setEditingTodo] = useState(false);
  const [todoCalendarView, setTodoCalendarView] = useState(false);
  const [todoCalendarClosing, setTodoCalendarClosing] = useState(false);
  const [calendarMonthDate, setCalendarMonthDate] = useState<Date>(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() => toLocalDateIso(now));
  const [addingCalendarEvent, setAddingCalendarEvent] = useState(false);
  const [eventTitleInput, setEventTitleInput] = useState('');
  const [eventTimeInput, setEventTimeInput] = useState('15:00');
  const [eventColorInput, setEventColorInput] = useState<'sky' | 'amber' | 'emerald'>('emerald');
  const [askInput, setAskInput] = useState('');
  const [askAnswer, setAskAnswer] = useState('');
  const [askStreaming, setAskStreaming] = useState(false);
  const [askSlowWarning, setAskSlowWarning] = useState(false);
  const [translateMode, setTranslateMode] = useState(false);
  const [translateSourceLang, setTranslateSourceLang] = useState('Indonesian');
  const [translateTargetLang, setTranslateTargetLang] = useState('English');
  const [translatedText, setTranslatedText] = useState('');
  const [ratesUsd, setRatesUsd] = useState<Record<string, number>>(DEFAULT_EXCHANGE_RATES_USD);
  const [trackCoverRgb, setTrackCoverRgb] = useState<Record<string, string>>({});
  const [adhanMuted, setAdhanMuted] = useState(false);
  const [shelfSelectMode, setShelfSelectMode] = useState(false);
  const [selectedShelfIds, setSelectedShelfIds] = useState<string[]>([]);

  useEffect(() => {
    if (mode === 'adhan') {
      setAdhanMuted(audioEngine.isAdhanMuted());
    } else {
      setAdhanMuted(false);
    }
    if (mode !== 'shelf') {
      setShelfSelectMode(false);
      setSelectedShelfIds([]);
    }
  }, [mode, props.activeAdhanPrayer]);

  useEffect(() => {
    if (dropItems.length === 0) {
      setShelfSelectMode(false);
      setSelectedShelfIds([]);
    } else {
      setSelectedShelfIds((prev) => prev.filter((id) => dropItems.some((d) => d.id === id)));
    }
  }, [dropItems]);

  const handleToggleAdhanMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !adhanMuted;
    audioEngine.setAdhanMuted(nextMuted);
    setAdhanMuted(nextMuted);
  };
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lyricsListContainerRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const hoverZoneRef = useRef<HTMLDivElement | null>(null);
  const pendingNavDirRef = useRef<'next' | 'prev' | null>(null);
  const wheelNavCooldownRef = useRef<number>(0);
  const askAbortRef = useRef<AbortController | null>(null);

  const [motionState, setMotionState] = useState<{
    prevMode: IslandMode;
    prevExpanded: boolean;
    prevShowLyrics: boolean;
    dir: 'next' | 'prev' | 'morph';
    phase: 'idle' | 'expanding' | 'collapsing' | 'switching';
  }>({
    prevMode: mode,
    prevExpanded: expanded,
    prevShowLyrics: settings.showLyrics,
    dir: 'morph',
    phase: 'idle',
  });

  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current !== null) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!expanded || mode === 'call') return;
    const handlePointerDown = (e: MouseEvent) => {
      if (hoverZoneRef.current && !hoverZoneRef.current.contains(e.target as Node)) {
        props.onCollapse?.();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        props.onCollapse?.();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expanded, mode]);

  const showExternalLyricsPill = shouldShowExternalLyricsPill(
    mode,
    expanded,
    isPlaying,
    settings.showLyrics,
  );
  const showPetInCompact = shouldShowPetInCompact(settings.mascotEnabled, petMood);
  const isAutoHidden = shouldAutoHideIsland({
    mode,
    expanded,
    openTrigger: settings.openTrigger,
    showExternalLyrics: showExternalLyricsPill,
    showPetInCompact,
    timerRunning,
    inOpenApp: props.inOpenApp,
    hideInFullscreen: settings.hideInFullscreen,
    pinned: props.isPinned,
    peeking: isHoverPeeking,
  });
  const showPetGlow =
    !expanded &&
    mode === 'resting' &&
    settings.mascotEnabled &&
    (petMood === 'happy' ||
      petMood === 'waking' ||
      petMood === 'hearts' ||
      petMood === 'wink' ||
      petMood === 'looking');
  const dims = computeIslandDimensions(mode, expanded, config, {
    inOpenApp: props.inOpenApp,
    externalLyrics: showExternalLyricsPill,
    showLyrics: settings.showLyrics,
    showPetInCompact,
    osdKind: osd.kind,
  });
  const notchScale = getNotchScaleFactor(settings.notchSize);
  const statusRingPct = computeStatusRingPercent(settings.statusRing, {
    batteryLevel,
    waterMl,
    waterGoalMl: settings.waterDailyGoalMl,
    todos,
  });
  const citySolarOffset = getCitySolarOffset(
    settings.prayerCountry,
    settings.prayerCity,
  );
  const effectiveBasePrayerSchedule =
    props.prayerSchedule && props.prayerSchedule.length === 5
      ? props.prayerSchedule
      : computeAstronomicalPrayerSchedule(
          now,
          settings.prayerCountry,
          citySolarOffset,
          settings.prayerMethod,
          settings.prayerCity,
        );
  const adjustedPrayerSchedule = applyPrayerFineTune(
    effectiveBasePrayerSchedule,
    settings.prayerShifts,
    0,
  );
  const isLight = false;
  const mutedTextClass = isLight ? 'text-slate-600' : 'text-slate-400';
  const subtleSurfaceClass = isLight
    ? 'bg-slate-900/6 hover:bg-slate-900/12 text-slate-900'
    : 'bg-white/8 hover:bg-white/14 text-slate-100';
  const cardSurfaceClass = isLight
    ? 'bg-slate-900/5 border border-slate-900/10'
    : 'bg-white/[0.05] border border-white/10';

  // Lyrics and position come from the real player when Windows reports one; the seeded
  // track only drives the demo preview.
  const liveLyrics = props.lyrics?.lines ?? [];
  const lyricSource = liveLyrics.length > 0 ? liveLyrics : track.lyrics;
  const livePosition = props.nowPlaying?.available
    ? (props.nowPlaying.positionSec ?? trackProgress)
    : trackProgress;
  const activeLyricIdx = getActiveLyricIndex(
    lyricSource,
    livePosition + (settings.lyricsLeadSec ?? 0),
  );
  const currentLyric = lyricSource[activeLyricIdx]?.text ?? '';
  const currentLyricStart = lyricSource[activeLyricIdx]?.time ?? 0;
  const nextLyricStart = lyricSource[activeLyricIdx + 1]?.time ?? track.duration;
  const lyricLineSpan = Math.max(1, nextLyricStart - currentLyricStart);
  const lyricLinePct = Math.min(
    100,
    Math.max(0, Math.round(((trackProgress - currentLyricStart) / lyricLineSpan) * 100)),
  );
  const activeTrackRgb = trackCoverRgb[track.id] || track.ambientColor;

  const nextPrayerInfo = getNextPrayer(now, adjustedPrayerSchedule);
  const hydration = computeHydrationProgress(waterMl, settings.waterDailyGoalMl);
  const todoStats = computeTodoStats(todos);
  const remainingTodos = todoStats.total - todoStats.completed;
  const activeNotif = notifications[notificationIndex % Math.max(1, notifications.length)];

  const headerDateStr = now
    .toLocaleDateString('en-US', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    })
    .toUpperCase();

  const headerClock12 = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const clockParts = splitClock12Parts(clockText);
  const musicHeaderDate = formatMusicHeaderDate(now);
  const musicClockParts = splitClock12Parts(headerClock12);

  // Generate real scannable QR code whenever Shelf QR view is active
  useEffect(() => {
    if (mode !== 'shelf' || (!activeQrItem && qrDirection !== 'upload') || !qrTransferCode) {
      setQrDataUrl('');
      return;
    }
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://localhost:3000';
    const targetUrl = `${origin}/?transfer=${encodeURIComponent(qrTransferCode)}&dir=${qrDirection}`;
    let active = true;
    QRCode.toDataURL(targetUrl, {
      width: 156,
      margin: 1,
      color: {
        dark: '#0F172A',
        light: '#F8FAFC',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [mode, activeQrItem, qrDirection, qrTransferCode]);

  // Extract vibrant dominant color from album artwork for each song
  useEffect(() => {
    if (!track.coverUrl || trackCoverRgb[track.id]) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC - minC;
          const lum = (r + g + b) / 3;
          if (lum < 22 || lum > 240) continue;
          const weight = 1 + sat / 40;
          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          weightSum += weight;
        }
        if (weightSum > 0) {
          let avgR = Math.round(rSum / weightSum);
          let avgG = Math.round(gSum / weightSum);
          let avgB = Math.round(bSum / weightSum);
          const peak = Math.max(avgR, avgG, avgB);
          if (peak > 0 && peak < 145) {
            const boost = 145 / peak;
            avgR = Math.min(225, Math.round(avgR * boost));
            avgG = Math.min(225, Math.round(avgG * boost));
            avgB = Math.min(225, Math.round(avgB * boost));
          }
          setTrackCoverRgb((prev) => ({
            ...prev,
            [track.id]: `${avgR}, ${avgG}, ${avgB}`,
          }));
        }
      } catch {
        // Fallback to track.ambientColor when canvas pixel read is blocked
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setTrackCoverRgb((prev) => ({ ...prev, [track.id]: track.ambientColor }));
      }
    };
    img.src = track.coverUrl;
    return () => {
      cancelled = true;
    };
  }, [track.id, track.coverUrl, track.ambientColor, trackCoverRgb]);

  // Fetch cached currency exchange rates (12h server TTL) when Ask mode opens
  useEffect(() => {
    if (mode !== 'ask') return;
    let active = true;
    fetch('/api/exchange-rates')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.rates && typeof data.rates === 'object') {
          setRatesUsd(data.rates as Record<string, number>);
        }
      })
      .catch(() => {
        // Keep DEFAULT_EXCHANGE_RATES_USD offline
      });
    return () => {
      active = false;
    };
  }, [mode]);

  // Live side-by-side Translate effect when Tab translation mode is open
  useEffect(() => {
    if (mode !== 'ask' || !translateMode) return;
    const trimmed = askInput.trim();
    if (!trimmed) {
      setTranslatedText('');
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          targetLang: translateTargetLang,
          sourceLang: 'Auto',
        }),
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.translation === 'string') {
            if (data.detectedLang) {
              setTranslateSourceLang(String(data.detectedLang));
            }
            setTranslatedText(data.translation);
          }
        })
        .catch(() => {
          // Aborted or offline
        });
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [mode, translateMode, askInput, translateTargetLang]);

  const handleSubmitAskPrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = askInput.trim();
    if (!q || translateMode) return;
    if (evaluateQuickMath(q) || parseCurrencyQuery(q)) return;

    askAbortRef.current?.abort();
    const controller = new AbortController();
    askAbortRef.current = controller;
    setAskAnswer('');
    setAskSlowWarning(false);
    setAskStreaming(true);

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setAskStreaming(false);
      setAskAnswer(
        lang === 'ar'
          ? 'أنت غير متصل بالإنترنت — الحاسبة (=) والعملات وOCR يعملون دون اتصال.'
          : 'You are offline — Quick math (=), Currency, and Smart OCR still work offline.',
      );
      return;
    }

    const requestTimeout = window.setTimeout(() => controller.abort(), 18000);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q, lang }),
        signal: controller.signal,
      });
      if (!response.ok) {
        setAskAnswer(
          lang === 'ar'
            ? `تعذر الوصول لخدمة Gemini (${response.status}) — حاول مجدداً بعد قليل.`
            : `Gemini returned status ${response.status} — please try again shortly.`,
        );
        setAskStreaming(false);
        return;
      }
      if (!response.body) {
        setAskStreaming(false);
        return;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine.startsWith('data:')) continue;
          try {
            const payload = JSON.parse(trimmedLine.slice(5).trim()) as {
              chunk?: string;
              status?: string;
              done?: boolean;
            };
            if (payload.status === 'slow') {
              setAskSlowWarning(true);
            }
            if (payload.chunk) {
              setAskSlowWarning(false);
              setAskAnswer((prev) => prev + payload.chunk);
            }
            if (payload.done) {
              setAskSlowWarning(false);
              setAskStreaming(false);
            }
          } catch {
            // Skip malformed SSE line
          }
        }
      }
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      setAskAnswer(
        isAbort
          ? lang === 'ar'
            ? 'الرد من Gemini بطيء جداً أو انقطع الاتصال — حاول مجدداً.'
            : 'Gemini response timed out or was slow — please try again.'
          : lang === 'ar'
            ? 'تعذر الاتصال بالخادم — الحاسبة (=) وOCR يعملان بدون إنترنت.'
            : 'Could not reach server — Quick math (=) and Smart OCR still work offline.',
      );
    } finally {
      window.clearTimeout(requestTimeout);
      setAskSlowWarning(false);
      setAskStreaming(false);
    }
  };

  // Smoothly auto-scroll full Lyrics list view as active line advances
  useEffect(() => {
    if (mode !== 'lyrics' || !expanded || !lyricsListContainerRef.current) return;
    const activeBtn = lyricsListContainerRef.current.querySelector<HTMLElement>(
      `[data-lyric-idx="${activeLyricIdx}"]`,
    );
    activeBtn?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [mode, expanded, activeLyricIdx]);

  useEffect(() => {
    const clearDrag = () => setIsDragOver(false);
    window.addEventListener('dragend', clearDrag);
    window.addEventListener('drop', clearDrag);
    return () => {
      window.removeEventListener('dragend', clearDrag);
      window.removeEventListener('drop', clearDrag);
    };
  }, []);

  const isFileDrag = (e: React.DragEvent) => {
    const types = Array.from(e.dataTransfer?.types ?? []);
    return (
      types.length === 0 ||
      types.includes('Files') ||
      types.includes('application/x-winisland-file') ||
      types.includes('text/uri-list')
    );
  };

  const handleDragEnter = (e: React.DragEvent) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsDragOver(true);
    if (mode !== 'shelf' || !expanded) {
      props.onSetMode('shelf', true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    if (!isDragOver) setIsDragOver(true);
    if (mode !== 'shelf' || !expanded) {
      props.onSetMode('shelf', true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    const nextTarget = e.relatedTarget as Node | null;
    if (nextTarget && e.currentTarget.contains(nextTarget)) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const desktopPayload = e.dataTransfer.getData('application/x-winisland-file');
    if (desktopPayload) {
      try {
        const parsed = JSON.parse(desktopPayload) as {
          name: string;
          sizeLabel: string;
          content: string;
          kind?: 'file' | 'folder' | 'note';
        };
        props.onDropFiles(null, parsed);
        return;
      } catch {
        // Fallback to native file list
      }
    }
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      let handledFolder = false;
      Array.from(e.dataTransfer.items).forEach((item) => {
        const webkitEntry = (
          item as DataTransferItem & { webkitGetAsEntry?: () => { isDirectory?: boolean; name?: string } | null }
        ).webkitGetAsEntry?.();
        if (webkitEntry?.isDirectory && webkitEntry.name) {
          handledFolder = true;
          props.onDropFiles(null, {
            name: webkitEntry.name,
            sizeLabel: 'Folder',
            content: webkitEntry.name,
            kind: 'folder',
          });
        }
      });
      if (handledFolder) return;
    }
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      props.onDropFiles(e.dataTransfer.files);
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard errors in headless environments
    }
    props.onCopyToast?.(text);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const borderRadiusStyle =
    config.placement === 'notch'
      ? `0 0 ${dims.radius}px ${dims.radius}px`
      : `${dims.radius}px`;

  const resolvedWidth = dims.width;
  const resolvedMinHeight = dims.height;

  const dockItems: Array<{
    id: IslandMode;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'resting', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
    { id: 'music', label: 'Music', icon: <Music2 className="h-3.5 w-3.5" /> },
    { id: 'lyrics', label: 'Lyrics', icon: <Type className="h-3.5 w-3.5" /> },
    { id: 'timer', label: 'Focus', icon: <Timer className="h-3.5 w-3.5" /> },
    { id: 'notification', label: 'Notify', icon: <Bell className="h-3.5 w-3.5" /> },
    { id: 'prayer', label: 'Prayer', icon: <Moon className="h-3.5 w-3.5" /> },
    { id: 'water', label: 'Water', icon: <Droplets className="h-3.5 w-3.5" /> },
    { id: 'shelf', label: 'Shelf', icon: <Inbox className="h-3.5 w-3.5" /> },
    { id: 'clipboard', label: 'Clip', icon: <ClipboardList className="h-3.5 w-3.5" /> },
    { id: 'todo', label: 'To-do', icon: <ListChecks className="h-3.5 w-3.5" /> },
    { id: 'widgets', label: 'Widgets', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
    { id: 'headphones', label: 'Audio', icon: <Headphones className="h-3.5 w-3.5" /> },
    { id: 'charging', label: 'Power', icon: <BatteryCharging className="h-3.5 w-3.5" /> },
    { id: 'ask', label: 'Ask', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'performance', label: 'Perf', icon: <Activity className="h-3.5 w-3.5" /> },
    { id: 'downloads', label: 'Files', icon: <Download className="h-3.5 w-3.5" /> },
  ];

  const resolvedDockIds = (() => {
    const pages = resolveEffectiveDockPages(settings);
    const extra: IslandMode[] = [];
    if (props.downloads && props.downloads.length > 0 && !pages.includes('downloads')) extra.push('downloads');
    if (props.performance && !pages.includes('performance')) extra.push('performance');
    return extra.length > 0 ? ([...extra, ...pages] as IslandMode[]) : pages;
  })();
  const visibleDockItems = resolvedDockIds
    .map((id) => dockItems.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const effectiveDockItems =
    visibleDockItems.length > 0 ? visibleDockItems : dockItems.slice(0, 5);

  const showDock =
    expanded &&
    mode !== 'osd' &&
    mode !== 'call' &&
    mode !== 'search';

  const hasActiveMedia = isPlaying || trackProgress > 0;
  const isMusicSplitLyrics = mode === 'music' && hasActiveMedia && settings.showLyrics;

  const hasMusicBackdrop =
    isMusicSplitLyrics ||
    (hasActiveMedia && expanded && mode === 'lyrics') ||
    (hasActiveMedia && showExternalLyricsPill);

  useLayoutEffect(() => {
    setMotionState((prev) => {
      if (
        prev.prevMode === mode &&
        prev.prevExpanded === expanded &&
        prev.prevShowLyrics === settings.showLyrics
      ) {
        return prev;
      }
      let nextPhase: 'expanding' | 'collapsing' | 'switching' = 'switching';
      let nextDir: 'next' | 'prev' | 'morph' = 'morph';

      if (!prev.prevExpanded && expanded) {
        nextPhase = 'expanding';
        nextDir = 'morph';
      } else if (prev.prevExpanded && !expanded) {
        nextPhase = 'collapsing';
        nextDir = 'morph';
      } else if (prev.prevMode !== mode && expanded) {
        nextPhase = 'switching';
        if (pendingNavDirRef.current) {
          nextDir = pendingNavDirRef.current;
        } else {
          const oldIdx = effectiveDockItems.findIndex((d) => d.id === prev.prevMode);
          const newIdx = effectiveDockItems.findIndex((d) => d.id === mode);
          if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
            nextDir = newIdx > oldIdx ? 'next' : 'prev';
          } else {
            nextDir = 'morph';
          }
        }
      } else {
        nextPhase = 'switching';
        nextDir = 'morph';
      }
      pendingNavDirRef.current = null;

      return {
        prevMode: mode,
        prevExpanded: expanded,
        prevShowLyrics: settings.showLyrics,
        dir: nextDir,
        phase: nextPhase,
      };
    });
  }, [mode, expanded, settings.showLyrics, effectiveDockItems]);

  const handleIslandWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (!showDock || isMusicSplitLyrics) return;
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 24) return;
    const nowMs = Date.now();
    if (nowMs - wheelNavCooldownRef.current < 260) return;
    wheelNavCooldownRef.current = nowMs;
    const idx = effectiveDockItems.findIndex((d) => d.id === mode);
    const safeIdx = idx === -1 ? 0 : idx;
    if (e.deltaX > 0) {
      pendingNavDirRef.current = 'next';
      const next = effectiveDockItems[(safeIdx + 1) % effectiveDockItems.length];
      props.onSetMode(next.id, true);
    } else {
      pendingNavDirRef.current = 'prev';
      const prev =
        effectiveDockItems[(safeIdx - 1 + effectiveDockItems.length) % effectiveDockItems.length];
      props.onSetMode(prev.id, true);
    }
  };

  const activeDockIdx = effectiveDockItems.findIndex((d) => d.id === mode);
  const viewAnimClass =
    motionState.phase === 'expanding'
      ? 'island-expand-staged'
      : motionState.dir === 'next'
        ? 'island-slide-next'
        : motionState.dir === 'prev'
          ? 'island-slide-prev'
          : 'island-view-morph';

  const handleTopHoverEnter = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsHoverPeeking(true);
    if (
      settings.openTrigger === 'hover' &&
      !expanded &&
      mode !== 'closed' &&
      mode !== 'osd'
    ) {
      props.onToggleExpand();
    }
  };

  const handleTopHoverLeave = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
    }
    hoverCloseTimerRef.current = window.setTimeout(() => {
      hoverCloseTimerRef.current = null;
      setIsHoverPeeking(false);
      if (
        settings.openTrigger === 'hover' &&
        expanded &&
        mode !== 'call' &&
        mode !== 'search' &&
        mode !== 'ask'
      ) {
        if (props.onCollapse) {
          props.onCollapse();
        } else {
          props.onToggleExpand();
        }
      }
    }, 280);
  };

  // Keep the compact Notch exterior minimal: never display the Pin badge outside the collapsed pill
  const showCompactPinBtn = false;

  const baseTargetWidthPx =
    settings.minimalNotch &&
    !expanded &&
    mode === 'resting' &&
    !showExternalLyricsPill &&
    !showPetInCompact
      ? Math.min(resolvedWidth, 144)
      : resolvedWidth;

  const targetWidthPx = showCompactPinBtn
    ? Math.max(baseTargetWidthPx, 176)
    : baseTargetWidthPx;

  return (
    <div
      dir="ltr"
      className={`pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center ${
        props.desktopMode ? 'px-0' : 'px-3'
      }`}
    >
      {/* Top-center hover zone: stays anchored at y=0 and never shrinks on expand so hover never flickers */}
      <div
        ref={hoverZoneRef}
        data-testid="island-top-hover-zone"
        onMouseEnter={handleTopHoverEnter}
        onMouseLeave={handleTopHoverLeave}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`pointer-events-auto relative flex items-start justify-center ${
          props.desktopMode
            ? 'w-full min-h-0'
            : 'min-h-[48px] min-w-[300px] max-w-full'
        }`}
      >
      <div
        className="flex items-start justify-center transition-[padding-top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          paddingTop: `${isAutoHidden || props.desktopMode ? 0 : dims.topOffset}px`,
          transform: notchScale !== 1 && !isAutoHidden ? `scale(${notchScale})` : undefined,
          transformOrigin: 'top center',
        }}
      >
        {config.placement === 'notch' && mode !== 'closed' && !isAutoHidden && !props.desktopMode && (
          <svg
            aria-hidden="true"
            width="10"
            height="10"
            viewBox="0 0 10 10"
            className="shrink-0 pointer-events-none"
          >
            <path d="M0 0 L10 0 L10 10 A10 10 0 0 0 0 0 Z" fill="#000000" />
          </svg>
        )}
      <section
        aria-label="Windows Dynamic Island"
        data-testid="dynamic-island-shell"
        data-mode={mode}
        data-expanded={expanded ? 'true' : 'false'}
        data-hidden={isAutoHidden ? 'true' : 'false'}
        data-anim-phase={motionState.phase}
        data-speed={settings.animationSpeed}
        data-motion-blur={settings.motionBlur ? 'true' : 'false'}
        data-placement={config.placement}
        onWheel={handleIslandWheel}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          ...getMaterialSurfaceStyle(config),
          ...(settings.glassEnabled && expanded
            ? {
                backdropFilter: 'blur(34px) saturate(180%)',
                background: `rgba(12, 16, 28, ${(Math.max(25, 100 - settings.glassTint) / 100).toFixed(2)})`,
              }
            : {}),
          ...(props.inOpenApp && !expanded
            ? {
                background: '#000000',
                borderColor: 'rgba(255, 255, 255, 0.08)',
                boxShadow: 'none',
              }
            : {}),
          ...(config.placement === 'notch' && !expanded && (mode === 'resting' || mode === 'osd' || mode === 'notification' || mode === 'adhan')
            ? {
                background: '#000000',
                borderColor: mode === 'adhan' ? 'rgba(251, 191, 36, 0.28)' : 'transparent',
                boxShadow:
                  mode === 'adhan'
                    ? '0 10px 28px -6px rgba(0, 0, 0, 0.85), 0 0 22px -6px rgba(245, 158, 11, 0.34)'
                    : '0 10px 28px -6px rgba(0, 0, 0, 0.78)',
              }
            : {}),
          ...(!expanded && ((mode === 'osd' && osd.kind !== 'volume' && osd.kind !== 'brightness') || mode === 'notification' || mode === 'adhan')
            ? {
                background: '#000000',
              }
            : {}),
          ...(mode === 'adhan' && expanded
            ? {
                borderColor: 'rgba(251, 191, 36, 0.28)',
                boxShadow: '0 22px 48px -10px rgba(0, 0, 0, 0.88), 0 0 26px -8px rgba(245, 158, 11, 0.28)',
              }
            : {}),
          width: `${targetWidthPx}px`,
          maxWidth: '100%',
          height: expanded && !isDragOver ? `${resolvedMinHeight}px` : undefined,
          minHeight: `${resolvedMinHeight}px`,
          borderRadius: borderRadiusStyle,
          borderWidth:
            config.placement === 'notch' && !expanded && mode !== 'adhan'
              ? '0px'
              : config.placement === 'notch'
                ? '0 1px 1px 1px'
                : '1px',
          borderStyle: 'solid',
          opacity: isAutoHidden ? 0 : 1,
          pointerEvents: isAutoHidden ? 'none' : 'auto',
          transform: isAutoHidden
            ? 'translateY(-16px) scaleX(0.72) scaleY(0.42)'
            : undefined,
          transformOrigin: 'top center',
        }}
        className="island-spring relative flex flex-col justify-between overflow-hidden select-none"
      >
        {/* Full-width bottom-up album-adaptive ambient wash when Lyrics are active */}
        {hasMusicBackdrop && (
          <div
            aria-hidden="true"
            data-testid="music-ambient-backdrop"
            data-ambient-rgb={activeTrackRgb}
            className="pointer-events-none absolute inset-0 transition-all duration-700"
            style={{
              background: buildMusicAmbientBackground(
                activeTrackRgb,
                expanded ? 'expanded' : 'pill',
              ),
            }}
          />
        )}

        {/* Exact Focus done bottom ambient glow + thin cyan-to-emerald bottom bar */}
        {!expanded && mode === 'osd' && osd.kind === 'pomodoro-done' && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  osd.phaseCompleted === 'focus' || !osd.phaseCompleted
                    ? 'radial-gradient(ellipse 46% 55% at 14% 105%, rgba(16, 185, 129, 0.24), transparent 72%), radial-gradient(ellipse 48% 58% at 86% 105%, rgba(22, 217, 243, 0.22), transparent 72%)'
                    : 'radial-gradient(ellipse 46% 55% at 14% 105%, rgba(139, 92, 246, 0.26), transparent 72%), radial-gradient(ellipse 48% 58% at 86% 105%, rgba(168, 85, 247, 0.24), transparent 72%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px]"
              style={{
                background:
                  osd.phaseCompleted === 'focus' || !osd.phaseCompleted
                    ? 'linear-gradient(90deg, rgba(14,165,233,0.72) 0%, rgba(20,184,166,0.92) 52%, rgba(52,211,153,0.88) 100%)'
                    : 'linear-gradient(90deg, rgba(99,102,241,0.78) 0%, rgba(168,85,247,0.95) 100%)',
              }}
            />
          </>
        )}

        {/* Cyan-to-violet pet reaction glow along the bottom edge (matching petting screenshot) */}
        {showPetGlow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(14,165,233,0.45) 0%, rgba(59,130,246,0.38) 52%, rgba(139,92,246,0.46) 100%)',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 38%, rgba(0,0,0,0) 82%)',
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 38%, rgba(0,0,0,0) 82%)',
            }}
          />
        )}

        {/* Cyan-to-violet glow along bottom edge for Ask WinIsland */}
        {mode === 'ask' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(14,165,233,0.48) 0%, rgba(59,130,246,0.4) 50%, rgba(139,92,246,0.5) 100%)',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.42) 32%, rgba(0,0,0,0) 72%)',
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.42) 32%, rgba(0,0,0,0) 72%)',
            }}
          />
        )}

        {/* Warm golden-amber subtle ambient glow during Adhan mode */}
        {mode === 'adhan' && (
          <div
            aria-hidden="true"
            data-testid="adhan-ambient-glow"
            className="adhan-halo-pulse pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(217,119,6,0.36) 0%, rgba(251,191,36,0.44) 50%, rgba(217,119,6,0.36) 100%)',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.42) 36%, rgba(0,0,0,0) 78%)',
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.42) 36%, rgba(0,0,0,0) 78%)',
            }}
          />
        )}

        {mode === 'closed' ? (
          /* CLOSED SLIM NOTCH STATE */
          <button
            type="button"
            onClick={() => props.onSetMode('resting', false)}
            aria-label={t.islandWake}
            className="flex h-[10px] w-full items-center justify-center focus-visible:outline-none"
          >
            <span className="h-1 w-10 rounded-full bg-white/30" />
          </button>
        ) : !expanded ? (
          /* COMPACT PILL STATE */
          <div
            key={`compact-${mode}-${osd.kind}-${osd.charging ? 'chg' : 'bat'}-${showExternalLyricsPill ? 'ext' : 'std'}`}
            className={`island-compact-morph relative z-10 flex items-center justify-between gap-2 px-3.5 ${
              mode === 'notification'
                ? 'h-[50px]'
                : mode === 'ask'
                  ? 'h-[42px]'
                  : mode === 'osd' && osd.kind === 'battery'
                    ? 'h-[52px]'
                    : 'h-[32px]'
            }`}
          >
            <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
              {showExternalLyricsPill ? (
                <div
                  data-testid="external-lyrics-pill"
                  className="relative flex min-w-0 flex-1 items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() =>
                      mode === 'resting' ? props.onSetMode('music', true) : props.onToggleExpand()
                    }
                    aria-expanded={expanded}
                    aria-label={t.islandExpand}
                    className="min-w-0 flex-1 overflow-hidden py-0.5 text-center focus-visible:outline-none"
                  >
                    <span
                      key={`${track.id}-${activeLyricIdx}`}
                      data-testid="external-lyric-text"
                      className="lyric-slide-up block truncate text-center text-xs font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]"
                    >
                      {currentLyric || track.title}
                    </span>
                  </button>
                </div>
              ) : (
                <>
                  {mode === 'resting' && (
                    showPetInCompact ? (
                      <div className="flex w-full items-center justify-center">
                        <span className="cursor-grab active:cursor-grabbing">
                          <IslandPetEyes
                            mood={petMood}
                            lookX={petLook.x}
                            lookY={petLook.y}
                            isPlaying={isPlaying}
                            onTap={props.onPetTap}
                            ariaLabel="Tap Dynamic Island Pet"
                          />
                        </span>
                      </div>
                    ) : (
                      <div className="relative flex w-full items-center">
                        <button
                          type="button"
                          data-testid="compact-clock-pill"
                          onClick={props.onToggleExpand}
                          aria-expanded={expanded}
                          aria-label={t.islandExpand}
                          className={`flex w-full items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                            isPlaying && config.showVisualizer
                              ? `justify-between ${showCompactPinBtn ? 'pr-6' : ''}`
                              : `justify-center ${showCompactPinBtn ? 'pr-5' : ''}`
                          }`}
                        >
                          {statusRingPct !== null && (() => {
                            const useBatteryPalette =
                              settings.statusRing === 'auto' ||
                              (settings.statusRing !== 'water' && settings.statusRing !== 'todo');
                            const ringColor =
                              settings.statusRing === 'water'
                                ? '#38BDF8'
                                : useBatteryPalette
                                  ? statusRingPct <= 20
                                    ? '#EF4444'
                                    : statusRingPct <= 50
                                      ? '#F59E0B'
                                      : '#22C55E'
                                  : '#22C55E';
                            const ringTrack =
                              settings.statusRing === 'water'
                                ? 'rgba(56,189,248,0.28)'
                                : useBatteryPalette
                                  ? statusRingPct <= 20
                                    ? 'rgba(239,68,68,0.28)'
                                    : statusRingPct <= 50
                                      ? 'rgba(245,158,11,0.28)'
                                      : 'rgba(34,197,94,0.28)'
                                  : 'rgba(34,197,94,0.28)';
                            const showChargingBolt = useBatteryPalette && isCharging;
                            const r = 5.6;
                            const circ = 2 * Math.PI * r;
                            return (
                              <svg
                                data-testid="compact-status-ring"
                                data-charging={showChargingBolt ? 'true' : 'false'}
                                className="h-[18px] w-[18px] shrink-0"
                                viewBox="0 0 16 16"
                                aria-hidden="true"
                              >
                                <circle
                                  cx="8"
                                  cy="8"
                                  r={r}
                                  fill="none"
                                  stroke={ringTrack}
                                  strokeWidth="2.4"
                                />
                                <circle
                                  cx="8"
                                  cy="8"
                                  r={r}
                                  fill="none"
                                  stroke={ringColor}
                                  strokeWidth="2.4"
                                  strokeDasharray={circ}
                                  strokeDashoffset={circ * (1 - statusRingPct / 100)}
                                  strokeLinecap="round"
                                  transform="rotate(15 8 8)"
                                />
                                {showChargingBolt && (
                                  <path
                                    d="M8.5 4.2L5.7 8.4H7.9L7.4 11.8L10.3 7.5H8.1L8.5 4.2Z"
                                    fill="#FFFFFF"
                                  />
                                )}
                              </svg>
                            );
                          })()}
                          {settings.showDateTime !== false && (
                            <span className="flex items-baseline gap-1 tabular-nums tracking-tight whitespace-nowrap">
                              <span className="text-[13px] font-bold text-white">{clockParts.time}</span>
                              {clockParts.meridiem && (
                                <span className="text-[10px] font-semibold text-white/85">
                                  {clockParts.meridiem}
                                </span>
                              )}
                            </span>
                          )}
                          {isPlaying && config.showVisualizer && (
                            <span
                              data-testid="compact-waveform"
                              className="flex shrink-0 items-center gap-[2px] h-3.5"
                              aria-hidden="true"
                            >
                              {[4, 9, 13, 9, 4].map((h, idx) => (
                                <span
                                  key={idx}
                                  className={`w-[2px] rounded-full bg-white/95 ${
                                    isPlaying ? 'eq-bar-anim' : ''
                                  }`}
                                  style={{
                                    height: `${h}px`,
                                    animationDelay: `${idx * 110}ms`,
                                  }}
                                />
                              ))}
                            </span>
                          )}
                        </button>
                        {showCompactPinBtn && (
                          <button
                            type="button"
                            data-testid="compact-pin-btn"
                            aria-pressed={Boolean(props.isPinned)}
                            onClick={(e) => {
                              e.stopPropagation();
                              props.onTogglePin?.();
                            }}
                            aria-label={
                              lang === 'ar'
                                ? props.isPinned
                                  ? 'إلغاء تثبيت النوتش'
                                  : 'تثبيت النوتش'
                                : props.isPinned
                                  ? 'Unpin Notch'
                                  : 'Pin Notch'
                            }
                            title={
                              lang === 'ar'
                                ? props.isPinned
                                  ? 'إلغاء التثبيت'
                                  : 'تثبيت النوتش'
                                : props.isPinned
                                  ? 'Unpin Notch'
                                  : 'Pin Notch'
                            }
                            className={`absolute right-0 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
                              props.isPinned
                                ? 'bg-sky-500/25 text-sky-300'
                                : 'text-white/55 hover:bg-white/12 hover:text-white'
                            }`}
                          >
                            <Pin className={`h-3 w-3 ${props.isPinned ? 'fill-sky-300/35' : ''}`} />
                          </button>
                        )}
                      </div>
                    )
                  )}

                  {mode === 'music' && (
                    <button
                      type="button"
                      onClick={props.onToggleExpand}
                      aria-expanded={expanded}
                      aria-label={t.islandExpand}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {!imgError[track.id] ? (
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            onError={() => setImgError((p) => ({ ...p, [track.id]: true }))}
                            className="h-5 w-5 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <Music2 className="h-4 w-4 shrink-0" style={{ color: config.accentColor }} />
                        )}
                        <span className="truncate text-xs font-medium">{track.title}</span>
                      </span>
                      {config.showVisualizer && (
                        <span className="flex shrink-0 items-end gap-0.5 h-3.5" aria-hidden="true">
                          {[0.6, 1, 0.45, 0.85].map((h, idx) => (
                            <span
                              key={idx}
                              className={`w-0.5 rounded-full transition-transform ${
                                isPlaying ? 'eq-bar-anim' : ''
                              }`}
                              style={{
                                backgroundColor: config.accentColor,
                                height: isPlaying ? `${Math.round(h * 13)}px` : '4px',
                                animationDelay: `${idx * 120}ms`,
                              }}
                            />
                          ))}
                        </span>
                      )}
                    </button>
                  )}
                </>
              )}

              {mode === 'timer' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className="text-xs font-medium whitespace-nowrap">{t.timerTitle}</span>
                  </span>
                  <span
                    className="font-mono text-xs font-semibold tabular-nums"
                    style={{ color: config.accentColor }}
                  >
                    {formatDuration(timerSeconds)}
                  </span>
                </button>
              )}

              {mode === 'downloads' && props.downloads && props.downloads.length > 0 && (
                <DownloadsPanel
                  items={props.downloads}
                  expanded={expanded}
                  lang={lang}
                  accentColor={config.accentColor}
                  onToggleExpand={props.onToggleExpand}
                />
              )}

              {mode === 'performance' && props.performance && (
                <PerformancePanel
                  snapshot={props.performance}
                  expanded={expanded}
                  lang={lang}
                  accentColor={config.accentColor}
                  onToggleExpand={props.onToggleExpand}
                />
              )}

              {mode === 'prayer' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <Moon className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className="text-xs font-medium whitespace-nowrap">
                      {lang === 'ar' ? nextPrayerInfo.next.nameAr : nextPrayerInfo.next.nameEn}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: config.accentColor }}>
                    {formatCountdownHms(nextPrayerInfo.remainingSeconds)}
                  </span>
                </button>
              )}

              {mode === 'adhan' && (() => {
                const currentAdhan = props.activeAdhanPrayer ?? nextPrayerInfo.next;
                const adhanTime12 = formatTime24To12(currentAdhan.time);
                return (
                  <div
                    data-testid="adhan-compact-pill"
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={props.onToggleExpand}
                      aria-expanded={expanded}
                      aria-label={
                        lang === 'ar'
                          ? `أذان ${currentAdhan.nameAr}`
                          : `${currentAdhan.nameEn} Adhan`
                      }
                      className="flex min-w-0 flex-1 items-center justify-between gap-2.5 focus-visible:outline-none"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.45)]">
                          <Moon className="h-3.5 w-3.5" />
                        </span>
                        <span className="flex min-w-0 items-baseline gap-1.5">
                          <span
                            data-testid="adhan-compact-prayer-name"
                            className="adhan-prayer-glow truncate text-[12.5px] font-bold tracking-tight text-amber-100"
                          >
                            {lang === 'ar'
                              ? `أذان ${currentAdhan.nameAr}`
                              : `${currentAdhan.nameEn} Adhan`}
                          </span>
                          <span
                            dir="ltr"
                            className="shrink-0 font-mono text-[10px] font-medium tabular-nums text-amber-200/70"
                          >
                            {adhanTime12}
                          </span>
                        </span>
                      </span>
                      <span
                        data-testid="adhan-compact-eq"
                        className={`flex shrink-0 items-end gap-[2.5px] h-4 transition-opacity ${
                          adhanMuted ? 'opacity-30' : 'opacity-100'
                        }`}
                        aria-hidden="true"
                      >
                        {[6, 12, 16, 13, 8, 14, 7].map((h, idx) => (
                          <span
                            key={idx}
                            className={`${
                              adhanMuted ? '' : 'eq-bar-anim '
                            }w-[2px] rounded-full bg-gradient-to-t from-amber-500 via-amber-300 to-amber-100`}
                            style={{
                              height: `${adhanMuted ? 4 : h}px`,
                              animationDelay: `${idx * 105}ms`,
                            }}
                          />
                        ))}
                      </span>
                    </button>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        data-testid="adhan-mute-btn"
                        data-muted={adhanMuted ? 'true' : 'false'}
                        onClick={handleToggleAdhanMute}
                        aria-label={
                          adhanMuted
                            ? lang === 'ar'
                              ? 'تشغيل صوت الأذان'
                              : 'Unmute Adhan'
                            : lang === 'ar'
                              ? 'كتم صوت الأذان'
                              : 'Mute Adhan'
                        }
                        title={
                          adhanMuted
                            ? lang === 'ar'
                              ? 'تشغيل صوت الأذان'
                              : 'Unmute Adhan'
                            : lang === 'ar'
                              ? 'كتم صوت الأذان'
                              : 'Mute Adhan'
                        }
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                          adhanMuted
                            ? 'bg-white/10 text-white/55 hover:bg-white/20 hover:text-white'
                            : 'bg-amber-400/20 text-amber-200 hover:bg-amber-400/35 hover:text-white'
                        }`}
                      >
                        {adhanMuted ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid="adhan-stop-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (props.onDismissAdhan) {
                            props.onDismissAdhan();
                          } else {
                            props.onSetMode('resting', false);
                          }
                        }}
                        aria-label={lang === 'ar' ? 'إغلاق الأذان' : 'Close Adhan'}
                        title={lang === 'ar' ? 'إغلاق الأذان' : 'Close Adhan'}
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-amber-200/65 hover:bg-white/15 hover:text-white transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {mode === 'water' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <Droplets className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span className="text-xs font-medium whitespace-nowrap">
                      {formatLiters(waterMl)}
                    </span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-sky-400">
                    {hydration.percent}%
                  </span>
                </button>
              )}

              {mode === 'notification' && (() => {
                const appName = activeNotif?.app ?? 'System';
                const notifCategory = resolveNotificationCategory(appName);
                const isPrivateChannel = notifCategory === 'message' || notifCategory === 'mail';
                const displaySender =
                  lang === 'ar' && activeNotif?.senderAr
                    ? activeNotif.senderAr
                    : activeNotif?.sender || appName;
                return (
                  <div
                    data-testid="compact-notification-toast"
                    data-notif-app={appName}
                    data-notif-category={notifCategory}
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="relative flex min-w-0 flex-1 items-center gap-2"
                  >
                    <button
                      type="button"
                      data-testid="compact-notification-open-app"
                      onClick={() => {
                        if (activeNotif && props.onOpenNotificationApp) {
                          props.onOpenNotificationApp(activeNotif);
                        } else {
                          props.onToggleExpand();
                        }
                      }}
                      aria-label={`Open ${appName} for ${displaySender}`}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-start rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400/60"
                    >
                      {renderNotifBadge(notifCategory, 'compact')}
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-1.5">
                            <span className="truncate text-[12px] font-semibold text-white">
                              {displaySender}
                            </span>
                            {activeNotif?.unreadCount && activeNotif.unreadCount > 1 && (
                              <span className="rounded-full bg-white/15 px-1.5 py-[1px] text-[9px] font-semibold tabular-nums text-white/85">
                                {activeNotif.unreadCount}
                              </span>
                            )}
                          </span>
                          <span className="text-[10.5px] text-[#8E939D] shrink-0" dir="ltr">
                            {activeNotif?.timeLabel ?? 'now'}
                          </span>
                        </span>
                        <span className="block truncate text-[11.5px] font-normal text-[#C2C7D0] mt-0.5">
                          {activeNotif
                            ? !isPrivateChannel || settings.showMessagePreview
                              ? lang === 'ar'
                                ? activeNotif.titleAr
                                : activeNotif.titleEn
                              : t.privateNotifBody
                            : t.modeNotification}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onToggleExpand();
                      }}
                      aria-label={t.islandExpand}
                      title={t.islandExpand}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/55 hover:bg-white/12 hover:text-white transition-colors"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })()}

              {mode === 'shelf' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className="text-xs font-medium whitespace-nowrap">{t.shelfTitle}</span>
                  </span>
                  <span className={`font-mono text-xs tabular-nums ${mutedTextClass}`}>
                    {dropItems.length}
                  </span>
                </button>
              )}

              {mode === 'clipboard' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <ClipboardList className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className="text-xs font-medium whitespace-nowrap">{t.clipboardTitle}</span>
                  </span>
                  <span className={`font-mono text-xs tabular-nums ${mutedTextClass}`}>
                    {clipboardEntries.length}
                  </span>
                </button>
              )}

              {mode === 'todo' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <CheckSquare className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className="text-xs font-medium whitespace-nowrap">To-do</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums" style={{ color: config.accentColor }}>
                    {todoStats.completed}/{todoStats.total}
                  </span>
                </button>
              )}

              {mode === 'widgets' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <LayoutGrid className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className="text-xs font-medium whitespace-nowrap">{t.widgetsTitle}</span>
                  </span>
                  <span className={`font-mono text-[11px] tabular-nums ${mutedTextClass}`}>
                    CPU 24%
                  </span>
                </button>
              )}

              {mode === 'headphones' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Headphones className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className="truncate text-xs font-medium">{t.headphonesTitle}</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-emerald-400">
                    {headphoneBattery}%
                  </span>
                </button>
              )}

              {mode === 'charging' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <Zap className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="text-xs font-medium whitespace-nowrap">
                      {isCharging ? t.chargingFast : t.chargingOnBattery}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-emerald-400">
                    {batteryLevel}%
                  </span>
                </button>
              )}

              {mode === 'call' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {!imgError.caller ? (
                      <img
                        src={CALLER_AVATAR_URL}
                        alt="Karim Hassan"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError((p) => ({ ...p, caller: true }))}
                        className="h-5 w-5 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    )}
                    <span className="truncate text-xs font-medium">Karim Hassan</span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-emerald-400">
                    {callAccepted ? formatDuration(callSeconds) : 'Teams'}
                  </span>
                </button>
              )}

              {mode === 'osd' && (
                osd.kind === 'pomodoro-done' ? (() => {
                  const isFocusDone = osd.phaseCompleted === 'focus' || !osd.phaseCompleted;
                  return (
                    <div
                      data-testid="osd-pomodoro-done"
                      aria-live="polite"
                      className="relative z-10 flex w-full items-center justify-between gap-2.5 select-none"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {/* Exact stopwatch icon with 2 concentric emerald/teal rings */}
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                          <span
                            aria-hidden="true"
                            className={`absolute inset-0 rounded-full border ${
                              isFocusDone
                                ? 'border-[#10B981]/22'
                                : 'border-[#A855F7]/25'
                            }`}
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute inset-[4px] rounded-full border-[1.5px] ${
                              isFocusDone
                                ? 'border-[#10B981]/55'
                                : 'border-[#A855F7]/55'
                            }`}
                          />
                          <svg
                            viewBox="0 0 24 24"
                            className="relative h-[22px] w-[22px] text-white"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M9.5 2.5H14.5"
                              stroke="currentColor"
                              strokeWidth="2.3"
                              strokeLinecap="round"
                            />
                            <path
                              d="M12 2.5V5.2"
                              stroke="currentColor"
                              strokeWidth="2.3"
                              strokeLinecap="round"
                            />
                            <path
                              d="M17.7 6.3L19.1 4.9"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                            />
                            <circle
                              cx="12"
                              cy="13.5"
                              r="7.4"
                              stroke="currentColor"
                              strokeWidth="2.3"
                            />
                            <path
                              d="M12 9.4V13.5L14.7 15.1"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>

                        <div className="min-w-0 leading-tight">
                          <div
                            data-testid="osd-pomodoro-done-title"
                            className="truncate text-[14.5px] font-bold tracking-tight text-white"
                          >
                            {osd.label || 'Focus done'}
                          </div>
                          <div
                            data-testid="osd-pomodoro-done-subtitle"
                            className="mt-0.5 truncate text-[11.5px] font-normal text-[#8E939D]"
                          >
                            {osd.subtitle || `Time for a ${settings.pomodoroShortBreakMin} min break`}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="osd-pomodoro-dismiss-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (props.onDismissPomodoroDone) {
                              props.onDismissPomodoroDone();
                            } else {
                              props.onSetMode('resting', false);
                            }
                          }}
                          aria-label="Dismiss focus alert"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#24262A] text-white transition-colors hover:bg-[#32353B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          <X className="h-3.5 w-3.5 stroke-[2.5]" />
                        </button>
                        <button
                          type="button"
                          data-testid="osd-pomodoro-action-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (props.onPomodoroDoneAction) {
                              props.onPomodoroDoneAction();
                            } else {
                              props.onSetMode('timer', true);
                            }
                          }}
                          className={`h-8 rounded-full px-4 text-[13px] font-semibold transition-all hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 whitespace-nowrap ${
                            isFocusDone
                              ? 'text-[#051B1E] shadow-[0_4px_16px_rgba(22,217,243,0.34)]'
                              : 'text-white shadow-[0_4px_16px_rgba(139,92,246,0.36)]'
                          }`}
                          style={{
                            background: isFocusDone
                              ? 'linear-gradient(90deg, #16D9F3 0%, #2FE8A7 100%)'
                              : 'linear-gradient(90deg, #818CF8 0%, #A855F7 100%)',
                          }}
                        >
                          {osd.actionLabel || 'Break'}
                        </button>
                      </div>
                    </div>
                  );
                })() : osd.kind === 'battery' ? (() => {
                  const batteryVisual = resolveBatteryToastVisuals(
                    osd.value,
                    Boolean(osd.charging),
                    lang,
                  );
                  const ringR = 11.5;
                  const ringCirc = 2 * Math.PI * ringR;
                  const ringOffset = ringCirc * (1 - batteryVisual.percent / 100);
                  return (
                    <div
                      data-testid="osd-battery-toast"
                      aria-live="polite"
                      aria-label={`${batteryVisual.title} — ${batteryVisual.subtitle} (${batteryVisual.percent}%)`}
                      className="pointer-events-none flex w-full items-center justify-between gap-3 px-0.5 select-none"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <svg
                          className="h-[34px] w-[34px] shrink-0"
                          viewBox="0 0 36 36"
                          aria-hidden="true"
                        >
                          {osd.charging && (
                            <circle
                              cx="18"
                              cy="18"
                              r="15.5"
                              fill="none"
                              stroke={batteryVisual.halo}
                              strokeWidth="1.5"
                            />
                          )}
                          <circle
                            cx="18"
                            cy="18"
                            r={ringR}
                            fill="none"
                            stroke={batteryVisual.track}
                            strokeWidth="3.2"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r={ringR}
                            fill="none"
                            stroke={batteryVisual.stroke}
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeDasharray={ringCirc}
                            strokeDashoffset={ringOffset}
                            transform="rotate(95 18 18)"
                          />
                          {osd.charging && (
                            <path
                              d="M18.9 11.9L14.3 18.7H17.7L16.9 24.1L21.7 17.2H18.3L18.9 11.9Z"
                              fill="#FFFFFF"
                            />
                          )}
                        </svg>
                        <div className="min-w-0 leading-tight">
                          <div className="truncate text-[13.5px] font-semibold text-white">
                            {batteryVisual.title}
                          </div>
                          <div className="truncate text-[11px] text-white/55">
                            {batteryVisual.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 text-[20px] font-medium tabular-nums tracking-tight text-white">
                        {batteryVisual.percent}%
                      </span>
                    </div>
                  );
                })() : osd.kind === 'volume' || osd.kind === 'brightness' ? (
                  <div
                    data-testid="osd-readonly-hud"
                    aria-live="polite"
                    aria-label={
                      osd.kind === 'volume'
                        ? `Volume ${osd.muted ? 0 : osd.value}%`
                        : `Brightness ${osd.value}%`
                    }
                    className="pointer-events-none flex w-full items-center gap-3.5 px-1 select-none"
                  >
                    {osd.kind === 'volume' ? (
                      osd.muted || osd.value === 0 ? (
                        <VolumeX className="h-4 w-4 shrink-0 text-white/90" />
                      ) : (
                        <Volume2 className="h-4 w-4 shrink-0 text-white fill-white" />
                      )
                    ) : (
                      <Sun className="h-4 w-4 shrink-0 text-white" />
                    )}
                    <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-white/22">
                      <div
                        className="h-full rounded-full bg-white transition-[width] duration-150 ease-out"
                        style={{ width: `${osd.muted ? 0 : osd.value}%` }}
                      />
                    </div>
                  </div>
                ) : (() => {
                  const tone =
                    osd.tone ??
                    (osd.kind === 'mic' && osd.muted ? 'rose' : 'sky');
                  const toneColorMap: Record<string, string> = {
                    emerald: '#22C55E',
                    sky: '#38BDF8',
                    amber: '#F59E0B',
                    rose: '#FB7185',
                    violet: '#A78BFA',
                    neutral: 'rgba(255, 255, 255, 0.45)',
                  };
                  const statusColor = toneColorMap[tone] ?? '#38BDF8';
                  const wifiWeak = osd.kind === 'wifi' && osd.active && osd.value < 45;
                  const wifiStatusColor = wifiWeak ? '#FACC15' : '#22C55E';
                  const litBars =
                    osd.value >= 80 ? 4 : osd.value >= 55 ? 3 : osd.value >= 30 ? 2 : osd.value > 0 ? 1 : 0;
                  const useChipBadge = osd.kind === 'lang' || osd.kind === 'screenshot';
                  const hideRightBadge = osd.kind === 'wifi' && osd.active;

                  const renderCapsIcon = (active: boolean) => (
                    <svg
                      viewBox="0 0 16 16"
                      className="h-[15px] w-[15px] shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 2.2L2.6 8.3H5.6V11.2H10.4V8.3H13.4L8 2.2Z"
                        fill={active ? '#FFFFFF' : 'none'}
                        stroke="#FFFFFF"
                        strokeWidth={active ? '0.6' : '1.35'}
                        strokeLinejoin="round"
                      />
                      <rect
                        x="5.5"
                        y="12.6"
                        width="5"
                        height="1.6"
                        rx="0.7"
                        fill={active ? '#FFFFFF' : 'rgba(255,255,255,0.42)'}
                      />
                    </svg>
                  );

                  const renderEventIcon = () => {
                    switch (osd.kind) {
                      case 'wifi':
                        return osd.active ? (
                          <Wifi
                            className={`h-[15px] w-[15px] ${
                              wifiWeak ? 'text-yellow-400' : 'text-white/90'
                            }`}
                          />
                        ) : (
                          <WifiOff className="h-[15px] w-[15px] text-rose-400" />
                        );
                      case 'ethernet':
                        return (
                          <Cable
                            className={`h-[15px] w-[15px] ${osd.active ? 'text-white/90' : 'text-white/45'}`}
                          />
                        );
                      case 'usb':
                        return (
                          <HardDrive
                            className={`h-[15px] w-[15px] ${osd.active ? 'text-white/90' : 'text-white/45'}`}
                          />
                        );
                      case 'bluetooth':
                        return (
                          <Bluetooth
                            className={`h-[15px] w-[15px] ${osd.active ? 'text-sky-400' : 'text-white/45'}`}
                          />
                        );
                      case 'mic':
                        return osd.muted ? (
                          <MicOff className="h-[15px] w-[15px] text-rose-400" />
                        ) : (
                          <Mic className="h-[15px] w-[15px] text-white/90" />
                        );
                      case 'capslock':
                        return renderCapsIcon(Boolean(osd.active));
                      case 'lang':
                        return <Globe className="h-[15px] w-[15px] text-white/90" />;
                      case 'clipboard':
                        return <ClipboardCheck className="h-[15px] w-[15px] text-white/90" />;
                      case 'screenshot':
                        return <Camera className="h-[15px] w-[15px] text-white/90" />;
                      case 'display':
                        return (
                          <Monitor
                            className={`h-[15px] w-[15px] ${osd.active ? 'text-white/90' : 'text-white/45'}`}
                          />
                        );
                      case 'airplane':
                        return (
                          <Plane
                            className={`h-[15px] w-[15px] ${osd.active ? 'text-amber-400' : 'text-white/45'}`}
                          />
                        );
                      case 'dnd':
                        return (
                          <BellOff
                            className={`h-[15px] w-[15px] ${osd.active ? 'text-violet-400' : 'text-white/45'}`}
                          />
                        );
                      default:
                        return <Sparkles className="h-[15px] w-[15px] text-white/90" />;
                    }
                  };

                  const displayLabel =
                    osd.kind === 'mic'
                      ? lang === 'ar'
                        ? 'الميكروفون'
                        : 'Microphone'
                      : osd.label;

                  const rightBadge =
                    osd.kind === 'mic'
                      ? osd.muted
                        ? lang === 'ar'
                          ? 'مكتوم'
                          : 'Muted'
                        : lang === 'ar'
                          ? 'نشط'
                          : 'Live'
                      : osd.badge ?? `${osd.value}%`;

                  return (
                    <div
                      data-testid={osd.kind === 'lang' ? 'osd-lang-pill' : 'osd-system-toast'}
                      data-osd-kind={osd.kind}
                      aria-live="polite"
                      aria-label={hideRightBadge ? displayLabel : `${displayLabel} ${rightBadge}`}
                      className="pointer-events-none flex w-full items-center justify-between gap-2.5 px-0.5 select-none"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {renderEventIcon()}
                        <span className="truncate text-[12.5px] font-medium text-white">
                          {displayLabel}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {osd.kind === 'wifi' && osd.active && (
                          <span
                            data-testid="wifi-signal-bars"
                            aria-hidden="true"
                            className="flex items-end gap-[2px] h-3"
                          >
                            {[3, 6, 9, 11].map((barH, idx) => (
                              <span
                                key={idx}
                                className="w-[2px] rounded-full"
                                style={{
                                  height: `${barH}px`,
                                  backgroundColor:
                                    idx < litBars ? wifiStatusColor : 'rgba(255,255,255,0.2)',
                                }}
                              />
                            ))}
                          </span>
                        )}
                        {!hideRightBadge &&
                          (useChipBadge ? (
                            <span className="rounded-md bg-white/16 px-2 py-[2px] text-[10.5px] font-semibold tracking-wide text-white/95">
                              {rightBadge}
                            </span>
                          ) : (
                            <span
                              className="text-[12px] font-medium tabular-nums"
                              style={{ color: statusColor }}
                            >
                              {rightBadge}
                            </span>
                          ))}
                      </div>
                    </div>
                  );
                })()
              )}

              {mode === 'search' && (
                <button
                  type="button"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.islandExpand}
                  className="flex flex-1 items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2">
                    <Search className="h-3.5 w-3.5 shrink-0" style={{ color: config.accentColor }} />
                    <span className={`text-xs truncate ${mutedTextClass}`}>{t.searchPlaceholder}</span>
                  </span>
                  <ChevronDown className={`h-3.5 w-3.5 shrink-0 ${mutedTextClass}`} />
                </button>
              )}

              {mode === 'ask' && (
                <button
                  type="button"
                  data-testid="compact-ask-pill"
                  onClick={props.onToggleExpand}
                  aria-expanded={expanded}
                  aria-label={t.modeAsk}
                  className="flex flex-1 items-center justify-between gap-2.5 text-left"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
                      <span className="h-3 w-1.5 rounded-full bg-white" />
                      <span className="h-3 w-1.5 rounded-full bg-white" />
                    </span>
                    <span className="truncate text-xs font-medium text-white/75">
                      {lang === 'ar' ? 'اسأل NUSA...' : 'Ask NUSA...'}
                    </span>
                  </span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] text-white/70 shrink-0">
                    Tab
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* EXPANDED DASHBOARD STATE */
          <div
            className={`relative z-10 flex flex-1 flex-col justify-between px-3.5 pt-2.5 pb-1.5 ${
              motionState.phase === 'expanding' ? 'island-expand-staged' : ''
            }`}
          >
            {/* Unified Top Header Bar (omitted on Clean Music & Split Lyrics cards) */}
            {showDock && mode !== 'music' && (
              <div className="group/hdr relative mb-1.5 flex items-center justify-between gap-2">
                <div key={`hdr-${mode}`} className="island-section-enter flex items-center gap-2 min-w-0">
                  {mode === 'downloads' ? (
                    <span className="text-sm font-bold tracking-tight text-white">
                      {lang === 'ar' ? 'التحميلات' : 'Downloads'}
                    </span>
                  ) : mode === 'performance' ? (
                    <span className="text-sm font-bold tracking-tight text-white">
                      {lang === 'ar' ? 'أداء الجهاز' : 'Performance'}
                    </span>
                  ) : mode === 'timer' ? (
                    <span className="text-sm font-bold tracking-tight text-white">Pomodoro</span>
                  ) : mode === 'water' ? (
                    <span className="text-sm font-bold tracking-tight text-white">
                      Water <span className="text-sky-400">Reminder</span>
                    </span>
                  ) : mode === 'shelf' ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold tracking-tight text-white">
                        {lang === 'ar' ? 'الرف' : 'Shelf'}
                      </span>
                      {dropItems.length > 0 && !isDragOver && (
                        <button
                          type="button"
                          data-testid="shelf-select-btn"
                          onClick={() => {
                            setShelfSelectMode((prev) => {
                              if (prev) setSelectedShelfIds([]);
                              return !prev;
                            });
                          }}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                            shelfSelectMode
                              ? 'bg-sky-500/25 text-sky-200 border border-sky-400/35'
                              : 'bg-white/10 text-white/80 hover:bg-white/18 hover:text-white'
                          }`}
                        >
                          {shelfSelectMode
                            ? lang === 'ar'
                              ? 'تم'
                              : 'Done'
                            : lang === 'ar'
                              ? 'تحديد'
                              : 'Select'}
                        </button>
                      )}
                    </div>
                  ) : mode === 'todo' ? (
                    <span className="text-sm font-bold tracking-tight text-white">
                      Todo<span className="text-emerald-400">List</span>
                    </span>
                  ) : mode === 'ask' ? (
                    <span className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-white">
                      <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                      <span>Ask <span className="text-sky-400">NUSA</span></span>
                    </span>
                  ) : mode === 'prayer' ? (
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-sm font-bold tracking-tight text-white">
                        {lang === 'ar' ? 'الصلاة' : 'Prayer'}
                      </span>
                      <span className="truncate text-xs font-medium text-white/55">
                        {getLocalizedCityName(settings.prayerCountry, settings.prayerCity, lang)}
                      </span>
                    </div>
                  ) : mode === 'adhan' ? (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Moon className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span className="text-sm font-bold tracking-tight text-amber-200">
                        {lang === 'ar' ? 'الأذان' : 'Adhan'}
                      </span>
                      <span className="truncate text-xs font-medium text-amber-200/60">
                        {getLocalizedCityName(settings.prayerCountry, settings.prayerCity, lang)}
                      </span>
                    </div>
                  ) : (
                    <span className={`font-mono text-[10px] tracking-wider tabular-nums ${mutedTextClass}`}>
                      {headerDateStr}
                    </span>
                  )}
                </div>

                <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5 text-[11px]">
                  {statusRingPct !== null && (
                    <svg className="h-3 w-3 -rotate-90 shrink-0" viewBox="0 0 16 16" aria-hidden="true">
                      <circle
                        cx="8"
                        cy="8"
                        r="5.5"
                        fill="none"
                        stroke={settings.statusRing === 'water' ? 'rgba(56,189,248,0.25)' : 'rgba(34,197,94,0.28)'}
                        strokeWidth="2.4"
                      />
                      <circle
                        cx="8"
                        cy="8"
                        r="5.5"
                        fill="none"
                        stroke={settings.statusRing === 'water' ? '#38BDF8' : '#22C55E'}
                        strokeWidth="2.4"
                        strokeDasharray={`${2 * Math.PI * 5.5}`}
                        strokeDashoffset={`${2 * Math.PI * 5.5 * (1 - statusRingPct / 100)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                  {settings.showDateTime !== false && (
                    <>
                      <span className="text-white/85 whitespace-nowrap">{musicHeaderDate}</span>
                      <span className="flex items-baseline gap-0.5 tabular-nums whitespace-nowrap">
                        <span className="font-bold text-white">{musicClockParts.time}</span>
                        {musicClockParts.meridiem && (
                          <span className="text-[9.5px] font-semibold text-white/85">
                            {musicClockParts.meridiem}
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </div>

                <div className="relative z-10 flex items-center gap-1.5">
                  {mode === 'shelf' && dropItems.length > 0 && !isDragOver ? (
                    <button
                      type="button"
                      data-testid="shelf-clear-all-btn"
                      onClick={() => {
                        if (shelfSelectMode && selectedShelfIds.length > 0) {
                          selectedShelfIds.forEach((id) => props.onRemoveDropItem(id));
                          setSelectedShelfIds([]);
                          setShelfSelectMode(false);
                        } else {
                          props.onClearDropItems();
                        }
                      }}
                      className="rounded-full border border-rose-500/20 bg-rose-500/18 px-3 py-0.5 text-[11px] font-medium text-rose-400 transition-colors hover:bg-rose-500/28 hover:text-rose-300"
                    >
                      {shelfSelectMode && selectedShelfIds.length > 0
                        ? lang === 'ar'
                          ? `حذف (${selectedShelfIds.length})`
                          : `Delete (${selectedShelfIds.length})`
                        : lang === 'ar'
                          ? 'مسح الكل'
                          : 'Clear all'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => props.onSetMode('notification', true)}
                      aria-label={dndActive ? 'Notifications muted (DND)' : 'Open notifications'}
                      title={dndActive ? 'Do Not Disturb is active' : 'Notifications'}
                      className={`relative rounded-full p-1 transition-colors ${subtleSurfaceClass}`}
                    >
                      {dndActive ? (
                        <BellOff className="h-3.5 w-3.5 text-indigo-300" />
                      ) : (
                        <Bell className="h-3.5 w-3.5" />
                      )}
                      {!dndActive && notifications.length > 0 && (
                        <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
                      )}
                    </button>
                  )}
                  {props.onTogglePin && (
                    <button
                      type="button"
                      data-testid="island-pin-btn"
                      aria-pressed={Boolean(props.isPinned)}
                      onClick={props.onTogglePin}
                      aria-label={
                        lang === 'ar'
                          ? props.isPinned
                            ? 'إلغاء تثبيت النوتش'
                            : 'تثبيت النوتش'
                          : props.isPinned
                            ? 'Unpin Notch'
                            : 'Pin Notch'
                      }
                      title={
                        lang === 'ar'
                          ? props.isPinned
                            ? 'إلغاء التثبيت'
                            : 'تثبيت النوتش'
                          : props.isPinned
                            ? 'Unpin Notch'
                            : 'Pin Notch'
                      }
                      className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                        props.isPinned
                          ? 'bg-sky-500/25 text-sky-300 ring-1 ring-sky-400/50'
                          : 'bg-white/8 text-white/65 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <Pin className={`h-3 w-3 ${props.isPinned ? 'fill-sky-300/35' : ''}`} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Top-right Pin icon inside Notch on Music and compact-header expanded views */}
            {props.onTogglePin && !(showDock && mode !== 'music') && (
              <button
                type="button"
                data-testid="island-pin-btn"
                aria-pressed={Boolean(props.isPinned)}
                onClick={props.onTogglePin}
                aria-label={
                  lang === 'ar'
                    ? props.isPinned
                      ? 'إلغاء تثبيت النوتش'
                      : 'تثبيت النوتش'
                    : props.isPinned
                      ? 'Unpin Notch'
                      : 'Pin Notch'
                }
                title={
                  lang === 'ar'
                    ? props.isPinned
                      ? 'إلغاء التثبيت'
                      : 'تثبيت النوتش'
                    : props.isPinned
                      ? 'Unpin Notch'
                      : 'Pin Notch'
                }
                className={`absolute top-2.5 right-3 z-20 flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                  props.isPinned
                    ? 'bg-sky-500/25 text-sky-300 ring-1 ring-sky-400/50'
                    : 'bg-white/8 text-white/65 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Pin className={`h-3 w-3 ${props.isPinned ? 'fill-sky-300/35' : ''}`} />
              </button>
            )}

            {/* FIXED-COORDINATE LEFT/RIGHT PAGE ARROWS (identical position on Music and all pages) */}
            {showDock && !isMusicSplitLyrics && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    pendingNavDirRef.current = 'prev';
                    const idx = effectiveDockItems.findIndex((d) => d.id === mode);
                    const safeIdx = idx === -1 ? 0 : idx;
                    const prev =
                      effectiveDockItems[
                        (safeIdx - 1 + effectiveDockItems.length) % effectiveDockItems.length
                      ];
                    props.onSetMode(prev.id, true);
                  }}
                  aria-label="Previous Island page"
                  className="absolute left-3.5 top-[76px] z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white/12 text-white/75 hover:bg-white/20 hover:text-white transition-all active:scale-90"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pendingNavDirRef.current = 'next';
                    const idx = effectiveDockItems.findIndex((d) => d.id === mode);
                    const safeIdx = idx === -1 ? 0 : idx;
                    const next =
                      effectiveDockItems[(safeIdx + 1) % effectiveDockItems.length];
                    props.onSetMode(next.id, true);
                  }}
                  aria-label="Next Island page"
                  className="absolute right-3.5 top-[76px] z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white/12 text-white/75 hover:bg-white/20 hover:text-white transition-all active:scale-90"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            {/* CENTER MODULE BODY */}
            <div
              className={`flex-1 flex items-center ${
                showDock && !isMusicSplitLyrics ? 'px-8' : ''
              }`}
            >
              <div className="flex-1 min-w-0 overflow-hidden flex flex-col justify-center">
              <div
                key={`view-${mode}-${mode === 'music' ? (isMusicSplitLyrics ? 'lyrics' : 'clean') : 'std'}`}
                className={viewAnimClass}
              >
              {/* 1. RESTING / HOME HUB (Screenshot 1) */}
              {mode === 'resting' && (
                <div className="space-y-3">
                  <div className="text-center font-sans text-4xl font-bold tabular-nums tracking-tight leading-none py-1">
                    {clockText}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => props.onSetMode('todo', true)}
                      className={`rounded-xl px-2.5 py-2 text-left transition-colors ${cardSurfaceClass} hover:bg-white/10`}
                    >
                      <div className="font-mono text-sm font-bold tabular-nums">
                        {remainingTodos}
                      </div>
                      <div className={`truncate text-[10px] ${mutedTextClass}`}>
                        {t.todoTasksToday}
                      </div>
                    </button>

                    <div className={`flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 ${cardSurfaceClass}`}>
                      <button
                        type="button"
                        onClick={() => props.onSetMode('music', true)}
                        className="flex min-w-0 items-center gap-1.5 text-left"
                      >
                        {!imgError[track.id] ? (
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            onError={() => setImgError((p) => ({ ...p, [track.id]: true }))}
                            className="h-7 w-7 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <Music2 className="h-4 w-4 shrink-0" style={{ color: config.accentColor }} />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-[11px] font-semibold">{track.title}</div>
                          <div className={`truncate text-[9px] ${mutedTextClass}`}>{track.artist}</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={props.onTogglePlay}
                        aria-label={isPlaying ? t.mediaPause : t.mediaPlay}
                        className={`shrink-0 rounded-full p-1 ${subtleSurfaceClass}`}
                      >
                        {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      </button>
                    </div>

                    <div className={`flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 ${cardSurfaceClass}`}>
                      <button
                        type="button"
                        onClick={() => props.onSetMode('timer', true)}
                        className="min-w-0 text-left"
                      >
                        <div className="font-mono text-xs font-bold tabular-nums">
                          {formatDuration(timerSeconds)}
                        </div>
                        <div className={`truncate text-[10px] ${mutedTextClass}`}>
                          {t.timerFocusReady}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={props.onToggleTimer}
                        aria-label={timerRunning ? t.timerPause : t.timerStart}
                        className={`shrink-0 rounded-full p-1 ${subtleSurfaceClass}`}
                      >
                        {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. MUSIC WITH SPLIT SYNCED LYRICS / CLEAN PLAYER / NOT PLAYING */}
              {mode === 'music' && (
                !hasActiveMedia ? (
                  <div
                    data-testid="music-not-playing"
                    className="flex-1 min-w-0 space-y-2 py-0.5"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl bg-white/[0.11]">
                        <Music2 className="h-6 w-6 text-white/32" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          {statusRingPct !== null && (
                            <svg className="h-3 w-3 -rotate-90 shrink-0" viewBox="0 0 16 16" aria-hidden="true">
                              <circle
                                cx="8"
                                cy="8"
                                r="5.5"
                                fill="none"
                                stroke={settings.statusRing === 'water' ? 'rgba(56,189,248,0.25)' : 'rgba(34,197,94,0.28)'}
                                strokeWidth="2.4"
                              />
                              <circle
                                cx="8"
                                cy="8"
                                r="5.5"
                                fill="none"
                                stroke={settings.statusRing === 'water' ? '#38BDF8' : '#22C55E'}
                                strokeWidth="2.4"
                                strokeDasharray={`${2 * Math.PI * 5.5}`}
                                strokeDashoffset={`${2 * Math.PI * 5.5 * (1 - statusRingPct / 100)}`}
                                strokeLinecap="round"
                              />
                            </svg>
                          )}
                          {settings.showDateTime !== false && (
                            <>
                              <span className="text-white/85 whitespace-nowrap">
                                {musicHeaderDate}
                              </span>
                              <span className="flex items-baseline gap-0.5 tabular-nums whitespace-nowrap">
                                <span className="font-bold text-white">{musicClockParts.time}</span>
                                {musicClockParts.meridiem && (
                                  <span className="text-[9.5px] font-medium text-white/80">
                                    {musicClockParts.meridiem}
                                  </span>
                                )}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="mt-1.5 truncate text-[15px] font-bold text-white leading-tight">
                          {lang === 'ar' ? 'لا يوجد تشغيل' : 'Not Playing'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-white/45">
                        00:00
                      </span>
                      <div className="h-1 flex-1 rounded-full bg-white/15" />
                      <span className="font-mono text-[11px] tabular-nums text-white/45">
                        -00:00
                      </span>
                    </div>

                    <div className="relative flex items-center justify-between min-h-[24px]">
                      <button
                        type="button"
                        data-testid="music-lyrics-toggle"
                        aria-pressed={settings.showLyrics}
                        aria-label={settings.showLyrics ? 'Hide lyrics' : 'Show lyrics'}
                        title={settings.showLyrics ? 'Hide lyrics' : 'Show lyrics'}
                        onClick={props.onToggleLyrics}
                        className={`rounded-md p-0.5 transition-colors ${
                          settings.showLyrics
                            ? 'text-white/80 hover:text-white'
                            : 'text-white/30 hover:text-white/70'
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                          <path
                            d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4.2 3.2A.5.5 0 0 1 4 19.8V5Z"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M9 8.5h1.8v2.2c0 .7-.4 1.2-1 1.4M13.5 8.5h1.8v2.2c0 .7-.4 1.2-1 1.4"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>

                      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-4">
                        <button
                          type="button"
                          onClick={props.onPrevTrack}
                          aria-label={t.mediaPrev}
                          className="text-white/30 hover:text-white/75 transition-colors"
                        >
                          <SkipBack className="h-3.5 w-3.5 fill-current" />
                        </button>
                        <button
                          type="button"
                          onClick={props.onTogglePlay}
                          aria-label={t.mediaPlay}
                          className="text-white/45 hover:text-white hover:scale-105 transition-all"
                        >
                          <Play className="h-4 w-4 fill-current translate-x-0.5" />
                        </button>
                        <button
                          type="button"
                          onClick={props.onNextTrack}
                          aria-label={t.mediaNext}
                          className="text-white/30 hover:text-white/75 transition-colors"
                        >
                          <SkipForward className="h-3.5 w-3.5 fill-current" />
                        </button>
                      </div>

                      <MusicVolumeControl
                        volume={volume}
                        isMuted={isMuted}
                        mutedTextClass={mutedTextClass}
                        onChangeVolume={props.onChangeVolume}
                        onToggleMute={props.onToggleMute}
                      />
                    </div>
                  </div>
                ) : settings.showLyrics ? (
                  <div className="grid grid-cols-12 items-center gap-3 px-0.5">
                    {/* Left Column: Art, Track, Seekbar, Solid Lyrics Bubble + Centered Transport */}
                    <div className="col-span-6 space-y-2 border-r border-white/10 pr-3 min-w-0">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {!imgError[track.id] ? (
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            onError={() => setImgError((p) => ({ ...p, [track.id]: true }))}
                            className="h-[52px] w-[52px] shrink-0 rounded-xl object-cover shadow-lg"
                          />
                        ) : (
                          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl bg-white/10">
                            <Music2 className="h-5 w-5" style={{ color: config.accentColor }} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white leading-tight">
                            {track.title}
                          </div>
                          <div className={`truncate text-[11px] ${mutedTextClass}`}>
                            {track.artist} - {track.album}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`shrink-0 font-mono text-[10px] tabular-nums ${mutedTextClass}`}>
                          {formatDuration(trackProgress)}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={track.duration}
                          value={trackProgress}
                          aria-label="Seek track progress"
                          onChange={(e) => props.onSeekTrack(Number(e.target.value))}
                          className="h-1 min-w-0 flex-1 cursor-pointer accent-white"
                        />
                        <span className={`shrink-0 font-mono text-[10px] tabular-nums ${mutedTextClass}`}>
                          -{formatDuration(Math.max(0, track.duration - trackProgress))}
                        </span>
                      </div>

                      <div className="relative flex items-center justify-between min-h-[24px]">
                        <button
                          type="button"
                          data-testid="music-lyrics-toggle"
                          aria-pressed={settings.showLyrics}
                          aria-label={settings.showLyrics ? 'Hide lyrics' : 'Show lyrics'}
                          title={settings.showLyrics ? 'Hide lyrics' : 'Show lyrics'}
                          onClick={props.onToggleLyrics}
                          className="relative z-10 rounded-md p-0.5 text-white transition-transform hover:scale-105"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                            <path
                              d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4.2 3.2A.5.5 0 0 1 4 19.8V5Z"
                              fill="currentColor"
                            />
                            <path
                              d="M9 8.5h2v2.5c0 .9-.5 1.5-1.3 1.8l-.5-.9c.4-.2.6-.5.6-.9H9V8.5Zm4.5 0h2v2.5c0 .9-.5 1.5-1.3 1.8l-.5-.9c.4-.2.6-.5.6-.9h-.8V8.5Z"
                              fill="#07090E"
                            />
                          </svg>
                        </button>

                        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3.5">
                          <button
                            type="button"
                            onClick={props.onPrevTrack}
                            aria-label={t.mediaPrev}
                            className="text-white/85 hover:text-white transition-colors"
                          >
                            <SkipBack className="h-3.5 w-3.5 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={props.onTogglePlay}
                            aria-label={isPlaying ? t.mediaPause : t.mediaPlay}
                            className="text-white hover:scale-105 transition-transform"
                          >
                            {isPlaying ? (
                              <Pause className="h-4 w-4 fill-current" />
                            ) : (
                              <Play className="h-4 w-4 fill-current translate-x-0.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={props.onNextTrack}
                            aria-label={t.mediaNext}
                            className="text-white/85 hover:text-white transition-colors"
                          >
                            <SkipForward className="h-3.5 w-3.5 fill-current" />
                          </button>
                        </div>

                        <span className="w-5 shrink-0" aria-hidden="true" />
                      </div>
                    </div>

                    {/* Right Column: Smoothly Scrolling Live Synced Lyrics */}
                    <div
                      data-testid="music-lyrics-panel"
                      className="col-span-6 relative h-[108px] overflow-hidden pl-1.5 min-w-0"
                      style={{
                        maskImage:
                          'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 82%, transparent 100%)',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 82%, transparent 100%)',
                      }}
                    >
                      <div
                        className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          transform: `translateY(${(1 - Math.max(0, activeLyricIdx)) * 28}px)`,
                        }}
                      >
                        {lyricSource.map((line, idx) => {
                          const isCurrent = idx === activeLyricIdx;
                          const isNext = idx === activeLyricIdx + 1;
                          const isPrev = idx === activeLyricIdx - 1;
                          return (
                            <button
                              key={`${track.id}-${line.time}`}
                              type="button"
                              data-lyric-idx={idx}
                              data-active={isCurrent ? 'true' : 'false'}
                              onClick={() => {
                                props.onSeekTrack(line.time);
                              }}
                              className={`flex h-[28px] w-full items-center truncate text-left transition-all duration-300 ${
                                isCurrent
                                  ? 'text-[13px] font-bold text-white opacity-100'
                                  : isNext
                                    ? 'text-[11.5px] font-semibold text-white/40 hover:text-white/70'
                                    : isPrev
                                      ? 'text-[11px] font-medium text-white/25 hover:text-white/55'
                                      : 'text-[11px] font-medium text-white/18 hover:text-white/45'
                              }`}
                            >
                              <span className="truncate">{line.text}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Clean Single-Column Music Player (Lyrics OFF — compact size matching top screenshot) */
                  <div className="group/music flex-1 min-w-0 space-y-2 py-0.5">
                      <div className="flex items-start gap-3 min-w-0">
                        {!imgError[track.id] ? (
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            onError={() => setImgError((p) => ({ ...p, [track.id]: true }))}
                            className="h-[54px] w-[54px] shrink-0 rounded-xl object-cover shadow-lg"
                          />
                        ) : (
                          <div className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl bg-white/10">
                            <Music2 className="h-6 w-6" style={{ color: config.accentColor }} />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-[11px]">
                              {statusRingPct !== null && (
                                <svg className="h-3 w-3 -rotate-90 shrink-0" viewBox="0 0 16 16" aria-hidden="true">
                                  <circle
                                    cx="8"
                                    cy="8"
                                    r="5.5"
                                    fill="none"
                                    stroke={settings.statusRing === 'water' ? 'rgba(56,189,248,0.25)' : 'rgba(34,197,94,0.28)'}
                                    strokeWidth="2.4"
                                  />
                                  <circle
                                    cx="8"
                                    cy="8"
                                    r="5.5"
                                    fill="none"
                                    stroke={settings.statusRing === 'water' ? '#38BDF8' : '#22C55E'}
                                    strokeWidth="2.4"
                                    strokeDasharray={`${2 * Math.PI * 5.5}`}
                                    strokeDashoffset={`${2 * Math.PI * 5.5 * (1 - statusRingPct / 100)}`}
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}
                              {settings.showDateTime !== false && (
                                <>
                                  <span className="text-white/85 whitespace-nowrap">
                                    {musicHeaderDate}
                                  </span>
                                  <span className="flex items-baseline gap-0.5 tabular-nums whitespace-nowrap">
                                    <span className="font-bold text-white">{musicClockParts.time}</span>
                                    {musicClockParts.meridiem && (
                                      <span className="text-[9.5px] font-medium text-white/80">
                                        {musicClockParts.meridiem}
                                      </span>
                                    )}
                                  </span>
                                </>
                              )}
                            </div>

                          </div>

                          <div className="mt-1 truncate text-sm font-bold text-white leading-tight">
                            {track.title}
                          </div>
                          <div className={`truncate text-[11px] ${mutedTextClass}`}>
                            {track.artist} - {track.album}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[11px] tabular-nums ${mutedTextClass}`}>
                          {formatDuration(trackProgress)}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={track.duration}
                          value={trackProgress}
                          aria-label="Seek track progress"
                          onChange={(e) => props.onSeekTrack(Number(e.target.value))}
                          className="h-1 flex-1 cursor-pointer accent-white"
                        />
                        <span className={`font-mono text-[11px] tabular-nums ${mutedTextClass}`}>
                          -{formatDuration(Math.max(0, track.duration - trackProgress))}
                        </span>
                      </div>

                      <div className="relative flex items-center justify-between min-h-[24px]">
                        <button
                          type="button"
                          data-testid="music-lyrics-toggle"
                          aria-pressed={settings.showLyrics}
                          aria-label={settings.showLyrics ? 'Hide lyrics' : 'Show lyrics'}
                          title={settings.showLyrics ? 'Hide lyrics' : 'Show lyrics'}
                          onClick={props.onToggleLyrics}
                          className="relative z-10 rounded-md p-0.5 text-slate-300 hover:text-white transition-colors"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                            <path
                              d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4.2 3.2A.5.5 0 0 1 4 19.8V5Z"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M9 8.5h1.8v2.2c0 .7-.4 1.2-1 1.4M13.5 8.5h1.8v2.2c0 .7-.4 1.2-1 1.4"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                            />
                          </svg>
                        </button>

                        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-4">
                          <button
                            type="button"
                            onClick={props.onPrevTrack}
                            aria-label={t.mediaPrev}
                            className="text-white/85 hover:text-white transition-colors"
                          >
                            <SkipBack className="h-3.5 w-3.5 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={props.onTogglePlay}
                            aria-label={isPlaying ? t.mediaPause : t.mediaPlay}
                            className="text-white hover:scale-105 transition-transform"
                          >
                            {isPlaying ? (
                              <Pause className="h-4 w-4 fill-current" />
                            ) : (
                              <Play className="h-4 w-4 fill-current translate-x-0.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={props.onNextTrack}
                            aria-label={t.mediaNext}
                            className="text-white/85 hover:text-white transition-colors"
                          >
                            <SkipForward className="h-3.5 w-3.5 fill-current" />
                          </button>
                        </div>

                        <MusicVolumeControl
                          volume={volume}
                          isMuted={isMuted}
                          mutedTextClass={mutedTextClass}
                          onChangeVolume={props.onChangeVolume}
                          onToggleMute={props.onToggleMute}
                        />
                      </div>
                    </div>
                )
              )}

              {/* 3. SYNCED LYRICS VIEW */}
              {mode === 'lyrics' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">
                      {track.title} — {track.artist}
                    </span>
                    <button
                      type="button"
                      onClick={props.onTogglePlay}
                      aria-label={isPlaying ? t.mediaPause : t.mediaPlay}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${subtleSurfaceClass}`}
                    >
                      {isPlaying ? t.mediaPause : t.mediaPlay}
                    </button>
                  </div>
                  <div
                    ref={lyricsListContainerRef}
                    className="max-h-[70px] space-y-1 overflow-y-auto pr-1"
                  >
                    {track.lyrics.map((line, idx) => {
                      const active = idx === activeLyricIdx;
                      return (
                        <button
                          key={line.time}
                          type="button"
                          data-lyric-idx={idx}
                          onClick={() => {
                            props.onSeekTrack(line.time);
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1 text-left transition-colors ${
                            active
                              ? 'bg-white/12 font-semibold text-white'
                              : `${mutedTextClass} hover:bg-white/6`
                          }`}
                        >
                          <span className="truncate text-xs">{line.text}</span>
                          <span className="font-mono text-[10px] tabular-nums shrink-0">
                            {formatDuration(line.time)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. POMODORO FOCUS TIMER (Full Focus / Short break / Long break round states) */}
              {mode === 'downloads' && props.downloads && props.downloads.length > 0 && (
                <div className="flex flex-col gap-2 pb-1">
                  <DownloadsPanel
                    items={props.downloads}
                    expanded
                    lang={lang}
                    accentColor={config.accentColor}
                    onToggleExpand={() => {}}
                  />
                </div>
              )}

              {mode === 'performance' && props.performance && (
                <div className="flex flex-col gap-2 pb-1">
                  <PerformancePanel
                    snapshot={props.performance}
                    expanded
                    lang={lang}
                    accentColor={config.accentColor}
                    onToggleExpand={() => {}}
                  />
                  <p className="text-[10px] leading-tight text-white/40">
                    {lang === 'ar'
                      ? 'بيانات حية من الجهاز أثناء تشغيل اللعبة'
                      : 'Live device readings while a game is running'}
                  </p>
                </div>
              )}

              {mode === 'timer' && (() => {
                const phaseMeta = getPomodoroPhaseMeta(pomoPhase, {
                  focusMin: settings.pomodoroFocusMin,
                  shortMin: settings.pomodoroShortBreakMin,
                  longMin: settings.pomodoroLongBreakMin,
                });
                const targetMinutes = phaseMeta.targetMinutes;
                const targetTotalSec = Math.max(60, targetMinutes * 60);
                const progressPct = Math.min(
                  100,
                  Math.max(0, Math.round(((targetTotalSec - timerSeconds) / targetTotalSec) * 100)),
                );
                const totalRoundMinutes =
                  settings.pomodoroFocusMin * 4 +
                  settings.pomodoroShortBreakMin * 3 +
                  settings.pomodoroLongBreakMin;
                const totalHours = Math.floor(totalRoundMinutes / 60);
                const remMins = totalRoundMinutes % 60;
                const roundSummary =
                  totalHours > 0 ? `${totalHours} h ${remMins} min · 4 sessions` : `${remMins} min · 4 sessions`;

                const readyColorClass =
                  pomoPhase.kind === 'short'
                    ? 'text-[#34D399]'
                    : pomoPhase.kind === 'long'
                      ? 'text-[#F472B6]'
                      : 'text-violet-400';

                const progressBarGradient =
                  pomoPhase.kind === 'short'
                    ? 'bg-gradient-to-r from-[#22D3EE] to-[#34D399]'
                    : pomoPhase.kind === 'long'
                      ? 'bg-gradient-to-r from-[#FDBA74] to-[#F472B6]'
                      : 'bg-gradient-to-r from-[#818CF8] to-[#8B5CF6]';

                const startBtnStyle =
                  pomoPhase.kind === 'short'
                    ? 'bg-gradient-to-r from-[#22D3EE] to-[#34D399] text-slate-950 font-bold hover:brightness-105'
                    : pomoPhase.kind === 'long'
                      ? 'bg-gradient-to-r from-[#FDBA74] to-[#F472B6] text-slate-950 font-bold hover:brightness-105'
                      : 'bg-gradient-to-r from-[#818CF8] to-[#8B5CF6] text-white font-semibold hover:brightness-110';

                const selectPhase = (nextPhase: PomodoroPhaseState) => {
                  setPomoPhase(nextPhase);
                  const nextMeta = getPomodoroPhaseMeta(nextPhase, {
                    focusMin: settings.pomodoroFocusMin,
                    shortMin: settings.pomodoroShortBreakMin,
                    longMin: settings.pomodoroLongBreakMin,
                  });
                  props.onResetTimer(nextMeta.targetMinutes * 60);
                };

                return (
                  <div className="grid grid-cols-12 items-center gap-3 py-0.5">
                    <div className="col-span-5 space-y-1 border-r border-white/10 pr-2.5">
                      <div
                        data-testid="pomo-phase-title"
                        className="text-[10px] text-white/55"
                      >
                        {phaseMeta.title}
                      </div>
                      <div
                        data-testid="island-timer-readout"
                        className="text-[26px] font-bold tabular-nums tracking-tight leading-none text-white"
                      >
                        {formatDuration(timerSeconds)}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span className="font-semibold text-white">{targetMinutes} min</span>
                        <span
                          data-testid="pomo-status-label"
                          className={`font-medium ${readyColorClass}`}
                        >
                          {timerRunning ? 'Running' : timerSeconds === 0 ? 'Done' : 'Ready'}
                        </span>
                      </div>
                      <div className="pt-0.5">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${progressBarGradient}`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="col-span-7 space-y-2.5 pl-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-white/55">This round</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid="pomo-start-btn"
                            onClick={props.onToggleTimer}
                            className={`rounded-full px-3.5 py-0.5 text-[11px] transition-all whitespace-nowrap ${startBtnStyle}`}
                          >
                            {timerRunning ? t.timerPause : 'Start'}
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onResetTimer(targetMinutes * 60)}
                            aria-label="Reset Pomodoro timer"
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20 hover:text-white transition-colors"
                          >
                            <RotateCcw className="h-3 w-3" />
                          </button>
                          {props.onCompletePomodoroPhase && (
                            <button
                              type="button"
                              data-testid="pomo-finish-now-btn"
                              onClick={() => props.onCompletePomodoroPhase?.()}
                              aria-label="Finish current session"
                              title="Finish current session"
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-emerald-500/25 hover:text-emerald-300 transition-colors"
                            >
                              <SkipForward className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          {([1, 2, 3, 4] as const).map((step, idx) => {
                            const barFilled = step <= phaseMeta.filledBars;
                            const labelActive = phaseMeta.activeLabel === String(step);
                            const dotActive =
                              idx < 3 &&
                              ((pomoPhase.kind === 'short' && pomoPhase.session === step) ||
                                step <= phaseMeta.filledDots);
                            const dotFilled = idx < 3 && step <= phaseMeta.filledDots;
                            return (
                              <React.Fragment key={step}>
                                <button
                                  type="button"
                                  data-testid={`pomo-step-${step}`}
                                  onClick={() => {
                                    if (step < 4 && pomoPhase.kind === 'focus' && pomoPhase.session === step) {
                                      selectPhase({ kind: 'short', session: step });
                                    } else {
                                      selectPhase({ kind: 'focus', session: step });
                                    }
                                  }}
                                  aria-label={`Session ${step} of 4`}
                                  className="flex flex-1 flex-col items-center gap-1 focus-visible:outline-none"
                                >
                                  <span className="relative flex h-1.5 w-full items-center rounded-full bg-white/12">
                                    <span
                                      className={`h-full rounded-full transition-all ${
                                        barFilled
                                          ? 'w-full bg-gradient-to-r from-[#6366F1] to-[#A855F7]'
                                          : labelActive
                                            ? 'bg-[#A855F7]'
                                            : 'w-0'
                                      }`}
                                      style={
                                        !barFilled && labelActive
                                          ? { width: `${Math.max(18, progressPct)}%` }
                                          : undefined
                                      }
                                    />
                                    {!barFilled && labelActive && pomoPhase.kind === 'focus' && (
                                      <>
                                        <span
                                          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[#A855F7]/55 blur-[2px]"
                                          style={{ left: `${Math.max(18, progressPct)}%` }}
                                        />
                                        <span
                                          className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_#C084FC]"
                                          style={{ left: `${Math.max(18, progressPct)}%` }}
                                        />
                                      </>
                                    )}
                                  </span>
                                  <span
                                    className={`text-[10px] tabular-nums ${
                                      labelActive ? 'font-bold text-white' : 'text-white/45'
                                    }`}
                                  >
                                    {step}
                                  </span>
                                </button>
                                {idx < 3 && (
                                  <button
                                    type="button"
                                    data-testid={`pomo-break-dot-${step}`}
                                    onClick={() => selectPhase({ kind: 'short', session: step })}
                                    aria-label={`Short break ${step} of 4`}
                                    title={`Short break ${step} of 4`}
                                    className={`mb-3.5 h-1.5 w-1.5 shrink-0 rounded-full transition-all ${
                                      dotFilled
                                        ? 'bg-[#2DD4BF]'
                                        : dotActive
                                          ? 'bg-[#2DD4BF]/65 ring-2 ring-[#2DD4BF]/30'
                                          : 'bg-white/25 hover:bg-white/55'
                                    }`}
                                  />
                                )}
                              </React.Fragment>
                            );
                          })}
                          <button
                            type="button"
                            data-testid="pomo-step-long"
                            onClick={() => selectPhase({ kind: 'long', session: 4 })}
                            aria-label="Long break"
                            className="flex flex-1 flex-col items-center gap-1 focus-visible:outline-none"
                          >
                            <span
                              className={`h-1.5 w-full rounded-full transition-all ${
                                pomoPhase.kind === 'long'
                                  ? 'bg-white/25'
                                  : 'bg-white/12 hover:bg-white/25'
                              }`}
                            />
                            <span
                              className={`text-[10px] tabular-nums ${
                                phaseMeta.activeLabel === 'long' ? 'font-bold text-white' : 'text-white/45'
                              }`}
                            >
                              Long
                            </span>
                          </button>
                        </div>
                        <div className="text-[10px] text-white/45">{roundSummary}</div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 5. NOTIFICATION */}
              {mode === 'notification' && (
                activeNotif ? (
                  activeNotif.app === 'Prayer' ? (
                    <div
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      className="space-y-1.5"
                      data-testid="expanded-adhan-message"
                    >
                      <div
                        data-testid="expanded-notification-card"
                        className="rounded-xl border border-amber-400/25 bg-gradient-to-br from-amber-500/[0.15] via-amber-950/[0.22] to-white/[0.03] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-sm">
                              <Moon className="h-3 w-3" />
                            </span>
                            <span>
                              {lang === 'ar' && activeNotif.senderAr
                                ? activeNotif.senderAr
                                : activeNotif.sender || activeNotif.app}
                            </span>
                            {activeNotif.timeLabel !== '10m' && (
                              <span className="rounded-md bg-amber-400/15 px-1.5 py-[1px] text-[10px] font-medium text-amber-200">
                                {lang === 'ar' ? 'حيّ على الصلاة' : 'Prayer Time'}
                              </span>
                            )}
                          </span>
                          <span dir="ltr" className="font-mono text-[11px] font-medium text-amber-200/80">
                            {activeNotif.timeLabel}
                          </span>
                        </div>
                        <div className="mt-1 truncate text-[13.5px] font-bold text-white">
                          {lang === 'ar' ? activeNotif.titleAr : activeNotif.titleEn}
                        </div>
                        <p className="mt-0.5 truncate text-[11.5px] text-amber-100/80">
                          {lang === 'ar' ? activeNotif.bodyAr : activeNotif.bodyEn}
                        </p>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        {props.onOpenNotificationApp && (
                          <button
                            type="button"
                            data-testid="expanded-notification-open-app"
                            onClick={() => props.onOpenNotificationApp?.(activeNotif)}
                            className={`rounded-lg px-3 py-1 text-xs font-medium ${subtleSurfaceClass}`}
                          >
                            {lang === 'ar' ? 'مواقيت الصلاة' : 'Prayer Times'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={props.onDismissNotification}
                          className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
                        >
                          {lang === 'ar' ? 'حسناً' : 'Got it'}
                        </button>
                      </div>
                    </div>
                  ) : (() => {
                    const notifCategory = resolveNotificationCategory(activeNotif.app);
                    const isPrivateChannel = notifCategory === 'message' || notifCategory === 'mail';
                    const displaySender =
                      lang === 'ar' && activeNotif.senderAr
                        ? activeNotif.senderAr
                        : activeNotif.sender || activeNotif.app;
                    const openLabel =
                      notifCategory === 'water'
                        ? lang === 'ar' ? 'فتح المياه' : 'Open Water'
                        : notifCategory === 'timer'
                          ? lang === 'ar' ? 'فتح بومودورو' : 'Open Timer'
                          : notifCategory === 'todo'
                            ? lang === 'ar' ? 'فتح المهام' : 'Open To-do'
                            : notifCategory === 'calendar'
                              ? lang === 'ar' ? 'فتح التقويم' : 'Open Calendar'
                              : lang === 'ar' ? 'فتح التطبيق' : 'Open App';
                    return (
                      <div
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        className="space-y-1.5"
                        data-testid="expanded-notification-card"
                        data-notif-category={notifCategory}
                      >
                        <div className={`rounded-xl px-3 py-2 ${cardSurfaceClass}`}>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                              {renderNotifBadge(notifCategory, 'expanded')}
                              <span style={{ color: config.accentColor }}>{displaySender}</span>
                            </span>
                            <span dir="ltr" className={`font-mono ${mutedTextClass}`}>
                              {activeNotif.timeLabel}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-semibold">
                            {lang === 'ar' ? activeNotif.titleAr : activeNotif.titleEn}
                          </div>
                          <p className={`mt-0.5 text-xs ${mutedTextClass}`}>
                            {!isPrivateChannel || settings.showMessagePreview
                              ? lang === 'ar'
                                ? activeNotif.bodyAr
                                : activeNotif.bodyEn
                              : t.privateNotifBody}
                          </p>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          {props.onOpenNotificationApp && (
                            <button
                              type="button"
                              data-testid="expanded-notification-open-app"
                              onClick={() => props.onOpenNotificationApp?.(activeNotif)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${subtleSurfaceClass}`}
                            >
                              {openLabel}
                            </button>
                          )}
                          {notifications.length > 1 && (
                            <button
                              type="button"
                              onClick={props.onNextNotification}
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${subtleSurfaceClass}`}
                            >
                              {t.notifNext}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={props.onDismissNotification}
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-950"
                            style={{ backgroundColor: config.accentColor }}
                          >
                            {t.notifDismiss}
                          </button>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div
                    data-testid="notification-empty-state"
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-5 text-center"
                  >
                    <Bell className="h-5 w-5 text-white/40" />
                    <span className="text-xs font-medium text-white/75">
                      {lang === 'ar' ? 'لا توجد إشعارات جديدة' : 'No new notifications'}
                    </span>
                    <span className="text-[10px] text-white/45">
                      {lang === 'ar' ? 'تم إخفاء كل الرسائل' : 'All caught up'}
                    </span>
                  </div>
                )
              )}

              {/* 5b. ADHAN MODE (Visual Call-to-Prayer Animation) */}
              {mode === 'adhan' && (() => {
                const currentAdhan = props.activeAdhanPrayer ?? nextPrayerInfo.next;
                const adhanTime12 = formatTime24To12(currentAdhan.time);
                const cityDisplay = getLocalizedCityName(
                  settings.prayerCountry,
                  settings.prayerCity,
                  lang,
                );
                return (
                  <div
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    data-testid="adhan-expanded-view"
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/[0.12] via-amber-950/[0.18] to-white/[0.02] px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/35 bg-gradient-to-br from-amber-400/30 to-amber-600/20 text-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.28)]">
                          <Moon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-amber-300/85 uppercase">
                            <span>{lang === 'ar' ? 'الله أكبر' : 'Allahu Akbar'}</span>
                            <span>·</span>
                            <span dir="ltr" className="font-mono tabular-nums">
                              {adhanTime12}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-baseline gap-1.5">
                            <span
                              data-testid="adhan-prayer-name"
                              className="adhan-prayer-glow truncate text-[20px] font-bold leading-tight tracking-tight text-amber-50"
                            >
                              {lang === 'ar'
                                ? `أذان ${currentAdhan.nameAr}`
                                : `${currentAdhan.nameEn} Adhan`}
                            </span>
                            <span className="shrink-0 text-[11px] font-medium text-amber-200/75">
                              {lang === 'ar' ? 'حان وقت الصلاة' : 'Prayer time'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        data-testid="adhan-sound-waves"
                        className={`flex h-9 shrink-0 items-end gap-[3px] px-1 transition-opacity ${
                          adhanMuted ? 'opacity-30' : 'opacity-100'
                        }`}
                        aria-hidden="true"
                      >
                        {[8, 15, 23, 30, 34, 27, 19, 13, 8].map((h, idx) => (
                          <span
                            key={idx}
                            className={`${
                              adhanMuted ? '' : 'eq-bar-anim '
                            }w-[2.5px] rounded-full bg-gradient-to-t from-amber-500 via-amber-300 to-amber-100 shadow-[0_0_8px_rgba(251,191,36,0.35)]`}
                            style={{
                              height: `${adhanMuted ? 5 : h}px`,
                              animationDelay: `${idx * 95}ms`,
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <span className="truncate text-[11px] text-amber-200/70">
                        {lang === 'ar'
                          ? `حيّ على الصلاة · ${cityDisplay}`
                          : `Call to prayer · ${cityDisplay}`}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleToggleAdhanMute}
                          aria-label={
                            adhanMuted
                              ? lang === 'ar'
                                ? 'تشغيل صوت الأذان'
                                : 'Unmute Adhan'
                              : lang === 'ar'
                                ? 'كتم صوت الأذان'
                                : 'Mute Adhan'
                          }
                          title={
                            adhanMuted
                              ? lang === 'ar'
                                ? 'تشغيل صوت الأذان'
                                : 'Unmute Adhan'
                              : lang === 'ar'
                                ? 'كتم صوت الأذان'
                                : 'Mute Adhan'
                          }
                          className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
                            adhanMuted
                              ? 'bg-white/10 text-white/55 hover:bg-white/20 hover:text-white'
                              : 'bg-amber-400/20 text-amber-200 hover:bg-amber-400/35 hover:text-white'
                          }`}
                        >
                          {adhanMuted ? (
                            <VolumeX className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          data-testid="adhan-open-prayer-schedule"
                          onClick={() => props.onSetMode('prayer', true)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${subtleSurfaceClass}`}
                        >
                          {lang === 'ar' ? 'مواقيت الصلاة' : 'Prayer Times'}
                        </button>
                        <button
                          type="button"
                          data-testid="adhan-dismiss-btn"
                          onClick={() =>
                            props.onDismissAdhan
                              ? props.onDismissAdhan()
                              : props.onSetMode('resting', false)
                          }
                          className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-300"
                        >
                          {lang === 'ar' ? 'حسناً' : 'Dismiss'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 6. PRAYER TIMES */}
              {mode === 'prayer' && (() => {
                const prayerProgress = computePrayerProgressFraction(now, adjustedPrayerSchedule);
                const sunT = computeSolarSunProgress(now, adjustedPrayerSchedule);
                const sunPt = computeSolarArcPoint(sunT);
                const arcPoints = adjustedPrayerSchedule.map((p, idx) => ({
                  item: p,
                  isNext: p.id === nextPrayerInfo.next.id,
                  ...computeSolarArcPoint(SOLAR_ARC_SLOTS[idx] ?? 0.5),
                }));
                return (
                  <div className="grid grid-cols-12 items-center gap-3 py-0.5">
                    <div className="col-span-5 space-y-1 border-r border-white/12 pr-3">
                      <div className="flex items-center gap-1.5 text-[11px] leading-tight">
                        <span className="text-white/55">
                          {lang === 'ar' ? 'القادمة' : 'Next'}
                        </span>
                        {settings.prayerCity && (
                          <span className="truncate font-medium text-sky-400/90">
                            {settings.prayerCity}
                          </span>
                        )}
                      </div>
                      <div
                        data-testid="prayer-next-name"
                        className="truncate text-[22px] font-bold leading-tight tracking-tight text-white"
                      >
                        {lang === 'ar' ? nextPrayerInfo.next.nameAr : nextPrayerInfo.next.nameEn}
                      </div>
                      <div className="flex items-baseline gap-1.5 text-[11px] tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-white">
                          {formatTime24To12(nextPrayerInfo.next.time)}
                        </span>
                        <span className="font-medium text-sky-400">
                          {formatPrayerRemainingShort(nextPrayerInfo.remainingSeconds, lang)}
                        </span>
                      </div>
                      <div className="pt-0.5 space-y-0.5">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] via-[#3B82F6] to-[#6366F1] transition-all duration-500"
                            style={{ width: `${Math.round(prayerProgress * 100)}%` }}
                          />
                        </div>
                        <div className="truncate text-[9px] text-white/45">
                          {settings.prayerMethod}
                        </div>
                      </div>
                    </div>

                    <div className="col-span-7 flex flex-col justify-between gap-1 pl-0.5">
                      <svg
                        viewBox="0 0 210 56"
                        data-testid="prayer-solar-graph"
                        className="h-[54px] w-full overflow-visible"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="prayerArcStroke" x1="0%" y1="50%" x2="100%" y2="50%">
                            <stop offset="0%" stopColor="#38BDF8" />
                            <stop offset="32%" stopColor="#2563EB" />
                            <stop offset="68%" stopColor="#6366F1" />
                            <stop offset="100%" stopColor="#A78BFA" />
                          </linearGradient>
                          <linearGradient id="prayerArcArea" x1="50%" y1="0%" x2="50%" y2="100%">
                            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.46" />
                            <stop offset="45%" stopColor="#1D4ED8" stopOpacity="0.24" />
                            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.02" />
                          </linearGradient>
                          <radialGradient id="prayerSunGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                            <stop offset="32%" stopColor="#FEF08A" stopOpacity="0.95" />
                            <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.38" />
                            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                          </radialGradient>
                          <filter id="prayerArcBlur" x="-20%" y="-40%" width="140%" height="180%">
                            <feGaussianBlur stdDeviation="2.4" />
                          </filter>
                          {/* Strictly clip luminous color & dome fill behind the moving sun */}
                          <clipPath id="prayerSunTrailClip">
                            <rect x="0" y="-12" width={sunPt.x} height="74" />
                          </clipPath>
                        </defs>

                        {/* Horizon baseline */}
                        <line
                          x1="6"
                          y1="48"
                          x2="204"
                          y2="48"
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="1"
                        />

                        {/* Subtle unlit track ahead of the sun */}
                        <path
                          d="M 14 48 Q 105 -6 196 48"
                          fill="none"
                          stroke="rgba(255,255,255,0.15)"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />

                        {/* Luminous trail & shaded dome ONLY behind the sun */}
                        <g clipPath="url(#prayerSunTrailClip)">
                          <path
                            d="M 14 48 Q 105 -6 196 48 Z"
                            fill="url(#prayerArcArea)"
                          />
                          <path
                            d="M 14 48 Q 105 -6 196 48"
                            fill="none"
                            stroke="url(#prayerArcStroke)"
                            strokeWidth="4.2"
                            strokeLinecap="round"
                            opacity="0.34"
                            filter="url(#prayerArcBlur)"
                          />
                          <path
                            d="M 14 48 Q 105 -6 196 48"
                            fill="none"
                            stroke="url(#prayerArcStroke)"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                          />
                        </g>

                        {/* Prayer nodes: bright behind the sun, subtle ahead of the sun */}
                        {arcPoints.map((pt) => {
                          const isPassed = pt.x <= sunPt.x + 1;
                          return (
                            <g key={`arc-${pt.item.id}`}>
                              {isPassed && (
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r="4.2"
                                  fill="rgba(186, 230, 253, 0.22)"
                                />
                              )}
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={isPassed ? '2.4' : '2'}
                                fill={isPassed ? '#E0F2FE' : 'rgba(255,255,255,0.28)'}
                              />
                            </g>
                          );
                        })}

                        {/* Glowing golden sun orb moving dynamically along the arc */}
                        <g data-testid="prayer-sun-orb">
                          <circle
                            cx={sunPt.x}
                            cy={sunPt.y}
                            r="15"
                            fill="none"
                            stroke="rgba(254, 240, 138, 0.22)"
                            strokeWidth="0.9"
                          />
                          <circle cx={sunPt.x} cy={sunPt.y} r="11.5" fill="url(#prayerSunGlow)" />
                          <circle cx={sunPt.x} cy={sunPt.y} r="3.6" fill="#FFFFFF" />
                        </g>
                      </svg>

                      <div className="grid grid-cols-5 text-center">
                        {adjustedPrayerSchedule.map((p: PrayerTimeItem) => {
                          const isNext = p.id === nextPrayerInfo.next.id;
                          const time12 = splitClock12Parts(formatTime24To12(p.time));
                          return (
                            <div key={p.id} className="min-w-0">
                              <div
                                className={`truncate text-[9px] tracking-tight leading-tight ${
                                  isNext ? 'font-bold text-white' : 'text-white/55'
                                }`}
                              >
                                {lang === 'ar' ? p.nameAr : p.nameEn}
                              </div>
                              <div
                                className={`mt-0.5 font-mono text-[8.5px] tracking-tighter tabular-nums leading-tight whitespace-nowrap ${
                                  isNext ? 'font-bold text-white' : 'text-white/50'
                                }`}
                              >
                                {time12.time}
                                <span className="ml-0.5 text-[6.5px] font-sans opacity-75">
                                  {time12.meridiem}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 7. WATER HYDRATION TRACKER (Matches reference Water Reminder screenshot + Liters) */}
              {mode === 'water' && (() => {
                const arcRadius = 29;
                const arcCircumference = 2 * Math.PI * arcRadius;
                const gaugeSpan = arcCircumference * 0.72;
                const filledSpan = (hydration.percent / 100) * gaugeSpan;
                return (
                  <div className="grid grid-cols-12 items-center gap-2.5 py-0.5">
                    <div className="col-span-8 space-y-1.5 border-r border-white/10 pr-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-1">
                          <span
                            data-testid="water-liters-readout"
                            className="text-xl font-bold tabular-nums leading-none text-white"
                          >
                            {formatLiters(waterMl)}
                          </span>
                          <span className="text-[11px] tabular-nums text-white/55">
                            / {formatLiters(settings.waterDailyGoalMl)}
                          </span>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.waterReminders}
                          aria-label="Toggle water reminders"
                          onClick={props.onToggleWaterReminders}
                          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                            settings.waterReminders ? 'bg-sky-500/80' : 'bg-white/15'
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full bg-white text-slate-900 shadow transition-transform ${
                              settings.waterReminders ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          >
                            <Bell className="h-2.5 w-2.5" />
                          </span>
                        </button>
                      </div>

                      <div className="text-[10px] text-white/55">
                        Today · {hydration.percent}% ·{' '}
                        {settings.waterReminders ? 'Reminders on' : 'Reminders off'}
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-sky-400 transition-all duration-300"
                          style={{ width: `${hydration.percent}%` }}
                        />
                      </div>

                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => props.onAddWater(settings.waterBottleMl)}
                          className="flex items-center gap-1 rounded-full bg-sky-500/20 border border-sky-400/25 px-2.5 py-0.5 text-[11px] font-medium text-sky-300 hover:bg-sky-500/30 whitespace-nowrap transition-colors"
                        >
                          <Droplets className="h-3 w-3" />
                          <span>Drink</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => props.onOpenSettings('water')}
                          className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/90 hover:bg-white/18 whitespace-nowrap transition-colors"
                        >
                          <SlidersHorizontal className="h-3 w-3" />
                          <span>Settings</span>
                        </button>
                        <button
                          type="button"
                          onClick={props.onResetWater}
                          aria-label={t.waterReset}
                          title={t.waterReset}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-white/8 text-white/60 hover:bg-white/16 hover:text-white transition-colors"
                        >
                          <RotateCcw className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    </div>

                    <div className="col-span-4 relative flex items-center justify-center">
                      <div className="relative flex h-20 w-20 items-center justify-center">
                        <svg className="h-20 w-20 rotate-[140deg]" viewBox="0 0 80 80" aria-hidden="true">
                          <circle
                            cx="40"
                            cy="40"
                            r={arcRadius}
                            fill="none"
                            stroke="rgba(255,255,255,0.14)"
                            strokeWidth="5"
                            strokeDasharray={`${gaugeSpan} ${arcCircumference}`}
                            strokeLinecap="round"
                          />
                          <circle
                            cx="40"
                            cy="40"
                            r={arcRadius}
                            fill="none"
                            stroke="#38BDF8"
                            strokeWidth="5"
                            strokeDasharray={`${filledSpan} ${arcCircumference}`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-bold tabular-nums leading-none text-white">
                            {hydration.percent}
                          </span>
                          <span className="mt-0.5 flex items-center gap-0.5 text-[10px] text-white/75">
                            <Droplets className="h-2.5 w-2.5 text-sky-400" />%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 8. FILE SHELF (Luminous Release-to-add dropzone + minimal Windows 11 folder/file grid) */}
              {mode === 'shelf' && (
                <div className="space-y-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      props.onDropFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />

                  {dropItems.length === 0 || isDragOver ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      data-testid="shelf-drop-zone"
                      className={`relative flex h-[94px] w-full flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border-[1.5px] border-dashed px-4 text-center transition-all ${
                        isDragOver
                          ? 'border-white/75 shadow-[inset_0_0_32px_rgba(148,163,184,0.28)]'
                          : 'border-white/40 hover:border-white/60'
                      }`}
                      style={{
                        background:
                          isDragOver
                            ? 'radial-gradient(ellipse 68% 82% at 50% 48%, rgba(186,200,224,0.34) 0%, rgba(100,116,139,0.14) 48%, rgba(15,23,42,0.12) 100%)'
                            : 'radial-gradient(ellipse 60% 78% at 50% 48%, rgba(148,163,184,0.24) 0%, rgba(100,116,139,0.08) 52%, rgba(15,23,42,0.04) 100%)',
                      }}
                    >
                      <svg
                        className="h-8 w-8 shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
                        viewBox="0 0 32 32"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M16 4V13M16 13L12.5 9.5M16 13L19.5 9.5"
                          stroke="#F4F4F5"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M8.4 15.5C8.75 14.55 9.65 13.9 10.65 13.9H21.35C22.35 13.9 23.25 14.55 23.6 15.5L25.4 20.4H6.6L8.4 15.5Z"
                          fill="#9CA3AF"
                        />
                        <path
                          d="M6.4 20.4H11.6C12.1 20.4 12.5 20.75 12.7 21.2C13.05 22 13.85 22.5 14.8 22.5H17.2C18.15 22.5 18.95 22 19.3 21.2C19.5 20.75 19.9 20.4 20.4 20.4H25.6C26.15 20.4 26.6 20.85 26.6 21.4V25.2C26.6 26.55 25.55 27.6 24.2 27.6H7.8C6.45 27.6 5.4 26.55 5.4 25.2V21.4C5.4 20.85 5.85 20.4 6.4 20.4Z"
                          fill="#F4F4F5"
                        />
                      </svg>
                      <span className="text-[13px] font-medium leading-tight tracking-tight text-white/95">
                        {isDragOver
                          ? lang === 'ar'
                            ? 'أفلت للإضافة'
                            : 'Release to add'
                          : lang === 'ar'
                            ? 'أفلت الملفات هنا للإضافة'
                            : 'Release to add'}
                      </span>
                    </button>
                  ) : (
                    <div
                      data-testid="shelf-items-grid"
                      onClick={(e) => {
                        if (e.target === e.currentTarget) {
                          fileInputRef.current?.click();
                        }
                      }}
                      className="flex h-[94px] items-center gap-3 overflow-x-auto px-1.5 pt-1"
                    >
                      {dropItems.map((item) => {
                        const isFolder =
                          item.kind === 'folder' ||
                          (!item.name.includes('.') && item.kind !== 'note');
                        const extMatch = item.name.match(/\.([a-z0-9]+)$/i);
                        const extLabel = (extMatch?.[1] || 'FILE').toUpperCase().slice(0, 4);
                        const typeLabel = getShelfItemTypeLabel(item, lang);
                        const isSelected = selectedShelfIds.includes(item.id);

                        return (
                          <div
                            key={item.id}
                            data-testid="shelf-item-tile"
                            draggable={!shelfSelectMode}
                            onDragStart={(e) => {
                              e.dataTransfer?.setData('text/plain', item.content || item.name);
                            }}
                            onClick={() => {
                              if (shelfSelectMode) {
                                setSelectedShelfIds((prev) =>
                                  prev.includes(item.id)
                                    ? prev.filter((id) => id !== item.id)
                                    : [...prev, item.id],
                                );
                              } else {
                                handleCopyText(item.id, item.content || item.name);
                              }
                            }}
                            className={`group/tile relative flex w-[74px] shrink-0 cursor-pointer flex-col items-center rounded-xl px-1.5 py-1.5 text-center transition-colors ${
                              isSelected
                                ? 'bg-sky-500/20 ring-1 ring-sky-400/60'
                                : 'hover:bg-white/[0.06]'
                            }`}
                          >
                            {shelfSelectMode ? (
                              <span
                                className={`absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full border text-white transition-colors ${
                                  isSelected
                                    ? 'border-sky-400 bg-sky-500'
                                    : 'border-white/35 bg-black/50'
                                }`}
                              >
                                {isSelected && <Check className="h-2.5 w-2.5" />}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  props.onRemoveDropItem(item.id);
                                }}
                                aria-label={`Remove ${item.name}`}
                                title="Remove"
                                className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-white/70 opacity-0 transition-opacity hover:bg-rose-500/80 hover:text-white group-hover/tile:opacity-100"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            )}

                            {isFolder ? (
                              /* Glossy Windows 11 Yellow Folder SVG icon with peeking document */
                              <svg
                                className="mb-1 h-11 w-12 shrink-0 drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)]"
                                viewBox="0 0 48 42"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="M4 9C4 6.79 5.79 5 8 5H17.5C18.8 5 20.02 5.63 20.77 6.7L22.2 8.75C22.58 9.28 23.19 9.6 23.84 9.6H40C42.21 9.6 44 11.39 44 13.6V34C44 36.21 42.21 38 40 38H8C5.79 38 4 36.21 4 34V9Z"
                                  fill="#E5A00D"
                                />
                                {/* Peeking paper sheet inside folder */}
                                <rect x="15" y="10.5" width="18" height="16" rx="2" fill="#F8FAFC" />
                                <rect x="15" y="20" width="6" height="5" rx="1" fill="#EF4444" />
                                <rect x="18" y="13.5" width="11" height="1.6" rx="0.8" fill="#CBD5E1" />
                                <rect x="18" y="16.8" width="9" height="1.6" rx="0.8" fill="#CBD5E1" />
                                {/* Front glossy yellow folder flap */}
                                <path
                                  d="M4 17.5C4 16.12 5.12 15 6.5 15H17.6C18.55 15 19.44 15.46 20 16.24L21.1 17.76C21.66 18.54 22.55 19 23.5 19H41.5C42.88 19 44 20.12 44 21.5V34C44 36.21 42.21 38 40 38H8C5.79 38 4 36.21 4 34V17.5Z"
                                  fill="url(#win11-folder-grad)"
                                />
                                <defs>
                                  <linearGradient
                                    id="win11-folder-grad"
                                    x1="24"
                                    y1="15"
                                    x2="24"
                                    y2="38"
                                    gradientUnits="userSpaceOnUse"
                                  >
                                    <stop stopColor="#FFE17D" />
                                    <stop offset="0.55" stopColor="#FACC43" />
                                    <stop offset="1" stopColor="#EAB308" />
                                  </linearGradient>
                                </defs>
                              </svg>
                            ) : (
                              /* Glossy Windows 11 Document/File SVG icon */
                              <div className="relative mb-1 flex h-11 w-10 shrink-0 items-center justify-center drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)]">
                                <svg className="h-11 w-10" viewBox="0 0 40 44" fill="none" aria-hidden="true">
                                  <path
                                    d="M6 4C6 2.34 7.34 1 9 1H24.6C25.4 1 26.16 1.32 26.72 1.88L35.12 10.28C35.68 10.84 36 11.6 36 12.4V39C36 40.66 34.66 42 33 42H9C7.34 42 6 40.66 6 39V4Z"
                                    fill="url(#win11-file-grad)"
                                  />
                                  <path
                                    d="M25 1.5V9.5C25 10.88 26.12 12 27.5 12H35.5"
                                    fill="#CBD5E1"
                                  />
                                  <rect x="11" y="18" width="18" height="2" rx="1" fill="#94A3B8" />
                                  <rect x="11" y="23" width="14" height="2" rx="1" fill="#CBD5E1" />
                                  <defs>
                                    <linearGradient
                                      id="win11-file-grad"
                                      x1="21"
                                      y1="1"
                                      x2="21"
                                      y2="42"
                                      gradientUnits="userSpaceOnUse"
                                    >
                                      <stop stopColor="#FFFFFF" />
                                      <stop offset="1" stopColor="#E2E8F0" />
                                    </linearGradient>
                                  </defs>
                                </svg>
                                <span className="absolute bottom-1.5 rounded bg-sky-600 px-1 py-[1px] font-mono text-[8px] font-bold tracking-tight text-white shadow-sm">
                                  {extLabel}
                                </span>
                              </div>
                            )}

                            <span className="w-full truncate text-[11.5px] font-semibold leading-tight text-white">
                              {item.name}
                            </span>
                            <span className="w-full truncate text-[10px] leading-tight text-white/45">
                              {copiedId === item.id
                                ? lang === 'ar'
                                  ? 'تم النسخ'
                                  : 'Copied'
                                : typeLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 9. CLIPBOARD HISTORY */}
              {mode === 'clipboard' && (
                <div className="space-y-2">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!clipInput.trim()) return;
                      props.onAddClipboard(clipInput.trim());
                      setClipInput('');
                    }}
                    className="flex gap-1.5"
                  >
                    <input
                      type="text"
                      value={clipInput}
                      onChange={(e) => setClipInput(e.target.value)}
                      placeholder={t.clipboardTitle}
                      className={`min-w-0 flex-1 rounded-lg border px-2.5 py-1 text-xs focus:outline-none ${
                        isLight
                          ? 'border-slate-300 bg-white text-slate-900'
                          : 'border-white/15 bg-white/5 text-slate-100 placeholder:text-slate-400'
                      }`}
                    />
                    <button
                      type="submit"
                      className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-950"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      {t.clipboardAddSample}
                    </button>
                  </form>
                  <div className="max-h-[62px] space-y-1 overflow-y-auto pr-1">
                    {clipboardEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs ${cardSurfaceClass}`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-mono text-[11px]">{entry.text}</div>
                          <div className={`text-[9px] ${mutedTextClass}`}>
                            {entry.source} · {entry.copiedAt}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => props.onTogglePinClipboard(entry.id)}
                            aria-label="Pin clipboard item"
                            className={`rounded p-1 ${entry.pinned ? 'text-amber-400' : subtleSurfaceClass}`}
                          >
                            <Pin className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyText(entry.id, entry.text)}
                            aria-label="Copy clipboard snippet"
                            className={`rounded p-1 ${subtleSurfaceClass}`}
                          >
                            {copiedId === entry.id ? (
                              <Check className="h-3 w-3 text-emerald-400" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onDeleteClipboard(entry.id)}
                            aria-label="Delete clipboard snippet"
                            className={`rounded p-1 ${subtleSurfaceClass}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 10. TODOLIST & LOCAL CALENDAR */}
              {mode === 'todo' && (() => {
                const eventsList = props.calendarEvents ?? [];
                const monthCells = buildCalendarMonthGrid(
                  calendarMonthDate.getFullYear(),
                  calendarMonthDate.getMonth(),
                  settings.calendarWeekStart,
                );
                const monthLabel = calendarMonthDate.toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                });
                const weekdayHeaders =
                  settings.calendarWeekStart === 'monday'
                    ? ['M', 'T', 'W', 'T', 'F', 'S', 'S']
                    : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
                const selectedDayEvents = eventsList.filter((ev) => ev.dateIso === selectedDateIso);

                const closeTodoCalendarSmoothly = () => {
                  setTodoCalendarClosing(true);
                  window.setTimeout(() => {
                    setTodoCalendarView(false);
                    setTodoCalendarClosing(false);
                  }, 170);
                };

                return todoCalendarView ? (
                  <div
                    data-testid="todo-local-calendar"
                    className={`grid grid-cols-12 items-start gap-2.5 py-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      todoCalendarClosing
                        ? 'opacity-0 scale-[0.97] translate-y-1'
                        : 'opacity-100 scale-100 translate-y-0'
                    }`}
                  >
                    <div className="col-span-7 space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10.5px] font-bold leading-tight text-white">{monthLabel}</span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCalendarMonthDate(
                                (d) => new Date(d.getFullYear(), d.getMonth() - 1, 1),
                              )
                            }
                            aria-label="Previous month"
                            className="rounded p-0.5 text-white/65 hover:bg-white/10 hover:text-white"
                          >
                            <ChevronLeft className="h-2.5 w-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCalendarMonthDate(
                                (d) => new Date(d.getFullYear(), d.getMonth() + 1, 1),
                              )
                            }
                            aria-label="Next month"
                            className="rounded p-0.5 text-white/65 hover:bg-white/10 hover:text-white"
                          >
                            <ChevronRight className="h-2.5 w-2.5" />
                          </button>
                          <button
                            type="button"
                            data-testid="todo-calendar-toggle"
                            onClick={closeTodoCalendarSmoothly}
                            aria-label="Back to To-do tasks"
                            className="ml-1 rounded-full bg-white/10 px-1.5 py-[1px] text-[8.5px] font-medium text-white/85 hover:bg-white/20"
                          >
                            Tasks
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-y-0 text-center">
                        {weekdayHeaders.map((wd, idx) => (
                          <span key={`wd-${idx}`} className="text-[8px] font-semibold leading-none text-white/40 pb-0.5">
                            {wd}
                          </span>
                        ))}
                        {monthCells.slice(0, 35).map((cell) => {
                          const cellEvents = eventsList.filter((ev) => ev.dateIso === cell.dateIso);
                          const isSelected = cell.dateIso === selectedDateIso;
                          return (
                            <button
                              key={cell.dateIso}
                              type="button"
                              onClick={() => setSelectedDateIso(cell.dateIso)}
                              className="flex flex-col items-center justify-center py-0"
                            >
                              <span
                                className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8.5px] font-semibold leading-none tabular-nums transition-colors ${
                                  isSelected
                                    ? 'bg-[#22C55E] text-slate-950'
                                    : cell.inMonth
                                      ? 'text-white/90 hover:bg-white/10'
                                      : 'text-white/25'
                                }`}
                              >
                                {cell.day}
                              </span>
                              <span className="mt-[1px] flex h-[3px] items-center gap-[1.5px]">
                                {cellEvents.slice(0, 3).map((ev) => (
                                  <span
                                    key={ev.id}
                                    className="h-[3px] w-[3px] rounded-full"
                                    style={{
                                      backgroundColor:
                                        ev.color === 'emerald'
                                          ? '#22C55E'
                                          : ev.color === 'amber'
                                            ? '#F59E0B'
                                            : '#38BDF8',
                                    }}
                                  />
                                ))}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="col-span-5 flex h-[92px] flex-col justify-between rounded-xl bg-white/[0.06] p-2">
                      {addingCalendarEvent ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!eventTitleInput.trim()) return;
                            props.onAddCalendarEvent?.({
                              title: eventTitleInput.trim(),
                              dateIso: selectedDateIso,
                              time24: eventTimeInput || '15:00',
                              color: eventColorInput,
                            });
                            setEventTitleInput('');
                            setAddingCalendarEvent(false);
                          }}
                          className="space-y-1"
                        >
                          <input
                            type="text"
                            value={eventTitleInput}
                            onChange={(e) => setEventTitleInput(e.target.value)}
                            placeholder={lang === 'ar' ? 'اسم الحدث...' : 'Event title...'}
                            autoFocus
                            className="w-full rounded border border-white/15 bg-black/35 px-1.5 py-0.5 text-[10px] text-white focus:border-emerald-400 focus:outline-none"
                          />
                          <div className="flex items-center gap-1">
                            <input
                              type="time"
                              value={eventTimeInput}
                              onChange={(e) => setEventTimeInput(e.target.value)}
                              className="min-w-0 flex-1 rounded border border-white/15 bg-black/35 px-1 py-0.5 text-[9.5px] text-white"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEventColorInput((c) =>
                                  c === 'emerald' ? 'sky' : c === 'sky' ? 'amber' : 'emerald',
                                )
                              }
                              aria-label="Cycle event color"
                              className="h-3.5 w-3.5 shrink-0 rounded-full"
                              style={{
                                backgroundColor:
                                  eventColorInput === 'emerald'
                                    ? '#22C55E'
                                    : eventColorInput === 'amber'
                                      ? '#F59E0B'
                                      : '#38BDF8',
                              }}
                            />
                          </div>
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setAddingCalendarEvent(false)}
                              className="rounded px-1.5 py-0.5 text-[9px] text-white/60 hover:text-white"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="rounded bg-[#22C55E] px-2 py-0.5 text-[9px] font-semibold text-slate-950"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[9.5px] text-white/65">
                              {selectedDateIso.slice(5)}
                            </span>
                            <button
                              type="button"
                              data-testid="calendar-add-event-btn"
                              onClick={() => setAddingCalendarEvent(true)}
                              className="flex items-center gap-0.5 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300 hover:bg-emerald-500/30"
                            >
                              <Plus className="h-2.5 w-2.5" />
                              <span>Event</span>
                            </button>
                          </div>
                          <div className="max-h-[52px] space-y-1 overflow-y-auto pr-0.5">
                            {selectedDayEvents.length === 0 ? (
                              <div className="py-2 text-center text-[9.5px] text-white/40">
                                {lang === 'ar' ? 'لا توجد أحداث' : 'No local events'}
                              </div>
                            ) : (
                              selectedDayEvents.map((ev) => (
                                <div
                                  key={ev.id}
                                  className="flex items-center justify-between gap-1 rounded bg-white/6 px-1.5 py-0.5 text-[9.5px]"
                                >
                                  <span className="truncate text-white/90">{ev.title}</span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <span className="font-mono text-[8.5px] text-sky-300">
                                      {ev.time24}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => props.onDeleteCalendarEvent?.(ev.id)}
                                      aria-label={`Delete event ${ev.title}`}
                                      className="text-white/40 hover:text-rose-400"
                                    >
                                      <X className="h-2.5 w-2.5" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-12 items-center gap-2.5 py-0.5">
                    <div className="col-span-5 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold tabular-nums leading-none text-white">
                          {todoStats.completed}/{todoStats.total}
                        </span>
                        <button
                          type="button"
                          data-testid="todo-calendar-toggle"
                          onClick={() => setTodoCalendarView(true)}
                          aria-label="Open Local Calendar"
                          title={lang === 'ar' ? 'التقويم والتذكيرات المحلية' : 'Local Calendar & Reminders'}
                          className="relative flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                        >
                          <Calendar className="h-3 w-3" />
                          {eventsList.length > 0 && (
                            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-sky-500" />
                          )}
                        </button>
                      </div>
                      <div className="text-[10px] text-white/60">Task Done Today</div>
                      <div className="flex items-center gap-1 pt-0.5">
                        <button
                          type="button"
                          onClick={() => setAddingTodo((v) => !v)}
                          className="flex items-center gap-1 rounded-full bg-white/14 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-white/22 whitespace-nowrap transition-colors"
                        >
                          <Plus className="h-2.5 w-2.5" />
                          <span>Add</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTodo((v) => !v)}
                          className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap transition-colors ${
                            editingTodo
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/8 text-white/55 hover:bg-white/14 hover:text-white'
                          }`}
                        >
                          <Pencil className="h-2.5 w-2.5" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </div>

                    <div className="col-span-7 rounded-2xl bg-white/[0.06] p-2 h-[82px] flex flex-col justify-center">
                      {addingTodo ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!todoInput.trim()) return;
                            let dueAt: number | null = null;
                            if (todoTime) {
                              const [hours, minutes] = todoTime.split(':').map(Number);
                              const when = new Date();
                              when.setHours(hours, minutes, 0, 0);
                              if (when.getTime() <= Date.now()) when.setDate(when.getDate() + 1);
                              dueAt = when.getTime();
                            }
                            props.onAddTodo(todoInput.trim(), dueAt);
                            setTodoInput('');
                            setTodoTime('');
                            setAddingTodo(false);
                          }}
                          className="space-y-1.5"
                        >
                          <input
                            type="text"
                            value={todoInput}
                            onChange={(e) => setTodoInput(e.target.value)}
                            placeholder={t.todoPlaceholder}
                            dir={lang === 'ar' ? 'rtl' : 'ltr'}
                            autoFocus
                            className="w-full rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 text-xs text-white placeholder:text-white/40 focus:border-emerald-400 focus:outline-none"
                          />
                          <div className="flex items-center justify-between gap-1.5">
                            <label className="flex items-center gap-1 text-[10px] text-white/55">
                              <Clock className="h-2.5 w-2.5" />
                              <input
                                type="time"
                                value={todoTime}
                                onChange={(e) => setTodoTime(e.target.value)}
                                aria-label={lang === 'ar' ? 'وقت التذكير' : 'Remind at'}
                                className="rounded border border-white/15 bg-black/30 px-1 py-0.5 text-[10px] text-white focus:border-emerald-400 focus:outline-none"
                              />
                            </label>
                            <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setAddingTodo(false)}
                              className="rounded-md px-2 py-0.5 text-[10px] text-white/65 hover:text-white"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="rounded-md bg-emerald-500 px-2.5 py-0.5 text-[10px] font-semibold text-slate-950 hover:bg-emerald-400"
                            >
                              {t.todoAdd}
                            </button>
                            </div>
                          </div>
                        </form>
                      ) : todos.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-1 text-white/45">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8">
                            <ListChecks className="h-4 w-4" />
                          </span>
                          <span className="text-xs">No tasks.</span>
                        </div>
                      ) : (
                        <div className="max-h-[70px] space-y-1 overflow-y-auto pr-0.5">
                          {todos.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs hover:bg-white/6"
                            >
                              <button
                                type="button"
                                onClick={() => props.onToggleTodo(item.id)}
                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                              >
                                <span
                                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                                    item.done
                                      ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                                      : 'border-white/30'
                                  }`}
                                >
                                  {item.done && <Check className="h-2.5 w-2.5" />}
                                </span>
                                <span
                                  className={`truncate ${
                                    item.done ? 'line-through text-white/40' : 'text-white/90'
                                  }`}
                                >
                                  {item.title}
                                </span>
                              </button>
                              {editingTodo && (
                                <button
                                  type="button"
                                  onClick={() => props.onDeleteTodo(item.id)}
                                  aria-label={`Delete task ${item.title}`}
                                  className="rounded p-0.5 text-rose-300 hover:bg-rose-500/20"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 11. WIDGETS DASHBOARD (Customized from Settings, including MET Norway Weather) */}
              {mode === 'widgets' && (() => {
                const weatherLook = resolveWeatherAppearance(
                  weatherData?.symbolCode ?? 'partlycloudy_day',
                  now.getHours(),
                );
                const shortDateLabel = now.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                });
                const weekdayLabel = now.toLocaleDateString(
                  lang === 'ar' ? 'ar-EG' : 'en-US',
                  { weekday: 'long' },
                );
                const renderWeatherWidgetCard = (slotKey: string) => (
                  <div
                    key={slotKey}
                    data-testid="weather-widget-card"
                    className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 p-2.5 text-white shadow-inner"
                    style={{ background: weatherLook.gradient }}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[11px] font-bold leading-none">{shortDateLabel}</span>
                      {weatherLook.kind === 'rain' ? (
                        <CloudRain className="h-4 w-4 text-sky-200" />
                      ) : weatherLook.kind === 'cloudy' ? (
                        <Cloud className="h-4 w-4 text-slate-200" />
                      ) : weatherLook.kind === 'clear' ? (
                        <Sun className="h-4 w-4 text-amber-300" />
                      ) : weatherLook.kind === 'night' ? (
                        <Moon className="h-4 w-4 text-indigo-200" />
                      ) : (
                        <CloudSun className="h-4 w-4 text-amber-200" />
                      )}
                    </div>
                    <div className="mt-1.5 flex items-end justify-between gap-1">
                      <div className="min-w-0">
                        <div className="truncate text-[10px] font-semibold leading-tight text-white">
                          {weekdayLabel}
                        </div>
                        <div className="truncate text-[8.5px] text-white/75">
                          {lang === 'ar' ? weatherLook.conditionAr : weatherLook.conditionEn}
                        </div>
                      </div>
                      <span className="text-lg font-light leading-none tabular-nums text-white">
                        {weatherData?.tempC ?? 24}°
                      </span>
                    </div>
                  </div>
                );

                return (
                  <div className="grid grid-cols-3 gap-2">
                    {settings.leftWidget === 'weather' ? (
                      renderWeatherWidgetCard('left-weather')
                    ) : settings.leftWidget === 'next-prayer' ? (
                      <div className={`rounded-xl p-2.5 ${cardSurfaceClass}`}>
                        <div className={`text-[10px] uppercase ${mutedTextClass}`}>
                          {lang === 'ar' ? 'الصلاة القادمة' : 'Next prayer'}
                        </div>
                        <div className="mt-1 flex items-center gap-1 font-mono text-xs font-bold tabular-nums whitespace-nowrap">
                          <Moon className="h-3 w-3 shrink-0 text-sky-400" />
                          <span>{formatTime24To12(nextPrayerInfo.next.time)}</span>
                        </div>
                        <div className={`mt-1 truncate text-[9.5px] ${mutedTextClass}`}>
                          {lang === 'ar' ? nextPrayerInfo.next.nameAr : nextPrayerInfo.next.nameEn} ·{' '}
                          {formatPrayerRemainingShort(nextPrayerInfo.remainingSeconds, lang)}
                        </div>
                      </div>
                    ) : settings.leftWidget === 'battery' ? (
                      <div className={`rounded-xl p-2.5 ${cardSurfaceClass}`}>
                        <div className={`text-[9.5px] font-semibold uppercase tracking-wider ${mutedTextClass}`}>
                          {lang === 'ar' ? 'البطارية' : 'BATTERY'}
                        </div>
                        <div className="mt-1.5 flex items-center gap-2.5">
                          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                            <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
                              <circle cx="20" cy="20" r="15.5" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
                              <circle
                                cx="20"
                                cy="20"
                                r="15.5"
                                fill="none"
                                stroke="#22C55E"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={`${Math.round((batteryLevel / 100) * 97)} 97`}
                                transform="rotate(-90 20 20)"
                              />
                            </svg>
                            <Zap className="absolute h-3.5 w-3.5 fill-white text-white" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-none tabular-nums text-white">
                              {batteryLevel}%
                            </div>
                            <div className="mt-0.5 text-[9.5px] font-medium text-emerald-400">
                              {isCharging ? (lang === 'ar' ? 'جاري الشحن' : 'Charging') : (lang === 'ar' ? 'على البطارية' : 'On battery')}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className={`rounded-xl p-2.5 ${cardSurfaceClass}`}>
                        <div className={`text-[10px] uppercase ${mutedTextClass}`}>
                          {settings.leftWidget.replace('-', ' ')}
                        </div>
                        <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                          {settings.leftWidget === 'water'
                            ? formatLiters(waterMl)
                            : settings.leftWidget === 'world-clock'
                              ? settings.worldClockCity1
                              : settings.leftWidget === 'countdown'
                                ? settings.countdownTarget
                                : '24% · 58%'}
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full w-[58%] rounded-full bg-sky-400" />
                        </div>
                      </div>
                    )}

                    {settings.rightWidget === 'weather' ? (
                      renderWeatherWidgetCard('right-weather')
                    ) : settings.rightWidget === 'next-prayer' ? (
                      <div className={`rounded-xl p-2.5 ${cardSurfaceClass}`}>
                        <div className={`text-[10px] uppercase ${mutedTextClass}`}>
                          {lang === 'ar' ? 'الصلاة القادمة' : 'Next prayer'}
                        </div>
                        <div className="mt-1 flex items-center gap-1 font-mono text-xs font-bold tabular-nums whitespace-nowrap">
                          <Moon className="h-3 w-3 shrink-0 text-sky-400" />
                          <span>{formatTime24To12(nextPrayerInfo.next.time)}</span>
                        </div>
                        <div className={`mt-1 truncate text-[9.5px] ${mutedTextClass}`}>
                          {lang === 'ar' ? nextPrayerInfo.next.nameAr : nextPrayerInfo.next.nameEn} ·{' '}
                          {formatPrayerRemainingShort(nextPrayerInfo.remainingSeconds, lang)}
                        </div>
                      </div>
                    ) : (
                      <div className={`rounded-xl p-2.5 ${cardSurfaceClass}`}>
                        <div className={`text-[10px] uppercase ${mutedTextClass}`}>
                          {settings.rightWidget.replace('-', ' ')}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
                          <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="truncate">
                            {settings.rightWidget === 'world-clock'
                              ? settings.worldClockCity2
                              : 'Wi-Fi 6'}
                          </span>
                        </div>
                        <div className={`mt-1 font-mono text-[10px] tabular-nums ${mutedTextClass}`}>
                          {settings.worldClockCity1} · {settings.worldClockCity2}
                        </div>
                      </div>
                    )}

                    <div className={`flex flex-col justify-between rounded-xl p-2 ${cardSurfaceClass}`}>
                      <button
                        type="button"
                        data-testid="widget-night-light-btn"
                        aria-pressed={nightLight}
                        onClick={() => props.onToggleNightLight?.()}
                        className={`flex items-center justify-between rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                          nightLight ? 'bg-amber-400/20 text-amber-300' : subtleSurfaceClass
                        }`}
                      >
                        <span>Night Light</span>
                        <Sun className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        data-testid="widget-dnd-btn"
                        aria-pressed={dndActive}
                        onClick={() => props.onToggleDnd?.()}
                        className={`mt-1 flex items-center justify-between rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                          dndActive ? 'bg-indigo-400/25 text-indigo-200' : subtleSurfaceClass
                        }`}
                      >
                        <span>DND</span>
                        <Moon className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* 12. HEADPHONES */}
              {mode === 'headphones' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl"
                        style={{ backgroundColor: `${config.accentColor}22`, color: config.accentColor }}
                      >
                        <Headphones className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{t.headphonesTitle}</div>
                        <div className={`text-[11px] ${mutedTextClass}`}>
                          Bluetooth LE Audio · L 88% · R 88%
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-base font-bold tabular-nums text-emerald-400">
                      {headphoneBattery}%
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['anc', t.headphonesAnc],
                        ['transparency', t.headphonesTrans],
                        ['off', t.headphonesOff],
                      ] as Array<[AncMode, string]>
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => props.onSetAncMode(m)}
                        className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                          ancMode === m
                            ? 'text-slate-950 font-semibold'
                            : subtleSurfaceClass
                        }`}
                        style={ancMode === m ? { backgroundColor: config.accentColor } : undefined}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 13. CHARGING & POWER */}
              {mode === 'charging' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                        <BatteryCharging className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">
                          {isCharging ? t.chargingFast : t.chargingOnBattery}
                        </div>
                        <div className={`font-mono text-[11px] tabular-nums ${mutedTextClass}`}>
                          {isCharging ? '11 min to 100%' : '4h 20m remaining'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={props.onToggleCharging}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${subtleSurfaceClass}`}
                    >
                      {isCharging ? t.chargingPlugged : t.chargingOnBattery}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['saver', 'Battery Saver'],
                        ['balanced', 'Balanced'],
                        ['performance', 'Performance'],
                      ] as Array<[PowerProfile, string]>
                    ).map(([p, label]) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => props.onSetPowerProfile(p)}
                        className={`rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                          powerProfile === p
                            ? 'bg-emerald-400 text-slate-950 font-semibold'
                            : subtleSurfaceClass
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* INCOMING CALL */}
              {mode === 'call' && (
                <div className="flex items-center justify-between gap-3 py-2">
                  <div className="flex min-w-0 items-center gap-3">
                    {!imgError.caller ? (
                      <img
                        src={CALLER_AVATAR_URL}
                        alt="Karim Hassan"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError((p) => ({ ...p, caller: true }))}
                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                        <Phone className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">Karim Hassan</div>
                      <div
                        className={`text-xs ${
                          callAccepted ? 'text-emerald-400 font-mono tabular-nums' : mutedTextClass
                        }`}
                      >
                        {callAccepted
                          ? `${t.callConnected} · ${formatDuration(callSeconds)}`
                          : t.callIncoming}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {!callAccepted && (
                      <button
                        type="button"
                        onClick={props.onAcceptCall}
                        className="flex h-9 items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{t.callAccept}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={props.onDeclineCall}
                      className="flex h-9 items-center gap-1.5 rounded-full bg-rose-500 px-3.5 text-xs font-semibold text-white hover:bg-rose-400 whitespace-nowrap"
                    >
                      <PhoneOff className="h-3.5 w-3.5" />
                      <span>{callAccepted ? t.callEnd : t.callDecline}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* OSD EXPANDED */}
              {mode === 'osd' && (
                <div className="flex items-center justify-between gap-3 py-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${config.accentColor}22`, color: config.accentColor }}
                    >
                      {osd.kind === 'bluetooth' ? (
                        <Headphones className="h-5 w-5" />
                      ) : osd.kind === 'brightness' ? (
                        <Sun className="h-5 w-5" />
                      ) : osd.kind === 'mic' ? (
                        osd.muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />
                      ) : osd.kind === 'wifi' ? (
                        osd.active ? <Wifi className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />
                      ) : osd.kind === 'ethernet' ? (
                        <Cable className="h-5 w-5" />
                      ) : osd.kind === 'usb' ? (
                        <HardDrive className="h-5 w-5" />
                      ) : osd.kind === 'battery' ? (
                        <BatteryCharging className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{osd.label}</div>
                      <div className={`truncate font-mono text-[11px] tabular-nums ${mutedTextClass}`}>
                        {osd.subtitle
                          ? osd.subtitle
                          : osd.kind === 'mic'
                            ? osd.muted
                              ? t.micMutedLabel
                              : t.micLiveLabel
                            : `${osd.value}%`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={props.onToggleExpand}
                    aria-label={t.islandCollapse}
                    className={`rounded-lg p-1.5 ${subtleSurfaceClass}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* QUICK SEARCH */}
              {mode === 'search' && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 shrink-0" style={{ color: config.accentColor }} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => props.onSearchChange(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      autoFocus
                      className="min-w-0 flex-1 bg-transparent text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={props.onToggleExpand}
                      aria-label={t.islandCollapse}
                      className={`rounded-lg p-1 ${subtleSurfaceClass}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="max-h-[82px] space-y-1 overflow-y-auto border-t border-white/10 pt-1.5">
                    {filteredApps.length === 0 ? (
                      <div className={`py-4 text-center text-xs ${mutedTextClass}`}>
                        {t.searchNoResults}
                      </div>
                    ) : (
                      filteredApps.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => props.onLaunchApp(app)}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${subtleSurfaceClass}`}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium">
                              {lang === 'ar' ? app.nameAr : app.nameEn}
                            </div>
                            <div className={`truncate text-[11px] ${mutedTextClass}`}>
                              {lang === 'ar' ? app.subtitleAr : app.subtitleEn}
                            </div>
                          </div>
                          <span className={`shrink-0 font-mono text-[10px] ${mutedTextClass}`}>
                            {app.shortcut}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ASK WINISLAND (Quick Math, Currency, Side-by-Side Translate, Streaming AI) */}
              {mode === 'ask' && (() => {
                const mathMatch = !translateMode ? evaluateQuickMath(askInput) : null;
                const currencyQuery = !translateMode ? parseCurrencyQuery(askInput) : null;
                const currencyVal = currencyQuery
                  ? convertCurrencyAmount(
                      currencyQuery.amount,
                      currencyQuery.from,
                      currencyQuery.to,
                      ratesUsd,
                    )
                  : null;
                const currencyRateNote = currencyQuery
                  ? formatExchangeRateNote(currencyQuery.from, currencyQuery.to, ratesUsd)
                  : null;

                return (
                  <div className="space-y-1.5" data-testid="ask-winisland-panel">
                    <form
                      onSubmit={handleSubmitAskPrompt}
                      className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1.5"
                    >
                      <input
                        type="text"
                        data-testid="ask-winisland-input"
                        value={askInput}
                        onChange={(e) => setAskInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Tab') {
                            e.preventDefault();
                            setTranslateMode((prev) => !prev);
                          }
                        }}
                        placeholder={t.askPlaceholder}
                        autoFocus
                        className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none"
                      />
                      <button
                        type="button"
                        data-testid="ask-translate-toggle"
                        onClick={() => setTranslateMode((v) => !v)}
                        aria-pressed={translateMode}
                        title="Press Tab to toggle Translate"
                        className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                          translateMode
                            ? 'bg-sky-500 text-slate-950'
                            : 'bg-white/10 text-white/75 hover:bg-white/20'
                        }`}
                      >
                        <Languages className="h-3 w-3" />
                        <span>Tab</span>
                      </button>
                      {!translateMode && (
                        <button
                          type="submit"
                          data-testid="ask-submit-btn"
                          aria-label="Send prompt"
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-500 text-slate-950 hover:bg-sky-400"
                        >
                          <Send className="h-3 w-3" />
                        </button>
                      )}
                    </form>

                    {translateMode ? (
                      <div
                        data-testid="ask-translate-view"
                        className="space-y-1.5 rounded-xl bg-white/[0.05] px-2.5 py-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="truncate font-medium text-sky-300">
                            {translateSourceLang}
                          </span>
                          <button
                            type="button"
                            data-testid="translate-swap-btn"
                            onClick={() => {
                              const nextTarget = translateSourceLang || 'English';
                              setTranslateSourceLang(translateTargetLang);
                              setTranslateTargetLang(
                                ['English', 'Indonesian', 'Arabic', 'Spanish'].includes(nextTarget)
                                  ? nextTarget
                                  : 'English',
                              );
                            }}
                            aria-label="Swap languages"
                            className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-white/80 hover:bg-white/20"
                          >
                            <ArrowLeftRight className="h-2.5 w-2.5" />
                            <span>Swap</span>
                          </button>
                          <select
                            value={translateTargetLang}
                            onChange={(e) => setTranslateTargetLang(e.target.value)}
                            aria-label="Target language"
                            className="rounded bg-[#1E222E] px-1.5 py-0.5 text-[10px] text-white focus:outline-none"
                          >
                            <option value="English">English</option>
                            <option value="Indonesian">Indonesian</option>
                            <option value="Arabic">Arabic</option>
                            <option value="Spanish">Spanish</option>
                          </select>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            data-testid="translate-output"
                            className="truncate text-sm font-semibold text-white"
                          >
                            {translatedText || (lang === 'ar' ? 'اكتب للترجمة الفورية...' : 'Type to translate live...')}
                          </span>
                          {translatedText && (
                            <button
                              type="button"
                              onClick={() => handleCopyText('ask-tr', translatedText)}
                              aria-label="Copy translation"
                              className="rounded p-1 text-white/70 hover:bg-white/12 hover:text-white"
                            >
                              {copiedId === 'ask-tr' ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    ) : mathMatch ? (
                      <div
                        data-testid="ask-math-result"
                        className="ask-glow-pill flex items-center justify-between rounded-xl bg-black/50 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] text-sky-300">Quick math · Offline</div>
                          <div className="truncate font-mono text-sm font-bold text-white">
                            {mathMatch.expressionDisplay} ={' '}
                            <span className="text-sky-300">{mathMatch.resultDisplay}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText('ask-math', mathMatch.resultDisplay)}
                          aria-label="Copy math result"
                          className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"
                        >
                          {copiedId === 'ask-math' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ) : currencyQuery && currencyVal !== null ? (
                      <div
                        data-testid="ask-currency-result"
                        className="ask-glow-pill flex items-center justify-between rounded-xl bg-black/50 px-3 py-1.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white">
                            {formatCurrencyResult(currencyQuery.amount, currencyQuery.from)} ={' '}
                            <span className="text-violet-300">
                              {formatCurrencyResult(currencyVal, currencyQuery.to)}
                            </span>
                          </div>
                          {currencyRateNote && (
                            <div className="text-[10px] text-white/60">{currencyRateNote}</div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText('ask-fx', formatCurrencyResult(currencyVal, currencyQuery.to))
                          }
                          aria-label="Copy converted amount"
                          className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"
                        >
                          {copiedId === 'ask-fx' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <div
                        data-testid="ask-ai-answer"
                        className="h-[58px] overflow-y-auto rounded-xl bg-white/[0.04] px-2.5 py-1.5 text-[11px] leading-relaxed text-white/85"
                      >
                        {askAnswer ? (
                          <p>{askAnswer}</p>
                        ) : askStreaming ? (
                          <span className="text-sky-300">
                            {askSlowWarning
                              ? lang === 'ar'
                                ? 'الاستجابة تستغرق وقتاً أطول من المعتاد...'
                                : 'Gemini is taking longer than usual...'
                              : lang === 'ar'
                                ? 'جارٍ التفكير...'
                                : 'Thinking...'}
                          </span>
                        ) : (
                          <span className="text-white/50">
                            {lang === 'ar'
                              ? 'اسأل أي شيء، احسب معادلة تنتهي بـ =، حوّل العملات (100 usd to idr =)، أو اضغط Tab للترجمة.'
                              : 'Ask anything, type math ending with =, convert currency (100 usd to idr =), or press Tab to translate.'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
              </div>
              </div>
            </div>

            {/* BOTTOM PAGE DOTS & HOVER-REVEAL CAPSULE DOCK (smooth morph + sliding active pill) */}
            {showDock && !isMusicSplitLyrics && (
              <div
                data-testid="island-bottom-pager"
                className="group/dock relative mt-1 flex h-6 items-center justify-center pt-0.5"
              >
                {settings.pageIconsHover && (
                  <div
                    data-testid="island-page-dots"
                    className="flex h-6 items-center justify-center gap-1.5 px-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/dock:pointer-events-none group-hover/dock:scale-90 group-hover/dock:opacity-0 group-focus-within/dock:pointer-events-none group-focus-within/dock:opacity-0"
                  >
                    {effectiveDockItems.map((dock, idx) => {
                      const isDirect = mode === dock.id;
                      const isFallbackActive =
                        idx === effectiveDockItems.length - 1 &&
                        !effectiveDockItems.some((d) => d.id === mode);
                      const active = isDirect || isFallbackActive;
                      return (
                        <button
                          key={`dot-${dock.id}`}
                          type="button"
                          onClick={() => props.onSetMode(dock.id, true)}
                          aria-label={`Page ${dock.label}`}
                          className={`h-1 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1.15,0.36,1)] ${
                            active
                              ? 'w-4 bg-white'
                              : 'w-1 bg-white/35 hover:bg-white/65'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}

                <div
                  data-testid="island-hover-nav-capsule"
                  className={`${
                    settings.pageIconsHover
                      ? 'pointer-events-none absolute inset-0 m-auto w-fit scale-90 translate-y-1 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/dock:pointer-events-auto group-hover/dock:scale-100 group-hover/dock:translate-y-0 group-hover/dock:opacity-100 group-focus-within/dock:pointer-events-auto group-focus-within/dock:scale-100 group-focus-within/dock:translate-y-0 group-focus-within/dock:opacity-100'
                      : 'opacity-100'
                  } flex h-6 items-center gap-1 rounded-full border border-white/10 bg-[#14151A]/95 px-2.5 shadow-md backdrop-blur-md`}
                >
                  <div className="relative flex items-center gap-1">
                    {activeDockIdx >= 0 && (
                      <span
                        aria-hidden="true"
                        data-testid="dock-active-pill"
                        className="pointer-events-none absolute top-0 left-0 h-5 w-6 rounded-full bg-white/12 transition-transform duration-300 ease-[cubic-bezier(0.22,1.15,0.36,1)]"
                        style={{
                          transform: `translateX(${activeDockIdx * 28}px)`,
                        }}
                      />
                    )}
                    {effectiveDockItems.map((dock) => {
                      const active = mode === dock.id;
                      const activeColorClass =
                        dock.id === 'todo' || dock.id === 'charging' || dock.id === 'resting'
                          ? 'text-[#22C55E]'
                          : dock.id === 'water' || dock.id === 'prayer' || dock.id === 'widgets'
                            ? 'text-[#38BDF8]'
                            : dock.id === 'timer'
                              ? 'text-[#A78BFA]'
                              : dock.id === 'shelf'
                                ? 'text-white'
                                : 'text-[#F43F5E]';
                      return (
                        <button
                          key={dock.id}
                          type="button"
                          onClick={() => props.onSetMode(dock.id, true)}
                          aria-label={`Island ${dock.label}`}
                          title={dock.label}
                          className={`relative z-10 flex h-5 w-6 items-center justify-center rounded-full transition-all duration-200 ${
                            active
                              ? `scale-105 ${activeColorClass}`
                              : 'text-white/55 hover:text-white'
                          }`}
                        >
                          {dock.icon}
                        </button>
                      );
                    })}
                  </div>
                  <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-white/15" />
                  <button
                    type="button"
                    data-testid="island-bottom-settings-btn"
                    onClick={() => props.onOpenSettings()}
                    aria-label={t.settingsBtn}
                    title={t.settingsBtn}
                    className="flex h-5 w-6 items-center justify-center rounded-full text-white/60 hover:text-white transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
        {config.placement === 'notch' && mode !== 'closed' && !isAutoHidden && !props.desktopMode && (
          <svg
            aria-hidden="true"
            width="10"
            height="10"
            viewBox="0 0 10 10"
            className="shrink-0 pointer-events-none"
          >
            <path d="M10 0 L0 0 L0 10 A10 10 0 0 1 10 0 Z" fill="#000000" />
          </svg>
        )}
      </div>
      </div>
    </div>
  );
};
