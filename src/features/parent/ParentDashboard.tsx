import { Flame, Star, Target } from 'lucide-react';
import { getSkillWeight } from '@/engine/adaptive';
import {
  computeDailyGoalProgress,
  getEffectiveTodaySessions,
  getLocalDateKey,
} from '@/engine/progress';
import type { GameMode } from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';

const MODE_LABELS: ReadonlyArray<{
  mode: GameMode;
  title: string;
}> = [
  { mode: 'subitizing', title: 'Nhìn nhanh đoán số' },
  { mode: 'number-bonds', title: 'Ghép tròn 10' },
  { mode: 'shape-grouping', title: 'Gom nhóm & Đếm hình' },
  { mode: 'quick-math', title: 'Phản xạ cộng trừ' },
];

const MATH_SKILL_LABELS: Record<string, string> = {
  add_within_10: 'Cộng trong phạm vi 10',
  sub_within_10: 'Trừ trong phạm vi 10',
  missing_within_10: 'Điền ô trống (0–10)',
  add_within_20: 'Cộng 0–20 (không nhớ)',
  sub_within_20: 'Trừ 0–20 (không nhớ)',
  missing_within_20: 'Điền ô trống (0–20)',
  add_over_10: 'Cộng có nhớ qua 10',
  sub_over_10: 'Trừ có nhớ qua 10',
  missing_over_10: 'Điền ô trống (qua 10)',
  add_tens_100: 'Cộng tròn chục 0–100',
  sub_tens_100: 'Trừ tròn chục 0–100',
  missing_tens_100: 'Điền ô trống (tròn chục)',
};

function formatSkillLabel(skillKey: string): string {
  if (skillKey.startsWith('subitizing_')) {
    return `Nhìn nhanh ${skillKey.replace('subitizing_', '')} chấm`;
  }
  if (skillKey.startsWith('bond_')) {
    const [, target, given] = skillKey.split('_');
    if (target && given) {
      return `Ghép tròn ${target}: ${given} + ? = ${target}`;
    }
  }
  if (skillKey === 'shape_filter_color') {
    return 'Đếm hình theo màu';
  }
  if (skillKey === 'shape_filter_kind') {
    return 'Đếm theo loại hình';
  }
  if (skillKey === 'shape_filter_both') {
    return 'Đếm kết hợp hình & màu';
  }
  return MATH_SKILL_LABELS[skillKey] ?? skillKey;
}

function getAccuracyBarClass(pct: number): string {
  if (pct >= 80) {
    return 'bg-emerald-500';
  }
  if (pct >= 60) {
    return 'bg-amber-400';
  }
  return 'bg-rose-400';
}

