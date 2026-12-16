interface StarRewardProps {
  earnedStars: 1 | 2 | 3;
}

const STAR_PATH =
  'M 24 4 L 29.8 15.8 L 42.8 17.7 L 33.4 26.8 L 35.6 39.8 L 24 33.6 L 12.4 39.8 L 14.6 26.8 L 5.2 17.7 L 18.2 15.8 Z';

export function StarReward({ earnedStars }: StarRewardProps) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-1"
      aria-label={`Đạt ${earnedStars} trên 3 sao`}
    >
      {[1, 2, 3].map((slot) => {
        const filled = slot <= earnedStars;
        const sizeClass = slot === 2 ? 'h-16 w-16 -mt-3' : 'h-12 w-12';
        const delayMs = (slot - 1) * 110;

        return (
          <svg
            key={slot}
            viewBox="0 0 48 48"
            className={`${sizeClass} select-none ${
              filled ? 'animate-clay-pop-in drop-shadow-md' : 'opacity-65'
            }`}
            style={filled ? { animationDelay: `${delayMs}ms` } : undefined}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`star-gold-${slot}`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </radialGradient>
            </defs>
            <path
              d={STAR_PATH}
              fill={filled ? `url(#star-gold-${slot})` : '#e2e8f0'}
              stroke={filled ? '#b45309' : '#cbd5e1'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {filled && (
              <circle cx="20" cy="17" r="2.6" fill="rgba(255,255,255,0.65)" />
            )}
          </svg>
        );
      })}
    </div>
  );
}
