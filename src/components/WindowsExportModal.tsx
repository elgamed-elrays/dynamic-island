import React, { useState } from 'react';
import { Check, Copy, Download, Maximize2, Power, Terminal, X } from 'lucide-react';
import { IslandConfig, IslandSettings, Language } from '../types/island';
import { Translations } from '../i18n/translations';
import {
  generateElectronStarter,
  generateWindowsAppModeCmd,
  generateWindowsPowerShellScript,
} from '../utils/islandLogic';

interface WindowsExportModalProps {
  open: boolean;
  config: IslandConfig;
  settings: IslandSettings;
  lang: Language;
  t: Translations;
  onUpdateSettings: (patch: Partial<IslandSettings>) => void;
  onEnterNotchOnly?: () => void;
  onClose: () => void;
}

export const WindowsExportModal: React.FC<WindowsExportModalProps> = ({
  open,
  config,
  settings,
  lang,
  t,
  onUpdateSettings,
  onEnterNotchOnly,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'ps' | 'cmd' | 'electron'>('ps');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const isAr = lang === 'ar';
  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const notchOnlyUrl = `${originUrl}/?notch=1`;
  const electronUrl = `${originUrl}/?notch=1&transparent=1`;

  const psScript = generateWindowsPowerShellScript(config, {
    startWithWindows: settings.startWithWindows,
    mascotEnabled: settings.mascotEnabled,
    openTrigger: settings.openTrigger,
  });
  const cmdScript = generateWindowsAppModeCmd({
    appUrl: notchOnlyUrl,
    startWithWindows: settings.startWithWindows,
  });
  const electronCode = generateElectronStarter(config, {
    startWithWindows: settings.startWithWindows,
    appUrl: electronUrl,
  });

  const activeCode =
    activeTab === 'ps'
      ? psScript
      : activeTab === 'cmd'
        ? cmdScript
        : electronCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permissions error
    }
  };

  const handleDownload = () => {
    const filename =
      activeTab === 'ps'
        ? 'WinIsland-Notch.ps1'
        : activeTab === 'cmd'
          ? 'WinIsland-Notch.cmd'
          : 'main.js';
    const blob = new Blob([activeCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      data-testid="windows-export-modal"
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0F1623] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 overflow-hidden rounded-[24%] shadow-md">
              <img
                src="/assets/aistudio/image_8d711d48.png"
                alt="NUSA Icon"
                className="h-full w-full object-cover object-center scale-[1.16]"
              />
            </span>
            <div>
              <h2 id="export-modal-title" className="text-lg font-semibold text-white">
                {isAr ? 'تنزيل النوتش فقط لويندوز (Tray + تشغيل تلقائي)' : t.exportModalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {isAr
                  ? 'يشتغل أعلى الشاشة كنوتش مستقل فقط مع أيقونة في شريط المهام الجانبي (Tray) ويفتح تلقائياً مع الكمبيوتر حسب إذن الإعدادات.'
                  : 'Runs ONLY the top-center Notch with a Windows System Tray icon and optional auto-start on boot.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.exportClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {/* Tray + Startup Permission Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F2430] border border-white/10">
                <span className="inline-flex h-7 w-7 overflow-hidden rounded-[24%]">
                  <img
                    src="/assets/aistudio/image_8d711d48.png"
                    alt="NUSA System Tray preview"
                    className="h-full w-full object-cover object-center scale-[1.16]"
                  />
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Power className="h-3.5 w-3.5 text-emerald-400" />
                  <span>
                    {isAr
                      ? 'التشغيل تلقائياً مع فتح الكمبيوتر (إذن الإعدادات)'
                      : 'Start automatically on Windows boot (Settings permission)'}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {settings.startWithWindows
                    ? isAr
                      ? 'مُفعّل: عند تحميله سيفتح النوتش فقط في الخلفية كل مرة تفتح فيها الجهاز.'
                      : 'Enabled: downloaded launcher registers silent Windows Startup for Notch-only mode.'
                    : isAr
                      ? 'مُعطّل: يمكنك تفعيله الآن أو من صفحة الإعدادات ← عام.'
                      : 'Disabled: enable to register silent Windows Startup automatically.'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="export-startup-toggle"
                role="switch"
                aria-checked={settings.startWithWindows}
                onClick={() =>
                  onUpdateSettings({ startWithWindows: !settings.startWithWindows })
                }
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  settings.startWithWindows
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {settings.startWithWindows
                  ? isAr
                    ? 'إذن التشغيل: مفعّل ✓'
                    : 'Startup: ON ✓'
                  : isAr
                    ? 'إذن التشغيل: متوقف'
                    : 'Startup: OFF'}
              </button>

              {onEnterNotchOnly && (
                <button
                  type="button"
                  data-testid="enter-notch-only-btn"
                  onClick={() => {
                    onClose();
                    onEnterNotchOnly();
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/25 whitespace-nowrap"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>{isAr ? 'معاينة النوتش فقط' : 'Notch-Only Mode'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Segmented control + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('ps')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'ps'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isAr ? 'برنامج ويندوز + Tray (.ps1)' : 'Native Tray (.ps1)'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('cmd')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'cmd'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isAr ? 'تشغيل فوري للنوتش (.cmd)' : 'Standalone Notch (.cmd)'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('electron')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'electron'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.exportTabElectron}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? t.exportCopied : t.exportCopy}</span>
              </button>
              <button
                type="button"
                data-testid="export-download-btn"
                onClick={handleDownload}
                className="flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {activeTab === 'ps'
                    ? isAr
                      ? 'تحميل WinIsland-Notch.ps1'
                      : 'Download WinIsland-Notch.ps1'
                    : activeTab === 'cmd'
                      ? isAr
                        ? 'تحميل WinIsland-Notch.cmd'
                        : 'Download WinIsland-Notch.cmd'
                      : t.exportDownloadJs}
                </span>
              </button>
            </div>
          </div>

          {activeTab === 'ps' && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-300 space-y-1.5">
              <div className="font-semibold text-white">
                {isAr ? 'طريقة تشغيل النوتش فقط + أيقونة Tray على ويندوز:' : t.exportStepsTitle}
              </div>
              <div>
                {isAr
                  ? '١. نزّل ملف WinIsland-Notch.ps1 في مجلد ثابت (مثل Documents\\WinIsland).'
                  : '1. Download WinIsland-Notch.ps1 to a permanent folder (e.g. Documents\\WinIsland).'}
              </div>
              <div>
                {isAr
                  ? '٢. شغّل الأمر التالي مرة واحدة — يظهر النوتش فقط أعلى الشاشة وتظهر أيقونته في شريط Tray:'
                  : '2. Run once — displays ONLY the top-edge Notch + WinIsland Tray icon:'}
              </div>
              <div
                dir="ltr"
                className="mt-2 flex items-center gap-2 rounded-lg border border-slate-800 bg-[#070B12] px-3 py-2 font-mono text-[11px] text-sky-300"
              >
                <Terminal className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <code className="overflow-x-auto whitespace-nowrap">
                  powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File .\WinIsland-Notch.ps1
                </code>
              </div>
              <div className="text-[11px] text-emerald-400/90 pt-0.5">
                {settings.startWithWindows
                  ? isAr
                    ? '✓ سيسجل نفسه تلقائياً في بدء تشغيل ويندوز (Startup) ليعمل في الخلفية مع كل فتح للكمبيوتر.'
                    : '✓ Automatically registers Windows Startup (HKCU Run) because Start with Windows is ON.'
                  : isAr
                    ? '• يمكنك أيضاً الضغط كليك يمين على أيقونة النوتش في Tray لتفعيل/إلغاء البدء مع ويندوز في أي وقت.'
                    : '• Right-click the Tray icon anytime to toggle "Start with Windows".'}
              </div>
            </div>
          )}

          {activeTab === 'cmd' && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-300 space-y-1.5">
              <div className="font-semibold text-white">
                {isAr ? 'تشغيل النسخة الكاملة (النوتش فقط بدون أي محاكي):' : 'Launch full Notch-Only widget via Edge / Chrome:'}
              </div>
              <div>
                {isAr
                  ? 'يفتح نافذة النوتش فقط (?notch=1) بكل الإضافات (الصلاة، بومودورو، الكلمات، الرف، العيون) وإذا كنت مفعّل الإذن يضيف اختصار Startup تلقائياً.'
                  : 'Opens frameless Notch-only window (?notch=1) and installs Startup shortcut automatically when Start with Windows is ON.'}
              </div>
            </div>
          )}

          {/* Code Preview */}
          <pre
            dir="ltr"
            className="max-h-64 overflow-auto rounded-xl border border-slate-800 bg-[#070B12] p-4 font-mono text-[11px] leading-relaxed text-slate-300"
          >
            <code>{activeCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
