import { RotateCcw, Home } from 'lucide-react';
import { BigButton, Confetti, StarReward } from '@/components/ui';

interface SessionSummaryProps {
  modeTitle?: string;
  totalQuestions: number;
  firstTryCorrect: number;
  avgResponseMs: number;
  streakDays: number;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export function SessionSummary({
  modeTitle = 'Nhìn nhanh đoán số',
  totalQuestions,
  firstTryCorrect,
  avgResponseMs,
  streakDays,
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
    <div className="relative overflow-hidden rounded-3xl border-2 border-slate-200 bg-white px-5 py-8 text-center shadow-sm sm:px-8">
      <Confetti />

      <div className="relative z-10 flex flex-col items-center gap-5">
        <StarReward earnedStars={earnedStars} />

        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {headline}
          </h2>
          <p className="mt-1 text-base text-slate-600">
            Bé đã hoàn thành {totalQuestions} câu {modeTitle}
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-3">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3">
            <div className="text-xs font-semibold text-emerald-700">Đúng ngay</div>
            <div className="mt-1 text-xl font-extrabold text-emerald-900 sm:text-2xl">
              {firstTryCorrect}/{totalQuestions}
            </div>
          </div>

          <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3">
            <div className="text-xs font-semibold text-sky-700">Phản xạ TB</div>
            <div className="mt-1 text-xl font-extrabold text-sky-900 sm:text-2xl">
              {avgSeconds}s
            </div>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-3">
            <div className="text-xs font-semibold text-amber-700">Chuỗi ngày</div>
            <div className="mt-1 text-xl font-extrabold text-amber-900 sm:text-2xl">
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
