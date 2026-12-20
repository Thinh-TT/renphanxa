import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppRoute } from '@/app/router';
import { updateSkillMetric } from '@/engine/adaptive';
import {
  getEffectiveTodaySessions,
  getLocalDateKey,
} from '@/engine/progress';
import type {
  AppSettings,
  GameMode,
  ModeStats,
  SkillMetric,
  SubjectId,
  VnSpellingGroup,
} from '@/engine/types';

export const DEFAULT_VN_SPELLING_GROUPS: VnSpellingGroup[] = [
  'rule_ck_ggh_ngngh',
  'south_hoi_nga',
  'south_d_gi',
  'south_tr_ch',
  'south_s_x',
  'south_coda_n_ng',
  'south_coda_t_c',
];

export interface AppState {
  route: AppRoute;
  activeSubject: SubjectId;
  activeMode: GameMode | null;
  settings: AppSettings;
  skillMetrics: Record<string, SkillMetric>;
  streakDays: number;
  lastPracticeDate: string | null;
  totalStars: number;
  todaySessionsCount: number;
  todaySessionsDate: string | null;
  modeStats: Partial<Record<GameMode, ModeStats>>;
  wheelExploredRimes: string[];
  wheelExploredSyllables: string[];
  setRoute: (route: AppRoute) => void;
  setActiveSubject: (subject: SubjectId) => void;
  setActiveMode: (mode: GameMode | null) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  recordAnswerMetric: (
    skillKey: string,
    isFirstTryCorrect: boolean,
    responseMs: number,
  ) => void;
  completeSession: (
    mode: GameMode,
    summary: {
      totalQuestions: number;
      firstTryCorrect: number;
      starsEarned?: number;
    },
  ) => void;
  recordWheelExploration: (rime: string, syllable: string) => void;
  resetProgress: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  dailyGoalSessions: 2,
  soundEnabled: true,
  speechEnabled: false,
  vnLevel: 'hk1-mid',
  vnSpellingGroups: DEFAULT_VN_SPELLING_GROUPS,
  vnSightFlashMode: 'always',
  vnAutoSpeak: true,
  phonicsReadingMode: 'spelling',
};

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
      activeSubject: 'math',
      activeMode: null,
      settings: DEFAULT_SETTINGS,
      skillMetrics: {},
      streakDays: 0,
      lastPracticeDate: null,
      totalStars: 0,
      todaySessionsCount: 0,
      todaySessionsDate: null,
      modeStats: {},
      wheelExploredRimes: [],
      wheelExploredSyllables: [],
      setRoute: (route) => set({ route }),
      setActiveSubject: (activeSubject) => set({ activeSubject }),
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
          const effectiveToday = getEffectiveTodaySessions(
            state.todaySessionsCount ?? 0,
            state.todaySessionsDate ?? null,
            todayKey,
          );
          const starsDelta = Math.max(
            0,
            summary.starsEarned ?? summary.totalQuestions,
          );

          return {
            streakDays: computeNextStreak(
              state.streakDays,
              state.lastPracticeDate,
              todayKey,
            ),
            lastPracticeDate: todayKey,
            totalStars: (state.totalStars ?? 0) + starsDelta,
            todaySessionsCount: effectiveToday + 1,
            todaySessionsDate: todayKey,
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
      recordWheelExploration: (rime, syllable) =>
        set((state) => {
          const prevRimes = state.wheelExploredRimes ?? [];
          const prevSyls = state.wheelExploredSyllables ?? [];
          const nextRimes =
            rime && !prevRimes.includes(rime) ? [...prevRimes, rime] : prevRimes;
          const nextSyls =
            syllable && !prevSyls.includes(syllable) && prevSyls.length < 500
              ? [...prevSyls, syllable]
              : prevSyls;
          if (nextRimes === prevRimes && nextSyls === prevSyls) {
            return state;
          }
          return {
            wheelExploredRimes: nextRimes,
            wheelExploredSyllables: nextSyls,
          };
        }),
      resetProgress: () =>
        set({
          skillMetrics: {},
          streakDays: 0,
          lastPracticeDate: null,
          totalStars: 0,
          todaySessionsCount: 0,
          todaySessionsDate: null,
          modeStats: {},
          wheelExploredRimes: [],
          wheelExploredSyllables: [],
        }),
    }),
    {
      name: 'renphanxa-storage-v1',
      partialize: (state) => ({
        activeSubject: state.activeSubject,
        settings: state.settings,
        skillMetrics: state.skillMetrics,
        streakDays: state.streakDays,
        lastPracticeDate: state.lastPracticeDate,
        totalStars: state.totalStars,
        todaySessionsCount: state.todaySessionsCount,
        todaySessionsDate: state.todaySessionsDate,
        modeStats: state.modeStats,
        wheelExploredRimes: state.wheelExploredRimes,
        wheelExploredSyllables: state.wheelExploredSyllables,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<AppState> | undefined;
        const mergedGroups =
          persisted?.settings?.vnSpellingGroups &&
          persisted.settings.vnSpellingGroups.length > 0
            ? persisted.settings.vnSpellingGroups
            : DEFAULT_VN_SPELLING_GROUPS;

        return {
          ...currentState,
          ...persisted,
          activeSubject: persisted?.activeSubject ?? 'math',
          settings: {
            ...DEFAULT_SETTINGS,
            ...persisted?.settings,
            vnSpellingGroups: mergedGroups,
          },
          totalStars: persisted?.totalStars ?? 0,
          todaySessionsCount: persisted?.todaySessionsCount ?? 0,
          todaySessionsDate: persisted?.todaySessionsDate ?? null,
          modeStats: persisted?.modeStats ?? {},
          wheelExploredRimes: persisted?.wheelExploredRimes ?? [],
          wheelExploredSyllables: persisted?.wheelExploredSyllables ?? [],
          skillMetrics: persisted?.skillMetrics ?? {},
        };
      },
    },
  ),
);
