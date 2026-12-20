import { describe, expect, it } from 'vitest';
import { generateVnSentenceQuestion } from '../generators/vnSentence';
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

function makeSeededRng(seed = 88): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('vnSentence generator', () => {
  it('ensures order-words never starts solved and cloze-reading has 4 unique choices across 200 questions', () => {
    const rng = makeSeededRng(505);
    let prevId: string | undefined;

    for (let i = 0; i < 200; i += 1) {
      const q = generateVnSentenceQuestion(BASE_SETTINGS, {
        questionIndex: i,
        previousEntryId: prevId,
        rng,
      });

      expect(q.mode).toBe('vn-sentence');
      if (q.visual.kind !== 'vn-sentence') continue;

      expect(q.visual.entryId).not.toBe(prevId);
      prevId = q.visual.entryId;

      if (q.visual.variant === 'order-words') {
        const scrambled = q.visual.scrambledTokens ?? [];
        const accepted = q.visual.acceptedOrders ?? [];
        expect(scrambled.length).toBeGreaterThanOrEqual(3);
        const startsSolved = accepted.some(
          (order) => order.join(' ') === scrambled.join(' '),
        );
        expect(startsSolved).toBe(false);
      } else {
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.correctAnswer);
      }
    }
  });
});
