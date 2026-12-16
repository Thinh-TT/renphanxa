interface ChoiceGridProps {
  choices: readonly number[];
  eliminatedValues: ReadonlySet<number>;
  shakingValue: number | null;
  correctValue: number | null;
  disabled?: boolean;
  onSelect: (value: number) => void;
}

export function ChoiceGrid({
  choices,
  eliminatedValues,
  shakingValue,
  correctValue,
  disabled = false,
  onSelect,
}: ChoiceGridProps) {
  return (
    <div
      className="grid grid-cols-2 gap-3.5 sm:gap-4"
      role="group"
      aria-label="Các lựa chọn đáp án"
    >
      {choices.map((value) => {
        const isEliminated = eliminatedValues.has(value);
        const isShaking = shakingValue === value;
        const isCorrect = correctValue === value;

        let stateClasses =
          'border-slate-200 bg-white text-slate-900 shadow-sm hover:border-sky-300 hover:bg-sky-50/60 active:scale-95';

        if (isCorrect) {
          stateClasses =
            'animate-pop-celebrate border-emerald-500 bg-emerald-500 text-white shadow-md';
        } else if (isEliminated) {
          stateClasses =
            'border-slate-200 bg-slate-100 text-slate-400 line-through opacity-55';
        }

        return (
          <button
            key={value}
            type="button"
            disabled={disabled || isEliminated || correctValue !== null}
            onClick={() => onSelect(value)}
            aria-label={`Chọn số ${value}`}
            className={`flex min-h-20 items-center justify-center rounded-3xl border-2 text-3xl font-extrabold tracking-tight transition-all sm:min-h-24 sm:text-4xl ${stateClasses} ${
              isShaking ? 'animate-gentle-shake border-rose-400 bg-rose-50 text-rose-700' : ''
            }`}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}
