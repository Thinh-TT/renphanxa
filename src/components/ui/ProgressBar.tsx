import { Star } from 'lucide-react';

interface ProgressBarProps {
  current: number; // 1-based current question index (or completed count)
  total: number;
  stars: number;
}

export function ProgressBar({ current, total, stars }: ProgressBarProps) {
  const safeTotal = Math.max(1, total);
  const clampedCurrent = Math.min(safeTotal, Math.max(0, current));
  const percent = Math.round((clampedCurrent / safeTotal) * 100);

  return (
    <div className="flex flex-1 items-center gap-3">
      <div className="flex-1">
        <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-600 sm:text-sm">
          <span>
            Câu {clampedCurrent}/{safeTotal}
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            {stars}
          </span>
        </div>
        <div
          className="h-3.5 w-full overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuenow={clampedCurrent}
          aria-valuemin={0}
          aria-valuemax={safeTotal}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
