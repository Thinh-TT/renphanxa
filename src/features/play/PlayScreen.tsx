import { ArrowLeft } from 'lucide-react';
import type { GameMode } from '@/engine/types';
import { NumberBondsPlayView } from './NumberBondsPlayView';
import { QuickMathPlayView } from './QuickMathPlayView';
import { ShapeGroupingPlayView } from './ShapeGroupingPlayView';
import { SubitizingPlayView } from './SubitizingPlayView';

interface PlayScreenProps {
  mode: GameMode | null;
  onBack: () => void;
}

const MODE_LABELS: Record<GameMode, string> = {
  subitizing: 'Nhìn nhanh đoán số',
  'number-bonds': 'Ghép tròn 10',
  'shape-grouping': 'Gom nhóm & Đếm hình',
  'quick-math': 'Phản xạ cộng trừ',
};

export function PlayScreen({ mode, onBack }: PlayScreenProps) {
  const modeTitle = mode ? MODE_LABELS[mode] : 'Chưa chọn chế độ';

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-14 min-w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm active:scale-95"
          aria-label="Quay lại trang chủ"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            {modeTitle}
          </h1>
        </div>
      </header>

      {mode === 'subitizing' ? (
        <SubitizingPlayView onBack={onBack} />
      ) : mode === 'number-bonds' ? (
        <NumberBondsPlayView onBack={onBack} />
      ) : mode === 'shape-grouping' ? (
        <ShapeGroupingPlayView onBack={onBack} />
      ) : mode === 'quick-math' ? (
        <QuickMathPlayView onBack={onBack} />
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Chế độ <strong>{modeTitle}</strong> chưa được chọn.
        </div>
      )}
    </div>
  );
}
