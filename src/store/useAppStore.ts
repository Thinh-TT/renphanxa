import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppRoute } from '@/app/router';
import type { AppSettings, GameMode, SkillMetric } from '@/engine/types';

export interface AppState {
  route: AppRoute;
  activeMode: GameMode | null;
  settings: AppSettings;
  skillMetrics: Record<string, SkillMetric>;
  streakDays: number;
  setRoute: (route: AppRoute) => void;
  setActiveMode: (mode: GameMode | null) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  soundEnabled: true,
  speechEnabled: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      route: 'home',
      activeMode: null,
      settings: DEFAULT_SETTINGS,
      skillMetrics: {},
      streakDays: 0,
      setRoute: (route) => set({ route }),
      setActiveMode: (activeMode) => set({ activeMode }),
    }),
    {
      name: 'renphanxa-storage-v1',
      partialize: (state) => ({
        settings: state.settings,
        skillMetrics: state.skillMetrics,
        streakDays: state.streakDays,
      }),
    },
  ),
);
