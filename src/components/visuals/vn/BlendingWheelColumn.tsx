import { useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { PhonicsOnset } from '@/engine/vietnamese/phonics';

interface BlendingWheelColumnProps {
  items: readonly PhonicsOnset[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

const ITEM_HEIGHT_PX = 76;

/**
 * Vertical CSS scroll-snap wheel tailored for iPad touch inertia.
 * Keeps top/bottom spacers equal to one item height so index 0 and last index
 * snap cleanly into the center highlight window.
 */
export function BlendingWheelColumn({
  items,
  selectedIndex,
  onSelectIndex,
}: BlendingWheelColumnProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const isProgrammaticRef = useRef(false);

  const clampedIndex = Math.max(0, Math.min(items.length - 1, selectedIndex));

  // Sync scroll position when selectedIndex changes externally (e.g. rime filter changed)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    const targetTop = clampedIndex * ITEM_HEIGHT_PX;
    if (Math.abs(el.scrollTop - targetTop) > 4) {
      isProgrammaticRef.current = true;
      el.scrollTo({ top: targetTop, behavior: 'smooth' });
      window.setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 260);
    }
  }, [clampedIndex, items.length]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const commitScrollPosition = () => {
    const el = scrollRef.current;
    if (!el || isProgrammaticRef.current) {
      return;
    }
    const idx = Math.round(el.scrollTop / ITEM_HEIGHT_PX);
    const nextIdx = Math.max(0, Math.min(items.length - 1, idx));
    if (nextIdx !== clampedIndex) {
      onSelectIndex(nextIdx);
    }
  };

  const handleScroll = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(commitScrollPosition, 110);
  };

  const scrollByStep = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(items.length - 1, clampedIndex + delta));
    if (nextIdx !== clampedIndex) {
      onSelectIndex(nextIdx);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={() => scrollByStep(-1)}
        disabled={clampedIndex <= 0}
        aria-label="Phụ âm phía trên"
        className="clay-btn clay-btn-white inline-flex min-h-[56px] w-full items-center justify-center rounded-2xl text-sky-700 disabled:opacity-35"
      >
        <ChevronUp className="h-7 w-7" />
      </button>

      <div className="relative h-[228px] w-full overflow-hidden rounded-3xl border-2 border-sky-200 bg-white/95 shadow-inner">
        {/* Top & bottom soft fades */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-white via-white/85 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-white via-white/85 to-transparent" />

        {/* Center active selection window */}
        <div
          aria-hidden="true"
          style={{ height: ITEM_HEIGHT_PX, top: ITEM_HEIGHT_PX }}
          className="pointer-events-none absolute inset-x-2 z-0 rounded-2xl border-2 border-sky-400 bg-sky-50/90 shadow-xs"
        />

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="wheel-snap-list relative z-20 h-full overflow-y-auto"
        >
          {/* Top spacer so index 0 centers */}
          <div style={{ height: ITEM_HEIGHT_PX }} aria-hidden="true" />

          {items.map((item, idx) => {
            const isActive = idx === clampedIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                style={{ height: ITEM_HEIGHT_PX }}
                className={`wheel-snap-item font-phonics flex w-full select-none items-center justify-center transition-all duration-150 ${
                  isActive
                    ? 'scale-110 text-4xl font-bold text-sky-900 sm:text-5xl'
                    : 'scale-90 text-2xl font-semibold text-slate-400'
                }`}
              >
                {item.grapheme}
              </button>
            );
          })}

          {/* Bottom spacer so last index centers */}
          <div style={{ height: ITEM_HEIGHT_PX }} aria-hidden="true" />
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollByStep(1)}
        disabled={clampedIndex >= items.length - 1}
        aria-label="Phụ âm phía dưới"
        className="clay-btn clay-btn-white inline-flex min-h-[56px] w-full items-center justify-center rounded-2xl text-sky-700 disabled:opacity-35"
      >
        <ChevronDown className="h-7 w-7" />
      </button>
    </div>
  );
}
