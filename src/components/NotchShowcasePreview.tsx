import React, { useState } from 'react';
import {
  Bell,
  Bluetooth,
  Check,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Droplet,
  FastForward,
  Folder,
  Headphones,
  MessageCircle,
  MessageSquareText,
  Pause,
  Pencil,
  Play,
  Plus,
  Rewind,
  RotateCcw,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react';

// The showcase notch must never show a frozen date: it is the first thing a visitor sees.
const DEMO_DATE_LABEL = new Date()
  .toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
  .replace(',', '');
const DEMO_CLOCK = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

export type ShowcaseStateId =
  | 'resting'
  | 'closed'
  | 'music'
  | 'lyrics'
  | 'focus'
  | 'focus-done'
  | 'notification'
  | 'prayer'
  | 'water'
  | 'shelf'
  | 'clipboard'
  | 'todo'
  | 'widgets'
  | 'headphones'
  | 'charging';

interface ShowcaseStateMeta {
  id: ShowcaseStateId;
  label: string;
  caption: string;
  row: 1 | 2;
}

export const SHOWCASE_STATES: ShowcaseStateMeta[] = [
  {
    id: 'resting',
    label: 'Resting',
    caption: 'When nothing is happening, the clock rests and a pair of eyes watches over your screen.',
    row: 1,
  },
  {
    id: 'closed',
    label: 'Closed',
    caption: 'Closed: battery, time and a live sound wave while music plays.',
    row: 1,
  },
  {
    id: 'music',
    label: 'Music',
    caption: 'Play, pause, skip, and scrub tracks directly from the notch.',
    row: 1,
  },
  {
    id: 'lyrics',
    label: 'Lyrics',
    caption: 'Tap the lyrics button and the notch splits in two, with each line lighting up as it is sung.',
    row: 1,
  },
  {
    id: 'focus',
    label: 'Focus timer',
    caption: 'A calm Pomodoro: the whole round at a glance, with a glowing head that moves as you focus.',
    row: 1,
  },
  {
    id: 'notification',
    label: 'Notification',
    caption: 'New messages appear in the notch without interrupting your active window.',
    row: 1,
  },
  {
    id: 'prayer',
    label: 'Prayer',
    caption: 'Prayer times on a live sun arc, with 8 real Muezzin voices and gentle reminders.',
    row: 1,
  },
  {
    id: 'water',
    label: 'Water',
    caption: "Water reminder with today's progress and an hourly chart.",
    row: 1,
  },
  {
    id: 'shelf',
    label: 'Shelf',
    caption: 'Drag files onto the notch to keep them close.',
    row: 1,
  },
  {
    id: 'clipboard',
    label: 'Clipboard',
    caption: 'Copy text and it waits beside your Shelf. Click to copy it again.',
    row: 1,
  },
  {
    id: 'todo',
    label: 'To-do',
    caption: "Today's tasks, with reminders when they're due.",
    row: 1,
  },
  {
    id: 'widgets',
    label: 'Widgets',
    caption: 'Two widgets of your choice, one hover away.',
    row: 2,
  },
  {
    id: 'headphones',
    label: 'Headphones',
    caption: 'Pair your earbuds and see their battery at a glance.',
    row: 2,
  },
  {
    id: 'charging',
    label: 'Charging',
    caption: 'Plug in the charger and the notch confirms it.',
    row: 2,
  },
  {
    id: 'focus-done',
    label: 'Focus done',
    caption: 'When a focus session finishes, start your 5-minute break right from the notch.',
    row: 2,
  },
];

interface NotchShowcasePreviewProps {
  activeState?: ShowcaseStateId;
  onSelectState?: (state: ShowcaseStateId) => void;
}

const SOUND_BARS = [7, 13, 9, 14, 7];

/** Exact green partial circular battery ring shown in the reference notch headers */
const GreenBatteryRing: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" className="shrink-0" aria-hidden="true">
    <circle cx="9" cy="9" r="6.5" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2.4" />
    <circle
      cx="9"
      cy="9"
      r="6.5"
      fill="none"
      stroke="#22C55E"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeDasharray="30 41"
      transform="rotate(-90 9 9)"
    />
  </svg>
);

/** Exact 5-bar vertical audio waveform icon from the reference screenshots */
const SoundWaveBars: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-[2px]" aria-hidden="true">
    {SOUND_BARS.map((h, i) => (
      <span
        key={i}
        className="w-[2px] rounded-full bg-white"
        style={{ height: `${compact ? Math.max(5, h - 2) : h}px` }}
      />
    ))}
  </div>
);

/** Exact Paper Sky lined notebook cover art matching Screenshots 155002 & 155027 */
const PaperSkyArtwork: React.FC<{ sizeClass?: string }> = ({ sizeClass = 'h-[58px] w-[58px]' }) => (
  <div
    className={`relative ${sizeClass} shrink-0 overflow-hidden rounded-[12px] bg-[#E8F1FF] shadow-inner`}
  >
    {/* Subtle horizontal notebook rules */}
    <div
      aria-hidden="true"
      className="absolute inset-0 opacity-65"
      style={{
        backgroundImage:
          'repeating-linear-gradient(180deg, transparent 0px, transparent 8px, rgba(147,197,253,0.7) 8px, rgba(147,197,253,0.7) 9px)',
      }}
    />
    {/* Crisp blue diagonal geometric mark */}
    <svg viewBox="0 0 64 64" className="relative h-full w-full" aria-hidden="true">
      <circle cx="24" cy="38" r="15" fill="none" stroke="#60A5FA" strokeWidth="2.5" />
      <circle cx="24" cy="38" r="10" fill="#2563EB" />
      <line x1="16" y1="60" x2="40" y2="10" stroke="#F8FAFC" strokeWidth="2.2" />
    </svg>
  </div>
);

