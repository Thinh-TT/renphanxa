import { Mascot } from '@/components/ui';
import type { QuickMathInputMode, QuickMathVisual } from '@/engine/types';

interface QuickMathCardSVGProps {
  visual: QuickMathVisual;
  inputMode: QuickMathInputMode;
  typedValue: string;
  shakeAnswerSlot: boolean;
  showHint: boolean;
  solved: boolean;
}

const CELL_SIZE = 44;
const CELL_GAP = 6;
const PAD_X = 10;
const PAD_Y = 8;
const DOT_RADIUS = 13.5;

function getCellRect(index: number) {
  const frameIndex = Math.floor(index / 10);
  const inFrame = index % 10;
  const row = Math.floor(inFrame / 5);
  const col = inFrame % 5;

  const frameOffsetY = frameIndex * (CELL_SIZE * 2 + CELL_GAP + 14);
  const x = PAD_X + col * (CELL_SIZE + CELL_GAP);
  const y = PAD_Y + frameOffsetY + row * (CELL_SIZE + CELL_GAP);

  return {
    x,
    y,
    cx: x + CELL_SIZE / 2,
    cy: y + CELL_SIZE / 2,
  };
}

function getHintMessage(visual: QuickMathVisual): string {
  const { range, operator, format, left, right, result, unitStep } = visual;

  if (operator === '+' && format === 'standard') {
    if (range === '0-20-carry') {
      const toTen = 10 - left;
      const remainder = right - toTen;
      return `Gợi ý: gộp ${left} + ${toTen} = 10, rồi cộng thêm ${remainder} nhé!`;
    }
    if (unitStep === 10) {
      return `Gợi ý: gộp ${left / 10} chục và ${right / 10} chục nhé!`;
    }
    return 'Gợi ý: đếm gộp nhóm xanh và nhóm cam nhé!';
  }

  if (operator === '+' && format === 'missing-operand') {
    return `Gợi ý: đếm số ô có viền nổi để đủ ${result} nhé!`;
  }

  if (operator === '-' && format === 'standard') {
    return `Gợi ý: bớt ${right} từ ${left}, đếm phần còn lại nhé!`;
  }

  return `Gợi ý: từ ${left} cần bớt đi mấy ô viền nổi để còn ${result}?`;
}

