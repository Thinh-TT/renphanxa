import { Star } from 'lucide-react';

interface StarRewardProps {
  earnedStars: 1 | 2 | 3;
}

export function StarReward({ earnedStars }: StarRewardProps) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-2"
      aria-label={`Đạt ${earnedStars} trên 3 sao`}
    >
      {[1, 2, 3].map((slot) => {
        const filled = slot <= earnedStars;
        const sizeClass = slot === 2 ? 'h-16 w-16 -mt-3' : 'h-12 w-12';
        return (
          <Star
            key={slot}
            className={`${sizeClass} transition-transform ${
              filled
                ? 'animate-pop-celebrate fill-amber-400 text-amber-500 drop-shadow-sm'
                : 'fill-slate-200 text-slate-300'
            }`}
          />
        );
      })}
    </div>
  );
}
