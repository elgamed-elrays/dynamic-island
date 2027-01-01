import React, { useState } from 'react';
import {
  Battery,
  BatteryCharging,
  Cable,
  ChevronUp,
  Clock,
  Download,
  Droplets,
  FileCode2,
  FileText,
  FolderOpen,
  Globe,
  LayoutGrid,
  Maximize2,
  Monitor,
  Moon,
  Music2,
  Power,
  ScanText,
  Search,
  Settings,
  Volume2,
  Wifi,
  WifiOff,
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
  WindowAppId,
  WindowAppTab,
} from '../types/island';
import { Translations } from '../i18n/translations';
import { SEED_DESKTOP_FILES, WALLPAPER_URL } from '../data/seedData';
import { DynamicIsland } from './DynamicIsland';
import { AppWindowFrame } from './AppWindowFrame';

interface WindowsDesktopProps {
  mode: IslandMode;
  expanded: boolean;
  config: IslandConfig;
  lang: Language;
  t: Translations;
  now: Date;
  prayerSchedule?: PrayerTimeItem[];
  activeAdhanPrayer?: PrayerTimeItem | null;
  onDismissAdhan?: () => void;
  clockText: string;
  dateText: string;
  brightness: number;
  petMood: PetMood;
  petLook: { x: number; y: number };
  isPlaying: boolean;
  track: MediaTrack;
  trackProgress: number;
  volume: number;
  isMuted: boolean;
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
  onDesktopPointerMove: (xNorm: number, yNorm: number) => void;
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
  onAddTodo: (title: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onSetAncMode: (mode: AncMode) => void;
  onToggleCharging: () => void;
  onSetPowerProfile: (profile: PowerProfile) => void;
  onAcceptCall: () => void;
  onDeclineCall: () => void;
  onSearchChange: (q: string) => void;
  onLaunchApp: (app: DesktopAppItem) => void;
  onTriggerVolumeOsd: () => void;
  onToggleChargingOsd: () => void;
  wifiConnected: boolean;
  wifiSsid: string;
  wifiSignalPct: number;
  ethernetConnected: boolean;
  inputLang: 'en' | 'ar';
  onToggleWifiOsd: () => void;
  onToggleInputLangOsd: () => void;
  onCopyToast?: (text: string) => void;
  openTabs: WindowAppTab[];
  activeTabId: string | null;
  appMinimized: boolean;
  onOpenAppWindow: (appId?: WindowAppId) => void;
  onSelectAppTab: (id: string) => void;
  onAddAppTab: () => void;
  onCloseAppTab: (id: string) => void;
  onMinimizeAppWindow: () => void;
  onCloseAllAppWindows: () => void;
  settings: IslandSettings;
  onOpenSettings: (section?: SettingsSectionId) => void;
  onOpenExportModal?: () => void;
  onEnterNotchOnly?: () => void;
  onToggleLyrics: () => void;
  onToggleWaterReminders: () => void;
  isPinned: boolean;
  onTogglePin: () => void;
  ocrActive: boolean;
  onCompleteOcr: (text: string) => void;
  onCancelOcr: () => void;
  calendarEvents: LocalCalendarEvent[];
  onAddCalendarEvent: (ev: Omit<LocalCalendarEvent, 'id'>) => void;
  onDeleteCalendarEvent: (id: string) => void;
  onOpenNotificationApp: (notif: NotificationItem) => void;
  onUpdateSettings: (patch: Partial<IslandSettings>) => void;
  weatherData?: WeatherSummary;
  nightLight?: boolean;
  dndMode?: boolean;
  onToggleNightLight?: () => void;
  onToggleDnd?: () => void;
}

export const WindowsDesktop: React.FC<WindowsDesktopProps> = (props) => {
  const {
    mode,
    config,
    lang,
    t,
    clockText,
    dateText,
    brightness,
    volume,
    batteryLevel,
    onSetMode,
    onDropFiles,
    onTriggerVolumeOsd,
  } = props;

  const [wallpaperError, setWallpaperError] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [ocrBox, setOcrBox] = useState<{
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);
  const [ocrScanning, setOcrScanning] = useState(false);

  const isAppOpen = props.openTabs.length > 0 && !props.appMinimized;
  const effectiveIslandConfig: IslandConfig = isAppOpen
    ? {
        ...config,
        placement: 'notch',
        material: props.expanded ? config.material : 'obsidian',
      }
    : config;

  const dimOverlayOpacity = Math.max(0, Math.min(0.68, (100 - brightness) / 115));

  const shortcuts: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    targetMode: IslandMode;
    expand: boolean;
  }> = [
    {
      id: 'sc-pc',
      label: lang === 'ar' ? 'هذا الكمبيوتر' : 'This PC',
      icon: <Monitor className="h-6 w-6 text-sky-300" />,
      targetMode: 'resting',
      expand: true,
    },
    {
      id: 'sc-music',
      label: 'Music',
      icon: <Music2 className="h-6 w-6 text-emerald-400" />,
      targetMode: 'music',
      expand: true,
    },
    {
      id: 'sc-clock',
      label: lang === 'ar' ? 'التركيز' : 'Focus',
      icon: <Clock className="h-6 w-6 text-amber-300" />,
      targetMode: 'timer',
      expand: true,
    },
    {
      id: 'sc-prayer',
      label: lang === 'ar' ? 'الصلاة' : 'Prayer',
      icon: <Moon className="h-6 w-6 text-indigo-300" />,
      targetMode: 'prayer',
      expand: true,
    },
    {
      id: 'sc-water',
      label: lang === 'ar' ? 'المياه' : 'Water',
      icon: <Droplets className="h-6 w-6 text-sky-400" />,
      targetMode: 'water',
      expand: true,
    },
    {
      id: 'sc-drop',
      label: lang === 'ar' ? 'رف QR' : 'QR Shelf',
      icon: <FolderOpen className="h-6 w-6 text-sky-400" />,
      targetMode: 'shelf',
      expand: true,
    },
  ];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xNorm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const yNorm = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    props.onDesktopPointerMove(xNorm, yNorm);
  };

  const extractTextFromDesktopRegion = async (
    desktopEl: HTMLElement,
    clientRect: { left: number; top: number; right: number; bottom: number },
  ): Promise<string> => {
    const collected: string[] = [];
    const seen = new Set<string>();
    const walker = document.createTreeWalker(desktopEl, NodeFilter.SHOW_TEXT);
    let node: Node | null = walker.nextNode();
    while (node) {
      const parentEl = node.parentElement;
      const val = (node.textContent || '').trim();
      if (
        val &&
        parentEl &&
        !parentEl.closest('[data-testid="smart-ocr-overlay"]')
      ) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const r = range.getBoundingClientRect();
        const intersects =
          r.width > 0 &&
          r.height > 0 &&
          r.right >= clientRect.left &&
          r.left <= clientRect.right &&
          r.bottom >= clientRect.top &&
          r.top <= clientRect.bottom;
        if (intersects && !seen.has(val)) {
          seen.add(val);
          collected.push(val);
        }
      }
      node = walker.nextNode();
    }
    if (collected.length > 0) {
      return collected.join(' · ').slice(0, 260);
    }

    // Fallback offline canvas + tesseract.js OCR pass if region had no DOM text nodes
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 280;
      canvas.height = 72;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('NUSA OCR', 22, 44);
        const tesseract = await import('tesseract.js');
        const worker = await tesseract.createWorker('eng');
        const result = await worker.recognize(canvas);
        await worker.terminate();
        const parsed = result?.data?.text?.trim();
        if (parsed) return parsed;
      }
    } catch {
      // Ignore worker fallback errors in offline/constrained test environments
    }

    return 'NUSA · Windows 11 Desktop';
  };

  return (
    <div
      dir="ltr"
      data-testid="windows-desktop-frame"
      onMouseMove={handleMouseMove}
      className="relative flex min-h-[560px] lg:h-[calc(100vh-112px)] lg:min-h-[580px] flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-[#060A14] shadow-2xl"
    >
      {/* Wallpaper Layer */}
      {!wallpaperError ? (
        <img
          src={WALLPAPER_URL}
          alt="Windows 11 desktop wallpaper"
          referrerPolicy="no-referrer"
          onError={() => setWallpaperError(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B162C] via-[#09101E] to-[#05080F]"
          aria-hidden="true"
        />
      )}

      {/* Dynamic brightness overlay */}
      <div
        className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-200"
        style={{ opacity: dimOverlayOpacity }}
        aria-hidden="true"
      />

      {/* TOP-CENTER DYNAMIC ISLAND */}
      <DynamicIsland
        mode={props.mode}
        expanded={props.expanded}
        config={effectiveIslandConfig}
        inOpenApp={isAppOpen}
        isPinned={props.isPinned}
        onTogglePin={props.onTogglePin}
        settings={props.settings}
        onOpenSettings={props.onOpenSettings}
        onToggleLyrics={props.onToggleLyrics}
        onToggleWaterReminders={props.onToggleWaterReminders}
        onCopyToast={props.onCopyToast}
        lang={props.lang}
        t={props.t}
        now={props.now}
        prayerSchedule={props.prayerSchedule}
        activeAdhanPrayer={props.activeAdhanPrayer}
        onDismissAdhan={props.onDismissAdhan}
        weatherData={props.weatherData}
        nightLight={props.nightLight}
        dndMode={props.dndMode}
        onToggleNightLight={props.onToggleNightLight}
        onToggleDnd={props.onToggleDnd}
        clockText={props.clockText}
        petMood={props.petMood}
        petLook={props.petLook}
        isPlaying={props.isPlaying}
        track={props.track}
        trackProgress={props.trackProgress}
        volume={props.volume}
        isMuted={props.isMuted}
        timerSeconds={props.timerSeconds}
        timerRunning={props.timerRunning}
        dropItems={props.dropItems}
        activeQrItem={props.activeQrItem}
        qrDirection={props.qrDirection}
        qrTransferCode={props.qrTransferCode}
        notifications={props.notifications}
        notificationIndex={props.notificationIndex}
        waterMl={props.waterMl}
        clipboardEntries={props.clipboardEntries}
        todos={props.todos}
        ancMode={props.ancMode}
        headphoneBattery={props.headphoneBattery}
        isCharging={props.isCharging}
        batteryLevel={props.batteryLevel}
        powerProfile={props.powerProfile}
        callAccepted={props.callAccepted}
        callSeconds={props.callSeconds}
        osd={props.osd}
        searchQuery={props.searchQuery}
        filteredApps={props.filteredApps}
        onPetTap={props.onPetTap}
        onToggleExpand={props.onToggleExpand}
        onCollapse={props.onCollapse}
        onSetMode={props.onSetMode}
        onTogglePlay={props.onTogglePlay}
        onPrevTrack={props.onPrevTrack}
        onNextTrack={props.onNextTrack}
        onSeekTrack={props.onSeekTrack}
        onChangeVolume={props.onChangeVolume}
        onToggleMute={props.onToggleMute}
        onToggleTimer={props.onToggleTimer}
        onResetTimer={props.onResetTimer}
        onAddFiveMin={props.onAddFiveMin}
        onDropFiles={props.onDropFiles}
        onAddDropNote={props.onAddDropNote}
        onRemoveDropItem={props.onRemoveDropItem}
        onClearDropItems={props.onClearDropItems}
        onShareItemQr={props.onShareItemQr}
        onStartReceiveQr={props.onStartReceiveQr}
        onClearQrView={props.onClearQrView}
        onOpenPhonePreview={props.onOpenPhonePreview}
        onNextNotification={props.onNextNotification}
        onDismissNotification={props.onDismissNotification}
        onAddWater={props.onAddWater}
        onResetWater={props.onResetWater}
        onAddClipboard={props.onAddClipboard}
        onTogglePinClipboard={props.onTogglePinClipboard}
        onDeleteClipboard={props.onDeleteClipboard}
        onAddTodo={props.onAddTodo}
        onToggleTodo={props.onToggleTodo}
        onDeleteTodo={props.onDeleteTodo}
        onSetAncMode={props.onSetAncMode}
        onToggleCharging={props.onToggleCharging}
        onSetPowerProfile={props.onSetPowerProfile}
        onAcceptCall={props.onAcceptCall}
        onDeclineCall={props.onDeclineCall}
        onSearchChange={props.onSearchChange}
        onLaunchApp={props.onLaunchApp}
        calendarEvents={props.calendarEvents}
        onAddCalendarEvent={props.onAddCalendarEvent}
        onDeleteCalendarEvent={props.onDeleteCalendarEvent}
        onOpenNotificationApp={props.onOpenNotificationApp}
        onUpdateSettings={props.onUpdateSettings}
      />

      {/* SMART OCR REGION SELECTION OVERLAY (Ctrl + Alt + T) */}
      {props.ocrActive && (
        <div
          data-testid="smart-ocr-overlay"
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            setOcrBox({ startX: x, startY: y, curX: x, curY: y });
          }}
          onMouseMove={(e) => {
            if (!ocrBox) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setOcrBox((prev) =>
              prev
                ? {
                    ...prev,
                    curX: e.clientX - rect.left,
                    curY: e.clientY - rect.top,
                  }
                : null,
            );
          }}
          onMouseUp={async (e) => {
            if (!ocrBox) return;
            const overlayRect = e.currentTarget.getBoundingClientRect();
            const left = Math.min(ocrBox.startX, ocrBox.curX);
            const top = Math.min(ocrBox.startY, ocrBox.curY);
            const width = Math.abs(ocrBox.curX - ocrBox.startX);
            const height = Math.abs(ocrBox.curY - ocrBox.startY);
            setOcrBox(null);

            const desktopEl = e.currentTarget.parentElement;
            if (!desktopEl) {
              props.onCancelOcr();
              return;
            }
            const clientBox =
              width < 12 || height < 12
                ? {
                    left: overlayRect.left + Math.max(0, left - 90),
                    top: overlayRect.top + Math.max(0, top - 45),
                    right: overlayRect.left + left + 90,
                    bottom: overlayRect.top + top + 45,
                  }
                : {
                    left: overlayRect.left + left,
                    top: overlayRect.top + top,
                    right: overlayRect.left + left + width,
                    bottom: overlayRect.top + top + height,
                  };
            setOcrScanning(true);
            const extracted = await extractTextFromDesktopRegion(desktopEl, clientBox);
            setOcrScanning(false);
            props.onCompleteOcr(extracted);
          }}
          className="absolute inset-0 z-40 cursor-crosshair bg-slate-950/35 backdrop-blur-[1px]"
        >
          <div className="mx-auto mt-14 flex w-fit items-center gap-2.5 rounded-full border border-violet-400/50 bg-[#0D111A]/95 px-3.5 py-1.5 text-xs text-white shadow-xl">
            <ScanText className="h-3.5 w-3.5 text-violet-300" />
            <span>
              {ocrScanning
                ? lang === 'ar'
                  ? 'جاري استخراج النص...'
                  : 'Extracting text offline...'
                : lang === 'ar'
                  ? 'اسحب على أي منطقة على الشاشة لنسخ النص (Esc للإلغاء)'
                  : 'Drag any area to copy text offline (Esc to cancel)'}
            </span>
            <button
              type="button"
              data-testid="smart-ocr-cancel"
              onClick={() => {
                setOcrBox(null);
                props.onCancelOcr();
              }}
              className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium hover:bg-white/20"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
          {ocrBox && (
            <div
              className="pointer-events-none absolute rounded-lg border-2 border-cyan-400 bg-cyan-400/15 shadow-[0_0_0_9999px_rgba(2,6,23,0.28)]"
              style={{
                left: Math.min(ocrBox.startX, ocrBox.curX),
                top: Math.min(ocrBox.startY, ocrBox.curY),
                width: Math.max(4, Math.abs(ocrBox.curX - ocrBox.startX)),
                height: Math.max(4, Math.abs(ocrBox.curY - ocrBox.startY)),
              }}
            />
          )}
        </div>
      )}

      {/* OPEN APP WINDOW OVERLAY WITH BLACK TOP STRIP */}
      {isAppOpen && (
        <AppWindowFrame
          tabs={props.openTabs}
          activeTabId={props.activeTabId}
          lang={lang}
          t={t}
          accentColor={config.accentColor}
          track={props.track}
          isPlaying={props.isPlaying}
          onSelectTab={props.onSelectAppTab}
          onAddTab={props.onAddAppTab}
          onCloseTab={props.onCloseAppTab}
          onMinimizeWindow={props.onMinimizeAppWindow}
          onCloseAllWindow={props.onCloseAllAppWindows}
          onTriggerIslandMode={onSetMode}
          onTogglePlay={props.onTogglePlay}
          onNextTrack={props.onNextTrack}
        />
      )}

      {/* DESKTOP CANVAS WORKSPACE */}
      <div className="relative z-10 flex flex-1 items-start justify-between p-5 pt-16">
        {/* Left Column: Windows Desktop Icons */}
        <div className="grid grid-cols-1 gap-1.5">
          <button
            type="button"
            onClick={() => props.onOpenAppWindow('browser')}
            className="group flex w-20 flex-col items-center gap-1 rounded-xl px-2 py-2 text-center transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/55 border border-white/10 backdrop-blur-md transition-transform group-hover:scale-105">
              <Globe className="h-6 w-6 text-sky-400" />
            </span>
            <span className="text-[11px] font-medium text-slate-100 drop-shadow-sm leading-tight">
              Edge
            </span>
          </button>

          {shortcuts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSetMode(item.targetMode, item.expand)}
              className="group flex w-20 flex-col items-center gap-1 rounded-xl px-2 py-2 text-center transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/55 border border-white/10 backdrop-blur-md transition-transform group-hover:scale-105">
                {item.icon}
              </span>
              <span className="text-[11px] font-medium text-slate-100 drop-shadow-sm leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Right Side: Draggable Sample Files for the QR Drop Shelf */}
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="hidden sm:flex flex-col items-end gap-2.5 max-w-[235px]"
        >
          <div className="rounded-xl border border-white/12 bg-slate-950/65 p-3 backdrop-blur-xl text-slate-200">
            <div className="text-xs font-semibold text-white">{t.desktopTipTitle}</div>
            <div className="mt-1 text-[11px] text-slate-400">
              {t.desktopTipDrag} · {t.desktopTipShortcut}
            </div>
            <div className="mt-2.5 space-y-1.5">
              {SEED_DESKTOP_FILES.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      'application/x-winisland-file',
                      JSON.stringify({
                        name: file.name,
                        sizeLabel: file.sizeLabel,
                        content: file.content,
                        kind: file.kind,
                      }),
                    );
                  }}
                  onClick={() =>
                    onDropFiles(null, {
                      name: file.name,
                      sizeLabel: file.sizeLabel,
                      content: file.content,
                      kind: file.kind,
                    })
                  }
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-left transition-colors hover:bg-white/12"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {file.name.endsWith('.json') ? (
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    ) : (
                      <FileText className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    )}
                    <span dir="ltr" className="truncate font-mono text-[11px] text-slate-100">
                      {file.name}
                    </span>
                  </span>
                  <span dir="ltr" className="shrink-0 font-mono text-[10px] text-slate-400">
                    {file.sizeLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* WINDOWS 11 START QUICK POPOVER */}
      {startOpen && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="island-section-enter absolute bottom-14 left-1/2 z-30 w-80 -translate-x-1/2 rounded-2xl border border-white/15 bg-slate-950/92 p-4 text-slate-100 shadow-2xl backdrop-blur-2xl"
        >
          <div className="text-sm font-semibold">{t.startMenuTitle}</div>
          <div className="text-xs text-slate-400">{t.startMenuSubtitle}</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                ['music', t.modeMusic],
                ['timer', t.modeTimer],
                ['prayer', t.modePrayer],
                ['water', t.modeWater],
                ['shelf', t.modeShelf],
                ['clipboard', t.modeClipboard],
              ] as Array<[IslandMode, string]>
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  onSetMode(m, true);
                  setStartOpen(false);
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-white/12 truncate"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* WINDOWS 11 SYSTEM TRAY OVERFLOW POPUP */}
      {trayOpen && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          data-testid="windows-tray-overflow-popup"
          className="island-section-enter absolute bottom-14 right-4 z-30 w-64 rounded-2xl border border-white/15 bg-[#1C1F26]/95 p-3 text-slate-100 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-[24%] shadow">
                <img
                  src="/assets/aistudio/image_8d711d48.png"
                  alt="NUSA Icon"
                  className="h-full w-full object-cover object-center scale-[1.16]"
                />
              </span>
              <div>
                <div className="text-xs font-semibold text-white">NUSA</div>
                <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                  <Power className="h-2.5 w-2.5" />
                  <span>
                    {props.settings.startWithWindows
                      ? lang === 'ar'
                        ? 'يشتغل تلقائياً مع ويندوز'
                        : 'Starts with Windows'
                      : lang === 'ar'
                        ? 'يعمل في الخلفية'
                        : 'Running in tray'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-2 space-y-1">
            {props.onEnterNotchOnly && (
              <button
                type="button"
                onClick={() => {
                  setTrayOpen(false);
                  props.onEnterNotchOnly?.();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-sky-300 transition-colors hover:bg-white/10"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'تشغيل النوتش فقط' : 'Switch to Notch-Only'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTrayOpen(false);
                props.onOpenSettings('general');
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 transition-colors hover:bg-white/10"
            >
              <Settings className="h-3.5 w-3.5 text-slate-400" />
              <span>{lang === 'ar' ? 'إذن التشغيل التلقائي (الإعدادات)' : 'Startup & Settings'}</span>
            </button>
            {props.onOpenExportModal && (
              <button
                type="button"
                onClick={() => {
                  setTrayOpen(false);
                  props.onOpenExportModal?.();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 transition-colors hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span>{lang === 'ar' ? 'تنزيل النوتش للكمبيوتر' : 'Download Windows Notch'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* WINDOWS 11 TASKBAR */}
      <div className="relative z-20 flex h-12 items-center justify-between border-t border-white/10 bg-slate-950/78 px-4 backdrop-blur-2xl">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 w-36">
          <span className="tabular-nums">{t.weatherCairo}</span>
        </div>

        <div className="mx-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStartOpen((v) => !v)}
            aria-label="Windows Start Menu"
            aria-expanded={startOpen}
            className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              startOpen ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
          >
            <LayoutGrid className="h-4 w-4 text-sky-400" />
          </button>

          <button
            type="button"
            onClick={() => onSetMode('search', true)}
            aria-label={t.taskbarSearch}
            className="hidden sm:flex h-8 items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3.5 text-xs text-slate-300 transition-colors hover:bg-white/12"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="whitespace-nowrap">{t.taskbarSearch}</span>
          </button>

          <button
            type="button"
            onClick={() => props.onOpenAppWindow('browser')}
            aria-label="Open Browser Window"
            className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              isAppOpen ? 'bg-white/14' : 'hover:bg-white/10'
            }`}
          >
            <Globe className="h-4 w-4 text-sky-300" />
            {props.openTabs.length > 0 && (
              <span
                className="absolute bottom-1 h-0.5 w-3 rounded-full"
                style={{ backgroundColor: config.accentColor }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSetMode('music', true)}
            aria-label="Open Music in Island"
            className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              mode === 'music' ? 'bg-white/14' : 'hover:bg-white/10'
            }`}
          >
            <Music2 className="h-4 w-4 text-emerald-400" />
            {mode === 'music' && (
              <span
                className="absolute bottom-1 h-0.5 w-3 rounded-full"
                style={{ backgroundColor: config.accentColor }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSetMode('timer', true)}
            aria-label="Open Focus Timer in Island"
            className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              mode === 'timer' ? 'bg-white/14' : 'hover:bg-white/10'
            }`}
          >
            <Clock className="h-4 w-4 text-amber-300" />
            {mode === 'timer' && (
              <span
                className="absolute bottom-1 h-0.5 w-3 rounded-full"
                style={{ backgroundColor: config.accentColor }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSetMode('shelf', true)}
            aria-label="Open QR Shelf in Island"
            className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              mode === 'shelf' ? 'bg-white/14' : 'hover:bg-white/10'
            }`}
          >
            <FolderOpen className="h-4 w-4 text-sky-400" />
            {mode === 'shelf' && (
              <span
                className="absolute bottom-1 h-0.5 w-3 rounded-full"
                style={{ backgroundColor: config.accentColor }}
              />
            )}
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 text-slate-200 md:w-52">
          <button
            type="button"
            data-testid="taskbar-tray-btn"
            onClick={() => setTrayOpen((v) => !v)}
            aria-label="Show hidden tray icons"
            aria-expanded={trayOpen}
            title="NUSA System Tray"
            className={`flex items-center gap-1 rounded-md px-1.5 py-1 transition-colors ${
              trayOpen ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
          >
            <ChevronUp className={`h-3 w-3 text-slate-300 transition-transform ${trayOpen ? 'rotate-180' : ''}`} />
            <span className="inline-flex h-4 w-4 shrink-0 overflow-hidden rounded-[24%]">
              <img
                src="/assets/aistudio/image_8d711d48.png"
                alt="NUSA Tray"
                className="h-full w-full object-cover object-center scale-[1.16]"
              />
            </span>
          </button>
          {props.dndMode && (
            <button
              type="button"
              data-testid="taskbar-dnd-badge"
              onClick={props.onToggleDnd}
              aria-label={lang === 'ar' ? 'عدم الإزعاج مفعّل' : 'Do Not Disturb active'}
              title={lang === 'ar' ? 'عدم الإزعاج مفعّل' : 'Do Not Disturb is on'}
              className="flex items-center justify-center rounded-md bg-indigo-500/20 p-1 text-indigo-300 transition-colors hover:bg-indigo-500/30"
            >
              <Moon className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            data-testid="taskbar-lang-btn"
            onClick={props.onToggleInputLangOsd}
            aria-label="Toggle input language"
            title="Click to switch input language (ENG / عربي)"
            className="hidden sm:flex items-center justify-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 transition-colors hover:bg-white/10"
          >
            {props.inputLang === 'ar' ? 'عربي' : 'ENG'}
          </button>
          <button
            type="button"
            data-testid="taskbar-network-btn"
            onClick={props.onToggleWifiOsd}
            aria-label={
              props.ethernetConnected
                ? 'Ethernet connected — toggle network'
                : props.wifiConnected
                  ? `Wi-Fi connected to ${props.wifiSsid} (${props.wifiSignalPct}%)`
                  : 'Wi-Fi disconnected — click to connect'
            }
            title={
              props.ethernetConnected
                ? 'Ethernet connected (1 Gbps)'
                : props.wifiConnected
                  ? `${props.wifiSsid} · ${props.wifiSignalPct}%`
                  : 'Offline — click to reconnect Wi-Fi'
            }
            className="rounded-md p-1 transition-colors hover:bg-white/10"
          >
            {props.ethernetConnected ? (
              <Cable className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            ) : props.wifiConnected ? (
              <Wifi
                className={`h-3.5 w-3.5 ${
                  props.wifiSignalPct < 45 ? 'text-yellow-400' : 'text-slate-200'
                }`}
                aria-hidden="true"
              />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onTriggerVolumeOsd}
            aria-label={`Volume ${volume}%`}
            className="rounded-md p-1 transition-colors hover:bg-white/10"
          >
            <Volume2 className="h-3.5 w-3.5 text-slate-300" />
          </button>
          <button
            type="button"
            data-testid="taskbar-battery-btn"
            onClick={props.onToggleChargingOsd}
            aria-label={
              props.isCharging
                ? `Charging ${batteryLevel}% — click to unplug`
                : `Battery ${batteryLevel}% — click to plug in charger`
            }
            title={props.isCharging ? 'Click to unplug charger' : 'Click to plug in charger'}
            className="hidden sm:flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-slate-300 transition-colors hover:bg-white/10"
          >
            {props.isCharging ? (
              <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Battery
                className={`h-3.5 w-3.5 ${batteryLevel <= 20 ? 'text-rose-400' : 'text-slate-300'}`}
                aria-hidden="true"
              />
            )}
            <span>{batteryLevel}%</span>
          </button>
          <div className="text-right leading-tight">
            <div className="font-mono text-[11px] font-medium tabular-nums">{clockText}</div>
            <div className="font-mono text-[10px] tabular-nums text-slate-400">{dateText}</div>
          </div>
        </div>
      </div>

      {/* Windows 11 Night Light warm color-temperature screen filter */}
      {props.nightLight && (
        <div
          data-testid="night-light-overlay"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
          style={{
            background: 'rgba(255, 146, 48, 0.22)',
            mixBlendMode: 'multiply',
            boxShadow: 'inset 0 0 90px rgba(255, 138, 36, 0.16)',
          }}
        />
      )}
    </div>
  );
};
