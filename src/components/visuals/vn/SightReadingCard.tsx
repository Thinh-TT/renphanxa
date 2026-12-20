import { Eye, Volume2 } from 'lucide-react';
import { Mascot } from '@/components/ui';
import type { VnSightReadingVisual } from '@/engine/types';
import { VnIllustrationSVG } from './VnIllustrationSVG';

interface SightReadingCardProps {
  visual: VnSightReadingVisual;
  hiddenForFlash: boolean;
  flashDurationMs: number;
  flashCycleKey: number;
  solved: boolean;
  showHint: boolean;
  onReplayFlash: () => void;
  onSpeak: () => void;
}

export function SightReadingCard({
  visual,
  hiddenForFlash,
  flashDurationMs,
  flashCycleKey,
  solved,
  showHint,
  onReplayFlash,
  onSpeak,
}: SightReadingCardProps) {
  if (visual.variant === 'picture-to-word') {
    return (
      <div className="clay-card flex flex-col items-center gap-3 p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <VnIllustrationSVG
            svgId={visual.svgId}
            alt={visual.word}
            className="h-32 w-32 sm:h-36 sm:w-36"
          />
          <button
            type="button"
            onClick={onSpeak}
            aria-label="Nghe gợi ý âm thanh"
            className="clay-btn inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-2 text-sm font-extrabold text-amber-800 hover:bg-amber-100"
          >
            <Volume2 className="h-5 w-5 shrink-0" />
            <span>Nghe</span>
          </button>
        </div>

        {showHint && !solved && (
          <div className="animate-clay-pop-in flex w-full items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 sm:text-sm">
            <Mascot mood="encourage" size="sm" />
            <span className="flex flex-wrap items-center gap-1.5">
              <span>Đánh vần:</span>
              {visual.syllableParts.map((part, idx) => (
                <span
                  key={idx}
                  className="rounded-lg bg-white px-2 py-0.5 text-sm font-extrabold shadow-2xs"
                >
                  <span className="text-sky-700">{part.onset}</span>
                  <span className="text-amber-700">{part.rimeWithTone}</span>
                </span>
              ))}
            </span>
          </div>
        )}
      </div>
    );
  }

  // word-to-picture
  return (
    <div className="clay-card flex flex-col items-center gap-2.5 p-4 sm:p-5">
      {!hiddenForFlash ? (
        <>
          <div className="flex items-center gap-3">
            {showHint || solved ? (
              <div className="font-display flex flex-wrap items-center justify-center gap-2 text-3xl font-extrabold sm:text-4xl">
                {visual.syllableParts.map((part, idx) => (
                  <span key={idx}>
                    <span className="text-sky-700">{part.onset}</span>
                    <span className="text-amber-700">{part.rimeWithTone}</span>
                  </span>
                ))}
              </div>
            ) : (
              <div className="font-display text-3xl font-extrabold text-[var(--ink-kid)] sm:text-4xl">
                {visual.word}
              </div>
            )}

            <button
              type="button"
              onClick={onSpeak}
              aria-label="Nghe đọc từ"
              className="clay-btn inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          {flashDurationMs > 0 && !solved && !showHint && (
            <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-amber-100">
              <div
                key={flashCycleKey}
                className="animate-flash-drain h-full w-full rounded-full bg-amber-400"
                style={{ animationDuration: `${flashDurationMs}ms` }}
              />
            </div>
          )}
        </>
      ) : (
        <div className="flex min-h-14 items-center justify-center">
          <button
            type="button"
            onClick={onReplayFlash}
            className="clay-btn clay-btn-amber inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 text-base font-extrabold"
          >
            <Eye className="h-5 w-5" />
            Xem lại chữ
          </button>
        </div>
      )}

      {showHint && !solved && (
        <div className="animate-clay-pop-in flex w-full items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 sm:text-sm">
          <Mascot mood="encourage" size="sm" />
          <span>Bé tách màu âm đầu và vần rồi đọc chậm lại nhé!</span>
        </div>
      )}
    </div>
  );
}
