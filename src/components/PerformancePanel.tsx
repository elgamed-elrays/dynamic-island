import React from 'react';
import { Activity, Cpu, Gamepad2, MemoryStick, Thermometer } from 'lucide-react';
import type { PerformanceSnapshot } from '../utils/systemPerformance';

interface PerformancePanelProps {
  snapshot: PerformanceSnapshot;
  expanded: boolean;
  lang: 'ar' | 'en';
  accentColor: string;
  onToggleExpand: () => void;
}

function pct(value: number | null): string {
  return value === null ? '—' : `${value}%`;
}

/**
 * Live device performance while a game is running.
 * Compact: game + CPU + RAM. Expanded: CPU, GPU, RAM, temperature, one row each.
 */
export const PerformancePanel: React.FC<PerformancePanelProps> = ({
  snapshot,
  expanded,
  lang,
  accentColor,
  onToggleExpand,
}) => {
  const gameName = snapshot.game?.name?.replace(/\.exe$/i, '') ?? (lang === 'ar' ? 'لعبة' : 'Game');

  const rows: Array<{ icon: React.ReactNode; label: string; value: string }> = [
    {
      icon: <Cpu className="h-3 w-3" />,
      label: 'CPU',
      value: pct(snapshot.cpuPercent),
    },
    {
      icon: <Activity className="h-3 w-3" />,
      label: 'GPU',
      value: pct(snapshot.gpuPercent),
    },
    {
      icon: <MemoryStick className="h-3 w-3" />,
      label: 'RAM',
      value: `${snapshot.ram.usedGb} / ${snapshot.ram.totalGb} GB`,
    },
    {
      icon: <Thermometer className="h-3 w-3" />,
      label: lang === 'ar' ? 'الحرارة' : 'Temp',
      value: snapshot.tempC === null ? '—' : `${snapshot.tempC}°C`,
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        aria-label={lang === 'ar' ? 'أداء الجهاز' : 'Device performance'}
        className="flex flex-1 items-center justify-between gap-2"
      >
        <span className="flex items-center gap-2">
          <Gamepad2 className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} />
          <span className="max-w-[7.5rem] truncate text-xs font-medium">{gameName}</span>
        </span>
        <span className="flex items-center gap-2 font-mono text-xs tabular-nums" style={{ color: accentColor }}>
          <span>{pct(snapshot.cpuPercent)}</span>
          <span className="text-white/40">·</span>
          <span>{snapshot.ram.percent}%</span>
        </span>
      </button>

      {expanded && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-1.5 text-[11px]">
              <span className="flex items-center gap-1 text-white/55">
                {row.icon}
                {row.label}
              </span>
              <span className="font-mono tabular-nums text-white/90">{row.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
