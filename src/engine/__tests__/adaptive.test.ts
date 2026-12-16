import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ADAPTIVE_WEIGHT,
  getSkillWeight,
  pickWeightedItem,
  updateSkillMetric,
} from '../adaptive';
import type { SkillMetric } from '../types';

describe('adaptive engine', () => {
  it('returns default weight when metric is missing or strong and fast', () => {
    expect(getSkillWeight(undefined)).toBe(DEFAULT_ADAPTIVE_WEIGHT);

    const strongMetric: SkillMetric = {
      skillKey: 'subitizing_5',
      attempts: 10,
      correct: 9,
      avgResponseMs: 1800,
      lastSeenAt: 1000,
    };
    expect(getSkillWeight(strongMetric)).toBe(1);
  });

  it('boosts weight 2x-3x when accuracy < 80% or avgResponseMs > 4000ms', () => {
    const slowMetric: SkillMetric = {
      skillKey: 'subitizing_7',
      attempts: 5,
      correct: 5,
      avgResponseMs: 4500,
      lastSeenAt: 1000,
    };
    expect(getSkillWeight(slowMetric)).toBe(2);

    const weakMetric: SkillMetric = {
      skillKey: 'subitizing_8',
      attempts: 10,
      correct: 7,
      avgResponseMs: 2500,
      lastSeenAt: 1000,
    };
    expect(getSkillWeight(weakMetric)).toBe(2);

    const weakAndSlowMetric: SkillMetric = {
      skillKey: 'subitizing_9',
      attempts: 10,
      correct: 6,
      avgResponseMs: 4800,
      lastSeenAt: 1000,
    };
    expect(getSkillWeight(weakAndSlowMetric)).toBe(3);
  });

  it('updates EMA responseMs and accuracy cleanly', () => {
    const first = updateSkillMetric(undefined, 'subitizing_4', true, 2000, 100);
    expect(first).toEqual({
      skillKey: 'subitizing_4',
      attempts: 1,
      correct: 1,
      avgResponseMs: 2000,
      lastSeenAt: 100,
    });

    const second = updateSkillMetric(first, 'subitizing_4', false, 5000, 200);
    expect(second.attempts).toBe(2);
    expect(second.correct).toBe(1);
    expect(second.avgResponseMs).toBe(2900); // 2000 * 0.7 + 5000 * 0.3
    expect(second.lastSeenAt).toBe(200);
  });

  it('picks weighted items proportionally', () => {
    const items = ['a', 'b'] as const;
    let calls = 0;
    const pickedA = pickWeightedItem(
      items,
      (item) => (item === 'a' ? 3 : 1),
      () => {
        calls += 1;
        return 0.5; // 0.5 * 4 = 2.0 < 3 -> 'a'
      },
    );
    const pickedB = pickWeightedItem(
      items,
      (item) => (item === 'a' ? 3 : 1),
      () => 0.9, // 0.9 * 4 = 3.6 >= 3 -> 'b'
    );

    expect(calls).toBe(1);
    expect(pickedA).toBe('a');
    expect(pickedB).toBe('b');
  });
});
