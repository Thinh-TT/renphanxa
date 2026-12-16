import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ParentGate } from './ParentGate';
import { SettingsPanel } from './SettingsPanel';

interface ParentScreenProps {
  onBack: () => void;
}

export function ParentScreen({ onBack }: ParentScreenProps) {
  const [unlocked, setUnlocked] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-xs transition-transform hover:bg-slate-50 active:scale-95 sm:min-h-14 sm:min-w-14"
          aria-label="Quay lại trang chủ"
        >
          <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Khu vực phụ huynh
          </h1>
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Cài đặt bài tập & theo dõi phản xạ của bé
          </p>
        </div>
      </header>

      {unlocked ? (
        <SettingsPanel />
      ) : (
        <ParentGate onUnlock={() => setUnlocked(true)} />
      )}
    </div>
  );
}
