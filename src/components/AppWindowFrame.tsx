import React from 'react';
import {
  Clock,
  Code2,
  Droplets,
  FolderOpen,
  Globe,
  MessageCircle,
  Minus,
  Moon,
  Music2,
  Pause,
  Play,
  Plus,
  SkipForward,
  Terminal,
  X,
} from 'lucide-react';
import {
  IslandMode,
  Language,
  MediaTrack,
  WindowAppId,
  WindowAppTab,
} from '../types/island';
import { Translations } from '../i18n/translations';

interface AppWindowFrameProps {
  tabs: WindowAppTab[];
  activeTabId: string | null;
  lang: Language;
  t: Translations;
  accentColor: string;
  track: MediaTrack;
  isPlaying: boolean;
  onSelectTab: (id: string) => void;
  onAddTab: () => void;
  onCloseTab: (id: string) => void;
  onMinimizeWindow: () => void;
  onCloseAllWindow: () => void;
  onTriggerIslandMode: (mode: IslandMode, expand?: boolean) => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
}

function getAppIcon(appId: WindowAppId) {
  switch (appId) {
    case 'vscode':
      return <Code2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />;
    case 'terminal':
      return <Terminal className="h-3.5 w-3.5 shrink-0 text-emerald-400" />;
    case 'spotify':
      return <Music2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />;
    case 'browser':
    default:
      return <Globe className="h-3.5 w-3.5 shrink-0 text-sky-300" />;
  }
}

