import type { VnSightImageChoice, VnTone } from '@/engine/types';
import { VN_TONE_META } from '@/engine/vietnamese/phonology';
import { VnIllustrationSVG } from '@/components/visuals/vn/VnIllustrationSVG';

export type TextChoiceAccent =
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'rose'
  | 'teal';

interface TextChoiceGridProps {
  choices: readonly string[];
  eliminatedValues: ReadonlySet<string>;
  shakingValue: string | null;
  correctValue: string | null;
  disabled?: boolean;
  columns?: 2 | 3;
  size?: 'lg' | 'md' | 'tone';
  accent?: TextChoiceAccent;
  onSelect: (value: string) => void;
}

const HOVER_ACCENT: Record<TextChoiceAccent, string> = {
  sky: 'hover:border-sky-300 hover:bg-sky-50/70',
  emerald: 'hover:border-emerald-300 hover:bg-emerald-50/70',
  amber: 'hover:border-amber-300 hover:bg-amber-50/70',
  violet: 'hover:border-violet-300 hover:bg-violet-50/70',
  rose: 'hover:border-rose-300 hover:bg-rose-50/70',
  teal: 'hover:border-teal-300 hover:bg-teal-50/70',
};

export function TextChoiceGrid({
  choices,
  eliminatedValues,
  shakingValue,
  correctValue,
  disabled = false,
  columns = 2,
  size = 'md',
  accent = 'rose',
  onSelect,
}: TextChoiceGridProps) {
  const gridCols = columns === 3 ? 'grid-cols-3 gap-2.5 sm:gap-3' : 'grid-cols-2 gap-3 sm:gap-4';

  const buttonSizeClass =
    size === 'lg'
      ? 'min-h-24 text-4xl sm:min-h-28 sm:text-5xl'
      : size === 'tone'
        ? 'min-h-18 py-2 px-1 sm:min-h-20'
        : 'min-h-18 px-3 text-xl sm:min-h-22 sm:text-2xl';

  return (
    <div
      className={`grid ${gridCols}`}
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

        const toneMeta =
          size === 'tone' ? VN_TONE_META[value as VnTone] : undefined;

        return (
          <button
            key={value}
            type="button"
            disabled={disabled || isEliminated || correctValue !== null}
            onClick={() => onSelect(value)}
            aria-label={toneMeta ? toneMeta.label : `Chọn ${value}`}
            className={`font-display flex items-center justify-center rounded-3xl font-extrabold tracking-tight ${buttonSizeClass} ${stateClasses} ${
              isShaking
                ? 'animate-gentle-shake !border-rose-400 !bg-rose-50 !text-rose-700'
                : ''
            }`}
          >
            {toneMeta ? (
              <span className="flex flex-col items-center leading-none">
                <span
                  className={`text-2xl sm:text-3xl ${
                    isCorrect ? 'text-white' : toneMeta.colorClass
                  }`}
                >
                  {toneMeta.symbol}
                </span>
                <span className="mt-1 text-xs font-extrabold sm:text-sm">
                  {toneMeta.shortLabel}
                </span>
              </span>
            ) : (
              <span className="leading-tight break-words">{value}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface PictureChoiceGridProps {
  imageChoices: readonly VnSightImageChoice[];
  eliminatedValues: ReadonlySet<string>;
  shakingValue: string | null;
  correctValue: string | null;
  disabled?: boolean;
  onSelect: (id: string) => void;
}

export function PictureChoiceGrid({
  imageChoices,
  eliminatedValues,
  shakingValue,
  correctValue,
  disabled = false,
  onSelect,
}: PictureChoiceGridProps) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:gap-4"
      role="group"
      aria-label="Chọn hình minh họa đúng"
    >
      {imageChoices.map((choice) => {
        const isEliminated = eliminatedValues.has(choice.id);
        const isShaking = shakingValue === choice.id;
        const isCorrect = correctValue === choice.id;

        let stateClasses = 'clay-btn clay-btn-white hover:border-amber-300 hover:bg-amber-50/60';
        if (isCorrect) {
          stateClasses = 'clay-btn clay-btn-emerald animate-pop-celebrate';
        } else if (isEliminated) {
          stateClasses =
            'border-2 border-slate-200/80 bg-slate-100/90 opacity-45 shadow-none grayscale';
        }

        return (
          <button
            key={choice.id}
            type="button"
            disabled={disabled || isEliminated || correctValue !== null}
            onClick={() => onSelect(choice.id)}
            aria-label={`Chọn hình ${choice.word}`}
            className={`flex min-h-28 items-center justify-center rounded-3xl p-2.5 sm:min-h-34 sm:p-3 ${stateClasses} ${
              isShaking ? 'animate-gentle-shake !border-rose-400 !bg-rose-50' : ''
            }`}
          >
            <VnIllustrationSVG
              svgId={choice.svgId}
              className="h-26 w-26 sm:h-30 sm:w-30"
            />
          </button>
        );
      })}
    </div>
  );
}
