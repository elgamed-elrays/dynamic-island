export type Language = 'ar' | 'en';

export type IslandMode =
  | 'resting'
  | 'closed'
  | 'music'
  | 'lyrics'
  | 'timer'
  | 'notification'
  | 'prayer'
  | 'adhan'
  | 'water'
  | 'shelf'
  | 'clipboard'
  | 'todo'
  | 'widgets'
  | 'headphones'
  | 'charging'
  | 'call'
  | 'osd'
  | 'search'
  | 'ask'
  | 'performance'
  | 'downloads';

export type PetMood = 'awake' | 'sleep' | 'looking' | 'waking' | 'hearts' | 'happy' | 'wink';

export type IslandMaterial = 'obsidian' | 'acrylic';

export type IslandPlacement = 'floating' | 'notch';

export interface IslandConfig {
  material: IslandMaterial;
  placement: IslandPlacement;
  idleWidth: number;
  cornerRadius: number;
  accentColor: string;
  showWeather: boolean;
  showVisualizer: boolean;
}

export interface LyricLine {
  time: number; // seconds
  text: string;
}

export interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  coverUrl: string;
  baseFreq: number;
  ambientColor: string; // RGB triplet e.g. "176, 62, 42"
  lyrics: LyricLine[];
}

export interface DropItem {
  id: string;
  name: string;
  sizeLabel: string;
  kind: 'file' | 'folder' | 'note';
  content?: string;
  dataUrl?: string;
  mimeType?: string;
  addedAt: string;
}

export interface NotificationItem {
  id: string;
  app: string;
  sender?: string;
  senderAr?: string;
  targetApp?: WindowAppId;
  unreadCount?: number;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  timeLabel: string;
}

export interface LocalCalendarEvent {
  id: string;
  title: string;
  dateIso: string; // YYYY-MM-DD
  time24: string; // HH:mm
  color: 'sky' | 'amber' | 'emerald';
  reminded?: boolean;
}

export interface PrayerTimeItem {
  id: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  nameAr: string;
  nameEn: string;
  time: string; // HH:mm 24h
}

export type AdhanVoiceId =
  | 'mishary'
  | 'nafees'
  | 'zahrani'
  | 'mustafa'
  | 'alafasy_dubai'
  | 'makkah'
  | 'madinah'
  | 'egypt';

export interface ClipboardEntry {
  id: string;
  text: string;
  source: string;
  pinned: boolean;
  copiedAt: string;
}

export interface TodoItem {
  id: string;
  title: string;
  done: boolean;
  /** Epoch ms when the notch should tap him, or null for a plain task. */
  dueAt?: number | null;
  /** Set once the reminder fired, so it never fires twice. */
  remindedAt?: number | null;
}

export type AncMode = 'anc' | 'transparency' | 'off';
export type PowerProfile = 'saver' | 'balanced' | 'performance';

export type OsdKind =
  | 'volume'
  | 'brightness'
  | 'bluetooth'
  | 'mic'
  | 'battery'
  | 'wifi'
  | 'ethernet'
  | 'usb'
  | 'capslock'
  | 'lang'
  | 'clipboard'
  | 'screenshot'
  | 'display'
  | 'airplane'
  | 'dnd'
  | 'pomodoro-done';

export interface OsdState {
  kind: OsdKind;
  value: number; // 0-100
  label: string;
  subtitle?: string;
  badge?: string;
  actionLabel?: string;
  phaseCompleted?: 'focus' | 'short' | 'long';
  active?: boolean;
  muted?: boolean;
  charging?: boolean;
  tone?: 'emerald' | 'sky' | 'amber' | 'rose' | 'violet' | 'neutral';
}

export interface DesktopAppItem {
  id: string;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  shortcut: string;
  actionMode: IslandMode;
}

export type WindowAppId = 'browser' | 'vscode' | 'terminal' | 'spotify';

export interface WindowAppTab {
  id: string;
  appId: WindowAppId;
  title: string;
  contextSender?: string;
  contextMessage?: string;
}

export type NotchSizePreset = 'auto' | '100' | '115' | '130' | '150';
export type StatusRingSource = 'auto' | 'water' | 'todo' | 'off';
export type WidgetKind =
  | 'this-week'
  | 'next-prayer'
  | 'water'
  | 'focus-today'
  | 'world-clock'
  | 'battery'
  | 'moon'
  | 'countdown'
  | 'weather';

export interface WeatherSummary {
  tempC: number;
  symbolCode: string;
  condition: string;
  cityLabel: string;
  source: 'met-norway' | 'fallback';
}

export type SettingsSectionId =
  | 'general'
  | 'status-ring'
  | 'display'
  | 'pages'
  | 'appearance'
  | 'music'
  | 'notifications'
  | 'widgets'
  | 'ask'
  | 'todo'
  | 'calendar'
  | 'pomodoro'
  | 'water'
  | 'prayer'
  | 'shelf'
  | 'hud'
  | 'about';

export interface IslandSettings {
  startWithWindows: boolean;
  notchSize: NotchSizePreset;
  minimalNotch: boolean;
  mascotEnabled: boolean;
  showDateTime?: boolean;
  reminderSounds: boolean;
  hideInFullscreen: boolean;
  statusRing: StatusRingSource;
  selectedDisplayIndex: number;
  glassEnabled: boolean;
  glassTint: number;
  openTrigger: 'hover' | 'click';
  pageIconsHover: boolean;
  dockPages: IslandMode[];
  animationSpeed: 'normal' | 'fast';
  motionBlur?: boolean;
  showLyrics: boolean;
  lyricsLeadSec?: 0 | 0.3 | 0.6 | 1;
  showNotifications: boolean;
  showMessagePreview: boolean;
  showTodayPage: boolean;
  showWidgetsPage: boolean;
  leftWidget: WidgetKind;
  rightWidget: WidgetKind;
  worldClockCity1: string;
  worldClockCity2: string;
  countdownTarget: string;
  todoRemindStart: boolean;
  todoRemindTimeUp: boolean;
  todoSnoozeMin: 5 | 10 | 15;
  calendarWeekStart: 'sunday' | 'monday';
  calendarDefaultView: 'month' | 'week';
  googleCalendarIcalUrl?: string;
  pomodoroFocusMin: number;
  pomodoroShortBreakMin: number;
  pomodoroLongBreakMin: number;
  waterReminders: boolean;
  waterDailyGoalMl: 1500 | 2000 | 2500 | 3000;
  waterBottleMl: number;
  waterActiveFromHour: number;
  waterActiveUntilHour: number;
  showPrayerPage: boolean;
  prayerLocationMode?: 'manual' | 'auto';
  prayerAutoLat?: number;
  prayerAutoLng?: number;
  prayerCountry: string;
  prayerCity: string;
  prayerMethod: string;
  prayerMethodCustomized?: boolean;
  prayerAtTime: boolean;
  prayerTenMinBefore: boolean;
  prayerSound: boolean;
  prayerAdhanVoice?: AdhanVoiceId;
  prayerPauseMedia: boolean;
  prayerFineTuneTarget: PrayerTimeItem['id'];
  prayerShifts: Record<PrayerTimeItem['id'], number>;
  shelfStartEmpty: boolean;
  clipboardEnabled: boolean;
  clipboardKeepMax: number;
  clipboardRememberRestart: boolean;
  hudVolume: boolean;
  hudBrightness: boolean;
  hudCapsLock: boolean;
  hudInputLang: boolean;
  popupBattery: boolean;
  popupWifi: boolean;
  popupBluetooth: boolean;
}
