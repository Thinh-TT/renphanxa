import { Volume2 } from 'lucide-react';
import { Mascot } from '@/components/ui';
import type { VnSentenceVisual } from '@/engine/types';
import { VnIllustrationSVG } from './VnIllustrationSVG';

interface SentenceCardProps {
  visual: VnSentenceVisual;
  placedIndices?: readonly number[];
  lockedFirstSlot?: boolean;
  solved: boolean;
  correctAnswer: string;
  showHint: boolean;
  shakingTray?: boolean;
  onRemovePlaced?: (trayPosition: number) => void;
  onSpeak: () => void;
}

export function SentenceCard({
  visual,
  placedIndices = [],
  lockedFirstSlot = false,
  solved,
  correctAnswer,
  showHint,
  shakingTray = false,
  onRemovePlaced,
  onSpeak,
}: SentenceCardProps) {
  if (visual.variant === 'order-words') {
    const scrambled = visual.scrambledTokens ?? [];
    const totalSlots = scrambled.length;

    return (
      <div className="clay-card flex flex-col items-center gap-3 p-3.5 sm:p-5">
        <div className="flex w-full items-center justify-center gap-3 sm:gap-4">
          <VnIllustrationSVG
            svgId={visual.svgId}
            className="h-18 w-18 sm:h-22 sm:w-22"
          />
          <button
            type="button"
            onClick={onSpeak}
            aria-label="Nghe câu mẫu"
            className="clay-btn inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-violet-200 bg-violet-50 px-3.5 py-2 text-sm font-extrabold text-violet-700 hover:bg-violet-100"
          >
            <Volume2 className="h-5 w-5 shrink-0" />
            <span>Nghe câu</span>
          </button>
        </div>

        {/* Sentence tray */}
        <div
          className={`flex min-h-16 w-full flex-wrap items-center justify-center gap-2 rounded-2xl border-2 p-2.5 transition-colors ${
            solved
              ? 'border-emerald-300 bg-emerald-50/70'
              : 'border-dashed border-violet-200 bg-violet-50/40'
          } ${shakingTray ? 'animate-gentle-shake !border-rose-400 !bg-rose-50' : ''}`}
        >
          {Array.from({ length: totalSlots }, (_, slotIdx) => {
            const tokenIdx = placedIndices[slotIdx];
            const token =
              tokenIdx !== undefined ? scrambled[tokenIdx] : undefined;
            const isLocked = lockedFirstSlot && slotIdx === 0;

            if (token === undefined) {
              return (
                <span
                  key={slotIdx}
                  className="inline-flex h-11 min-w-14 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white/70 text-xs font-bold text-slate-400"
                >
                  {slotIdx + 1}
                </span>
              );
            }

            return (
              <button
                key={slotIdx}
                type="button"
                disabled={solved || isLocked}
                onClick={() => onRemovePlaced?.(slotIdx)}
                className={`font-display inline-flex min-h-11 items-center rounded-xl border-2 px-3.5 text-lg font-extrabold shadow-xs transition-transform active:scale-95 sm:text-xl ${
                  solved
                    ? 'border-emerald-400 bg-emerald-500 text-white'
                    : isLocked
                      ? 'border-amber-400 bg-amber-100 text-amber-900'
                      : 'border-violet-300 bg-white text-violet-900 hover:bg-rose-50'
                }`}
              >
                {token}
              </button>
            );
          })}
        </div>

        {showHint && !solved && (
          <div className="animate-clay-pop-in flex w-full items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 sm:text-sm">
            <Mascot mood="encourage" size="sm" />
            <span>Mẹo: Đầu câu luôn viết hoa nhé! Bé thử xếp tiếp nào.</span>
          </div>
        )}
      </div>
    );
  }

  // cloze-reading
  const keyword = visual.keywordHint ?? '';
  const renderWithHighlight = (text: string) => {
    if (!showHint || !keyword) {
      return text;
    }
    const idx = text.toLowerCase().indexOf(keyword.toLowerCase());
    if (idx === -1) {
      return text;
    }
    return (
      <>
        {text.slice(0, idx)}
        <span className="rounded-lg bg-amber-200/80 px-1 text-amber-950">
          {text.slice(idx, idx + keyword.length)}
        </span>
        {text.slice(idx + keyword.length)}
      </>
    );
  };

  return (
    <div className="clay-card flex flex-col items-center gap-3 p-4 sm:p-5">
      <div className="flex w-full items-center justify-center gap-3 sm:gap-4">
        <VnIllustrationSVG
          svgId={visual.svgId}
          className="h-20 w-20 sm:h-24 sm:w-24"
        />
        <button
          type="button"
          onClick={onSpeak}
          aria-label="Nghe đọc câu"
          className="clay-btn inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-violet-200 bg-violet-50 px-3.5 py-2 text-sm font-extrabold text-violet-700 hover:bg-violet-100"
        >
          <Volume2 className="h-5 w-5 shrink-0" />
          <span>Nghe đọc</span>
        </button>
      </div>

      <p className="font-display text-center text-xl leading-relaxed font-extrabold text-[var(--ink-kid)] sm:text-2xl">
        <span>{renderWithHighlight(visual.beforeBlank ?? '')}</span>
        <span
          className={`mx-1.5 inline-flex min-w-16 items-center justify-center rounded-xl border-2 px-3 py-0.5 ${
            solved
              ? 'border-emerald-400 bg-emerald-100 text-emerald-800'
              : 'border-dashed border-violet-400 bg-violet-50 text-violet-600'
          }`}
        >
          {solved ? correctAnswer : '......'}
        </span>
        <span>{renderWithHighlight(visual.afterBlank ?? '')}</span>
      </p>

      {showHint && !solved && (
        <div className="animate-clay-pop-in flex w-full items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 sm:text-sm">
          <Mascot mood="encourage" size="sm" />
          <span>
            Chú ý gợi ý màu vàng: <strong>{keyword}</strong> nhé!
          </span>
        </div>
      )}
    </div>
  );
}
