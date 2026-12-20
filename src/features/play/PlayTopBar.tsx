import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ProgressBar } from '@/components/ui';

type PlayAccent = 'sky' | 'emerald' | 'amber' | 'violet' | 'rose' | 'teal';

interface PlayTopBarProps {
  current: number;
  total: number;
  stars: number;
  accent: PlayAccent;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  quickOptionLabel?: string;
  quickOptionAriaLabel?: string;
  quickOptionContent?: ReactNode;
}

const ACCENT_ICON_TEXT: Record<PlayAccent, string> = {
  sky: 'text-sky-600',
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
  violet: 'text-violet-600',
  rose: 'text-rose-600',
  teal: 'text-teal-600',
};

const ACCENT_PILL: Record<PlayAccent, string> = {
  sky: 'border-sky-200 bg-sky-50 text-sky-900',
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  amber: 'border-amber-200 bg-amber-50 text-amber-900',
  violet: 'border-violet-200 bg-violet-50 text-violet-900',
  rose: 'border-rose-200 bg-rose-50 text-rose-900',
  teal: 'border-teal-200 bg-teal-50 text-teal-900',
};

export function PlayTopBar({
  current,
  total,
  stars,
  accent,
  soundEnabled,
  onToggleSound,
  onBack,
  quickOptionLabel,
  quickOptionAriaLabel = 'Tùy chỉnh nhanh',
  quickOptionContent,
}: PlayTopBarProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <div className="relative flex items-center gap-2 sm:gap-3">
      <button
        type="button"
        onClick={onBack}
        className="clay-btn clay-btn-white inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-2xl text-[var(--ink-kid)] sm:min-h-14 sm:min-w-14"
        aria-label="Quay lại trang chủ"
      >
        <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
      </button>

      <ProgressBar
        current={current}
        total={total}
        stars={stars}
        accent={accent}
      />

      {quickOptionContent && quickOptionLabel && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setPopoverOpen((prev) => !prev)}
            aria-expanded={popoverOpen}
            aria-label={quickOptionAriaLabel}
            className={`clay-btn inline-flex min-h-12 shrink-0 items-center gap-1 rounded-2xl border-2 px-2.5 text-xs font-extrabold shadow-xs sm:min-h-14 sm:px-3.5 sm:text-sm ${ACCENT_PILL[accent]}`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="max-w-22 truncate sm:max-w-none">{quickOptionLabel}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                popoverOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {popoverOpen && (
            <>
              <div
                className="fixed inset-0 z-20 bg-slate-900/15 backdrop-blur-[1px]"
                onClick={() => setPopoverOpen(false)}
                aria-hidden="true"
              />
              <div
                role="dialog"
                aria-label={quickOptionAriaLabel}
                className="clay-card animate-clay-pop-in absolute top-14 right-0 z-30 w-72 p-4 sm:top-16 sm:w-80"
                onClick={() => setPopoverOpen(false)}
              >
                {quickOptionContent}
              </div>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onToggleSound}
        aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
        className="clay-btn clay-btn-white inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-2xl sm:min-h-14 sm:min-w-14"
      >
        {soundEnabled ? (
          <Volume2 className={`h-5 w-5 sm:h-6 sm:w-6 ${ACCENT_ICON_TEXT[accent]}`} />
        ) : (
          <VolumeX className="h-5 w-5 text-slate-400 sm:h-6 sm:w-6" />
        )}
      </button>
    </div>
  );
}
