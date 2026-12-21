import { BookOpen, Calculator, Flame, Settings, Star, Target } from 'lucide-react';
import { Mascot } from '@/components/ui';
import { ModePreviewSVG } from '@/components/visuals';
import {
  computeDailyGoalProgress,
  getEffectiveTodaySessions,
  getLocalDateKey,
} from '@/engine/progress';
import type { GameMode, SubjectId } from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';

interface HomeScreenProps {
  onSelectMode: (mode: GameMode) => void;
  onOpenParent: () => void;
}

interface ModeCardMeta {
  mode: GameMode;
  title: string;
  subtitle: string;
  cardBgClass: string;
  pillClass: string;
}

const MATH_MODE_CARDS: readonly ModeCardMeta[] = [
  {
    mode: 'subitizing',
    title: 'Nhìn nhanh đoán số',
    subtitle: 'Nhận diện cụm chấm không đếm từng cái',
    cardBgClass: 'hover:border-sky-200',
    pillClass: 'bg-sky-100 text-sky-800',
  },
  {
    mode: 'number-bonds',
    title: 'Ghép tròn 10',
    subtitle: 'Tách gộp nhanh trên khung 10 ô',
    cardBgClass: 'hover:border-emerald-200',
    pillClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    mode: 'shape-grouping',
    title: 'Gom nhóm & Đếm hình',
    subtitle: 'Phân loại màu sắc và hình học',
    cardBgClass: 'hover:border-amber-200',
    pillClass: 'bg-amber-100 text-amber-800',
  },
  {
    mode: 'quick-math',
    title: 'Phản xạ cộng trừ',
    subtitle: 'Tính nhẩm nhanh theo dải số',
    cardBgClass: 'hover:border-violet-200',
    pillClass: 'bg-violet-100 text-violet-800',
  },
];

const PHONICS_MODE_CARDS: readonly ModeCardMeta[] = [
  {
    mode: 'vn-phonics-tiles',
    title: 'Ghép mảnh trực quan',
    subtitle: 'Chạm hoặc kéo Âm đầu + Vần + Thanh',
    cardBgClass: 'hover:border-sky-200',
    pillClass: 'bg-sky-100 text-sky-800',
  },
  {
    mode: 'vn-phonics-wheel',
    title: 'Bánh xe Họ vần',
    subtitle: 'Vuốt bánh xe ghép 27 phụ âm × 51 vần',
    cardBgClass: 'hover:border-emerald-200',
    pillClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    mode: 'vn-phonics-context',
    title: 'Nghe – Nhìn ngữ cảnh',
    subtitle: 'Phân biệt dấu thanh & âm đầu qua tranh',
    cardBgClass: 'hover:border-violet-200',
    pillClass: 'bg-violet-100 text-violet-800',
  },
];

const VIETNAMESE_MODE_CARDS: readonly ModeCardMeta[] = [
  {
    mode: 'vn-blending',
    title: 'Ghép vần & Thanh điệu',
    subtitle: 'Âm đầu, vần và 6 dấu thanh lớp 1',
    cardBgClass: 'hover:border-rose-200',
    pillClass: 'bg-rose-100 text-rose-800',
  },
  {
    mode: 'vn-spelling',
    title: 'Thám tử chính tả',
    subtitle: 'Luật c/k, g/gh, ng/ngh và dấu hỏi/ngã',
    cardBgClass: 'hover:border-teal-200',
    pillClass: 'bg-teal-100 text-teal-800',
  },
  {
    mode: 'vn-sight-reading',
    title: 'Nhìn nhanh bắt chữ',
    subtitle: 'Đọc trơn từ quen qua tranh minh họa',
    cardBgClass: 'hover:border-amber-200',
    pillClass: 'bg-amber-100 text-amber-800',
  },
  {
    mode: 'vn-sentence',
    title: 'Xếp câu & Đọc hiểu mini',
    subtitle: 'Xếp thẻ từ thành câu và điền từ đúng',
    cardBgClass: 'hover:border-violet-200',
    pillClass: 'bg-violet-100 text-violet-800',
  },
];

const SUBJECT_TABS: ReadonlyArray<{
  id: SubjectId;
  label: string;
  activeClass: string;
}> = [
  {
    id: 'math',
    label: 'Toán',
    activeClass: 'clay-btn-sky text-white',
  },
  {
    id: 'vietnamese',
    label: 'Tiếng Việt',
    activeClass: 'clay-btn-pink text-white',
  },
];

