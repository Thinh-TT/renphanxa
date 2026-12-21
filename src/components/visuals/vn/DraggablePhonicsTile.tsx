import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react';

export type PhonicsSlotType = 'onset' | 'rime' | 'tone';

interface DraggablePhonicsTileProps {
  slotType: PhonicsSlotType;
  label: string;
  subLabel?: string;
  isSelected: boolean;
  disabled?: boolean;
  toneColorClass?: string;
  onAudioPreview: () => void;
  onSnap: () => void;
}

const SLOT_STYLE: Record<
  PhonicsSlotType,
  { base: string; selected: string; ghost: string }
> = {
  onset: {
    base: 'bg-sky-50 border-sky-300 text-sky-900 shadow-[0_6px_14px_-6px_rgba(14,165,233,0.35),inset_0_-4px_0_rgba(125,211,252,0.8)]',
    selected:
      'bg-sky-500 border-sky-600 text-white shadow-[0_6px_14px_-6px_rgba(2,132,199,0.45),inset_0_-4px_0_rgba(3,105,161,0.55)]',
    ghost: 'bg-sky-500 border-sky-600 text-white shadow-xl',
  },
  rime: {
    base: 'bg-amber-50 border-amber-300 text-amber-950 shadow-[0_6px_14px_-6px_rgba(245,158,11,0.35),inset_0_-4px_0_rgba(252,211,77,0.85)]',
    selected:
      'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_6px_14px_-6px_rgba(217,119,6,0.45),inset_0_-4px_0_rgba(180,83,9,0.45)]',
    ghost: 'bg-amber-400 border-amber-500 text-amber-950 shadow-xl',
  },
  tone: {
    base: 'bg-rose-50 border-rose-300 text-rose-900 shadow-[0_6px_14px_-6px_rgba(244,63,94,0.3),inset_0_-4px_0_rgba(253,164,175,0.85)]',
    selected:
      'bg-rose-500 border-rose-600 text-white shadow-[0_6px_14px_-6px_rgba(225,29,72,0.45),inset_0_-4px_0_rgba(159,18,57,0.5)]',
    ghost: 'bg-rose-500 border-rose-600 text-white shadow-xl',
  },
};

const DRAG_THRESHOLD_PX = 10;

/**
 * Child-first phonics tile (>= 72x72px) supporting BOTH Tap-to-Snap and Pointer Drag-and-Drop.
 * Plays preview sound immediately on pointerdown and prevents accidental scrolling/selection on iPad.
 */
export function DraggablePhonicsTile({
  slotType,
  label,
  subLabel,
  isSelected,
  disabled = false,
  toneColorClass,
  onAudioPreview,
  onSnap,
}: DraggablePhonicsTileProps) {
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const startRef = useRef<{ x: number; y: number; pointerId: number } | null>(
    null,
  );
  const movedRef = useRef(false);

  const style = SLOT_STYLE[slotType];

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled) {
      return;
    }
    e.preventDefault();
    startRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    movedRef.current = false;
    onAudioPreview();

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const start = startRef.current;
    if (!start || start.pointerId !== e.pointerId) {
      return;
    }
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!movedRef.current && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      movedRef.current = true;
    }
    if (movedRef.current) {
      setDragPos({ x: e.clientX, y: e.clientY });
    }
  };

  const finishPointer = (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const start = startRef.current;
    if (!start || start.pointerId !== e.pointerId) {
      return;
    }
    const wasDragging = movedRef.current;
    startRef.current = null;
    movedRef.current = false;
    setDragPos(null);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (cancelled || disabled) {
      return;
    }

    if (!wasDragging) {
      // Tap-to-Snap
      onSnap();
      return;
    }

    // Drag-and-Drop hit test: forgive drops anywhere on the matching slot OR the board
    if (typeof document !== 'undefined') {
      const els = document.elementsFromPoint(e.clientX, e.clientY);
      const hitTarget = els.some((el) => {
        if (!(el instanceof HTMLElement)) {
          return false;
        }
        return (
          el.dataset.dropSlot === slotType || el.dataset.dropBoard === 'true'
        );
      });
      if (hitTarget) {
        onSnap();
      }
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
        className={`font-phonics relative inline-flex min-h-[72px] min-w-[72px] flex-1 select-none flex-col items-center justify-center rounded-2xl border-2 px-3 py-2 font-bold transition-transform duration-150 active:scale-95 disabled:opacity-50 ${
          isSelected ? style.selected : style.base
        } ${dragPos ? 'opacity-40 scale-95' : ''}`}
      >
        <span
          className={`leading-none ${
            slotType === 'tone' ? 'text-3xl' : 'text-3xl sm:text-4xl'
          } ${!isSelected && toneColorClass ? toneColorClass : ''}`}
        >
          {label}
        </span>
        {subLabel && (
          <span
            className={`mt-1 text-xs font-bold leading-none ${
              isSelected ? 'opacity-95' : 'opacity-75'
            }`}
          >
            {subLabel}
          </span>
        )}
      </button>

      {dragPos && (
        <div
          aria-hidden="true"
          style={{
            left: dragPos.x,
            top: dragPos.y,
            transform: 'translate(-50%, -65%) scale(1.08)',
          }}
          className={`font-phonics pointer-events-none fixed z-50 inline-flex h-[76px] min-w-[76px] flex-col items-center justify-center rounded-2xl border-2 px-4 font-bold ${style.ghost}`}
        >
          <span className="text-3xl leading-none">{label}</span>
          {subLabel && (
            <span className="mt-1 text-xs font-bold leading-none opacity-95">
              {subLabel}
            </span>
          )}
        </div>
      )}
    </>
  );
}
