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
        <path
          d="M 24 14 L 35 32 Q 36 34 33 34 L 15 34 Q 12 34 13 32 Z"
          fill="#f43f5e"
          stroke="#be123c"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle
          cx="49"
          cy="25"
          r="10"
          fill="#0ea5e9"
          stroke="#0369a1"
          strokeWidth="2"
        />
        <circle cx="45.5" cy="21.5" r="2.2" fill="rgba(255,255,255,0.5)" />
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

  if (mode === 'vn-blending') {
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
          fill="#ffe4e6"
          stroke="#fda4af"
          strokeWidth="2"
        />
        <rect x="11" y="21" width="22" height="30" rx="8" fill="#ffffff" stroke="#fb7185" strokeWidth="2" />
        <text x="22" y="42" textAnchor="middle" className="fill-rose-600 text-[18px] font-black">
          c
        </text>
        <text x="36" y="41" textAnchor="middle" className="fill-rose-400 text-[14px] font-black">
          +
        </text>
        <rect x="39" y="21" width="22" height="30" rx="8" fill="#f43f5e" />
        <text x="50" y="42" textAnchor="middle" className="fill-white text-[18px] font-black">
          á
        </text>
      </svg>
    );
  }

  if (mode === 'vn-spelling') {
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
          fill="#ccfbf1"
          stroke="#5eead4"
          strokeWidth="2"
        />
        <rect x="12" y="20" width="21" height="32" rx="8" fill="#ffffff" stroke="#14b8a6" strokeWidth="2" />
        <text x="22.5" y="42" textAnchor="middle" className="fill-teal-700 text-[17px] font-black">
          c
        </text>
        <rect x="39" y="20" width="21" height="32" rx="8" fill="#0d9488" />
        <text x="49.5" y="42" textAnchor="middle" className="fill-white text-[17px] font-black">
          k
        </text>
      </svg>
    );
  }

  if (mode === 'vn-sight-reading') {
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
        <circle cx="36" cy="28" r="11" fill="#fb923c" />
        <polygon points="27,22 28,13 33,19" fill="#fb923c" />
        <polygon points="45,22 44,13 39,19" fill="#fb923c" />
        <circle cx="32" cy="27" r="1.7" fill="#1e293b" />
        <circle cx="40" cy="27" r="1.7" fill="#1e293b" />
        <rect x="15" y="44" width="42" height="16" rx="7" fill="#ffffff" stroke="#f59e0b" strokeWidth="2" />
        <text x="36" y="56" textAnchor="middle" className="fill-amber-900 text-[11px] font-black">
          mèo
        </text>
      </svg>
    );
  }

  if (mode === 'vn-sentence') {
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
        <rect x="12" y="18" width="22" height="15" rx="6" fill="#8b5cf6" />
        <text x="23" y="29" textAnchor="middle" className="fill-white text-[9.5px] font-black">
          Bé
        </text>
        <rect x="38" y="18" width="22" height="15" rx="6" fill="#ffffff" stroke="#a78bfa" strokeWidth="1.8" />
        <text x="49" y="29" textAnchor="middle" className="fill-violet-700 text-[9.5px] font-black">
          đi
        </text>
        <rect x="20" y="39" width="32" height="15" rx="6" fill="#ffffff" stroke="#a78bfa" strokeWidth="1.8" />
        <text x="36" y="50" textAnchor="middle" className="fill-violet-700 text-[9.5px] font-black">
          học.
        </text>
      </svg>
    );
  }

  if (mode === 'vn-phonics-tiles') {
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
          fill="#e0f2fe"
          stroke="#7dd3fc"
          strokeWidth="2"
        />
        <rect x="10" y="18" width="22" height="24" rx="7" fill="#0ea5e9" />
        <text x="21" y="35" textAnchor="middle" className="fill-white text-[14px] font-black">
          b
        </text>
        <rect x="34" y="18" width="18" height="24" rx="7" fill="#fbbf24" />
        <text x="43" y="35" textAnchor="middle" className="fill-amber-950 text-[14px] font-black">
          a
        </text>
        <rect x="54" y="18" width="10" height="24" rx="5" fill="#fb7185" />
        <text x="59" y="34" textAnchor="middle" className="fill-white text-[13px] font-black">
          ´
        </text>
        <rect x="18" y="46" width="36" height="15" rx="7" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="36" y="57" textAnchor="middle" className="fill-sky-800 text-[11px] font-black">
          bá
        </text>
      </svg>
    );
  }

  if (mode === 'vn-phonics-wheel') {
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
          fill="#d1fae5"
          stroke="#6ee7b7"
          strokeWidth="2"
        />
        <rect x="13" y="12" width="22" height="48" rx="9" fill="#ffffff" stroke="#34d399" strokeWidth="2" />
        <text x="24" y="25" textAnchor="middle" className="fill-slate-400 text-[9px] font-bold">
          b
        </text>
        <rect x="15" y="29" width="18" height="14" rx="5" fill="#10b981" />
        <text x="24" y="40" textAnchor="middle" className="fill-white text-[11px] font-black">
          c
        </text>
        <text x="24" y="54" textAnchor="middle" className="fill-slate-400 text-[9px] font-bold">
          m
        </text>
        <rect x="38" y="24" width="22" height="24" rx="8" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.8" />
        <text x="49" y="41" textAnchor="middle" className="fill-amber-950 text-[14px] font-black">
          -a
        </text>
      </svg>
    );
  }

  if (mode === 'vn-phonics-context') {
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
          fill="#f3e8ff"
          stroke="#d8b4fe"
          strokeWidth="2"
        />
        <rect x="12" y="14" width="22" height="20" rx="6" fill="#ffffff" stroke="#c084fc" strokeWidth="1.8" />
        <text x="23" y="28" textAnchor="middle" className="fill-violet-800 text-[11px] font-black">
          cá
        </text>
        <rect x="38" y="14" width="22" height="20" rx="6" fill="#8b5cf6" />
        <text x="49" y="28" textAnchor="middle" className="fill-white text-[11px] font-black">
          cà
        </text>
        <rect x="12" y="38" width="22" height="20" rx="6" fill="#ffffff" stroke="#c084fc" strokeWidth="1.8" />
        <text x="23" y="52" textAnchor="middle" className="fill-violet-800 text-[11px] font-black">
          cả
        </text>
        <rect x="38" y="38" width="22" height="20" rx="6" fill="#ffffff" stroke="#c084fc" strokeWidth="1.8" />
        <text x="49" y="52" textAnchor="middle" className="fill-violet-800 text-[11px] font-black">
          ca
        </text>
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
