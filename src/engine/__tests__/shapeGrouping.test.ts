import { describe, expect, it } from 'vitest';
import {
  SHAPE_CANVAS_HEIGHT,
  SHAPE_CANVAS_WIDTH,
  SHAPE_MAX_COUNT,
  SHAPE_MIN_COUNT,
  SHAPE_MIN_DISTANCE,
  generateShapeGroupingQuestion,
} from '../generators/shapeGrouping';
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

describe('shapeGrouping generator', () => {
  it('satisfies all shape-count, non-overlap, choice, and non-repeat invariants across 300 questions', () => {
    const rng = createSeededRng(2026);
    let previous: Question | undefined;

    for (let i = 0; i < 300; i += 1) {
      const q = generateShapeGroupingQuestion(DEFAULT_SETTINGS, {
        questionIndex: i,
        previousQuestion: previous,
        preference: i < 150 ? 'mixed' : 'count-direct',
        rng,
      });

      expect(q.mode).toBe('shape-grouping');
      expect(q.visual?.kind).toBe('shape-grouping');
      if (q.visual?.kind !== 'shape-grouping') {
        throw new Error('Expected shape-grouping visual');
      }

      const { items, targetCount, totalCount, filterMode } = q.visual;
      expect(totalCount).toBeGreaterThanOrEqual(SHAPE_MIN_COUNT);
      expect(totalCount).toBeLessThanOrEqual(SHAPE_MAX_COUNT);
      expect(items).toHaveLength(totalCount);

      // Rendered matching shapes must match correctAnswer 100%
      const matchingCount = items.filter((item) => item.matchesTarget).length;
      expect(matchingCount).toBe(targetCount);
      expect(targetCount).toBe(q.correctAnswer);
      expect(targetCount).toBeGreaterThanOrEqual(2);
      expect(targetCount).toBeLessThanOrEqual(totalCount - 2);
      expect(q.skillKey).toBe(`shape_filter_${filterMode}`);

      // Coordinates within safe bounds and non-overlapping
      for (let a = 0; a < items.length; a += 1) {
        const itemA = items[a]!;
        expect(itemA.x).toBeGreaterThan(20);
        expect(itemA.x).toBeLessThan(SHAPE_CANVAS_WIDTH - 20);
        expect(itemA.y).toBeGreaterThan(20);
        expect(itemA.y).toBeLessThan(SHAPE_CANVAS_HEIGHT - 20);

        for (let b = a + 1; b < items.length; b += 1) {
          const itemB = items[b]!;
          const dist = Math.hypot(itemA.x - itemB.x, itemA.y - itemB.y);
          expect(dist).toBeGreaterThanOrEqual(SHAPE_MIN_DISTANCE);
        }
      }

      // Choices: 4 distinct positive numbers within [1..totalCount], nearby distractors
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices).toContain(q.correctAnswer);
      for (const choice of q.choices) {
        expect(choice).toBeGreaterThanOrEqual(1);
        expect(choice).toBeLessThanOrEqual(totalCount);
        if (choice !== q.correctAnswer) {
          expect(Math.abs(choice - q.correctAnswer)).toBeLessThanOrEqual(3);
        }
      }

      // No consecutive identical question
      if (previous?.visual?.kind === 'shape-grouping') {
        const prevV = previous.visual;
        const isIdentical =
          prevV.variant === q.visual.variant &&
          prevV.filterMode === filterMode &&
          prevV.targetColor === q.visual.targetColor &&
          prevV.targetKind === q.visual.targetKind &&
          prevV.targetCount === targetCount;
        expect(isIdentical).toBe(false);
      }

      previous = q;
    }
  });

  it('uses single-attribute filters for early onboarding questions', () => {
    const rng = createSeededRng(77);
    for (let i = 0; i < 20; i += 1) {
      const q = generateShapeGroupingQuestion(DEFAULT_SETTINGS, {
        questionIndex: i % 3,
        rng,
      });
      expect(q.skillKey).not.toBe('shape_filter_both');
    }
  });

  it('prioritizes weak shape_filter_* skillKeys via adaptive weights', () => {
    const rng = createSeededRng(888);
    const skillMetrics: Record<string, SkillMetric> = {
      shape_filter_both: {
        skillKey: 'shape_filter_both',
        attempts: 10,
        correct: 4, // 3x weight
        avgResponseMs: 5000,
        lastSeenAt: 1000,
      },
    };

    const counts = new Map<string, number>();
    let prev: Question | undefined;
    for (let i = 3; i < 203; i += 1) {
      const q = generateShapeGroupingQuestion(DEFAULT_SETTINGS, {
        questionIndex: i,
        previousQuestion: prev,
        skillMetrics,
        rng,
      });
      counts.set(q.skillKey, (counts.get(q.skillKey) ?? 0) + 1);
      prev = q;
    }

    const bothFreq = counts.get('shape_filter_both') ?? 0;
    const colorFreq = counts.get('shape_filter_color') ?? 0;
    expect(bothFreq).toBeGreaterThan(colorFreq);
  });
});
