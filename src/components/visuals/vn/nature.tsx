import type { ReactElement } from 'react';

export const NATURE_SVGS = {
  leaf: () => (
    <g>
      <path d="M26 86 Q28 32 88 26 Q86 84 26 86 Z" fill="#22c55e" />
      <path d="M24 88 L82 32" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  grass: () => (
    <g>
      <path d="M36 88 Q28 48 44 34 Q48 64 52 88 Z" fill="#22c55e" />
      <path d="M54 88 Q56 38 66 26 Q66 60 68 88 Z" fill="#16a34a" />
      <path d="M70 88 Q74 52 88 40 Q82 68 82 88 Z" fill="#4ade80" />
    </g>
  ),
  sun: () => (
    <g>
      <circle cx="60" cy="60" r="22" fill="#facc15" />
      <path
        d="M60 18 V28 M60 92 V102 M18 60 H28 M92 60 H102 M30 30 L38 38 M82 82 L90 90 M90 30 L82 38 M38 82 L30 90"
        stroke="#f59e0b"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  ),
  moon: () => (
    <g>
      <path
        d="M72 24 A34 34 0 1 0 92 78 A26 26 0 1 1 72 24 Z"
        fill="#fde047"
        stroke="#eab308"
        strokeWidth="2.5"
      />
    </g>
  ),
  star: () => (
    <g>
      <polygon
        points="60,20 71,45 98,48 77,66 83,94 60,79 37,94 43,66 22,48 49,45"
        fill="#facc15"
        stroke="#eab308"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </g>
  ),
  lotus: () => (
    <g>
      <ellipse cx="60" cy="84" rx="34" ry="8" fill="#22c55e" />
      <ellipse cx="42" cy="62" rx="14" ry="20" fill="#f472b6" transform="rotate(-24 42 62)" />
      <ellipse cx="78" cy="62" rx="14" ry="20" fill="#f472b6" transform="rotate(24 78 62)" />
      <ellipse cx="60" cy="54" rx="14" ry="24" fill="#fb7185" />
    </g>
  ),
  rose: () => (
    <g>
      <path d="M60 58 V96" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="48" cy="76" rx="10" ry="5" fill="#22c55e" transform="rotate(-20 48 76)" />
      <circle cx="60" cy="44" r="20" fill="#ef4444" />
      <path d="M50 42 Q60 32 70 42 Q64 52 54 48" stroke="#fecaca" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  sunflower: () => (
    <g>
      <path d="M60 66 V98" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="48" r="26" fill="#facc15" />
      <circle cx="60" cy="48" r="14" fill="#78350f" />
    </g>
  ),
  wind: () => (
    <g>
      <path d="M22 44 H74 Q88 44 88 34 Q88 26 78 26" stroke="#38bdf8" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M18 62 H86 Q98 62 98 72 Q98 80 88 80" stroke="#0ea5e9" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M30 78 H64" stroke="#7dd3fc" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  well: () => (
    <g>
      <polygon points="24,42 60,20 96,42" fill="#b45309" />
      <path d="M34 42 V64 M86 42 V64" stroke="#78350f" strokeWidth="5" />
      <rect x="30" y="64" width="60" height="30" rx="6" fill="#94a3b8" />
      <path d="M30 78 H90" stroke="#cbd5e1" strokeWidth="3" />
    </g>
  ),
  kite: () => (
    <g>
      <polygon points="60,20 88,48 60,80 32,48" fill="#f43f5e" />
      <polygon points="60,20 88,48 60,48" fill="#facc15" />
      <path d="M60 80 Q50 92 66 100" stroke="#38bdf8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  bamboo: () => (
    <g>
      <path d="M48 20 V96 M72 26 V96" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />
      <path d="M44 46 H52 M44 70 H52 M68 52 H76 M68 74 H76" stroke="#86efac" strokeWidth="3" />
      <ellipse cx="34" cy="36" rx="10" ry="4" fill="#22c55e" transform="rotate(-25 34 36)" />
      <ellipse cx="86" cy="42" rx="10" ry="4" fill="#22c55e" transform="rotate(25 86 42)" />
    </g>
  ),
  banyan_tree: () => (
    <g>
      <rect x="52" y="56" width="16" height="38" rx="4" fill="#92400e" />
      <circle cx="42" cy="48" r="18" fill="#22c55e" />
      <circle cx="78" cy="48" r="18" fill="#16a34a" />
      <circle cx="60" cy="34" r="22" fill="#4ade80" />
    </g>
  ),
  sailboat: () => (
    <g>
      <path d="M24 74 H96 L84 90 H36 Z" fill="#b45309" />
      <polygon points="58,22 58,70 28,70" fill="#ffffff" stroke="#38bdf8" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="62,30 62,70 88,70" fill="#fb7185" />
    </g>
  ),
  fire: () => (
    <g>
      <path d="M60 20 Q88 48 82 74 Q76 92 60 92 Q44 92 38 74 Q32 48 60 20 Z" fill="#f97316" />
      <path d="M60 44 Q74 62 70 78 Q66 88 60 88 Q54 88 50 78 Q46 62 60 44 Z" fill="#facc15" />
    </g>
  ),
  garden: () => (
    <g>
      <rect x="18" y="68" width="84" height="24" rx="8" fill="#4ade80" />
      <circle cx="38" cy="54" r="12" fill="#f43f5e" />
      <circle cx="60" cy="46" r="12" fill="#facc15" />
      <circle cx="82" cy="54" r="12" fill="#a855f7" />
      <path d="M38 66 V78 M60 58 V78 M82 66 V78" stroke="#15803d" strokeWidth="3.5" />
    </g>
  ),
  mountain: () => (
    <g>
      <polygon points="18,88 52,30 86,88" fill="#16a34a" />
      <polygon points="52,88 78,42 104,88" fill="#22c55e" />
      <polygon points="44,44 52,30 60,44" fill="#ffffff" />
    </g>
  ),
  cloud: () => (
    <g>
      <circle cx="44" cy="64" r="18" fill="#e0f2fe" />
      <circle cx="62" cy="52" r="22" fill="#bae6fd" />
      <circle cx="80" cy="64" r="16" fill="#e0f2fe" />
      <rect x="44" y="64" width="36" height="18" fill="#e0f2fe" />
    </g>
  ),
} satisfies Record<string, () => ReactElement>;
