import { Star } from 'lucide-react';

type ProgressAccent = 'sky' | 'emerald' | 'amber' | 'violet' | 'rose' | 'teal';

interface ProgressBarProps {
  current: number; // 1-based current question index (or completed count)
  total: number;
  stars: number;
  accent?: ProgressAccent;
}

const FILL_CLASSES: Record<ProgressAccent, string> = {
  sky: 'from-sky-400 to-cyan-400',
  emerald: 'from-emerald-400 to-teal-400',
  amber: 'from-amber-400 to-orange-400',
  violet: 'from-violet-400 to-fuchsia-400',
  rose: 'from-rose-400 to-pink-400',
  teal: 'from-teal-400 to-emerald-400',
};

export function ProgressBar({
  current,
  total,
  stars,
  accent = 'sky',
}: ProgressBarProps) {
  const safeTotal = Math.max(1, total);
  const clampedCurrent = Math.min(safeTotal, Math.max(0, current));
  const percent = Math.round((clampedCurrent / safeTotal) * 100);

  return (
    <div className="flex flex-1 items-center gap-2.5">
      <div className="flex-1">
        <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-[var(--ink-muted)] sm:text-sm">
          <span className="tabular-nums">
            Câu {clampedCurrent}/{safeTotal}
          </span>
          <span
            key={stars}
            className={`tabular-nums inline-flex items-center gap-1 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-amber-800 ${
              stars > 0 ? 'animate-star-burst' : ''
            }`}
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {stars}
          </span>
        </div>
        <div
          className="h-3.5 w-full overflow-hidden rounded-full border border-white/80 bg-slate-200/80 p-0.5 shadow-inner"
          role="progressbar"
          aria-valuenow={clampedCurrent}
          aria-valuemin={0}
          aria-valuemax={safeTotal}
        >
          <div
            className={`h-full rounded-full bg-gradient-to-r ${FILL_CLASSES[accent]} shadow-xs transition-all duration-300`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
