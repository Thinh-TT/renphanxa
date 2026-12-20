import { Volume2 } from 'lucide-react';
import { Mascot } from '@/components/ui';
import type { VnBlendingVisual, VnTone } from '@/engine/types';
import { VN_TONE_META } from '@/engine/vietnamese/phonology';
import { VnIllustrationSVG } from './VnIllustrationSVG';

interface BlendingCardProps {
  visual: VnBlendingVisual;
  solved: boolean;
  showHint: boolean;
  chosenOnset?: string | null;
  chosenRime?: string | null;
  chosenTone?: VnTone | null;
  onSpeak: () => void;
  onClearSlot?: (slot: 'onset' | 'rime' | 'tone') => void;
}

export function BlendingCard({
  visual,
  solved,
  showHint,
  chosenOnset,
  chosenRime,
  chosenTone,
  onSpeak,
  onClearSlot,
}: BlendingCardProps) {
  const toneMeta = VN_TONE_META[visual.tone];
  const isAssemble = visual.variant === 'assemble-syllable';
  const showFull = solved || showHint;

  return (
    <div className="clay-card flex flex-col items-center gap-2.5 p-3.5 sm:gap-3 sm:p-5">
      <div className="flex w-full items-center justify-center gap-3 sm:gap-4">
        <VnIllustrationSVG
          svgId={visual.svgId}
          alt={visual.word}
          className="h-24 w-24 sm:h-28 sm:w-28"
        />

        <div className="flex flex-col items-start gap-1.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
            {visual.word !== visual.targetSyllable ? visual.word : 'Nghe và ghép tiếng'}
          </div>
          <button
            type="button"
            onClick={onSpeak}
            aria-label="Nghe đọc mẫu"
            className="clay-btn inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-extrabold text-rose-700 hover:bg-rose-100"
          >
            <Volume2 className="h-5 w-5 shrink-0" />
            <span>Nghe lại</span>
          </button>
        </div>
      </div>

      {/* Formula / Assembly Slots */}
      {isAssemble ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={!chosenOnset || solved}
            onClick={() => onClearSlot?.('onset')}
            className={`font-display flex min-h-14 min-w-16 items-center justify-center rounded-2xl border-2 px-3 text-2xl font-extrabold transition-all sm:min-h-16 sm:text-3xl ${
              chosenOnset
                ? 'border-sky-400 bg-sky-50 text-sky-800 shadow-xs'
                : 'border-dashed border-sky-300 bg-sky-50/40 text-sky-400'
            }`}
          >
            {chosenOnset ?? 'Âm'}
          </button>

          <span className="font-display text-xl font-extrabold text-slate-400">+</span>

          <button
            type="button"
            disabled={!chosenRime || solved}
            onClick={() => onClearSlot?.('rime')}
            className={`font-display flex min-h-14 min-w-18 items-center justify-center rounded-2xl border-2 px-3 text-2xl font-extrabold transition-all sm:min-h-16 sm:text-3xl ${
              chosenRime
                ? 'border-amber-400 bg-amber-50 text-amber-800 shadow-xs'
                : 'border-dashed border-amber-300 bg-amber-50/40 text-amber-500'
            }`}
          >
            {chosenRime ?? 'Vần'}
          </button>

          <span className="font-display text-xl font-extrabold text-slate-400">+</span>

          <button
            type="button"
            disabled={!chosenTone || solved}
            onClick={() => onClearSlot?.('tone')}
            className={`font-display flex min-h-14 min-w-16 items-center justify-center rounded-2xl border-2 px-3 text-xl font-extrabold transition-all sm:min-h-16 sm:text-2xl ${
              chosenTone
                ? 'border-violet-400 bg-violet-50 text-violet-800 shadow-xs'
                : 'border-dashed border-violet-300 bg-violet-50/40 text-violet-400'
            }`}
          >
            {chosenTone ? VN_TONE_META[chosenTone].symbol : 'Dấu'}
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          {visual.onset !== '' && (
            <>
              <span className="font-display inline-flex min-h-13 min-w-14 items-center justify-center rounded-2xl border-2 border-sky-200 bg-sky-50 px-3 text-2xl font-extrabold text-sky-800 sm:text-3xl">
                {visual.onset}
              </span>
              <span className="font-display text-xl font-extrabold text-slate-400">+</span>
            </>
          )}

          <span
            className={`font-display inline-flex min-h-13 min-w-16 items-center justify-center rounded-2xl border-2 px-3 text-2xl font-extrabold sm:text-3xl ${
              visual.variant === 'missing-rime' && !solved
                ? 'border-dashed border-amber-400 bg-amber-50 text-amber-600'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {visual.variant === 'missing-rime' && !showFull ? '?' : visual.rime}
          </span>

          <span className="font-display text-xl font-extrabold text-slate-400">+</span>

          <span
            className={`font-display inline-flex min-h-13 min-w-14 items-center justify-center rounded-2xl border-2 px-3 text-2xl font-extrabold sm:text-3xl ${
              visual.variant === 'missing-tone' && !solved
                ? 'border-dashed border-violet-400 bg-violet-50 text-violet-600'
                : 'border-violet-200 bg-violet-50 text-violet-800'
            }`}
          >
            {visual.variant === 'missing-tone' && !showFull ? '?' : toneMeta.symbol}
          </span>
        </div>
      )}

      {solved && (
        <div className="animate-clay-pop-in rounded-2xl bg-emerald-100/90 px-4 py-1 text-center font-display text-2xl font-extrabold text-emerald-800 sm:text-3xl">
          {visual.targetSyllable}
        </div>
      )}

      {showHint && !solved && (
        <div className="animate-clay-pop-in flex w-full items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 sm:text-sm">
          <Mascot mood="encourage" size="sm" />
          <span>
            Nghe chậm từng phần: <strong className="text-sky-700">{visual.onset || '—'}</strong> ·{' '}
            <strong className="text-amber-700">{visual.rime}</strong> ·{' '}
            <strong className="text-violet-700">{toneMeta.label}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
