import { Check, Delete } from 'lucide-react';

interface CustomNumPadProps {
  value: string;
  maxLength?: number;
  variant?: 'clay' | 'clean';
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  submitDisabled?: boolean;
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function CustomNumPad({
  value,
  maxLength = 3,
  variant = 'clay',
  onChange,
  onSubmit,
  submitDisabled = false,
}: CustomNumPadProps) {
  const handleDigit = (digit: string) => {
    if (value.length >= maxLength) {
      return;
    }
    const next = value === '0' ? digit : `${value}${digit}`;
    onChange(next);
  };

  const handleBackspace = () => {
    onChange(value.slice(0, -1));
  };

  const isClay = variant === 'clay';
  const digitKeyClass = isClay
    ? 'clay-btn clay-btn-white font-display tabular-nums rounded-2xl text-2xl font-extrabold'
    : 'rounded-2xl border border-slate-200 bg-white text-2xl font-bold text-slate-800 shadow-xs transition-transform hover:bg-slate-50 active:scale-95 active:bg-slate-100';

  const backspaceClass = isClay
    ? 'clay-btn clay-btn-rose rounded-2xl'
    : 'rounded-2xl border border-slate-200 bg-slate-100 text-slate-700 shadow-xs transition-transform hover:bg-slate-200/70 active:scale-95';

  const submitClass = isClay
    ? 'clay-btn clay-btn-emerald rounded-2xl disabled:pointer-events-none disabled:opacity-45'
    : 'rounded-2xl border border-emerald-600 bg-emerald-600 text-white shadow-xs transition-transform hover:bg-emerald-700 active:scale-95 disabled:pointer-events-none disabled:opacity-45';

  return (
    <div
      className="grid grid-cols-3 gap-2.5 sm:gap-3"
      role="group"
      aria-label="Bàn phím số"
    >
      {DIGITS.map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => handleDigit(digit)}
          className={`flex min-h-14 items-center justify-center ${digitKeyClass}`}
        >
          {digit}
        </button>
      ))}

      <button
        type="button"
        onClick={handleBackspace}
        aria-label="Xóa một chữ số"
        className={`flex min-h-14 items-center justify-center ${backspaceClass}`}
      >
        <Delete className="h-6 w-6" />
      </button>

      <button
        type="button"
        onClick={() => handleDigit('0')}
        className={`flex min-h-14 items-center justify-center ${digitKeyClass}`}
      >
        0
      </button>

      <button
        type="button"
        onClick={onSubmit}
        disabled={submitDisabled || value.length === 0}
        aria-label="Xác nhận"
        className={`flex min-h-14 items-center justify-center ${submitClass}`}
      >
        <Check className="h-7 w-7 stroke-[2.75]" />
      </button>
    </div>
  );
}