export const AppWindowFrame: React.FC<AppWindowFrameProps> = ({
  tabs,
  activeTabId,
  lang,
  t,
  accentColor,
  track,
  isPlaying,
  onSelectTab,
  onAddTab,
  onCloseTab,
  onMinimizeWindow,
  onCloseAllWindow,
  onTriggerIslandMode,
  onTogglePlay,
  onNextTrack,
}) => {
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  if (!activeTab) return null;

  return (
    <div
      dir="ltr"
      data-testid="open-app-window"
      className="absolute inset-x-0 top-0 bottom-12 z-20 flex flex-col overflow-hidden bg-[#0E1015] text-slate-100"
    >
      {/* PURE BLACK TOP TITLEBAR STRIP ("الحته السودا الي فوق دي") WITH [TAB ×] | [+] AND INTEGRATED NOTCH SPACE */}
      <div className="flex h-[42px] shrink-0 items-center justify-between border-b border-white/10 bg-[#050507] px-3">
        {/* Left Cluster: Active/Open Tabs with × | + */}
        <div className="flex min-w-0 max-w-[38%] sm:max-w-[40%] items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                className={`group flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1D1E22] text-white ring-1 ring-white/12'
                    : 'text-slate-400 hover:bg-white/6 hover:text-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className="flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none"
                >
                  {getAppIcon(tab.appId)}
                  <span className="max-w-[96px] truncate">{tab.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCloseTab(tab.id)}
                  aria-label={`Close ${tab.title}`}
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-md text-slate-300 hover:bg-white/15 hover:text-white transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          {/* Crisp Vertical Divider | */}
          <span
            aria-hidden="true"
            className="mx-1 h-4 w-[2px] shrink-0 rounded-full bg-[#7A7B80]/80"
          />

          {/* Circular New Tab + Button */}
          <button
            type="button"
            onClick={onAddTab}
            aria-label={t.newAppTabLabel}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3A3B3F] text-white transition-colors hover:bg-[#525358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Center Spacer: Reserved for the Black Dynamic Island Notch fused into top edge */}
        <div className="w-[236px] shrink-0" aria-hidden="true" />

        {/* Right Cluster: Windows 11 Minimize & Close Window Controls */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onMinimizeWindow}
            aria-label={t.minimizeAppWindow}
            className="flex h-7 w-8 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onCloseAllWindow}
            aria-label={t.closeAppWindowBtn}
            className="flex h-7 w-8 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-rose-500/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* APPLICATION BODY */}
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="flex flex-1 flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#111319] to-[#0B0D13] p-5"
      >
        {activeTab.contextMessage && (
          <div
            data-testid="app-notification-context"
            className="mb-3 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
              <MessageCircle className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold text-emerald-300">
                {activeTab.contextSender || 'Messages'}
              </div>
              <div className="truncate text-xs text-white">
                {activeTab.contextMessage}
              </div>
            </div>
          </div>
        )}
        {activeTab.appId === 'browser' && (
          <div className="space-y-4">
            <div
              dir="ltr"
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#191B22] px-3.5 py-2 text-xs text-slate-300"
            >
              <Globe className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span className="truncate font-mono">
                https://winisland.local/desktop-dock
              </span>
            </div>

            <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
              <div className="text-sm font-semibold text-white">
                {lang === 'ar'
                  ? 'وضع التطبيق المفتوح مع الشريط الأسود العلوي'
                  : 'Open App Mode with Integrated Black Top Notch'}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {t.appModeHint}
              </p>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => onTriggerIslandMode('music', true)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
                >
                  <Music2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="truncate">{t.modeMusic}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerIslandMode('timer', true)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
                >
                  <Clock className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="truncate">{t.modeTimer}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerIslandMode('prayer', true)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
                >
                  <Moon className="h-4 w-4 text-indigo-300 shrink-0" />
                  <span className="truncate">{t.modePrayer}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerIslandMode('shelf', true)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
                >
                  <FolderOpen className="h-4 w-4 text-sky-400 shrink-0" />
                  <span className="truncate">{t.modeShelf}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab.appId === 'vscode' && (
          <div
            dir="ltr"
            className="flex flex-1 flex-col justify-between rounded-xl border border-white/10 bg-[#0D1017] p-4 font-mono text-xs"
          >
            <div className="space-y-1.5 text-slate-300 leading-relaxed">
              <div className="text-slate-500">// WinIsland.ps1 — Top Notch Docking Config</div>
              <div>
                <span className="text-sky-400">$window.Top</span> ={' '}
                <span className="text-amber-300">0</span>;
              </div>
              <div>
                <span className="text-sky-400">$islandShell.Background</span> ={' '}
                <span className="text-emerald-400">&quot;#050507&quot;</span>;
              </div>
              <div>
                <span className="text-sky-400">$islandShell.Accent</span> ={' '}
                <span className="text-emerald-400">&quot;{accentColor}&quot;</span>;
              </div>
              <div>
                <span className="text-sky-400">$islandShell.Placement</span> ={' '}
                <span className="text-emerald-400">&quot;TopEdgeNotch&quot;</span>;
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-[11px] text-slate-400">
                PowerShell WPF · Ready
              </span>
              <button
                type="button"
                onClick={() => onTriggerIslandMode('timer', true)}
                className="rounded-lg bg-sky-500/20 px-3 py-1.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/30"
              >
                {lang === 'ar' ? 'فتح مؤقت التركيز' : 'Open Focus Timer'}
              </button>
            </div>
          </div>
        )}

        {activeTab.appId === 'terminal' && (
          <div
            dir="ltr"
            className="flex flex-1 flex-col justify-between rounded-xl border border-white/10 bg-[#08090C] p-4 font-mono text-xs text-slate-200"
          >
            <div className="space-y-2">
              <div className="text-slate-400">Windows PowerShell — WinIsland Shell</div>
              <div>
                <span className="text-emerald-400">PS C:\Users\Dev&gt;</span> .\WindowsDynamicIsland.ps1 --dock top-notch
              </div>
              <div className="text-sky-400">
                [OK] Dynamic Island docked into top black bar (height: 38px)
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => onTriggerIslandMode('widgets', true)}
                className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] hover:bg-white/10"
              >
                System Widgets
              </button>
              <button
                type="button"
                onClick={() => onTriggerIslandMode('water', true)}
                className="flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] hover:bg-white/10"
              >
                <Droplets className="h-3 w-3 text-sky-400" />
                <span>Water Tracker</span>
              </button>
            </div>
          </div>
        )}

        {activeTab.appId === 'spotify' && (
          <div
            dir="ltr"
            className="flex flex-1 items-center justify-between gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-[#181B24] to-[#0D1017] p-5"
          >
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={track.coverUrl}
                alt={track.title}
                className="h-20 w-20 rounded-xl object-cover shadow-lg shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  Spotify Desktop · Synced with Island
                </div>
                <div className="mt-1 truncate text-lg font-bold text-white">
                  {track.title}
                </div>
                <div className="truncate text-xs text-slate-400">
                  {track.artist} · {track.album}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? t.mediaPause : t.mediaPlay}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-slate-950 hover:bg-emerald-300"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current translate-x-0.5" />}
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                aria-label={t.mediaNext}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
