import { describe, expect, it } from 'vitest';
import { generateVnBlendingQuestion } from '../generators/vnBlending';
import type { AppSettings, VnLevelSetting } from '../types';
import { VN_LEXICON } from '../vietnamese/lexicon';
import { composeSyllable, VN_TONE_ORDER } from '../vietnamese/phonology';

const BASE_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  soundEnabled: true,
  speechEnabled: false,
  vnLevel: 'hk1-mid',
};

function makeSeededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('vnBlending generator', () => {
  it('satisfies choice uniqueness, syllable composition, and non-repeat invariants across 200 questions', () => {
    const rng = makeSeededRng(101);
    const levels: VnLevelSetting[] = ['hk1-early', 'hk1-mid', 'hk1-late'];
    let prevId: string | undefined;

    for (let i = 0; i < 200; i += 1) {
      const level = levels[i % levels.length] ?? 'hk1-mid';
      const q = generateVnBlendingQuestion(
        { ...BASE_SETTINGS, vnLevel: level },
        {
          questionIndex: i,
          previousEntryId: prevId,
          rng,
        },
      );

      expect(q.mode).toBe('vn-blending');
      expect(q.visual.kind).toBe('vn-blending');
      if (q.visual.kind !== 'vn-blending') continue;

      expect(q.visual.entryId).not.toBe(prevId);
      prevId = q.visual.entryId;

      if (q.visual.variant === 'missing-rime') {
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.correctAnswer);
      } else if (q.visual.variant === 'missing-tone') {
        expect(q.choices).toEqual([...VN_TONE_ORDER]);
        expect(q.choices).toContain(q.correctAnswer);
      } else {
        expect(q.visual.onsetPool).toContain(q.visual.onset);
        expect(q.visual.rimePool).toContain(q.visual.rime);
        expect(q.visual.tonePool).toHaveLength(3);
        expect(q.visual.tonePool).toContain(q.visual.tone);
        expect(
          composeSyllable(q.visual.onset, q.visual.rime, q.visual.tone),
        ).toBe(q.correctAnswer);
      }
    }
  });

  it('respects hk1-early level filtering', () => {
    const rng = makeSeededRng(202);
    const earlyIds = new Set(
      VN_LEXICON.filter((e) => e.level === 'hk1-early').map((e) => e.id),
    );

    for (let i = 0; i < 50; i += 1) {
      const q = generateVnBlendingQuestion(
        { ...BASE_SETTINGS, vnLevel: 'hk1-early' },
        { questionIndex: i, rng },
      );
      if (q.visual.kind === 'vn-blending') {
        expect(earlyIds.has(q.visual.entryId)).toBe(true);
      }
    }
  });
});
