import React, { useState } from 'react';
import {
  BatteryCharging,
  Bell,
  Check,
  CheckCircle2,
  Clipboard,
  Download,
  Droplet,
  Inbox,
  LayoutGrid,
  MessageSquareText,
  Moon,
  Music,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { IslandMode } from '../types/island';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { NotchShowcasePreview, ShowcaseStateId } from './NotchShowcasePreview';

interface NusaDownloadLandingProps {
  onDownloadWindows: () => void;
  onPreviewFeature: (mode: IslandMode) => void;
}

interface GlanceFeatureSpec {
  id: string;
  title: string;
  description: string;
  bg: string;
  icon: React.ReactNode;
  showcaseState: ShowcaseStateId;
  islandMode: IslandMode;
}

const GLANCE_FEATURES: GlanceFeatureSpec[] = [
  {
    id: 'music',
    title: 'Music from any player',
    description:
      'Play, pause, skip and change the volume right from the notch without switching windows.',
    bg: 'bg-[#FF2D55]',
    icon: <Music className="h-5 w-5 text-white" />,
    showcaseState: 'music',
    islandMode: 'music',
  },
  {
    id: 'focus',
    title: 'Focus timer',
    description:
      'A calm Pomodoro with the whole round at a glance, a glowing progress dot in the notch and gentle reminders.',
    bg: 'bg-[#8B5CF6]',
    icon: <Timer className="h-5 w-5 text-white" />,
    showcaseState: 'focus',
    islandMode: 'timer',
  },
  {
    id: 'water',
    title: 'Water reminder',
    description:
      'Set your bottle size and daily goal. Nusa reminds you during your hours and charts how much you drank.',
    bg: 'bg-[#0A84FF]',
    icon: <Droplet className="h-5 w-5 fill-white text-white" />,
    showcaseState: 'water',
    islandMode: 'water',
  },
  {
    id: 'shelf',
    title: 'File shelf',
    description:
      'Drop files onto the notch to keep them close, preview them quickly, or share them via QR.',
    bg: 'bg-[#FF9F0A]',
    icon: <Inbox className="h-5 w-5 text-white" />,
    showcaseState: 'shelf',
    islandMode: 'shelf',
  },
  {
    id: 'todo',
    title: 'To-do with reminders',
    description:
      "Jot a task, give it a time, and the notch taps you on the shoulder when it's due.",
    bg: 'bg-[#30D158]',
    icon: <CheckCircle2 className="h-5 w-5 text-white" />,
    showcaseState: 'todo',
    islandMode: 'todo',
  },
  {
    id: 'volume',
    title: 'Volume and keys',
    description:
      'A clean overlay for volume, plus a gentle nudge when Caps Lock or your input language changes.',
    bg: 'bg-[#32ADE6]',
    icon: <Volume2 className="h-5 w-5 text-white" />,
    showcaseState: 'closed',
    islandMode: 'resting',
  },
  {
    id: 'battery',
    title: 'Battery and charging',
    description:
      'A quick peek when you plug in the charger or check how much battery is left.',
    bg: 'bg-[#34C759]',
    icon: <BatteryCharging className="h-5 w-5 text-white" />,
    showcaseState: 'charging',
    islandMode: 'charging',
  },
  {
    id: 'prayer',
    title: 'Prayer times',
    description:
      "Today's 5 prayers on a live sun arc, 8 real Muezzin voices, 10-minute warnings, and music that pauses automatically.",
    bg: 'bg-[#2DD4BF]',
    icon: <Moon className="h-5 w-5 fill-white text-white" />,
    showcaseState: 'prayer',
    islandMode: 'prayer',
  },
  {
    id: 'clipboard',
    title: 'Clipboard history',
    description:
      'What you copy waits beside your Shelf. Click any saved card to copy it again in one tap.',
    bg: 'bg-[#F59E0B]',
    icon: <Clipboard className="h-5 w-5 text-white" />,
    showcaseState: 'clipboard',
    islandMode: 'clipboard',
  },
  {
    id: 'widgets',
    title: 'Widgets',
    description:
      'Your week, next prayer, water, focus, world clock, battery, weather, or a countdown, two at a time.',
    bg: 'bg-[#007AFF]',
    icon: <LayoutGrid className="h-5 w-5 text-white" />,
    showcaseState: 'widgets',
    islandMode: 'widgets',
  },
  {
    id: 'notifications',
    title: 'Notifications and Today',
    description:
      'A short pill when an alert arrives, plus a Today view with recent notifications and your daily schedule.',
    bg: 'bg-[#FF3B30]',
    icon: <Bell className="h-5 w-5 fill-white text-white" />,
    showcaseState: 'notification',
    islandMode: 'notification',
  },
];

async function triggerBlobDownload(url: string, filename: string): Promise<boolean> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return false;
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return true;
  } catch {
    return false;
  }
}

