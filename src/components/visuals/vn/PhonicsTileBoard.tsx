import { Volume2 } from 'lucide-react';
import { Mascot } from '@/components/ui';
import type { VnPhonicsTilesVisual, VnTone } from '@/engine/types';
import { composeSyllable, VN_TONE_META } from '@/engine/vietnamese/phonology';
import { VnIllustrationSVG } from './VnIllustrationSVG';

interface PhonicsTileBoardProps {
  visual: VnPhonicsTilesVisual;
  chosenOnset: string | null;
  chosenRime: string | null;
  chosenTone: VnTone | null;
  isSolved: boolean;
  shakeSlots: boolean;
  showHint: boolean;
  onClearSlot: (slot: 'onset' | 'rime' | 'tone') => void;
  onSpeakTarget: () => void;
}

export function PhonicsTileBoard({
  visual,
  chosenOnset,
  chosenRime,
  chosenTone,
  isSolved,
  shakeSlots,
  showHint,
  onClearSlot,
  onSpeakTarget,
}: PhonicsTileBoardProps) {
  const composedPreview =
    chosenOnset && chosenRime
      ? composeSyllable(chosenOnset, chosenRime, chosenTone ?? 'ngang')
      : chosenOnset
        ? `${chosenOnset}...`
        : chosenRime
          ? `...${chosenRime}`
          : '?';

  const onsetWrong =
    shakeSlots && chosenOnset !== null && chosenOnset !== visual.onset;
  const rimeWrong =
    shakeSlots && chosenRime !== null && chosenRime !== visual.rime;
  const toneWrong =
    shakeSlots && chosenTone !== null && chosenTone !== visual.tone;

  return (
    <div
      data-drop-board="true"
      className={`clay-card flex flex-col gap-3 p-3.5 sm:gap-4 sm:p-5 ${
        isSolved ? 'animate-pop-celebrate ring-4 ring-emerald-300' : ''
      }`}
    >
      {/* Top Row: Illustration + Speaker + Live Composed Word */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <VnIllustrationSVG
            svgId={visual.svgId}
            alt={visual.word}
            className="h-20 w-20 sm:h-24 sm:w-24"
          />
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">
              Nghe và ghép tiếng
            </span>
            <span className="font-phonics text-3xl font-bold text-[var(--ink-kid)] sm:text-4xl">
              {composedPreview}
            </span>
            {isSolved && (
              <span className="text-sm font-bold text-emerald-600">
                {visual.word} — Đúng rồi!
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onSpeakTarget}
          aria-label="Nghe lại tiếng cần ghép"
          className="clay-btn clay-btn-sky inline-flex min-h-[72px] min-w-[72px] shrink-0 items-center justify-center rounded-2xl text-white"
        >
          <Volume2 className="h-8 w-8" />
        </button>
      </div>

      {/* Drop Board: 3 Slots (Âm đầu + Vần + Dấu thanh) */}
      <div
        data-drop-board="true"
        className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 sm:gap-2.5"
      >
        {/* Onset slot */}
        <button
          type="button"
          data-drop-slot="onset"
          onClick={() => !isSolved && chosenOnset && onClearSlot('onset')}
          disabled={isSolved}
          className={`font-phonics flex min-h-[76px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-2 py-2 transition-all sm:min-h-[84px] ${
            chosenOnset
              ? 'animate-tile-snap-in border-solid border-sky-400 bg-sky-100 text-sky-900'
              : 'border-sky-300 bg-sky-50/70 text-sky-500'
          } ${onsetWrong ? 'animate-gentle-shake border-rose-400 bg-rose-50' : ''}`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wide opacity-80">
            Âm đầu
          </span>
          <span className="text-3xl font-bold leading-tight sm:text-4xl">
            {chosenOnset ?? (showHint ? visual.onset : '?')}
          </span>
        </button>

        <span className="font-display text-2xl font-extrabold text-slate-300">
          +
        </span>

        {/* Rime slot */}
        <button
          type="button"
          data-drop-slot="rime"
          onClick={() => !isSolved && chosenRime && onClearSlot('rime')}
          disabled={isSolved}
          className={`font-phonics flex min-h-[76px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-2 py-2 transition-all sm:min-h-[84px] ${
            chosenRime
              ? 'animate-tile-snap-in border-solid border-amber-400 bg-amber-100 text-amber-950'
              : 'border-amber-300 bg-amber-50/70 text-amber-600'
          } ${rimeWrong ? 'animate-gentle-shake border-rose-400 bg-rose-50' : ''}`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wide opacity-80">
            Vần
          </span>
          <span className="text-3xl font-bold leading-tight sm:text-4xl">
            {chosenRime ?? (showHint ? visual.rime : '?')}
          </span>
        </button>

        <span className="font-display text-2xl font-extrabold text-slate-300">
          +
        </span>

        {/* Tone slot */}
        <button
          type="button"
          data-drop-slot="tone"
          onClick={() => !isSolved && chosenTone && onClearSlot('tone')}
          disabled={isSolved}
          className={`font-phonics flex min-h-[76px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-2 py-2 transition-all sm:min-h-[84px] ${
            chosenTone
              ? 'animate-tile-snap-in border-solid border-rose-400 bg-rose-100 text-rose-900'
              : 'border-rose-300 bg-rose-50/70 text-rose-500'
          } ${toneWrong ? 'animate-gentle-shake border-rose-500 bg-rose-100' : ''}`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wide opacity-80">
            Dấu thanh
          </span>
          <span className="text-3xl font-bold leading-tight sm:text-4xl">
            {chosenTone
              ? VN_TONE_META[chosenTone].symbol
              : showHint
                ? VN_TONE_META[visual.tone].symbol
                : '?'}
          </span>
        </button>
      </div>

      {/* Gentle 2nd-wrong visual hint */}
      {showHint && !isSolved && (
        <div className="clay-card-soft flex items-center gap-2.5 border-amber-200 bg-amber-50/90 px-3 py-2">
          <Mascot mood="encourage" size="sm" />
          <div className="text-sm font-bold text-amber-900">
            Gợi ý nè:{' '}
            <span className="font-phonics text-sky-700">{visual.onset}</span> +{' '}
            <span className="font-phonics text-amber-700">{visual.rime}</span> +{' '}
            <span className="text-rose-700">
              {VN_TONE_META[visual.tone].label}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
