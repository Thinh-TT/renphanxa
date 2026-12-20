import type { ReactElement } from 'react';

export const FOOD_SVGS = {
  orange: () => (
    <g>
      <circle cx="60" cy="64" r="28" fill="#f97316" />
      <circle cx="50" cy="54" r="7" fill="#fdba74" opacity="0.55" />
      <path d="M60 36 Q62 24 72 22" stroke="#15803d" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="72" cy="29" rx="10" ry="5" fill="#22c55e" transform="rotate(-20 72 29)" />
    </g>
  ),
  banana: () => (
    <g>
      <path
        d="M28 74 Q42 96 86 64 Q94 56 88 32 Q74 62 34 64 Z"
        fill="#facc15"
        stroke="#eab308"
        strokeWidth="2"
      />
      <rect x="84" y="27" width="6" height="8" rx="2" fill="#78350f" />
    </g>
  ),
  lemon: () => (
    <g>
      <ellipse cx="60" cy="62" rx="28" ry="24" fill="#84cc16" />
      <circle cx="52" cy="54" r="5" fill="#bef264" opacity="0.6" />
      <ellipse cx="68" cy="30" rx="9" ry="5" fill="#16a34a" transform="rotate(-25 68 30)" />
    </g>
  ),
  mango: () => (
    <g>
      <path
        d="M58 30 Q86 30 88 58 Q88 88 54 90 Q32 88 34 62 Q36 32 58 30 Z"
        fill="#fbbf24"
      />
      <ellipse cx="52" cy="52" rx="7" ry="12" fill="#fef08a" opacity="0.5" transform="rotate(20 52 52)" />
      <path d="M58 30 L60 20" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  watermelon: () => (
    <g>
      <path d="M22 52 Q60 106 98 52 Z" fill="#16a34a" />
      <path d="M28 52 Q60 94 92 52 Z" fill="#ef4444" />
      <circle cx="48" cy="62" r="2.2" fill="#1e293b" />
      <circle cx="60" cy="68" r="2.2" fill="#1e293b" />
      <circle cx="72" cy="62" r="2.2" fill="#1e293b" />
    </g>
  ),
  strawberry: () => (
    <g>
      <path d="M34 44 Q60 34 86 44 Q84 86 60 94 Q36 86 34 44 Z" fill="#ef4444" />
      <path d="M40 38 L52 44 L60 32 L68 44 L80 38 L66 48 L54 48 Z" fill="#22c55e" />
      <circle cx="50" cy="58" r="2" fill="#fef08a" />
      <circle cx="68" cy="58" r="2" fill="#fef08a" />
      <circle cx="60" cy="74" r="2" fill="#fef08a" />
    </g>
  ),
  starfruit: () => (
    <g>
      <polygon
        points="60,22 70,46 96,48 76,65 82,92 60,77 38,92 44,65 24,48 50,46"
        fill="#a3e635"
        stroke="#65a30d"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="60" r="3" fill="#365314" />
    </g>
  ),
  corn: () => (
    <g>
      <ellipse cx="60" cy="54" rx="16" ry="30" fill="#facc15" />
      <path d="M40 52 Q40 88 60 92 Q46 74 44 52 Z" fill="#22c55e" />
      <path d="M80 52 Q80 88 60 92 Q74 74 76 52 Z" fill="#16a34a" />
      <path d="M50 40 H70 M48 52 H72 M50 64 H70" stroke="#eab308" strokeWidth="2.5" />
    </g>
  ),
  milk: () => (
    <g>
      <rect x="38" y="34" width="44" height="58" rx="6" fill="#f8fafc" stroke="#38bdf8" strokeWidth="3" />
      <polygon points="38,34 60,20 82,34" fill="#38bdf8" />
      <rect x="44" y="52" width="32" height="22" rx="4" fill="#bae6fd" />
      <circle cx="60" cy="63" r="6" fill="#0284c7" />
    </g>
  ),
  bread: () => (
    <g>
      <ellipse cx="60" cy="62" rx="34" ry="18" fill="#d97706" transform="rotate(-14 60 62)" />
      <path d="M44 58 L52 50 M58 54 L66 46 M72 50 L78 44" stroke="#fef3c7" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  pho: () => (
    <g>
      <path d="M26 56 H94 Q90 88 60 88 Q30 88 26 56 Z" fill="#38bdf8" />
      <ellipse cx="60" cy="56" rx="34" ry="8" fill="#fef3c7" />
      <path d="M44 38 Q48 28 44 22 M60 36 Q64 26 60 20 M76 38 Q80 28 76 22" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M68 54 L94 34" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M74 56 L98 40" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  egg: () => (
    <g>
      <path d="M60 24 Q84 26 84 62 Q84 92 60 92 Q36 92 36 62 Q36 26 60 24 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
      <ellipse cx="50" cy="48" rx="6" ry="10" fill="#ffffff" opacity="0.8" transform="rotate(15 50 48)" />
    </g>
  ),
  sticky_rice: () => (
    <g>
      <path d="M28 62 H92 Q86 88 60 88 Q34 88 28 62 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
      <path d="M32 62 Q60 30 88 62 Z" fill="#ef4444" />
      <circle cx="52" cy="52" r="2.5" fill="#fca5a5" />
      <circle cx="64" cy="48" r="2.5" fill="#fca5a5" />
      <circle cx="72" cy="55" r="2.5" fill="#fca5a5" />
    </g>
  ),
  radish: () => (
    <g>
      <path d="M56 38 L46 20 M60 36 L60 16 M64 38 L74 20" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
      <path d="M44 42 Q60 36 76 42 Q76 74 60 94 Q44 74 44 42 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
    </g>
  ),
  pomelo: () => (
    <g>
      <path d="M60 26 Q86 30 86 64 Q86 90 60 90 Q34 90 34 64 Q34 30 60 26 Z" fill="#84cc16" />
      <ellipse cx="70" cy="24" rx="10" ry="5" fill="#16a34a" transform="rotate(-18 70 24)" />
    </g>
  ),
  gac_fruit: () => (
    <g>
      <ellipse cx="60" cy="60" rx="26" ry="30" fill="#ef4444" />
      <circle cx="48" cy="48" r="3" fill="#b91c1c" />
      <circle cx="66" cy="56" r="3" fill="#b91c1c" />
      <circle cx="54" cy="70" r="3" fill="#b91c1c" />
      <path d="M60 30 L60 20" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  peanut: () => (
    <g>
      <ellipse cx="52" cy="68" rx="16" ry="18" fill="#d97706" />
      <ellipse cx="68" cy="48" rx="14" ry="16" fill="#f59e0b" />
      <ellipse cx="52" cy="68" rx="9" ry="11" fill="#fde68a" opacity="0.35" />
    </g>
  ),
  longan: () => (
    <g>
      <path d="M60 22 L44 44 M60 22 L76 44" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="42" cy="62" r="18" fill="#d97706" />
      <circle cx="76" cy="62" r="18" fill="#b45309" />
      <circle cx="37" cy="55" r="4" fill="#fde68a" opacity="0.5" />
    </g>
  ),
  turmeric: () => (
    <g>
      <ellipse cx="52" cy="64" rx="22" ry="15" fill="#b47b3a" transform="rotate(-18 52 64)" />
      <circle cx="74" cy="74" r="14" fill="#f59e0b" stroke="#b47b3a" strokeWidth="3" />
      <circle cx="74" cy="74" r="8" fill="#fbbf24" />
      <path d="M58 46 Q62 28 74 34 Q68 46 58 46 Z" fill="#22c55e" />
    </g>
  ),
} satisfies Record<string, () => ReactElement>;
