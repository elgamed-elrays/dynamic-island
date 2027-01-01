import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { Language } from '../types/island';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'floating' | 'settings-row';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'floating',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const isAr = lang === 'ar';

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    if (variant === 'settings-row') {
      return (
        <button
          type="button"
          data-testid="settings-pwa-install-btn"
          onClick={() => void install()}
          className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.04]"
        >
          <span className="flex items-center gap-2 font-medium text-white">
            <Download className="h-3.5 w-3.5 text-indigo-400" />
            <span>{isAr ? 'تثبيت تطبيق NUSA' : 'Install NUSA App'}</span>
          </span>
          <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
            {isAr ? 'تثبيت' : 'Install'}
          </span>
        </button>
      );
    }

    return (
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={() => void install()}
        aria-label={isAr ? 'تثبيت تطبيق NUSA' : 'Install NUSA App'}
        className="flex items-center gap-2 rounded-full border border-white/15 bg-[#151822]/90 px-3.5 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-xl transition-all hover:border-indigo-400/50 hover:bg-[#1D2130]"
      >
        <Download className="h-3.5 w-3.5 text-indigo-400" />
        <span>{isAr ? 'تثبيت NUSA' : 'Install NUSA'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-testid={variant === 'settings-row' ? 'settings-pwa-install-btn' : 'pwa-install-btn'}
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'settings-row'
              ? 'flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.04]'
              : 'flex items-center gap-2 rounded-full border border-white/15 bg-[#151822]/90 px-3.5 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-xl transition-all hover:bg-[#1D2130]'
          }
        >
          <span className="flex items-center gap-2 font-medium text-white">
            <Download className="h-3.5 w-3.5 text-indigo-400" />
            <span>{isAr ? 'تثبيت على iPhone / iPad' : 'Install on iOS'}</span>
          </span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? 'تثبيت NUSA' : 'Install NUSA'}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <div
              dir={isAr ? 'rtl' : 'ltr'}
              className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#18181B] p-5 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/nusa-icon-192.png"
                    alt="NUSA"
                    className="h-8 w-8 rounded-lg"
                  />
                  <h3 className="text-sm font-bold">
                    {isAr ? 'تثبيت NUSA' : 'Install NUSA'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                {isAr
                  ? '1. اضغط على زر المشاركة (Share) في Safari.\n2. اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).'
                  : '1. Tap the Share button in Safari.\n2. Scroll down and tap Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-white/10 py-2 text-xs font-semibold text-white hover:bg-white/15"
              >
                {isAr ? 'حسناً' : 'Done'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
