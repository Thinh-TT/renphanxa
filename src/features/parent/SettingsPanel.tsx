import { useState } from 'react';
import { MessageSquare, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { BigButton } from '@/components/ui';
import type {
  BondTargetSetting,
  DailyGoalSetting,
  NumberRangeSetting,
  SessionLengthSetting,
  SubitizingDurationMs,
} from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';
import { ParentDashboard } from './ParentDashboard';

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
const DAILY_GOAL_OPTIONS: ReadonlyArray<DailyGoalSetting> = [1, 2, 3];

export function SettingsPanel() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetProgress = useAppStore((s) => s.resetProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      {/* Visual Dashboard */}
      <ParentDashboard />

      {/* Duration setting */}
      <section className="bento-card p-5">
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
      <section className="bento-card p-5">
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
      <section className="bento-card p-5">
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

      {/* Session length, Daily goal & Audio */}
      <section className="bento-card p-5">
        <h2 className="text-base font-extrabold text-slate-900">
          Phiên luyện tập, Mục tiêu & Âm thanh
        </h2>

        <div className="mt-4 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 text-sm font-bold text-slate-700">
                Số câu mỗi phiên
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {SESSION_LENGTH_OPTIONS.map((len) => {
                  const active = settings.sessionLength === len;
                  return (
                    <button
                      key={len}
                      type="button"
                      onClick={() => updateSettings({ sessionLength: len })}
                      className={`min-h-13 rounded-2xl border-2 text-sm font-extrabold transition-colors sm:text-base ${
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

            <div>
              <div className="mb-2 text-sm font-bold text-slate-700">
                Mục tiêu mỗi ngày
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DAILY_GOAL_OPTIONS.map((goal) => {
                  const active = (settings.dailyGoalSessions ?? 2) === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => updateSettings({ dailyGoalSessions: goal })}
                      className={`min-h-13 rounded-2xl border-2 text-sm font-extrabold transition-colors ${
                        active
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {goal} phiên
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className="flex min-h-14 items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-left transition-colors hover:bg-slate-50"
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
            className="flex min-h-14 items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-left transition-colors hover:bg-slate-50"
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

      {/* Safe reset progress */}
      <section className="bento-card border-rose-100 p-5">
        {!confirmReset ? (
          <BigButton
            variant="danger"
            surface="clean"
            className="w-full"
            onClick={() => setConfirmReset(true)}
          >
            <Trash2 className="h-5 w-5" />
            Xóa dữ liệu luyện tập
          </BigButton>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-center text-sm font-bold text-rose-700">
              Xóa toàn bộ lịch sử kỹ năng, hũ sao và chuỗi ngày luyện tập?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <BigButton
                variant="secondary"
                surface="clean"
                onClick={() => setConfirmReset(false)}
              >
                <RotateCcw className="h-4 w-4" />
                Hủy
              </BigButton>
              <BigButton
                variant="danger"
                surface="clean"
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
