import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppRoute } from '@/app/router';
import { updateSkillMetric } from '@/engine/adaptive';
import type {
  AppSettings,
  GameMode,
  ModeStats,
  SkillMetric,
} from '@/engine/types';

export interface AppState {
  route: AppRoute;
  activeMode: GameMode | null;
  settings: AppSettings;
  skillMetrics: Record<string, SkillMetric>;
  streakDays: number;
  lastPracticeDate: string | null;
  modeStats: Partial<Record<GameMode, ModeStats>>;
  setRoute: (route: AppRoute) => void;
  setActiveMode: (mode: GameMode | null) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  recordAnswerMetric: (
    skillKey: string,
    isFirstTryCorrect: boolean,
    responseMs: number,
  ) => void;
  completeSession: (
    mode: GameMode,
    summary: { totalQuestions: number; firstTryCorrect: number },
  ) => void;
  resetProgress: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  soundEnabled: true,
  speechEnabled: false,
};

function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function computeNextStreak(
  prevStreak: number,
  lastPracticeDate: string | null,
  todayKey: string,
): number {
  if (lastPracticeDate === todayKey) {
    return prevStreak > 0 ? prevStreak : 1;
  }

  if (lastPracticeDate) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastPracticeDate === getLocalDateKey(yesterday)) {
      return prevStreak + 1;
    }
  }

  return 1;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      route: 'home',
      activeMode: null,
      settings: DEFAULT_SETTINGS,
      skillMetrics: {},
      streakDays: 0,
      lastPracticeDate: null,
      modeStats: {},
      setRoute: (route) => set({ route }),
      setActiveMode: (activeMode) => set({ activeMode }),
      updateSettings: (partial) =>
        set((state) => ({
          settings: { ...state.settings, ...partial },
        })),
      recordAnswerMetric: (skillKey, isFirstTryCorrect, responseMs) =>
        set((state) => ({
          skillMetrics: {
            ...state.skillMetrics,
            [skillKey]: updateSkillMetric(
              state.skillMetrics[skillKey],
              skillKey,
              isFirstTryCorrect,
              responseMs,
            ),
          },
        })),
      completeSession: (mode, summary) =>
        set((state) => {
          const todayKey = getLocalDateKey();
          const prevMode = state.modeStats[mode] ?? {
            sessionsCompleted: 0,
            totalAttempts: 0,
            firstTryCorrect: 0,
          };

          return {
            streakDays: computeNextStreak(
              state.streakDays,
              state.lastPracticeDate,
              todayKey,
            ),
            lastPracticeDate: todayKey,
            modeStats: {
              ...state.modeStats,
              [mode]: {
                sessionsCompleted: prevMode.sessionsCompleted + 1,
                totalAttempts: prevMode.totalAttempts + summary.totalQuestions,
                firstTryCorrect:
                  prevMode.firstTryCorrect + summary.firstTryCorrect,
              },
            },
          };
        }),
      resetProgress: () =>
        set({
          skillMetrics: {},
          streakDays: 0,
          lastPracticeDate: null,
          modeStats: {},
        }),
    }),
    {
      name: 'renphanxa-storage-v1',
      partialize: (state) => ({
        settings: state.settings,
        skillMetrics: state.skillMetrics,
        streakDays: state.streakDays,
        lastPracticeDate: state.lastPracticeDate,
        modeStats: state.modeStats,
      }),
    },
  ),
);
