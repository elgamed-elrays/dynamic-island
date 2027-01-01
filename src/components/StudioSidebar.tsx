import React from 'react';
import {
  AppWindow,
  Battery,
  BatteryCharging,
  Bell,
  BellOff,
  Bluetooth,
  Cable,
  Camera,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  Droplets,
  EyeOff,
  FolderOpen,
  HardDrive,
  Headphones,
  Heart,
  Home,
  Languages,
  LayoutGrid,
  Mic,
  Monitor,
  Moon,
  Music2,
  Phone,
  Plane,
  RotateCcw,
  ScanText,
  Search,
  Settings,
  Smile,
  Sparkles,
  Sun,
  Type,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  IslandConfig,
  IslandMaterial,
  IslandMode,
  IslandPlacement,
  Language,
  PetMood,
} from '../types/island';
import { Translations } from '../i18n/translations';

export type StudioTab = 'triggers' | 'appearance' | 'export';

interface StudioSidebarProps {
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  lang: Language;
  onToggleLanguage: () => void;
  t: Translations;
  currentMode: IslandMode;
  petMood: PetMood;
  config: IslandConfig;
  volume: number;
  brightness: number;
  micMuted: boolean;
  isCharging: boolean;
  batteryLevel: number;
  wifiConnected: boolean;
  wifiSsid: string;
  wifiSignalPct: number;
  ethernetConnected: boolean;
  usbConnected: boolean;
  bluetoothConnected: boolean;
  hdmiConnected: boolean;
  airplaneMode: boolean;
  dndMode: boolean;
  capsLockOn: boolean;
  inputLang: 'en' | 'ar';
  onSelectMode: (mode: IslandMode, expand?: boolean) => void;
  onSetPetMood: (mood: PetMood) => void;
  onTriggerVolume: (vol: number) => void;
  onTriggerBrightness: (val: number) => void;
  onTriggerBluetooth: () => void;
  onToggleMicOsd: () => void;
  onToggleChargingOsd: () => void;
  onChangeBatteryLevel: (level: number) => void;
  onToggleWifiOsd: () => void;
  onChangeWifiSsid: (ssid: string) => void;
  onChangeWifiSignal: (pct: number) => void;
  onToggleEthernetOsd: () => void;
  onToggleUsbOsd: () => void;
  onToggleDisplayOsd: () => void;
  onToggleAirplaneOsd: () => void;
  onToggleDndOsd: () => void;
  onToggleCapsLockOsd: () => void;
  onToggleInputLangOsd: () => void;
  onTriggerScreenshotOsd: () => void;
  onTriggerCopyToast: () => void;
  onUpdateConfig: (patch: Partial<IslandConfig>) => void;
  onResetConfig: () => void;
  onOpenExportModal: () => void;
  hasOpenApp: boolean;
  onToggleAppWindow: () => void;
  onOpenSettings: () => void;
  onStartOcr: () => void;
  onTriggerAdhanAlert?: () => void;
}

