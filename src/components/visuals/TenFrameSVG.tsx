import { Lightbulb } from 'lucide-react';
import type { DotColorToken, NumberBondVisual } from '@/engine/types';

export type TenFrameVisualState = 'normal' | 'hint' | 'solved';

interface TenFrameSVGProps {
  visual: NumberBondVisual;
  visualState: TenFrameVisualState;
}

const COLOR_STYLES: Record<
  DotColorToken,
  {
    gradId: string;
    stops: [string, string, string];
    pillBg: string;
    pillBorder: string;
    pillText: string;
    hintFill: string;
    hintStroke: string;
  }
> = {
  sky: {
    gradId: 'tf-marble-sky',
    stops: ['#bae6fd', '#0ea5e9', '#0369a1'],
    pillBg: '#e0f2fe',
    pillBorder: '#0284c7',
    pillText: '#0c4a6e',
    hintFill: 'rgba(14, 165, 233, 0.12)',
    hintStroke: '#0284c7',
  },
  amber: {
    gradId: 'tf-marble-amber',
    stops: ['#fef08a', '#f59e0b', '#b45309'],
    pillBg: '#fef3c7',
    pillBorder: '#d97706',
    pillText: '#78350f',
    hintFill: 'rgba(245, 158, 11, 0.14)',
    hintStroke: '#d97706',
  },
  emerald: {
    gradId: 'tf-marble-emerald',
    stops: ['#a7f3d0', '#10b981', '#047857'],
    pillBg: '#d1fae5',
    pillBorder: '#059669',
    pillText: '#064e3b',
    hintFill: 'rgba(16, 185, 129, 0.12)',
    hintStroke: '#059669',
  },
  rose: {
    gradId: 'tf-marble-rose',
    stops: ['#fecdd3', '#f43f5e', '#be123c'],
    pillBg: '#ffe4e6',
    pillBorder: '#e11d48',
    pillText: '#881337',
    hintFill: 'rgba(244, 63, 94, 0.12)',
    hintStroke: '#e11d48',
  },
};

const CELL_SIZE = 44;
const CELL_GAP = 6;
const FRAME_PADDING_X = 10;
const FRAME_PADDING_Y = 8;
const DOT_RADIUS = 14;

function getCellRect(index: number) {
  const frameIndex = Math.floor(index / 10);
  const inFrame = index % 10;
  const row = Math.floor(inFrame / 5);
  const col = inFrame % 5;

  const frameOffsetY = frameIndex * (2 * CELL_SIZE + CELL_GAP + 14);
  const x = FRAME_PADDING_X + col * (CELL_SIZE + CELL_GAP);
  const y = FRAME_PADDING_Y + frameOffsetY + row * (CELL_SIZE + CELL_GAP);

  return {
    x,
    y,
    cx: x + CELL_SIZE / 2,
    cy: y + CELL_SIZE / 2,
  };
}

function getFrameHeight(target: 5 | 10 | 20): number {
  if (target === 5) {
    return FRAME_PADDING_Y * 2 + CELL_SIZE;
  }
  if (target === 10) {
    return FRAME_PADDING_Y * 2 + CELL_SIZE * 2 + CELL_GAP;
  }
  return FRAME_PADDING_Y * 2 + (CELL_SIZE * 2 + CELL_GAP) * 2 + 14;
}

