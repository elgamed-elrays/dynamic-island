import React, { useEffect, useState } from 'react';
import {
  Archive,
  Bell,
  BellRing,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CloudSun,
  Contrast,
  Droplet,
  Info,
  LayoutGrid,
  List,
  MapPin,
  Menu,
  MessageSquare,
  Minus,
  Monitor,
  Moon,
  Music2,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Square,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import {
  AdhanVoiceId,
  IslandConfig,
  IslandMode,
  IslandSettings,
  Language,
  LocalCalendarEvent,
  NotchSizePreset,
  PrayerTimeItem,
  SettingsSectionId,
  StatusRingSource,
  WeatherSummary,
  WidgetKind,
} from '../types/island';
import {
  ADHAN_VOICE_OPTIONS,
  ALL_DOCK_PAGE_OPTIONS,
  applyPrayerFineTune,
  buildAdhanAnnouncementText,
  computeAstronomicalPrayerSchedule,
  formatHour24To12,
  formatLiters,
  formatTime24To12,
  getNextPrayer,
  parseIcalEvents,
  PRAYER_METHOD_OPTIONS,
  PrayerAlertKind,
  reorderDockPages,
  resolveEffectiveDockPages,
  resolveLocationFromCoordinates,
  resolveLocationFromTimezone,
  resolveWeatherAppearance,
  setDockPageVisibility,
  toggleDockPage,
} from '../utils/islandLogic';
import { audioEngine } from '../utils/audioEngine';
import {
  ALL_GOVERNORATES_KEY,
  findPrayerCountry,
  getCitySolarOffset,
  getGovernorateForCity,
  getSortedPrayerCities,
  getSortedPrayerCountries,
  getSortedPrayerGovernorates,
} from '../data/prayerLocations';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  initialSection?: SettingsSectionId;
  lang: Language;
  config: IslandConfig;
  settings: IslandSettings;
  waterMl: number;
  weatherData?: WeatherSummary;
  prayerSchedule?: PrayerTimeItem[];
  onSetLanguage: (lang: Language) => void;
  onUpdateConfig: (patch: Partial<IslandConfig>) => void;
  onUpdateSettings: (patch: Partial<IslandSettings>) => void;
  onSyncIcalEvents?: (events: LocalCalendarEvent[]) => void;
  onResetWater: () => void;
  onTestPrayerAlert?: (kind: PrayerAlertKind) => void;
  onTestWaterReminder?: () => void;
  onTestTodoReminder?: () => void;
  onTestNotification?: () => void;
  onOpenExport?: () => void;
  onClose: () => void;
}

const WORLD_CITIES = ['Cairo', 'Tokyo', 'London', 'New York', 'Dubai', 'Paris'];
const COUNTDOWN_EVENTS = ['Ramadan', 'Eid', 'Launch Day', 'Vacation', '2027'];
const PRAYER_TARGETS: Array<{ id: PrayerTimeItem['id']; labelEn: string; labelAr: string }> = [
  { id: 'fajr', labelEn: 'Fajr', labelAr: 'الفجر' },
  { id: 'dhuhr', labelEn: 'Dhuhr', labelAr: 'الظهر' },
  { id: 'asr', labelEn: 'Asr', labelAr: 'العصر' },
  { id: 'maghrib', labelEn: 'Maghrib', labelAr: 'المغرب' },
  { id: 'isha', labelEn: 'Isha', labelAr: 'العشاء' },
];

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    dir="ltr"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-[20px] w-[36px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
      checked ? 'bg-[#22C55E]' : 'bg-[#3F3F46]'
    }`}
  >
    <span
      className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-0'
      }`}
    />
  </button>
);

