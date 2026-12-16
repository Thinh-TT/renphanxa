import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'danger'
  | 'ghost';

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  surface?: 'clay' | 'clean';
}

const CLAY_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'clay-btn clay-btn-sky',
  secondary: 'clay-btn clay-btn-white',
  emerald: 'clay-btn clay-btn-emerald',
  amber: 'clay-btn clay-btn-amber',
  violet: 'clay-btn clay-btn-violet',
  danger: 'clay-btn clay-btn-rose',
  ghost:
    'border-2 border-transparent bg-transparent text-[var(--ink-kid)] hover:bg-white/60 active:scale-95',
};

const CLEAN_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-sky-600 bg-sky-600 text-white shadow-xs hover:bg-sky-700 active:scale-98',
  secondary:
    'border border-slate-200 bg-white text-slate-800 shadow-xs hover:bg-slate-50 active:scale-98',
  emerald:
    'border border-emerald-600 bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 active:scale-98',
  amber:
    'border border-amber-400 bg-amber-400 text-slate-900 shadow-xs hover:bg-amber-500 active:scale-98',
  violet:
    'border border-violet-600 bg-violet-600 text-white shadow-xs hover:bg-violet-700 active:scale-98',
  danger:
    'border border-rose-200 bg-rose-50 text-rose-700 shadow-xs hover:bg-rose-100 active:scale-98',
  ghost:
    'border border-transparent bg-transparent text-slate-700 hover:bg-slate-100 active:scale-98',
};

export function BigButton({
  children,
  variant = 'primary',
  surface = 'clay',
  className = '',
  type = 'button',
  ...rest
}: BigButtonProps) {
  const variantClasses =
    surface === 'clay'
      ? CLAY_VARIANT_CLASSES[variant]
      : CLEAN_VARIANT_CLASSES[variant];

  return (
    <button
      type={type}
      className={`font-display inline-flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-extrabold transition-transform disabled:pointer-events-none disabled:opacity-50 ${variantClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
