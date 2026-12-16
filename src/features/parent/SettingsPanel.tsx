import { useState } from 'react';
import { Flame, RotateCcw, Trash2, Volume2, MessageSquare } from 'lucide-react';
import { BigButton } from '@/components/ui';
import { getSkillWeight } from '@/engine/adaptive';
import type {
  BondTargetSetting,
  NumberRangeSetting,
  SessionLengthSetting,
  SubitizingDurationMs,
} from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';

const DURATION_OPTIONS: ReadonlyArray<{
  value: SubitizingDurationMs;
  title: string;
  desc: string;
}> = [
  { value: 2500, title: '2.5 giây', desc: 'Chậm (mới làm quen)' },
  { value: 1800, title: '1.8 giây', desc: 'Vừa (khuyên dùng)' },
  { value: 1200, title: '1.2 giây', desc: 'Nhanh (phản xạ cao)' },
];

const BOND_TARGET_OPTIONS: ReadonlyArray<{
  value: BondTargetSetting;
  title: string;
  desc: string;
}> = [
  { value: 5, title: 'Mốc 5', desc: 'Tách gộp trong phạm vi 5' },
  { value: 10, title: 'Mốc 10', desc: 'Cộng tròn 10 (khuyên dùng)' },
  { value: 20, title: 'Mốc 20', desc: 'Ghép 2 khung 10 ô' },
];

const NUMBER_RANGE_OPTIONS: ReadonlyArray<{
  value: NumberRangeSetting;
  title: string;
  desc: string;
}> = [
  { value: '0-10', title: '0–10', desc: 'Cộng trừ cơ bản trong phạm vi 10' },
  { value: '0-20-no-carry', title: '0–20 (không nhớ)', desc: 'Cộng trừ chưa qua 10' },
  { value: '0-20-carry', title: '0–20 (có nhớ)', desc: 'Cộng trừ qua 10' },
  { value: '0-100-tens', title: 'Tròn chục 0–100', desc: 'Tính nhanh các số tròn chục' },
];

const SESSION_LENGTH_OPTIONS: ReadonlyArray<SessionLengthSetting> = [10, 15];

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

