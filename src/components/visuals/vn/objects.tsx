import type { ReactElement } from 'react';

export const OBJECT_SVGS = {
  house: () => (
    <g>
      <polygon points="20,56 60,22 100,56" fill="#ef4444" />
      <rect x="30" y="56" width="60" height="38" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
      <rect x="50" y="68" width="20" height="26" rx="3" fill="#92400e" />
      <rect x="36" y="64" width="10" height="10" rx="2" fill="#38bdf8" />
    </g>
  ),
  chair: () => (
    <g>
      <rect x="40" y="24" width="40" height="32" rx="6" fill="#f59e0b" />
      <rect x="34" y="54" width="52" height="10" rx="4" fill="#d97706" />
      <path d="M40 64 L40 94 M80 64 L80 94" stroke="#92400e" strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  table: () => (
    <g>
      <rect x="20" y="42" width="80" height="14" rx="5" fill="#d97706" />
      <path d="M32 56 L32 92 M88 56 L88 92" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  scissors: () => (
    <g>
      <path d="M36 32 L76 74 M76 32 L36 74" stroke="#64748b" strokeWidth="7" strokeLinecap="round" />
      <circle cx="34" cy="78" r="11" fill="none" stroke="#ef4444" strokeWidth="6" />
      <circle cx="78" cy="78" r="11" fill="none" stroke="#ef4444" strokeWidth="6" />
    </g>
  ),
  book: () => (
    <g>
      <rect x="28" y="26" width="64" height="68" rx="8" fill="#3b82f6" />
      <rect x="36" y="34" width="48" height="52" rx="4" fill="#ffffff" />
      <path d="M60 34 V86" stroke="#93c5fd" strokeWidth="3" />
      <path d="M42 46 H54 M42 56 H54 M66 46 H78 M66 56 H78" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  pen: () => (
    <g>
      <g transform="rotate(-35 60 60)">
        <rect x="52" y="24" width="16" height="58" rx="3" fill="#facc15" />
        <polygon points="52,82 68,82 60,96" fill="#fde68a" />
        <polygon points="58,91 62,91 60,96" fill="#1e293b" />
        <rect x="52" y="18" width="16" height="9" rx="2" fill="#f472b6" />
      </g>
    </g>
  ),
  hat: () => (
    <g>
      <path d="M36 66 Q38 30 60 30 Q82 30 84 66 Z" fill="#0ea5e9" />
      <rect x="36" y="58" width="48" height="8" fill="#facc15" />
      <ellipse cx="60" cy="68" rx="40" ry="9" fill="#0284c7" />
    </g>
  ),
  shoe: () => (
    <g>
      <path d="M26 76 H92 Q96 64 80 60 L64 40 L34 44 L26 76 Z" fill="#ef4444" />
      <rect x="24" y="74" width="70" height="9" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
    </g>
  ),
  sandal: () => (
    <g>
      <ellipse cx="44" cy="60" rx="14" ry="28" fill="#38bdf8" />
      <ellipse cx="76" cy="60" rx="14" ry="28" fill="#38bdf8" />
      <path d="M34 52 Q44 40 54 52 M66 52 Q76 40 86 52" stroke="#facc15" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  ),
  bed: () => (
    <g>
      <rect x="22" y="48" width="10" height="40" rx="3" fill="#92400e" />
      <rect x="88" y="56" width="10" height="32" rx="3" fill="#92400e" />
      <rect x="24" y="64" width="72" height="18" rx="4" fill="#38bdf8" />
      <rect x="34" y="52" width="18" height="12" rx="4" fill="#ffffff" />
    </g>
  ),
  broom: () => (
    <g>
      <path d="M74 22 L48 64" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
      <polygon points="38,60 58,72 44,96 24,84" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
    </g>
  ),
  drum: () => (
    <g>
      <rect x="28" y="38" width="64" height="46" rx="10" fill="#ef4444" />
      <ellipse cx="60" cy="40" rx="32" ry="10" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
      <path d="M36 52 L48 76 L60 52 L72 76 L84 52" stroke="#fde047" strokeWidth="3.5" fill="none" />
    </g>
  ),
  bicycle: () => (
    <g>
      <circle cx="34" cy="74" r="16" fill="none" stroke="#334155" strokeWidth="5" />
      <circle cx="86" cy="74" r="16" fill="none" stroke="#334155" strokeWidth="5" />
      <path d="M34 74 L56 74 L74 50 L48 50 Z M74 50 L86 74 M48 50 L44 38" stroke="#0ea5e9" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  shovel: () => (
    <g>
      <path d="M60 22 V62" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
      <rect x="48" y="18" width="24" height="8" rx="4" fill="#92400e" />
      <path d="M44 62 H76 V80 Q60 98 44 80 Z" fill="#94a3b8" />
    </g>
  ),
  lantern: () => (
    <g>
      <path d="M60 16 V28" stroke="#ca8a04" strokeWidth="3.5" />
      <ellipse cx="60" cy="56" rx="24" ry="26" fill="#ef4444" />
      <rect x="46" y="26" width="28" height="7" rx="3" fill="#facc15" />
      <rect x="46" y="80" width="28" height="7" rx="3" fill="#facc15" />
      <path d="M60 87 V98" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  bowl: () => (
    <g>
      <path d="M24 52 H96 Q90 88 60 88 Q30 88 24 52 Z" fill="#ffffff" stroke="#38bdf8" strokeWidth="4" />
      <rect x="46" y="86" width="28" height="6" rx="2" fill="#38bdf8" />
    </g>
  ),
  cup: () => (
    <g>
      <path d="M38 36 H82 L76 86 H44 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M42 54 H78 L75 84 H45 Z" fill="#38bdf8" opacity="0.65" />
    </g>
  ),
  ruler: () => (
    <g>
      <rect x="20" y="46" width="80" height="28" rx="4" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
      <path d="M32 46 V56 M44 46 V53 M56 46 V56 M68 46 V53 M80 46 V56" stroke="#78350f" strokeWidth="2.5" />
    </g>
  ),
  ribbon: () => (
    <g>
      <polygon points="24,40 56,58 24,76" fill="#f43f5e" />
      <polygon points="96,40 64,58 96,76" fill="#f43f5e" />
      <circle cx="60" cy="58" r="10" fill="#fb7185" />
    </g>
  ),
  flag: () => (
    <g>
      <path d="M30 22 V96" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
      <rect x="33" y="24" width="60" height="40" rx="4" fill="#ef4444" />
      <polygon points="63,34 66,42 75,42 68,47 70,55 63,50 56,55 58,47 51,42 60,42" fill="#facc15" />
    </g>
  ),
  car: () => (
    <g>
      <path d="M28 60 L38 40 H80 L92 60 Z" fill="#38bdf8" />
      <rect x="20" y="58" width="80" height="22" rx="8" fill="#0ea5e9" />
      <circle cx="38" cy="82" r="10" fill="#1e293b" />
      <circle cx="82" cy="82" r="10" fill="#1e293b" />
      <circle cx="38" cy="82" r="4" fill="#cbd5e1" />
      <circle cx="82" cy="82" r="4" fill="#cbd5e1" />
    </g>
  ),
  plate: () => (
    <g>
      <circle cx="60" cy="60" r="34" fill="#ffffff" stroke="#94a3b8" strokeWidth="3" />
      <circle cx="60" cy="60" r="22" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
    </g>
  ),
  scarf: () => (
    <g>
      <rect x="32" y="34" width="56" height="20" rx="10" fill="#f43f5e" />
      <rect x="54" y="48" width="18" height="42" rx="4" fill="#e11d48" />
    </g>
  ),
  ink: () => (
    <g>
      <rect x="38" y="42" width="44" height="46" rx="8" fill="#312e81" />
      <rect x="46" y="26" width="28" height="16" rx="3" fill="#4f46e5" />
      <rect x="46" y="56" width="28" height="18" rx="3" fill="#ffffff" />
    </g>
  ),
  mom: () => (
    <g>
      <circle cx="60" cy="52" r="26" fill="#451a03" />
      <circle cx="60" cy="56" r="20" fill="#fde68a" />
      <circle cx="52" cy="54" r="2.8" fill="#1e293b" />
      <circle cx="68" cy="54" r="2.8" fill="#1e293b" />
      <path d="M54 64 Q60 69 66 64" stroke="#be123c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M36 96 Q60 76 84 96 Z" fill="#f472b6" />
    </g>
  ),
  dad: () => (
    <g>
      <circle cx="60" cy="50" r="21" fill="#fde68a" />
      <path d="M40 46 Q60 22 80 46 Z" fill="#1e293b" />
      <circle cx="52" cy="50" r="2.8" fill="#1e293b" />
      <circle cx="68" cy="50" r="2.8" fill="#1e293b" />
      <path d="M54 60 Q60 65 66 60" stroke="#92400e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M34 96 Q60 74 86 96 Z" fill="#0ea5e9" />
    </g>
  ),
  grandma: () => (
    <g>
      <circle cx="60" cy="30" r="10" fill="#cbd5e1" />
      <circle cx="60" cy="52" r="22" fill="#e2e8f0" />
      <circle cx="60" cy="56" r="19" fill="#fde68a" />
      <circle cx="52" cy="54" r="4.5" fill="none" stroke="#475569" strokeWidth="2" />
      <circle cx="68" cy="54" r="4.5" fill="none" stroke="#475569" strokeWidth="2" />
      <path d="M36 96 Q60 76 84 96 Z" fill="#a855f7" />
    </g>
  ),
  kid_school: () => (
    <g>
      <circle cx="60" cy="48" r="20" fill="#fde68a" />
      <path d="M40 44 Q60 22 80 44 Z" fill="#1e293b" />
      <circle cx="52" cy="48" r="2.8" fill="#1e293b" />
      <circle cx="68" cy="48" r="2.8" fill="#1e293b" />
      <path d="M54 58 Q60 63 66 58" stroke="#be123c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M36 96 Q60 72 84 96 Z" fill="#ffffff" stroke="#38bdf8" strokeWidth="3" />
      <polygon points="56,78 64,78 60,90" fill="#ef4444" />
    </g>
  ),
  bookshelf: () => (
    <g>
      <rect x="28" y="22" width="64" height="76" rx="8" fill="#d97706" />
      <rect x="34" y="28" width="52" height="19" rx="3" fill="#92400e" />
      <rect x="34" y="51" width="52" height="19" rx="3" fill="#92400e" />
      <rect x="34" y="74" width="52" height="18" rx="3" fill="#92400e" />
      <rect x="38" y="31" width="8" height="16" rx="1" fill="#fb7185" />
      <rect x="48" y="31" width="8" height="16" rx="1" fill="#38bdf8" />
      <rect x="58" y="31" width="8" height="16" rx="1" fill="#facc15" />
      <rect x="42" y="54" width="8" height="16" rx="1" fill="#4ade80" />
      <rect x="52" y="54" width="8" height="16" rx="1" fill="#fb7185" />
    </g>
  ),
} satisfies Record<string, () => ReactElement>;
