export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getEffectiveTodaySessions(
  todaySessionsCount: number,
  todaySessionsDate: string | null | undefined,
  todayKey: string,
): number {
  if (todaySessionsDate !== todayKey) {
    return 0;
  }
  return Math.max(0, todaySessionsCount);
}

export interface DailyGoalProgress {
  completed: number;
  goal: number;
  percent: number;
  reached: boolean;
}

export function computeDailyGoalProgress(
  todaySessions: number,
  dailyGoalSessions: number,
): DailyGoalProgress {
  const goal = Math.max(1, Math.floor(dailyGoalSessions));
  const completed = Math.max(0, Math.floor(todaySessions));
  const percent = Math.min(100, Math.round((completed / goal) * 100));

  return {
    completed,
    goal,
    percent,
    reached: completed >= goal,
  };
}
