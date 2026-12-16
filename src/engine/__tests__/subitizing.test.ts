import { describe, expect, it } from 'vitest';
import {
  SUBITIZING_MAX_COUNT,
  SUBITIZING_MIN_COUNT,
  SUBITIZING_MIN_DOT_DISTANCE,
  generateSubitizingQuestion,
} from '../generators/subitizing';
import type { AppSettings, Question, SkillMetric } from '../types';

const DEFAULT_SETTINGS: AppSettings = {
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

describe('subitizing generator', () => {
  it('satisfies all safety invariants across 250 generated questions', () => {
    const rng = createSeededRng(42);
    let previous: Question | undefined;

    for (let i = 0; i < 250; i += 1) {
      const q = generateSubitizingQuestion(DEFAULT_SETTINGS, {
        questionIndex: i,
        previousQuestion: previous,
        rng,
      });

      expect(q.mode).toBe('subitizing');
      expect(q.correctAnswer).toBeGreaterThanOrEqual(SUBITIZING_MIN_COUNT);
      expect(q.correctAnswer).toBeLessThanOrEqual(SUBITIZING_MAX_COUNT);
      expect(q.skillKey).toBe(`subitizing_${q.correctAnswer}`);

      // Choices: 4 distinct non-negative numbers, includes correctAnswer, nearby distractors
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices).toContain(q.correctAnswer);
      for (const choice of q.choices) {
        expect(choice).toBeGreaterThanOrEqual(0);
        if (choice !== q.correctAnswer) {
          expect(Math.abs(choice - q.correctAnswer)).toBeLessThanOrEqual(3);
        }
      }

      // Visual dot count matches answer 100% and no dots overlap
      expect(q.visual?.kind).toBe('subitizing');
      if (q.visual?.kind !== 'subitizing') {
        throw new Error('Expected subitizing visual');
      }
      const visual = q.visual;
      expect(visual.count).toBe(q.correctAnswer);
      expect(visual.dots).toHaveLength(q.correctAnswer);

      const groupTotal = visual.groups.reduce((sum, n) => sum + n, 0);
      expect(groupTotal).toBe(q.correctAnswer);

      for (let a = 0; a < visual.dots.length; a += 1) {
        const dotA = visual.dots[a]!;
        expect(dotA.x).toBeGreaterThan(15);
        expect(dotA.x).toBeLessThan(305);
        expect(dotA.y).toBeGreaterThan(15);
        expect(dotA.y).toBeLessThan(185);

        for (let b = a + 1; b < visual.dots.length; b += 1) {
          const dotB = visual.dots[b]!;
          const dist = Math.hypot(dotA.x - dotB.x, dotA.y - dotB.y);
          expect(dist).toBeGreaterThanOrEqual(SUBITIZING_MIN_DOT_DISTANCE);
        }
      }

      // No consecutive duplicate question
      if (previous?.visual?.kind === 'subitizing') {
        const isSameQuestion =
          previous.correctAnswer === q.correctAnswer &&
          previous.visual.layout === visual.layout;
        expect(isSameQuestion).toBe(false);
      }

      previous = q;
    }
  });

  it('starts early questions with 3..6 dots for gentle onboarding', () => {
    const rng = createSeededRng(123);
    for (let i = 0; i < 20; i += 1) {
      const q = generateSubitizingQuestion(DEFAULT_SETTINGS, {
        questionIndex: i % 3,
        rng,
      });
      expect(q.correctAnswer).toBeGreaterThanOrEqual(3);
      expect(q.correctAnswer).toBeLessThanOrEqual(6);
    }
  });

  it('prioritizes weak/slow skillKeys via adaptive weights', () => {
    const rng = createSeededRng(999);
    const skillMetrics: Record<string, SkillMetric> = {
      subitizing_8: {
        skillKey: 'subitizing_8',
        attempts: 10,
        correct: 3, // very weak -> 3x weight
        avgResponseMs: 5200,
        lastSeenAt: 1000,
      },
    };

    const counts = new Map<number, number>();
    let prev: Question | undefined;
    for (let i = 3; i < 203; i += 1) {
      const q = generateSubitizingQuestion(DEFAULT_SETTINGS, {
        questionIndex: i,
        previousQuestion: prev,
        skillMetrics,
        rng,
      });
      counts.set(q.correctAnswer, (counts.get(q.correctAnswer) ?? 0) + 1);
      prev = q;
    }

    const eightFreq = counts.get(8) ?? 0;
    const threeFreq = counts.get(3) ?? 0;
    expect(eightFreq).toBeGreaterThan(threeFreq);
  });
});
