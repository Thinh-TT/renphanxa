import { Volume2 } from 'lucide-react';
import { Mascot } from '@/components/ui';
import type { VnSpellingVisual } from '@/engine/types';
import { VnIllustrationSVG } from './VnIllustrationSVG';

interface SpellingCardProps {
  visual: VnSpellingVisual;
  solved: boolean;
  correctOption: string;
  showHint: boolean;
  onSpeak: () => void;
}

export function SpellingCard({
  visual,
  solved,
  correctOption,
  showHint,
  onSpeak,
}: SpellingCardProps) {
  const showTriggerHighlight = showHint && visual.triggerHighlight;
  const afterChars = visual.afterBlank;

  return (
    <div className="clay-card flex flex-col items-center gap-3 p-4 sm:gap-4 sm:p-5">
      <div className="flex w-full items-center justify-center gap-3 sm:gap-5">
        <VnIllustrationSVG
          svgId={visual.svgId}
          alt={visual.fullWord}
          className="h-22 w-22 sm:h-26 sm:w-26"
        />

        <button
          type="button"
          onClick={onSpeak}
          aria-label="Nghe đọc từ"
          className="clay-btn inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-teal-200 bg-teal-50 px-4 py-2 text-sm font-extrabold text-teal-800 hover:bg-teal-100"
        >
          <Volume2 className="h-5 w-5 shrink-0" />
          <span>Nghe từ</span>
        </button>
      </div>

      {/* Target phrase with bright blank */}
      <div className="font-display flex flex-wrap items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/90 px-4 py-3 text-3xl font-extrabold tracking-wide text-[var(--ink-kid)] sm:text-4xl">
        <span>{visual.beforeBlank}</span>
        <span
          className={`mx-1 inline-flex min-w-11 items-center justify-center rounded-xl border-2 px-2 py-0.5 ${
            solved
              ? 'border-emerald-400 bg-emerald-100 text-emerald-800'
              : 'border-dashed border-teal-400 bg-teal-50 text-teal-700'
          }`}
        >
          {solved ? correctOption : '?'}
        </span>
        {showTriggerHighlight && afterChars.length > 0 ? (
          <span>
            <span className="rounded-lg bg-amber-200/80 px-1 text-amber-950">
              {afterChars.slice(0, visual.triggerHighlight!.length)}
            </span>
            {afterChars.slice(visual.triggerHighlight!.length)}
          </span>
        ) : (
          <span>{afterChars}</span>
        )}
      </div>

      {showHint && !solved && (
        <div className="animate-clay-pop-in flex w-full items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 sm:text-sm">
          <Mascot mood="encourage" size="sm" />
          <span>{visual.ruleHint}</span>
        </div>
      )}
    </div>
  );
}
