import { Home, RotateCcw, Star } from 'lucide-react';
import { BigButton, Confetti, Mascot, StarReward } from '@/components/ui';

interface SessionSummaryProps {
  modeTitle?: string;
  totalQuestions: number;
  firstTryCorrect: number;
  avgResponseMs: number;
  streakDays: number;
  starsAdded?: number;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export function SessionSummary({
  modeTitle = 'Nhìn nhanh đoán số',
  totalQuestions,
  firstTryCorrect,
  avgResponseMs,
  streakDays,
  starsAdded = totalQuestions,
  onPlayAgain,
  onBackHome,
}: SessionSummaryProps) {
  const accuracyPct =
    totalQuestions > 0 ? Math.round((firstTryCorrect / totalQuestions) * 100) : 100;

  const earnedStars: 1 | 2 | 3 =
    accuracyPct >= 85 ? 3 : accuracyPct >= 55 ? 2 : 1;

  const headline =
    earnedStars === 3
      ? 'Tuyệt vời quá!'
      : earnedStars === 2
        ? 'Làm tốt lắm!'
        : 'Cố gắng rất tốt!';

  const avgSeconds = (avgResponseMs / 1000).toFixed(1);

  return (
    <div className="clay-card relative overflow-hidden px-5 py-7 text-center sm:px-8 sm:py-8">
      <Confetti />

      <div className="relative z-10 flex flex-col items-center gap-4">
        <Mascot mood="celebrate" size="lg" />
        <StarReward earnedStars={earnedStars} />

        <div>
          <h2 className="font-display text-3xl font-extrabold text-[var(--ink-kid)] sm:text-4xl">
            {headline}
          </h2>
          <p className="mt-1 text-base font-bold text-[var(--ink-muted)]">
            Bé đã hoàn thành {totalQuestions} câu {modeTitle}
          </p>
        </div>

        <div className="tabular-nums inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-100/90 px-4 py-1.5 text-sm font-extrabold text-amber-900 shadow-xs">
          <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
          +{starsAdded} sao vào Hũ sao
        </div>

        <div className="grid w-full grid-cols-3 gap-2.5 sm:gap-3">
          <div className="clay-card-soft border-emerald-100 bg-emerald-50/75 p-3">
            <div className="text-xs font-extrabold text-emerald-700">Đúng ngay</div>
            <div className="font-display tabular-nums mt-0.5 text-xl font-extrabold text-emerald-950 sm:text-2xl">
              {firstTryCorrect}/{totalQuestions}
            </div>
          </div>

          <div className="clay-card-soft border-sky-100 bg-sky-50/75 p-3">
            <div className="text-xs font-extrabold text-sky-700">Phản xạ TB</div>
            <div className="font-display tabular-nums mt-0.5 text-xl font-extrabold text-sky-950 sm:text-2xl">
              {avgSeconds}s
            </div>
          </div>

          <div className="clay-card-soft border-amber-100 bg-amber-50/75 p-3">
            <div className="text-xs font-extrabold text-amber-700">Chuỗi ngày</div>
            <div className="font-display tabular-nums mt-0.5 text-xl font-extrabold text-amber-950 sm:text-2xl">
              {streakDays} ngày
            </div>
          </div>
        </div>

        <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
          <BigButton
            variant="primary"
            className="flex-1"
            onClick={onPlayAgain}
          >
            <RotateCcw className="h-5 w-5" />
            Chơi tiếp
          </BigButton>

          <BigButton
            variant="secondary"
            className="flex-1"
            onClick={onBackHome}
          >
            <Home className="h-5 w-5" />
            Về trang chủ
          </BigButton>
        </div>
      </div>
    </div>
  );
}