export function HomeScreen({ onSelectMode, onOpenParent }: HomeScreenProps) {
  const activeSubject = useAppStore((s) => s.activeSubject);
  const setActiveSubject = useAppStore((s) => s.setActiveSubject);
  const streakDays = useAppStore((s) => s.streakDays);
  const totalStars = useAppStore((s) => s.totalStars);
  const todaySessionsCount = useAppStore((s) => s.todaySessionsCount);
  const todaySessionsDate = useAppStore((s) => s.todaySessionsDate);
  const dailyGoalSessions = useAppStore((s) => s.settings.dailyGoalSessions ?? 2);
  const modeStats = useAppStore((s) => s.modeStats);
  const wheelExploredSyllables = useAppStore((s) => s.wheelExploredSyllables);

  const visibleCards =
    activeSubject === 'vietnamese' ? VIETNAMESE_MODE_CARDS : MATH_MODE_CARDS;

  const todayKey = getLocalDateKey();
  const effectiveToday = getEffectiveTodaySessions(
    todaySessionsCount,
    todaySessionsDate,
    todayKey,
  );
  const goalProgress = computeDailyGoalProgress(effectiveToday, dailyGoalSessions);

  const mascotGreeting = goalProgress.reached
    ? 'Hoan hô! Bé đã đạt mục tiêu hôm nay rồi!'
    : effectiveToday > 0
      ? `Giỏi lắm! Còn ${goalProgress.goal - goalProgress.completed} phiên nữa là xong mục tiêu!`
      : 'Chào bé! Mình cùng luyện 3–5 phút nhé!';

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Companion Hero Card */}
      <header className="clay-card flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <Mascot mood={goalProgress.reached ? 'celebrate' : 'happy'} size="md" />
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--ink-kid)] sm:text-3xl">
              Rèn Phản Xạ
            </h1>
            <p className="mt-0.5 text-sm font-bold text-[var(--ink-muted)] sm:text-base">
              {mascotGreeting}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenParent}
          className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-50/90 px-3 text-xs font-bold text-slate-600 transition-transform hover:bg-slate-100 active:scale-95 sm:min-h-14 sm:px-4 sm:text-sm"
          aria-label="Khu vực người lớn"
        >
          <Settings className="h-5 w-5" />
          <span className="hidden sm:inline">Phụ huynh</span>
        </button>
      </header>

      {/* Daily Goal, Star Jar & Streak Strip */}
      <section
        className="grid grid-cols-3 gap-2 sm:gap-3.5"
        aria-label="Tiến độ và phần thưởng"
      >
        {/* Daily Goal */}
        <div className="clay-card-soft flex flex-col justify-between px-2.5 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-extrabold text-sky-800 sm:text-xs">
              <Target className="h-3.5 w-3.5 shrink-0 text-sky-600" />
              Mục tiêu
            </span>
            <span className="font-display tabular-nums whitespace-nowrap text-xs font-extrabold text-sky-900 sm:text-sm">
              {goalProgress.completed}/{goalProgress.goal}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            {Array.from({ length: goalProgress.goal }, (_, idx) => {
              const done = idx < goalProgress.completed;
              return (
                <div
                  key={idx}
                  className={`h-2.5 flex-1 rounded-full transition-colors ${
                    done
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-400 shadow-xs'
                      : 'bg-slate-200/80'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Star Jar */}
        <div className="clay-card-soft flex items-center gap-2 px-2.5 py-2.5 sm:gap-2.5 sm:px-4 sm:py-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100/90 shadow-inner sm:h-10 sm:w-10 sm:rounded-2xl">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="whitespace-nowrap text-[11px] font-extrabold text-amber-800 sm:text-xs">
              Hũ sao
            </div>
            <div className="font-display tabular-nums whitespace-nowrap text-base leading-tight font-extrabold text-[var(--ink-kid)] sm:text-xl">
              {totalStars}
            </div>
          </div>
        </div>

        {/* Streak */}
        <div className="clay-card-soft flex items-center gap-2 px-2.5 py-2.5 sm:gap-2.5 sm:px-4 sm:py-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-100/90 shadow-inner sm:h-10 sm:w-10 sm:rounded-2xl">
            <Flame className="h-4 w-4 fill-orange-400 text-orange-500 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="whitespace-nowrap text-[11px] font-extrabold text-orange-800 sm:text-xs">
              Chuỗi ngày
            </div>
            <div className="font-display tabular-nums whitespace-nowrap text-base leading-tight font-extrabold text-[var(--ink-kid)] sm:text-xl">
              {streakDays} ngày
            </div>
          </div>
        </div>
      </section>

      {/* 2-Subject Segmented Tab */}
      <nav
        className="clay-card-soft grid grid-cols-2 gap-2 p-1.5"
        aria-label="Chọn môn học"
      >
        {SUBJECT_TABS.map((tab) => {
          const isActive = activeSubject === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveSubject(tab.id)}
              className={`clay-btn font-display flex min-h-14 items-center justify-center gap-2 rounded-2xl text-lg font-extrabold transition-all sm:text-xl ${
                isActive
                  ? tab.activeClass
                  : 'bg-transparent text-[var(--ink-muted)] hover:bg-white/70'
              }`}
            >
              {tab.id === 'math' ? (
                <Calculator className="h-5 w-5 shrink-0" />
              ) : (
                <BookOpen className="h-5 w-5 shrink-0" />
              )}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mode Cards */}
      {activeSubject === 'vietnamese' ? (
        <div className="flex flex-col gap-5">
          {/* New Phonics Section */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-lg font-extrabold text-[var(--ink-kid)]">
                Học đánh vần
              </h2>
              <span className="rounded-full bg-pink-100 px-2.5 py-0.5 text-[11px] font-extrabold text-pink-700">
                Mới
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              {PHONICS_MODE_CARDS.map(
                ({ mode, title, subtitle, cardBgClass, pillClass }) => {
                  const sessions = modeStats[mode]?.sessionsCompleted ?? 0;
                  const exploredCount = wheelExploredSyllables?.length ?? 0;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSelectMode(mode)}
                      className={`clay-card clay-btn flex min-h-24 items-center gap-4 p-4 text-left sm:p-5 ${cardBgClass} ${
                        mode === 'vn-phonics-context' ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <ModePreviewSVG mode={mode} />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-xl leading-snug font-extrabold text-[var(--ink-kid)]">
                          {title}
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-[var(--ink-muted)]">
                          {subtitle}
                        </div>
                        {mode === 'vn-phonics-wheel' && exploredCount > 0 ? (
                          <span
                            className={`tabular-nums mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${pillClass}`}
                          >
                            Đã ghép {exploredCount} tiếng
                          </span>
                        ) : (
                          sessions > 0 && (
                            <span
                              className={`tabular-nums mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${pillClass}`}
                            >
                              Đã luyện {sessions} phiên
                            </span>
                          )
                        )}
                      </div>
                    </button>
                  );
                },
              )}
            </div>
          </section>

          {/* Existing 4 Vietnamese HK1 Modes */}
          <section className="flex flex-col gap-2.5">
            <h2 className="font-display px-1 text-lg font-extrabold text-[var(--ink-kid)]">
              Luyện phản xạ
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              {visibleCards.map(
                ({ mode, title, subtitle, cardBgClass, pillClass }) => {
                  const sessions = modeStats[mode]?.sessionsCompleted ?? 0;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSelectMode(mode)}
                      className={`clay-card clay-btn flex min-h-24 items-center gap-4 p-4 text-left sm:p-5 ${cardBgClass}`}
                    >
                      <ModePreviewSVG mode={mode} />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-xl leading-snug font-extrabold text-[var(--ink-kid)]">
                          {title}
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-[var(--ink-muted)]">
                          {subtitle}
                        </div>
                        {sessions > 0 && (
                          <span
                            className={`tabular-nums mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${pillClass}`}
                          >
                            Đã luyện {sessions} phiên
                          </span>
                        )}
                      </div>
                    </button>
                  );
                },
              )}
            </div>
          </section>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
          {visibleCards.map(({ mode, title, subtitle, cardBgClass, pillClass }) => {
            const sessions = modeStats[mode]?.sessionsCompleted ?? 0;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onSelectMode(mode)}
                className={`clay-card clay-btn flex min-h-24 items-center gap-4 p-4 text-left sm:p-5 ${cardBgClass}`}
              >
                <ModePreviewSVG mode={mode} />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-xl leading-snug font-extrabold text-[var(--ink-kid)]">
                    {title}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[var(--ink-muted)]">
                    {subtitle}
                  </div>
                  {sessions > 0 && (
                    <span
                      className={`tabular-nums mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${pillClass}`}
                    >
                      Đã luyện {sessions} phiên
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </section>
      )}
    </div>
  );
}
