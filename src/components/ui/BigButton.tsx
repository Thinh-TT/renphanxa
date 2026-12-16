import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'amber' | 'danger' | 'ghost';

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-sky-500 text-white border-sky-600 shadow-sm hover:bg-sky-600 active:bg-sky-700',
  secondary:
    'bg-white text-slate-800 border-slate-200 shadow-sm hover:bg-slate-50 active:bg-slate-100',
  amber:
    'bg-amber-400 text-slate-900 border-amber-500 shadow-sm hover:bg-amber-500 active:bg-amber-600',
  danger:
    'bg-rose-50 text-rose-700 border-rose-200 shadow-sm hover:bg-rose-100 active:bg-rose-200',
  ghost:
    'bg-transparent text-slate-700 border-transparent hover:bg-slate-100 active:bg-slate-200',
};

export function BigButton({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...rest
}: BigButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 text-base font-bold transition-transform active:scale-95 disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
