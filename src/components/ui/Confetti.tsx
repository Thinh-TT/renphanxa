interface ConfettiPiece {
  id: number;
  leftPct: number;
  delaySec: number;
  colorClass: string;
  sizeClass: string;
}

const CONFETTI_PIECES: ConfettiPiece[] = [
  { id: 1, leftPct: 6, delaySec: 0, colorClass: 'bg-sky-400', sizeClass: 'h-3 w-3 rounded-sm' },
  { id: 2, leftPct: 14, delaySec: 0.25, colorClass: 'bg-amber-400', sizeClass: 'h-3.5 w-2.5 rounded-sm' },
  { id: 3, leftPct: 22, delaySec: 0.1, colorClass: 'bg-emerald-400', sizeClass: 'h-3 w-3 rounded-full' },
  { id: 4, leftPct: 30, delaySec: 0.4, colorClass: 'bg-rose-400', sizeClass: 'h-2.5 w-3.5 rounded-sm' },
  { id: 5, leftPct: 39, delaySec: 0.15, colorClass: 'bg-violet-400', sizeClass: 'h-3 w-3 rounded-sm' },
  { id: 6, leftPct: 48, delaySec: 0.3, colorClass: 'bg-amber-300', sizeClass: 'h-3 w-3 rounded-full' },
  { id: 7, leftPct: 57, delaySec: 0.05, colorClass: 'bg-sky-500', sizeClass: 'h-3.5 w-2.5 rounded-sm' },
  { id: 8, leftPct: 66, delaySec: 0.35, colorClass: 'bg-emerald-400', sizeClass: 'h-3 w-3 rounded-sm' },
  { id: 9, leftPct: 75, delaySec: 0.18, colorClass: 'bg-rose-400', sizeClass: 'h-3 w-3 rounded-full' },
  { id: 10, leftPct: 84, delaySec: 0.45, colorClass: 'bg-amber-400', sizeClass: 'h-2.5 w-3.5 rounded-sm' },
  { id: 11, leftPct: 92, delaySec: 0.22, colorClass: 'bg-violet-400', sizeClass: 'h-3 w-3 rounded-sm' },
];

export function Confetti() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden"
      aria-hidden="true"
    >
      {CONFETTI_PIECES.map((piece) => (
        <span
          key={piece.id}
          className={`animate-confetti-drop absolute top-0 ${piece.colorClass} ${piece.sizeClass}`}
          style={{
            left: `${piece.leftPct}%`,
            animationDelay: `${piece.delaySec}s`,
          }}
        />
      ))}
    </div>
  );
}
