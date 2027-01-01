import React, { useEffect, useState } from 'react';
import { PetMood } from '../types/island';

interface IslandPetEyesProps {
  mood: PetMood;
  lookX: number; // -1 to 1
  lookY: number; // -1 to 1
  isPlaying?: boolean;
  onTap?: (e: React.MouseEvent) => void;
  size?: 'sm' | 'md';
  ariaLabel?: string;
}

export const IslandPetEyes: React.FC<IslandPetEyesProps> = ({
  mood,
  lookX,
  lookY,
  isPlaying = false,
  onTap,
  size = 'sm',
  ariaLabel = 'Interactive Dynamic Island Pet',
}) => {
  const [blinking, setBlinking] = useState(false);
  const [wakePhase, setWakePhase] = useState<'open' | 'wave' | 'blink2'>('open');

  useEffect(() => {
    if (mood !== 'awake') return;
    const id = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 140);
    }, 4200);
    return () => window.clearInterval(id);
  }, [mood]);

  useEffect(() => {
    if (mood !== 'waking') return;
    setWakePhase('open');
    const waveTimer = window.setTimeout(() => setWakePhase('wave'), 500);
    const blinkTimer = window.setTimeout(() => setWakePhase('blink2'), 1900);
    return () => {
      window.clearTimeout(waveTimer);
      window.clearTimeout(blinkTimer);
    };
  }, [mood]);

  const tx = Math.max(-2.5, Math.min(2.5, lookX * 2.5));
  const ty = Math.max(-1.8, Math.min(1.8, lookY * 1.8));
  const eyeScale = size === 'md' ? 'scale-110' : 'scale-100';

  const content = (
    <span
      className={`inline-flex items-center justify-center gap-1.5 ${eyeScale} select-none`}
      style={{
        transform: `translate3d(${tx}px, ${ty}px, 0)`,
        transition: 'transform 120ms ease-out',
      }}
    >
      {mood === 'sleep' && (
        <span className="inline-flex items-center gap-1.5 text-slate-300/85">
          <svg width="24" height="10" viewBox="0 0 24 10" fill="none" aria-hidden="true">
            <path
              d="M2 3.5C3.5 6.5 7.5 6.5 9 3.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M15 3.5C16.5 6.5 20.5 6.5 22 3.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-mono text-[9px] font-semibold text-sky-300/90 animate-pulse">
            zZ
          </span>
        </span>
      )}

      {mood === 'hearts' && (
        <span className="inline-flex items-center gap-1.5 text-rose-400 drop-shadow-[0_0_6px_rgba(251,113,133,0.7)]">
          {[0, 1].map((idx) => (
            <svg
              key={idx}
              width="11"
              height="10"
              viewBox="0 0 14 12"
              fill="currentColor"
              aria-hidden="true"
              className="transition-transform duration-200 scale-110"
            >
              <path d="M7 11.4S1 7.6 1 3.7A3.2 3.2 0 0 1 7 2a3.2 3.2 0 0 1 6 1.7c0 3.9-6 7.7-6 7.7Z" />
            </svg>
          ))}
        </span>
      )}

      {(mood === 'happy' || (mood === 'waking' && wakePhase === 'wave')) && (
        <span className="inline-flex items-center gap-2 text-white drop-shadow-[0_0_10px_rgba(147,197,253,0.95)]">
          <svg width="26" height="11" viewBox="0 0 26 11" fill="none" aria-hidden="true">
            <path
              d="M2.5 8C4.2 3 8.2 3 9.8 8"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M16.2 8C17.8 3 21.8 3 23.5 8"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          <svg
            width="15"
            height="15"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            data-testid="pet-wave-hand"
            className="pet-wave-hand shrink-0"
          >
            <rect x="4.5" y="4.8" width="2.4" height="6.2" rx="1.2" transform="rotate(-16 5.7 7.9)" />
            <rect x="7.8" y="3.2" width="2.4" height="7.0" rx="1.2" transform="rotate(-4 9.0 6.7)" />
            <rect x="11.1" y="3.8" width="2.4" height="6.8" rx="1.2" transform="rotate(9 12.3 7.2)" />
            <rect x="14.1" y="5.6" width="2.2" height="5.6" rx="1.1" transform="rotate(22 15.2 8.4)" />
            <rect x="5.2" y="8.6" width="9.8" height="7.6" rx="4.2" />
            <rect x="2.2" y="10.2" width="5.2" height="2.6" rx="1.3" transform="rotate(-24 4.8 11.5)" />
          </svg>
        </span>
      )}

      {mood === 'waking' && wakePhase === 'open' && (
        <span className="pet-wake-open inline-flex items-center gap-2">
          {[0, 1].map((idx) => (
            <span
              key={idx}
              className="h-3 w-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(147,197,253,0.95)]"
            />
          ))}
        </span>
      )}

      {mood === 'waking' && wakePhase === 'blink2' && (
        <span className="pet-double-blink inline-flex items-center gap-2">
          {[0, 1].map((idx) => (
            <span
              key={idx}
              className="h-3 w-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(147,197,253,0.95)]"
            />
          ))}
        </span>
      )}

      {mood === 'wink' && (
        <span className="inline-flex items-center gap-1.5 text-amber-200">
          <span className="h-2.5 w-1.5 rounded-full bg-current shadow-[0_0_8px_rgba(253,230,138,0.65)]" />
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true">
            <path
              d="M1.5 5.5C3 2 7 2 8.5 5.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </span>
      )}

      {mood === 'looking' && (
        <span className="pet-look-scan inline-flex items-center gap-2">
          {[0, 1].map((idx) => (
            <span
              key={idx}
              className="h-3 w-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(147,197,253,0.95)]"
            />
          ))}
        </span>
      )}

      {mood === 'awake' && (
        <span className="inline-flex items-center gap-1.5">
          {[0, 1].map((idx) => (
            <span
              key={idx}
              className={`w-1.5 rounded-full bg-[#F8FAFC] shadow-[0_0_8px_rgba(248,250,252,0.75)] transition-transform duration-150 ${
                blinking ? 'h-0.5 scale-y-50' : isPlaying ? 'h-3' : 'h-2.5'
              }`}
            />
          ))}
        </span>
      )}
    </span>
  );

  if (!onTap) return content;

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={ariaLabel}
      data-testid="island-pet-eyes"
      data-mood={mood}
      data-wake-phase={mood === 'waking' ? wakePhase : undefined}
      className="inline-flex items-center justify-center rounded-full px-1.5 py-0.5 transition-transform hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
    >
      {content}
    </button>
  );
};