const ACCENT_PRESETS = ['#38BDF8', '#10B981', '#F59E0B', '#A78BFA', '#F43F5E'];

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  activeTab,
  onTabChange,
  lang,
  onToggleLanguage,
  t,
  currentMode,
  petMood,
  config,
  volume,
  brightness,
  micMuted,
  isCharging,
  batteryLevel,
  wifiConnected,
  wifiSsid,
  wifiSignalPct,
  ethernetConnected,
  usbConnected,
  bluetoothConnected,
  hdmiConnected,
  airplaneMode,
  dndMode,
  capsLockOn,
  inputLang,
  onSelectMode,
  onSetPetMood,
  onTriggerVolume,
  onTriggerBrightness,
  onTriggerBluetooth,
  onToggleMicOsd,
  onToggleChargingOsd,
  onChangeBatteryLevel,
  onToggleWifiOsd,
  onChangeWifiSsid,
  onChangeWifiSignal,
  onToggleEthernetOsd,
  onToggleUsbOsd,
  onToggleDisplayOsd,
  onToggleAirplaneOsd,
  onToggleDndOsd,
  onToggleCapsLockOsd,
  onToggleInputLangOsd,
  onTriggerScreenshotOsd,
  onTriggerCopyToast,
  onUpdateConfig,
  onResetConfig,
  onOpenExportModal,
  hasOpenApp,
  onToggleAppWindow,
  onOpenSettings,
  onStartOcr,
  onTriggerAdhanAlert,
}) => {
  const modeButtons: Array<{
    mode: IslandMode;
    label: string;
    icon: React.ReactNode;
    expand: boolean;
  }> = [
    { mode: 'resting', label: t.modeResting, icon: <Home className="h-3.5 w-3.5" />, expand: false },
    { mode: 'closed', label: t.modeClosed, icon: <EyeOff className="h-3.5 w-3.5" />, expand: false },
    { mode: 'ask', label: t.modeAsk, icon: <Sparkles className="h-3.5 w-3.5" />, expand: true },
    { mode: 'music', label: t.modeMusic, icon: <Music2 className="h-3.5 w-3.5" />, expand: true },
    { mode: 'lyrics', label: t.modeLyrics, icon: <Type className="h-3.5 w-3.5" />, expand: true },
    { mode: 'timer', label: t.modeTimer, icon: <Clock className="h-3.5 w-3.5" />, expand: true },
    { mode: 'notification', label: t.modeNotification, icon: <Bell className="h-3.5 w-3.5" />, expand: false },
    { mode: 'prayer', label: t.modePrayer, icon: <Moon className="h-3.5 w-3.5" />, expand: true },
    { mode: 'water', label: t.modeWater, icon: <Droplets className="h-3.5 w-3.5" />, expand: true },
    { mode: 'shelf', label: t.modeShelf, icon: <FolderOpen className="h-3.5 w-3.5" />, expand: true },
    { mode: 'clipboard', label: t.modeClipboard, icon: <ClipboardList className="h-3.5 w-3.5" />, expand: true },
    { mode: 'todo', label: t.modeTodo, icon: <CheckSquare className="h-3.5 w-3.5" />, expand: true },
    { mode: 'widgets', label: t.modeWidgets, icon: <LayoutGrid className="h-3.5 w-3.5" />, expand: true },
    { mode: 'headphones', label: t.modeHeadphones, icon: <Headphones className="h-3.5 w-3.5" />, expand: true },
    { mode: 'charging', label: t.modeCharging, icon: <BatteryCharging className="h-3.5 w-3.5" />, expand: true },
    { mode: 'call', label: t.modeCall, icon: <Phone className="h-3.5 w-3.5" />, expand: true },
    { mode: 'search', label: t.modeSearch, icon: <Search className="h-3.5 w-3.5" />, expand: true },
  ];

  const materials: Array<{ id: IslandMaterial; label: string }> = [
    { id: 'obsidian', label: t.materialObsidian },
    { id: 'acrylic', label: t.materialAcrylic },
  ];

  const placements: Array<{ id: IslandPlacement; label: string }> = [
    { id: 'floating', label: t.placementFloating },
    { id: 'notch', label: t.placementNotch },
  ];

  return (
    <aside
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="flex w-full lg:w-[376px] shrink-0 flex-col rounded-2xl border border-slate-800 bg-[#0D131F] text-slate-100"
    >
      {/* Sidebar Header + Settings & Language Switch */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-white whitespace-nowrap truncate">
          {t.studioTitle}
        </h2>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settingsBtn}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
          >
            <Settings className="h-3.5 w-3.5 text-sky-400" />
            <span>{t.settingsBtn}</span>
          </button>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
          >
            {t.langToggleLabel}
          </button>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="border-b border-slate-800 px-5 py-2.5">
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
          {(
            [
              ['triggers', t.tabTriggers],
              ['appearance', t.tabAppearance],
              ['export', t.tabExport],
            ] as Array<[StudioTab, string]>
          ).map(([tabId, label]) => (
            <button
              key={tabId}
              type="button"
              onClick={() => onTabChange(tabId)}
              className={`rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === tabId
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {activeTab === 'triggers' && (
          <>
            {/* Open App Window (Black Top Strip Mode) */}
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={onToggleAppWindow}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  hasOpenApp
                    ? 'border-sky-400 bg-sky-500/18 text-white'
                    : 'border-slate-700 bg-slate-900/90 text-slate-100 hover:border-sky-500/60 hover:bg-slate-800'
                }`}
              >
                <AppWindow className="h-4 w-4 text-sky-400 shrink-0" />
                <span>{hasOpenApp ? t.closeAppWindowBtn : t.openAppWindowBtn}</span>
              </button>
              <p className="text-[11px] leading-snug text-slate-400">
                {t.appModeHint}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  data-testid="sidebar-ask-btn"
                  onClick={() => onSelectMode('ask', true)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    currentMode === 'ask'
                      ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 text-white'
                      : 'border-slate-700 bg-slate-900/90 text-slate-100 hover:border-cyan-400/60 hover:bg-slate-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                  <span className="truncate">{t.modeAsk}</span>
                </button>
                <button
                  type="button"
                  data-testid="sidebar-ocr-btn"
                  title="Ctrl + Alt + T"
                  onClick={onStartOcr}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-2.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-violet-400/60 hover:bg-slate-800 whitespace-nowrap"
                >
                  <ScanText className="h-3.5 w-3.5 text-violet-300 shrink-0" />
                  <span>{t.smartOcrBtn}</span>
                </button>
              </div>
            </div>

            {/* Universal System & Network Events (Wi-Fi, Ethernet, USB, Hardware) */}
            <div className="space-y-2.5 border-t border-slate-800 pt-4">
              <h3 className="text-xs font-semibold text-slate-200">
                {lang === 'ar' ? 'إشعارات النظام والشبكة والأجهزة' : 'Network & Live System Events'}
              </h3>

              {/* Wi-Fi SSID & Signal Controls */}
              <div className="space-y-2 rounded-xl border border-slate-800/90 bg-slate-900/50 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="sidebar-wifi-toggle"
                    onClick={onToggleWifiOsd}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      wifiConnected
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        : 'border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                    }`}
                  >
                    {wifiConnected ? (
                      <Wifi className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <WifiOff className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="truncate">
                      {wifiConnected
                        ? lang === 'ar'
                          ? 'فصل الواي فاي'
                          : 'Disconnect Wi-Fi'
                        : lang === 'ar'
                          ? 'توصيل الواي فاي'
                          : 'Connect Wi-Fi'}
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="sidebar-ethernet-toggle"
                    onClick={onToggleEthernetOsd}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      ethernetConnected
                        ? 'border-sky-500/50 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Cable className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {ethernetConnected
                        ? lang === 'ar'
                          ? 'فصل الإيثرنت'
                          : 'Unplug Ethernet'
                        : lang === 'ar'
                          ? 'كابل الإيثرنت'
                          : 'Plug Ethernet'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => onChangeWifiSsid(e.target.value)}
                    aria-label="Wi-Fi network name"
                    placeholder="Wi-Fi Name (SSID)"
                    className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                  />
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-emerald-300">
                    {wifiSignalPct}%
                  </span>
                </div>

                <input
                  type="range"
                  min={10}
                  max={100}
                  value={wifiSignalPct}
                  aria-label="Wi-Fi signal strength"
                  onChange={(e) => onChangeWifiSignal(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-emerald-400"
                />
              </div>

              {/* Hardware & OS Event Grid */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="sidebar-usb-toggle"
                  onClick={onToggleUsbOsd}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    usbConnected
                      ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <HardDrive className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="truncate">
                    {usbConnected
                      ? lang === 'ar'
                        ? 'إخراج USB'
                        : 'Eject USB'
                      : lang === 'ar'
                        ? 'توصيل فلاشة USB'
                        : 'Plug USB Drive'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="sidebar-hdmi-toggle"
                  onClick={onToggleDisplayOsd}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    hdmiConnected
                      ? 'border-sky-500/50 bg-sky-500/12 text-sky-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span className="truncate">
                    {hdmiConnected
                      ? lang === 'ar'
                        ? 'فصل شاشة HDMI'
                        : 'Unplug HDMI'
                      : lang === 'ar'
                        ? 'توصيل شاشة HDMI'
                        : 'Plug HDMI'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="sidebar-capslock-toggle"
                  onClick={onToggleCapsLockOsd}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    capsLockOn
                      ? 'border-amber-500/50 bg-amber-500/12 text-amber-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Type className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span className="truncate">
                    {lang === 'ar' ? 'Caps Lock' : 'Caps Lock'} ({capsLockOn ? 'ON' : 'OFF'})
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="sidebar-lang-toggle"
                  onClick={onToggleInputLangOsd}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-700"
                >
                  <Languages className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span className="truncate">
                    {lang === 'ar' ? 'لغة الكتابة' : 'Input Lang'} ({inputLang === 'ar' ? 'عربي' : 'ENG'})
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="sidebar-screenshot-btn"
                  onClick={onTriggerScreenshotOsd}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-700"
                >
                  <Camera className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="truncate">{lang === 'ar' ? 'لقطة شاشة' : 'Screenshot'}</span>
                </button>

                <button
                  type="button"
                  data-testid="sidebar-copy-btn"
                  onClick={onTriggerCopyToast}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-700"
                >
                  <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <span className="truncate">{lang === 'ar' ? 'نسخ للحافظة' : 'Copy Text'}</span>
                </button>

                <button
                  type="button"
                  data-testid="sidebar-airplane-toggle"
                  onClick={onToggleAirplaneOsd}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    airplaneMode
                      ? 'border-amber-500/50 bg-amber-500/12 text-amber-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Plane className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span className="truncate">{lang === 'ar' ? 'وضع الطيران' : 'Airplane'}</span>
                </button>

                <button
                  type="button"
                  data-testid="sidebar-dnd-toggle"
                  onClick={onToggleDndOsd}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    dndMode
                      ? 'border-violet-500/50 bg-violet-500/12 text-violet-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <BellOff className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <span className="truncate">{lang === 'ar' ? 'عدم الإزعاج' : 'Do Not Disturb'}</span>
                </button>

                {onTriggerAdhanAlert && (
                  <button
                    type="button"
                    data-testid="sidebar-adhan-alert-btn"
                    onClick={onTriggerAdhanAlert}
                    className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition-colors hover:border-amber-400/60 hover:bg-amber-500/18"
                  >
                    <Moon className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="truncate">
                      {lang === 'ar' ? 'تجربة الأذان على النوتش' : 'Test Adhan Mode (Notch)'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Pet Eyes Controller */}
            <div className="space-y-2.5 border-t border-slate-800 pt-4">
              <h3 className="text-xs font-semibold text-slate-200">
                {t.petSectionTitle}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetPetMood('sleep');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    petMood === 'sleep'
                      ? 'border-sky-500/70 bg-sky-500/12 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5 text-sky-300" />
                  <span>{t.petSleepBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetPetMood('hearts')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    petMood === 'hearts'
                      ? 'border-rose-500/70 bg-rose-500/15 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5 text-rose-400" />
                  <span>{t.petHeartsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetPetMood('awake')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    petMood === 'awake'
                      ? 'border-sky-500/70 bg-sky-500/12 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Smile className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{t.petAwakeBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetPetMood('wink')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    petMood === 'wink'
                      ? 'border-amber-500/70 bg-amber-500/12 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.petWinkBtn}</span>
                </button>
              </div>
            </div>

            {/* All 14+ Modes Grid */}
            <div className="space-y-2.5 border-t border-slate-800 pt-4">
              <p className="text-xs text-slate-400">{t.triggersIntro}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {modeButtons.map((btn) => {
                  const active = currentMode === btn.mode;
                  return (
                    <button
                      key={btn.mode}
                      type="button"
                      onClick={() => onSelectMode(btn.mode, btn.expand)}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-sky-500/60 bg-sky-500/12 text-white'
                          : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <span style={active ? { color: config.accentColor } : undefined}>
                        {btn.icon}
                      </span>
                      <span className="truncate">{btn.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hardware OSD Controls */}
            <div className="border-t border-slate-800 pt-4 space-y-3.5">
              <h3 className="text-xs font-semibold text-slate-200">{t.osdHeading}</h3>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                    <span>{t.osdVolume}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTriggerVolume(Math.max(0, volume - 5))}
                      aria-label="Volume down"
                      className="flex h-5 w-5 items-center justify-center rounded border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 hover:bg-slate-800"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-mono tabular-nums text-slate-400">
                      {volume}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onTriggerVolume(Math.min(100, volume + 5))}
                      aria-label="Volume up"
                      className="flex h-5 w-5 items-center justify-center rounded border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 hover:bg-slate-800"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  aria-label={t.osdVolume}
                  onChange={(e) => onTriggerVolume(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-sky-400"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span>{t.osdBrightness}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTriggerBrightness(Math.max(25, brightness - 5))}
                      aria-label="Brightness down"
                      className="flex h-5 w-5 items-center justify-center rounded border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 hover:bg-slate-800"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-mono tabular-nums text-slate-400">
                      {brightness}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onTriggerBrightness(Math.min(100, brightness + 5))}
                      aria-label="Brightness up"
                      className="flex h-5 w-5 items-center justify-center rounded border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 hover:bg-slate-800"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={25}
                  max={100}
                  value={brightness}
                  aria-label={t.osdBrightness}
                  onChange={(e) => onTriggerBrightness(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  data-testid="sidebar-bt-toggle"
                  onClick={onTriggerBluetooth}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    bluetoothConnected
                      ? 'border-sky-500/40 bg-sky-500/12 text-sky-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Bluetooth className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                  <span className="truncate">{t.osdBluetooth}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMicOsd}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-700 hover:bg-slate-900 whitespace-nowrap"
                >
                  <Mic className={`h-3.5 w-3.5 shrink-0 ${micMuted ? 'text-rose-400' : 'text-emerald-400'}`} />
                  <span className="truncate">{t.osdMic}</span>
                </button>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800/90 bg-slate-900/50 p-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    {isCharging ? (
                      <BatteryCharging className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Battery
                        className={`h-3.5 w-3.5 shrink-0 ${batteryLevel <= 20 ? 'text-rose-400' : 'text-slate-300'}`}
                      />
                    )}
                    <span>{lang === 'ar' ? 'الشاحن والبطارية' : 'Charger & Battery'}</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-300">{batteryLevel}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={batteryLevel}
                  aria-label="Battery level"
                  onChange={(e) => onChangeBatteryLevel(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-emerald-400"
                />
                <button
                  type="button"
                  data-testid="sidebar-charger-toggle"
                  onClick={onToggleChargingOsd}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isCharging
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                      : 'border-rose-500/40 bg-rose-500/12 text-rose-200 hover:bg-rose-500/20'
                  }`}
                >
                  {isCharging ? (
                    <Battery className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <BatteryCharging className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>
                    {isCharging
                      ? lang === 'ar'
                        ? 'فصل الشاحن (معاينة التنبيه)'
                        : 'Unplug Charger (Test Popup)'
                      : lang === 'ar'
                        ? 'توصيل الشاحن (معاينة التنبيه)'
                        : 'Plug in Charger (Test Popup)'}
                  </span>
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'appearance' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">
                {t.appearanceMaterial}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {materials.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => onUpdateConfig({ material: mat.id })}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      config.material === mat.id
                        ? 'border-sky-500/70 bg-sky-500/12 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {mat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">
                {t.appearancePlacement}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {placements.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => onUpdateConfig({ placement: pl.id })}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      config.placement === pl.id
                        ? 'border-sky-500/70 bg-sky-500/12 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {pl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{t.idleWidthLabel}</span>
                <span className="font-mono tabular-nums text-slate-400">
                  {config.idleWidth}px
                </span>
              </div>
              <input
                type="range"
                min={120}
                max={320}
                value={config.idleWidth}
                aria-label={t.idleWidthLabel}
                onChange={(e) => onUpdateConfig({ idleWidth: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer accent-sky-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{t.cornerRadiusLabel}</span>
                <span className="font-mono tabular-nums text-slate-400">
                  {config.cornerRadius}px
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={30}
                value={config.cornerRadius}
                aria-label={t.cornerRadiusLabel}
                onChange={(e) => onUpdateConfig({ cornerRadius: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer accent-sky-400"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">
                {t.accentColorLabel}
              </div>
              <div className="flex items-center gap-2.5">
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateConfig({ accentColor: hex })}
                    aria-label={`Select accent color ${hex}`}
                    className={`h-7 w-7 rounded-full transition-transform ${
                      config.accentColor === hex
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0D131F]'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-4">
              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-300">
                <span>{t.toggleWeather}</span>
                <input
                  type="checkbox"
                  checked={config.showWeather}
                  onChange={(e) => onUpdateConfig({ showWeather: e.target.checked })}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-300">
                <span>{t.toggleVisualizer}</span>
                <input
                  type="checkbox"
                  checked={config.showVisualizer}
                  onChange={(e) => onUpdateConfig({ showVisualizer: e.target.checked })}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={onResetConfig}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 py-2 text-xs font-medium text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.resetDefaults}</span>
            </button>
          </div>
        )}

        {activeTab === 'export' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white">{t.exportSummaryTitle}</h3>
              <p className="text-xs leading-relaxed text-slate-400">
                {t.exportSummaryDesc}
              </p>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.appearanceMaterial}</span>
                <span className="font-mono">{config.material}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.appearancePlacement}</span>
                <span className="font-mono">{config.placement}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.idleWidthLabel}</span>
                <span className="font-mono tabular-nums">{config.idleWidth}px</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.cornerRadiusLabel}</span>
                <span className="font-mono tabular-nums">{config.cornerRadius}px</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenExportModal}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              <span>{t.openExportModal}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
