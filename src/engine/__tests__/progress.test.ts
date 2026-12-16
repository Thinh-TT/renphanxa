import { describe, expect, it } from 'vitest';
import {
  computeDailyGoalProgress,
  getEffectiveTodaySessions,
  getLocalDateKey,
} from '../progress';

describe('progress helpers', () => {
  it('formats local date key as YYYY-MM-DD', () => {
    const d = new Date(2026, 11, 16, 9, 30, 0); // Dec 16, 2026
    expect(getLocalDateKey(d)).toBe('2026-12-16');
  });

  it('resets effective today sessions when date differs or is null', () => {
    expect(getEffectiveTodaySessions(3, '2026-12-15', '2026-12-16')).toBe(0);
    expect(getEffectiveTodaySessions(2, null, '2026-12-16')).toBe(0);
    expect(getEffectiveTodaySessions(2, '2026-12-16', '2026-12-16')).toBe(2);
    expect(getEffectiveTodaySessions(-4, '2026-12-16', '2026-12-16')).toBe(0);
  });

  it('computes daily goal progress and caps percent at 100', () => {
    expect(computeDailyGoalProgress(0, 2)).toEqual({
      completed: 0,
      goal: 2,
      percent: 0,
      reached: false,
    });
    expect(computeDailyGoalProgress(1, 2)).toEqual({
      completed: 1,
      goal: 2,
      percent: 50,
      reached: false,
    });
    expect(computeDailyGoalProgress(2, 2)).toEqual({
      completed: 2,
      goal: 2,
      percent: 100,
      reached: true,
    });
    expect(computeDailyGoalProgress(5, 3)).toEqual({
      completed: 5,
      goal: 3,
      percent: 100,
      reached: true,
    });
  });
});
