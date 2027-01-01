import {
  DesktopAppItem,
  IslandConfig,
  IslandMode,
  IslandSettings,
  Language,
  LocalCalendarEvent,
  LyricLine,
  NotchSizePreset,
  NotificationItem,
  OsdState,
  PetMood,
  PrayerTimeItem,
  StatusRingSource,
  TodoItem,
  WidgetKind,
  WindowAppId,
  WindowAppTab,
} from '../types/island';
import { findPrayerCountry, getGovernorateForCity } from '../data/prayerLocations';

export const DEFAULT_ISLAND_CONFIG: IslandConfig = {
  material: 'obsidian',
  placement: 'notch',
  idleWidth: 164,
  cornerRadius: 20,
  accentColor: '#38BDF8',
  showWeather: false,
  showVisualizer: true,
};

export const STORAGE_KEY_CONFIG = 'winisland_studio_config_v3';
export const STORAGE_KEY_SETTINGS = 'winisland_settings_v5';
export const STORAGE_KEY_LANG = 'winisland_studio_lang_v1';
export const STORAGE_KEY_WATER = 'winisland_water_ml_v1';
export const STORAGE_KEY_TODOS = 'winisland_todos_v1';
export const STORAGE_KEY_CLIPBOARD = 'winisland_clipboard_v1';
export const STORAGE_KEY_EVENTS = 'winisland_calendar_events_v1';

export const ALL_DOCK_PAGE_OPTIONS: Array<{
  id: IslandMode;
  labelEn: string;
  labelAr: string;
}> = [
  { id: 'music', labelEn: 'Music', labelAr: 'الموسيقى' },
  { id: 'timer', labelEn: 'Pomodoro', labelAr: 'بومودورو' },
  { id: 'water', labelEn: 'Water', labelAr: 'المياه' },
  { id: 'shelf', labelEn: 'Shelf', labelAr: 'الرف' },
  { id: 'todo', labelEn: 'To-do', labelAr: 'المهام' },
  { id: 'prayer', labelEn: 'Prayer', labelAr: 'الصلاة' },
  { id: 'resting', labelEn: 'Today', labelAr: 'اليوم' },
  { id: 'widgets', labelEn: 'Widgets', labelAr: 'الودجت' },
  { id: 'clipboard', labelEn: 'Clipboard', labelAr: 'الحافظة' },
];

export const DEFAULT_DOCK_PAGES: IslandMode[] = [
  'music',
  'timer',
  'water',
  'shelf',
  'todo',
];

