import { ArrowLeft } from 'lucide-react';
import type { GameMode } from '@/engine/types';
import { NumberBondsPlayView } from './NumberBondsPlayView';
import { QuickMathPlayView } from './QuickMathPlayView';
import { ShapeGroupingPlayView } from './ShapeGroupingPlayView';
import { SubitizingPlayView } from './SubitizingPlayView';
import { VnBlendingPlayView } from './VnBlendingPlayView';
import { VnPhonicsContextPlayView } from './VnPhonicsContextPlayView';
import { VnPhonicsTilesPlayView } from './VnPhonicsTilesPlayView';
import { VnPhonicsWheelPlayView } from './VnPhonicsWheelPlayView';
import { VnSentencePlayView } from './VnSentencePlayView';
import { VnSightReadingPlayView } from './VnSightReadingPlayView';
import { VnSpellingPlayView } from './VnSpellingPlayView';

interface PlayScreenProps {
  mode: GameMode | null;
  onBack: () => void;
}

export function PlayScreen({ mode, onBack }: PlayScreenProps) {
  if (mode === 'subitizing') {
    return <SubitizingPlayView onBack={onBack} />;
  }
  if (mode === 'number-bonds') {
    return <NumberBondsPlayView onBack={onBack} />;
  }
  if (mode === 'shape-grouping') {
    return <ShapeGroupingPlayView onBack={onBack} />;
  }
  if (mode === 'quick-math') {
    return <QuickMathPlayView onBack={onBack} />;
  }
  if (mode === 'vn-blending') {
    return <VnBlendingPlayView onBack={onBack} />;
  }
  if (mode === 'vn-spelling') {
    return <VnSpellingPlayView onBack={onBack} />;
  }
  if (mode === 'vn-sight-reading') {
    return <VnSightReadingPlayView onBack={onBack} />;
  }
  if (mode === 'vn-sentence') {
    return <VnSentencePlayView onBack={onBack} />;
  }
  if (mode === 'vn-phonics-tiles') {
    return <VnPhonicsTilesPlayView onBack={onBack} />;
  }
  if (mode === 'vn-phonics-wheel') {
    return <VnPhonicsWheelPlayView onBack={onBack} />;
  }
  if (mode === 'vn-phonics-context') {
    return <VnPhonicsContextPlayView onBack={onBack} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="clay-btn clay-btn-white inline-flex min-h-14 min-w-14 items-center justify-center rounded-2xl"
          aria-label="Quay lại trang chủ"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h1 className="font-display text-xl font-extrabold text-[var(--ink-kid)]">
          Chưa chọn chế độ
        </h1>
      </header>
      <div className="clay-card p-8 text-center font-semibold text-[var(--ink-muted)]">
        Bé hãy quay lại trang chủ để chọn một trò chơi nhé!
      </div>
    </div>
  );
}
