import { describe, expect, it } from 'vitest';
import { generateVnSightReadingQuestion } from '../generators/vnSightReading';
import type { AppSettings } from '../types';

const BASE_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  soundEnabled: true,
  speechEnabled: false,
  vnLevel: 'hk1-mid',
};

function makeSeededRng(seed = 55): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('vnSightReading generator', () => {
  it('generates 4 unique choices and 4 distinct svgIds for word-to-picture across 200 questions', () => {
    const rng = makeSeededRng(404);
    let prevId: string | undefined;

    for (let i = 0; i < 200; i += 1) {
      const q = generateVnSightReadingQuestion(BASE_SETTINGS, {
        questionIndex: i,
        previousEntryId: prevId,
        rng,
      });

      expect(q.mode).toBe('vn-sight-reading');
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices).toContain(q.correctAnswer);

      if (q.visual.kind === 'vn-sight-reading') {
        expect(q.visual.entryId).not.toBe(prevId);
        prevId = q.visual.entryId;
        expect(q.visual.syllableParts.length).toBeGreaterThanOrEqual(1);

        if (q.visual.variant === 'word-to-picture') {
          expect(q.visual.imageChoices).toHaveLength(4);
          const svgIds = q.visual.imageChoices?.map((c) => c.svgId) ?? [];
          expect(new Set(svgIds).size).toBe(4);
        }
      }
    }
  });
});