function getSpeedBadge(avgResponseMs: number): {
  label: string;
  classes: string;
} {
  const sec = (avgResponseMs / 1000).toFixed(1);
  if (avgResponseMs <= 2500) {
    return {
      label: `Nhanh · ${sec}s`,
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (avgResponseMs <= 4000) {
    return {
      label: `Vừa · ${sec}s`,
      classes: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  return {
    label: `Chậm · ${sec}s`,
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  };
}

export function ParentDashboard() {
  const streakDays = useAppStore((s) => s.streakDays);
  const totalStars = useAppStore((s) => s.totalStars);
  const todaySessionsCount = useAppStore((s) => s.todaySessionsCount);
  const todaySessionsDate = useAppStore((s) => s.todaySessionsDate);
  const dailyGoalSessions = useAppStore((s) => s.settings.dailyGoalSessions ?? 2);
  const modeStats = useAppStore((s) => s.modeStats);
  const skillMetrics = useAppStore((s) => s.skillMetrics);

  const todayKey = getLocalDateKey();
  const effectiveToday = getEffectiveTodaySessions(
    todaySessionsCount,
    todaySessionsDate,
    todayKey,
  );
  const goal = computeDailyGoalProgress(effectiveToday, dailyGoalSessions);

  const trackedSkills = Object.values(skillMetrics)
    .filter((m) => m.attempts > 0)
    .sort((a, b) => {
      const weightDiff = getSkillWeight(b) - getSkillWeight(a);
      if (weightDiff !== 0) {
        return weightDiff;
      }
      return a.correct / a.attempts - b.correct / b.attempts;
    })
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-4">
      {/* Row 1: 3 Bento KPI Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bento-card p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Flame className="h-4 w-4 text-orange-500" />
            <span>Chuỗi ngày</span>
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {streakDays} ngày
          </div>
        </div>

        <div className="bento-card p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Target className="h-4 w-4 text-sky-600" />
            <span>Hôm nay</span>
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {goal.completed}/{goal.goal} phiên
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{ width: `${goal.percent}%` }}
            />
          </div>
        </div>

        <div className="bento-card p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <span>Tổng sao</span>
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {totalStars}
          </div>
        </div>
      </div>

      {/* Row 2: 4-Mode Accuracy Bar Chart */}
      <section className="bento-card p-5">
        <h2 className="text-base font-extrabold text-slate-900">
          Độ chính xác theo 4 chế độ
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Tính theo tỷ lệ trả lời đúng ngay lần chọn đầu tiên.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MODE_LABELS.map(({ mode, title }) => {
            const stat = modeStats[mode];
            const hasData = stat !== undefined && stat.totalAttempts > 0;
            const pct = hasData
              ? Math.round((stat.firstTryCorrect / stat.totalAttempts) * 100)
              : 0;

            return (
              <div
                key={mode}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-bold text-slate-800">{title}</span>
                  <span className="tabular-nums text-sm font-extrabold text-slate-900">
                    {hasData ? `${pct}%` : '—'}
                  </span>
                </div>

                <div
                  className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80"
                  role="progressbar"
                  aria-valuenow={hasData ? pct : 0}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${title}: ${hasData ? `${pct}%` : 'chưa có dữ liệu'}`}
                >
                  <div
                    className={`h-full rounded-full transition-all ${
                      hasData ? getAccuracyBarClass(pct) : 'bg-slate-300'
                    }`}
                    style={{ width: `${hasData ? pct : 0}%` }}
                  />
                </div>

                <div className="tabular-nums mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>{stat?.sessionsCompleted ?? 0} phiên</span>
                  <span>{stat?.totalAttempts ?? 0} câu đã làm</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 3: Top 5 Adaptive Skills */}
      <section className="bento-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900">
            Top kỹ năng cần chú ý (Adaptive)
          </h2>
          <span className="text-xs font-semibold text-slate-400">
            Tối đa 5 kỹ năng
          </span>
        </div>

        {trackedSkills.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-slate-50 p-3.5 text-sm text-slate-500">
            Chưa có dữ liệu luyện tập. Bé hãy hoàn thành vài câu để xem báo cáo nhé.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2.5">
            {trackedSkills.map((metric) => {
              const pct = Math.round((metric.correct / metric.attempts) * 100);
              const weight = getSkillWeight(metric);
              const speed = getSpeedBadge(metric.avgResponseMs);

              return (
                <li
                  key={metric.skillKey}
                  className="rounded-2xl border border-slate-100 bg-slate-50/75 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-800">
                        {formatSkillLabel(metric.skillKey)}
                      </span>
                      <span className="tabular-nums ml-2 text-xs text-slate-500">
                        ({metric.attempts} lượt)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`tabular-nums rounded-full border px-2 py-0.5 text-[11px] font-bold ${speed.classes}`}
                      >
                        {speed.label}
                      </span>
                      {weight > 1 && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          Ưu tiên {weight}x
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className={`h-full rounded-full ${getAccuracyBarClass(pct)}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="tabular-nums w-10 text-right text-xs font-extrabold text-slate-700">
                      {pct}%
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