export function QuickMathCardSVG({
  visual,
  inputMode,
  typedValue,
  shakeAnswerSlot,
  showHint,
  solved,
}: QuickMathCardSVGProps) {
  const { operator, format, left, right, result, unitStep } = visual;
  const answerValue = format === 'standard' ? result : right;

  const leftUnits = left / unitStep;
  const resultUnits = result / unitStep;

  const maxActiveUnits = operator === '+' ? resultUnits : leftUnits;
  const totalSlots = unitStep === 10 ? 10 : maxActiveUnits > 10 ? 20 : 10;
  const frameWidth = PAD_X * 2 + CELL_SIZE * 5 + CELL_GAP * 4;
  const frameHeight =
    totalSlots === 10
      ? PAD_Y * 2 + CELL_SIZE * 2 + CELL_GAP
      : PAD_Y * 2 + (CELL_SIZE * 2 + CELL_GAP) * 2 + 14;

  const answerSlotContent = solved
    ? String(answerValue)
    : inputMode === 'numpad' && typedValue.length > 0
      ? typedValue
      : '?';

  const answerSlotClass = solved
    ? 'animate-pop-celebrate border-emerald-500 bg-emerald-50 text-emerald-700'
    : shakeAnswerSlot
      ? 'animate-gentle-shake border-rose-400 bg-rose-50 text-rose-700'
      : inputMode === 'numpad'
        ? 'border-violet-400 bg-violet-50/70 text-violet-900'
        : 'border-dashed border-sky-400 bg-sky-50/60 text-sky-700';

  const renderSlotPill = () => (
    <span
      className={`inline-flex min-h-16 min-w-18 items-center justify-center rounded-2xl border-2 px-3 text-3xl font-black transition-colors sm:min-h-18 sm:min-w-22 sm:text-4xl ${answerSlotClass}`}
      aria-live="polite"
    >
      {answerSlotContent}
    </span>
  );

  return (
    <div className="clay-card flex flex-col items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-6">
      {/* Arithmetic Expression */}
      <div
        className="font-display tabular-nums flex flex-wrap items-center justify-center gap-2 text-3xl font-extrabold text-[var(--ink-kid)] sm:gap-3.5 sm:text-5xl"
        aria-label={`Phép tính ${
          format === 'standard'
            ? `${left} ${operator} ${right} bằng mấy`
            : `${left} ${operator} mấy bằng ${result}`
        }`}
      >
        <span className="inline-flex min-w-12 items-center justify-center rounded-2xl bg-slate-100 px-3 py-2">
          {left}
        </span>

        <span className="text-violet-600">{operator}</span>

        {format === 'standard' ? (
          <span className="inline-flex min-w-12 items-center justify-center rounded-2xl bg-slate-100 px-3 py-2">
            {right}
          </span>
        ) : (
          renderSlotPill()
        )}

        <span className="text-slate-400">=</span>

        {format === 'standard' ? (
          renderSlotPill()
        ) : (
          <span className="inline-flex min-w-12 items-center justify-center rounded-2xl bg-slate-100 px-3 py-2">
            {result}
          </span>
        )}
      </div>

      {/* Visual Ten-Frame / Tens Hint on 2nd mistake */}
      {showHint && (
        <div className="flex w-full flex-col items-center gap-2.5 border-t border-slate-100 pt-4">
          <svg
            viewBox={`0 0 ${frameWidth} ${frameHeight}`}
            className={`w-full max-w-[290px] select-none ${
              totalSlots === 20 ? 'max-h-52' : ''
            }`}
            role="img"
            aria-label="Khung chấm gợi ý phép tính"
          >
            <defs>
              <radialGradient id="qm-sky" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#bae6fd" />
                <stop offset="45%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#0369a1" />
              </radialGradient>
              <radialGradient id="qm-amber" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="45%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </radialGradient>
              <radialGradient id="qm-rose" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fecdd3" />
                <stop offset="45%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#be123c" />
              </radialGradient>
            </defs>

            {Array.from({ length: totalSlots }, (_, idx) => {
              const { x, y, cx, cy } = getCellRect(idx);

              let tokenKind: 'sky' | 'amber' | 'rose-crossed' | 'missing-slot' | 'empty' =
                'empty';

              if (operator === '+' && format === 'standard') {
                if (idx < leftUnits) {
                  tokenKind = 'sky';
                } else if (idx < resultUnits) {
                  tokenKind = 'amber';
                }
              } else if (operator === '+' && format === 'missing-operand') {
                if (idx < leftUnits) {
                  tokenKind = 'sky';
                } else if (idx < resultUnits) {
                  tokenKind = 'missing-slot';
                }
              } else if (operator === '-' && format === 'standard') {
                if (idx < resultUnits) {
                  tokenKind = 'sky';
                } else if (idx < leftUnits) {
                  tokenKind = 'rose-crossed';
                }
              } else if (operator === '-' && format === 'missing-operand') {
                if (idx < resultUnits) {
                  tokenKind = 'sky';
                } else if (idx < leftUnits) {
                  tokenKind = 'missing-slot';
                }
              }

              const isMissingSlot = tokenKind === 'missing-slot';

              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y={y}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    rx={10}
                    fill={isMissingSlot ? 'rgba(245, 158, 11, 0.14)' : '#f8fafc'}
                    stroke={isMissingSlot ? '#d97706' : '#cbd5e1'}
                    strokeWidth={isMissingSlot ? 2.5 : 2}
                    strokeDasharray={isMissingSlot ? '5 3' : undefined}
                  />

                  {tokenKind !== 'empty' && tokenKind !== 'missing-slot' && (
                    <g
                      opacity={tokenKind === 'rose-crossed' ? 0.55 : 1}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={DOT_RADIUS}
                        fill={
                          tokenKind === 'sky'
                            ? 'url(#qm-sky)'
                            : tokenKind === 'amber'
                              ? 'url(#qm-amber)'
                              : 'url(#qm-rose)'
                        }
                      />
                      {unitStep === 10 && (
                        <text
                          x={cx}
                          y={cy + 4}
                          textAnchor="middle"
                          className="fill-white text-[11px] font-black"
                        >
                          10
                        </text>
                      )}
                      {tokenKind === 'rose-crossed' && (
                        <line
                          x1={cx - 10}
                          y1={cy + 10}
                          x2={cx + 10}
                          y2={cy - 10}
                          stroke="#881337"
                          strokeWidth={3}
                          strokeLinecap="round"
                        />
                      )}
                    </g>
                  )}

                  {isMissingSlot && (
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      className="fill-amber-700 text-xs font-extrabold"
                    >
                      {unitStep === 10 ? '10' : '?'}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="animate-clay-pop-in flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-center text-xs font-extrabold text-amber-900 sm:text-sm">
            <Mascot mood="encourage" size="sm" />
            <span>{getHintMessage(visual)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