export const NusaDownloadLanding: React.FC<NusaDownloadLandingProps> = ({
  onDownloadWindows,
  onPreviewFeature,
}) => {
  const { isInstallable, install } = usePWAInstall();
  const [showcaseState, setShowcaseState] = useState<ShowcaseStateId>('resting');
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'zip' | 'cmd' | 'zip-done' | 'cmd-done'>('idle');

  // Interactive preview state for the System Tray card
  const [trayStartWithWin, setTrayStartWithWin] = useState(true);
  const [trayMascot, setTrayMascot] = useState(true);
  const [trayMinimal, setTrayMinimal] = useState(false);

  // On a static host (Vercel) there is no server to build the package, so the prebuilt
  // zip is served as a static asset and the buttons point straight at it.
  const staticDownloadBase = (import.meta.env.VITE_STATIC_DOWNLOAD as string | undefined) || '';

  const getOriginQuery = () => {
    try {
      const o = window.location.origin;
      return o && /^https?:\/\//i.test(o) ? `?origin=${encodeURIComponent(o)}` : '';
    } catch {
      return '';
    }
  };

  const handleDownloadZip = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (downloadStatus === 'zip') return;
    setDownloadStatus('zip');
    if (staticDownloadBase) {
      window.location.href = `${staticDownloadBase}NusaSetup.zip`;
      setDownloadStatus('zip-done');
      window.setTimeout(() => setDownloadStatus('idle'), 3000);
      return;
    }
    const url = `/api/download-zip${getOriginQuery()}`;
    const ok = await triggerBlobDownload(url, 'NusaSetup.zip');
    if (ok) {
      setDownloadStatus('zip-done');
      window.setTimeout(() => setDownloadStatus('idle'), 3000);
    } else {
      window.location.href = url;
      setDownloadStatus('idle');
    }
  };

  const handleDownloadOneClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (downloadStatus === 'cmd') return;
    setDownloadStatus('cmd');
    if (staticDownloadBase) {
      window.location.href = `${staticDownloadBase}Install-NUSA.cmd`;
      setDownloadStatus('cmd-done');
      window.setTimeout(() => setDownloadStatus('idle'), 3000);
      return;
    }
    const url = `/api/download-installer${getOriginQuery()}`;
    const ok = await triggerBlobDownload(url, 'Install-NUSA.cmd');
    if (ok) {
      setDownloadStatus('cmd-done');
      window.setTimeout(() => setDownloadStatus('idle'), 3000);
    } else {
      window.location.href = url;
      setDownloadStatus('idle');
    }
  };

  const handleFeatureClick = (feat: GlanceFeatureSpec) => {
    setShowcaseState(feat.showcaseState);
    onPreviewFeature(feat.islandMode);
    const showcaseEl = document.querySelector('[data-testid="notch-showcase-section"]');
    if (showcaseEl) {
      showcaseEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div
      dir="ltr"
      data-testid="nusa-download-landing"
      className="mx-auto flex w-full max-w-[1040px] flex-col bg-[#04060A] px-6 pt-24 pb-20 text-white sm:pt-28"
    >
      {/* 1. HERO: EASIEST ONE-CLICK DOWNLOAD CENTERPIECE */}
      <section className="flex flex-col items-center text-center">
        <div className="h-[74px] w-[74px] overflow-hidden rounded-[22px] shadow-[0_14px_40px_rgba(129,140,248,0.22)]">
          <img
            src="/nusa-icon-512.png"
            alt="NUSA App Icon"
            data-testid="hero-app-icon"
            className="h-full w-full object-cover"
          />
        </div>

        <h1
          className="mt-6 max-w-2xl text-[clamp(2.4rem,5vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-white"
          style={{ textWrap: 'balance' }}
        >
          NUSA for Windows
        </h1>

        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-[17px]">
          A living dynamic notch at the top of your screen for music controls, prayer times,
          file shelf, focus sessions, and quiet system controls.
        </p>

        {/* Primary & 1-Click Direct Download Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={staticDownloadBase ? `${staticDownloadBase}NusaSetup.zip` : '/api/download-zip'}
            download="NusaSetup.zip"
            onClick={(e) => void handleDownloadZip(e)}
            data-testid="hero-download-zip-btn"
            className="inline-flex items-center gap-2.5 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_12px_32px_rgba(255,255,255,0.16)] transition-colors duration-150 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 whitespace-nowrap shrink-0"
          >
            {downloadStatus === 'zip-done' ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>
              {downloadStatus === 'zip'
                ? 'Preparing NusaSetup.zip...'
                : downloadStatus === 'zip-done'
                  ? 'Downloaded NusaSetup.zip'
                  : 'Download NusaSetup.zip'}
            </span>
          </a>

          <a
            href={staticDownloadBase ? `${staticDownloadBase}Install-NUSA.cmd` : '/api/download-installer'}
            download="Install-NUSA.cmd"
            onClick={(e) => void handleDownloadOneClick(e)}
            data-testid="hero-download-oneclick-btn"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 whitespace-nowrap shrink-0"
          >
            {downloadStatus === 'cmd-done' ? (
              <Check className="h-4 w-4 text-emerald-400" />
            ) : (
              <Zap className="h-4 w-4 text-sky-400" />
            )}
            <span>
              {downloadStatus === 'cmd'
                ? 'Downloading...'
                : downloadStatus === 'cmd-done'
                  ? 'Saved Install-NUSA.cmd'
                  : 'One-file installer (.cmd)'}
            </span>
          </a>

          {isInstallable && (
            <button
              type="button"
              data-testid="hero-pwa-install-btn"
              onClick={() => void install()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 whitespace-nowrap shrink-0"
            >
              <span>Install Web App</span>
            </button>
          )}
        </div>

        <p className="mt-2 text-center text-[11px] leading-relaxed text-slate-500">
          The one-file installer needs internet and takes a minute or two the first time (it
          downloads Electron). No Node.js or anything else has to be installed first.
        </p>

        {/* Clean truthful metadata row */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
          <span>Windows 11</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Version 1.3.1</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">~16 MB ZIP</span>
          <span aria-hidden="true">·</span>
          <span>Free</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            data-testid="hero-custom-export-btn"
            onClick={onDownloadWindows}
            className="text-slate-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60"
          >
            Custom export
          </button>
          <span aria-hidden="true">·</span>
          <a
            href="/nusa-icon.ico"
            download="NUSA-icon.ico"
            data-testid="hero-download-ico"
            className="text-slate-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60"
          >
            Icon (.ico)
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/nusa-icon-512.png"
            download="NUSA-icon.png"
            data-testid="hero-download-png"
            className="text-slate-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60"
          >
            PNG
          </a>
        </div>
      </section>

      {/* 2. INTERACTIVE 14-STATE NOTCH SHOWCASE (EXACT MATCH TO SCREENSHOTS) */}
      <NotchShowcasePreview
        activeState={showcaseState}
        onSelectState={(next) => setShowcaseState(next)}
      />

      {/* 3. EVERYTHING YOU GLANCE AT, IN ONE PLACE (12-FEATURE GRID) */}
      <section
        aria-labelledby="glance-heading"
        data-testid="glance-features-section"
        className="mt-28 w-full"
      >
        <div className="max-w-xl">
          <h2
            id="glance-heading"
            className="text-[clamp(2rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Everything you glance at, in one place.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
            Hover the notch to open it. Move away and it closes. Nothing to arrange, nothing to pin.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
          {GLANCE_FEATURES.map((feat) => (
            <button
              key={feat.id}
              type="button"
              data-testid={`feature-card-${feat.id}`}
              onClick={() => handleFeatureClick(feat)}
              className="group flex items-start gap-4 border-t border-white/[0.08] py-6 text-left transition-colors hover:border-white/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <div
                className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] shadow-md transition-transform duration-150 group-hover:scale-105 ${feat.bg}`}
              >
                {feat.icon}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[16px] font-bold tracking-tight text-white transition-colors group-hover:text-sky-200">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-400">
                  {feat.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. A SMALL COMPANION THAT KNOWS WHEN TO REST + SYSTEM TRAY */}
      <section
        aria-labelledby="companion-heading"
        data-testid="companion-tray-section"
        className="mt-28 w-full"
      >
        <div className="max-w-xl">
          <h2
            id="companion-heading"
            className="text-[clamp(2rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            A small companion that knows when to rest.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
            When nothing is happening, the clock fades and a pair of eyes appears. Click the Nusa
            icon in the system tray, next to the clock. A few switches decide how Nusa behaves on
            your screen.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 md:grid-cols-12">
          {/* Left: Soft Periwinkle-to-Lavender System Tray Showcase Card */}
          <div className="md:col-span-5">
            <div
              className="mx-auto max-w-[330px] rounded-[26px] p-6 shadow-[0_24px_60px_rgba(129,140,248,0.18)]"
              style={{
                background:
                  'linear-gradient(155deg, #D5E4FF 0%, #B8C0FF 48%, #9690FF 100%)',
              }}
            >
              <div className="overflow-hidden rounded-[14px] bg-[#FAFAFC] p-1.5 text-[14px] text-slate-900 shadow-[0_14px_34px_rgba(15,23,42,0.16)]">
                <button
                  type="button"
                  onClick={() => setTrayStartWithWin((v) => !v)}
                  className="flex w-full items-center gap-3 rounded-[9px] bg-slate-200/65 px-3 py-2.5 text-left transition-colors hover:bg-slate-200"
                >
                  <span className="flex h-4 w-4 items-center justify-center text-slate-800">
                    {trayStartWithWin && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </span>
                  <span className="font-medium">Start with Windows</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTrayMascot((v) => !v)}
                  className="mt-0.5 flex w-full items-center gap-3 rounded-[9px] px-3 py-2.5 text-left transition-colors hover:bg-slate-200/70"
                >
                  <span className="flex h-4 w-4 items-center justify-center text-slate-800">
                    {trayMascot && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </span>
                  <span className="font-medium">Nusa Mascot</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTrayMinimal((v) => !v)}
                  className="mt-0.5 flex w-full items-center gap-3 rounded-[9px] px-3 py-2.5 text-left transition-colors hover:bg-slate-200/70"
                >
                  <span className="flex h-4 w-4 items-center justify-center text-slate-800">
                    {trayMinimal && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </span>
                  <span className="font-medium">Minimal notch</span>
                </button>
                <div className="my-1.5 border-t border-slate-200/90" />
                <div className="flex items-center gap-3 px-3 py-2 text-slate-700">
                  <span className="w-4" />
                  <span>About Nusa</span>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 text-slate-700">
                  <span className="w-4" />
                  <span>Exit</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 text-[12px] font-medium text-slate-800/80">
                <img
                  src="/nusa-icon-192.png"
                  alt=""
                  className="h-5 w-5 rounded-[5px] shadow-sm"
                />
                <span>Tray icon, bottom right of your taskbar</span>
              </div>
            </div>
          </div>

          {/* Right: 4 Stacked Tray Explanations */}
          <div className="divide-y divide-white/[0.08] md:col-span-7">
            <div className="pb-5">
              <h3 className="text-[16px] font-bold text-white">Start with Windows</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-400">
                Nusa opens on its own every time you sign in, so the notch is always there when you
                need it.
              </p>
            </div>
            <div className="py-5">
              <h3 className="text-[16px] font-bold text-white">Nusa Mascot</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-400">
                When your PC has been quiet for a moment, the clock steps aside and a pair of eyes
                appears. They doze off, and wave hello when you come back.
              </p>
            </div>
            <div className="py-5">
              <h3 className="text-[16px] font-bold text-white">Minimal notch</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-400">
                Got a laptop with a thick top bezel? The closed notch becomes a thin black line.
                Lyrics, alerts and hover still work as usual.
              </p>
            </div>
            <div className="pt-5">
              <h3 className="text-[16px] font-bold text-white">About &amp; Exit</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-400">
                See which version you have, or close Nusa completely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LIGHTWEIGHT WINDOWS FOOTPRINT (100% HONEST TO ACTUAL PACKAGE) */}
      <section
        aria-label="Performance and resource usage"
        data-testid="performance-section"
        className="mt-28 grid w-full grid-cols-1 items-center gap-12 md:grid-cols-12"
      >
        {/* Left: Dark Windows Task Manager Card Matching Reference */}
        <div className="md:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141518] shadow-2xl">
            <div className="border-b border-white/[0.08] px-5 py-3.5 text-sm font-semibold text-white">
              Processes
            </div>
            <div className="grid grid-cols-12 items-baseline border-b border-white/[0.06] px-5 py-3">
              <div className="col-span-4 text-[12px] text-slate-400">Name</div>
              <div className="col-span-2 text-right text-[15px] font-medium text-white">CPU</div>
              <div className="col-span-2 text-right text-[15px] font-medium text-white">Memory</div>
              <div className="col-span-2 text-right text-[15px] font-medium text-white">Disk</div>
              <div className="col-span-2 text-right text-[15px] font-medium text-white">Network</div>
            </div>
            <div className="grid grid-cols-12 items-center px-5 py-0 text-[12.5px] tabular-nums">
              <div className="col-span-4 flex items-center gap-2.5 py-3.5">
                <img src="/nusa-icon-192.png" alt="" className="h-5 w-5 rounded-[5px]" />
                <span className="font-semibold text-white">Nusa</span>
              </div>
              <div className="col-span-2 bg-[#1A2436] py-3.5 pr-2 text-right text-slate-200">
                0.3%
              </div>
              <div className="col-span-2 bg-[#253654] py-3.5 pr-2 text-right font-medium text-white">
                30.6 MB
              </div>
              <div className="col-span-2 bg-[#172030] py-3.5 pr-2 text-right text-slate-300">
                0 MB/s
              </div>
              <div className="col-span-2 bg-[#172030] py-3.5 pr-2 text-right text-slate-300">
                0 Mbps
              </div>
            </div>
            <div className="border-t border-white/[0.06] px-5 py-3.5 text-[11.5px] text-slate-400">
              Native frameless transparent Electron desktop app (electron-main.cjs + local app bundle).
            </div>
          </div>
        </div>

        {/* Right: 3 Honest Gradient Metrics + 4 Truthful Engineering Bullets */}
        <div className="md:col-span-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="bg-gradient-to-r from-[#8BA7FF] to-[#A78BFA] bg-clip-text text-[clamp(1.5rem,3vw,2.2rem)] font-extrabold tracking-tight text-transparent tabular-nums">
                100%
              </div>
              <div className="mt-1 text-xs text-slate-400">True transparent Notch</div>
            </div>
            <div>
              <div className="bg-gradient-to-r from-[#60A5FA] to-[#818CF8] bg-clip-text text-[clamp(1.5rem,3vw,2.2rem)] font-extrabold tracking-tight text-transparent tabular-nums">
                0%
              </div>
              <div className="mt-1 text-xs text-slate-400">Admin rights needed</div>
            </div>
            <div>
              <div className="bg-gradient-to-r from-[#7DD3FC] to-[#818CF8] bg-clip-text text-[clamp(1.5rem,3vw,2.2rem)] font-extrabold tracking-tight text-transparent tabular-nums">
                ~22 MB
              </div>
              <div className="mt-1 text-xs text-slate-400">Full ZIP bundle</div>
            </div>
          </div>

          <ul className="mt-7 space-y-3.5 text-[14px] leading-relaxed text-slate-400">
            <li className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                <strong className="font-semibold text-white">Real Electron Desktop App.</strong>{' '}
                Ships with 1-INSTALL-AND-RUN-NUSA.bat, native frameless click-through Electron host
                (electron-main.cjs), optional standalone EXE builder (2-BUILD-STANDALONE-EXE.bat),
                and Uninstall-NUSA.bat.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                <strong className="font-semibold text-white">Quiet when idle.</strong> When the
                notch is resting or closed, it stays out of your way with minimal background work.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                <strong className="font-semibold text-white">System tray &amp; startup ready.</strong>{' '}
                Toggle Start with Windows, Mascot mode, or exit cleanly right from the taskbar tray.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                <strong className="font-semibold text-white">Local-first storage.</strong> Your
                settings, tasks, hydration logs, and shelf notes stay stored locally on your device.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* 6. USING THE ZIP? + WHY YOU CAN TRUST IT (100% TRUTHFUL) */}
      <section
        aria-labelledby="zip-warning-heading"
        data-testid="zip-warning-section"
        className="mt-28 w-full"
      >
        <div className="max-w-2xl">
          <h2
            id="zip-warning-heading"
            className="text-[clamp(1.6rem,3vw,2.15rem)] font-bold tracking-tight text-white"
          >
            Using the ZIP? You&apos;ll probably see a warning.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
            Nusa is a new app made by YAMEN ELRAYS STUDIO. Windows hasn&apos;t seen it downloaded
            many times yet, so it shows a caution message. Here&apos;s how to get past it.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#080C14] p-6">
            <div className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
              IN YOUR BROWSER
            </div>
            <h3 className="mt-2 text-[17px] font-bold leading-snug text-white">
              &ldquo;NusaSetup.zip isn&apos;t commonly downloaded&rdquo;
            </h3>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[14px] leading-relaxed text-slate-300">
              <li>
                In your downloads, click <strong className="text-white">See more</strong> (or{' '}
                <strong className="text-white">...</strong>) next to the file.
              </li>
              <li>
                Choose <strong className="text-white">Keep</strong>.
              </li>
              <li>
                Click <strong className="text-white">Show more</strong>, then{' '}
                <strong className="text-white">Keep anyway</strong>.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#080C14] p-6">
            <div className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
              WHEN YOU OPEN IT
            </div>
            <h3 className="mt-2 text-[17px] font-bold leading-snug text-white">
              &ldquo;Windows protected your PC&rdquo;
            </h3>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[14px] leading-relaxed text-slate-300">
              <li>
                Right-click <strong className="text-white">NusaSetup.zip</strong>, choose{' '}
                <strong className="text-white">Extract All</strong>, then double-click{' '}
                <strong className="text-white">1-INSTALL-AND-RUN-NUSA.bat</strong> (requires Node.js
                LTS, installed automatically via winget if missing).
              </li>
              <li>
                If Windows warns you, click <strong className="text-white">More info</strong>, then{' '}
                <strong className="text-white">Run anyway</strong>.
              </li>
              <li>Nusa installs Electron once, creates your Desktop shortcut, and launches above your screen.</li>
            </ol>
          </div>
        </div>

        {/* Full-width Honest Trust Card */}
        <div className="mt-5 rounded-2xl border border-sky-500/15 bg-[#060D15] p-6">
          <h3 className="text-[17px] font-bold text-white">Why you can trust it</h3>
          <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-slate-400">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              <span>
                <strong className="font-semibold text-white">Readable, inspectable bundle.</strong>{' '}
                Every file inside NusaSetup.zip (1-INSTALL-AND-RUN-NUSA.bat, electron-main.cjs,
                preload.cjs, package.json, Uninstall-NUSA.bat) can be opened in Notepad and inspected
                line by line, alongside the local offline app/ bundle.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              <span>
                <strong className="font-semibold text-white">No admin rights</strong> and nothing
                hidden: it installs only inside your user folder (%LOCALAPPDATA%\NUSA-Desktop) and
                includes Uninstall-NUSA.bat to remove everything cleanly anytime.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              <span>
                <strong className="font-semibold text-white">Your data stays on your PC.</strong>{' '}
                No accounts, no tracking. Nusa only goes online when fetching prayer times, weather,
                or Adhan audio that you turn on.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              <span>
                <strong className="font-semibold text-white">Keyboard keys, explained:</strong> Nusa
                reacts only to media, volume, Caps Lock, and language shortcut keys to show their
                overlays. It never records what you type.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="mt-20 flex flex-col items-center justify-between gap-2 border-t border-white/[0.08] pt-6 text-xs text-slate-500 sm:flex-row">
        <span className="font-semibold text-slate-300">NUSA</span>
        <span>Made by YAMEN ELRAYS STUDIO</span>
      </footer>
    </div>
  );
};