export function SettingsPanel() {
  const settings = useAppStore((s) => s.settings);
  const streakDays = useAppStore((s) => s.streakDays);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const modeStats = useAppStore((s) => s.modeStats);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetProgress = useAppStore((s) => s.resetProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  const subitizingStats = modeStats.subitizing;
  const bondStats = modeStats['number-bonds'];
  const shapeStats = modeStats['shape-grouping'];
  const mathStats = modeStats['quick-math'];
  const subitizingAccuracy =
    subitizingStats && subitizingStats.totalAttempts > 0
      ? Math.round(
          (subitizingStats.firstTryCorrect / subitizingStats.totalAttempts) * 100,
        )
      : null;
  const bondAccuracy =
    bondStats && bondStats.totalAttempts > 0
      ? Math.round((bondStats.firstTryCorrect / bondStats.totalAttempts) * 100)
      : null;
  const shapeAccuracy =
    shapeStats && shapeStats.totalAttempts > 0
      ? Math.round((shapeStats.firstTryCorrect / shapeStats.totalAttempts) * 100)
      : null;
  const mathAccuracy =
    mathStats && mathStats.totalAttempts > 0
      ? Math.round((mathStats.firstTryCorrect / mathStats.totalAttempts) * 100)
      : null;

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
    <div className="flex flex-col gap-5">
      {/* Duration setting */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          Thời gian hiện chấm (Dạng bài 1)
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Sau thời gian này, chấm sẽ ẩn đi để rèn ghi nhớ trực quan.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {DURATION_OPTIONS.map((opt) => {
            const active = settings.subitizingDurationMs === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateSettings({ subitizingDurationMs: opt.value })}
                className={`flex min-h-14 flex-col items-start justify-center rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-sky-500 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-base font-extrabold">{opt.title}</span>
                <span className="text-xs text-slate-500">{opt.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bond target setting (Mode 2) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          Mốc tách gộp (Dạng bài 2)
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Chọn mốc tròn mục tiêu cho chế độ Ghép tròn 10.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {BOND_TARGET_OPTIONS.map((opt) => {
            const active = settings.bondTarget === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateSettings({ bondTarget: opt.value })}
                className={`flex min-h-14 flex-col items-start justify-center rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-base font-extrabold">{opt.title}</span>
                <span className="text-xs text-slate-500">{opt.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Number range setting (Mode 4) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          Phạm vi cộng trừ (Dạng bài 4)
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Chọn dải số phù hợp trình độ hiện tại của bé.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {NUMBER_RANGE_OPTIONS.map((opt) => {
            const active = settings.numberRange === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateSettings({ numberRange: opt.value })}
                className={`flex min-h-14 flex-col items-start justify-center rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-violet-500 bg-violet-50 text-violet-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-base font-extrabold">{opt.title}</span>
                <span className="text-xs text-slate-500">{opt.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Session length & Audio */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          Phiên luyện tập & Âm thanh
        </h2>

        <div className="mt-4 flex flex-col gap-4">
          <div>
            <div className="mb-2 text-sm font-bold text-slate-700">
              Số câu mỗi phiên
            </div>
            <div className="grid grid-cols-2 gap-3">
              {SESSION_LENGTH_OPTIONS.map((len) => {
                const active = settings.sessionLength === len;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => updateSettings({ sessionLength: len })}
                    className={`min-h-14 rounded-2xl border-2 text-base font-extrabold transition-colors ${
                      active
                        ? 'border-sky-500 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {len} câu
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className="flex min-h-14 items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-left"
          >
            <span className="flex items-center gap-3">
              <Volume2 className="h-5 w-5 text-sky-600" />
              <span>
                <span className="block text-sm font-bold text-slate-900">
                  Âm thanh phản hồi (ting / boop)
                </span>
                <span className="block text-xs text-slate-500">
                  Tổng hợp nhẹ bằng Web Audio API
                </span>
              </span>
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                settings.soundEnabled
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {settings.soundEnabled ? 'Đang bật' : 'Đã tắt'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ speechEnabled: !settings.speechEnabled })}
            className="flex min-h-14 items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-left"
          >
            <span className="flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-sky-600" />
              <span>
                <span className="block text-sm font-bold text-slate-900">
                  Tự động đọc câu hỏi tiếng Việt
                </span>
                <span className="block text-xs text-slate-500">
                  Dùng giọng đọc vi-VN khi sang câu mới
                </span>
              </span>
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                settings.speechEnabled
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {settings.speechEnabled ? 'Đang bật' : 'Đã tắt'}
            </span>
          </button>
        </div>
      </section>

      {/* Quick progress report */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900">
            Báo cáo nhanh theo chế độ
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <Flame className="h-4 w-4 fill-amber-400 text-amber-500" />
            {streakDays} ngày
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-3.5">
            <div className="text-xs font-bold text-sky-800">
              Nhìn nhanh đoán số
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-extrabold text-slate-900">
                {subitizingAccuracy !== null ? `${subitizingAccuracy}% đúng ngay` : 'Chưa có'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {subitizingStats?.sessionsCompleted ?? 0} phiên
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5">
            <div className="text-xs font-bold text-emerald-800">
              Ghép tròn 10
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-extrabold text-slate-900">
                {bondAccuracy !== null ? `${bondAccuracy}% đúng ngay` : 'Chưa có'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {bondStats?.sessionsCompleted ?? 0} phiên
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-3.5">
            <div className="text-xs font-bold text-amber-800">
              Gom nhóm & Đếm hình
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-extrabold text-slate-900">
                {shapeAccuracy !== null ? `${shapeAccuracy}% đúng ngay` : 'Chưa có'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {shapeStats?.sessionsCompleted ?? 0} phiên
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-3.5">
            <div className="text-xs font-bold text-violet-800">
              Phản xạ cộng trừ
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-base font-extrabold text-slate-900">
                {mathAccuracy !== null ? `${mathAccuracy}% đúng ngay` : 'Chưa có'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {mathStats?.sessionsCompleted ?? 0} phiên
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            Top kỹ năng cần chú ý (Adaptive)
          </div>
          {trackedSkills.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-500">
              Chưa có dữ liệu luyện tập. Bé hãy hoàn thành vài câu để xem báo cáo nhé.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {trackedSkills.map((metric) => {
                const pct = Math.round((metric.correct / metric.attempts) * 100);
                const weight = getSkillWeight(metric);
                return (
                  <li
                    key={metric.skillKey}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-bold text-slate-800">
                        {formatSkillLabel(metric.skillKey)}
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        ({metric.attempts} lượt)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-600">
                        {pct}% · {(metric.avgResponseMs / 1000).toFixed(1)}s
                      </span>
                      {weight > 1 && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          Ưu tiên {weight}x
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Safe reset progress */}
      <section className="rounded-3xl border border-rose-100 bg-white p-5 shadow-xs">
        {!confirmReset ? (
          <BigButton
            variant="danger"
            className="w-full"
            onClick={() => setConfirmReset(true)}
          >
            <Trash2 className="h-5 w-5" />
            Xóa dữ liệu luyện tập
          </BigButton>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-center text-sm font-bold text-rose-700">
              Xóa toàn bộ lịch sử kỹ năng và chuỗi ngày luyện tập?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <BigButton
                variant="secondary"
                onClick={() => setConfirmReset(false)}
              >
                <RotateCcw className="h-4 w-4" />
                Hủy
              </BigButton>
              <BigButton
                variant="danger"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
              >
                Xác nhận xóa
              </BigButton>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
