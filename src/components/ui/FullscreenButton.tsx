import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const mqStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const navStandalone =
    (window.navigator as { standalone?: boolean }).standalone === true;
  return mqStandalone || navStandalone;
}

function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

/**
 * Corner floating toggle button for Fullscreen mode.
 * Hidden automatically when already launched as an installed standalone PWA.
 * Shows a gentle hint toast on browsers without Fullscreen API support (e.g. older iOS Safari).
 */
export function FullscreenButton() {
  const [standalone] = useState<boolean>(() => isStandalonePwa());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => getFullscreenElement() !== null,
  );
  const [showHint, setShowHint] = useState(false);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (standalone || typeof document === 'undefined') {
      return;
    }
    const handleChange = () => {
      setIsFullscreen(getFullscreenElement() !== null);
    };
    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
    };
  }, [standalone]);

  if (standalone) {
    return null;
  }

  const triggerHint = () => {
    setShowHint(true);
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setShowHint(false);
      hintTimerRef.current = null;
    }, 4000);
  };

  const handleToggle = async () => {
    const doc = document as FullscreenDocument;
    const root = document.documentElement as FullscreenElement;

    try {
      if (getFullscreenElement()) {
        if (typeof doc.exitFullscreen === 'function') {
          await doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          await doc.webkitExitFullscreen();
        }
        return;
      }

      if (typeof root.requestFullscreen === 'function') {
        await root.requestFullscreen();
        return;
      }
      if (typeof root.webkitRequestFullscreen === 'function') {
        await root.webkitRequestFullscreen();
        return;
      }

      triggerHint();
    } catch {
      triggerHint();
    }
  };

  const label = isFullscreen ? 'Thoát toàn màn hình' : 'Bật toàn màn hình';

  return (
    <div className="fixed right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-2 sm:right-5 sm:bottom-5">
      {showHint && (
        <div
          role="status"
          className="clay-card-soft max-w-[230px] border-sky-200 bg-white/95 px-3 py-2 text-right text-xs font-bold leading-snug text-[var(--ink-kid)] shadow-lg"
        >
          Trên iPad: bấm Chia sẻ → Thêm vào MH chính để toàn màn hình
        </div>
      )}
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-label={label}
        title={label}
        className="clay-btn clay-btn-white inline-flex h-12 w-12 items-center justify-center rounded-2xl text-[var(--ink-muted)] opacity-85 transition-opacity hover:text-[var(--ink-kid)] hover:opacity-100"
      >
        {isFullscreen ? (
          <Minimize2 className="h-5 w-5" />
        ) : (
          <Maximize2 className="h-5 w-5" />
        )}
      </button>
    </div>
  );
}