const StepperControl: React.FC<{
  value: string;
  onPrev: () => void;
  onNext: () => void;
  label: string;
}> = ({ value, onPrev, onNext, label }) => (
  <div dir="ltr" className="flex items-center gap-2 shrink-0">
    <button
      type="button"
      onClick={onPrev}
      aria-label={`Decrease ${label}`}
      className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#343439] text-zinc-200 hover:bg-[#46464E] transition-colors"
    >
      <Minus className="h-3 w-3" />
    </button>
    <span className="min-w-[54px] text-center text-[12px] font-medium text-zinc-200 tabular-nums">
      {value}
    </span>
    <button
      type="button"
      onClick={onNext}
      aria-label={`Increase ${label}`}
      className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#343439] text-zinc-200 hover:bg-[#46464E] transition-colors"
    >
      <Plus className="h-3 w-3" />
    </button>
  </div>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  initialSection = 'general',
  lang,
  config,
  settings,
  waterMl,
  weatherData,
  prayerSchedule,
  onSetLanguage,
  onUpdateConfig,
  onUpdateSettings,
  onSyncIcalEvents,
  onResetWater,
  onTestPrayerAlert,
  onTestWaterReminder,
  onTestTodoReminder,
  onTestNotification,
  onOpenExport,
  onClose,
}) => {
  const [activeSection, setActiveSection] = useState<SettingsSectionId>(initialSection);
  const [widgetSlotTarget, setWidgetSlotTarget] = useState<'left' | 'right'>('left');
  const [selectedPrayerGov, setSelectedPrayerGov] = useState<string>(
    () => getGovernorateForCity(settings.prayerCountry, settings.prayerCity) ?? ALL_GOVERNORATES_KEY,
  );
  const [prayerCityQuery, setPrayerCityQuery] = useState('');
  const [draggedPageId, setDraggedPageId] = useState<IslandMode | null>(null);
  const [geoDetecting, setGeoDetecting] = useState(false);
  const [geoNote, setGeoNote] = useState<string | null>(null);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [icalEditing, setIcalEditing] = useState(false);
  const [icalDraftUrl, setIcalDraftUrl] = useState(settings.googleCalendarIcalUrl ?? '');
  const [icalSyncBusy, setIcalSyncBusy] = useState(false);
  const [icalStatusMsg, setIcalStatusMsg] = useState<string | null>(null);
  const [adhanPreviewing, setAdhanPreviewing] = useState(false);
  const [desktopNotifPerm, setDesktopNotifPerm] = useState<
    'default' | 'granted' | 'denied' | 'unsupported'
  >(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported',
  );

  useEffect(() => {
    if (!open && adhanPreviewing) {
      audioEngine.stopAdhan();
      setAdhanPreviewing(false);
    }
  }, [open, adhanPreviewing]);

  const getPreviewPrayer = () => {
    const baseSchedule =
      prayerSchedule && prayerSchedule.length > 0
        ? prayerSchedule
        : computeAstronomicalPrayerSchedule(
            new Date(),
            settings.prayerCountry,
            getCitySolarOffset(settings.prayerCountry, settings.prayerCity),
            settings.prayerMethod,
            settings.prayerCity,
          );
    const adjusted = applyPrayerFineTune(baseSchedule, settings.prayerShifts);
    return getNextPrayer(new Date(), adjusted).next;
  };

  const handleToggleAdhanPreview = () => {
    if (adhanPreviewing) {
      audioEngine.stopAdhan();
      setAdhanPreviewing(false);
      return;
    }
    const previewPrayer = getPreviewPrayer();
    setAdhanPreviewing(true);
    audioEngine.playRealAdhan(settings.prayerAdhanVoice || 'mishary', {
      prayerId: previewPrayer.id,
      announcementText: buildAdhanAnnouncementText(previewPrayer, 'ar'),
      announcementLang: 'ar',
      onEnded: () => setAdhanPreviewing(false),
      onFallback: () => {
        window.setTimeout(() => setAdhanPreviewing(false), 3200);
      },
    });
  };

  const requestDesktopNotifPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setDesktopNotifPerm('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setDesktopNotifPerm(result);
    } catch {
      setDesktopNotifPerm(Notification.permission);
    }
  };

  const syncIcalFeed = async (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      setIcalStatusMsg(
        isAr ? 'أدخل رابط iCal صحيح يبدأ بـ https://' : 'Enter a valid http/https iCal URL',
      );
      return;
    }
    setIcalSyncBusy(true);
    setIcalStatusMsg(null);
    onUpdateSettings({ googleCalendarIcalUrl: trimmed });
    try {
      const resp = await fetch('/api/ical-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const json = (await resp.json()) as { ok?: boolean; icsText?: string; error?: string };
      if (!resp.ok || !json.icsText) {
        setIcalStatusMsg(json.error || 'Could not sync calendar link');
      } else {
        const parsed = parseIcalEvents(json.icsText);
        onSyncIcalEvents?.(parsed);
        setIcalStatusMsg(
          isAr ? `متصل · تم مزامنة ${parsed.length} حدث` : `Connected · ${parsed.length} events synced`,
        );
        setIcalEditing(false);
      }
    } catch {
      setIcalStatusMsg(
        isAr ? 'تم حفظ الرابط (تعذر الاتصال الآن)' : 'Saved link (sync unavailable offline)',
      );
      setIcalEditing(false);
    } finally {
      setIcalSyncBusy(false);
    }
  };

  const detectMyLocation = () => {
    const applyResolved = (
      countryEn: string,
      cityEn: string,
      method: string,
      lat?: number,
      lng?: number,
      note?: string,
    ) => {
      const country = findPrayerCountry(countryEn);
      setPrayerCityQuery('');
      setSelectedPrayerGov(
        getGovernorateForCity(country.nameEn, cityEn) ?? ALL_GOVERNORATES_KEY,
      );
      onUpdateSettings({
        prayerLocationMode: 'auto',
        prayerAutoLat: lat,
        prayerAutoLng: lng,
        prayerCountry: country.nameEn,
        prayerCity: cityEn,
        prayerMethod: settings.prayerMethodCustomized ? settings.prayerMethod : method,
      });
      setGeoNote(note ?? null);
    };

    const tz =
      typeof Intl !== 'undefined'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : 'Africa/Cairo';

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setGeoDetecting(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGeoDetecting(false);
          const match = resolveLocationFromCoordinates(
            pos.coords.latitude,
            pos.coords.longitude,
          );
          applyResolved(
            match.countryEn,
            match.cityEn,
            match.method,
            pos.coords.latitude,
            pos.coords.longitude,
            undefined,
          );
        },
        () => {
          setGeoDetecting(false);
          const tzMatch = resolveLocationFromTimezone(tz);
          applyResolved(
            tzMatch.countryEn,
            tzMatch.cityEn,
            tzMatch.method,
            undefined,
            undefined,
            isAr
              ? `تعذر إذن GPS — تم التحديد عبر المنطقة الزمنية (${tz})`
              : `GPS permission off — matched from timezone (${tz})`,
          );
        },
        { timeout: 6000, maximumAge: 300000 },
      );
    } else {
      const tzMatch = resolveLocationFromTimezone(tz);
      applyResolved(tzMatch.countryEn, tzMatch.cityEn, tzMatch.method);
    }
  };

  useEffect(() => {
    if (open) {
      setShowWhatsNew(false);
      setActiveSection(
        initialSection === 'calendar'
          ? 'todo'
          : initialSection === 'status-ring'
            ? 'display'
            : initialSection,
      );
      setPrayerCityQuery('');
      setSelectedPrayerGov(
        getGovernorateForCity(settings.prayerCountry, settings.prayerCity) ?? ALL_GOVERNORATES_KEY,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialSection]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showWhatsNew) setShowWhatsNew(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, showWhatsNew, onClose]);

  if (!open) return null;

  const isAr = lang === 'ar';

  const navItems: Array<{
    id: SettingsSectionId;
    labelEn: string;
    labelAr: string;
    bg: string;
    icon: React.ReactNode;
    dividerBefore?: boolean;
  }> = [
    {
      id: 'general',
      labelEn: 'General',
      labelAr: 'عام',
      bg: '#6B7280',
      icon: <Settings className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'display',
      labelEn: 'Display',
      labelAr: 'الشاشة',
      bg: '#6366F1',
      icon: <Monitor className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'pages',
      labelEn: 'Pages',
      labelAr: 'الصفحات',
      bg: '#0EA5E9',
      icon: <List className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'appearance',
      labelEn: 'Appearance',
      labelAr: 'المظهر',
      bg: '#3F3F46',
      icon: <Contrast className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'music',
      labelEn: 'Music and lyrics',
      labelAr: 'الموسيقى والكلمات',
      bg: '#F43F5E',
      icon: <Music2 className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'notifications',
      labelEn: 'Notifications',
      labelAr: 'الإشعارات',
      bg: '#EF4444',
      icon: <Bell className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'widgets',
      labelEn: 'Widgets',
      labelAr: 'الودجت',
      bg: '#0EA5E9',
      icon: <LayoutGrid className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'ask',
      labelEn: 'Ask NUSA',
      labelAr: 'اسأل NUSA',
      bg: '#6366F1',
      icon: <Sparkles className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'todo',
      labelEn: 'To-do',
      labelAr: 'المهام',
      bg: '#22C55E',
      icon: <Check className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'pomodoro',
      labelEn: 'Pomodoro',
      labelAr: 'بومودورو',
      bg: '#7C3AED',
      icon: <Timer className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'water',
      labelEn: 'Water',
      labelAr: 'المياه',
      bg: '#0284C7',
      icon: <Droplet className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'prayer',
      labelEn: 'Prayer',
      labelAr: 'الصلاة',
      bg: '#10B981',
      icon: <Moon className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'shelf',
      labelEn: 'Shelf',
      labelAr: 'الرف والحافظة',
      bg: '#F59E0B',
      icon: <Archive className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'hud',
      labelEn: 'HUD & popups',
      labelAr: 'مؤشرات النظام',
      bg: '#38BDF8',
      icon: <BellRing className="h-3.5 w-3.5 text-white" />,
    },
    {
      id: 'about',
      labelEn: 'About',
      labelAr: 'حول التطبيق',
      bg: '#6B7280',
      icon: <Info className="h-3.5 w-3.5 text-white" />,
      dividerBefore: true,
    },
  ];

  const activeNav = navItems.find((n) => n.id === activeSection) ?? navItems[0];

  const effectiveBaseSchedule =
    prayerSchedule && prayerSchedule.length === 5
      ? prayerSchedule
      : computeAstronomicalPrayerSchedule(
          new Date(),
          settings.prayerCountry,
          getCitySolarOffset(settings.prayerCountry, settings.prayerCity),
          settings.prayerMethod,
          settings.prayerCity,
        );
  const nextPrayerWidgetInfo = getNextPrayer(
    new Date(),
    applyPrayerFineTune(effectiveBaseSchedule, settings.prayerShifts, 0),
  );

  const widgetDefs: Array<{
    id: WidgetKind;
    title: string;
    subtitle: string;
    preview: string;
  }> = [
    { id: 'this-week', title: 'This week', subtitle: 'All done today', preview: 'M T W T F S' },
    {
      id: 'next-prayer',
      title: 'Next prayer',
      subtitle: settings.prayerCity,
      preview: `${formatTime24To12(nextPrayerWidgetInfo.next.time)} ${nextPrayerWidgetInfo.next.nameEn}`,
    },
    { id: 'water', title: 'Water', subtitle: formatLiters(waterMl), preview: `of ${formatLiters(settings.waterDailyGoalMl)}` },
    { id: 'focus-today', title: 'Focus today', subtitle: `${settings.pomodoroFocusMin} min`, preview: '0 sessions' },
    { id: 'world-clock', title: 'World clock', subtitle: settings.worldClockCity1, preview: settings.worldClockCity2 },
    { id: 'battery', title: 'Battery', subtitle: '94% Charged', preview: 'Fast AC' },
    { id: 'moon', title: 'Moon', subtitle: 'Waxing Crescent', preview: '23% lit' },
    { id: 'countdown', title: 'Countdown', subtitle: settings.countdownTarget, preview: '86 days' },
    {
      id: 'weather',
      title: 'Weather',
      subtitle: weatherData?.cityLabel || settings.prayerCity,
      preview: `${weatherData?.tempC ?? 24}°`,
    },
  ];

  const cycleArray = (arr: string[], current: string, delta: number) => {
    const idx = arr.indexOf(current);
    const nextIdx = ((idx === -1 ? 0 : idx) + delta + arr.length) % arr.length;
    return arr[nextIdx];
  };

  const currentShift = settings.prayerShifts[settings.prayerFineTuneTarget] ?? 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'إعدادات NUSA' : 'NUSA Settings'}
      data-testid="settings-modal"
      dir="ltr"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
    >
      <div className="island-section-enter relative flex h-[min(575px,88vh)] w-full max-w-[705px] overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#1C1C1E] text-white shadow-[0_28px_72px_rgba(0,0,0,0.85)]">
        {/* LEFT SETTINGS SIDEBAR */}
        <aside className="flex w-[196px] shrink-0 flex-col border-r border-white/[0.06] bg-[#141416]">
          <div className="flex items-center px-3.5 pt-3 pb-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Settings"
              className="group flex h-3 w-3 items-center justify-center rounded-full bg-[#FF5F56] text-black/80 hover:brightness-110"
            >
              <X className="h-2 w-2 opacity-0 group-hover:opacity-100" />
            </button>
          </div>

          <nav
            aria-label="Settings sections"
            className="flex-1 space-y-[2px] overflow-y-auto px-2 pb-2.5"
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <React.Fragment key={item.id}>
                  {item.dividerBefore && (
                    <div className="my-2 mx-1 border-t border-white/[0.06]" />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowWhatsNew(false);
                      setActiveSection(item.id);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-[5.5px] text-left text-[12.5px] focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                      active
                        ? 'bg-[#2A2A2D] font-medium text-white'
                        : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <span
                      className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px]"
                      style={{ backgroundColor: item.bg }}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">
                      {isAr ? item.labelAr : item.labelEn}
                    </span>
                    {item.id === 'ask' && (
                      <span className="ml-auto shrink-0 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-indigo-300">
                        {isAr ? 'قريباً' : 'Soon'}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </aside>

        {/* RIGHT SETTINGS PANE */}
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className="flex-1 overflow-y-auto bg-[#1C1C1E] px-6 py-4"
        >
          {activeSection !== 'about' && (
            <div className="mb-3">
              <h2 className="text-[20px] font-bold tracking-tight text-white">
                {isAr ? activeNav.labelAr : activeNav.labelEn}
              </h2>
            </div>
          )}

          <div key={activeSection} className="island-section-enter">
          {/* 1. GENERAL */}
          {activeSection === 'general' && (
            <div className="space-y-3">
              <div>
                <div className="mb-1 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'بدء التشغيل' : 'Startup'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427]">
                  <div className="flex items-center justify-between gap-4 px-3.5 py-2">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'التشغيل تلقائياً مع ويندوز' : 'Start with Windows'}
                    </span>
                    <ToggleSwitch
                      checked={settings.startWithWindows}
                      onChange={(v) => onUpdateSettings({ startWithWindows: v })}
                      ariaLabel="Start with Windows"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'النوتش' : 'Notch'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="px-3.5 py-2 space-y-2">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'الحجم' : 'Size'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr
                          ? 'يطبّق NUSA الحجم الجديد مباشرة'
                          : 'NUSA restarts to apply the new size'}
                      </div>
                    </div>
                    <div
                      dir="ltr"
                      className="grid grid-cols-5 rounded-[7px] bg-[#2F2F33] p-[2px]"
                    >
                      {(['auto', '100', '115', '130', '150'] as NotchSizePreset[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => onUpdateSettings({ notchSize: sz })}
                          className={`rounded-[5px] py-1 text-[11.5px] font-medium transition-colors ${
                            settings.notchSize === sz
                              ? 'bg-[#63636A] text-white'
                              : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          {sz === 'auto' ? 'Auto' : `${sz}%`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 px-3.5 py-2">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'كبسولة مصغرة' : 'Minimal notch'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'كبسولة أصغر عندما لا يعمل شيء' : 'A smaller pill when nothing is playing'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.minimalNotch}
                      onChange={(v) => onUpdateSettings({ minimalNotch: v })}
                      ariaLabel="Minimal notch"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 px-3.5 py-2">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'رفيق NUSA' : 'NUSA mascot'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'صديق صغير يعيش داخل النوتش' : 'A little friend that lives in the notch'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.mascotEnabled}
                      onChange={(v) => onUpdateSettings({ mascotEnabled: v })}
                      ariaLabel="NUSA mascot"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 px-3.5 py-2">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'التاريخ والوقت' : 'Date & time'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'الساعة والتاريخ بجانب حلقة الحالة' : 'The clock and date beside the status ring'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.showDateTime !== false}
                      onChange={(v) => onUpdateSettings({ showDateTime: v })}
                      ariaLabel="Date and time"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'الأصوات' : 'Sounds'}
                </div>
                <div className="flex items-center justify-between gap-4 rounded-[10px] border border-white/[0.06] bg-[#242427] px-3.5 py-2">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      {isAr ? 'أصوات التنبيه' : 'Reminder sounds'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr ? 'نغمات لبومودورو والمهام والمياه' : 'Chimes for Pomodoro, To-do and Water'}
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.reminderSounds}
                    onChange={(v) => onUpdateSettings({ reminderSounds: v })}
                    ariaLabel="Reminder sounds"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'ملء الشاشة' : 'Full screen'}
                </div>
                <div className="flex items-center justify-between gap-4 rounded-[10px] border border-white/[0.06] bg-[#242427] px-3.5 py-2">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      {isAr ? 'الإخفاء في وضع ملء الشاشة' : 'Hide in full screen'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr ? 'الألعاب والفيديوهات والعروض التي تملأ الشاشة' : 'Games, videos and slides that fill the screen'}
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.hideInFullscreen}
                    onChange={(v) => onUpdateSettings({ hideInFullscreen: v })}
                    ariaLabel="Hide in full screen"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 2. DISPLAY */}
          {activeSection === 'display' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'الحلقة بجانب الساعة' : 'Ring next to the clock'}
                </div>
                <div
                  dir="ltr"
                  className="grid grid-cols-4 gap-2 rounded-[10px] border border-white/[0.06] bg-[#242427] p-2.5"
                >
                  {(
                    [
                      { id: 'auto', title: 'Auto', desc: 'Battery on laptops', color: '#22C55E', kind: 'green' },
                      { id: 'water', title: 'Water', desc: "Today's water", color: '#0EA5E9', kind: 'water' },
                      { id: 'todo', title: 'To-do', desc: 'Tasks done today', color: '#22C55E', kind: 'todo' },
                      { id: 'off', title: 'Off', desc: 'No ring', color: '', kind: 'off' },
                    ] as Array<{ id: StatusRingSource; title: string; desc: string; color: string; kind: string }>
                  ).map((card) => {
                    const selected = settings.statusRing === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => onUpdateSettings({ statusRing: card.id })}
                        className={`flex flex-col rounded-[8px] border p-2 text-left transition-colors ${
                          selected
                            ? 'border-[#0A84FF] bg-[#282B33]'
                            : 'border-white/[0.04] bg-[#2C2C30] hover:border-white/20'
                        }`}
                      >
                        <div className="mb-2 flex h-[52px] w-full items-start justify-center rounded-[5px] bg-[#262A38] pt-1">
                          <div className="flex items-center gap-1.5 rounded-full bg-black px-2 py-[2px] text-[9px] font-semibold text-white">
                            {card.kind === 'green' && (
                              <span className="h-2.5 w-2.5 rounded-full border-[2px] border-emerald-400" />
                            )}
                            {card.kind === 'water' && (
                              <span className="flex h-2.5 w-2.5 items-center justify-center rounded-full border-[1.5px] border-sky-400">
                                <span className="h-1 w-1 rounded-full bg-sky-400" />
                              </span>
                            )}
                            {card.kind === 'todo' && (
                              <span className="flex h-2.5 w-2.5 items-center justify-center rounded-full border-[1.5px] border-emerald-400">
                                <Check className="h-1.5 w-1.5 text-emerald-400" />
                              </span>
                            )}
                            <span>10:08</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[12px] font-semibold text-white">{card.title}</span>
                          {selected && (
                            <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#0A84FF] text-white">
                              <Check className="h-2 w-2 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <span className="mt-0.5 truncate text-[10px] text-zinc-400">{card.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'شاشة النوتش' : 'Notch screen'}
                </div>
                {(() => {
                  const screenRes =
                    typeof window !== 'undefined' && window.screen?.width && window.screen?.height
                      ? `${window.screen.width}×${window.screen.height}`
                      : '1920×1080';
                  const hasSecondDisplay =
                    typeof window !== 'undefined' &&
                    Boolean((window.screen as Screen & { isExtended?: boolean })?.isExtended);
                  const activeDisp = hasSecondDisplay ? settings.selectedDisplayIndex : 1;

                  return (
                    <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] p-3.5 space-y-3.5">
                      <div>
                        <div className="text-[13px] font-medium text-zinc-200">
                          {isAr ? 'الشاشة' : 'Display'}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {hasSecondDisplay
                            ? isAr
                              ? 'اختر الشاشة التي يظهر عليها النوتش'
                              : 'Choose which connected display shows the notch'
                            : isAr
                              ? 'صل شاشة أخرى لاختيار مكان ظهور النوتش'
                              : 'Connect another display to choose where the notch appears'}
                        </div>
                      </div>
                      <div dir="ltr" className="flex justify-center gap-3 py-1">
                        <button
                          type="button"
                          onClick={() => onUpdateSettings({ selectedDisplayIndex: 1 })}
                          aria-label="Primary display 1"
                          className={`relative flex h-[132px] w-[230px] flex-col items-center justify-center rounded-[8px] border transition-colors ${
                            activeDisp === 1
                              ? 'border-emerald-500/70 bg-[#1B241E]'
                              : 'border-white/10 bg-[#1E1E22] hover:border-white/25'
                          }`}
                        >
                          {activeDisp === 1 && (
                            <span className="absolute top-2 h-1.5 w-7 rounded-full bg-[#07090C]" />
                          )}
                          <div className="text-[13px] font-bold text-zinc-200">1</div>
                          <div className="text-[10.5px] text-zinc-400">
                            {screenRes} · Main
                          </div>
                        </button>
                        {hasSecondDisplay && (
                          <button
                            type="button"
                            onClick={() => onUpdateSettings({ selectedDisplayIndex: 2 })}
                            aria-label="Secondary display 2"
                            className={`relative flex h-[132px] w-[230px] flex-col items-center justify-center rounded-[8px] border transition-colors ${
                              activeDisp === 2
                                ? 'border-emerald-500/70 bg-[#1B241E]'
                                : 'border-white/10 bg-[#1E1E22] hover:border-white/25'
                            }`}
                          >
                            {activeDisp === 2 && (
                              <span className="absolute top-2 h-1.5 w-7 rounded-full bg-[#07090C]" />
                            )}
                            <div className="text-[13px] font-bold text-zinc-200">2</div>
                            <div className="text-[10.5px] text-zinc-400">Secondary</div>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* 3. PAGES */}
          {activeSection === 'pages' && (() => {
            const effectivePages = resolveEffectiveDockPages(settings);
            const optionMap = new Map(ALL_DOCK_PAGE_OPTIONS.map((opt) => [opt.id, opt]));
            const inNotchOptions = effectivePages
              .map((id) => optionMap.get(id))
              .filter((o): o is NonNullable<typeof o> => Boolean(o));
            const hiddenOptions = ALL_DOCK_PAGE_OPTIONS.filter(
              (opt) => !effectivePages.includes(opt.id),
            );

            const renderMiniPreview = (pageId: IslandMode) => {
              const frameClass =
                'flex h-[26px] w-[78px] shrink-0 items-center justify-center rounded-[7px] bg-gradient-to-b from-[#7E79B8] to-[#5E5A94] p-[3px]';
              const innerClass =
                'flex h-full w-full items-center rounded-[5px] bg-[#040508] px-1.5 overflow-hidden';
              switch (pageId) {
                case 'music':
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} gap-1.5`}>
                        <span className="h-[13px] w-[13px] shrink-0 rounded-[3px] bg-[#F43F5E]" />
                        <div className="flex-1 space-y-[2.5px]">
                          <span className="block h-[2px] w-7 rounded-full bg-white/90" />
                          <span className="block h-[2px] w-5 rounded-full bg-zinc-500" />
                          <span className="block h-[1.5px] w-6 rounded-full bg-zinc-700" />
                        </div>
                      </div>
                    </div>
                  );
                case 'timer':
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} flex-col justify-center gap-[3px]`}>
                        <div className="flex w-full items-center gap-1">
                          <span className="h-[4px] w-3 rounded-[2px] bg-white/90" />
                          <span className="h-[3px] w-2 rounded-[2px] bg-zinc-700" />
                        </div>
                        <div className="flex w-full items-center justify-end gap-[2.5px]">
                          <span className="h-[2.5px] w-3 rounded-full bg-[#816BFF]" />
                          <span className="h-[2.5px] w-2.5 rounded-full bg-[#6857D8]/75" />
                          <span className="h-[2.5px] w-2 rounded-full bg-zinc-700" />
                          <span className="h-[2.5px] w-2 rounded-full bg-zinc-700" />
                        </div>
                      </div>
                    </div>
                  );
                case 'water':
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} justify-between gap-1.5`}>
                        <span className="h-[13px] w-[13px] shrink-0 rounded-full border-[2.5px] border-[#0EA5E9]" />
                        <div className="flex-1 space-y-[3px]">
                          <span className="block h-[2.5px] w-5 rounded-full bg-white/85" />
                          <span className="block h-[2px] w-7 rounded-full bg-zinc-600" />
                        </div>
                      </div>
                    </div>
                  );
                case 'shelf':
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} justify-between gap-[3px] px-1`}>
                        <div className="flex h-[15px] w-[15px] items-start justify-center rounded-[3px] border border-[#7294F2] bg-[#10131C] pt-[2px]">
                          <span className="h-[2px] w-2 rounded-full bg-[#7294F2]/90" />
                        </div>
                        {[0, 1, 2].map((slot) => (
                          <div
                            key={slot}
                            className="flex h-[15px] w-[14px] items-start justify-center rounded-[3px] bg-[#1A1B22] pt-[2.5px]"
                          >
                            <span className="h-[1.5px] w-2 rounded-full bg-zinc-500/70" />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                case 'todo':
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} gap-1.5`}>
                        <div className="flex flex-col gap-[2.5px]">
                          <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#22C55E]" />
                          <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#F59E0B]" />
                          <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#38BDF8]" />
                        </div>
                        <div className="flex-1 space-y-[2.5px]">
                          <span className="block h-[2px] w-9 rounded-full bg-white/85" />
                          <span className="block h-[2px] w-7 rounded-full bg-zinc-400" />
                          <span className="block h-[2px] w-5 rounded-full bg-zinc-600" />
                        </div>
                      </div>
                    </div>
                  );
                case 'prayer':
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} justify-between gap-1`}>
                        <div className="space-y-[3px]">
                          <span className="block h-[2px] w-3 rounded-full bg-zinc-500" />
                          <span className="block h-[2px] w-4 rounded-full bg-zinc-600" />
                        </div>
                        <svg viewBox="0 0 42 16" className="h-[15px] w-[42px] shrink-0">
                          <path
                            d="M 2 14 Q 21 1 40 14"
                            fill="none"
                            stroke="#3B82F6"
                            strokeWidth="1.5"
                            strokeOpacity="0.8"
                          />
                          <circle cx="29" cy="7.5" r="2.1" fill="#FDE68A" />
                        </svg>
                      </div>
                    </div>
                  );
                case 'resting':
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} justify-between gap-1.5`}>
                        <div className="flex items-center gap-1">
                          <div className="flex flex-col gap-[2px]">
                            <span className="h-[2px] w-[2px] rounded-full bg-[#22C55E]" />
                            <span className="h-[2px] w-[2px] rounded-full bg-[#3B82F6]" />
                            <span className="h-[2px] w-[2px] rounded-full bg-[#F59E0B]" />
                          </div>
                          <div className="space-y-[2px]">
                            <span className="block h-[1.5px] w-5 rounded-full bg-white/80" />
                            <span className="block h-[1.5px] w-4 rounded-full bg-zinc-500" />
                            <span className="block h-[1.5px] w-4 rounded-full bg-zinc-600" />
                          </div>
                        </div>
                        <div className="h-[13px] w-[20px] rounded-[2.5px] bg-[#161821]" />
                      </div>
                    </div>
                  );
                case 'widgets':
                default:
                  return (
                    <div className={frameClass}>
                      <div className={`${innerClass} justify-between gap-1 px-1`}>
                        <div className="flex h-[14px] w-[26px] flex-col justify-center gap-[2px] rounded-[3px] bg-[#151720] px-1">
                          <span className="block h-[1.5px] w-3 rounded-full bg-zinc-400" />
                          <span className="block h-[1.5px] w-4 rounded-full bg-zinc-600" />
                        </div>
                        <div className="flex h-[14px] w-[26px] items-center gap-1 rounded-[3px] bg-[#151720] px-1">
                          <span className="h-2 w-2 shrink-0 rounded-full border-[1.5px] border-[#22C55E]" />
                          <span className="block h-[1.5px] w-2.5 rounded-full bg-zinc-500" />
                        </div>
                      </div>
                    </div>
                  );
              }
            };

            const handleMovePage = (fromId: IslandMode, toIndex: number) => {
              const fromIndex = effectivePages.indexOf(fromId);
              if (fromIndex === -1 || toIndex < 0 || toIndex >= effectivePages.length) {
                return;
              }
              const reordered = reorderDockPages(effectivePages, fromIndex, toIndex);
              onUpdateSettings({ dockPages: reordered });
            };

            return (
              <div className="space-y-4" data-testid="settings-pages-section">
                <p className="text-[11.5px] text-zinc-400">
                  {isAr
                    ? 'يعرض النوتش هذه الصفحات بالترتيب. اسحب لإعادة الترتيب.'
                    : 'Your notch shows these pages in order. Drag to rearrange.'}
                </p>

                <div>
                  <div className="mb-1.5 px-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
                    {isAr ? 'في النوتش' : 'IN YOUR NOTCH'}
                  </div>
                  <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                    {inNotchOptions.map((opt, idx) => (
                      <div
                        key={opt.id}
                        data-testid={`pages-active-row-${opt.id}`}
                        draggable
                        onDragStart={() => setDraggedPageId(opt.id)}
                        onDragOver={(e) => {
                          if (draggedPageId && draggedPageId !== opt.id) {
                            e.preventDefault();
                          }
                        }}
                        onDrop={() => {
                          if (draggedPageId && draggedPageId !== opt.id) {
                            handleMovePage(draggedPageId, idx);
                          }
                          setDraggedPageId(null);
                        }}
                        onDragEnd={() => setDraggedPageId(null)}
                        className="flex items-center justify-between gap-3 px-3.5 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="w-3 shrink-0 text-[11.5px] font-medium text-zinc-400 tabular-nums">
                            {idx + 1}
                          </span>
                          {renderMiniPreview(opt.id)}
                          <span className="truncate text-[13px] font-medium text-zinc-100">
                            {isAr ? opt.labelAr : opt.labelEn}
                          </span>
                        </div>
                        <div dir="ltr" className="flex shrink-0 items-center gap-2.5">
                          <div className="flex flex-col -space-y-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMovePage(opt.id, idx - 1)}
                              aria-label={`Move ${opt.labelEn} up`}
                              className="flex h-3 w-4 items-center justify-center text-zinc-400 hover:text-white disabled:opacity-25"
                            >
                              <ChevronUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === inNotchOptions.length - 1}
                              onClick={() => handleMovePage(opt.id, idx + 1)}
                              aria-label={`Move ${opt.labelEn} down`}
                              className="flex h-3 w-4 items-center justify-center text-zinc-400 hover:text-white disabled:opacity-25"
                            >
                              <ChevronDown className="h-3 w-3" />
                            </button>
                          </div>
                          <ToggleSwitch
                            checked
                            onChange={() => {
                              const nextDock = toggleDockPage(effectivePages, opt.id);
                              onUpdateSettings({
                                dockPages: nextDock,
                                showTodayPage: nextDock.includes('resting'),
                                showWidgetsPage: nextDock.includes('widgets'),
                                showPrayerPage: nextDock.includes('prayer'),
                              });
                            }}
                            ariaLabel={`Toggle ${opt.labelEn}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {hiddenOptions.length > 0 && (
                  <div>
                    <div className="mb-1.5 px-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
                      {isAr ? 'مخفية' : 'HIDDEN'}
                    </div>
                    <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                      {hiddenOptions.map((opt) => (
                        <div
                          key={opt.id}
                          data-testid={`pages-hidden-row-${opt.id}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="w-3 shrink-0" />
                            <div className="opacity-65">{renderMiniPreview(opt.id)}</div>
                            <span className="truncate text-[13px] font-medium text-zinc-400">
                              {isAr ? opt.labelAr : opt.labelEn}
                            </span>
                          </div>
                          <ToggleSwitch
                            checked={false}
                            onChange={() => {
                              const nextDock = toggleDockPage(effectivePages, opt.id);
                              onUpdateSettings({
                                dockPages: nextDock,
                                showTodayPage: nextDock.includes('resting'),
                                showWidgetsPage: nextDock.includes('widgets'),
                                showPrayerPage: nextDock.includes('prayer'),
                              });
                            }}
                            ariaLabel={`Enable ${opt.labelEn}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* 4. APPEARANCE */}
          {activeSection === 'appearance' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'شكل النوتش' : 'Notch style'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div dir="ltr" className="grid grid-cols-2 gap-2.5 p-2.5">
                    {(
                      [
                        { id: 'notch', title: 'Classic', desc: 'Joined to the top edge' },
                        { id: 'floating', title: 'Floating', desc: 'Floats just below the top edge' },
                      ] as const
                    ).map((st) => {
                      const selected = config.placement === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onUpdateConfig({ placement: st.id })}
                          className={`rounded-[8px] border p-2.5 text-left transition-colors ${
                            selected
                              ? 'border-[#0A84FF] bg-[#282B33]'
                              : 'border-white/[0.04] bg-[#2C2C30] hover:border-white/20'
                          }`}
                        >
                          <div className="mb-2 flex h-[54px] w-full justify-center rounded-[5px] bg-[#262A38]">
                            <div
                              className={`flex h-[18px] items-center gap-3 bg-black px-2.5 text-[9px] font-semibold text-white ${
                                st.id === 'notch'
                                  ? 'rounded-b-[6px]'
                                  : 'mt-1.5 rounded-full'
                              }`}
                            >
                              <span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-emerald-400" />
                              <span>10:08</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] font-semibold text-white">{st.title}</span>
                            {selected && (
                              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#0A84FF] text-white">
                                <Check className="h-2 w-2 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-[10.5px] text-zinc-400">{st.desc}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">{isAr ? 'تأثير الزجاج' : 'Glass'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'زجاج ضبابي خلف الجزيرة المفتوحة' : 'Frosted glass behind the open notch'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.glassEnabled}
                      onChange={(v) => {
                        onUpdateSettings({ glassEnabled: v });
                        onUpdateConfig({ material: v ? 'acrylic' : 'obsidian' });
                      }}
                      ariaLabel="Glass"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'درجة شفافية الزجاج' : 'Glass tint'}</span>
                    <StepperControl
                      value={`${settings.glassTint}%`}
                      label="Glass tint"
                      onPrev={() =>
                        onUpdateSettings({ glassTint: Math.max(10, settings.glassTint - 10) })
                      }
                      onNext={() =>
                        onUpdateSettings({ glassTint: Math.min(90, settings.glassTint + 10) })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'النوتش' : 'Notch'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'فتح النوتش عبر' : 'Open the notch'}</span>
                    <div dir="ltr" className="flex rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                      {(['hover', 'click'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onUpdateSettings({ openTrigger: mode })}
                          className={`rounded-[5px] px-3 py-0.5 font-medium capitalize ${
                            settings.openTrigger === mode
                              ? 'bg-[#63636A] text-white'
                              : 'text-zinc-300'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">{isAr ? 'أيقونات الصفحات' : 'Page icons'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'عرض أيقونات الصفحات عند التمرير على النقاط' : 'Show page icons when you hover the page dots'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.pageIconsHover}
                      onChange={(v) => onUpdateSettings({ pageIconsHover: v })}
                      ariaLabel="Page icons"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'الحركة' : 'Motion'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'سرعة الأنيميشن' : 'Animation speed'}</span>
                    <div dir="ltr" className="flex rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                      {(['normal', 'fast'] as const).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => onUpdateSettings({ animationSpeed: sp })}
                          className={`rounded-[5px] px-3 py-0.5 font-medium capitalize ${
                            settings.animationSpeed === sp
                              ? 'bg-[#63636A] text-white'
                              : 'text-zinc-300'
                          }`}
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">{isAr ? 'تمويه الحركة' : 'Motion blur'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr
                          ? 'يصبح المحتوى أكثر حدة عند فتح النوتش'
                          : 'Content sharpens as the notch opens. Best on newer PCs'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(settings.motionBlur)}
                      onChange={(v) => onUpdateSettings({ motionBlur: v })}
                      ariaLabel="Motion blur"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. MUSIC & LYRICS */}
          {activeSection === 'music' && (
            <div>
              <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                {isAr ? 'الكلمات' : 'Lyrics'}
              </div>
              <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      {isAr ? 'عرض كلمات الأغنية' : 'Show lyrics'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr
                        ? 'من قاعدة بيانات LRCLIB المتزامنة'
                        : 'From LRCLIB, a community-contributed lyrics database'}
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.showLyrics}
                    onChange={(v) => onUpdateSettings({ showLyrics: v })}
                    ariaLabel="Show lyrics"
                  />
                </div>
                <div className="space-y-2.5 px-3.5 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      {isAr ? 'تقديم الكلمات مبكراً' : 'Show lyrics earlier'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr ? 'مفيد إذا شعرت أن الكلمات متأخرة قليلاً' : 'Helps when lyrics feel a little late'}
                    </div>
                  </div>
                  <div dir="ltr" className="grid grid-cols-4 rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                    {(
                      [
                        [0, 'Off'],
                        [0.3, '0.3 s'],
                        [0.6, '0.6 s'],
                        [1, '1 s'],
                      ] as const
                    ).map(([sec, label]) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => onUpdateSettings({ lyricsLeadSec: sec })}
                        className={`rounded-md py-1.5 font-medium transition-colors ${
                          (settings.lyricsLeadSec ?? 0) === sec
                            ? 'bg-[#52525B] text-white'
                            : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'داخل النوتش' : 'In the notch'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'إظهار الإشعارات' : 'Show notifications'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'كبسولة قصيرة عند وصول تنبيه' : 'A short pill when something arrives'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.showNotifications}
                      onChange={(v) => onUpdateSettings({ showNotifications: v })}
                      ariaLabel="Show notifications"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'عرض محتوى الرسالة' : 'Show message preview'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'إغلاقه يحافظ على خصوصية الرسائل' : 'Off keeps messages private'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.showMessagePreview}
                      onChange={(v) => onUpdateSettings({ showMessagePreview: v })}
                      ariaLabel="Show message preview"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'صفحة اليوم' : 'Today page'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div dir="ltr" className="p-2.5">
                    <div className="flex items-start justify-center rounded-[7px] bg-[#2C3245] px-6 pb-3 pt-0">
                      <div className="grid w-full max-w-[330px] grid-cols-[1.15fr_1fr] gap-2.5 rounded-b-[12px] bg-black px-3.5 py-3 shadow-lg">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 rounded-[6px] bg-[#16171A] px-2 py-1.5">
                            <span className="h-3.5 w-3.5 shrink-0 rounded-[4px] bg-[#22C55E]" />
                            <div className="flex-1 space-y-1">
                              <span className="block h-[3px] w-14 rounded-full bg-white/75" />
                              <span className="block h-[2.5px] w-20 rounded-full bg-zinc-600" />
                            </div>
                          </div>
                          <div className="flex items-center gap-2 rounded-[6px] bg-[#16171A] px-2 py-1.5">
                            <span className="h-3.5 w-3.5 shrink-0 rounded-[4px] bg-[#3B82F6]" />
                            <div className="flex-1 space-y-1">
                              <span className="block h-[3px] w-11 rounded-full bg-white/65" />
                              <span className="block h-[2.5px] w-18 rounded-full bg-zinc-600" />
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col justify-between border-l border-white/[0.07] pl-2.5">
                          <div className="flex items-center justify-between pt-1">
                            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                              <div key={d} className="flex flex-col items-center gap-1">
                                <span
                                  className={`rounded-full ${
                                    d === 3
                                      ? 'h-2.5 w-2.5 bg-[#0A84FF]'
                                      : 'h-1 w-1 bg-zinc-500'
                                  }`}
                                />
                                {(d === 0 || d === 3 || d === 4 || d === 6) && (
                                  <span
                                    className={`h-[3px] w-[3px] rounded-full ${
                                      d === 0
                                        ? 'bg-sky-400'
                                        : d === 3
                                          ? 'bg-emerald-400'
                                          : d === 4
                                            ? 'bg-rose-400'
                                            : 'bg-amber-400'
                                    }`}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-1.5 rounded-[5px] bg-[#16171A] px-2 py-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span className="h-[3px] w-16 rounded-full bg-white/70" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'عرض صفحة اليوم' : 'Show Today page'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'الإشعارات الأخيرة وأحداث الأسبوع' : 'Recent notifications and this week'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.showTodayPage}
                      onChange={(v) =>
                        onUpdateSettings({
                          showTodayPage: v,
                          dockPages: setDockPageVisibility(
                            resolveEffectiveDockPages(settings),
                            'resting',
                            v,
                          ),
                        })
                      }
                      ariaLabel="Show Today page"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. WIDGETS */}
          {activeSection === 'widgets' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'صفحة الودجت' : 'Widgets page'}
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-white/[0.06] bg-[#242427] px-3.5 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      {isAr ? 'عرض صفحة الودجت' : 'Show Widgets page'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr
                        ? 'ودجتان من اختيارك، بلمسة واحدة'
                        : 'Two widgets of your choice, one hover away'}
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.showWidgetsPage}
                    onChange={(v) =>
                      onUpdateSettings({
                        showWidgetsPage: v,
                        dockPages: setDockPageVisibility(
                          resolveEffectiveDockPages(settings),
                          'widgets',
                          v,
                        ),
                      })
                    }
                    ariaLabel="Show Widgets page"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'اختيار الودجت' : 'Choose widgets'}
                </div>
                <div
                  dir="ltr"
                  className="rounded-[10px] border border-white/[0.06] bg-[#242427] p-2.5 space-y-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    {(['left', 'right'] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setWidgetSlotTarget(slot)}
                        className={`rounded-full px-4 py-1 text-[11.5px] font-medium capitalize transition-colors ${
                          widgetSlotTarget === slot
                            ? 'bg-[#0A84FF] text-white'
                            : 'bg-[#323236] text-zinc-300 hover:text-white'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2" data-testid="widgets-picker-grid">
                    {widgetDefs.map((w) => {
                      const isLeft = settings.leftWidget === w.id;
                      const isRight = settings.rightWidget === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings(
                              widgetSlotTarget === 'left'
                                ? { leftWidget: w.id }
                                : { rightWidget: w.id },
                            )
                          }
                          className={`relative flex flex-col rounded-[8px] border p-1.5 text-left transition-colors ${
                            isLeft || isRight
                              ? 'border-[#0A84FF] bg-[#282B33]'
                              : 'border-white/[0.04] bg-[#2B2B2F] hover:border-white/20'
                          }`}
                        >
                          <div
                            className={`mb-1.5 h-[56px] w-full overflow-hidden rounded-[6px] border border-white/[0.05] p-1.5 ${
                              w.id === 'weather' ? '' : 'bg-[#16171B]'
                            }`}
                            style={
                              w.id === 'weather'
                                ? {
                                    background: resolveWeatherAppearance(
                                      weatherData?.symbolCode ?? 'partlycloudy_day',
                                      new Date().getHours(),
                                    ).gradient,
                                  }
                                : undefined
                            }
                          >
                            {w.id === 'this-week' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  THIS WEEK
                                </div>
                                <div className="flex items-center justify-between text-[6.5px] text-zinc-400">
                                  {['M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                                    <span
                                      key={i}
                                      className={`flex h-2.5 w-2.5 items-center justify-center rounded-full ${
                                        i === 0 ? 'bg-[#0A84FF] font-bold text-white' : ''
                                      }`}
                                    >
                                      {d}
                                    </span>
                                  ))}
                                </div>
                                <div className="flex items-center gap-1 text-[7px] text-emerald-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                  <span className="truncate text-zinc-300">All done today</span>
                                </div>
                              </div>
                            )}

                            {w.id === 'next-prayer' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  NEXT PRAYER
                                </div>
                                <div className="text-[8.5px] font-semibold leading-tight text-white">
                                  {nextPrayerWidgetInfo.next.nameEn}
                                </div>
                                <div className="text-[7px] text-zinc-400">
                                  {formatTime24To12(nextPrayerWidgetInfo.next.time)}
                                </div>
                              </div>
                            )}

                            {w.id === 'water' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  WATER
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="h-5 w-3.5 shrink-0 rounded-b-[3px] border border-sky-400/50 bg-sky-500/20" />
                                  <div>
                                    <div className="text-[9px] font-bold leading-none text-white">
                                      {waterMl} ml
                                    </div>
                                    <div className="mt-0.5 text-[6.5px] text-zinc-400">
                                      of {formatLiters(settings.waterDailyGoalMl)}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex gap-0.5">
                                  {[0, 1, 2, 3, 4, 5].map((dot) => (
                                    <span
                                      key={dot}
                                      className={`h-1 w-1 rounded-full ${
                                        dot < 2 ? 'bg-sky-400' : 'bg-zinc-700'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}

                            {w.id === 'focus-today' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  FOCUS TODAY
                                </div>
                                <div>
                                  <div className="text-[10px] font-bold leading-none text-white">
                                    0 min
                                  </div>
                                  <div className="mt-0.5 text-[6.5px] text-zinc-400">0 sessions</div>
                                </div>
                                <div className="flex items-center gap-0.5">
                                  {[0, 1, 2, 3, 4, 5].map((dot) => (
                                    <span key={dot} className="h-[2px] w-2 rounded-full bg-zinc-700" />
                                  ))}
                                </div>
                              </div>
                            )}

                            {w.id === 'world-clock' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  WORLD CLOCK
                                </div>
                                <div className="flex items-center justify-between text-[7.5px]">
                                  <span className="truncate text-zinc-200">{settings.worldClockCity1}</span>
                                  <span className="font-semibold text-white tabular-nums">17:54</span>
                                </div>
                                <div className="flex items-center justify-between text-[7.5px]">
                                  <span className="truncate text-zinc-200">{settings.worldClockCity2}</span>
                                  <span className="font-semibold text-white tabular-nums">08:54</span>
                                </div>
                              </div>
                            )}

                            {w.id === 'battery' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  BATTERY
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="h-5 w-5 shrink-0 rounded-full border-[2.5px] border-emerald-400" />
                                  <div>
                                    <div className="text-[9px] font-bold leading-none text-white">
                                      75%
                                    </div>
                                    <div className="mt-0.5 text-[6.5px] text-zinc-400">On battery</div>
                                  </div>
                                </div>
                                <div />
                              </div>
                            )}

                            {w.id === 'moon' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  MOON
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="h-4 w-4 shrink-0 rounded-full bg-gradient-to-r from-zinc-700 via-zinc-700 to-zinc-300" />
                                  <div>
                                    <div className="text-[7px] font-semibold leading-tight text-white">
                                      First Quarter
                                    </div>
                                    <div className="text-[6.5px] text-zinc-400">23% lit</div>
                                  </div>
                                </div>
                                <div />
                              </div>
                            )}

                            {w.id === 'countdown' && (
                              <div className="flex h-full flex-col justify-between">
                                <div className="text-[6.5px] font-semibold uppercase tracking-wide text-zinc-500">
                                  COUNTDOWN
                                </div>
                                <div className="flex items-baseline gap-1">
                                  <span className="rounded bg-white/10 px-1 py-[1px] text-[9px] font-bold text-white tabular-nums">
                                    84
                                  </span>
                                  <span className="truncate text-[6.5px] text-zinc-300">
                                    days
                                  </span>
                                </div>
                                <div className="h-1 w-full rounded-full bg-zinc-800">
                                  <div className="h-full w-3/4 rounded-full bg-amber-400" />
                                </div>
                              </div>
                            )}

                            {w.id === 'weather' && (() => {
                              const wLook = resolveWeatherAppearance(
                                weatherData?.symbolCode ?? 'partlycloudy_day',
                                new Date().getHours(),
                              );
                              const dateStr = new Date().toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              });
                              const dayStr = new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                              });
                              return (
                                <div className="flex h-full flex-col justify-between text-white">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[7.5px] font-bold leading-none">
                                      {dateStr}
                                    </span>
                                    <CloudSun className="h-3 w-3 text-amber-200" />
                                  </div>
                                  <div className="flex items-end justify-between gap-1">
                                    <div className="min-w-0">
                                      <div className="truncate text-[7px] font-semibold leading-tight">
                                        {dayStr}
                                      </div>
                                      <div className="truncate text-[6px] text-white/75">
                                        {wLook.conditionEn}
                                      </div>
                                    </div>
                                    <span className="text-[11px] font-light leading-none tabular-nums">
                                      {weatherData?.tempC ?? 24}°
                                    </span>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                          <div className="px-0.5 text-[11px] font-medium text-white truncate">
                            {w.title}
                          </div>
                          {(isLeft || isRight) && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0A84FF] text-[8.5px] font-bold text-white shadow">
                              {isLeft && isRight ? 'LR' : isLeft ? 'L' : 'R'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'الخيارات' : 'Options'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">World clock, first city</span>
                    <StepperControl
                      value={settings.worldClockCity1}
                      label="First city"
                      onPrev={() =>
                        onUpdateSettings({
                          worldClockCity1: cycleArray(WORLD_CITIES, settings.worldClockCity1, -1),
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          worldClockCity1: cycleArray(WORLD_CITIES, settings.worldClockCity1, 1),
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">World clock, second city</span>
                    <StepperControl
                      value={settings.worldClockCity2}
                      label="Second city"
                      onPrev={() =>
                        onUpdateSettings({
                          worldClockCity2: cycleArray(WORLD_CITIES, settings.worldClockCity2, -1),
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          worldClockCity2: cycleArray(WORLD_CITIES, settings.worldClockCity2, 1),
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">Countdown to</span>
                    <StepperControl
                      value={settings.countdownTarget}
                      label="Countdown"
                      onPrev={() =>
                        onUpdateSettings({
                          countdownTarget: cycleArray(COUNTDOWN_EVENTS, settings.countdownTarget, -1),
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          countdownTarget: cycleArray(COUNTDOWN_EVENTS, settings.countdownTarget, 1),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7B. ASK NUSA */}
          {activeSection === 'ask' && (
            <div className="space-y-4" data-testid="settings-ask-section">
              <div className="flex items-center justify-between rounded-[12px] border border-indigo-400/25 bg-indigo-500/10 px-4 py-3">
                <div>
                  <div className="text-[13px] font-semibold text-white">
                    {isAr ? 'اسأل NUSA — قريباً' : 'Ask NUSA — Coming soon'}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-indigo-200/80">
                    {isAr
                      ? 'هذه الميزة قيد التطوير وستتوفر في التحديث القادم من NUSA.'
                      : 'This feature is currently in development and will be available in an upcoming release.'}
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-indigo-400/35 bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-200">
                  {isAr ? 'قريباً' : 'Coming soon'}
                </span>
              </div>

              <div className="opacity-55">
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'اسأل NUSA' : 'Ask NUSA'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'الاختصار' : 'Shortcut'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr
                          ? 'فتح اسأل NUSA من أي مكان'
                          : 'Open Ask NUSA from anywhere'}
                      </div>
                    </div>
                    <span className="text-[12px] text-zinc-300">Ctrl + Alt + Space</span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'الخصوصية والذكاء المدمج' : 'Privacy'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr
                          ? 'يعمل تلقائياً عبر الخادم — لا حاجة لإدخال مفتاح API'
                          : 'Powered via server AI proxy — no client API key required'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 9. TO-DO */}
          {activeSection === 'todo' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'التذكيرات' : 'Reminders'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'عند بدء المهمة' : 'When a task starts'}
                    </span>
                    <ToggleSwitch
                      checked={settings.todoRemindStart}
                      onChange={(v) => onUpdateSettings({ todoRemindStart: v })}
                      ariaLabel="When a task starts"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'عند انتهاء الوقت' : 'When time is up'}
                    </span>
                    <ToggleSwitch
                      checked={settings.todoRemindTimeUp}
                      onChange={(v) => onUpdateSettings({ todoRemindTimeUp: v })}
                      ariaLabel="When time is up"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'تأجيل التنبيه لمدة' : 'Snooze for'}
                    </span>
                    <div dir="ltr" className="flex rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                      {([5, 10, 15] as const).map((min) => (
                        <button
                          key={min}
                          type="button"
                          onClick={() => onUpdateSettings({ todoSnoozeMin: min })}
                          className={`rounded-[5px] px-2.5 py-0.5 font-medium ${
                            settings.todoSnoozeMin === min
                              ? 'bg-[#63636A] text-white'
                              : 'text-zinc-300'
                          }`}
                        >
                          {min} min
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'خيارات التقويم' : 'Calendar options'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'يبدأ الأسبوع يوم' : 'Week starts on'}
                    </span>
                    <div dir="ltr" className="flex rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                      {(['sunday', 'monday'] as const).map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => onUpdateSettings({ calendarWeekStart: day })}
                          className={`rounded-[5px] px-2.5 py-0.5 font-medium capitalize ${
                            settings.calendarWeekStart === day
                              ? 'bg-[#63636A] text-white'
                              : 'text-zinc-300'
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'العرض الافتراضي' : 'Default view'}
                    </span>
                    <div dir="ltr" className="flex rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                      {(['month', 'week'] as const).map((vw) => (
                        <button
                          key={vw}
                          type="button"
                          onClick={() => onUpdateSettings({ calendarDefaultView: vw })}
                          className={`rounded-[5px] px-2.5 py-0.5 font-medium capitalize ${
                            settings.calendarDefaultView === vw
                              ? 'bg-[#63636A] text-white'
                              : 'text-zinc-300'
                          }`}
                        >
                          {vw}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  Google Calendar
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="px-3.5 py-2.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-white">
                          {isAr ? 'رابط التقويم' : 'Calendar link'}
                        </div>
                        <div className="truncate text-[11px] text-zinc-400">
                          {icalStatusMsg
                            ? icalStatusMsg
                            : settings.googleCalendarIcalUrl
                              ? isAr
                                ? 'متصل · رابط iCal محفوظ'
                                : `Connected · ${settings.googleCalendarIcalUrl}`
                              : isAr
                                ? 'غير متصل'
                                : 'Not connected'}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {settings.googleCalendarIcalUrl && !icalEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateSettings({ googleCalendarIcalUrl: undefined });
                              onSyncIcalEvents?.([]);
                              setIcalDraftUrl('');
                              setIcalStatusMsg(null);
                            }}
                            className="text-[11px] font-medium text-zinc-400 hover:text-rose-400"
                          >
                            {isAr ? 'فصل' : 'Disconnect'}
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid="todo-paste-ical-btn"
                          onClick={async () => {
                            try {
                              if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
                                const clip = (await navigator.clipboard.readText()).trim();
                                if (/^https?:\/\/.+\.ics/i.test(clip)) {
                                  setIcalDraftUrl(clip);
                                  await syncIcalFeed(clip);
                                  return;
                                }
                              }
                            } catch {
                              // Clipboard blocked or empty: open inline input
                            }
                            setIcalDraftUrl(settings.googleCalendarIcalUrl ?? '');
                            setIcalEditing((prev) => !prev);
                          }}
                          className="rounded-full bg-[#1C64B8] px-5 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#2374D2]"
                        >
                          {isAr ? 'لصق الرابط' : 'Paste link'}
                        </button>
                      </div>
                    </div>

                    {icalEditing && (
                      <div dir="ltr" className="flex items-center gap-2">
                        <input
                          type="url"
                          data-testid="todo-ical-input"
                          value={icalDraftUrl}
                          onChange={(e) => setIcalDraftUrl(e.target.value)}
                          placeholder="https://calendar.google.com/calendar/ical/.../basic.ics"
                          className="min-w-0 flex-1 rounded-[6px] border border-white/10 bg-[#1B1B1E] px-2.5 py-1.5 text-[11.5px] text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={icalSyncBusy}
                          onClick={() => syncIcalFeed(icalDraftUrl)}
                          className="rounded-[6px] bg-[#0A84FF] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
                        >
                          {icalSyncBusy ? '...' : isAr ? 'حفظ' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIcalEditing(false)}
                          className="rounded-[6px] bg-[#2F2F33] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 hover:text-white"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="px-3.5 py-2 text-[11px] text-zinc-400">
                    Google Calendar › Settings › your calendar › Secret address in iCal format
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 10. POMODORO */}
          {activeSection === 'pomodoro' && (
            <div>
              <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                {isAr ? 'المدد الزمنية' : 'Durations'}
              </div>
              <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-[13px] font-medium text-white">{isAr ? 'جلسة التركيز' : 'Focus'}</span>
                  <StepperControl
                    value={`${settings.pomodoroFocusMin} min`}
                    label="Focus duration"
                    onPrev={() =>
                      onUpdateSettings({
                        pomodoroFocusMin: Math.max(5, settings.pomodoroFocusMin - 5),
                      })
                    }
                    onNext={() =>
                      onUpdateSettings({
                        pomodoroFocusMin: Math.min(90, settings.pomodoroFocusMin + 5),
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-[13px] font-medium text-white">{isAr ? 'استراحة قصيرة' : 'Short break'}</span>
                  <StepperControl
                    value={`${settings.pomodoroShortBreakMin} min`}
                    label="Short break"
                    onPrev={() =>
                      onUpdateSettings({
                        pomodoroShortBreakMin: Math.max(1, settings.pomodoroShortBreakMin - 1),
                      })
                    }
                    onNext={() =>
                      onUpdateSettings({
                        pomodoroShortBreakMin: Math.min(30, settings.pomodoroShortBreakMin + 1),
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-[13px] font-medium text-white">{isAr ? 'استراحة طويلة' : 'Long break'}</span>
                  <StepperControl
                    value={`${settings.pomodoroLongBreakMin} min`}
                    label="Long break"
                    onPrev={() =>
                      onUpdateSettings({
                        pomodoroLongBreakMin: Math.max(5, settings.pomodoroLongBreakMin - 5),
                      })
                    }
                    onNext={() =>
                      onUpdateSettings({
                        pomodoroLongBreakMin: Math.min(60, settings.pomodoroLongBreakMin + 5),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* 11. WATER */}
          {activeSection === 'water' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'التذكيرات' : 'Reminders'}
                </div>
                <div className="flex items-center justify-between gap-2 rounded-[10px] border border-white/[0.06] bg-[#242427] px-3.5 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-white">{isAr ? 'تذكيرات شرب المياه' : 'Water reminders'}</div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr ? 'موزعة على ساعات نشاطك وتظهر على النوتش' : 'Spread across your active hours on the Notch'}
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.waterReminders}
                    onChange={(v) => onUpdateSettings({ waterReminders: v })}
                    ariaLabel="Water reminders"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'الخطة اليومية' : 'Plan'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'الهدف اليومي' : 'Daily goal'}</span>
                    <div dir="ltr" className="flex rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                      {(
                        [
                          [1500, '1.5 L'],
                          [2000, '2 L'],
                          [2500, '2.5 L'],
                          [3000, '3 L'],
                        ] as const
                      ).map(([ml, label]) => (
                        <button
                          key={ml}
                          type="button"
                          onClick={() => onUpdateSettings({ waterDailyGoalMl: ml })}
                          className={`rounded-[5px] px-2.5 py-0.5 font-medium ${
                            settings.waterDailyGoalMl === ml
                              ? 'bg-[#63636A] text-white'
                              : 'text-zinc-300'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'حجم الكوب / الزجاجة' : 'Bottle size'}</span>
                    <StepperControl
                      value={`${settings.waterBottleMl} ml`}
                      label="Bottle size"
                      onPrev={() =>
                        onUpdateSettings({
                          waterBottleMl: Math.max(100, settings.waterBottleMl - 50),
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          waterBottleMl: Math.min(1000, settings.waterBottleMl + 50),
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'نشط من' : 'Active from'}</span>
                    <StepperControl
                      value={`${String(settings.waterActiveFromHour).padStart(2, '0')}:00`}
                      label="Active from"
                      onPrev={() =>
                        onUpdateSettings({
                          waterActiveFromHour: Math.max(0, settings.waterActiveFromHour - 1),
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          waterActiveFromHour: Math.min(22, settings.waterActiveFromHour + 1),
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'نشط حتى' : 'Active until'}</span>
                    <StepperControl
                      value={`${String(settings.waterActiveUntilHour).padStart(2, '0')}:00`}
                      label="Active until"
                      onPrev={() =>
                        onUpdateSettings({
                          waterActiveUntilHour: Math.max(1, settings.waterActiveUntilHour - 1),
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          waterActiveUntilHour: Math.min(23, settings.waterActiveUntilHour + 1),
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'اليوم' : 'Today'}
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-white/[0.06] bg-[#242427] px-3.5 py-2.5">
                  <span className="text-[13px] font-medium text-white">
                    {isAr
                      ? `التقدم اليومي (${formatLiters(waterMl)})`
                      : `Today's progress`}
                  </span>
                  <button
                    type="button"
                    onClick={onResetWater}
                    className="text-[12px] font-medium text-rose-500 hover:text-rose-400"
                  >
                    {isAr ? 'تصفير' : 'Reset'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 12. PRAYER */}
          {activeSection === 'prayer' && (() => {
            const sortedGovs = getSortedPrayerGovernorates(settings.prayerCountry, lang);
            const allCitiesInScope = getSortedPrayerCities(
              settings.prayerCountry,
              selectedPrayerGov,
              lang,
            );
            const normalizedCityQ = prayerCityQuery.trim().toLowerCase();
            const filteredCities = normalizedCityQ
              ? allCitiesInScope.filter(
                  (c) =>
                    c.nameEn.toLowerCase().includes(normalizedCityQ) ||
                    c.nameAr.toLowerCase().includes(normalizedCityQ),
                )
              : allCitiesInScope;

            return (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'مواقيت الصلاة' : 'Prayer times'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'عرض صفحة الصلاة' : 'Show Prayer page'}</span>
                    <ToggleSwitch
                      checked={settings.showPrayerPage}
                      onChange={(v) =>
                        onUpdateSettings({
                          showPrayerPage: v,
                          dockPages: setDockPageVisibility(
                            resolveEffectiveDockPages(settings),
                            'prayer',
                            v,
                          ),
                        })
                      }
                      ariaLabel="Show Prayer page"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'الموقع' : 'Location'}</span>
                    <div dir="ltr" className="flex rounded-[7px] bg-[#2F2F33] p-[2px] text-[11.5px]">
                      <button
                        type="button"
                        data-testid="prayer-location-manual-btn"
                        onClick={() => {
                          setGeoNote(null);
                          onUpdateSettings({
                            prayerLocationMode: 'manual',
                            prayerAutoLat: undefined,
                            prayerAutoLng: undefined,
                          });
                        }}
                        className={`rounded-[5px] px-2.5 py-0.5 font-medium transition-colors ${
                          (settings.prayerLocationMode ?? 'manual') === 'manual'
                            ? 'bg-[#63636A] text-white'
                            : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        {isAr ? 'اختيار يدوي' : 'Choose city'}
                      </button>
                      <button
                        type="button"
                        data-testid="prayer-location-auto-btn"
                        onClick={detectMyLocation}
                        className={`flex items-center gap-1.5 rounded-[5px] px-2.5 py-0.5 font-medium transition-colors ${
                          settings.prayerLocationMode === 'auto'
                            ? 'bg-[#63636A] text-white'
                            : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        <MapPin className="h-3 w-3 text-emerald-400" />
                        <span>{isAr ? 'موقعي' : 'My location'}</span>
                      </button>
                    </div>
                  </div>
                  {settings.prayerLocationMode === 'auto' ? (
                    <div
                      data-testid="prayer-auto-location-row"
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-white">
                          {isAr ? 'المدينة' : 'City'}
                        </div>
                        <div className="truncate text-[11px] text-zinc-400">
                          {geoDetecting
                            ? isAr
                              ? 'جاري تحديد موقعك...'
                              : 'Detecting your location...'
                            : geoNote ||
                              `${settings.prayerCity}, ${settings.prayerCountry}`}
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid="prayer-detect-refresh-btn"
                        onClick={detectMyLocation}
                        disabled={geoDetecting}
                        className="flex shrink-0 items-center gap-1.5 rounded-[6px] border border-white/10 bg-[#2F2F33] px-2.5 py-1 text-[11.5px] font-medium text-zinc-200 hover:bg-[#3F3F46] disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3 w-3 ${geoDetecting ? 'animate-spin' : ''}`} />
                        <span>{isAr ? 'تحديث' : 'Detect now'}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'الدولة' : 'Country'}</span>
                    <select
                      data-testid="prayer-country-select"
                      aria-label={isAr ? 'الدولة' : 'Country'}
                      value={settings.prayerCountry}
                      onChange={(e) => {
                        const nextCountry = findPrayerCountry(e.target.value);
                        setPrayerCityQuery('');
                        setSelectedPrayerGov(
                          getGovernorateForCity(nextCountry.nameEn, nextCountry.defaultCityEn) ??
                            ALL_GOVERNORATES_KEY,
                        );
                        onUpdateSettings({
                          prayerLocationMode: 'manual',
                          prayerAutoLat: undefined,
                          prayerAutoLng: undefined,
                          prayerCountry: nextCountry.nameEn,
                          prayerCity: nextCountry.defaultCityEn,
                          prayerMethod: nextCountry.defaultMethod,
                          prayerMethodCustomized: false,
                        });
                      }}
                      className="min-w-[175px] rounded-[6px] border border-white/10 bg-[#2F2F33] px-2.5 py-1 text-[12px] font-medium text-zinc-100 focus:border-sky-400 focus:outline-none"
                    >
                      {getSortedPrayerCountries(lang).map((country) => (
                        <option key={country.nameEn} value={country.nameEn}>
                          {isAr ? country.nameAr : country.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'المحافظة' : 'Governorate'}
                    </span>
                    <select
                      data-testid="prayer-governorate-select"
                      aria-label={isAr ? 'المحافظة' : 'Governorate'}
                      value={selectedPrayerGov}
                      onChange={(e) => {
                        const nextGov = e.target.value;
                        setSelectedPrayerGov(nextGov);
                        setPrayerCityQuery('');
                        if (nextGov !== ALL_GOVERNORATES_KEY) {
                          const govCities = getSortedPrayerCities(
                            settings.prayerCountry,
                            nextGov,
                            lang,
                          );
                          if (
                            govCities.length > 0 &&
                            !govCities.some((c) => c.nameEn === settings.prayerCity)
                          ) {
                            onUpdateSettings({ prayerCity: govCities[0].nameEn });
                          }
                        }
                      }}
                      className="min-w-[175px] rounded-[6px] border border-white/10 bg-[#2F2F33] px-2.5 py-1 text-[12px] font-medium text-zinc-100 focus:border-sky-400 focus:outline-none"
                    >
                      <option value={ALL_GOVERNORATES_KEY}>
                        {isAr ? 'كل المدن' : 'All Cities'}
                      </option>
                      {sortedGovs.map((gov) => (
                        <option key={gov.nameEn} value={gov.nameEn}>
                          {isAr ? gov.nameAr : gov.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'المدينة' : 'City'}
                    </span>
                    <div className="flex flex-col gap-1.5 w-[175px]">
                      <input
                        type="text"
                        data-testid="prayer-city-search"
                        value={prayerCityQuery}
                        onChange={(e) => {
                          const q = e.target.value;
                          setPrayerCityQuery(q);
                          const qNorm = q.trim().toLowerCase();
                          if (qNorm) {
                            const matches = getSortedPrayerCities(
                              settings.prayerCountry,
                              ALL_GOVERNORATES_KEY,
                              lang,
                            ).filter(
                              (c) =>
                                c.nameEn.toLowerCase().includes(qNorm) ||
                                c.nameAr.toLowerCase().includes(qNorm),
                            );
                            if (matches.length > 0) {
                              setSelectedPrayerGov(ALL_GOVERNORATES_KEY);
                              if (!matches.some((m) => m.nameEn === settings.prayerCity)) {
                                onUpdateSettings({ prayerCity: matches[0].nameEn });
                              }
                            }
                          }
                        }}
                        placeholder={
                          isAr ? 'بحث: العريش...' : 'Search: Arish...'
                        }
                        className="w-full rounded-[6px] border border-white/10 bg-[#2A2A2E] px-2 py-1 text-[11.5px] text-zinc-100 placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                      />
                      <select
                        data-testid="prayer-city-select"
                        aria-label={isAr ? 'المدينة' : 'City'}
                        value={
                          filteredCities.some((c) => c.nameEn === settings.prayerCity)
                            ? settings.prayerCity
                            : (filteredCities[0]?.nameEn ?? settings.prayerCity)
                        }
                        onChange={(e) => {
                          const chosen = e.target.value;
                          onUpdateSettings({ prayerCity: chosen });
                          if (selectedPrayerGov !== ALL_GOVERNORATES_KEY) {
                            const gov = getGovernorateForCity(settings.prayerCountry, chosen);
                            if (gov) setSelectedPrayerGov(gov);
                          }
                        }}
                        className="w-full rounded-[6px] border border-white/10 bg-[#2F2F33] px-2.5 py-1 text-[12px] font-medium text-zinc-100 focus:border-sky-400 focus:outline-none"
                      >
                        {filteredCities.length === 0 ? (
                          <option value={settings.prayerCity}>
                            {isAr ? 'لا توجد مدينة مطابقة' : 'No matching city'}
                          </option>
                        ) : (
                          filteredCities.map((city) => (
                            <option key={city.nameEn} value={city.nameEn}>
                              {isAr ? city.nameAr : city.nameEn}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>
                    </>
                  )}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'الطريقة' : 'Method'}
                    </span>
                    <select
                      data-testid="prayer-method-select"
                      aria-label={isAr ? 'طريقة الحساب' : 'Calculation method'}
                      value={settings.prayerMethod}
                      onChange={(e) =>
                        onUpdateSettings({
                          prayerMethod: e.target.value,
                          prayerMethodCustomized: true,
                        })
                      }
                      className="min-w-[175px] rounded-[6px] border border-white/10 bg-[#2F2F33] px-2.5 py-1 text-[12px] font-medium text-zinc-100 focus:border-sky-400 focus:outline-none"
                    >
                      {PRAYER_METHOD_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.labelAr : opt.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'التنبيهات' : 'Reminders'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'عند وقت الصلاة' : 'At prayer time'}</span>
                    <ToggleSwitch
                      checked={settings.prayerAtTime}
                      onChange={(v) => onUpdateSettings({ prayerAtTime: v })}
                      ariaLabel="At prayer time"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'قبل الأذان بـ ١٠ دقائق' : '10 minutes before'}</span>
                    <ToggleSwitch
                      checked={settings.prayerTenMinBefore}
                      onChange={(v) => onUpdateSettings({ prayerTenMinBefore: v })}
                      ariaLabel="10 minutes before"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">{isAr ? 'صوت الأذان' : 'Adhan audio'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'تشغيل صوت الأذان الحقيقي عند دخول الوقت' : 'Play real Adhan recitation when prayer time arrives'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.prayerSound}
                      onChange={(v) => onUpdateSettings({ prayerSound: v })}
                      ariaLabel="Prayer sound"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">
                      {isAr ? 'صوت المؤذن' : 'Muezzin voice'}
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        data-testid="prayer-adhan-voice-select"
                        aria-label={isAr ? 'صوت المؤذن' : 'Muezzin voice'}
                        value={settings.prayerAdhanVoice || 'mishary'}
                        onChange={(e) => {
                          const nextVoice = e.target.value as AdhanVoiceId;
                          onUpdateSettings({ prayerAdhanVoice: nextVoice });
                          if (adhanPreviewing) {
                            const previewPrayer = getPreviewPrayer();
                            audioEngine.playRealAdhan(nextVoice, {
                              prayerId: previewPrayer.id,
                              announcementText: buildAdhanAnnouncementText(previewPrayer, 'ar'),
                              announcementLang: 'ar',
                              onEnded: () => setAdhanPreviewing(false),
                            });
                          }
                        }}
                        className="rounded-[7px] border border-white/10 bg-[#2F2F33] px-2.5 py-1 text-[11.5px] font-medium text-white focus:border-amber-400/60 focus:outline-none"
                      >
                        {ADHAN_VOICE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id} className="bg-[#1C1C1F] text-white">
                            {isAr ? opt.labelAr : opt.labelEn}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        data-testid="preview-adhan-voice-btn"
                        onClick={handleToggleAdhanPreview}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          adhanPreviewing
                            ? 'border-amber-400/50 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30'
                            : 'border-white/10 bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                        }`}
                      >
                        {adhanPreviewing ? (
                          <>
                            <Square className="h-2.5 w-2.5 fill-current" />
                            <span>{isAr ? 'إيقاف' : 'Stop'}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" />
                            <span>{isAr ? 'سماع' : 'Listen'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'إيقاف الموسيقى وقت الصلاة' : 'Pause media at prayer time'}</span>
                    <ToggleSwitch
                      checked={settings.prayerPauseMedia}
                      onChange={(v) => onUpdateSettings({ prayerPauseMedia: v })}
                      ariaLabel="Pause media at prayer time"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-white">
                        {isAr ? 'إشعارات الجهاز (ويندوز / المتصفح)' : 'Desktop notifications'}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr
                          ? 'إرسال رسالة أذان للنظام حتى لو التطبيق في الخلفية'
                          : 'Deliver OS Adhan alerts even when minimized'}
                      </div>
                    </div>
                    {desktopNotifPerm === 'granted' ? (
                      <span
                        data-testid="desktop-prayer-notifs-status"
                        className="shrink-0 rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300"
                      >
                        {isAr ? 'مفعّلة' : 'Enabled'}
                      </span>
                    ) : desktopNotifPerm === 'denied' ? (
                      <span
                        data-testid="desktop-prayer-notifs-status"
                        className="shrink-0 rounded-md border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-300"
                      >
                        {isAr ? 'محظورة في المتصفح' : 'Blocked'}
                      </span>
                    ) : desktopNotifPerm === 'unsupported' ? (
                      <span
                        data-testid="desktop-prayer-notifs-status"
                        className="shrink-0 text-[11px] text-zinc-500"
                      >
                        {isAr ? 'غير مدعوم' : 'Unavailable'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        data-testid="enable-desktop-prayer-notifs"
                        onClick={() => void requestDesktopNotifPermission()}
                        className="shrink-0 rounded-md border border-sky-400/30 bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/30 transition-colors"
                      >
                        {isAr ? 'تفعيل الإشعارات' : 'Enable'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'ضبط دقيق' : 'Fine-tune'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'الصلاة' : 'Prayer'}</span>
                    <StepperControl
                      value={
                        PRAYER_TARGETS.find((p) => p.id === settings.prayerFineTuneTarget)?.[
                          isAr ? 'labelAr' : 'labelEn'
                        ] ?? 'Fajr'
                      }
                      label="Prayer"
                      onPrev={() => {
                        const idx = PRAYER_TARGETS.findIndex(
                          (p) => p.id === settings.prayerFineTuneTarget,
                        );
                        const next =
                          PRAYER_TARGETS[(idx - 1 + PRAYER_TARGETS.length) % PRAYER_TARGETS.length];
                        onUpdateSettings({ prayerFineTuneTarget: next.id });
                      }}
                      onNext={() => {
                        const idx = PRAYER_TARGETS.findIndex(
                          (p) => p.id === settings.prayerFineTuneTarget,
                        );
                        const next = PRAYER_TARGETS[(idx + 1) % PRAYER_TARGETS.length];
                        onUpdateSettings({ prayerFineTuneTarget: next.id });
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'تعديل الدقائق' : 'Shift'}</span>
                    <StepperControl
                      value={`${currentShift > 0 ? `+${currentShift}` : currentShift} min`}
                      label="Shift minutes"
                      onPrev={() =>
                        onUpdateSettings({
                          prayerShifts: {
                            ...settings.prayerShifts,
                            [settings.prayerFineTuneTarget]: Math.max(-30, currentShift - 1),
                          },
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          prayerShifts: {
                            ...settings.prayerShifts,
                            [settings.prayerFineTuneTarget]: Math.min(30, currentShift + 1),
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
            );
          })()}

          {/* 13. SHELF */}
          {activeSection === 'shelf' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'الرف' : 'Shelf'}
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-white/[0.06] bg-[#242427] px-3.5 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      {isAr ? 'البدء برف فارغ' : 'Start with an empty Shelf'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr ? 'مسح ملفات الجلسة السابقة عند البدء' : 'Files from your last session are cleared when NUSA starts'}
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.shelfStartEmpty}
                    onChange={(v) => onUpdateSettings({ shelfStartEmpty: v })}
                    ariaLabel="Start with empty Shelf"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'سجل الحافظة' : 'Clipboard history'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">{isAr ? 'تفعيل سجل الحافظة' : 'Clipboard history'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'النصوص المنسوخة جاهزة لإعادة اللصق في الرف' : 'Text you copy, ready to paste again in the Shelf'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.clipboardEnabled}
                      onChange={(v) => onUpdateSettings({ clipboardEnabled: v })}
                      ariaLabel="Clipboard history"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">{isAr ? 'الاحتفاظ بعدد' : 'Keep up to'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'حتى ٥٠ عنصر' : 'Up to 50 items'}
                      </div>
                    </div>
                    <StepperControl
                      value={`${settings.clipboardKeepMax} items`}
                      label="Keep clipboard items"
                      onPrev={() =>
                        onUpdateSettings({
                          clipboardKeepMax: Math.max(5, settings.clipboardKeepMax - 5),
                        })
                      }
                      onNext={() =>
                        onUpdateSettings({
                          clipboardKeepMax: Math.min(50, settings.clipboardKeepMax + 5),
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-[13px] font-medium text-white">{isAr ? 'التذكر بعد إعادة التشغيل' : 'Remember after restart'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {isAr ? 'محفوظ فقط على هذا الجهاز' : 'Saved only on this PC'}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.clipboardRememberRestart}
                      onChange={(v) => onUpdateSettings({ clipboardRememberRestart: v })}
                      ariaLabel="Remember after restart"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  Smart OCR
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-white/[0.06] bg-[#242427] px-3.5 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      {isAr ? 'نسخ النص من الشاشة' : 'Copy text from screen'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {isAr
                        ? 'حدد أي مساحة وسينسخ NUSA النص مباشرة'
                        : 'Select any area and NUSA copies its text'}
                    </div>
                  </div>
                  <span className="text-[12px] text-zinc-300">
                    Ctrl + Alt + T
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 14. HUD & POPUPS */}
          {activeSection === 'hud' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'المؤشرات' : 'Indicators'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'الصوت' : 'Volume'}</span>
                    <ToggleSwitch
                      checked={settings.hudVolume}
                      onChange={(v) => onUpdateSettings({ hudVolume: v })}
                      ariaLabel="Volume HUD"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'السطوع' : 'Brightness'}</span>
                    <ToggleSwitch
                      checked={settings.hudBrightness}
                      onChange={(v) => onUpdateSettings({ hudBrightness: v })}
                      ariaLabel="Brightness HUD"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">Caps Lock</span>
                    <ToggleSwitch
                      checked={settings.hudCapsLock}
                      onChange={(v) => onUpdateSettings({ hudCapsLock: v })}
                      ariaLabel="Caps Lock HUD"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'لغة الإدخال' : 'Input language'}</span>
                    <ToggleSwitch
                      checked={settings.hudInputLang}
                      onChange={(v) => onUpdateSettings({ hudInputLang: v })}
                      ariaLabel="Input language HUD"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 px-0.5 text-[11px] font-medium text-zinc-400">
                  {isAr ? 'النوافذ المنبثقة' : 'Popups'}
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06]">
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'البطارية' : 'Battery'}</span>
                    <ToggleSwitch
                      checked={settings.popupBattery}
                      onChange={(v) => onUpdateSettings({ popupBattery: v })}
                      ariaLabel="Battery popup"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">Wi-Fi</span>
                    <ToggleSwitch
                      checked={settings.popupWifi}
                      onChange={(v) => onUpdateSettings({ popupWifi: v })}
                      ariaLabel="Wi-Fi popup"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="text-[13px] font-medium text-white">{isAr ? 'سماعة البلوتوث' : 'Bluetooth headset'}</span>
                    <ToggleSwitch
                      checked={settings.popupBluetooth}
                      onChange={(v) => onUpdateSettings({ popupBluetooth: v })}
                      ariaLabel="Bluetooth headset popup"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 15. ABOUT */}
          {activeSection === 'about' && (
            <div className="flex flex-col items-center pt-5 space-y-6">
              <div className="flex flex-col items-center text-center">
                <div className="h-16 w-16 overflow-hidden rounded-[24%] shadow-[0_6px_22px_rgba(154,148,248,0.32)]">
                  <img
                    src="/assets/aistudio/image_8d711d48.png"
                    alt="NUSA"
                    data-testid="about-app-icon"
                    className="h-full w-full object-cover object-center scale-[1.16]"
                  />
                </div>
                <h3 className="mt-2.5 text-[20px] font-bold tracking-tight text-white">NUSA</h3>
                <div className="text-[11.5px] text-zinc-400">Version 1.3.1</div>
                <div className="mt-0.5 text-[11.5px] text-zinc-400">
                  {isAr ? 'نوتش حيّ لنظام ويندوز' : 'A living notch for Windows'}
                </div>
              </div>

              <div className="w-full space-y-1.5">
                <div className="px-0.5 text-[11px] font-medium text-zinc-400">Info</div>
                <div className="rounded-[10px] border border-white/[0.06] bg-[#242427] divide-y divide-white/[0.06] text-[13px]">
                  <PWAInstallButton lang={lang} variant="settings-row" />
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="font-medium text-white">
                      {isAr ? 'أيقونة التطبيق' : 'App icon'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <a
                        href="/nusa-icon-512.png"
                        download="NUSA-icon.png"
                        data-testid="download-icon-png"
                        className="rounded-md border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition-colors hover:bg-white/[0.12] hover:text-white"
                      >
                        PNG
                      </a>
                      <a
                        href="/nusa-icon.ico"
                        download="NUSA-icon.ico"
                        data-testid="download-icon-ico"
                        className="rounded-md border border-indigo-400/30 bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/30 hover:text-white"
                      >
                        ICO (Windows)
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="open-whats-new-btn"
                    onClick={() => setShowWhatsNew(true)}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                  >
                    <span className="font-medium text-white">What&apos;s new in 1.3.1</span>
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                  </button>
                  {onOpenExport ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenExport();
                      }}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="font-medium text-white">{isAr ? 'تصدير النوتش لسطح المكتب' : 'Website'}</span>
                      <span className="flex items-center gap-1 text-[12px] text-zinc-400">
                        <span>nusa.app</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between px-3.5 py-2.5">
                      <span className="font-medium text-white">Website</span>
                      <span className="flex items-center gap-1 text-[12px] text-zinc-400">
                        <span>nusa.app</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveSection('music')}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                  >
                    <span className="font-medium text-white">Lyrics</span>
                    <span className="flex items-center gap-1 text-[12px] text-zinc-400">
                      <span>LRCLIB</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('widgets')}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                  >
                    <span className="font-medium text-white">Weather</span>
                    <span className="flex items-center gap-1 text-[12px] text-zinc-400">
                      <span>MET Norway</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <span className="font-medium text-white">Made by</span>
                    <span data-testid="about-made-by" className="text-[12px] text-zinc-400">
                      YAMEN ELRAYS STUDIO
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* WHAT'S NEW IN 1.3.1 & 1.3 OVERLAY */}
        {showWhatsNew && (
          <div
            data-testid="whats-new-modal"
            className="absolute inset-0 z-20 flex flex-col bg-[#18181A]"
          >
            <div className="flex items-start justify-between border-b border-white/[0.06] px-6 pt-5 pb-3.5 shrink-0">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                  NUSA 1.3.1
                </div>
                <h3 className="text-[20px] font-bold text-white">What&apos;s new</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowWhatsNew(false)}
                aria-label="Close What's new"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/15 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
              {/* NEW IN 1.3.1 */}
              <div className="space-y-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-indigo-400">
                  NEW IN 1.3.1
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 items-center justify-center rounded-[12px] bg-black p-2">
                    <div
                      className="flex h-full w-full flex-col justify-between rounded-[8px] px-2.5 py-1.5 text-white"
                      style={{
                        background:
                          'linear-gradient(155deg, rgba(56,189,248,0.65), rgba(37,99,235,0.62), rgba(15,23,42,0.95))',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold">
                          {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <CloudSun className="h-3.5 w-3.5 text-amber-200" />
                      </div>
                      <div className="flex items-end justify-between">
                        <div>
                          <div className="text-[7.5px] font-semibold leading-tight">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
                          </div>
                          <div className="text-[6.5px] text-white/75">Partly cloudy</div>
                        </div>
                        <span className="text-[13px] font-light leading-none tabular-nums">
                          {weatherData?.tempC ?? 31}°
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Weather</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      A new widget with the date, the weather and a soft light that takes the colour of the sky. Data from MET Norway.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/[0.06] pt-3.5">
                  <div className="text-[12.5px] font-bold text-white">Improvements</div>
                  {[
                    'Clearer messages when Gemini is slow, offline or blocked',
                    'Server-side Gemini & Google Cloud AI ready without pasting keys',
                    'Smoother calendar in To-do when it closes',
                    'Widgets settings now show all nine widgets',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2 text-[11.5px] text-zinc-300">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* NUSA 1.3 */}
              <div className="space-y-3.5 border-t border-white/[0.08] pt-4">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-indigo-400">
                  NUSA 1.3
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 items-center justify-center rounded-[12px] bg-black px-2">
                    <div className="flex h-7 w-full items-center gap-1 rounded-full bg-gradient-to-r from-[#0F172A] via-[#1D2D5E] to-[#3B2667] px-2 text-[7.5px] text-zinc-300">
                      <span className="h-2 w-1 shrink-0 rounded-full bg-white" />
                      <span className="h-2 w-1 shrink-0 rounded-full bg-white" />
                      <span className="whitespace-nowrap">Ask NUSA...</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Ask NUSA</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      Press Ctrl + Alt + Space and ask anything. Answers flow in, sentence by sentence, right in the notch.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 items-center justify-center rounded-[12px] bg-black p-2.5">
                    <div className="flex h-full w-full flex-col justify-center gap-1.5 rounded-[7px] border border-sky-400/70 bg-slate-100 px-2.5">
                      <span className="h-1 w-12 rounded-full bg-indigo-400/70" />
                      <span className="h-1 w-9 rounded-full bg-indigo-400/70" />
                      <span className="h-1 w-10 rounded-full bg-indigo-400/70" />
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Smart OCR</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      Press Ctrl + Alt + T, select any area, and NUSA copies its text. Works offline.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 items-center justify-center rounded-[12px] bg-black px-2.5">
                    <div className="flex h-7 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#0F172A] via-[#1D4ED8]/45 to-[#6D28D9]/60 text-[10px] font-semibold text-white tabular-nums">
                      12 × 7 = 84
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Quick math</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      Type a sum ending with = in Ask NUSA and the answer appears instantly, offline.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 flex-col items-center justify-center gap-1 rounded-[12px] bg-black px-2.5">
                    <div className="flex h-7 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#0F172A] via-[#1D4ED8]/45 to-[#6D28D9]/60 text-[8.5px] font-semibold text-white tabular-nums">
                      $100 = E£4,950
                    </div>
                    <span className="text-[7px] text-zinc-500">1 USD = 49.50 EGP</span>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Currency</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      Type 100 usd to egp = in Ask NUSA for today&apos;s rate. Rates refresh at most twice a day.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 flex-col items-center justify-center gap-1 rounded-[12px] bg-black px-2.5">
                    <div className="flex h-7 w-full items-center justify-between rounded-full bg-gradient-to-r from-[#0F172A] via-[#1D4ED8]/45 to-[#6D28D9]/60 px-2 text-[8px] font-semibold text-white">
                      <span>Good morning</span>
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-sky-500 text-[6.5px]">
                        文A
                      </span>
                    </div>
                    <span className="text-[7px] text-zinc-500">Arabic → English</span>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Translate</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      Press Tab in Ask NUSA for side-by-side translation that detects the language. Swipe to switch languages.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-[12px] bg-black px-2">
                    <div className="flex items-center -space-x-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black bg-[#166534] text-[7px] font-bold text-white">
                        EG
                      </span>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black bg-[#15803D] text-[7px] font-bold text-white">
                        SA
                      </span>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black bg-[#DC2626] text-[7px] font-bold text-white">
                        TR
                      </span>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black bg-[#1D4ED8] text-[7px] font-bold text-white">
                        GB
                      </span>
                    </div>
                    <span className="text-[7.5px] font-semibold text-white">Maghrib 17:48</span>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Prayer times, worldwide</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      Use your location and the right method for your country, calculated on your PC.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 items-center justify-center rounded-[12px] bg-black px-2.5">
                    <div className="flex w-full items-center gap-1.5 rounded-[10px] border border-white/10 bg-[#121318] px-2 py-1.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[#22C55E] text-white">
                        <MessageSquare className="h-3 w-3" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[8px] font-semibold text-white">Sherly</div>
                        <div className="truncate text-[6.5px] text-zinc-400">See you at 3 PM!</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Cleaner notifications</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      Who sent it and what they said, in a calmer pill. Click to open the app.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 flex-col justify-between rounded-[12px] bg-black p-2">
                    <div className="flex items-center justify-between text-[7px] font-bold text-white">
                      <span>November 2026</span>
                      <span className="text-zinc-500">&gt; &lt;</span>
                    </div>
                    <div className="grid grid-cols-7 gap-0.5 text-center text-[6.5px] text-zinc-400 tabular-nums">
                      <span>1</span>
                      <span>2</span>
                      <span>3</span>
                      <span>4</span>
                      <span className="rounded-full bg-[#22C55E] font-bold text-black">5</span>
                      <span>6</span>
                      <span>7</span>
                    </div>
                    <div className="flex items-center justify-between px-0.5">
                      <span className="h-1 w-1 rounded-full bg-zinc-700" />
                      <span className="h-1 w-3 rounded-full bg-[#2563EB]" />
                      <span className="h-1 w-1 rounded-full bg-zinc-700" />
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Google Calendar</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      See your events in To-do and get reminders before they start.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="flex h-[74px] w-[110px] shrink-0 flex-col justify-center gap-1 rounded-[12px] bg-black px-2.5 py-2">
                    {[
                      { name: 'Music', color: '#F43F5E', on: true },
                      { name: 'Prayer', color: '#22C55E', on: true },
                      { name: 'Water', color: '#38BDF8', on: false },
                    ].map((row) => (
                      <div
                        key={row.name}
                        className="flex items-center justify-between rounded-[5px] bg-[#16171B] px-1.5 py-0.5 text-[7px] text-white"
                      >
                        <span className="flex items-center gap-1">
                          <Menu className="h-2 w-2 text-zinc-500" />
                          <span
                            className="h-2 w-2 rounded-[2px]"
                            style={{ backgroundColor: row.color }}
                          />
                          <span>{row.name}</span>
                        </span>
                        <span
                          className={`h-2 w-3.5 rounded-full ${
                            row.on ? 'bg-[#22C55E]' : 'bg-zinc-600'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-white">Arrange your pages</div>
                    <p className="text-[11.5px] leading-snug text-zinc-400">
                      In Settings, drag the notch&apos;s pages into your order and switch off the ones you don&apos;t use.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/[0.06] pt-3.5">
                  <div className="text-[12.5px] font-bold text-white">Improvements</div>
                  {[
                    'Fewer crashes when music apps change songs',
                    'No more freezing when Windows restarts or shuts down',
                    'NUSA reopens by itself after Windows updates',
                    'More accurate Caps Lock indicator',
                    'Notifications no longer pile up',
                    'Lighter on memory and battery when idle',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2 text-[11.5px] text-zinc-300">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
