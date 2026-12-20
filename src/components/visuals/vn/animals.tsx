import type { ReactElement } from 'react';

export const ANIMAL_SVGS = {
  fish: () => (
    <g>
      <path d="M26 60 Q14 42 18 60 Q14 78 26 60 Z" fill="#fb923c" />
      <ellipse cx="62" cy="60" rx="34" ry="22" fill="#38bdf8" />
      <path d="M54 38 Q64 24 72 39 Z" fill="#0284c7" />
      <path d="M28 60 L14 44 L16 76 Z" fill="#0ea5e9" />
      <circle cx="80" cy="54" r="5" fill="#ffffff" />
      <circle cx="81" cy="54" r="2.6" fill="#1e293b" />
      <path d="M88 64 Q82 68 77 64" stroke="#0369a1" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="52" cy="58" r="3" fill="#bae6fd" opacity="0.7" />
      <circle cx="62" cy="66" r="2.5" fill="#bae6fd" opacity="0.7" />
    </g>
  ),
  chicken: () => (
    <g>
      <path d="M52 20 Q58 12 63 22 Q70 14 71 25" fill="#ef4444" />
      <ellipse cx="56" cy="68" rx="26" ry="22" fill="#fde047" />
      <circle cx="64" cy="40" r="16" fill="#fef08a" />
      <polygon points="79,39 90,43 78,47" fill="#f97316" />
      <circle cx="68" cy="37" r="3" fill="#1e293b" />
      <path d="M32 62 Q22 50 34 52" fill="#facc15" />
      <path d="M50 88 L50 98 M64 88 L64 98" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  cow: () => (
    <g>
      <ellipse cx="60" cy="68" rx="28" ry="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="48" cy="64" r="7" fill="#334155" />
      <circle cx="72" cy="72" r="6" fill="#334155" />
      <rect x="38" y="28" width="44" height="34" rx="16" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M40 30 Q30 18 44 24" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M80 30 Q90 18 76 24" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" fill="none" />
      <ellipse cx="60" cy="54" rx="16" ry="10" fill="#fbcfe8" />
      <circle cx="54" cy="53" r="2.2" fill="#be185d" />
      <circle cx="66" cy="53" r="2.2" fill="#be185d" />
      <circle cx="49" cy="40" r="3" fill="#1e293b" />
      <circle cx="71" cy="40" r="3" fill="#1e293b" />
    </g>
  ),
  rabbit: () => (
    <g>
      <ellipse cx="46" cy="28" rx="7" ry="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
      <ellipse cx="74" cy="28" rx="7" ry="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
      <ellipse cx="46" cy="29" rx="3.5" ry="12" fill="#fbcfe8" />
      <ellipse cx="74" cy="29" rx="3.5" ry="12" fill="#fbcfe8" />
      <circle cx="60" cy="60" r="24" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="50" cy="55" r="3.2" fill="#1e293b" />
      <circle cx="70" cy="55" r="3.2" fill="#1e293b" />
      <polygon points="56,62 64,62 60,67" fill="#f472b6" />
      <circle cx="44" cy="64" r="4" fill="#fbcfe8" opacity="0.7" />
      <circle cx="76" cy="64" r="4" fill="#fbcfe8" opacity="0.7" />
    </g>
  ),
  dog: () => (
    <g>
      <ellipse cx="32" cy="52" rx="10" ry="18" fill="#b45309" transform="rotate(14 32 52)" />
      <ellipse cx="88" cy="52" rx="10" ry="18" fill="#b45309" transform="rotate(-14 88 52)" />
      <circle cx="60" cy="58" r="26" fill="#f59e0b" />
      <ellipse cx="60" cy="68" rx="14" ry="10" fill="#fef3c7" />
      <ellipse cx="60" cy="64" rx="5.5" ry="4" fill="#1e293b" />
      <circle cx="49" cy="51" r="3.5" fill="#1e293b" />
      <circle cx="71" cy="51" r="3.5" fill="#1e293b" />
      <path d="M55 72 Q60 78 65 72" stroke="#92400e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  turtle: () => (
    <g>
      <ellipse cx="30" cy="78" rx="7" ry="10" fill="#4ade80" />
      <ellipse cx="72" cy="78" rx="7" ry="10" fill="#4ade80" />
      <circle cx="92" cy="56" r="12" fill="#4ade80" />
      <circle cx="96" cy="53" r="2.5" fill="#1e293b" />
      <path d="M22 72 Q52 24 84 72 Z" fill="#15803d" />
      <path d="M36 66 Q52 40 68 66" stroke="#86efac" strokeWidth="3" fill="none" />
      <rect x="20" y="68" width="66" height="8" rx="4" fill="#a3e635" />
    </g>
  ),
  cat: () => (
    <g>
      <polygon points="34,46 38,20 54,36" fill="#fb923c" />
      <polygon points="86,46 82,20 66,36" fill="#fb923c" />
      <polygon points="39,42 41,26 51,37" fill="#fed7aa" />
      <polygon points="81,42 79,26 69,37" fill="#fed7aa" />
      <circle cx="60" cy="62" r="26" fill="#fdba74" />
      <circle cx="49" cy="57" r="3.5" fill="#1e293b" />
      <circle cx="71" cy="57" r="3.5" fill="#1e293b" />
      <polygon points="56,64 64,64 60,69" fill="#f43f5e" />
      <path d="M28 62 L44 64 M28 70 L44 69 M92 62 L76 64 M92 70 L76 69" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  ),
  goat: () => (
    <g>
      <path d="M44 30 Q36 14 48 18" stroke="#94a3b8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M76 30 Q84 14 72 18" stroke="#94a3b8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="60" cy="58" rx="22" ry="24" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M54 80 L60 94 L66 80 Z" fill="#cbd5e1" />
      <circle cx="50" cy="52" r="3.2" fill="#1e293b" />
      <circle cx="70" cy="52" r="3.2" fill="#1e293b" />
      <ellipse cx="60" cy="66" rx="8" ry="5" fill="#fbcfe8" />
    </g>
  ),
  duck: () => (
    <g>
      <ellipse cx="56" cy="70" rx="26" ry="20" fill="#fde047" />
      <circle cx="68" cy="40" r="16" fill="#fef08a" />
      <ellipse cx="86" cy="43" rx="11" ry="5.5" fill="#f97316" />
      <circle cx="72" cy="36" r="3" fill="#1e293b" />
      <path d="M38 66 Q50 58 60 72" stroke="#eab308" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  ant: () => (
    <g>
      <circle cx="34" cy="66" r="14" fill="#991b1b" />
      <circle cx="58" cy="60" r="10" fill="#b91c1c" />
      <circle cx="80" cy="52" r="12" fill="#dc2626" />
      <circle cx="84" cy="49" r="2.5" fill="#ffffff" />
      <path d="M82 40 L90 26 M74 40 L76 26" stroke="#7f1d1d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M52 68 L44 86 M60 68 L62 86 M66 66 L76 84" stroke="#7f1d1d" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  bee: () => (
    <g>
      <ellipse cx="50" cy="38" rx="12" ry="16" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2" transform="rotate(-18 50 38)" />
      <ellipse cx="70" cy="38" rx="12" ry="16" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2" transform="rotate(18 70 38)" />
      <ellipse cx="60" cy="64" rx="26" ry="18" fill="#facc15" />
      <path d="M46 49 L46 79 M60 46 L60 82 M74 50 L74 78" stroke="#1e293b" strokeWidth="6" />
      <circle cx="79" cy="59" r="2.8" fill="#1e293b" />
    </g>
  ),
  frog: () => (
    <g>
      <circle cx="42" cy="40" r="12" fill="#22c55e" />
      <circle cx="78" cy="40" r="12" fill="#22c55e" />
      <circle cx="42" cy="40" r="6" fill="#ffffff" />
      <circle cx="78" cy="40" r="6" fill="#ffffff" />
      <circle cx="42" cy="40" r="3" fill="#1e293b" />
      <circle cx="78" cy="40" r="3" fill="#1e293b" />
      <ellipse cx="60" cy="66" rx="30" ry="22" fill="#4ade80" />
      <ellipse cx="60" cy="73" rx="18" ry="11" fill="#dcfce7" />
      <path d="M44 64 Q60 76 76 64" stroke="#15803d" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  buffalo: () => (
    <g>
      <path d="M38 36 Q18 22 30 16" stroke="#334155" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M82 36 Q102 22 90 16" stroke="#334155" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="60" cy="64" rx="28" ry="24" fill="#475569" />
      <ellipse cx="60" cy="72" rx="16" ry="11" fill="#64748b" />
      <circle cx="49" cy="52" r="3.2" fill="#ffffff" />
      <circle cx="71" cy="52" r="3.2" fill="#ffffff" />
      <circle cx="54" cy="72" r="2.2" fill="#0f172a" />
      <circle cx="66" cy="72" r="2.2" fill="#0f172a" />
    </g>
  ),
  bird: () => (
    <g>
      <ellipse cx="58" cy="64" rx="24" ry="19" fill="#38bdf8" />
      <circle cx="74" cy="44" r="14" fill="#7dd3fc" />
      <polygon points="87,42 98,46 87,50" fill="#f97316" />
      <path d="M42 56 Q28 46 34 66" fill="#0284c7" />
      <circle cx="77" cy="41" r="2.8" fill="#1e293b" />
      <path d="M52 82 L52 94 M64 82 L64 94" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  worm: () => (
    <g>
      <path
        d="M24 72 Q36 52 50 66 Q64 80 76 58 Q84 44 92 48"
        stroke="#84cc16"
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="90" cy="48" r="10" fill="#a3e635" />
      <circle cx="93" cy="46" r="2.5" fill="#1e293b" />
      <path d="M88 53 Q93 56 96 52" stroke="#365314" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  ),
  lion: () => (
    <g>
      <circle cx="60" cy="60" r="34" fill="#d97706" />
      <circle cx="60" cy="60" r="22" fill="#fde047" />
      <circle cx="51" cy="55" r="3" fill="#1e293b" />
      <circle cx="69" cy="55" r="3" fill="#1e293b" />
      <polygon points="56,62 64,62 60,67" fill="#92400e" />
    </g>
  ),
  squirrel: () => (
    <g>
      <path d="M42 78 Q16 56 26 30 Q36 16 48 34" fill="#b45309" />
      <ellipse cx="66" cy="68" rx="18" ry="18" fill="#d97706" />
      <circle cx="74" cy="44" r="14" fill="#f59e0b" />
      <polygon points="68,34 72,20 79,32" fill="#d97706" />
      <circle cx="79" cy="42" r="2.8" fill="#1e293b" />
      <circle cx="88" cy="46" r="2.5" fill="#7c2d12" />
    </g>
  ),
  snake: () => (
    <g>
      <path
        d="M26 78 Q42 86 58 74 Q74 62 56 50 Q40 40 66 32 Q86 26 90 42"
        stroke="#22c55e"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="90" cy="42" r="9" fill="#4ade80" />
      <circle cx="92" cy="39" r="2.2" fill="#1e293b" />
      <path d="M98 44 L106 42 M98 44 L106 47" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  horse: () => (
    <g>
      <path d="M42 26 Q34 46 38 70" stroke="#78350f" strokeWidth="10" strokeLinecap="round" fill="none" />
      <ellipse cx="60" cy="68" rx="22" ry="20" fill="#b45309" />
      <path d="M48 28 L72 28 L78 58 Q60 66 48 56 Z" fill="#d97706" />
      <circle cx="66" cy="40" r="3" fill="#1e293b" />
      <ellipse cx="64" cy="54" rx="10" ry="6" fill="#fde68a" />
    </g>
  ),
  deer: () => (
    <g>
      <path d="M46 28 L38 14 M38 20 L32 18 M74 28 L82 14 M82 20 L88 18" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="60" cy="60" rx="20" ry="24" fill="#d97706" />
      <circle cx="51" cy="52" r="3" fill="#1e293b" />
      <circle cx="69" cy="52" r="3" fill="#1e293b" />
      <circle cx="60" cy="66" r="4" fill="#1e293b" />
      <circle cx="50" cy="74" r="2.5" fill="#fef3c7" />
      <circle cx="70" cy="74" r="2.5" fill="#fef3c7" />
    </g>
  ),
  pig: () => (
    <g>
      <polygon points="34,42 36,24 50,34" fill="#f472b6" />
      <polygon points="86,42 84,24 70,34" fill="#f472b6" />
      <circle cx="60" cy="60" r="27" fill="#fbcfe8" />
      <ellipse cx="60" cy="65" rx="12" ry="8" fill="#f472b6" />
      <circle cx="55" cy="65" r="2.2" fill="#831843" />
      <circle cx="65" cy="65" r="2.2" fill="#831843" />
      <circle cx="48" cy="51" r="3.2" fill="#1e293b" />
      <circle cx="72" cy="51" r="3.2" fill="#1e293b" />
    </g>
  ),
  tiger: () => (
    <g>
      <circle cx="38" cy="36" r="9" fill="#f97316" />
      <circle cx="82" cy="36" r="9" fill="#f97316" />
      <circle cx="60" cy="60" r="26" fill="#fb923c" />
      <path d="M52 36 L60 44 L68 36 M36 56 L46 58 M74 58 L84 56" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <ellipse cx="60" cy="68" rx="12" ry="9" fill="#ffffff" />
      <circle cx="50" cy="53" r="3" fill="#1e293b" />
      <circle cx="70" cy="53" r="3" fill="#1e293b" />
      <polygon points="56,63 64,63 60,67" fill="#1e293b" />
    </g>
  ),
  mouse: () => (
    <g>
      <circle cx="38" cy="38" r="14" fill="#94a3b8" />
      <circle cx="82" cy="38" r="14" fill="#94a3b8" />
      <circle cx="38" cy="38" r="8" fill="#fbcfe8" />
      <circle cx="82" cy="38" r="8" fill="#fbcfe8" />
      <ellipse cx="60" cy="66" rx="24" ry="20" fill="#cbd5e1" />
      <circle cx="50" cy="60" r="3" fill="#1e293b" />
      <circle cx="70" cy="60" r="3" fill="#1e293b" />
      <circle cx="60" cy="71" r="4" fill="#f472b6" />
    </g>
  ),
  crab: () => (
    <g>
      <ellipse cx="60" cy="64" rx="28" ry="18" fill="#38bdf8" />
      <circle cx="34" cy="40" r="10" fill="#0284c7" />
      <circle cx="86" cy="40" r="10" fill="#0284c7" />
      <path d="M36 52 L34 44 M84 52 L86 44 M34 72 L20 82 M86 72 L100 82 M42 78 L32 90 M78 78 L88 90" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="44" r="4" fill="#ffffff" />
      <circle cx="70" cy="44" r="4" fill="#ffffff" />
      <circle cx="50" cy="44" r="2.2" fill="#1e293b" />
      <circle cx="70" cy="44" r="2.2" fill="#1e293b" />
    </g>
  ),
  toad: () => (
    <g>
      <ellipse cx="60" cy="70" rx="30" ry="22" fill="#92754f" />
      <ellipse cx="60" cy="76" rx="20" ry="13" fill="#e7dcc8" />
      <circle cx="44" cy="48" r="8" fill="#92754f" />
      <circle cx="76" cy="48" r="8" fill="#92754f" />
      <circle cx="44" cy="48" r="3.5" fill="#1e293b" />
      <circle cx="76" cy="48" r="3.5" fill="#1e293b" />
      <circle cx="40" cy="66" r="3" fill="#785a32" />
      <circle cx="80" cy="66" r="3" fill="#785a32" />
    </g>
  ),
} satisfies Record<string, () => ReactElement>;
