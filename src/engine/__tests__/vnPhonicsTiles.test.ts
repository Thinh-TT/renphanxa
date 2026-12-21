import { describe, expect, it } from 'vitest';
import { generateVnPhonicsTilesQuestion } from '../generators/vnPhonicsTiles';
import type { AppSettings } from '../types';
import { composeSyllable, isValidOnsetRimePair } from '../vietnamese/phonology';
import { VN_SVG_ID_SET } from '../vietnamese/svgIds';

const BASE_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  soundEnabled: true,
  speechEnabled: false,
  vnLevel: 'hk1-late',
};

describe('vnPhonicsTiles generator', () => {
  it('satisfies phonology, pool, SVG, and non-repeat invariants across 40 iterations', () => {
    let prevEntryId: string | undefined;
    for (let i = 0; i < 40; i += 1) {
      const q = generateVnPhonicsTilesQuestion(BASE_SETTINGS, {
        questionIndex: i,
        prevEntryId,
      });
      expect(q.mode).toBe('vn-phonics-tiles');
      expect(q.visual.kind).toBe('vn-phonics-tiles');
      if (q.visual.kind !== 'vn-phonics-tiles') {
        continue;
      }

      expect(q.visual.entryId).not.toBe(prevEntryId);
      prevEntryId = q.visual.entryId;

      expect(VN_SVG_ID_SET.has(q.visual.svgId)).toBe(true);
      expect(q.visual.onset.length).toBeGreaterThan(0);
      expect(
        composeSyllable(q.visual.onset, q.visual.rime, q.visual.tone),
      ).toBe(q.visual.targetSyllable);
      expect(q.visual.onsetPool).toContain(q.visual.onset);
      expect(q.visual.rimePool).toContain(q.visual.rime);
      expect(q.visual.tonePool).toContain(q.visual.tone);

      for (const onset of q.visual.onsetPool) {
        expect(isValidOnsetRimePair(onset, q.visual.rime)).toBe(true);
      }
      for (const rime of q.visual.rimePool) {
        expect(isValidOnsetRimePair(q.visual.onset, rime)).toBe(true);
      }
    }
  });
});
