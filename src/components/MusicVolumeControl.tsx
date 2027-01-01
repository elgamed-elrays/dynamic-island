import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { clamp } from '../utils/islandLogic';

interface MusicVolumeControlProps {
  volume: number;
  isMuted: boolean;
  compact?: boolean;
  mutedTextClass?: string;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
}

export const MusicVolumeControl: React.FC<MusicVolumeControlProps> = ({
  volume,
  isMuted,
  compact = false,
  mutedTextClass = 'text-slate-400',
  onChangeVolume,
  onToggleMute,
}) => {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const isOpen = hovered || pinned || focused;
  const effectiveVolume = isMuted ? 0 : clamp(volume, 0, 100);

  useEffect(() => {
    if (!pinned) return;
    const handleOutside = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setPinned(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [pinned]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const step = e.deltaY < 0 ? 5 : -5;
    onChangeVolume(clamp((isMuted ? 0 : volume) + step, 0, 100));
  };

  const sliderElement = (
    <div
      className={`relative flex items-center select-none ${
        compact ? 'w-20' : 'w-20'
      } h-5`}
    >
      {/* Visual rounded-full grey track + solid white progress bar (matches reference image 2) */}
      <div className="pointer-events-none relative h-[5px] w-full overflow-hidden rounded-full bg-white/25">
        <div
          className="h-full rounded-full bg-white transition-[width] duration-75"
          style={{ width: `${effectiveVolume}%` }}
        />
      </div>
      {/* Native accessible range input layered on top for drag/click/keyboard precision */}
      <input
        type="range"
        min={0}
        max={100}
        value={effectiveVolume}
        data-testid="music-volume-slider"
        aria-label="Media volume"
        onChange={(e) => onChangeVolume(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );

  return (
    <div
      ref={wrapRef}
      data-testid="music-volume-control"
      data-open={isOpen ? 'true' : 'false'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      onWheel={handleWheel}
      className="relative flex items-center justify-end"
    >
      {compact ? (
        <div
          data-testid="music-volume-slider-wrap"
          aria-hidden={!isOpen}
          className={`absolute right-7 top-1/2 -translate-y-1/2 z-20 flex items-center rounded-full border border-white/12 bg-[#12161F]/95 px-2.5 py-1 shadow-xl backdrop-blur-md transition-all duration-200 origin-right ${
            isOpen
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-90 pointer-events-none'
          }`}
        >
          {sliderElement}
        </div>
      ) : (
        <div
          data-testid="music-volume-slider-wrap"
          aria-hidden={!isOpen}
          className={`overflow-hidden transition-all duration-200 flex items-center ${
            isOpen
              ? 'w-20 mr-2 opacity-100 pointer-events-auto'
              : 'w-0 mr-0 opacity-0 pointer-events-none'
          }`}
        >
          {sliderElement}
        </div>
      )}

      <button
        type="button"
        data-testid="music-volume-btn"
        onClick={() => {
          if (!hovered && !pinned) {
            setPinned(true);
            return;
          }
          onToggleMute();
        }}
        aria-label={isMuted || volume === 0 ? 'Unmute audio' : 'Mute audio'}
        title={`${effectiveVolume}%`}
        className={`relative z-10 rounded-md p-1 transition-colors ${
          isOpen ? 'text-white' : `${mutedTextClass} hover:text-white`
        }`}
      >
        {isMuted || volume === 0 ? (
          <VolumeX className="h-4 w-4 text-amber-400" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </button>
    </div>
  );
};
