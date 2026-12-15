import { Shapes, Sparkles, Grid2x2, Calculator, Settings } from 'lucide-react';
import type { GameMode } from '@/engine/types';

interface HomeScreenProps {
  onSelectMode: (mode: GameMode) => void;
  onOpenParent: () => void;
}

const MODE_CARDS: Array<{
  mode: GameMode;
  title: string;
  subtitle: string;
  accentClass: string;
  Icon: typeof Sparkles;
}> = [
  {
    mode: 'subitizing',
    title: 'Nhìn nhanh đoán số',
    subtitle: 'Nhận diện cụm chấm không đếm từng cái',
    accentClass: 'bg-sky-100 text-sky-700 border-sky-200',
    Icon: Sparkles,
  },
  {
    mode: 'number-bonds',
    title: 'Ghép tròn 10',
    subtitle: 'Tách gộp trên khung 10 ô',
    accentClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Icon: Grid2x2,
  },
  {
    mode: 'shape-grouping',
    title: 'Gom nhóm & Đếm hình',
    subtitle: 'Phân loại màu sắc và hình học',
    accentClass: 'bg-amber-100 text-amber-700 border-amber-200',
    Icon: Shapes,
  },
  {
    mode: 'quick-math',
    title: 'Phản xạ cộng trừ',
    subtitle: 'Tính nhẩm nhanh theo dải số',
    accentClass: 'bg-violet-100 text-violet-700 border-violet-200',
    Icon: Calculator,
  },
];

export function HomeScreen({ onSelectMode, onOpenParent }: HomeScreenProps) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Rèn Phản Xạ Toán Lớp 1
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Khung dự án mẫu — chưa triển khai logic bài tập
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenParent}
          className="inline-flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm active:scale-95"
          aria-label="Khu vực người lớn"
        >
          <Settings className="h-5 w-5" />
          <span className="hidden sm:inline">Phụ huynh</span>
        </button>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {MODE_CARDS.map(({ mode, title, subtitle, accentClass, Icon }) => (
          <button
            key={mode}
            type="button"
            onClick={() => onSelectMode(mode)}
            className="flex min-h-24 items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-transform active:scale-98"
          >
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${accentClass}`}
            >
              <Icon className="h-7 w-7" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900">{title}</div>
              <div className="text-sm text-slate-500">{subtitle}</div>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}