export const DEFAULT_ISLAND_SETTINGS: IslandSettings = {
  startWithWindows: false,
  notchSize: 'auto',
  minimalNotch: false,
  mascotEnabled: true,
  showDateTime: true,
  reminderSounds: true,
  hideInFullscreen: true,
  statusRing: 'auto',
  selectedDisplayIndex: 1,
  glassEnabled: false,
  glassTint: 40,
  openTrigger: 'hover',
  pageIconsHover: true,
  dockPages: [...DEFAULT_DOCK_PAGES],
  animationSpeed: 'normal',
  motionBlur: false,
  showLyrics: false,
  lyricsLeadSec: 0,
  showNotifications: true,
  showMessagePreview: true,
  showTodayPage: false,
  showWidgetsPage: false,
  leftWidget: 'this-week',
  rightWidget: 'next-prayer',
  worldClockCity1: 'Cairo',
  worldClockCity2: 'Tokyo',
  countdownTarget: 'Ramadan',
  todoRemindStart: true,
  todoRemindTimeUp: true,
  todoSnoozeMin: 10,
  calendarWeekStart: 'sunday',
  calendarDefaultView: 'month',
  pomodoroFocusMin: 25,
  pomodoroShortBreakMin: 5,
  pomodoroLongBreakMin: 15,
  waterReminders: true,
  waterDailyGoalMl: 2000,
  waterBottleMl: 250,
  waterActiveFromHour: 8,
  waterActiveUntilHour: 17,
  showPrayerPage: true,
  prayerLocationMode: 'manual',
  prayerCountry: 'Egypt',
  prayerCity: 'Cairo',
  prayerMethod: 'Egyptian Survey',
  prayerMethodCustomized: false,
  prayerAtTime: true,
  prayerTenMinBefore: false,
  prayerSound: true,
  prayerAdhanVoice: 'mishary',
  prayerPauseMedia: false,
  prayerFineTuneTarget: 'fajr',
  prayerShifts: {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
  shelfStartEmpty: true,
  clipboardEnabled: true,
  clipboardKeepMax: 25,
  clipboardRememberRestart: true,
  hudVolume: true,
  hudBrightness: true,
  hudCapsLock: true,
  hudInputLang: true,
  popupBattery: true,
  popupWifi: true,
  popupBluetooth: true,
};

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCountdownHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCompletionTime(now: Date, remainingSeconds: number): string {
  const target = new Date(now.getTime() + Math.max(0, remainingSeconds) * 1000);
  return target.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '1 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatLiters(ml: number): string {
  const liters = Math.max(0, ml) / 1000;
  const rounded = Math.round(liters * 100) / 100;
  return `${Number.isInteger(rounded) ? rounded.toFixed(1) : rounded} L`;
}

export function splitClock12Parts(clockText: string): {
  time: string;
  meridiem: string;
} {
  const match = clockText.trim().match(/^(\d{1,2}:\d{2})\s*(AM|PM|ص|م)?$/i);
  if (!match) {
    return { time: clockText.trim(), meridiem: '' };
  }
  return {
    time: match[1],
    meridiem: (match[2] ?? '').toUpperCase(),
  };
}

export function formatTime24To12(
  time24: string,
  options?: { showMeridiem?: boolean },
): string {
  const match = time24.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return time24;
  const hh = Number(match[1]);
  const mm = match[2];
  if (!Number.isFinite(hh) || hh < 0 || hh > 23) return time24;
  const period = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  if (options?.showMeridiem === false) {
    return `${hour12}:${mm}`;
  }
  return `${hour12}:${mm} ${period}`;
}

export function formatHour24To12(hour24: number): string {
  const safe = ((Math.floor(hour24) % 24) + 24) % 24;
  const period = safe >= 12 ? 'PM' : 'AM';
  const hour12 = safe % 12 === 0 ? 12 : safe % 12;
  return `${hour12}:00 ${period}`;
}

export function formatDateTo12Hour(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatMusicHeaderDate(now: Date): string {
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' });
  const day = String(now.getDate()).padStart(2, '0');
  const month = now.toLocaleDateString('en-US', { month: 'short' });
  const year = now.getFullYear();
  return `${weekday} ${day} ${month} ${year}`;
}

export const INACTIVITY_MASCOT_MS = 30_000;
export const PET_PRE_SLEEP_MS = 2800;
export const PET_LOOKING_MS = PET_PRE_SLEEP_MS;
export const PET_WAKE_SEQUENCE_MS = 2700;
export const PET_WAKE_HAPPY_MS = 1800;
export const PET_RESLEEP_COOLDOWN_MS = 800;

export function shouldTriggerSleepLookAround(
  petMood: PetMood,
  lastSleepAtMs: number,
  nowMs: number,
  isKeyboardEvent = false,
): boolean {
  if (petMood !== 'sleep') return false;
  if (isKeyboardEvent) return true;
  return nowMs - lastSleepAtMs >= PET_RESLEEP_COOLDOWN_MS;
}

export function shouldShowPetInCompact(
  mascotEnabled: boolean,
  petMood: PetMood,
): boolean {
  return mascotEnabled && petMood !== 'awake';
}

export function getActiveLyricIndex(lines: LyricLine[], progressSec: number): number {
  if (!lines.length) return -1;
  let active = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (progressSec >= lines[i].time) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}

export function buildMusicAmbientBackground(
  rgbTriplet: string,
  variant: 'pill' | 'expanded',
): string {
  const safeRgb = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(rgbTriplet.trim())
    ? rgbTriplet.trim()
    : '176, 62, 42';
  const bottomAlpha = variant === 'pill' ? 0.58 : 0.48;
  const midAlpha = variant === 'pill' ? 0.30 : 0.24;
  return `linear-gradient(to top, rgba(${safeRgb}, ${bottomAlpha}) 0%, rgba(${safeRgb}, ${midAlpha}) 38%, rgba(${safeRgb}, 0.06) 72%, rgba(7, 9, 14, 0) 100%)`;
}

export function getNextPrayer(
  now: Date,
  schedule: PrayerTimeItem[],
): {
  next: PrayerTimeItem;
  remainingSeconds: number;
} {
  const nowSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const item of schedule) {
    const [hh, mm] = item.time.split(':').map(Number);
    const itemSeconds = hh * 3600 + mm * 60;
    if (itemSeconds > nowSeconds) {
      return {
        next: item,
        remainingSeconds: itemSeconds - nowSeconds,
      };
    }
  }

  const first = schedule[0];
  const [fHh, fMm] = first.time.split(':').map(Number);
  const tomorrowSeconds = 24 * 3600 - nowSeconds + fHh * 3600 + fMm * 60;
  return {
    next: first,
    remainingSeconds: tomorrowSeconds,
  };
}

export function formatPrayerRemainingShort(remainingSeconds: number, lang: Language): string {
  const totalMin = Math.max(1, Math.round(remainingSeconds / 60));
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (lang === 'ar') {
    if (hrs > 0) return `بعد ${hrs} س ${mins} د`;
    return `بعد ${mins} د`;
  }
  if (hrs > 0) return `in ${hrs} h ${mins} min`;
  return `in ${mins} min`;
}

export function computePrayerProgressFraction(
  now: Date,
  schedule: PrayerTimeItem[],
): number {
  if (!schedule.length) return 0;
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const points = schedule.map((item) => {
    const [hh, mm] = item.time.split(':').map(Number);
    return hh * 3600 + mm * 60;
  });

  let nextIdx = points.findIndex((sec) => sec > nowSec);
  if (nextIdx === -1) nextIdx = 0;

  const prevIdx = (nextIdx - 1 + points.length) % points.length;
  const nextSec = points[nextIdx];
  const prevSec = points[prevIdx];

  const span =
    nextSec > prevSec
      ? nextSec - prevSec
      : 24 * 3600 - prevSec + nextSec;
  const elapsed =
    nowSec >= prevSec
      ? nowSec - prevSec
      : 24 * 3600 - prevSec + nowSec;

  if (span <= 0) return 0.5;
  return clamp(elapsed / span, 0.06, 1);
}

export function computeSolarArcPoint(t: number): { x: number; y: number } {
  const clamped = clamp(t, 0, 1);
  const u = 1 - clamped;
  // Quadratic Bezier: P0(14, 48), P1(105, -6), P2(196, 48)
  const x = u * u * 14 + 2 * u * clamped * 105 + clamped * clamped * 196;
  const y = u * u * 48 + 2 * u * clamped * -6 + clamped * clamped * 48;
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
}

export const SOLAR_ARC_SLOTS = [0.04, 0.27, 0.5, 0.73, 0.96] as const;

/**
 * Computes the continuous sun position t in [0.04, 0.96] along the prayer solar arc
 * so the glowing gradient trail fills strictly behind the sun as the day progresses.
 */
export function computeSolarSunProgress(
  now: Date,
  schedule: PrayerTimeItem[],
): number {
  if (schedule.length < 2) return SOLAR_ARC_SLOTS[0];
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const timesSec = schedule.map((item) => {
    const [hh, mm] = item.time.split(':').map(Number);
    return (Number.isFinite(hh) ? hh : 0) * 3600 + (Number.isFinite(mm) ? mm : 0) * 60;
  });

  if (nowSec <= timesSec[0]) return SOLAR_ARC_SLOTS[0];
  const lastIdx = timesSec.length - 1;
  if (nowSec >= timesSec[lastIdx]) return SOLAR_ARC_SLOTS[Math.min(lastIdx, SOLAR_ARC_SLOTS.length - 1)];

  for (let i = 0; i < lastIdx; i++) {
    const startSec = timesSec[i];
    const endSec = timesSec[i + 1];
    if (nowSec >= startSec && nowSec <= endSec) {
      const span = Math.max(1, endSec - startSec);
      const frac = clamp((nowSec - startSec) / span, 0, 1);
      const startT = SOLAR_ARC_SLOTS[Math.min(i, SOLAR_ARC_SLOTS.length - 1)];
      const endT = SOLAR_ARC_SLOTS[Math.min(i + 1, SOLAR_ARC_SLOTS.length - 1)];
      return Number((startT + (endT - startT) * frac).toFixed(4));
    }
  }
  return SOLAR_ARC_SLOTS[0];
}

export function computeHydrationProgress(
  ml: number,
  goalMl = 2000,
): { percent: number; cups: number } {
  const safeMl = Math.max(0, ml);
  const safeGoal = Math.max(250, goalMl);
  return {
    percent: Math.min(100, Math.round((safeMl / safeGoal) * 100)),
    cups: Math.round(safeMl / 250),
  };
}

export function computeTodoStats(items: TodoItem[]): {
  completed: number;
  total: number;
} {
  const total = items.length;
  const completed = items.filter((item) => item.done).length;
  return { completed, total };
}

export type PomodoroPhaseKind = 'focus' | 'short' | 'long';

export interface PomodoroPhaseState {
  kind: PomodoroPhaseKind;
  session: 1 | 2 | 3 | 4;
}

export function getPomodoroPhaseMeta(
  phase: PomodoroPhaseState,
  durations: { focusMin: number; shortMin: number; longMin: number },
): {
  title: string;
  targetMinutes: number;
  filledBars: number; // how many focus bars 1..4 are filled purple
  filledDots: number; // how many inter-session dots 1..3 are filled teal
  activeLabel: '1' | '2' | '3' | '4' | 'long';
} {
  if (phase.kind === 'long') {
    return {
      title: 'Long break · 4 of 4',
      targetMinutes: durations.longMin,
      filledBars: 4,
      filledDots: 3,
      activeLabel: 'long',
    };
  }
  if (phase.kind === 'short') {
    const s = Math.min(3, Math.max(1, phase.session)) as 1 | 2 | 3;
    return {
      title: `Short break · ${s} of 4`,
      targetMinutes: durations.shortMin,
      filledBars: s,
      filledDots: s - 1,
      activeLabel: String(s) as '1' | '2' | '3',
    };
  }
  return {
    title: `Focus · ${phase.session} of 4`,
    targetMinutes: durations.focusMin,
    filledBars: phase.session - 1,
    filledDots: phase.session - 1,
    activeLabel: String(phase.session) as '1' | '2' | '3' | '4',
  };
}

export function getNextPomodoroPhase(current: PomodoroPhaseState): PomodoroPhaseState {
  if (current.kind === 'focus') {
    if (current.session >= 4) {
      return { kind: 'long', session: 4 };
    }
    return { kind: 'short', session: current.session };
  }
  if (current.kind === 'short') {
    const nextSession = Math.min(4, current.session + 1) as 1 | 2 | 3 | 4;
    return { kind: 'focus', session: nextSession };
  }
  return { kind: 'focus', session: 1 };
}

export function getNotchScaleFactor(size: NotchSizePreset): number {
  switch (size) {
    case '115':
      return 1.12;
    case '130':
      return 1.22;
    case '150':
      return 1.34;
    case 'auto':
    case '100':
    default:
      return 1;
  }
}

export function computeStatusRingPercent(
  source: StatusRingSource,
  params: {
    batteryLevel: number;
    waterMl: number;
    waterGoalMl: number;
    todos: TodoItem[];
  },
): number | null {
  if (source === 'off') return null;
  if (source === 'water') {
    return computeHydrationProgress(params.waterMl, params.waterGoalMl).percent;
  }
  if (source === 'todo') {
    const stats = computeTodoStats(params.todos);
    if (stats.total === 0) return 100;
    return Math.round((stats.completed / stats.total) * 100);
  }
  return clamp(params.batteryLevel, 0, 100);
}

export function applyPrayerFineTune(
  schedule: PrayerTimeItem[],
  shifts: Record<PrayerTimeItem['id'], number>,
  baseOffsetMin = 0,
): PrayerTimeItem[] {
  return schedule.map((item) => {
    const delta = (shifts[item.id] ?? 0) + baseOffsetMin;
    if (!delta) return item;
    const [hh, mm] = item.time.split(':').map(Number);
    const total = ((hh * 60 + mm + delta) % (24 * 60) + 24 * 60) % (24 * 60);
    const nextH = String(Math.floor(total / 60)).padStart(2, '0');
    const nextM = String(total % 60).padStart(2, '0');
    return { ...item, time: `${nextH}:${nextM}` };
  });
}

export const PRAYER_METHOD_OPTIONS: Array<{
  id: string;
  labelEn: string;
  labelAr: string;
  aladhanId: number;
}> = [
  {
    id: 'Egyptian Survey',
    labelEn: 'Egyptian General Authority',
    labelAr: 'الهيئة المصرية العامة للمساحة',
    aladhanId: 5,
  },
  {
    id: 'Umm al-Qura',
    labelEn: 'Umm al-Qura (Makkah)',
    labelAr: 'أم القرى (مكة المكرمة)',
    aladhanId: 4,
  },
  {
    id: 'MWL',
    labelEn: 'Muslim World League',
    labelAr: 'رابطة العالم الإسلامي',
    aladhanId: 3,
  },
  {
    id: 'ISNA',
    labelEn: 'ISNA (North America)',
    labelAr: 'الجمعية الإسلامية بأمريكا (ISNA)',
    aladhanId: 2,
  },
  {
    id: 'Karachi',
    labelEn: 'University of Karachi',
    labelAr: 'جامعة العلوم الإسلامية بكراتشي',
    aladhanId: 1,
  },
];

export const ADHAN_VOICE_OPTIONS: Array<{
  id:
    | 'mishary'
    | 'nafees'
    | 'zahrani'
    | 'mustafa'
    | 'alafasy_dubai'
    | 'makkah'
    | 'madinah'
    | 'egypt';
  labelEn: string;
  labelAr: string;
}> = [
  { id: 'mishary', labelEn: 'Mishary Rashid Alafasy', labelAr: 'مشاري راشد العفاسي' },
  { id: 'nafees', labelEn: 'Ahmad Al-Nafees', labelAr: 'أحمد النفيس' },
  { id: 'zahrani', labelEn: 'Mansour Al-Zahrani', labelAr: 'منصور الزهراني' },
  { id: 'makkah', labelEn: 'Masjid al-Haram (Makkah)', labelAr: 'الحرم المكي — مكة المكرمة' },
  { id: 'madinah', labelEn: 'Al-Masjid an-Nabawi (Madinah)', labelAr: 'المسجد النبوي — المدينة المنورة' },
  { id: 'egypt', labelEn: 'Cairo Classic Adhan (Egypt)', labelAr: 'الأذان المصري الكلاسيكي' },
  { id: 'mustafa', labelEn: 'Hafiz Mustafa Özcan', labelAr: 'حافظ مصطفى أوزجان' },
  { id: 'alafasy_dubai', labelEn: 'Mishary Alafasy (Calm)', labelAr: 'مشاري العفاسي (أذان هادئ)' },
];

interface CountrySolarMeta {
  lat: number;
  lng: number;
  tz: number;
  timezone: string;
  defaultOffset: number;
  dst: 'egypt' | 'eu' | 'us' | 'none';
}

const COUNTRY_SOLAR_META: Record<string, CountrySolarMeta> = {
  Egypt: { lat: 30.0444, lng: 31.2357, tz: 2, timezone: 'Africa/Cairo', defaultOffset: 0, dst: 'egypt' },
  'Saudi Arabia': { lat: 24.7136, lng: 46.6753, tz: 3, timezone: 'Asia/Riyadh', defaultOffset: -17, dst: 'none' },
  'United Arab Emirates': { lat: 25.2048, lng: 55.2708, tz: 4, timezone: 'Asia/Dubai', defaultOffset: -33, dst: 'none' },
  Kuwait: { lat: 29.3759, lng: 47.9774, tz: 3, timezone: 'Asia/Kuwait', defaultOffset: -22, dst: 'none' },
  Qatar: { lat: 25.2854, lng: 51.531, tz: 3, timezone: 'Asia/Qatar', defaultOffset: -20, dst: 'none' },
  Bahrain: { lat: 26.2285, lng: 50.586, tz: 3, timezone: 'Asia/Bahrain', defaultOffset: -22, dst: 'none' },
  Oman: { lat: 23.588, lng: 58.3829, tz: 4, timezone: 'Asia/Muscat', defaultOffset: -44, dst: 'none' },
  Jordan: { lat: 31.9454, lng: 35.9284, tz: 3, timezone: 'Asia/Amman', defaultOffset: -13, dst: 'none' },
  Palestine: { lat: 31.7683, lng: 35.2137, tz: 2, timezone: 'Asia/Gaza', defaultOffset: -10, dst: 'none' },
  Lebanon: { lat: 33.8938, lng: 35.5018, tz: 2, timezone: 'Asia/Beirut', defaultOffset: -12, dst: 'eu' },
  Syria: { lat: 33.5138, lng: 36.2765, tz: 3, timezone: 'Asia/Damascus', defaultOffset: -15, dst: 'none' },
  Iraq: { lat: 33.3152, lng: 44.3661, tz: 3, timezone: 'Asia/Baghdad', defaultOffset: -38, dst: 'none' },
  Yemen: { lat: 15.3694, lng: 44.191, tz: 3, timezone: 'Asia/Aden', defaultOffset: -12, dst: 'none' },
  Sudan: { lat: 15.5007, lng: 32.5599, tz: 2, timezone: 'Africa/Khartoum', defaultOffset: -5, dst: 'none' },
  Libya: { lat: 32.8872, lng: 13.1913, tz: 2, timezone: 'Africa/Tripoli', defaultOffset: 72, dst: 'none' },
  Tunisia: { lat: 36.8065, lng: 10.1815, tz: 1, timezone: 'Africa/Tunis', defaultOffset: 84, dst: 'none' },
  Algeria: { lat: 36.7538, lng: 3.0588, tz: 1, timezone: 'Africa/Algiers', defaultOffset: 112, dst: 'none' },
  Morocco: { lat: 33.9716, lng: -6.8498, tz: 1, timezone: 'Africa/Casablanca', defaultOffset: 152, dst: 'none' },
  Turkey: { lat: 41.0082, lng: 28.9784, tz: 3, timezone: 'Europe/Istanbul', defaultOffset: 9, dst: 'none' },
  'United Kingdom': { lat: 51.5072, lng: -0.1276, tz: 0, timezone: 'Europe/London', defaultOffset: 112, dst: 'eu' },
  France: { lat: 48.8566, lng: 2.3522, tz: 1, timezone: 'Europe/Paris', defaultOffset: 116, dst: 'eu' },
  Germany: { lat: 52.52, lng: 13.405, tz: 1, timezone: 'Europe/Berlin', defaultOffset: 72, dst: 'eu' },
  'United States': { lat: 40.7128, lng: -74.006, tz: -5, timezone: 'America/New_York', defaultOffset: 5, dst: 'us' },
  Indonesia: { lat: -6.2088, lng: 106.8456, tz: 7, timezone: 'Asia/Jakarta', defaultOffset: 24, dst: 'none' },
  Malaysia: { lat: 3.139, lng: 101.6869, tz: 8, timezone: 'Asia/Kuala_Lumpur', defaultOffset: 44, dst: 'none' },
};

const EGYPT_GOV_COORDS: Record<string, { lat: number; lng: number; baseOffset: number }> = {
  Cairo: { lat: 30.0444, lng: 31.2357, baseOffset: 0 },
  Giza: { lat: 30.0131, lng: 31.2089, baseOffset: 0 },
  Alexandria: { lat: 31.2001, lng: 29.9187, baseOffset: 5 },
  'Port Said': { lat: 31.2653, lng: 32.3019, baseOffset: -4 },
  Suez: { lat: 29.9668, lng: 32.5498, baseOffset: -5 },
  Ismailia: { lat: 30.5965, lng: 32.2715, baseOffset: -4 },
  Damietta: { lat: 31.4175, lng: 31.8144, baseOffset: -2 },
  Dakahlia: { lat: 31.0409, lng: 31.3785, baseOffset: -1 },
  Sharqia: { lat: 30.5877, lng: 31.502, baseOffset: -1 },
  Qalyubia: { lat: 30.466, lng: 31.1848, baseOffset: 0 },
  Gharbia: { lat: 30.7865, lng: 31.0004, baseOffset: 1 },
  Monufia: { lat: 30.5503, lng: 31.0106, baseOffset: 1 },
  Beheira: { lat: 31.0379, lng: 30.4726, baseOffset: 3 },
  'Kafr El Sheikh': { lat: 31.1107, lng: 30.9388, baseOffset: 1 },
  Faiyum: { lat: 29.3084, lng: 30.8428, baseOffset: 2 },
  'Beni Suef': { lat: 29.0661, lng: 31.0994, baseOffset: 1 },
  Minya: { lat: 28.1099, lng: 30.7503, baseOffset: 2 },
  Asyut: { lat: 27.1809, lng: 31.1837, baseOffset: 0 },
  Sohag: { lat: 26.5569, lng: 31.6948, baseOffset: -2 },
  Qena: { lat: 26.1551, lng: 32.716, baseOffset: -6 },
  Luxor: { lat: 25.6872, lng: 32.6396, baseOffset: -6 },
  Aswan: { lat: 24.0889, lng: 32.8998, baseOffset: -7 },
  'Red Sea': { lat: 27.2579, lng: 33.8116, baseOffset: -10 },
  'New Valley': { lat: 25.439, lng: 30.5586, baseOffset: 3 },
  Matruh: { lat: 31.3543, lng: 27.2373, baseOffset: 16 },
  'North Sinai': { lat: 31.1321, lng: 33.8033, baseOffset: -10 },
  'South Sinai': { lat: 27.9158, lng: 34.3299, baseOffset: -12 },
};

export function resolvePrayerCoordinates(
  countryEn: string,
  cityEn: string,
  cityOffsetMin?: number,
): { lat: number; lng: number; timezone: string } {
  const meta = COUNTRY_SOLAR_META[countryEn] ?? COUNTRY_SOLAR_META.Egypt;
  const offset = cityOffsetMin ?? meta.defaultOffset;
  if (countryEn === 'Egypt') {
    const gov = getGovernorateForCity('Egypt', cityEn);
    const govCoords = gov ? EGYPT_GOV_COORDS[gov] : undefined;
    if (govCoords) {
      const deltaMin = offset - govCoords.baseOffset;
      return {
        lat: govCoords.lat,
        lng: Number((govCoords.lng - deltaMin * 0.25).toFixed(4)),
        timezone: meta.timezone,
      };
    }
  }
  return {
    lat: meta.lat,
    lng: Number((meta.lng - (offset - meta.defaultOffset) * 0.25).toFixed(4)),
    timezone: meta.timezone,
  };
}

function isDstActiveForRule(date: Date, rule: CountrySolarMeta['dst']): boolean {
  if (rule === 'none') return false;
  const y = date.getFullYear();
  const m = date.getMonth(); // 0..11
  const d = date.getDate();

  if (rule === 'egypt') {
    // Egypt DST: last Friday of April -> last Thursday of October
    const aprLast = new Date(y, 3, 30);
    const lastFriApr = 30 - ((aprLast.getDay() - 5 + 7) % 7);
    const octLast = new Date(y, 9, 31);
    const lastThuOct = 31 - ((octLast.getDay() - 4 + 7) % 7);
    if (m > 3 && m < 9) return true;
    if (m === 3) return d >= lastFriApr;
    if (m === 9) return d <= lastThuOct;
    return false;
  }
  if (rule === 'eu') {
    const marLast = new Date(y, 2, 31);
    const lastSunMar = 31 - marLast.getDay();
    const octLast = new Date(y, 9, 31);
    const lastSunOct = 31 - octLast.getDay();
    if (m > 2 && m < 9) return true;
    if (m === 2) return d >= lastSunMar;
    if (m === 9) return d < lastSunOct;
    return false;
  }
  // US DST: 2nd Sunday of March -> 1st Sunday of November
  if (m > 2 && m < 10) return true;
  if (m === 2) {
    const mar1 = new Date(y, 2, 1).getDay();
    const secondSun = 1 + ((7 - mar1) % 7) + 7;
    return d >= secondSun;
  }
  if (m === 10) {
    const nov1 = new Date(y, 10, 1).getDay();
    const firstSun = 1 + ((7 - nov1) % 7);
    return d < firstSun;
  }
  return false;
}

function julianDayFromYmd(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function formatFloatHoursTo24(hoursFloat: number): string {
  const totalMin = ((Math.round(hoursFloat * 60) % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const mm = String(totalMin % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function computeAstronomicalPrayerSchedule(
  date: Date,
  countryEn: string,
  cityOffsetMin: number,
  methodName: string,
  cityEn?: string,
): PrayerTimeItem[] {
  const meta = COUNTRY_SOLAR_META[countryEn] ?? COUNTRY_SOLAR_META.Egypt;
  const resolvedCoords = resolvePrayerCoordinates(countryEn, cityEn ?? '', cityOffsetMin);
  const latDeg = resolvedCoords.lat;
  const lngDeg = resolvedCoords.lng;
  const tzHours = meta.tz + (isDstActiveForRule(date, meta.dst) ? 1 : 0);

  const deg2rad = (deg: number) => (deg * Math.PI) / 180;
  const rad2deg = (rad: number) => (rad * 180) / Math.PI;
  const fixAngle = (deg: number) => ((deg % 360) + 360) % 360;
  const fixHours = (h: number) => ((h % 24) + 24) % 24;

  const jd = julianDayFromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lngDeg / (15 * 24);
  const d = jd - 2451545.0;

  const computeSolarAtDayOffset = (dayFrac: number) => {
    const dt = d + dayFrac;
    const g = fixAngle(357.529 + 0.98560028 * dt);
    const q = fixAngle(280.459 + 0.98564736 * dt);
    const L = fixAngle(q + 1.915 * Math.sin(deg2rad(g)) + 0.02 * Math.sin(deg2rad(2 * g)));
    const e = 23.439 - 0.00000036 * dt;
    const RA = fixHours(rad2deg(Math.atan2(Math.cos(deg2rad(e)) * Math.sin(deg2rad(L)), Math.cos(deg2rad(L)))) / 15);
    let eqT = q / 15 - RA;
    if (eqT > 12) eqT -= 24;
    if (eqT < -12) eqT += 24;
    const decl = rad2deg(Math.asin(Math.sin(deg2rad(e)) * Math.sin(deg2rad(L))));
    return { eqT, decl };
  };

  const hourAngleTime = (angleDeg: number, dayFrac: number, direction: -1 | 1): number => {
    const { eqT, decl } = computeSolarAtDayOffset(dayFrac);
    const midday = 12 + tzHours - lngDeg / 15 - eqT;
    const num = -Math.sin(deg2rad(angleDeg)) - Math.sin(deg2rad(latDeg)) * Math.sin(deg2rad(decl));
    const den = Math.cos(deg2rad(latDeg)) * Math.cos(deg2rad(decl));
    const cosHA = clamp(num / den, -1, 1);
    const t = rad2deg(Math.acos(cosHA)) / 15;
    return midday + direction * t;
  };

  const normMethod = methodName.toLowerCase();
  const fajrAngle = normMethod.includes('isna') ? 15 : normMethod.includes('qura') ? 18.5 : normMethod.includes('karachi') || normMethod.includes('mwl') ? 18 : 19.5;
  const ishaIsFixedOffset = normMethod.includes('qura');
  const ishaAngle = normMethod.includes('isna') ? 15 : normMethod.includes('mwl') ? 17 : normMethod.includes('karachi') ? 18 : 17.5;

  const noonEq = computeSolarAtDayOffset(0.5);
  const dhuhrHours = 12 + tzHours - lngDeg / 15 - noonEq.eqT;
  const fajrHours = hourAngleTime(fajrAngle, 0.2, -1);
  const maghribHours = hourAngleTime(0.833, 0.7, 1);

  const asrSolar = computeSolarAtDayOffset(0.6);
  const asrAltDeg = -rad2deg(Math.atan(1 / (1 + Math.tan(deg2rad(Math.abs(latDeg - asrSolar.decl))))));
  const asrHours = hourAngleTime(asrAltDeg, 0.6, 1);

  const ishaHours = ishaIsFixedOffset
    ? maghribHours + 1.5
    : hourAngleTime(ishaAngle, 0.78, 1);

  return [
    { id: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr', time: formatFloatHoursTo24(fajrHours) },
    { id: 'dhuhr', nameAr: 'الظهر', nameEn: 'Dhuhr', time: formatFloatHoursTo24(dhuhrHours) },
    { id: 'asr', nameAr: 'العصر', nameEn: 'Asr', time: formatFloatHoursTo24(asrHours) },
    { id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib', time: formatFloatHoursTo24(maghribHours) },
    { id: 'isha', nameAr: 'العشاء', nameEn: 'Isha', time: formatFloatHoursTo24(ishaHours) },
  ];
}

export function toggleDockPage(
  current: IslandMode[],
  target: IslandMode,
): IslandMode[] {
  const validIds = new Set(ALL_DOCK_PAGE_OPTIONS.map((o) => o.id));
  if (!validIds.has(target)) return current;
  if (current.includes(target)) {
    if (current.length <= 1) return current;
    return current.filter((id) => id !== target);
  }
  return [...current, target];
}

export function setDockPageVisibility(
  current: IslandMode[],
  target: IslandMode,
  visible: boolean,
): IslandMode[] {
  const validIds = new Set(ALL_DOCK_PAGE_OPTIONS.map((o) => o.id));
  if (!validIds.has(target)) return current;
  if (visible) {
    return current.includes(target) ? current : [...current, target];
  }
  const filtered = current.filter((id) => id !== target);
  return filtered.length > 0 ? filtered : current;
}

export function resolveEffectiveDockPages(settings: IslandSettings): IslandMode[] {
  let pages = [...settings.dockPages];

  if (settings.showTodayPage && !pages.includes('resting')) pages.push('resting');
  if (!settings.showTodayPage) pages = pages.filter((id) => id !== 'resting');

  if (settings.showWidgetsPage && !pages.includes('widgets')) pages.push('widgets');
  if (!settings.showWidgetsPage) pages = pages.filter((id) => id !== 'widgets');

  if (settings.showPrayerPage && !pages.includes('prayer')) pages.push('prayer');
  if (!settings.showPrayerPage) pages = pages.filter((id) => id !== 'prayer');

  return pages.length > 0 ? pages : [...DEFAULT_DOCK_PAGES];
}

export function sanitizeSettings(
  raw: Partial<IslandSettings> | null | undefined,
): IslandSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_ISLAND_SETTINGS };
  const merged = { ...DEFAULT_ISLAND_SETTINGS, ...raw };
  const validSizes = new Set<NotchSizePreset>(['auto', '100', '115', '130', '150']);
  const validRings = new Set<StatusRingSource>(['auto', 'water', 'todo', 'off']);
  const validWidgets = new Set<WidgetKind>([
    'this-week',
    'next-prayer',
    'water',
    'focus-today',
    'world-clock',
    'battery',
    'moon',
    'countdown',
    'weather',
  ]);
  const validGoals = new Set([1500, 2000, 2500, 3000]);
  const validDockIds = new Set(ALL_DOCK_PAGE_OPTIONS.map((o) => o.id));
  const cleanedDock = Array.isArray(raw.dockPages)
    ? Array.from(new Set(raw.dockPages.filter((id): id is IslandMode => validDockIds.has(id))))
    : [];
  const resolvedCountry =
    typeof merged.prayerCountry === 'string' && merged.prayerCountry.trim()
      ? merged.prayerCountry
      : 'Egypt';
  const countryMeta = findPrayerCountry(resolvedCountry);
  const isLegacyUnsetMethod = !raw.prayerMethodCustomized && merged.prayerMethod === 'MWL';
  const resolvedPrayerMethod =
    isLegacyUnsetMethod && countryMeta.defaultMethod !== 'MWL'
      ? countryMeta.defaultMethod
      : merged.prayerMethod;

  return {
    ...merged,
    notchSize: validSizes.has(merged.notchSize) ? merged.notchSize : 'auto',
    statusRing: validRings.has(merged.statusRing) ? merged.statusRing : 'auto',
    prayerLocationMode: raw.prayerLocationMode === 'auto' ? 'auto' : 'manual',
    showDateTime: raw.showDateTime !== false,
    motionBlur: Boolean(raw.motionBlur),
    lyricsLeadSec:
      raw.lyricsLeadSec === 0.3 || raw.lyricsLeadSec === 0.6 || raw.lyricsLeadSec === 1
        ? raw.lyricsLeadSec
        : 0,
    prayerAutoLat:
      typeof raw.prayerAutoLat === 'number' && Number.isFinite(raw.prayerAutoLat)
        ? raw.prayerAutoLat
        : undefined,
    prayerAutoLng:
      typeof raw.prayerAutoLng === 'number' && Number.isFinite(raw.prayerAutoLng)
        ? raw.prayerAutoLng
        : undefined,
    prayerCountry: resolvedCountry,
    prayerCity:
      typeof merged.prayerCity === 'string' && merged.prayerCity.trim()
        ? merged.prayerCity
        : 'Cairo',
    prayerMethod: resolvedPrayerMethod,
    prayerMethodCustomized: Boolean(raw.prayerMethodCustomized),
    prayerAdhanVoice:
      raw.prayerAdhanVoice &&
      ADHAN_VOICE_OPTIONS.some((opt) => opt.id === raw.prayerAdhanVoice)
        ? raw.prayerAdhanVoice
        : 'mishary',
    dockPages: cleanedDock.length > 0 ? cleanedDock : [...DEFAULT_DOCK_PAGES],
    leftWidget: validWidgets.has(merged.leftWidget) ? merged.leftWidget : 'this-week',
    rightWidget: validWidgets.has(merged.rightWidget) ? merged.rightWidget : 'next-prayer',
    glassTint: clamp(Number(merged.glassTint), 10, 90),
    calendarWeekStart: raw.calendarWeekStart === 'monday' ? 'monday' : 'sunday',
    calendarDefaultView: raw.calendarDefaultView === 'week' ? 'week' : 'month',
    googleCalendarIcalUrl:
      typeof raw.googleCalendarIcalUrl === 'string' &&
      /^https?:\/\//i.test(raw.googleCalendarIcalUrl.trim())
        ? raw.googleCalendarIcalUrl.trim()
        : undefined,
    pomodoroFocusMin: clamp(Number(merged.pomodoroFocusMin), 5, 90),
    pomodoroShortBreakMin: clamp(Number(merged.pomodoroShortBreakMin), 1, 30),
    pomodoroLongBreakMin: clamp(Number(merged.pomodoroLongBreakMin), 5, 60),
    waterDailyGoalMl: validGoals.has(merged.waterDailyGoalMl)
      ? merged.waterDailyGoalMl
      : 2000,
    waterBottleMl: clamp(Number(merged.waterBottleMl), 100, 1000),
    waterActiveFromHour: clamp(Number(merged.waterActiveFromHour), 0, 22),
    waterActiveUntilHour: clamp(Number(merged.waterActiveUntilHour), 1, 23),
    clipboardKeepMax: clamp(Number(merged.clipboardKeepMax), 5, 50),
    prayerShifts: {
      ...DEFAULT_ISLAND_SETTINGS.prayerShifts,
      ...(raw.prayerShifts ?? {}),
    },
  };
}

export function shouldShowExternalLyricsPill(
  mode: IslandMode,
  expanded: boolean,
  isPlaying: boolean,
  showLyrics: boolean,
): boolean {
  if (expanded || !isPlaying) return false;
  if (
    mode === 'osd' ||
    mode === 'notification' ||
    mode === 'adhan' ||
    mode === 'call' ||
    mode === 'search' ||
    mode === 'ask' ||
    mode === 'closed'
  ) {
    return false;
  }
  if (mode === 'lyrics') return true;
  return showLyrics;
}

export function resolveCollapsedMode(
  currentMode: IslandMode,
  activity: {
    isPlaying: boolean;
    timerRunning: boolean;
    callAccepted: boolean;
  },
): IslandMode {
  if (currentMode === 'closed') return 'closed';
  if (currentMode === 'adhan') return 'adhan';
  if (currentMode === 'performance') return 'performance';
  if (currentMode === 'downloads') return 'downloads';
  if ((currentMode === 'music' || currentMode === 'lyrics') && activity.isPlaying) {
    return currentMode;
  }
  if (currentMode === 'timer' && activity.timerRunning) {
    return 'timer';
  }
  if (currentMode === 'call' && activity.callAccepted) {
    return 'call';
  }
  return 'resting';
}

export function shouldAutoHideIsland(params: {
  mode: IslandMode;
  expanded: boolean;
  openTrigger: 'hover' | 'click';
  showExternalLyrics: boolean;
  showPetInCompact: boolean;
  timerRunning: boolean;
  inOpenApp?: boolean;
  hideInFullscreen?: boolean;
  pinned?: boolean;
  peeking?: boolean;
}): boolean {
  if (!params.inOpenApp) return false;
  if (params.hideInFullscreen === false) return false;
  if (params.pinned || params.peeking || params.expanded) return false;
  if (
    params.mode === 'osd' ||
    params.mode === 'notification' ||
    params.mode === 'adhan' ||
    params.mode === 'call' ||
    params.mode === 'search' ||
    params.mode === 'ask'
  ) {
    return false;
  }
  return true;
}

export function computeIslandDimensions(
  mode: IslandMode,
  expanded: boolean,
  config: IslandConfig,
  options?: {
    inOpenApp?: boolean;
    externalLyrics?: boolean;
    showLyrics?: boolean;
    showPetInCompact?: boolean;
    osdKind?: OsdState['kind'];
  },
): {
  width: number;
  height: number;
  radius: number;
  topOffset: number;
} {
  const inOpenApp = Boolean(options?.inOpenApp);
  const baseTop = inOpenApp ? 0 : config.placement === 'notch' ? 0 : 10;
  const compactHeight = inOpenApp ? 36 : 32;
  const idleW = clamp(config.idleWidth, 112, 320);

  if (mode === 'closed') {
    return {
      width: 100,
      height: 10,
      radius: 99,
      topOffset: config.placement === 'notch' ? 0 : 6,
    };
  }

  if (!expanded) {
    if (options?.externalLyrics) {
      return {
        width: 280,
        height: inOpenApp ? 36 : 32,
        radius: Math.min(config.cornerRadius, 20),
        topOffset: baseTop,
      };
    }

    switch (mode) {
      case 'osd':
        if (options?.osdKind === 'pomodoro-done') {
          return {
            width: 356,
            height: 58,
            radius: config.placement === 'notch' ? 24 : 28,
            topOffset: baseTop,
          };
        }
        if (options?.osdKind === 'battery') {
          return {
            width: 298,
            height: 52,
            radius: config.placement === 'notch' ? 22 : 26,
            topOffset: baseTop,
          };
        }
        return {
          width:
            options?.osdKind === 'volume' || options?.osdKind === 'brightness' || !options?.osdKind
              ? 276
              : 292,
          height: 32,
          radius: Math.min(config.cornerRadius, 20),
          topOffset: baseTop,
        };
      case 'call':
        return {
          width: 276,
          height: 38,
          radius: Math.min(config.cornerRadius, 22),
          topOffset: baseTop,
        };
      case 'adhan':
        return {
          width: 316,
          height: 40,
          radius: Math.min(config.cornerRadius, 22),
          topOffset: baseTop,
        };
      case 'notification':
        return {
          width: 344,
          height: 50,
          radius: Math.min(config.cornerRadius, 22),
          topOffset: baseTop,
        };
      case 'music':
      case 'lyrics':
      case 'timer':
      case 'prayer':
      case 'water':
      case 'shelf':
      case 'clipboard':
      case 'todo':
      case 'widgets':
      case 'headphones':
      case 'charging':
        return {
          width: Math.max(idleW, 232),
          height: 34,
          radius: Math.min(config.cornerRadius, 20),
          topOffset: baseTop,
        };
      case 'search':
        return {
          width: 310,
          height: 40,
          radius: Math.min(config.cornerRadius, 22),
          topOffset: baseTop,
        };
      case 'ask':
        return {
          width: 344,
          height: 42,
          radius: Math.min(config.cornerRadius, 22),
          topOffset: baseTop,
        };
      case 'resting':
      default:
        return {
          width: options?.showPetInCompact ? Math.max(idleW, 180) : idleW,
          height: compactHeight,
          radius: Math.min(config.cornerRadius, 20),
          topOffset: baseTop,
        };
    }
  }

  // Expanded dimensions (uniform 416x176 dashboard size across all pages so switching never jumps)
  const expRadius = clamp(config.cornerRadius + 2, 18, 28);
  switch (mode) {
    case 'osd':
      return { width: 310, height: 76, radius: expRadius, topOffset: baseTop };
    case 'call':
      return { width: 360, height: 104, radius: expRadius, topOffset: baseTop };
    case 'search':
    case 'ask':
    case 'music':
    case 'resting':
    case 'lyrics':
    case 'timer':
    case 'notification':
    case 'prayer':
    case 'water':
    case 'shelf':
    case 'clipboard':
    case 'todo':
    case 'widgets':
    case 'headphones':
    case 'charging':
    default:
      return {
        width: 416,
        height: 176,
        radius: expRadius,
        topOffset: baseTop,
      };
  }
}

export function filterApps(
  query: string,
  apps: DesktopAppItem[],
): DesktopAppItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return apps;
  return apps.filter(
    (app) =>
      app.nameEn.toLowerCase().includes(normalized) ||
      app.nameAr.toLowerCase().includes(normalized) ||
      app.subtitleEn.toLowerCase().includes(normalized) ||
      app.subtitleAr.toLowerCase().includes(normalized),
  );
}

const WINDOW_APP_PRESETS: Array<{ appId: WindowAppId; title: string }> = [
  { appId: 'browser', title: 'Microsoft Edge' },
  { appId: 'vscode', title: 'WinIsland.ps1 — VS Code' },
  { appId: 'terminal', title: 'Windows Terminal' },
  { appId: 'spotify', title: 'Spotify' },
];

export function createNextWindowTab(
  existingTabs: WindowAppTab[],
  forcedAppId?: WindowAppId,
  context?: {
    title?: string;
    contextSender?: string;
    contextMessage?: string;
  },
): { tabs: WindowAppTab[]; activeId: string } {
  const targetPreset = forcedAppId
    ? WINDOW_APP_PRESETS.find((p) => p.appId === forcedAppId) ?? WINDOW_APP_PRESETS[0]
    : WINDOW_APP_PRESETS[existingTabs.length % WINDOW_APP_PRESETS.length];

  const countSameApp = existingTabs.filter((t) => t.appId === targetPreset.appId).length;
  const nextId = `tab-${targetPreset.appId}-${existingTabs.length + 1}-${Date.now().toString(36).slice(-4)}`;
  const baseTitle = context?.title?.trim() || targetPreset.title;
  const title =
    !context?.title && countSameApp > 0 ? `${baseTitle} (${countSameApp + 1})` : baseTitle;

  const newTab: WindowAppTab = {
    id: nextId,
    appId: targetPreset.appId,
    title,
    contextSender: context?.contextSender,
    contextMessage: context?.contextMessage,
  };

  return {
    tabs: [...existingTabs, newTab],
    activeId: nextId,
  };
}

export function closeWindowTab(
  tabs: WindowAppTab[],
  targetId: string,
  currentActiveId: string | null,
): { tabs: WindowAppTab[]; activeId: string | null } {
  const idx = tabs.findIndex((t) => t.id === targetId);
  if (idx === -1) {
    return { tabs, activeId: currentActiveId };
  }
  const nextTabs = tabs.filter((t) => t.id !== targetId);
  if (nextTabs.length === 0) {
    return { tabs: [], activeId: null };
  }
  if (currentActiveId !== targetId) {
    return { tabs: nextTabs, activeId: currentActiveId };
  }
  const nextIndex = Math.min(idx, nextTabs.length - 1);
  return { tabs: nextTabs, activeId: nextTabs[nextIndex].id };
}

export function sanitizeConfig(raw: Partial<IslandConfig> | null | undefined): IslandConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_ISLAND_CONFIG };
  const validMaterials = new Set(['obsidian', 'acrylic']);
  const validPlacements = new Set(['floating', 'notch']);
  return {
    material: validMaterials.has(raw.material ?? '')
      ? (raw.material as IslandConfig['material'])
      : DEFAULT_ISLAND_CONFIG.material,
    placement: validPlacements.has(raw.placement ?? '')
      ? (raw.placement as IslandConfig['placement'])
      : DEFAULT_ISLAND_CONFIG.placement,
    idleWidth: clamp(
      typeof raw.idleWidth === 'number' ? raw.idleWidth : DEFAULT_ISLAND_CONFIG.idleWidth,
      120,
      320,
    ),
    cornerRadius: clamp(
      typeof raw.cornerRadius === 'number' ? raw.cornerRadius : DEFAULT_ISLAND_CONFIG.cornerRadius,
      10,
      30,
    ),
    accentColor:
      typeof raw.accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(raw.accentColor)
        ? raw.accentColor
        : DEFAULT_ISLAND_CONFIG.accentColor,
    showWeather:
      typeof raw.showWeather === 'boolean' ? raw.showWeather : DEFAULT_ISLAND_CONFIG.showWeather,
    showVisualizer:
      typeof raw.showVisualizer === 'boolean'
        ? raw.showVisualizer
        : DEFAULT_ISLAND_CONFIG.showVisualizer,
  };
}

export interface WindowsExportOptions {
  startWithWindows?: boolean;
  mascotEnabled?: boolean;
  openTrigger?: 'hover' | 'click';
  appUrl?: string;
}

export function generateWindowsPowerShellScript(
  config: IslandConfig,
  options?: WindowsExportOptions,
): string {
  const safeConfig = sanitizeConfig(config);
  const startWithWindows = options?.startWithWindows ?? true;
  const mascotEnabled = options?.mascotEnabled ?? true;
  const openTrigger = options?.openTrigger ?? 'hover';
  const bgHex = safeConfig.material === 'acrylic' ? '#D80F141E' : '#F7000000';
  const fgHex = '#F8FAFC';
  const mutedHex = '#94A3B8';
  const borderHex = '#263142';
  const topMargin = safeConfig.placement === 'notch' ? 0 : 10;
  const idleW = safeConfig.idleWidth;
  const expandedW = Math.max(idleW + 170, 416);
  const radius = safeConfig.cornerRadius;
  const accent = safeConfig.accentColor;

  return `#Requires -Version 5.1
<#
  WinIsland — Standalone Notch-Only + System Tray App for Windows 10 / 11
  Runs ONLY the Dynamic Island notch at the top-center + WinIsland System Tray icon.
  Start with Windows (per Settings permission): ${startWithWindows ? 'ENABLED' : 'DISABLED'}
  Run silently: powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File .\\WinIsland-Notch.ps1
#>

Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$AutoStartWithWindows = $${startWithWindows ? 'true' : 'false'}
$ShowMascotEyes       = $${mascotEnabled ? 'true' : 'false'}
$OpenOnHover          = $${openTrigger === 'hover' ? 'true' : 'false'}
$RunRegPath           = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'
$RunRegName           = 'WinIslandNotch'
$ScriptFullPath       = $MyInvocation.MyCommand.Path

function Set-WinIslandStartup([bool]$Enable) {
    try {
        if ($Enable -and $ScriptFullPath) {
            if (-not (Test-Path $RunRegPath)) { New-Item -Path $RunRegPath -Force | Out-Null }
            $cmd = "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \`"$ScriptFullPath\`""
            Set-ItemProperty -Path $RunRegPath -Name $RunRegName -Value $cmd -Force
        } else {
            Remove-ItemProperty -Path $RunRegPath -Name $RunRegName -ErrorAction SilentlyContinue
        }
    } catch {}
}

function Test-WinIslandStartup {
    try {
        $val = Get-ItemProperty -Path $RunRegPath -Name $RunRegName -ErrorAction SilentlyContinue
        return $null -ne $val
    } catch { return $false }
}

if ($AutoStartWithWindows) {
    Set-WinIslandStartup -Enable $true
}

Add-Type @"
using System;
using System.Runtime.InteropServices;

public static class WinMediaKeys {
    [DllImport("user32.dll")]
    public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

    [DllImport("user32.dll")]
    public static extern short GetKeyState(int nVirtKey);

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

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    public static extern uint RegisterApplicationRestart(string pwzCommandline, int dwFlags);

    public static bool IsCapsLockOn() {
        return (GetKeyState(VK_CAPITAL) & 0x0001) != 0;
    }
}
"@
try { [WinMediaKeys]::RegisterApplicationRestart("--restarted-by-windows", 0) | Out-Null } catch {}

# Build the exact NUSA System Tray & App Icon (white-to-lavender squircle + black visor + glowing pill eyes)
function New-WinIslandTrayIcon {
    $bmp = New-Object System.Drawing.Bitmap(64, 64)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::Transparent)

    $tileRect = New-Object System.Drawing.Rectangle(2, 2, 60, 60)
    $tileBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $tileRect,
        [System.Drawing.Color]::FromArgb(255, 247, 248, 252),
        [System.Drawing.Color]::FromArgb(255, 154, 148, 248),
        [System.Drawing.Drawing2D.LinearGradientMode]::Vertical
    )
    $visorBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 11, 12, 16))
    $eyeGlowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(75, 255, 255, 255))
    $eyeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)

    $tilePath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $tilePath.AddArc(2, 2, 26, 26, 180, 90)
    $tilePath.AddArc(36, 2, 26, 26, 270, 90)
    $tilePath.AddArc(36, 36, 26, 26, 0, 90)
    $tilePath.AddArc(2, 36, 26, 26, 90, 90)
    $tilePath.CloseFigure()
    $g.FillPath($tileBrush, $tilePath)

    $visorPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $visorPath.AddArc(12, 14, 18, 18, 180, 90)
    $visorPath.AddArc(34, 14, 18, 18, 270, 90)
    $visorPath.AddArc(34, 32, 18, 18, 0, 90)
    $visorPath.AddArc(12, 32, 18, 18, 90, 90)
    $visorPath.CloseFigure()
    $g.FillPath($visorBrush, $visorPath)

    $g.FillEllipse($eyeGlowBrush, 20, 24, 10, 16)
    $g.FillEllipse($eyeGlowBrush, 34, 24, 10, 16)
    $g.FillEllipse($eyeBrush, 22, 26, 6, 12)
    $g.FillEllipse($eyeBrush, 36, 26, 6, 12)

    $hIcon = $bmp.GetHicon()
    $icon = [System.Drawing.Icon]::FromHandle($hIcon)
    $g.Dispose()
    return $icon
}

$xaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="NUSA"
        WindowStyle="None"
        AllowsTransparency="True"
        Background="Transparent"
        Topmost="True"
        ShowInTaskbar="False"
        ResizeMode="NoResize"
        Width="${expandedW}"
        Height="184">
  <Grid VerticalAlignment="Top" HorizontalAlignment="Center">
    <Border x:Name="IslandShell"
            Width="${idleW}"
            Height="32"
            CornerRadius="${radius}"
            Background="${bgHex}"
            BorderBrush="${borderHex}"
            BorderThickness="1"
            Padding="14,5"
            Cursor="Hand">
      <Border.Effect>
        <DropShadowEffect BlurRadius="24" ShadowDepth="6" Opacity="0.52" Color="#000000"/>
      </Border.Effect>
      <Grid>
        <!-- Compact Notch Row (Clock + Optional Mascot Eyes) -->
        <Grid x:Name="CompactRow" VerticalAlignment="Center">
          <Grid.ColumnDefinitions>
            <ColumnDefinition Width="Auto"/>
            <ColumnDefinition Width="*"/>
            <ColumnDefinition Width="Auto"/>
          </Grid.ColumnDefinitions>
          <Ellipse x:Name="StatusDot" Width="8" Height="8" Fill="${accent}" VerticalAlignment="Center" Margin="0,0,8,0"/>
          <TextBlock x:Name="ClockText" Grid.Column="1" Text="12:00 PM" Foreground="${fgHex}"
                     HorizontalAlignment="Center" FontFamily="Segoe UI Variable, Segoe UI" FontSize="13"
                     FontWeight="Bold" VerticalAlignment="Center"/>
          <TextBlock x:Name="BatteryText" Grid.Column="2" Text="AC" Foreground="${mutedHex}"
                     FontFamily="Consolas" FontSize="11" VerticalAlignment="Center" Margin="8,0,0,0"/>
        </Grid>

        <!-- Expanded Quick Controls -->
        <StackPanel x:Name="ExpandedPanel" Visibility="Collapsed" Orientation="Vertical">
          <Grid Margin="0,0,0,10">
            <Grid.ColumnDefinitions>
              <ColumnDefinition Width="*"/>
              <ColumnDefinition Width="Auto"/>
            </Grid.ColumnDefinitions>
            <StackPanel>
              <TextBlock x:Name="ExpandedClock" Text="12:00 PM" Foreground="${fgHex}"
                         FontFamily="Segoe UI Variable, Segoe UI" FontSize="16" FontWeight="Bold"/>
              <TextBlock x:Name="SystemStatsText" Text="WinIsland Notch · Ready" Foreground="${mutedHex}"
                         FontFamily="Consolas" FontSize="11" Margin="0,2,0,0"/>
            </StackPanel>
            <Button x:Name="HideBtn" Grid.Column="1" Content="Hide" Padding="10,4"
                    Background="#263142" Foreground="${fgHex}" BorderThickness="0" Cursor="Hand"/>
          </Grid>

          <StackPanel Orientation="Horizontal" HorizontalAlignment="Center">
            <Button x:Name="PrevBtn" Content="Prev" Width="62" Height="30" Margin="0,0,6,0"
                    Background="#1E293B" Foreground="${fgHex}" BorderThickness="0" Cursor="Hand"/>
            <Button x:Name="PlayBtn" Content="Play / Pause" Width="98" Height="30" Margin="0,0,6,0"
                    Background="${accent}" Foreground="#080B12" FontWeight="Bold" BorderThickness="0" Cursor="Hand"/>
            <Button x:Name="NextBtn" Content="Next" Width="62" Height="30" Margin="0,0,6,0"
                    Background="#1E293B" Foreground="${fgHex}" BorderThickness="0" Cursor="Hand"/>
            <Button x:Name="VolDownBtn" Content="Vol-" Width="52" Height="30" Margin="0,0,4,0"
                    Background="#1E293B" Foreground="${fgHex}" BorderThickness="0" Cursor="Hand"/>
            <Button x:Name="VolUpBtn" Content="Vol+" Width="52" Height="30"
                    Background="#1E293B" Foreground="${fgHex}" BorderThickness="0" Cursor="Hand"/>
          </StackPanel>
        </StackPanel>
      </Grid>
    </Border>
  </Grid>
</Window>
"@

$reader = New-Object System.Xml.XmlNodeReader ([xml]$xaml)
$window = [Windows.Markup.XamlReader]::Load($reader)

$screenWidth = [System.Windows.SystemParameters]::PrimaryScreenWidth
$window.Left = ($screenWidth - $window.Width) / 2
$window.Top = ${topMargin}

$islandShell   = $window.FindName("IslandShell")
$compactRow    = $window.FindName("CompactRow")
$expandedPanel = $window.FindName("ExpandedPanel")
$clockText     = $window.FindName("ClockText")
$batteryText   = $window.FindName("BatteryText")
$expandedClock = $window.FindName("ExpandedClock")
$statsText     = $window.FindName("SystemStatsText")
$script:isExpanded = $false
$script:lastCaps   = [WinMediaKeys]::IsCapsLockOn()

function Expand-Island {
    $script:isExpanded = $true
    $islandShell.Width = ${expandedW}
    $islandShell.Height = 114
    $compactRow.Visibility = [System.Windows.Visibility]::Collapsed
    $expandedPanel.Visibility = [System.Windows.Visibility]::Visible
}

function Collapse-Island {
    $script:isExpanded = $false
    $islandShell.Width = ${idleW}
    $islandShell.Height = 32
    $expandedPanel.Visibility = [System.Windows.Visibility]::Collapsed
    $compactRow.Visibility = [System.Windows.Visibility]::Visible
}

$window.FindName("PrevBtn").Add_Click({ [WinMediaKeys]::SendKey([WinMediaKeys]::VK_MEDIA_PREV_TRACK) })
$window.FindName("PlayBtn").Add_Click({ [WinMediaKeys]::SendKey([WinMediaKeys]::VK_MEDIA_PLAY_PAUSE) })
$window.FindName("NextBtn").Add_Click({ [WinMediaKeys]::SendKey([WinMediaKeys]::VK_MEDIA_NEXT_TRACK) })
$window.FindName("VolDownBtn").Add_Click({ [WinMediaKeys]::SendKey([WinMediaKeys]::VK_VOLUME_DOWN) })
$window.FindName("VolUpBtn").Add_Click({ [WinMediaKeys]::SendKey([WinMediaKeys]::VK_VOLUME_UP) })
$window.FindName("HideBtn").Add_Click({ $window.Hide() })

if ($OpenOnHover) {
    $islandShell.Add_MouseEnter({ Expand-Island })
    $islandShell.Add_MouseLeave({ Collapse-Island })
} else {
    $islandShell.Add_MouseLeftButtonUp({
        if ($script:isExpanded) { Collapse-Island } else { Expand-Island }
    })
}

# System Tray Icon (lives quietly in Windows System Tray ^)
$nusaIcon = New-WinIslandTrayIcon
try {
    $window.Icon = [System.Windows.Interop.Imaging]::CreateBitmapSourceFromHIcon(
        $nusaIcon.Handle,
        [System.Windows.Int32Rect]::Empty,
        [System.Windows.Media.Imaging.BitmapSizeOptions]::FromEmptyOptions()
    )
} catch {}
$trayIcon = New-Object System.Windows.Forms.NotifyIcon
$trayIcon.Icon = $nusaIcon
$trayIcon.Text = "NUSA"
$trayIcon.Visible = $true

$trayMenu = New-Object System.Windows.Forms.ContextMenuStrip
$toggleItem = $trayMenu.Items.Add("Show / Hide Notch")
$toggleItem.Add_Click({
    if ($window.Visibility -eq [System.Windows.Visibility]::Visible) { $window.Hide() } else { $window.Show() }
})

$startupItem = $trayMenu.Items.Add("Start with Windows")
$startupItem.CheckOnClick = $true
$startupItem.Checked = (Test-WinIslandStartup)
$startupItem.Add_Click({
    Set-WinIslandStartup -Enable $startupItem.Checked
})
${
  options?.appUrl && /^https:\/\//i.test(options.appUrl) && !/localhost|127\.0\.0\.1/i.test(options.appUrl)
    ? `
$webAppItem = $trayMenu.Items.Add("Open Full NUSA Studio")
$webAppItem.Add_Click({
    try { Start-Process "${options.appUrl.replace(/"/g, '')}" } catch {}
})
`
    : ''
}
$trayMenu.Items.Add("-") | Out-Null
$exitItem = $trayMenu.Items.Add("Exit NUSA")
$exitItem.Add_Click({
    $trayIcon.Visible = $false
    $trayIcon.Dispose()
    $window.Close()
})

$trayIcon.ContextMenuStrip = $trayMenu
$trayIcon.Add_MouseClick({
    param($s, $e)
    if ($e.Button -eq [System.Windows.Forms.MouseButtons]::Left) {
        if ($window.Visibility -ne [System.Windows.Visibility]::Visible) { $window.Show() }
        if ($script:isExpanded) { Collapse-Island } else { Expand-Island }
    }
})

$timer = New-Object System.Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(1000)
$timer.Add_Tick({
    $now = Get-Date
    $clockText.Text = $now.ToString("h:mm tt")
    $expandedClock.Text = $now.ToString("ddd, MMM d · h:mm:ss tt")

    $capsNow = [WinMediaKeys]::IsCapsLockOn()
    if ($capsNow -ne $script:lastCaps) {
        $script:lastCaps = $capsNow
        $clockText.Text = if ($capsNow) { "Caps Lock   On" } else { "Caps Lock   Off" }
    }

    $power = [System.Windows.Forms.SystemInformation]::PowerStatus
    $pct = [math]::Round($power.BatteryLifePercent * 100)
    $batteryText.Text = if ($power.BatteryChargeStatus -eq 'NoSystemBattery') { 'AC' } else { "$pct%" }

    if ($script:isExpanded) {
        try {
            $os = Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue
            if ($os) {
                $usedRam = [math]::Round((($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize) * 100)
                $statsText.Text = "RAM $usedRam%  |  Battery $($batteryText.Text)  |  Tray Active"
            }
        } catch {}
    }
})
$timer.Start()

function Stop-WinIslandCleanly {
    try { if ($timer) { $timer.Stop() } } catch {}
    try {
        if ($trayIcon) {
            $trayIcon.Visible = $false
            $trayIcon.Dispose()
        }
    } catch {}
}

$sessionHandler = [Microsoft.Win32.SessionEndingEventHandler]{
    Stop-WinIslandCleanly
    try { $window.Dispatcher.Invoke([action]{ $window.Close() }) } catch {}
}
[Microsoft.Win32.SystemEvents]::add_SessionEnding($sessionHandler)

$window.Add_Closing({
    Stop-WinIslandCleanly
})

$window.Add_Closed({
    Stop-WinIslandCleanly
    try { [Microsoft.Win32.SystemEvents]::remove_SessionEnding($sessionHandler) } catch {}
})

[void]$window.ShowDialog()
`;
}

export function generateElectronStarter(
  config: IslandConfig,
  options?: WindowsExportOptions,
): string {
  const safeConfig = sanitizeConfig(config);
  const topY = safeConfig.placement === 'notch' ? 0 : 12;
  const startWithWindows = options?.startWithWindows ?? true;
  const appUrl = options?.appUrl || 'http://localhost:3000/?notch=1&transparent=1';

  return `// main.js — Electron Notch-Only Desktop App + System Tray + Windows Startup
const path = require('path');
const { app, BrowserWindow, Menu, Tray, screen, nativeImage } = require('electron');

let islandWindow = null;
let tray = null;

function createDynamicIsland() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth } = primaryDisplay.workAreaSize;
  const maxWidth = 460;
  const maxHeight = 220;

  const appIconPath = path.join(__dirname, 'public', 'nusa-icon-512.png');

  islandWindow = new BrowserWindow({
    width: maxWidth,
    height: maxHeight,
    x: Math.round((screenWidth - maxWidth) / 2),
    y: ${topY},
    icon: appIconPath,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    backgroundMaterial: '${safeConfig.material === 'acrylic' ? 'acrylic' : 'none'}',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  islandWindow.setAlwaysOnTop(true, 'screen-saver');
  islandWindow.setVisibleOnAllWorkspaces(true);
  islandWindow.loadURL('${appUrl}');
}

function createSystemTray() {
  const pngIconPath = path.join(__dirname, 'public', 'nusa-icon-512.png');
  const svgIconPath = path.join(__dirname, 'public', 'winisland-tray-icon.svg');
  let icon = nativeImage.createFromPath(pngIconPath);
  if (icon.isEmpty()) {
    icon = nativeImage.createFromPath(svgIconPath);
  }
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon.resize({ width: 16, height: 16 }));
  tray.setToolTip('NUSA');

  const buildMenu = () =>
    Menu.buildFromTemplate([
      {
        label: islandWindow && islandWindow.isVisible() ? 'Hide Notch' : 'Show Notch',
        click: () => {
          if (!islandWindow) return;
          if (islandWindow.isVisible()) islandWindow.hide();
          else islandWindow.show();
          tray.setContextMenu(buildMenu());
        },
      },
      {
        label: 'Start with Windows',
        type: 'checkbox',
        checked: app.getLoginItemSettings().openAtLogin,
        click: (menuItem) => {
          app.setLoginItemSettings({ openAtLogin: menuItem.checked, args: ['--notch-only'] });
        },
      },
      { type: 'separator' },
      { label: 'Quit NUSA', click: () => app.quit() },
    ]);

  tray.setContextMenu(buildMenu());
  tray.on('click', () => {
    if (!islandWindow) return;
    if (islandWindow.isVisible()) islandWindow.focus();
    else islandWindow.show();
  });
}

app.whenReady().then(() => {
  // Honoring the "Start with Windows" permission from Settings
  app.setLoginItemSettings({
    openAtLogin: ${startWithWindows ? 'true' : 'false'},
    args: ['--notch-only'],
  });
  createDynamicIsland();
  createSystemTray();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;
}

function encodeUtf8ToBase64(input: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(input, 'utf8').toString('base64');
  }
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function wrapBase64Lines(b64: string, width = 76): string[] {
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += width) {
    lines.push(b64.slice(i, i + width));
  }
  return lines;
}

export function resolveSafePublicOrigin(candidates: Array<string | undefined | null>): string | null {
  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      const parsed = new URL(normalized);
      const host = parsed.hostname.toLowerCase();
      if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1') {
        continue;
      }
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      continue;
    }
  }
  return null;
}

export function generateWindowsAppModeCmd(options: {
  appUrl?: string;
  startWithWindows: boolean;
}): string {
  const safeRemoteUrl =
    options.appUrl && /^https?:\/\//i.test(options.appUrl) && !/localhost|127\.0\.0\.1/i.test(options.appUrl)
      ? options.appUrl
      : '';
  return [
    '@echo off',
    'setlocal EnableExtensions',
    'title NUSA for Windows - Launcher',
    'set "SCRIPT_DIR=%~dp0"',
    'set "PS_LOCAL=%SCRIPT_DIR%NUSA-Notch.ps1"',
    'set "STARTUP_VBS=%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\NUSA-Notch.vbs"',
    '',
    'if exist "%PS_LOCAL%" (',
    '  echo Launching native NUSA Notch for Windows (offline WPF)...',
    '  start "" /B powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "%PS_LOCAL%"',
    options.startWithWindows
      ? [
          '  (',
          '    echo Set WshShell = CreateObject("WScript.Shell"^)',
          '    echo WshShell.Run "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File ""%PS_LOCAL%""", 0, False',
          '  ) > "%STARTUP_VBS%"',
          '  echo Start with Windows enabled.',
        ].join('\r\n')
      : '  if exist "%STARTUP_VBS%" del /f /q "%STARTUP_VBS%"',
    '  exit /b 0',
    ')',
    '',
    safeRemoteUrl
      ? [
          `set "NOTCH_URL=${safeRemoteUrl}"`,
          'echo Launching NUSA Web Notch...',
          'start "" msedge.exe --app="%NOTCH_URL%" --window-size=460,230 --window-position=500,0 2>nul || start "" chrome.exe --app="%NOTCH_URL%" --window-size=460,230 --window-position=500,0',
        ].join('\r\n')
      : [
          'echo NUSA-Notch.ps1 was not found next to NusaSetup.cmd.',
          'echo Please extract all files from NusaSetup.zip or run Install-NUSA.cmd directly.',
          'pause',
        ].join('\r\n'),
    'endlocal',
    '',
  ].join('\r\n');
}

export function generateOneClickInstallerCmd(options: {
  appUrl?: string;
  startWithWindows?: boolean;
  config?: IslandConfig;
  mascotEnabled?: boolean;
  openTrigger?: 'hover' | 'click';
}): string {
  const autoStart = options.startWithWindows !== false;
  const psScript = generateWindowsPowerShellScript(options.config ?? DEFAULT_ISLAND_CONFIG, {
    startWithWindows: autoStart,
    mascotEnabled: options.mascotEnabled ?? true,
    openTrigger: options.openTrigger ?? 'hover',
    appUrl: options.appUrl,
  });
  const base64Lines = wrapBase64Lines(encodeUtf8ToBase64(psScript));

  return [
    '@echo off',
    'setlocal EnableExtensions',
    'title NUSA for Windows - 1-Click Native Installer',
    'echo.',
    'echo  ====================================================',
    'echo   NUSA for Windows 11  ^|  Made by YAMEN ELRAYS STUDIO',
    'echo   100%% Native Windows Notch (Works Offline, No Server)',
    'echo  ====================================================',
    'echo.',
    'set "INSTALL_DIR=%LOCALAPPDATA%\\NUSA"',
    'set "PS_FILE=%INSTALL_DIR%\\NUSA-Notch.ps1"',
    'set "LAUNCHER_VBS=%INSTALL_DIR%\\NUSA-Launch.vbs"',
    'set "STARTUP_VBS=%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\NUSA-Notch.vbs"',
    'set "DESKTOP_LNK=%USERPROFILE%\\Desktop\\NUSA.lnk"',
    'set "NUSA_SELF=%~f0"',
    'set "NUSA_PS_FILE=%PS_FILE%"',
    '',
    'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
    '',
    'echo [1/4] Extracting native Windows Notch engine (NUSA-Notch.ps1)...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "$lines = [System.IO.File]::ReadAllLines($env:NUSA_SELF); $idx = [Array]::IndexOf($lines, \':::NUSA_PS1_BASE64:::\'); if ($idx -lt 0) { exit 2 }; $b64 = ($lines[($idx + 1)..($lines.Length - 1)] -join \'\').Trim(); [System.IO.File]::WriteAllBytes($env:NUSA_PS_FILE, [System.Convert]::FromBase64String($b64))"',
    'if errorlevel 1 (',
    '  echo ERROR: Could not extract NUSA-Notch.ps1.',
    '  pause',
    '  exit /b 1',
    ')',
    '',
    'echo [2/4] Creating silent launcher (no console window, no browser)...',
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
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut($env:NUSA_LNK); $s.TargetPath = \'wscript.exe\'; $s.Arguments = \'\"\' + $env:NUSA_VBS + \'\"\'; $s.WorkingDirectory = $env:NUSA_DIR; $s.Description = \'NUSA Dynamic Notch for Windows\'; $s.Save()" >nul 2>&1',
    '',
    'echo [4/4] Launching NUSA at the top of your screen...',
    'start "" wscript.exe "%LAUNCHER_VBS%"',
    'echo.',
    'echo  Done! NUSA is now installed and floating at the top of your screen.',
    'echo  System Tray icon: bottom-right taskbar (click ^ to find NUSA).',
    'echo  Installed to: %INSTALL_DIR%',
    'timeout /t 2 /nobreak >nul',
    'endlocal',
    'exit /b 0',
    ':::NUSA_PS1_BASE64:::',
    ...base64Lines,
    '',
  ].join('\r\n');
}

export function resolveBatteryToastVisuals(
  level: number,
  charging: boolean,
  lang: Language,
): {
  percent: number;
  title: string;
  subtitle: string;
  stroke: string;
  track: string;
  halo: string;
} {
  const percent = clamp(Math.round(level), 0, 100);
  const palette =
    percent <= 20
      ? {
          stroke: '#EF4444',
          track: 'rgba(239, 68, 68, 0.24)',
          halo: 'rgba(239, 68, 68, 0.14)',
        }
      : percent <= 50
        ? {
            stroke: '#F59E0B',
            track: 'rgba(245, 158, 11, 0.24)',
            halo: 'rgba(245, 158, 11, 0.14)',
          }
        : {
            stroke: '#22C55E',
            track: 'rgba(34, 197, 94, 0.24)',
            halo: 'rgba(34, 197, 94, 0.14)',
          };

  const isLowBattery = !charging && percent <= 20;

  if (lang === 'ar') {
    return {
      percent,
      title: charging ? 'جاري الشحن' : isLowBattery ? 'بطارية منخفضة' : 'تم فصل الشاحن',
      subtitle: charging
        ? 'تم توصيل الشاحن'
        : isLowBattery
          ? 'وصّل الشاحن قريباً'
          : `متبقي ${percent}%`,
      ...palette,
    };
  }

  return {
    percent,
    title: charging ? 'Charging' : isLowBattery ? 'Low battery' : 'Charger unplugged',
    subtitle: charging
      ? 'Charger connected'
      : isLowBattery
        ? 'Plug in soon'
        : `${percent}% remaining`,
    ...palette,
  };
}

export function resolveSignalStrengthLabel(percent: number, lang: Language): string {
  const pct = clamp(Math.round(percent), 0, 100);
  if (lang === 'ar') {
    if (pct >= 80) return 'إشارة ممتازة';
    if (pct >= 55) return 'إشارة قوية';
    if (pct >= 30) return 'إشارة متوسطة';
    return 'إشارة ضعيفة';
  }
  if (pct >= 80) return 'Excellent signal';
  if (pct >= 55) return 'Strong signal';
  if (pct >= 30) return 'Fair signal';
  return 'Weak signal';
}

export type SystemEventInput =
  | { type: 'wifi'; connected: boolean; ssid: string; signalPct: number; speedLabel?: string }
  | { type: 'ethernet'; connected: boolean; speedLabel?: string }
  | { type: 'usb'; connected: boolean; driveName?: string; sizeLabel?: string }
  | { type: 'bluetooth'; connected: boolean; deviceName?: string; batteryPct?: number }
  | { type: 'capslock'; enabled: boolean }
  | { type: 'lang'; inputLang: 'en' | 'ar' }
  | { type: 'clipboard'; preview: string }
  | { type: 'screenshot' }
  | { type: 'display'; connected: boolean; monitorName?: string }
  | { type: 'airplane'; enabled: boolean }
  | { type: 'dnd'; enabled: boolean };

export function buildSystemEventOsd(event: SystemEventInput, lang: Language): OsdState {
  const isAr = lang === 'ar';
  switch (event.type) {
    case 'wifi': {
      const pct = clamp(Math.round(event.signalPct), 0, 100);
      if (!event.connected) {
        return {
          kind: 'wifi',
          value: 0,
          active: false,
          tone: 'rose',
          label: isAr ? 'الواي فاي' : 'Wi-Fi',
          subtitle: '',
          badge: isAr ? 'مفصول' : 'Off',
        };
      }
      const ssid = event.ssid.trim() || 'Home-5G';
      return {
        kind: 'wifi',
        value: pct,
        active: true,
        tone: pct >= 45 ? 'emerald' : 'amber',
        label: `Wi-Fi · ${ssid}`,
        subtitle: '',
        badge: `${pct}%`,
      };
    }
    case 'ethernet': {
      const speed = event.speedLabel || '1 Gbps';
      return event.connected
        ? {
            kind: 'ethernet',
            value: 100,
            active: true,
            tone: 'emerald',
            label: isAr ? 'إيثرنت' : 'Ethernet',
            subtitle: '',
            badge: speed,
          }
        : {
            kind: 'ethernet',
            value: 0,
            active: false,
            tone: 'neutral',
            label: isAr ? 'إيثرنت' : 'Ethernet',
            subtitle: '',
            badge: isAr ? 'مفصول' : 'Off',
          };
    }
    case 'usb': {
      const drive = event.driveName || 'USB Drive (D:)';
      return event.connected
        ? {
            kind: 'usb',
            value: 100,
            active: true,
            tone: 'emerald',
            label: drive,
            subtitle: '',
            badge: isAr ? 'متصل' : 'On',
          }
        : {
            kind: 'usb',
            value: 0,
            active: false,
            tone: 'neutral',
            label: drive,
            subtitle: '',
            badge: isAr ? 'أُخرج' : 'Off',
          };
    }
    case 'bluetooth': {
      const dev = event.deviceName || 'AirPods Pro';
      const bat = clamp(Math.round(event.batteryPct ?? 88), 0, 100);
      return event.connected
        ? {
            kind: 'bluetooth',
            value: bat,
            active: true,
            tone: 'sky',
            label: dev,
            subtitle: '',
            badge: `${bat}%`,
          }
        : {
            kind: 'bluetooth',
            value: 0,
            active: false,
            tone: 'neutral',
            label: dev,
            subtitle: '',
            badge: isAr ? 'متوقف' : 'Off',
          };
    }
    case 'capslock':
      return {
        kind: 'capslock',
        value: event.enabled ? 100 : 0,
        active: event.enabled,
        tone: event.enabled ? 'emerald' : 'neutral',
        label: 'Caps Lock',
        subtitle: '',
        badge: event.enabled ? 'On' : 'Off',
      };
    case 'lang':
      return {
        kind: 'lang',
        value: 100,
        active: true,
        tone: 'neutral',
        label: event.inputLang === 'ar' ? 'Arabic (Egypt)' : 'English (US)',
        subtitle: '',
        badge: event.inputLang === 'ar' ? 'AR' : 'EN',
      };
    case 'clipboard': {
      const clean = event.preview.trim().replace(/\s+/g, ' ').slice(0, 22) || 'Text snippet';
      return {
        kind: 'clipboard',
        value: 100,
        active: true,
        tone: 'violet',
        label: clean,
        subtitle: '',
        badge: isAr ? 'نُسخ' : 'Copied',
      };
    }
    case 'screenshot':
      return {
        kind: 'screenshot',
        value: 100,
        active: true,
        tone: 'emerald',
        label: isAr ? 'لقطة شاشة' : 'Screenshot Saved',
        subtitle: '',
        badge: 'PNG',
      };
    case 'display': {
      const name = event.monitorName || 'HDMI Display';
      return event.connected
        ? {
            kind: 'display',
            value: 100,
            active: true,
            tone: 'emerald',
            label: name,
            subtitle: '',
            badge: 'On',
          }
        : {
            kind: 'display',
            value: 0,
            active: false,
            tone: 'neutral',
            label: name,
            subtitle: '',
            badge: 'Off',
          };
    }
    case 'airplane':
      return {
        kind: 'airplane',
        value: event.enabled ? 100 : 0,
        active: event.enabled,
        tone: event.enabled ? 'amber' : 'neutral',
        label: isAr ? 'وضع الطيران' : 'Airplane Mode',
        subtitle: '',
        badge: event.enabled ? 'On' : 'Off',
      };
    case 'dnd':
      return {
        kind: 'dnd',
        value: event.enabled ? 100 : 0,
        active: event.enabled,
        tone: event.enabled ? 'violet' : 'neutral',
        label: isAr ? 'عدم الإزعاج' : 'Do Not Disturb',
        subtitle: '',
        badge: event.enabled ? 'On' : 'Off',
      };
  }
}

export function evaluateQuickMath(
  rawInput: string,
): { expressionDisplay: string; resultDisplay: string; value: number } | null {
  const trimmed = rawInput.trim();
  if (!trimmed.endsWith('=')) return null;
  const exprRaw = trimmed.slice(0, -1).trim();
  if (!exprRaw) return null;

  const normalized = exprRaw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');

  if (!/^[\d\s.+\-*/%^()]+$/.test(normalized)) return null;
  if (!/[+\-*/%^()]/.test(normalized)) return null;

  let pos = 0;
  const skipWs = () => {
    while (pos < normalized.length && /\s/.test(normalized[pos])) pos += 1;
  };

  const parseExpression = (): number => {
    let val = parseTerm();
    while (true) {
      skipWs();
      const ch = normalized[pos];
      if (ch === '+') {
        pos += 1;
        val += parseTerm();
      } else if (ch === '-') {
        pos += 1;
        val -= parseTerm();
      } else {
        break;
      }
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (true) {
      skipWs();
      const ch = normalized[pos];
      if (ch === '*') {
        pos += 1;
        val *= parsePower();
      } else if (ch === '/') {
        pos += 1;
        const divisor = parsePower();
        if (divisor === 0) throw new Error('Divide by zero');
        val /= divisor;
      } else if (ch === '%') {
        pos += 1;
        const mod = parsePower();
        if (mod === 0) throw new Error('Modulo by zero');
        val %= mod;
      } else {
        break;
      }
    }
    return val;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    skipWs();
    if (normalized[pos] === '^') {
      pos += 1;
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    skipWs();
    if (normalized[pos] === '+') {
      pos += 1;
      return parseUnary();
    }
    if (normalized[pos] === '-') {
      pos += 1;
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    skipWs();
    if (normalized[pos] === '(') {
      pos += 1;
      const inner = parseExpression();
      skipWs();
      if (normalized[pos] !== ')') throw new Error('Unbalanced parentheses');
      pos += 1;
      return inner;
    }
    const start = pos;
    let seenDot = false;
    while (pos < normalized.length) {
      const ch = normalized[pos];
      if (ch >= '0' && ch <= '9') {
        pos += 1;
      } else if (ch === '.' && !seenDot) {
        seenDot = true;
        pos += 1;
      } else {
        break;
      }
    }
    if (pos === start) throw new Error('Unexpected token');
    const numStr = normalized.slice(start, pos);
    if (numStr === '.') throw new Error('Invalid decimal');
    return Number(numStr);
  };

  try {
    const value = parseExpression();
    skipWs();
    if (pos !== normalized.length || !Number.isFinite(value)) return null;
    const rounded = Math.round(value * 1_000_000) / 1_000_000;
    const resultDisplay = Number.isInteger(rounded)
      ? new Intl.NumberFormat('en-US').format(rounded)
      : String(rounded);
    const expressionDisplay = normalized
      .replace(/\s+/g, ' ')
      .replace(/\*/g, ' × ')
      .replace(/\//g, ' ÷ ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return { expressionDisplay, resultDisplay, value: rounded };
  } catch {
    return null;
  }
}

export const DEFAULT_EXCHANGE_RATES_USD: Record<string, number> = {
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

export function parseCurrencyQuery(
  rawInput: string,
): { amount: number; from: string; to: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed.endsWith('=')) return null;
  const body = trimmed.slice(0, -1).trim();
  const match = body.match(
    /^([$€£]?\s*\d+(?:[.,]\d+)?)\s*([a-zA-Z]{3})?\s+(?:to|in|->)\s+([a-zA-Z]{3})$/i,
  );
  if (!match) return null;
  let numToken = match[1].trim();
  let inferredFrom = (match[2] ?? '').toUpperCase();
  if (numToken.startsWith('$')) {
    numToken = numToken.slice(1).trim();
    if (!inferredFrom) inferredFrom = 'USD';
  } else if (numToken.startsWith('€')) {
    numToken = numToken.slice(1).trim();
    if (!inferredFrom) inferredFrom = 'EUR';
  } else if (numToken.startsWith('£')) {
    numToken = numToken.slice(1).trim();
    if (!inferredFrom) inferredFrom = 'GBP';
  }
  const amount = Number(numToken.replace(',', '.'));
  const to = match[3].toUpperCase();
  if (!Number.isFinite(amount) || amount < 0 || !inferredFrom) return null;
  return { amount, from: inferredFrom, to };
}

export function convertCurrencyAmount(
  amount: number,
  from: string,
  to: string,
  ratesUsd: Record<string, number> = DEFAULT_EXCHANGE_RATES_USD,
): number | null {
  const fromRate = ratesUsd[from.toUpperCase()];
  const toRate = ratesUsd[to.toUpperCase()];
  if (!Number.isFinite(fromRate) || !Number.isFinite(toRate) || fromRate <= 0) {
    return null;
  }
  const usdValue = amount / fromRate;
  return usdValue * toRate;
}

export function formatCurrencyResult(value: number, code: string): string {
  const upper = code.toUpperCase();
  if (upper === 'IDR') {
    const rounded = Math.round(value);
    return `Rp${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(rounded)}`;
  }
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: value >= 100 ? 2 : 3,
  }).format(value);
  if (upper === 'USD') return `$${formatted}`;
  if (upper === 'EUR') return `€${formatted}`;
  if (upper === 'GBP') return `£${formatted}`;
  if (upper === 'EGP') return `E£${formatted}`;
  return `${upper} ${formatted}`;
}

export function formatExchangeRateNote(
  from: string,
  to: string,
  ratesUsd: Record<string, number> = DEFAULT_EXCHANGE_RATES_USD,
): string | null {
  const unit = convertCurrencyAmount(1, from, to, ratesUsd);
  if (unit === null) return null;
  const formattedUnit =
    unit >= 100
      ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(unit))
      : new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(unit);
  return `1 ${from.toUpperCase()} = ${formattedUnit} ${to.toUpperCase()}`;
}

export function reorderDockPages(
  pages: IslandMode[],
  fromIndex: number,
  toIndex: number,
): IslandMode[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= pages.length ||
    toIndex >= pages.length ||
    fromIndex === toIndex
  ) {
    return pages;
  }
  const next = [...pages];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function enqueueUniqueNotification(
  queue: NotificationItem[],
  incoming: NotificationItem,
  maxItems = 4,
): NotificationItem[] {
  const normKey = `${incoming.app.trim().toLowerCase()}|${incoming.titleEn.trim().toLowerCase()}`;
  const existingIdx = queue.findIndex(
    (item) =>
      item.id === incoming.id ||
      `${item.app.trim().toLowerCase()}|${item.titleEn.trim().toLowerCase()}` === normKey,
  );
  if (existingIdx !== -1) {
    const existing = queue[existingIdx];
    const updated: NotificationItem = {
      ...incoming,
      unreadCount: (existing.unreadCount ?? 1) + 1,
    };
    const rest = queue.filter((_, idx) => idx !== existingIdx);
    return [updated, ...rest].slice(0, maxItems);
  }
  return [incoming, ...queue].slice(0, maxItems);
}

export function resolveNotificationApp(appName: string): WindowAppId {
  const lower = appName.trim().toLowerCase();
  if (lower.includes('github') || lower.includes('vs code') || lower.includes('code')) {
    return 'vscode';
  }
  if (lower.includes('terminal') || lower.includes('powershell')) {
    return 'terminal';
  }
  if (lower.includes('spotify') || lower.includes('music')) {
    return 'spotify';
  }
  return 'browser';
}

export type NotificationCategory =
  | 'prayer'
  | 'water'
  | 'timer'
  | 'calendar'
  | 'todo'
  | 'message'
  | 'mail'
  | 'code'
  | 'call'
  | 'power'
  | 'clipboard'
  | 'update'
  | 'system';

export function resolveNotificationCategory(appName: string): NotificationCategory {
  const lower = appName.trim().toLowerCase();
  if (lower.includes('prayer') || lower.includes('adhan') || lower.includes('صلاة') || lower.includes('أذان')) {
    return 'prayer';
  }
  if (lower.includes('water') || lower.includes('hydrat') || lower.includes('ماء') || lower.includes('مياه')) {
    return 'water';
  }
  if (lower.includes('pomodoro') || lower.includes('timer') || lower.includes('focus') || lower.includes('مؤقت')) {
    return 'timer';
  }
  if (lower.includes('calendar') || lower.includes('event') || lower.includes('تقويم')) {
    return 'calendar';
  }
  if (lower.includes('to-do') || lower.includes('todo') || lower.includes('task') || lower.includes('مهام')) {
    return 'todo';
  }
  if (
    lower.includes('message') ||
    lower.includes('whatsapp') ||
    lower.includes('telegram') ||
    lower.includes('discord') ||
    lower.includes('slack') ||
    lower.includes('chat') ||
    lower.includes('رسائ')
  ) {
    return 'message';
  }
  if (lower.includes('outlook') || lower.includes('mail') || lower.includes('gmail') || lower.includes('بريد')) {
    return 'mail';
  }
  if (lower.includes('github') || lower.includes('code') || lower.includes('terminal')) {
    return 'code';
  }
  if (lower.includes('call') || lower.includes('phone') || lower.includes('teams') || lower.includes('مكالمة')) {
    return 'call';
  }
  if (lower.includes('power') || lower.includes('battery') || lower.includes('طاقة') || lower.includes('بطارية')) {
    return 'power';
  }
  if (lower.includes('clipboard') || lower.includes('copy') || lower.includes('حافظة')) {
    return 'clipboard';
  }
  if (lower.includes('update') || lower.includes('security') || lower.includes('تحديث')) {
    return 'update';
  }
  return 'system';
}

export function shouldTriggerWaterReminder(params: {
  enabled: boolean;
  waterMl: number;
  dailyGoalMl: number;
  activeFromHour: number;
  activeUntilHour: number;
  now: Date;
  lastReminderAtMs: number;
  intervalMs?: number;
}): boolean {
  if (!params.enabled) return false;
  if (params.waterMl >= params.dailyGoalMl) return false;
  const hour = params.now.getHours();
  if (hour < params.activeFromHour || hour > params.activeUntilHour) return false;
  const interval = params.intervalMs ?? 45 * 60 * 1000;
  return params.now.getTime() - params.lastReminderAtMs >= interval;
}


export function toLocalDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildCalendarMonthGrid(
  year: number,
  monthIndex: number,
  weekStart: 'sunday' | 'monday' = 'sunday',
): Array<{ dateIso: string; day: number; inMonth: boolean }> {
  const firstDay = new Date(year, monthIndex, 1);
  const startDow = firstDay.getDay(); // 0=Sun..6=Sat
  const leading =
    weekStart === 'monday' ? (startDow + 6) % 7 : startDow;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((leading + daysInMonth) / 7) * 7;

  const cells: Array<{ dateIso: string; day: number; inMonth: boolean }> = [];
  for (let i = 0; i < totalCells; i += 1) {
    const cellDate = new Date(year, monthIndex, 1 - leading + i);
    cells.push({
      dateIso: toLocalDateIso(cellDate),
      day: cellDate.getDate(),
      inMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function findDueCalendarReminder(
  events: LocalCalendarEvent[],
  now: Date,
  leadMinutes = 15,
): LocalCalendarEvent | null {
  const todayIso = toLocalDateIso(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  for (const ev of events) {
    if (ev.reminded || ev.dateIso !== todayIso) continue;
    const match = ev.time24.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) continue;
    const evMin = Number(match[1]) * 60 + Number(match[2]);
    const diff = evMin - nowMinutes;
    if (diff >= 0 && diff <= leadMinutes) {
      return ev;
    }
  }
  return null;
}

export interface DetectedPrayerLocation {
  countryEn: string;
  cityEn: string;
  method: string;
}

export function resolveLocationFromCoordinates(
  lat: number,
  lng: number,
): DetectedPrayerLocation {
  const cosLat = Math.cos((lat * Math.PI) / 180);
  let bestDist = Infinity;
  let bestCountry = 'Egypt';
  let bestCity = 'Cairo';

  for (const [countryEn, meta] of Object.entries(COUNTRY_SOLAR_META)) {
    const dLat = lat - meta.lat;
    const dLng = (lng - meta.lng) * cosLat;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < bestDist) {
      bestDist = dist;
      bestCountry = countryEn;
      bestCity = findPrayerCountry(countryEn).defaultCityEn;
    }
  }

  if (bestCountry === 'Egypt') {
    let bestGovDist = Infinity;
    for (const [govName, coords] of Object.entries(EGYPT_GOV_COORDS)) {
      const dLat = lat - coords.lat;
      const dLng = (lng - coords.lng) * cosLat;
      const dist = dLat * dLat + dLng * dLng;
      if (dist < bestGovDist) {
        bestGovDist = dist;
        bestCity = govName === 'Red Sea' ? 'Hurghada' : govName === 'New Valley' ? 'Kharga' : govName === 'North Sinai' ? 'Arish' : govName === 'South Sinai' ? 'Sharm El Sheikh' : govName;
      }
    }
  }

  const countryInfo = findPrayerCountry(bestCountry);
  return {
    countryEn: countryInfo.nameEn,
    cityEn: bestCity || countryInfo.defaultCityEn,
    method: countryInfo.defaultMethod,
  };
}

export function resolveLocationFromTimezone(
  timezone: string,
): DetectedPrayerLocation {
  const norm = (timezone || '').trim().toLowerCase();
  for (const [countryEn, meta] of Object.entries(COUNTRY_SOLAR_META)) {
    if (meta.timezone.toLowerCase() === norm) {
      const info = findPrayerCountry(countryEn);
      return {
        countryEn: info.nameEn,
        cityEn: info.defaultCityEn,
        method: info.defaultMethod,
      };
    }
  }
  const fallback = findPrayerCountry('Egypt');
  return {
    countryEn: fallback.nameEn,
    cityEn: fallback.defaultCityEn,
    method: fallback.defaultMethod,
  };
}

export function parseIcalEvents(icsText: string): LocalCalendarEvent[] {
  if (!icsText || typeof icsText !== 'string') return [];
  const unfolded = icsText.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);

  const events: LocalCalendarEvent[] = [];
  let inEvent = false;
  let uid = '';
  let summary = '';
  let dtstart = '';

  const palette: LocalCalendarEvent['color'][] = ['sky', 'emerald', 'amber'];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      uid = '';
      summary = '';
      dtstart = '';
      continue;
    }
    if (line === 'END:VEVENT') {
      if (inEvent && summary && dtstart) {
        const match = dtstart.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
        if (match) {
          const [, yyyy, mm, dd, hh = '09', min = '00'] = match;
          events.push({
            id: `ical-${uid || `${yyyy}${mm}${dd}-${events.length}`}`,
            title: summary.replace(/\\,/g, ',').replace(/\\n/g, ' ').slice(0, 80),
            dateIso: `${yyyy}-${mm}-${dd}`,
            time24: `${hh}:${min}`,
            color: palette[events.length % palette.length],
          });
        }
      }
      inEvent = false;
      continue;
    }
    if (!inEvent) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const keyPart = line.slice(0, colonIdx).split(';')[0].toUpperCase();
    const valPart = line.slice(colonIdx + 1).trim();

    if (keyPart === 'UID') uid = valPart;
    else if (keyPart === 'SUMMARY') summary = valPart;
    else if (keyPart === 'DTSTART') dtstart = valPart;
  }

  return events.slice(0, 100);
}

export function resolveWeatherAppearance(
  symbolCode: string,
  hour: number,
): {
  conditionEn: string;
  conditionAr: string;
  gradient: string;
  kind: 'clear' | 'partly' | 'cloudy' | 'rain' | 'night';
} {
  const code = (symbolCode || '').toLowerCase();
  const isNight = hour < 6 || hour >= 18;

  if (code.includes('rain') || code.includes('sleet') || code.includes('thunder')) {
    return {
      conditionEn: code.includes('thunder') ? 'Thunderstorms' : 'Light rain',
      conditionAr: code.includes('thunder') ? 'عواصف رعدية' : 'أمطار خفيفة',
      gradient: 'linear-gradient(155deg, rgba(51,65,85,0.92), rgba(30,41,59,0.96), rgba(15,23,42,0.98))',
      kind: 'rain',
    };
  }
  if (code.includes('cloudy') && !code.includes('partly') && !code.includes('fair')) {
    return {
      conditionEn: 'Cloudy',
      conditionAr: 'غائم',
      gradient: 'linear-gradient(155deg, rgba(71,85,105,0.88), rgba(30,41,59,0.95), rgba(15,23,42,0.98))',
      kind: 'cloudy',
    };
  }
  if (code.includes('partly') || code.includes('fair')) {
    return {
      conditionEn: 'Partly cloudy',
      conditionAr: 'غائم جزئياً',
      gradient: isNight
        ? 'linear-gradient(155deg, rgba(30,58,138,0.85), rgba(23,37,84,0.94), rgba(9,13,24,0.98))'
        : 'linear-gradient(155deg, rgba(37,99,235,0.82), rgba(29,78,216,0.62), rgba(12,18,34,0.96))',
      kind: isNight ? 'night' : 'partly',
    };
  }
  if (isNight) {
    return {
      conditionEn: 'Clear night',
      conditionAr: 'سماء صافية',
      gradient: 'linear-gradient(155deg, rgba(30,41,82,0.9), rgba(15,23,42,0.96), rgba(7,10,20,0.99))',
      kind: 'night',
    };
  }
  return {
    conditionEn: 'Clear sky',
    conditionAr: 'سماء صافية',
    gradient: 'linear-gradient(155deg, rgba(56,189,248,0.75), rgba(37,99,235,0.68), rgba(15,23,42,0.95))',
    kind: 'clear',
  };
}

export type PrayerAlertKind = 'at_time' | 'ten_min_before';

export interface DuePrayerAlert {
  key: string;
  kind: PrayerAlertKind;
  prayer: PrayerTimeItem;
  minutesBefore: number;
}

export function findDuePrayerAlert(
  schedule: PrayerTimeItem[],
  now: Date,
  options: {
    atTime: boolean;
    tenMinBefore: boolean;
    firedKeys?: ReadonlySet<string> | readonly string[];
  },
): DuePrayerAlert | null {
  if (!options.atTime && !options.tenMinBefore) return null;
  if (!Array.isArray(schedule) || schedule.length === 0) return null;

  const firedSet =
    options.firedKeys instanceof Set
      ? options.firedKeys
      : new Set(options.firedKeys ?? []);

  const todayIso = toLocalDateIso(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowIso = toLocalDateIso(tomorrow);
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const parsed = schedule
    .map((prayer) => {
      const m = prayer.time.match(/^(\d{1,2}):(\d{2})$/);
      if (!m) return null;
      const hh = Number(m[1]);
      const mm = Number(m[2]);
      if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
      return { prayer, prayerSec: hh * 3600 + mm * 60 };
    })
    .filter((entry): entry is { prayer: PrayerTimeItem; prayerSec: number } => entry !== null);

  if (options.atTime) {
    for (const { prayer, prayerSec } of parsed) {
      if (nowSec >= prayerSec && nowSec < prayerSec + 60) {
        const key = `${todayIso}:${prayer.id}:at_time`;
        if (!firedSet.has(key)) {
          return { key, kind: 'at_time', prayer, minutesBefore: 0 };
        }
      }
    }
  }

  if (options.tenMinBefore) {
    const leadSec = 10 * 60;
    for (const { prayer, prayerSec } of parsed) {
      const wrapsPrevDay = prayerSec < leadSec;
      const targetSec = (prayerSec - leadSec + 86400) % 86400;
      if (nowSec >= targetSec && nowSec < targetSec + 60) {
        const dateKey = wrapsPrevDay ? tomorrowIso : todayIso;
        const key = `${dateKey}:${prayer.id}:ten_min_before`;
        if (!firedSet.has(key)) {
          return { key, kind: 'ten_min_before', prayer, minutesBefore: 10 };
        }
      }
    }
  }

  return null;
}

export function buildPrayerAlertNotification(
  alert: DuePrayerAlert,
  cityLabel?: string,
  uniqueId?: string,
): NotificationItem {
  const time12 = formatTime24To12(alert.prayer.time);
  const citySuffix = cityLabel ? ` · ${cityLabel}` : '';
  const id = uniqueId || `prayer-alert-${alert.key}`;

  if (alert.kind === 'at_time') {
    return {
      id,
      app: 'Prayer',
      sender: 'Adhan',
      senderAr: 'الأذان',
      titleAr: `حان الآن موعد أذان ${alert.prayer.nameAr}`,
      titleEn: `Time for ${alert.prayer.nameEn} Adhan`,
      bodyAr: `الله أكبر — حان وقت صلاة ${alert.prayer.nameAr} (${time12})${citySuffix}`,
      bodyEn: `Allahu Akbar — ${alert.prayer.nameEn} prayer time (${time12})${citySuffix}`,
      timeLabel: time12,
      unreadCount: 1,
    };
  }

  return {
    id,
    app: 'Prayer',
    sender: 'Prayer Reminder',
    senderAr: 'تنبيه الصلاة',
    titleAr: `متبقي 10 دقائق على أذان ${alert.prayer.nameAr}`,
    titleEn: `10 minutes until ${alert.prayer.nameEn} Adhan`,
    bodyAr: `استعد لصلاة ${alert.prayer.nameAr} — الأذان الساعة ${time12}${citySuffix}`,
    bodyEn: `Prepare for ${alert.prayer.nameEn} prayer at ${time12}${citySuffix}`,
    timeLabel: '10m',
    unreadCount: 1,
  };
}

export function buildAdhanAnnouncementText(
  prayer: Pick<PrayerTimeItem, 'id' | 'nameAr' | 'nameEn'>,
  lang: Language = 'ar',
): string {
  if (lang === 'en') {
    return `${prayer.nameEn} Adhan`;
  }
  return `أذان ${prayer.nameAr}`;
}

export function buildPrayerReminderVoiceText(
  prayer: Pick<PrayerTimeItem, 'id' | 'nameAr' | 'nameEn'>,
  minutesBefore = 10,
  lang: Language = 'ar',
): string {
  if (lang === 'en') {
    return `${minutesBefore} minutes until ${prayer.nameEn} prayer`;
  }
  if (minutesBefore === 10) {
    return `متبقي عشر دقائق على صلاة ${prayer.nameAr}`;
  }
  return `متبقي ${minutesBefore} دقائق على صلاة ${prayer.nameAr}`;
}

export function getShelfItemTypeLabel(
  item: { name: string; kind: 'file' | 'folder' | 'note'; mimeType?: string },
  lang: Language = 'en',
): string {
  if (item.kind === 'folder') {
    return lang === 'ar' ? 'مجلد' : 'Folder';
  }
  if (item.kind === 'note') {
    return lang === 'ar' ? 'ملاحظة' : 'Note';
  }
  const extMatch = item.name.match(/\.([a-z0-9]+)$/i);
  const ext = extMatch?.[1]?.toLowerCase() ?? '';
  if (!ext) {
    return lang === 'ar' ? 'مجلد' : 'Folder';
  }
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) {
    return lang === 'ar' ? 'صورة' : 'Image';
  }
  if (['mp4', 'mov', 'mkv', 'webm', 'avi'].includes(ext)) {
    return lang === 'ar' ? 'فيديو' : 'Video';
  }
  if (['mp3', 'wav', 'flac', 'ogg', 'm4a'].includes(ext)) {
    return lang === 'ar' ? 'صوت' : 'Audio';
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
    return lang === 'ar' ? 'أرشيف' : 'Archive';
  }
  if (ext === 'pdf') return 'PDF';
  if (ext === 'md') return 'Markdown';
  if (ext === 'json') return 'JSON';
  if (ext === 'txt') return lang === 'ar' ? 'نص' : 'Text';
  return ext.toUpperCase().slice(0, 6);
}


