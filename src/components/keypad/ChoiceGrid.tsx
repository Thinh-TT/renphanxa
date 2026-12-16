type ChoiceAccent = 'sky' | 'emerald' | 'amber' | 'violet';

interface ChoiceGridProps {
  choices: readonly number[];
  eliminatedValues: ReadonlySet<number>;
  shakingValue: number | null;
  correctValue: number | null;
  disabled?: boolean;
  accent?: ChoiceAccent;
  onSelect: (value: number) => void;
}

const HOVER_ACCENT: Record<ChoiceAccent, string> = {
  sky: 'hover:border-sky-300 hover:bg-sky-50/70',
  emerald: 'hover:border-emerald-300 hover:bg-emerald-50/70',
  amber: 'hover:border-amber-300 hover:bg-amber-50/70',
  violet: 'hover:border-violet-300 hover:bg-violet-50/70',
};

export function ChoiceGrid({
  choices,
  eliminatedValues,
  shakingValue,
  correctValue,
  disabled = false,
  accent = 'sky',
  onSelect,
}: ChoiceGridProps) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:gap-4"
      role="group"
      aria-label="Các lựa chọn đáp án"
    >
      {choices.map((value) => {
        const isEliminated = eliminatedValues.has(value);
        const isShaking = shakingValue === value;
        const isCorrect = correctValue === value;

        let stateClasses = `clay-btn clay-btn-white ${HOVER_ACCENT[accent]}`;

        if (isCorrect) {
          stateClasses = 'clay-btn clay-btn-emerald animate-pop-celebrate';
        } else if (isEliminated) {
          stateClasses =
            'border-2 border-slate-200/80 bg-slate-100/90 text-slate-400 line-through opacity-55 shadow-none';
        }

        return (
          <button
            key={value}
            type="button"
            disabled={disabled || isEliminated || correctValue !== null}
            onClick={() => onSelect(value)}
            aria-label={`Chọn số ${value}`}
            className={`font-display tabular-nums flex min-h-20 items-center justify-center rounded-3xl text-4xl font-extrabold tracking-tight sm:min-h-24 sm:text-5xl ${stateClasses} ${
              isShaking
                ? 'animate-gentle-shake !border-rose-400 !bg-rose-50 !text-rose-700'
                : ''
            }`}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}
