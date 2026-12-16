import { describe, expect, it } from 'vitest';
import { generateNumberBondQuestion } from '../generators/numberBonds';
import type {
  AppSettings,
  BondTargetSetting,
  Question,
  SkillMetric,
} from '../types';

const BASE_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  soundEnabled: true,
  speechEnabled: false,
};

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('numberBonds generator', () => {
  it.each<BondTargetSetting>([5, 10, 20])(
    'satisfies all safety invariants across 250 generated questions for target %i',
    (target) => {
      const rng = createSeededRng(100 + target);
      const settings: AppSettings = { ...BASE_SETTINGS, bondTarget: target };
      let previous: Question | undefined;

      for (let i = 0; i < 250; i += 1) {
        const q = generateNumberBondQuestion(settings, {
          questionIndex: i,
          previousQuestion: previous,
          rng,
        });

        expect(q.mode).toBe('number-bonds');
        expect(q.visual?.kind).toBe('number-bonds');
        if (q.visual?.kind !== 'number-bonds') {
          throw new Error('Expected number-bonds visual');
        }

        const { given, missing } = q.visual;
        expect(q.visual.target).toBe(target);
        expect(given).toBeGreaterThanOrEqual(1);
        expect(given).toBeLessThanOrEqual(target - 1);
        expect(missing).toBe(target - given);
        expect(q.correctAnswer).toBe(missing);
        expect(q.skillKey).toBe(`bond_${target}_${given}`);

        // 4 distinct non-negative choices within [0..target], nearby distractors
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.correctAnswer);
        for (const choice of q.choices) {
          expect(choice).toBeGreaterThanOrEqual(0);
          expect(choice).toBeLessThanOrEqual(target);
          if (choice !== q.correctAnswer) {
            expect(Math.abs(choice - q.correctAnswer)).toBeLessThanOrEqual(3);
          }
        }

        // No consecutive duplicate (target, given)
        if (previous?.visual?.kind === 'number-bonds') {
          expect(previous.visual.given).not.toBe(given);
        }

        previous = q;
      }
    },
  );

  it('gently starts target 20 with missing <= 10 during early questions', () => {
    const rng = createSeededRng(55);
    const settings: AppSettings = { ...BASE_SETTINGS, bondTarget: 20 };

    for (let i = 0; i < 20; i += 1) {
      const q = generateNumberBondQuestion(settings, {
        questionIndex: i % 3,
        rng,
      });
      expect(q.correctAnswer).toBeGreaterThanOrEqual(1);
      expect(q.correctAnswer).toBeLessThanOrEqual(10);
    }
  });

  it('prioritizes weak or slow bond skillKeys via adaptive weights', () => {
    const rng = createSeededRng(777);
    const skillMetrics: Record<string, SkillMetric> = {
      bond_10_6: {
        skillKey: 'bond_10_6',
        attempts: 10,
        correct: 4, // weak -> 3x weight
        avgResponseMs: 4600,
        lastSeenAt: 1000,
      },
    };

    const counts = new Map<number, number>();
    let prev: Question | undefined;
    for (let i = 0; i < 220; i += 1) {
      const q = generateNumberBondQuestion(BASE_SETTINGS, {
        questionIndex: i,
        previousQuestion: prev,
        skillMetrics,
        rng,
      });
      if (q.visual?.kind === 'number-bonds') {
        counts.set(q.visual.given, (counts.get(q.visual.given) ?? 0) + 1);
      }
      prev = q;
    }

    const sixFreq = counts.get(6) ?? 0;
    const twoFreq = counts.get(2) ?? 0;
    expect(sixFreq).toBeGreaterThan(twoFreq);
  });
});
