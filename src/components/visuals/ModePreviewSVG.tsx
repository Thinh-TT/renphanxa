import type { GameMode } from '@/engine/types';

interface ModePreviewSVGProps {
  mode: GameMode;
}

export function ModePreviewSVG({ mode }: ModePreviewSVGProps) {
  if (mode === 'subitizing') {
    const dots: ReadonlyArray<[number, number]> = [
      [22, 22],
      [50, 22],
      [36, 36],
      [22, 50],
      [50, 50],
    ];
    return (
      <svg
        viewBox="0 0 72 72"
        className="h-16 w-16 shrink-0 select-none sm:h-18 sm:w-18"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="mp-sky" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="50%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0369a1" />
          </radialGradient>
        </defs>
        <rect
          x="4"
          y="4"
          width="64"
          height="64"
          rx="18"
          fill="#e0f2fe"
          stroke="#7dd3fc"
          strokeWidth="2"
        />
        {dots.map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="6.5" fill="url(#mp-sky)" />
            <circle cx={cx - 2} cy={cy - 2} r="1.7" fill="rgba(255,255,255,0.65)" />
          </g>
        ))}
      </svg>
    );
  }

  if (mode === 'number-bonds') {
    const cols = [15, 25.5, 36, 46.5, 57];
    const rows = [28, 43];
    return (
      <svg
        viewBox="0 0 72 72"
        className="h-16 w-16 shrink-0 select-none sm:h-18 sm:w-18"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="mp-emerald" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#a7f3d0" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </radialGradient>
        </defs>
        <rect
          x="4"
          y="4"
          width="64"
          height="64"
          rx="18"
          fill="#d1fae5"
          stroke="#6ee7b7"
          strokeWidth="2"
        />
        {rows.map((y, rIdx) =>
          cols.map((x, cIdx) => {
            const idx = rIdx * 5 + cIdx;
            const filled = idx < 6;
            return (
              <g key={`${rIdx}-${cIdx}`}>
                <rect
                  x={x - 4.5}
                  y={y - 5.5}
                  width="9"
                  height="11"
                  rx="2.5"
                  fill="#ffffff"
                  stroke={filled ? '#34d399' : '#94a3b8'}
                  strokeWidth="1.2"
                  strokeDasharray={filled ? undefined : '2 1.5'}
                />
                {filled && <circle cx={x} cy={y} r="3.2" fill="url(#mp-emerald)" />}
              </g>
            );
          }),
        )}
      </svg>
    );
  }

  if (mode === 'shape-grouping') {
    return (
      <svg
        viewBox="0 0 72 72"
        className="h-16 w-16 shrink-0 select-none sm:h-18 sm:w-18"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="4"
          width="64"
          height="64"
          rx="18"
          fill="#fef3c7"
          stroke="#fcd34d"
          strokeWidth="2"
        />
        {/* Red triangle */}
        <path
          d="M 24 14 L 35 32 Q 36 34 33 34 L 15 34 Q 12 34 13 32 Z"
          fill="#f43f5e"
          stroke="#be123c"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Blue circle */}
        <circle
          cx="49"
          cy="25"
          r="10"
          fill="#0ea5e9"
          stroke="#0369a1"
          strokeWidth="2"
        />
        <circle cx="45.5" cy="21.5" r="2.2" fill="rgba(255,255,255,0.5)" />
        {/* Golden star */}
        <polygon
          points="36,35 39.5,43 48,43.5 41.5,49 43.5,57 36,52.5 28.5,57 30.5,49 24,43.5 32.5,43"
          fill="#facc15"
          stroke="#ca8a04"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 72 72"
      className="h-16 w-16 shrink-0 select-none sm:h-18 sm:w-18"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="64"
        height="64"
        rx="18"
        fill="#ede9fe"
        stroke="#c4b5fd"
        strokeWidth="2"
      />
      <rect
        x="11"
        y="16"
        width="50"
        height="40"
        rx="11"
        fill="#ffffff"
        stroke="#a78bfa"
        strokeWidth="2"
      />
      <text
        x="36"
        y="34"
        textAnchor="middle"
        className="fill-violet-700 text-[13px] font-black"
      >
        7 + 3
      </text>
      <rect x="24" y="39" width="24" height="12" rx="5" fill="#8b5cf6" />
      <text
        x="36"
        y="48.5"
        textAnchor="middle"
        className="fill-white text-[10px] font-black"
      >
        = ?
      </text>
    </svg>
  );
}
