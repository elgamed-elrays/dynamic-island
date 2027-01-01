import React from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import type { DownloadItem } from '../utils/downloadWatcher';

interface DownloadsPanelProps {
  items: DownloadItem[];
  expanded: boolean;
  lang: 'ar' | 'en';
  accentColor: string;
  onToggleExpand: () => void;
}

function sizeLabel(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

/**
 * One panel per active download, or a count when several are running.
 * Percentage only appears when the total size is known.
 */
export const DownloadsPanel: React.FC<DownloadsPanelProps> = ({
  items,
  expanded,
  lang,
  accentColor,
  onToggleExpand,
}) => {
  if (items.length === 0) return null;
  const active = items.filter((item) => item.state === 'downloading');
  const current = active[0] ?? items[0];
  const allDone = active.length === 0;
  const multiple = items.length > 1;

  const shortName = current.name.length > 12 ? `${current.name.slice(0, 11)}…` : current.name;
  const label = multiple
    ? lang === 'ar'
      ? `${items.length} ملفات`
      : `${items.length} files`
    : shortName;

  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        aria-label={lang === 'ar' ? 'التحميلات' : 'Downloads'}
        className="flex flex-1 items-center justify-between gap-2"
      >
        <span className="flex min-w-0 items-center gap-2">
          {allDone ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          ) : (
            <Download className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} />
          )}
          <span className="max-w-[5.5rem] shrink truncate text-[11px] font-medium">{label}</span>
        </span>
        <span className="shrink-0 font-mono text-[11px] tabular-nums" style={{ color: accentColor }}>
          {allDone
            ? lang === 'ar'
              ? 'تم'
              : 'Done'
            : current.percent === null
              ? sizeLabel(current.bytes)
              : `${current.percent}%`}
        </span>
      </button>

      {!allDone && (
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: current.percent === null ? '35%' : `${current.percent}%`,
              backgroundColor: accentColor,
            }}
          />
        </div>
      )}

      {expanded && (
        <div className="flex flex-col gap-1 pt-1">
          {items.slice(0, 4).map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 text-[11px]">
              <span className="flex min-w-0 items-center gap-1 text-white/80">
                {item.state === 'done' ? (
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-400" />
                ) : (
                  <Download className="h-3 w-3 shrink-0" style={{ color: accentColor }} />
                )}
                <span className="max-w-[9rem] truncate">{item.name}</span>
              </span>
              <span className="font-mono tabular-nums text-white/60">
                {item.state === 'done'
                  ? lang === 'ar'
                    ? 'تم'
                    : 'Done'
                  : item.percent === null
                    ? sizeLabel(item.bytes)
                    : `${item.percent}%`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
