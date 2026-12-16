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
        <h1 className="text-xl font-extrabold text-slate-900">
          Khu vực phụ huynh
        </h1>
      </header>

      {unlocked ? (
        <SettingsPanel />
      ) : (
        <ParentGate onUnlock={() => setUnlocked(true)} />
      )}
    </div>
  );
}
