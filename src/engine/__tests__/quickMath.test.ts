import { describe, expect, it } from 'vitest';
import { generateQuickMathQuestion } from '../generators/quickMath';
import type {
  AppSettings,
  NumberRangeSetting,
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

describe('quickMath generator', () => {
  it.each<NumberRangeSetting>([
    '0-10',
    '0-20-no-carry',
    '0-20-carry',
    '0-100-tens',
  ])(
    'satisfies all arithmetic, non-negative, choice, and non-repeat invariants for %s',
    (range) => {
      const rng = createSeededRng(404 + range.length);
      const settings: AppSettings = { ...BASE_SETTINGS, numberRange: range };
      let previous: Question | undefined;

      for (let i = 0; i < 300; i += 1) {
        const q = generateQuickMathQuestion(settings, {
          questionIndex: i,
          previousQuestion: previous,
          rng,
        });

        expect(q.mode).toBe('quick-math');
        expect(q.visual?.kind).toBe('quick-math');
        if (q.visual?.kind !== 'quick-math') {
          throw new Error('Expected quick-math visual');
        }

        const { operator, format, left, right, result, unitStep } = q.visual;

        // Check math consistency and non-negative invariants
        if (operator === '+') {
          expect(left + right).toBe(result);
        } else {
          expect(left).toBeGreaterThanOrEqual(right);
          expect(left - right).toBe(result);
        }
        expect(result).toBeGreaterThanOrEqual(0);
        expect(q.correctAnswer).toBe(format === 'standard' ? result : right);
        expect(q.correctAnswer).toBeGreaterThanOrEqual(0);

        // Range-specific constraints
        if (range === '0-10') {
          expect(left).toBeLessThanOrEqual(10);
          expect(result).toBeLessThanOrEqual(10);
        } else if (range === '0-20-no-carry') {
          expect(left).toBeLessThanOrEqual(20);
          expect(result).toBeLessThanOrEqual(20);
          if (operator === '+') {
            expect((left % 10) + (right % 10)).toBeLessThan(10);
          } else {
            expect(left % 10).toBeGreaterThanOrEqual(right % 10);
          }
        } else if (range === '0-20-carry') {
          if (operator === '+') {
            expect(left + right).toBeGreaterThan(10);
            expect(left).toBeLessThanOrEqual(9);
            expect(right).toBeLessThanOrEqual(9);
          } else {
            expect(left % 10).toBeLessThan(right % 10);
          }
        } else if (range === '0-100-tens') {
          expect(unitStep).toBe(10);
          expect(left % 10).toBe(0);
          expect(right % 10).toBe(0);
          expect(result % 10).toBe(0);
          expect(left).toBeLessThanOrEqual(100);
          expect(result).toBeLessThanOrEqual(100);
        }

        // Choices: 4 distinct non-negative numbers, includes correctAnswer, nearby distractors
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.correctAnswer);
        const maxDelta = unitStep === 10 ? 30 : 3;
        for (const choice of q.choices) {
          expect(choice).toBeGreaterThanOrEqual(0);
          if (unitStep === 10) {
            expect(choice % 10).toBe(0);
          }
          if (choice !== q.correctAnswer) {
            expect(Math.abs(choice - q.correctAnswer)).toBeLessThanOrEqual(maxDelta);
          }
        }

        // No consecutive identical question
        if (previous?.visual?.kind === 'quick-math') {
          const pv = previous.visual;
          const isIdentical =
            pv.operator === operator &&
            pv.format === format &&
            pv.left === left &&
            pv.right === right;
          expect(isIdentical).toBe(false);
        }

        previous = q;
      }
    },
  );

  it('uses standard format for the first 3 questions of a session', () => {
    const rng = createSeededRng(12);
    for (let i = 0; i < 20; i += 1) {
      const q = generateQuickMathQuestion(BASE_SETTINGS, {
        questionIndex: i % 3,
        rng,
      });
      expect(q.visual?.kind).toBe('quick-math');
      if (q.visual?.kind === 'quick-math') {
        expect(q.visual.format).toBe('standard');
      }
    }
  });

  it('prioritizes weak add_over_10 / sub_over_10 skillKeys via adaptive weights', () => {
    const rng = createSeededRng(555);
    const settings: AppSettings = { ...BASE_SETTINGS, numberRange: '0-20-carry' };
    const skillMetrics: Record<string, SkillMetric> = {
      add_over_10: {
        skillKey: 'add_over_10',
        attempts: 10,
        correct: 4, // 3x weight
        avgResponseMs: 5000,
        lastSeenAt: 1000,
      },
    };

    const counts = new Map<string, number>();
    let prev: Question | undefined;
    for (let i = 3; i < 203; i += 1) {
      const q = generateQuickMathQuestion(settings, {
        questionIndex: i,
        previousQuestion: prev,
        skillMetrics,
        rng,
      });
      counts.set(q.skillKey, (counts.get(q.skillKey) ?? 0) + 1);
      prev = q;
    }

    const addOver10Freq = counts.get('add_over_10') ?? 0;
    const subOver10Freq = counts.get('sub_over_10') ?? 0;
    expect(addOver10Freq).toBeGreaterThan(subOver10Freq);
  });
});
