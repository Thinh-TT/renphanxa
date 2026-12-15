import { ArrowLeft } from 'lucide-react';
import type { GameMode } from '@/engine/types';

interface PlayScreenProps {
  mode: GameMode | null;
  onBack: () => void;
}

export function PlayScreen({ mode, onBack }: PlayScreenProps) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-14 min-w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm active:scale-95"
          aria-label="Quay lại trang chủ"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h2 className="text-xl font-bold text-slate-900">
          Chế độ: {mode ?? 'chưa chọn'}
        </h2>
      </header>

      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
        Màn hình luyện tập mẫu (placeholder). Tính năng sẽ được xây dựng ở các phiên tiếp theo.
      </div>
    </div>
  );
}
