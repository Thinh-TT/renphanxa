interface MascotProps {
  mood?: 'happy' | 'encourage' | 'celebrate';
  size?: 'sm' | 'md' | 'lg';
  speech?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MascotProps['size']>, string> = {
  sm: 'h-10 w-10',
  md: 'h-16 w-16 sm:h-18 sm:w-18',
  lg: 'h-24 w-24',
};

export function Mascot({
  mood = 'happy',
  size = 'md',
  speech,
  className = '',
}: MascotProps) {
  const animClass =
    mood === 'celebrate'
      ? 'animate-mascot-hop'
      : mood === 'happy'
        ? 'animate-mascot-float'
        : '';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 96 96"
        className={`${SIZE_CLASSES[size]} ${animClass} shrink-0 select-none drop-shadow-sm`}
        role="img"
        aria-label="Linh vật Bé Cú Mây"
      >
        <defs>
          <radialGradient id="owl-body" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </radialGradient>
          <radialGradient id="owl-belly" cx="45%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fde68a" />
          </radialGradient>
          <radialGradient id="owl-beak" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="48" cy="87" rx="25" ry="5" fill="rgba(30, 41, 82, 0.12)" />

        {/* Little star cap */}
        <path
          d="M 48 6 L 52 14 L 60 15 L 54 20 L 56 28 L 48 24 L 40 28 L 42 20 L 36 15 L 44 14 Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Ear tufts */}
        <ellipse cx="27" cy="28" rx="9" ry="7" transform="rotate(-24 27 28)" fill="#0284c7" />
        <ellipse cx="69" cy="28" rx="9" ry="7" transform="rotate(24 69 28)" fill="#0284c7" />

        {/* Wings */}
        {mood === 'celebrate' ? (
          <>
            <ellipse cx="14" cy="44" rx="10" ry="15" transform="rotate(-38 14 44)" fill="#0ea5e9" />
            <ellipse cx="82" cy="44" rx="10" ry="15" transform="rotate(38 82 44)" fill="#0ea5e9" />
          </>
        ) : (
          <>
            <ellipse cx="17" cy="56" rx="9" ry="14" transform="rotate(14 17 56)" fill="#0ea5e9" />
            <ellipse cx="79" cy="56" rx="9" ry="14" transform="rotate(-14 79 56)" fill="#0ea5e9" />
          </>
        )}

        {/* Chubby clay body */}
        <rect x="20" y="22" width="56" height="60" rx="28" fill="url(#owl-body)" />
        {/* Top glossy highlight */}
        <ellipse cx="38" cy="30" rx="13" ry="5" fill="rgba(255,255,255,0.42)" />

        {/* Warm belly */}
        <ellipse cx="48" cy="63" rx="19" ry="15" fill="url(#owl-belly)" />

        {/* Eyes */}
        <circle cx="36" cy="43" r="10.5" fill="#ffffff" />
        <circle cx="60" cy="43" r="10.5" fill="#ffffff" />

        {mood === 'celebrate' ? (
          <>
            <path
              d="M 30 44 Q 36 37 42 44"
              fill="none"
              stroke="#1e2952"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 54 44 Q 60 37 66 44"
              fill="none"
              stroke="#1e2952"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="37" cy="43" r="5.2" fill="#1e2952" />
            <circle cx="59" cy="43" r="5.2" fill="#1e2952" />
            <circle cx="35.2" cy="40.8" r="2" fill="#ffffff" />
            <circle cx="57.2" cy="40.8" r="2" fill="#ffffff" />
          </>
        )}

        {/* Rosy cheeks */}
        <ellipse cx="26" cy="51" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.8" />
        <ellipse cx="70" cy="51" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.8" />

        {/* Beak */}
        <path
          d="M 43 49 Q 48 46 53 49 L 48 56 Z"
          fill="url(#owl-beak)"
          stroke="#d97706"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Little feet */}
        <ellipse cx="38" cy="83" rx="6" ry="3.5" fill="#f59e0b" />
        <ellipse cx="58" cy="83" rx="6" ry="3.5" fill="#f59e0b" />
      </svg>

      {speech && (
        <div className="rounded-2xl border border-sky-100 bg-sky-50/90 px-3 py-1.5 text-xs font-bold text-[var(--ink-kid)] shadow-xs sm:text-sm">
          {speech}
        </div>
      )}
    </div>
  );
}