export function TenFrameSVG({ visual, visualState }: TenFrameSVGProps) {
  const { target, given, missing, filledColor, missingColor } = visual;
  const filledStyle = COLOR_STYLES[filledColor];
  const missingStyle = COLOR_STYLES[missingColor];
  const frameWidth = FRAME_PADDING_X * 2 + CELL_SIZE * 5 + CELL_GAP * 4;
  const frameHeight = getFrameHeight(target);
  const isSolved = visualState === 'solved';
  const isHint = visualState === 'hint';

  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-6 sm:py-5">
      {/* Number Bond Tree Diagram */}
      <div className="flex flex-col items-center gap-1.5">
        <svg
          viewBox="0 0 260 94"
          className="h-22 w-60 select-none sm:h-24 sm:w-64"
          role="img"
          aria-label={`Sơ đồ tách gộp: ${target} gồm ${given} và ${isSolved ? missing : 'số cần tìm'}`}
        >
          <line
            x1="115"
            y1="35"
            x2="76"
            y2="56"
            stroke="#94a3b8"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <line
            x1="145"
            y1="35"
            x2="184"
            y2="56"
            stroke="#94a3b8"
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Total circle */}
          <circle
            cx="130"
            cy="22"
            r="19"
            fill="#eef2ff"
            stroke="#4f46e5"
            strokeWidth={2.5}
          />
          <text
            x="130"
            y="28"
            textAnchor="middle"
            className="fill-indigo-950 text-lg font-extrabold"
          >
            {target}
          </text>

          {/* Known part circle */}
          <circle
            cx="68"
            cy="70"
            r="19"
            fill={filledStyle.pillBg}
            stroke={filledStyle.pillBorder}
            strokeWidth={2.5}
          />
          <text
            x="68"
            y="76"
            textAnchor="middle"
            fill={filledStyle.pillText}
            className="text-lg font-extrabold"
          >
            {given}
          </text>

          {/* Missing part circle */}
          <circle
            cx="192"
            cy="70"
            r="19"
            fill={isSolved || isHint ? missingStyle.pillBg : '#f8fafc'}
            stroke={isSolved || isHint ? missingStyle.pillBorder : '#94a3b8'}
            strokeWidth={2.5}
            strokeDasharray={isSolved ? undefined : '5 3'}
          />
          <text
            x="192"
            y="76"
            textAnchor="middle"
            fill={isSolved || isHint ? missingStyle.pillText : '#475569'}
            className="text-lg font-extrabold"
          >
            {isSolved ? missing : '?'}
          </text>
        </svg>

        <div className="rounded-full bg-slate-100 px-4 py-1 text-base font-extrabold tracking-wide text-slate-800">
          <span>{given} + </span>
          <span
            className={
              isSolved ? 'text-emerald-600' : 'text-sky-600'
            }
          >
            {isSolved ? missing : '?'}
          </span>
          <span> = {target}</span>
        </div>
      </div>

      {/* Ten-Frame Grid(s) */}
      <svg
        viewBox={`0 0 ${frameWidth} ${frameHeight}`}
        className={`w-full max-w-[300px] select-none ${
          target === 20 ? 'max-h-56' : ''
        }`}
        role="img"
        aria-label={`Khung ${target} ô đã có ${given} chấm`}
      >
        <defs>
          {(Object.keys(COLOR_STYLES) as DotColorToken[]).map((token) => {
            const st = COLOR_STYLES[token];
            return (
              <radialGradient
                key={st.gradId}
                id={st.gradId}
                cx="35%"
                cy="30%"
                r="70%"
              >
                <stop offset="0%" stopColor={st.stops[0]} />
                <stop offset="45%" stopColor={st.stops[1]} />
                <stop offset="100%" stopColor={st.stops[2]} />
              </radialGradient>
            );
          })}
        </defs>

        {Array.from({ length: target }, (_, index) => {
          const { x, y, cx, cy } = getCellRect(index);
          const isFilledInitial = index < given;
          const isFilledMissing = !isFilledInitial && isSolved;
          const isMissingEmpty = !isFilledInitial && !isSolved;

          const cellFill =
            isMissingEmpty && isHint ? missingStyle.hintFill : '#f8fafc';
          const cellStroke =
            isMissingEmpty && isHint ? missingStyle.hintStroke : '#cbd5e1';

          const dotGradId = isFilledInitial
            ? filledStyle.gradId
            : missingStyle.gradId;

          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width={CELL_SIZE}
                height={CELL_SIZE}
                rx={10}
                fill={cellFill}
                stroke={cellStroke}
                strokeWidth={isMissingEmpty && isHint ? 2.5 : 2}
                strokeDasharray={isMissingEmpty && isHint ? '5 3' : undefined}
              />

              {isMissingEmpty && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={DOT_RADIUS - 3}
                  fill="none"
                  stroke={isHint ? missingStyle.hintStroke : '#cbd5e1'}
                  strokeWidth={isHint ? 2 : 1.5}
                  strokeDasharray="3 3"
                />
              )}

              {(isFilledInitial || isFilledMissing) && (
                <g className={isFilledMissing ? 'animate-pop-celebrate' : undefined}>
                  <ellipse
                    cx={cx}
                    cy={cy + DOT_RADIUS - 1}
                    rx={DOT_RADIUS * 0.75}
                    ry={3.5}
                    fill="rgba(15, 23, 42, 0.14)"
                  />
                  <circle cx={cx} cy={cy} r={DOT_RADIUS} fill={`url(#${dotGradId})`} />
                  <circle
                    cx={cx - 4.5}
                    cy={cy - 4.5}
                    r={3}
                    fill="rgba(255, 255, 255, 0.55)"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {isHint && (
        <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-sm font-bold text-amber-900">
          <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Gợi ý: thử đếm các ô trống có viền nổi nhé!</span>
        </div>
      )}
    </div>
  );
}