/** Bottom page indicator dots matching Screenshots 155002 - 155125 */
const PageDots: React.FC<{ activeIndex: number; total?: number }> = ({
  activeIndex,
  total = 7,
}) => (
  <div className="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
    {Array.from({ length: total }).map((_, idx) => (
      <span
        key={idx}
        className={`h-[4px] rounded-full transition-all ${
          idx === activeIndex ? 'w-3.5 bg-white' : 'w-[4px] bg-white/30'
        }`}
      />
    ))}
  </div>
);

export const NotchShowcasePreview: React.FC<NotchShowcasePreviewProps> = ({
  activeState: controlledState,
  onSelectState,
}) => {
  const [internalState, setInternalState] = useState<ShowcaseStateId>('resting');
  const activeState = controlledState ?? internalState;

  const [musicPlaying, setMusicPlaying] = useState(true);
  const [focusPaused, setFocusPaused] = useState(false);
  const [waterLiters, setWaterLiters] = useState(1.5);
  const [waterReminderOn, setWaterReminderOn] = useState(true);
  const [copiedClipIdx, setCopiedClipIdx] = useState<number>(0);
  const [todosChecked, setTodosChecked] = useState<boolean[]>([true, true, true]);

  const handleSelect = (next: ShowcaseStateId) => {
    setInternalState(next);
    onSelectState?.(next);
  };

  const activeMeta =
    SHOWCASE_STATES.find((s) => s.id === activeState) ?? SHOWCASE_STATES[0];

  const row1 = SHOWCASE_STATES.filter((s) => s.row === 1);
  const row2 = SHOWCASE_STATES.filter((s) => s.row === 2);

  const cyclePage = (dir: -1 | 1) => {
    const paged: ShowcaseStateId[] = [
      'music',
      'focus',
      'prayer',
      'water',
      'shelf',
      'clipboard',
      'todo',
      'widgets',
    ];
    const idx = paged.indexOf(activeState);
    if (idx === -1) return;
    const nextIdx = (idx + dir + paged.length) % paged.length;
    handleSelect(paged[nextIdx]);
  };

  const notchWidthClass =
    activeState === 'resting'
      ? 'w-[162px]'
      : activeState === 'closed'
        ? 'w-[196px]'
        : activeState === 'notification' ||
            activeState === 'headphones' ||
            activeState === 'charging' ||
            activeState === 'focus-done'
          ? 'w-[356px] max-w-[92%]'
          : activeState === 'lyrics'
            ? 'w-[576px] max-w-[94%]'
            : 'w-[488px] max-w-[94%]';

  return (
    <section
      aria-label="Interactive NUSA Notch Showcase"
      data-testid="notch-showcase-section"
      className="mt-14 w-full"
    >
      {/* MONITOR BEZEL WITH EXACT WINDOWS 11 BLOOM + CONCAVE NOTCH SHOULDERS */}
      <div className="relative mx-auto w-full max-w-[1000px] overflow-hidden rounded-t-[28px] border border-b-0 border-white/[0.12] bg-[#000000] px-[10px] pt-[10px] pb-0 shadow-[0_30px_90px_rgba(37,99,235,0.14)]">
        {/* Tiny centered webcam dot in the black top bezel above the notch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[3.5px] left-1/2 z-30 h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-white/20"
        />

        {/* Inner Display Screen */}
        <div
          className="relative h-[286px] w-full overflow-hidden rounded-t-[18px] sm:h-[316px]"
          style={{
            background:
              'linear-gradient(180deg, #E8F0FF 0%, #C5D7FF 46%, #88A3FF 64%, #1A1F4A 78%, #04060A 95%, #000000 100%)',
          }}
        >
          {/* Exact Symmetrical Blue-Violet 5-Petal Bloom Matching Reference Screenshots */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Dark plum lower outer lobes */}
            <div
              className="absolute left-[18%] bottom-[8%] h-[120px] w-[190px] -rotate-[18deg] rounded-[95px] opacity-80"
              style={{
                background: 'linear-gradient(180deg, #5B439B 0%, #1F1842 65%, #04060A 100%)',
              }}
            />
            <div
              className="absolute right-[18%] bottom-[8%] h-[120px] w-[190px] rotate-[18deg] rounded-[95px] opacity-80"
              style={{
                background: 'linear-gradient(180deg, #5B439B 0%, #1F1842 65%, #04060A 100%)',
              }}
            />
            {/* Outer violet petals */}
            <div
              className="absolute left-[26%] top-[23%] h-[250px] w-[190px] -rotate-[16deg] rounded-[100px]"
              style={{
                background:
                  'linear-gradient(180deg, #A38CFF 0%, #7C79FF 48%, #3B398C 78%, #070914 100%)',
              }}
            />
            <div
              className="absolute right-[26%] top-[23%] h-[250px] w-[190px] rotate-[16deg] rounded-[100px]"
              style={{
                background:
                  'linear-gradient(180deg, #A38CFF 0%, #7C79FF 48%, #3B398C 78%, #070914 100%)',
              }}
            />
            {/* Inner lavender-blue petals */}
            <div
              className="absolute left-[35%] top-[8%] h-[285px] w-[178px] -rotate-[7deg] rounded-[96px]"
              style={{
                background:
                  'linear-gradient(180deg, #9C8BFF 0%, #6D7EFF 52%, #283688 82%, #050712 100%)',
              }}
            />
            <div
              className="absolute right-[35%] top-[8%] h-[285px] w-[178px] rotate-[7deg] rounded-[96px]"
              style={{
                background:
                  'linear-gradient(180deg, #9C8BFF 0%, #6D7EFF 52%, #283688 82%, #050712 100%)',
              }}
            />
            {/* Center luminous cobalt-indigo petal */}
            <div
              className="absolute left-1/2 top-[7%] h-[290px] w-[176px] -translate-x-1/2 rounded-[96px]"
              style={{
                background:
                  'linear-gradient(180deg, #7C88FF 0%, #466CFF 50%, #1F3598 82%, #050712 100%)',
              }}
            />
            {/* Subtle horizontal atmospheric horizon band */}
            <div
              className="absolute inset-x-0 top-[58%] h-[135px]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,24,64,0) 0%, rgba(16,24,64,0.45) 45%, rgba(4,6,10,0.92) 78%, #04060A 100%)',
              }}
            />
          </div>

          {/* DOCKED NOTCH WITH INVERTED CONCAVE TOP SHOULDERS */}
          <div className="relative z-10 flex w-full items-start justify-center">
            {/* Left Inverted Concave Corner Fillet */}
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              className="shrink-0 -mr-[0.5px]"
            >
              <path d="M0 0 L14 0 L14 14 A14 14 0 0 0 0 0 Z" fill="#000000" />
            </svg>

            {/* Main Notch Shell */}
            <div
              data-testid="showcase-notch-shell"
              data-state={activeState}
              className={`${notchWidthClass} relative overflow-hidden rounded-b-[24px] bg-[#000000] text-white transition-all duration-300 ease-out`}
              style={{
                boxShadow:
                  activeState === 'resting'
                    ? '0 10px 30px rgba(0, 0, 0, 0.45)'
                    : '0 18px 46px rgba(0, 0, 0, 0.65)',
              }}
            >
              {/* 1. RESTING (Screenshot 154947: compact pill, cyan-blue-violet bottom glow, 2 white oval eyes) */}
              {activeState === 'resting' && (
                <div className="relative flex h-[44px] items-center justify-center gap-3.5 px-4">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[28px]"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(6,182,212,0.55) 0%, rgba(59,130,246,0.52) 52%, rgba(147,51,234,0.55) 100%)',
                      maskImage:
                        'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)',
                    }}
                  />
                  <span className="relative h-[16px] w-[10px] rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]" />
                  <span className="relative h-[16px] w-[10px] rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]" />
                </div>
              )}

              {/* 2. CLOSED (Screenshot 154954: green battery ring + 15:49 + 5-bar waveform) */}
              {activeState === 'closed' && (
                <div className="flex h-[42px] items-center justify-between px-4">
                  <GreenBatteryRing size={15} />
                  <span className="text-[14px] font-bold tracking-tight text-white tabular-nums">{DEMO_CLOCK}</span>
                  <SoundWaveBars compact />
                </div>
              )}

              {/* 3. MUSIC (Screenshot 155002) */}
              {activeState === 'music' && (
                <div className="px-5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <div className="w-12" />
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">{DEMO_CLOCK}</span>
                    </div>
                    <SoundWaveBars compact />
                  </div>

                  <div className="mt-2.5 flex items-center gap-3.5">
                    <PaperSkyArtwork />
                    <div className="min-w-0 flex-1 text-left">
                      <div className="truncate text-[16px] font-bold leading-snug text-white">
                        Paper Sky
                      </div>
                      <div className="truncate text-[12px] text-white/55">
                        Lumen Coast - Summer Flows
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => cyclePage(1)}
                      aria-label="Next notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25 hover:text-white"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-3 text-[11px] text-white/75 tabular-nums">
                    <span>03:13</span>
                    <div className="h-[4px] flex-1 overflow-hidden rounded-full bg-white/20">
                      <div className="h-full w-[76%] rounded-full bg-white" />
                    </div>
                    <span>-01:03</span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => handleSelect('lyrics')}
                      aria-label="Open synced lyrics view"
                      className="text-white/75 hover:text-white"
                    >
                      <MessageSquareText className="h-4 w-4" />
                    </button>
                    <div className="flex items-center gap-7">
                      <Rewind className="h-4 w-4 fill-white text-white" />
                      <button
                        type="button"
                        onClick={() => setMusicPlaying((p) => !p)}
                        aria-label={musicPlaying ? 'Pause demo track' : 'Play demo track'}
                        className="text-white transition-transform hover:scale-105"
                      >
                        {musicPlaying ? (
                          <Pause className="h-4 w-4 fill-white" />
                        ) : (
                          <Play className="h-4 w-4 fill-white" />
                        )}
                      </button>
                      <FastForward className="h-4 w-4 fill-white text-white" />
                    </div>
                    <div className="w-4" />
                  </div>

                  <PageDots activeIndex={0} />
                </div>
              )}

              {/* 4. LYRICS (Screenshot 155027: split notch with deep royal-blue ambient bottom wash, no extra header) */}
              {activeState === 'lyrics' && (
                <div
                  className="relative grid grid-cols-12 items-center px-5 py-4"
                  style={{
                    background:
                      'linear-gradient(180deg, #000000 32%, #0A2147 78%, #15407A 100%)',
                  }}
                >
                  {/* Left: Compact Player */}
                  <div className="col-span-6 pr-5 border-r border-white/12">
                    <div className="flex items-center gap-3">
                      <PaperSkyArtwork sizeClass="h-[58px] w-[58px]" />
                      <div className="min-w-0 text-left">
                        <div className="truncate text-[16px] font-bold leading-snug text-white">
                          Paper Sky
                        </div>
                        <div className="truncate text-[12px] text-white/55">
                          Lumen Coast - Summ...
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2.5 text-[11px] text-white/80 tabular-nums">
                      <span>02:59</span>
                      <div className="h-[3.5px] flex-1 overflow-hidden rounded-full bg-white/25">
                        <div className="h-full w-[62%] rounded-full bg-white" />
                      </div>
                      <span>-01:17</span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between px-1">
                      <button
                        type="button"
                        onClick={() => handleSelect('music')}
                        aria-label="Back to Music view"
                        className="text-white"
                      >
                        <MessageSquareText className="h-4 w-4 fill-white text-slate-950" />
                      </button>
                      <div className="flex items-center gap-6">
                        <Rewind className="h-3.5 w-3.5 fill-white text-white" />
                        <Pause className="h-3.5 w-3.5 fill-white text-white" />
                        <FastForward className="h-3.5 w-3.5 fill-white text-white" />
                      </div>
                      <div className="w-3" />
                    </div>
                  </div>

                  {/* Right: Synced Lyrics Lines */}
                  <div className="col-span-6 flex flex-col justify-center gap-1.5 pl-5 text-left">
                    <p className="text-[12px] text-white/[0.12] select-none">
                      to find you by the sea
                    </p>
                    <p className="text-[14px] font-medium text-white/45">
                      every wing a little song
                    </p>
                    <p className="text-[16.5px] font-bold leading-snug text-white">
                      that carries us along
                    </p>
                  </div>
                </div>
              )}

              {/* 5. FOCUS TIMER (Screenshot 155034) */}
              {activeState === 'focus' && (
                <div className="px-3.5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between px-1 text-[11.5px]">
                    <span className="text-[13px] font-bold text-white">Pomodoro</span>
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">{DEMO_CLOCK}</span>
                    </div>
                    <SoundWaveBars compact />
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cyclePage(-1)}
                      aria-label="Previous notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="grid flex-1 grid-cols-12 items-center gap-3 text-left">
                      {/* Left Countdown */}
                      <div className="col-span-5 border-r border-white/10 pr-3">
                        <div className="text-[11px] text-white/50">Focus · 2 of 4</div>
                        <div className="mt-0.5 text-[28px] font-bold leading-none tracking-tight text-white tabular-nums">
                          18:42
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-1.5 text-[11.5px] tabular-nums">
                          <span className="font-semibold text-white">10:27</span>
                          <span className="font-medium text-[#A855F7]">until done</span>
                        </div>
                        <div className="mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-white/15">
                          <div className="h-full w-[38%] rounded-full bg-gradient-to-r from-[#818CF8] to-[#A855F7]" />
                        </div>
                      </div>

                      {/* Right Segmented Round Track with Glowing Head */}
                      <div className="col-span-7 flex flex-col justify-between gap-2.5 pl-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-white/55">This round</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setFocusPaused((p) => !p)}
                              className="rounded-full bg-white/14 px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                            >
                              {focusPaused ? 'Resume' : 'Pause'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setFocusPaused(false)}
                              aria-label="Reset focus preview"
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20"
                            >
                              <RotateCcw className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {/* Horizontal segmented bars + teal break dot + glowing white-center purple head */}
                        <div>
                          <div className="flex items-center gap-1">
                            {/* Segment 1: Completed purple */}
                            <div className="h-[5px] flex-1 rounded-full bg-[#A855F7]" />
                            {/* Break 1: Completed teal dot */}
                            <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-[#2DD4BF]" />
                            {/* Segment 2: Active with glowing white-centered purple head */}
                            <div className="relative flex h-[5px] flex-1 items-center rounded-full bg-white/15">
                              <div className="h-full w-[42%] rounded-full bg-[#A855F7]" />
                              <span className="absolute left-[42%] h-[14px] w-[14px] -translate-x-1/2 rounded-full bg-[#A855F7]/45 blur-[2px]" />
                              <span className="absolute left-[42%] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_#C084FC]" />
                            </div>
                            {/* Break 2 */}
                            <span className="h-[4px] w-[4px] shrink-0 rounded-full bg-white/15" />
                            {/* Segment 3 */}
                            <div className="h-[5px] flex-1 rounded-full bg-white/15" />
                            {/* Break 3 */}
                            <span className="h-[4px] w-[4px] shrink-0 rounded-full bg-white/15" />
                            {/* Segment 4 */}
                            <div className="h-[5px] flex-1 rounded-full bg-white/15" />
                            {/* Long Break */}
                            <div className="ml-0.5 h-[5px] w-5 rounded-full bg-white/15" />
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-white/45 tabular-nums">
                            <span className="flex-1 text-center">1</span>
                            <span className="flex-1 text-center font-bold text-white">2</span>
                            <span className="flex-1 text-center">3</span>
                            <span className="flex-1 text-center">4</span>
                            <span className="w-7 text-center">Long</span>
                          </div>
                        </div>

                        <div className="text-[10px] text-white/45">2 h 10 min · 4 sessions</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => cyclePage(1)}
                      aria-label="Next notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <PageDots activeIndex={1} />
                </div>
              )}

              {/* 6. NOTIFICATION (Screenshot 155042) */}
              {activeState === 'notification' && (
                <div className="flex items-center gap-3.5 px-4 py-3 text-left">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#22C55E] text-white shadow-sm">
                    <MessageCircle className="h-5 w-5 fill-white text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-white/50">Messages</span>
                      <span className="text-[11px] text-white/45">now</span>
                    </div>
                    <div className="text-[13.5px] font-bold leading-tight text-white">Nusa</div>
                    <div className="truncate text-[12px] text-white/75">Hello, Nusa 1.3!</div>
                  </div>
                </div>
              )}

              {/* 7. PRAYER TIMES SOLAR ARC (Screenshot 155048 + Luminous Trail ONLY Behind Sun) */}
              {activeState === 'prayer' && (
                <div className="px-3.5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between px-1 text-[11.5px]">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[13px] font-bold text-white">Prayer</span>
                      <span className="text-[11px] text-white/50">Cairo</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">{DEMO_CLOCK}</span>
                    </div>
                    <SoundWaveBars compact />
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cyclePage(-1)}
                      aria-label="Previous notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="grid flex-1 grid-cols-12 items-center gap-3 text-left">
                      <div className="col-span-5 border-r border-white/10 pr-3">
                        <div className="text-[11px] text-white/50">Next</div>
                        <div className="mt-0.5 text-[24px] font-bold leading-tight text-white">
                          Maghrib
                        </div>
                        <div className="mt-1 flex items-baseline gap-2 text-[11.5px] tabular-nums">
                          <span className="font-bold text-white">17:48</span>
                          <span className="font-medium text-[#60A5FA]">in 1 h 8 min</span>
                        </div>
                        <div className="mt-2.5 h-[4px] w-full overflow-hidden rounded-full bg-white/15">
                          <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-[#22D3EE] via-[#3B82F6] to-[#7C3AED]" />
                        </div>
                      </div>

                      <div className="col-span-7 flex flex-col">
                        <svg viewBox="0 0 210 62" className="h-[60px] w-full overflow-visible">
                          <defs>
                            <linearGradient id="showcasePrayerArc" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#0EA5E9" />
                              <stop offset="55%" stopColor="#3B82F6" />
                              <stop offset="100%" stopColor="#6366F1" />
                            </linearGradient>
                            <linearGradient id="showcasePrayerFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                            </linearGradient>
                            <radialGradient id="showcaseSunGlow" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#FFFFFF" />
                              <stop offset="40%" stopColor="#FDE68A" stopOpacity="0.92" />
                              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                            </radialGradient>
                            <clipPath id="showcaseSunTrailClip">
                              <rect x="0" y="-10" width="144" height="74" />
                            </clipPath>
                          </defs>
                          {/* Dim unlit track ahead of the sun */}
                          <path
                            d="M 10 54 Q 105 -8 200 54"
                            fill="none"
                            stroke="rgba(255,255,255,0.18)"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                          {/* Luminous color & dome fill strictly behind the sun */}
                          <g clipPath="url(#showcaseSunTrailClip)">
                            <path
                              d="M 10 54 Q 105 -8 200 54 L 200 54 L 10 54 Z"
                              fill="url(#showcasePrayerFill)"
                            />
                            <path
                              d="M 10 54 Q 105 -8 200 54"
                              fill="none"
                              stroke="url(#showcasePrayerArc)"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </g>
                          <line
                            x1="8"
                            y1="54"
                            x2="202"
                            y2="54"
                            stroke="rgba(255,255,255,0.12)"
                            strokeWidth="1"
                          />
                          {[
                            { x: 10, y: 54, passed: true },
                            { x: 58, y: 29, passed: true },
                            { x: 105, y: 23, passed: true },
                            { x: 152, y: 30, passed: false },
                            { x: 196, y: 51, passed: false },
                          ].map((pt, idx) => (
                            <circle
                              key={idx}
                              cx={pt.x}
                              cy={pt.y}
                              r={pt.passed ? '2.4' : '2.1'}
                              fill={pt.passed ? '#E0F2FE' : 'rgba(255,255,255,0.45)'}
                            />
                          ))}
                          {/* Glowing golden sun orb */}
                          <circle cx="144" cy="27" r="12" fill="url(#showcaseSunGlow)" />
                          <circle cx="144" cy="27" r="3.6" fill="#FFFFFF" />
                        </svg>
                        <div className="mt-0.5 grid grid-cols-5 text-center text-[8.5px] text-white/45 tabular-nums">
                          <div>
                            <div>Fajr</div>
                            <div>04:55</div>
                          </div>
                          <div>
                            <div>Dhuhr</div>
                            <div>11:41</div>
                          </div>
                          <div>
                            <div>Asr</div>
                            <div>14:37</div>
                          </div>
                          <div className="font-bold text-white">
                            <div>Maghrib</div>
                            <div>17:48</div>
                          </div>
                          <div>
                            <div>Isha</div>
                            <div>19:01</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => cyclePage(1)}
                      aria-label="Next notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <PageDots activeIndex={5} />
                </div>
              )}

              {/* 8. WATER REMINDER (Screenshot 155054) */}
              {activeState === 'water' && (
                <div className="px-3.5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between px-1 text-[11.5px]">
                    <div className="flex items-baseline gap-1">
                      <span className="text-[13px] font-bold text-white">Water</span>
                      <span className="text-[13px] font-semibold text-[#38BDF8]">Reminder</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">{DEMO_CLOCK}</span>
                    </div>
                    <SoundWaveBars compact />
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cyclePage(-1)}
                      aria-label="Previous notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="grid flex-1 grid-cols-12 items-center gap-3 text-left">
                      {/* Left Progress & Controls */}
                      <div className="col-span-6 border-r border-white/10 pr-3">
                        <div className="flex items-center justify-between">
                          <div className="tabular-nums">
                            <span className="text-[26px] font-bold leading-none text-white">
                              {waterLiters.toFixed(1)}
                            </span>
                            <span className="ml-1 text-[11.5px] text-white/50">/ 1.5 L</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setWaterReminderOn((v) => !v)}
                            aria-label="Toggle water reminder preview"
                            className={`flex h-6 w-11 items-center rounded-full px-0.5 transition-colors ${
                              waterReminderOn ? 'justify-end bg-[#0EA5E9]' : 'justify-start bg-white/15'
                            }`}
                          >
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0EA5E9] shadow">
                              <Bell className="h-3 w-3 fill-current" />
                            </span>
                          </button>
                        </div>
                        <div className="mt-1 text-[10.5px] text-white/55">
                          Today ·{' '}
                          <span className="font-semibold text-[#38BDF8]">
                            {Math.min(100, Math.round((waterLiters / 1.5) * 100))}%
                          </span>{' '}
                          · Goal reached
                        </div>
                        <div className="mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-white/15">
                          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#3B82F6]" />
                        </div>
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setWaterLiters((w) =>
                                w >= 2.0 ? 1.25 : Number((w + 0.25).toFixed(2)),
                              )
                            }
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#104A8E] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#155DB0]"
                          >
                            <Droplet className="h-3 w-3 fill-sky-300 text-sky-300" />
                            <span>Drink</span>
                          </button>
                          <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-white/12 px-2.5 py-1.5 text-[11px] font-medium text-white/90">
                            <SlidersHorizontal className="h-3 w-3 text-white/70" />
                            <span>Settings</span>
                          </span>
                        </div>
                      </div>

                      {/* Right: 7 Rounded Capsule Columns inside Dark Slot Tracks */}
                      <div className="col-span-6 flex flex-col">
                        <div className="mb-1 flex justify-end gap-1">
                          <span className="h-1 w-1 rounded-full bg-white/35" />
                          <span className="h-1 w-1 rounded-full bg-white" />
                        </div>
                        <div className="flex items-end gap-1.5">
                          <div className="relative flex flex-1 flex-col">
                            {/* Subtle horizontal gridlines */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-4"
                            >
                              <div className="border-t border-white/[0.08]" />
                              <div className="border-t border-white/[0.08]" />
                              <div className="border-t border-white/[0.14]" />
                            </div>
                            <div className="relative flex h-[54px] items-end justify-between gap-1.5 px-1">
                              {[78, 52, 52, 38, 52, 52, 52].map((pct, i) => (
                                <div
                                  key={i}
                                  className="flex h-full w-[7px] items-end rounded-full bg-white/[0.08]"
                                >
                                  <div
                                    className="w-full rounded-full bg-gradient-to-t from-[#2563EB] to-[#38BDF8]"
                                    style={{ height: `${pct}%` }}
                                  />
                                </div>
                              ))}
                            </div>
                            <div className="mt-1 flex justify-between px-0.5 text-[9px] text-white/45 tabular-nums">
                              <span>09</span>
                              <span>12</span>
                              <span>15</span>
                            </div>
                          </div>
                          <div className="flex h-[54px] flex-col justify-between pb-0.5 text-[8.5px] text-white/45 tabular-nums">
                            <span>400</span>
                            <span>200</span>
                            <span>0 ml</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => cyclePage(1)}
                      aria-label="Next notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <PageDots activeIndex={2} />
                </div>
              )}

              {/* 9. FILE SHELF (Screenshot 155102: beach.jpg thumbnail + golden folder with cursor & + Copy badge) */}
              {activeState === 'shelf' && (
                <div className="px-3.5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between px-1 text-[11.5px]">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-white">Shelf</span>
                      <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-medium text-white/80">
                        Clear
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">{DEMO_CLOCK}</span>
                    </div>
                    <SoundWaveBars compact />
                  </div>

                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cyclePage(-1)}
                      aria-label="Previous notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="flex flex-1 items-center justify-between px-4 py-1">
                      {/* Left: beach.jpg square thumbnail */}
                      <div className="flex flex-col items-center">
                        <div className="relative h-12 w-12 overflow-hidden rounded-[10px] bg-gradient-to-b from-[#38BDF8] via-[#7DD3FC] to-[#0284C7] shadow-md">
                          <span className="absolute top-2 right-2 h-3 w-3 rounded-full bg-[#FDE68A]" />
                          <div className="absolute inset-x-0 bottom-3 h-2.5 bg-[#FDE68A]/85" />
                          <div className="absolute inset-x-0 bottom-0 h-3 bg-[#0284C7]" />
                        </div>
                        <span className="mt-1.5 text-[11px] font-semibold text-white">
                          beach.jpg
                        </span>
                        <span className="text-[9.5px] text-white/45">2.4 MB</span>
                      </div>

                      {/* Right: Golden Windows Folder with White Cursor + "+ Copy" Drag Badge */}
                      <div className="relative mr-6 flex flex-col items-center">
                        <Folder className="h-12 w-12 fill-[#E5A93B] text-[#E5A93B] drop-shadow" />
                        {/* Crisp pointer cursor */}
                        <svg
                          viewBox="0 0 20 20"
                          className="absolute right-2 -bottom-2 h-5 w-5 drop-shadow"
                          aria-hidden="true"
                        >
                          <path
                            d="M3 2 L3 16 L7 12.5 L10 18 L12 17 L9 11.5 L14.5 11.5 Z"
                            fill="#FFFFFF"
                            stroke="#000000"
                            strokeWidth="1"
                          />
                        </svg>
                        <span className="absolute -right-7 -bottom-6 rounded-[6px] bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-900 shadow-lg whitespace-nowrap">
                          + Copy
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => cyclePage(1)}
                      aria-label="Next notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <PageDots activeIndex={3} />
                </div>
              )}

              {/* 10. CLIPBOARD HISTORY (Screenshot 155108: 4 tall dark vertical cards + top-right [📁|📋] pill) */}
              {activeState === 'clipboard' && (
                <div className="px-3.5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between px-1 text-[11.5px]">
                    <span className="text-[13px] font-bold text-white">Shelf</span>
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">{DEMO_CLOCK}</span>
                    </div>
                    <div className="flex items-center gap-0.5 rounded-full bg-white/10 p-0.5">
                      <button
                        type="button"
                        onClick={() => handleSelect('shelf')}
                        aria-label="Switch to Shelf"
                        className="flex h-5 w-6 items-center justify-center rounded-full text-white/60 hover:text-white"
                      >
                        <Folder className="h-3 w-3" />
                      </button>
                      <span className="flex h-5 w-6 items-center justify-center rounded-full bg-[#6366F1] text-white">
                        <Clipboard className="h-3 w-3" />
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cyclePage(-1)}
                      aria-label="Previous notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="flex-1">
                      <div className="grid grid-cols-4 gap-2 text-left">
                        {[
                          { text: 'Meeting moved to 3 PM, see yo...', time: 'Just now' },
                          { text: 'nusa.app/download', time: '2 min ago' },
                          { text: 'Order #48213 shipped', time: '10 min ago' },
                          { text: 'Coffee order: iced latte', time: '1 h ago' },
                        ].map((clip, idx) => {
                          const selected = copiedClipIdx === idx;
                          return (
                            <button
                              key={clip.text}
                              type="button"
                              onClick={() => setCopiedClipIdx(idx)}
                              className={`flex h-[84px] flex-col justify-between rounded-[12px] border p-2 text-left transition-colors ${
                                selected
                                  ? 'border-[#818CF8]/80 bg-[#141726]'
                                  : 'border-white/[0.06] bg-[#101218] hover:border-white/20'
                              }`}
                            >
                              <span className="line-clamp-3 text-[10px] leading-snug text-white/90">
                                {clip.text}
                              </span>
                              <span className="text-[8.5px] text-white/40">{clip.time}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-1.5 text-left text-[10px] text-white/45">
                        4 items · click to copy
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => cyclePage(1)}
                      aria-label="Next notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <PageDots activeIndex={3} />
                </div>
              )}

              {/* 11. TO-DO LIST (Screenshot 155113: left 4/5 + pills, right 3 dark-green pill rows) */}
              {activeState === 'todo' && (
                <div className="px-3.5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between px-1 text-[11.5px]">
                    <div className="text-[13px] font-bold">
                      <span className="text-white">Todo</span>
                      <span className="text-[#22C55E]">List</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">{DEMO_CLOCK}</span>
                    </div>
                    <SoundWaveBars compact />
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cyclePage(-1)}
                      aria-label="Previous notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="grid flex-1 grid-cols-12 items-center gap-3 text-left">
                      {/* Left 4/5 Summary */}
                      <div className="col-span-5 flex flex-col justify-between">
                        <div className="text-[30px] font-bold leading-none text-white tabular-nums">
                          {todosChecked.filter(Boolean).length + 1}/5
                        </div>
                        <div className="mt-1 text-[11px] text-white/50">Task Done Today</div>
                        <div className="mt-3 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-medium text-white">
                            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-black">
                              <Plus className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                            <span>Add Task</span>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-medium text-white/90">
                            <Pencil className="h-2.5 w-2.5" />
                            <span>Edit Task</span>
                          </span>
                        </div>
                      </div>

                      {/* Right 3 Dark-Green Pill Rows */}
                      <div className="col-span-7 flex items-stretch gap-2">
                        <div className="flex flex-1 flex-col gap-1.5">
                          {['Revise the report', 'Reply to Dina', 'Post weekly update'].map(
                            (task, idx) => (
                              <button
                                key={task}
                                type="button"
                                onClick={() =>
                                  setTodosChecked((prev) =>
                                    prev.map((v, i) => (i === idx ? !v : v)),
                                  )
                                }
                                className={`flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[11.5px] transition-colors ${
                                  todosChecked[idx]
                                    ? 'bg-[#102918] hover:bg-[#14331E]'
                                    : 'bg-white/[0.07] hover:bg-white/[0.1]'
                                }`}
                              >
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                    todosChecked[idx]
                                      ? 'bg-[#22C55E] text-white'
                                      : 'border border-white/30'
                                  }`}
                                >
                                  {todosChecked[idx] && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                                </span>
                                <span
                                  className={
                                    todosChecked[idx]
                                      ? 'text-white/80 line-through decoration-white/60'
                                      : 'text-white'
                                  }
                                >
                                  {task}
                                </span>
                              </button>
                            ),
                          )}
                        </div>
                        <div className="my-1 w-[2.5px] rounded-full bg-white/25" aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  <PageDots activeIndex={4} />
                </div>
              )}

              {/* 12. WIDGETS (Screenshot 155125: THIS WEEK 7-day strip + circular BATTERY ring) */}
              {activeState === 'widgets' && (
                <div className="px-3.5 pt-2.5 pb-2.5">
                  <div className="flex items-center justify-between px-1 text-[11.5px]">
                    <span className="text-[13px] font-bold text-white">Widgets</span>
                    <div className="flex items-center gap-1.5 text-white/85">
                      <GreenBatteryRing size={13} />
                      <span>{DEMO_DATE_LABEL}</span>
                      <span className="font-bold text-white tabular-nums">15:51</span>
                    </div>
                    <SoundWaveBars compact />
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cyclePage(-1)}
                      aria-label="Previous notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>

                    <div className="grid flex-1 grid-cols-2 gap-2.5 text-left">
                      {/* Left Card: THIS WEEK */}
                      <div className="rounded-[14px] bg-[#121419] p-3">
                        <div className="text-[9.5px] font-semibold tracking-wider text-white/45 uppercase">
                          THIS WEEK
                        </div>
                        <div className="mt-2 grid grid-cols-7 gap-0.5 text-center text-[9px] tabular-nums">
                          {[
                            { d: 'M', n: '27', dot: '#38BDF8' },
                            { d: 'T', n: '28' },
                            { d: 'W', n: '29' },
                            { d: 'T', n: '30', active: true, dot: '#22C55E' },
                            { d: 'F', n: '31', dot: '#EF4444' },
                            { d: 'S', n: '1' },
                            { d: 'S', n: '2', dot: '#F59E0B' },
                          ].map((day, i) => (
                            <div key={i} className="flex flex-col items-center gap-0.5">
                              <span className="text-[8px] text-white/40">{day.d}</span>
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full text-[9.5px] ${
                                  day.active
                                    ? 'bg-[#0EA5E9] font-bold text-white'
                                    : 'text-white/80'
                                }`}
                              >
                                {day.n}
                              </span>
                              <span
                                className="h-[3.5px] w-[3.5px] rounded-full"
                                style={{ backgroundColor: day.dot ?? 'transparent' }}
                              />
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-white">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                          <span>3 tasks today</span>
                        </div>
                        <div className="mt-0.5 text-[9px] text-white/45">
                          Next: Weekly sync, 11:00
                        </div>
                      </div>

                      {/* Right Card: BATTERY with Circular Green Progress Ring */}
                      <div className="flex flex-col justify-between rounded-[14px] bg-[#121419] p-3">
                        <div className="text-[9.5px] font-semibold tracking-wider text-white/45 uppercase">
                          BATTERY
                        </div>
                        <div className="my-auto flex items-center gap-3.5 py-1">
                          <div className="relative flex h-[54px] w-[54px] shrink-0 items-center justify-center">
                            <svg viewBox="0 0 56 56" className="h-full w-full" aria-hidden="true">
                              <circle
                                cx="28"
                                cy="28"
                                r="22"
                                fill="none"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="5.5"
                              />
                              <circle
                                cx="28"
                                cy="28"
                                r="22"
                                fill="none"
                                stroke="#22C55E"
                                strokeWidth="5.5"
                                strokeLinecap="round"
                                strokeDasharray="113 139"
                                transform="rotate(-90 28 28)"
                              />
                            </svg>
                            <Zap className="absolute h-5 w-5 fill-white text-white" />
                          </div>
                          <div>
                            <div className="text-[20px] font-bold leading-none text-white tabular-nums">
                              82%
                            </div>
                            <div className="mt-1 text-[10.5px] font-medium text-[#22C55E]">
                              Charging
                            </div>
                            <div className="text-[9.5px] text-white/45">Plugged in</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => cyclePage(1)}
                      aria-label="Next notch page"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <PageDots activeIndex={6} />
                </div>
              )}

              {/* 13. HEADPHONES (Screenshot 155132) */}
              {activeState === 'headphones' && (
                <div className="flex items-center justify-between gap-3 px-4 py-3 text-left">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
                        <circle
                          cx="18"
                          cy="18"
                          r="13.5"
                          fill="none"
                          stroke="rgba(255,255,255,0.16)"
                          strokeWidth="4"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="13.5"
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray="60 85"
                          transform="rotate(-90 18 18)"
                        />
                      </svg>
                      <Bluetooth className="absolute h-3.5 w-3.5 text-white" />
                    </div>
                    <div>
                      <div className="text-[14px] font-bold leading-tight text-white">
                        AirBuds Pro
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-white/55 tabular-nums">
                        Connected · 70%
                      </div>
                    </div>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/10">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/60 bg-sky-500/15 text-white">
                      <Headphones className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              )}

              {/* 14. CHARGING (Screenshot 155138) */}
              {activeState === 'charging' && (
                <div className="flex items-center justify-between gap-3 px-5 py-3 text-left">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                      <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
                        <circle
                          cx="18"
                          cy="18"
                          r="13.5"
                          fill="none"
                          stroke="rgba(255,255,255,0.16)"
                          strokeWidth="4"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="13.5"
                          fill="none"
                          stroke="#22C55E"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray="60 85"
                          transform="rotate(-90 18 18)"
                        />
                      </svg>
                      <Zap className="absolute h-3.5 w-3.5 fill-white text-white" />
                    </div>
                    <div>
                      <div className="text-[14px] font-bold leading-tight text-white">Charging</div>
                      <div className="mt-0.5 text-[11.5px] text-white/55">Charger connected</div>
                    </div>
                  </div>
                  <span className="text-[22px] font-normal text-white tabular-nums">70%</span>
                </div>
              )}

              {/* 15. FOCUS DONE (EXACT MATCH TO USER SCREENSHOT) */}
              {activeState === 'focus-done' && (
                <div
                  data-testid="showcase-focus-done"
                  className="relative flex items-center justify-between gap-3 overflow-hidden px-4 py-3 text-left"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 46% 58% at 14% 105%, rgba(16, 185, 129, 0.24), transparent 72%), radial-gradient(ellipse 48% 60% at 86% 105%, rgba(22, 217, 243, 0.22), transparent 72%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px]"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(14,165,233,0.72) 0%, rgba(20,184,166,0.92) 52%, rgba(52,211,153,0.88) 100%)',
                    }}
                  />
                  <div className="relative z-10 flex min-w-0 items-center gap-3">
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full border border-[#10B981]/22"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-[4px] rounded-full border-[1.5px] border-[#10B981]/55"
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
                      <div className="truncate text-[14.5px] font-bold tracking-tight text-white">
                        Focus done
                      </div>
                      <div className="mt-0.5 truncate text-[11.5px] font-normal text-[#8E939D]">
                        Time for a 5 min break
                      </div>
                    </div>
                  </div>
                  <div className="relative z-10 flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelect('resting')}
                      aria-label="Dismiss focus alert preview"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#24262A] text-white transition-colors hover:bg-[#32353B]"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelect('focus')}
                      className="h-8 rounded-full px-4 text-[13px] font-semibold text-[#051B1E] shadow-[0_4px_16px_rgba(22,217,243,0.34)] transition-all hover:brightness-105"
                      style={{
                        background: 'linear-gradient(90deg, #16D9F3 0%, #2FE8A7 100%)',
                      }}
                    >
                      Break
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Inverted Concave Corner Fillet */}
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              className="shrink-0 -ml-[0.5px]"
            >
              <path d="M14 0 L0 0 L0 14 A14 14 0 0 1 14 0 Z" fill="#000000" />
            </svg>
          </div>
        </div>
      </div>

      {/* 14 INTERACTIVE STATE SELECTOR PILLS (2 ROWS) */}
      <div className="mx-auto mt-6 flex max-w-[1040px] flex-col items-center gap-2.5">
        <div
          role="tablist"
          aria-label="Notch preview states row 1"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {row1.map((item) => {
            const active = activeState === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`showcase-tab-${item.id}`}
                onClick={() => handleSelect(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 whitespace-nowrap ${
                  active
                    ? 'bg-white text-black shadow-[0_4px_18px_rgba(255,255,255,0.22)]'
                    : 'border border-white/[0.12] bg-transparent text-slate-300 hover:border-white/30 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label="Notch preview states row 2"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {row2.map((item) => {
            const active = activeState === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`showcase-tab-${item.id}`}
                onClick={() => handleSelect(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 whitespace-nowrap ${
                  active
                    ? 'bg-white text-black shadow-[0_4px_18px_rgba(255,255,255,0.22)]'
                    : 'border border-white/[0.12] bg-transparent text-slate-300 hover:border-white/30 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p
          data-testid="showcase-caption"
          className="mt-2 min-h-[22px] max-w-xl text-center text-[13px] text-slate-400"
        >
          {activeMeta.caption}
        </p>
      </div>
    </section>
  );
};
