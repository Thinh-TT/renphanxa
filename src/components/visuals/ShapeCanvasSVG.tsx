import { ShoppingBasket } from 'lucide-react';
import { Mascot } from '@/components/ui';
import {
  SHAPE_COLOR_LABELS,
  SHAPE_KIND_LABELS,
} from '@/engine/generators/shapeGrouping';
import type {
  ShapeColorToken,
  ShapeGroupingVisual,
  ShapeItem,
  ShapeKind,
} from '@/engine/types';

interface ShapeCanvasSVGProps {
  visual: ShapeGroupingVisual;
  collectedIds: ReadonlySet<string>;
  shakingItemId: string | null;
  dimNonTarget: boolean;
  solved: boolean;
  interactive: boolean;
  onTapShape?: (item: ShapeItem) => void;
}

const COLOR_MAP: Record<
  ShapeColorToken,
  { fill: string; stroke: string; glow: string }
> = {
  red: { fill: '#f43f5e', stroke: '#be123c', glow: '#fecdd3' },
  blue: { fill: '#0ea5e9', stroke: '#0369a1', glow: '#bae6fd' },
  yellow: { fill: '#facc15', stroke: '#ca8a04', glow: '#fef08a' },
  green: { fill: '#10b981', stroke: '#047857', glow: '#a7f3d0' },
};

const STAR_POINTS =
  '0,-21 6,-7 21,-7 9,2 14,17 0,8 -14,17 -9,2 -21,-7 -6,-7';

function ShapeGlyph({
  kind,
  color,
  size = 'normal',
}: {
  kind: ShapeKind;
  color: ShapeColorToken;
  size?: 'normal' | 'mini';
}) {
  const palette = COLOR_MAP[color];
  const strokeWidth = size === 'mini' ? 3 : 2.5;

  if (kind === 'circle') {
    return (
      <>
        <circle
          cx="0"
          cy="0"
          r="19"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={strokeWidth}
        />
        <circle cx="-6" cy="-6" r="4" fill="rgba(255,255,255,0.45)" />
      </>
    );
  }

  if (kind === 'square') {
    return (
      <>
        <rect
          x="-17"
          y="-17"
          width="34"
          height="34"
          rx="7"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={strokeWidth}
        />
        <circle cx="-7" cy="-7" r="3.5" fill="rgba(255,255,255,0.45)" />
      </>
    );
  }

  if (kind === 'triangle') {
    return (
      <>
        <path
          d="M 0 -20 L 20 15 Q 21 18 17 18 L -17 18 Q -21 18 -20 15 Z"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        <circle cx="-2" cy="-3" r="3.5" fill="rgba(255,255,255,0.4)" />
      </>
    );
  }

  return (
    <>
      <polygon
        points={STAR_POINTS}
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <circle cx="-3" cy="-4" r="3" fill="rgba(255,255,255,0.4)" />
    </>
  );
}

export function ShapeCanvasSVG({
  visual,
  collectedIds,
  shakingItemId,
  dimNonTarget,
  solved,
  interactive,
  onTapShape,
}: ShapeCanvasSVGProps) {
  const collectedItems = visual.items.filter((item) =>
    collectedIds.has(item.id),
  );
  const showBasket = visual.variant === 'tap-to-basket';

  return (
    <div className="clay-card flex flex-col gap-2.5 p-3 sm:gap-3 sm:p-4">
      <svg
        viewBox="0 0 360 240"
        className="max-h-[36dvh] w-full select-none rounded-2xl bg-slate-50/80"
        role="img"
        aria-label={`Khung gồm ${visual.totalCount} hình học`}
      >
        {visual.items.map((item) => {
          const isCollected = collectedIds.has(item.id);
          const isShaking = shakingItemId === item.id;
          const shouldDim = (dimNonTarget || solved) && !item.matchesTarget;
          const isTargetHighlight = (dimNonTarget || solved) && item.matchesTarget && !isCollected;
          const canTap = interactive && !isCollected && !solved;

          const label = `${SHAPE_KIND_LABELS[item.kind]} màu ${SHAPE_COLOR_LABELS[item.color]}`;

          return (
            <g
              key={item.id}
              transform={`translate(${item.x}, ${item.y})`}
              role={canTap ? 'button' : undefined}
              tabIndex={canTap ? 0 : undefined}
              aria-label={canTap ? `Chọn ${label}` : undefined}
              onClick={canTap && onTapShape ? () => onTapShape(item) : undefined}
              onKeyDown={
                canTap && onTapShape
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onTapShape(item);
                      }
                    }
                  : undefined
              }
              className={canTap ? 'cursor-pointer focus:outline-none' : undefined}
            >
              {/* Touch-friendly invisible hit area (56px diameter in 360px canvas) */}
              {canTap && <circle cx="0" cy="0" r="28" fill="transparent" />}

              {isTargetHighlight && (
                <circle
                  cx="0"
                  cy="0"
                  r="25"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
              )}

              {isCollected ? (
                <circle
                  cx="0"
                  cy="0"
                  r="14"
                  fill="rgba(16, 185, 129, 0.08)"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              ) : (
                <g
                  className={`${isShaking ? 'animate-gentle-shake' : ''} ${
                    solved && item.matchesTarget ? 'animate-pop-celebrate' : ''
                  }`}
                  style={{
                    opacity: shouldDim ? 0.18 : 1,
                    transition: 'opacity 220ms ease',
                  }}
                >
                  <g transform={`rotate(${item.rotation})`}>
                    <ShapeGlyph kind={item.kind} color={item.color} />
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Basket tray for tap-to-basket mode (never reveals the total number directly) */}
      {showBasket && (
        <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 px-3.5 py-2.5">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-amber-800">
            <ShoppingBasket className="h-4 w-4 text-amber-600" />
            <span>Giỏ của bé</span>
          </div>

          {collectedItems.length === 0 ? (
            <p className="py-1 text-sm font-semibold text-amber-700/80">
              Chạm vào các hình đúng ở trên để bỏ vào giỏ nhé!
            </p>
          ) : (
            <div
              className="flex min-h-10 flex-wrap items-center gap-2"
              aria-label={`Giỏ hiện có ${collectedItems.length} hình đã gom`}
            >
              {collectedItems.map((item) => (
                <svg
                  key={`basket-${item.id}`}
                  viewBox="-24 -24 48 48"
                  className="animate-pop-celebrate h-8 w-8 shrink-0"
                  aria-hidden="true"
                >
                  <ShapeGlyph kind={item.kind} color={item.color} size="mini" />
                </svg>
              ))}
            </div>
          )}
        </div>
      )}

      {dimNonTarget && !solved && (
        <div className="animate-clay-pop-in flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-center text-xs font-extrabold text-amber-900 sm:text-sm">
          <Mascot mood="encourage" size="sm" />
          <span>Gợi ý: các hình không cần tìm đã được làm mờ rồi nhé!</span>
        </div>
      )}
    </div>
  );
}
