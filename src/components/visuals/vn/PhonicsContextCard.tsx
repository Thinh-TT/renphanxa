import { Volume2 } from 'lucide-react';
import { Mascot } from '@/components/ui';
import type {
  PhonicsReadingMode,
  VnPhonicsContextVisual,
} from '@/engine/types';
import { VN_TONE_META } from '@/engine/vietnamese/phonology';
import { VnIllustrationSVG } from './VnIllustrationSVG';

interface PhonicsContextCardProps {
  visual: VnPhonicsContextVisual;
  readingMode: PhonicsReadingMode;
  onChangeReadingMode: (mode: PhonicsReadingMode) => void;
  onSpeak: () => void;
  lastWrongWord: string | null;
  showHint: boolean;
  isSolved: boolean;
}

export function PhonicsContextCard({
  visual,
  readingMode,
  onChangeReadingMode,
  onSpeak,
  lastWrongWord,
  showHint,
  isSolved,
}: PhonicsContextCardProps) {
  return (
    <div
      className={`clay-card flex flex-col items-center gap-3.5 p-4 sm:gap-4 sm:p-6 ${
        isSolved ? 'animate-pop-celebrate ring-4 ring-emerald-300' : ''
      }`}
    >
      {/* Reading mode toggle pill: Đánh vần | Đọc trơn */}
      <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => onChangeReadingMode('spelling')}
          className={`min-h-[44px] rounded-xl px-4 text-sm font-extrabold transition ${
            readingMode === 'spelling'
              ? 'bg-white text-violet-700 shadow-xs'
              : 'text-slate-500'
          }`}
        >
          Chế độ Đánh vần
        </button>
        <button
          type="button"
          onClick={() => onChangeReadingMode('fluent')}
          className={`min-h-[44px] rounded-xl px-4 text-sm font-extrabold transition ${
            readingMode === 'fluent'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-500'
          }`}
        >
          Chế độ Đọc trơn
        </button>
      </div>

      {/* Illustration + Big Speaker Button */}
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <VnIllustrationSVG
          svgId={visual.svgId}
          alt={visual.displayWord}
          className="h-32 w-32 sm:h-40 sm:w-40"
        />

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onSpeak}
            aria-label="Nghe âm thanh"
            className="clay-btn clay-btn-violet inline-flex min-h-[76px] min-w-[76px] items-center justify-center rounded-3xl text-white sm:min-h-[84px] sm:min-w-[84px]"
          >
            <Volume2 className="h-10 w-10" />
          </button>
          <span className="text-xs font-extrabold text-[var(--ink-muted)]">
            {readingMode === 'spelling' ? 'Bấm nghe đánh vần' : 'Bấm nghe đọc trơn'}
          </span>
        </div>
      </div>

      {/* Contrast type badge */}
      <div className="text-sm font-bold text-[var(--ink-muted)]">
        {isSolved ? (
          <span className="text-emerald-600">
            Đúng rồi!{' '}
            <span className="font-phonics text-lg font-bold">
              {visual.displayWord}
            </span>
          </span>
        ) : lastWrongWord ? (
          <span className="text-rose-600">
            Vừa rồi là tiếng{' '}
            <span className="font-phonics text-lg font-bold">
              &ldquo;{lastWrongWord}&rdquo;
            </span>{' '}
            — nghe kỹ lại nhé!
          </span>
        ) : visual.contrastType === 'tone-contrast' ? (
          'Chú ý nghe kỹ dấu thanh nhé!'
        ) : (
          'Chú ý nghe kỹ âm đầu nhé!'
        )}
      </div>

      {/* 2nd-wrong visual hint with Mascot */}
      {showHint && !isSolved && (
        <div className="clay-card-soft flex w-full items-center justify-center gap-2.5 border-amber-200 bg-amber-50/90 px-3.5 py-2.5">
          <Mascot mood="encourage" size="sm" />
          <div className="text-sm font-bold text-amber-900">
            Tách tiếng:{' '}
            <span className="font-phonics text-lg text-sky-700">
              {visual.target.onset}
            </span>
            <span className="mx-1 text-slate-400">–</span>
            <span className="font-phonics text-lg text-amber-700">
              {visual.target.rime}
            </span>
            {visual.target.tone !== 'ngang' && (
              <>
                <span className="mx-1 text-slate-400">–</span>
                <span className="text-rose-700">
                  {VN_TONE_META[visual.target.tone].label}
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
