import { Eye } from 'lucide-react';
import { BigButton, Mascot } from '@/components/ui';
import type { DotColorToken, SubitizingDot, SubitizingVisual } from '@/engine/types';

export type VisualVisibility = 'visible' | 'hidden' | 'hint';

interface DotClusterSVGProps {
  visual: SubitizingVisual;
  visibility: VisualVisibility;
  durationMs: number;
  flashCycleKey: number;
  onReplay: () => void;
}

const TEN_FRAME_COLS = [60, 110, 160, 210, 260] as const;
const TEN_FRAME_ROWS = [70, 130] as const;
const DOT_RADIUS = 14;

const GRADIENT_IDS: Record<DotColorToken, string> = {
  sky: 'marble-sky',
  amber: 'marble-amber',
  emerald: 'marble-emerald',
  rose: 'marble-rose',
};

interface GroupBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  bottomY: number;
  count: number;
  groupIndex: 0 | 1;
}

function computeGroupBounds(
  dots: readonly SubitizingDot[],
  groupIndex: 0 | 1,
): GroupBounds | null {
  const groupDots = dots.filter((d) => d.groupIndex === groupIndex);
  if (groupDots.length === 0) {
    return null;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const dot of groupDots) {
    minX = Math.min(minX, dot.x);
    maxX = Math.max(maxX, dot.x);
    minY = Math.min(minY, dot.y);
    maxY = Math.max(maxY, dot.y);
  }

  const pad = DOT_RADIUS + 8;
  const x = Math.max(8, minX - pad);
  const y = Math.max(8, minY - pad);
  const right = Math.min(312, maxX + pad);
  const bottom = Math.min(162, maxY + pad);

  return {
    x,
    y,
    width: right - x,
    height: bottom - y,
    centerX: (x + right) / 2,
    bottomY: bottom,
    count: groupDots.length,
    groupIndex,
  };
}

export function DotClusterSVG({
  visual,
  visibility,
  durationMs,
  flashCycleKey,
  onReplay,
}: DotClusterSVGProps) {
  const isHidden = visibility === 'hidden';
  const isHint = visibility === 'hint';

  const group0Bounds = isHint ? computeGroupBounds(visual.dots, 0) : null;
  const group1Bounds =
    isHint && visual.groups.length > 1
      ? computeGroupBounds(visual.dots, 1)
      : null;

  return (
    <div className="clay-card relative overflow-hidden">
      <div className="relative aspect-[16/9] max-h-[38dvh] w-full">
        {isHidden ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-sky-50/70 to-white px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 sm:h-14 sm:w-14">
              <Eye className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <p className="font-display text-lg font-extrabold text-[var(--ink-kid)] sm:text-xl">
              Bạn vừa nhìn thấy mấy chấm?
            </p>
            <BigButton variant="secondary" onClick={onReplay}>
              <Eye className="h-5 w-5 text-sky-600" />
              Xem lại
            </BigButton>
          </div>
        ) : (
          <svg
            viewBox="0 0 320 200"
            className="h-full w-full select-none"
            role="img"
            aria-label={`Hình gồm ${visual.count} chấm tròn`}
          >
            <defs>
              <radialGradient id="marble-sky" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#bae6fd" />
                <stop offset="45%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#0369a1" />
              </radialGradient>
              <radialGradient id="marble-amber" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="45%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </radialGradient>
              <radialGradient id="marble-emerald" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#a7f3d0" />
                <stop offset="45%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#047857" />
              </radialGradient>
              <radialGradient id="marble-rose" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fecdd3" />
                <stop offset="45%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#be123c" />
              </radialGradient>
            </defs>

            {/* Ten-frame grid cells */}
            {visual.layout === 'ten-frame' && (
              <g aria-hidden="true">
                {TEN_FRAME_ROWS.map((rowY, rIdx) =>
                  TEN_FRAME_COLS.map((colX, cIdx) => (
                    <rect
                      key={`cell-${rIdx}-${cIdx}`}
                      x={colX - 22}
                      y={rowY - 24}
                      width={44}
                      height={48}
                      rx={10}
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth={2}
                    />
                  )),
                )}
              </g>
            )}

            {/* Hint grouping outlines */}
            {isHint && group0Bounds && (
              <g aria-hidden="true">
                <rect
                  x={group0Bounds.x}
                  y={group0Bounds.y}
                  width={group0Bounds.width}
                  height={group0Bounds.height}
                  rx={16}
                  fill="rgba(14, 165, 233, 0.06)"
                  stroke="#0284c7"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              </g>
            )}

            {isHint && group1Bounds && (
              <g aria-hidden="true">
                <rect
                  x={group1Bounds.x}
                  y={group1Bounds.y}
                  width={group1Bounds.width}
                  height={group1Bounds.height}
                  rx={16}
                  fill="rgba(245, 158, 11, 0.07)"
                  stroke="#d97706"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              </g>
            )}

            {/* 3D Marbles */}
            {visual.dots.map((dot) => (
              <g key={dot.id}>
                <ellipse
                  cx={dot.x}
                  cy={dot.y + DOT_RADIUS - 1}
                  rx={DOT_RADIUS * 0.78}
                  ry={4}
                  fill="rgba(15, 23, 42, 0.14)"
                />
                <circle
                  cx={dot.x}
                  cy={dot.y}
                  r={DOT_RADIUS}
                  fill={`url(#${GRADIENT_IDS[dot.color]})`}
                />
                <circle
                  cx={dot.x - 4.5}
                  cy={dot.y - 4.5}
                  r={3.2}
                  fill="rgba(255, 255, 255, 0.55)"
                />
              </g>
            ))}
          </svg>
        )}

        {/* Hint banner overlay at bottom when 2nd mistake happened */}
        {isHint && (
          <div className="animate-clay-pop-in absolute inset-x-3 bottom-2.5 flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/95 px-3 py-1.5 text-xs font-extrabold text-amber-900 shadow-xs sm:text-sm">
            <Mascot mood="encourage" size="sm" />
            <span>
              {visual.groups.length > 1
                ? `Gợi ý: thử gộp ${visual.groups[0]} và ${visual.groups[1]} nhé!`
                : 'Gợi ý: cùng đếm lại nhóm chấm nhé!'}
            </span>
          </div>
        )}

        {/* Smooth flash countdown bar when visible */}
        {visibility === 'visible' && (
          <div
            className="absolute inset-x-0 bottom-0 h-1.5 bg-slate-100"
            aria-hidden="true"
          >
            <div
              key={flashCycleKey}
              className="animate-flash-drain h-full bg-sky-400"
              style={{ animationDuration: `${durationMs}ms` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
