import { Check, Delete } from 'lucide-react';

interface CustomNumPadProps {
  value: string;
  maxLength?: number;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  submitDisabled?: boolean;
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function CustomNumPad({
  value,
  maxLength = 3,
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

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="group" aria-label="Bàn phím số">
      {DIGITS.map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => handleDigit(digit)}
          className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-2xl font-bold text-slate-800 shadow-sm transition-transform active:scale-95 active:bg-slate-100"
        >
          {digit}
        </button>
      ))}

      <button
        type="button"
        onClick={handleBackspace}
        aria-label="Xóa một chữ số"
        className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-slate-200 bg-slate-100 text-slate-700 shadow-sm transition-transform active:scale-95 active:bg-slate-200"
      >
        <Delete className="h-6 w-6" />
      </button>

      <button
        type="button"
        onClick={() => handleDigit('0')}
        className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-2xl font-bold text-slate-800 shadow-sm transition-transform active:scale-95 active:bg-slate-100"
      >
        0
      </button>

      <button
        type="button"
        onClick={onSubmit}
        disabled={submitDisabled || value.length === 0}
        aria-label="Xác nhận"
        className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-emerald-600 bg-emerald-500 text-white shadow-sm transition-transform active:scale-95 active:bg-emerald-600 disabled:pointer-events-none disabled:opacity-45"
      >
        <Check className="h-7 w-7 stroke-[2.75]" />
      </button>
    </div>
  );
}
