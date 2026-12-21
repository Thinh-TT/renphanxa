import { describe, expect, it } from 'vitest';
import { generateVnPhonicsContextQuestion } from '../generators/vnPhonicsContext';
import type { AppSettings } from '../types';
import { composeSyllable } from '../vietnamese/phonology';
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

describe('vnPhonicsContext generator', () => {
  it('generates 4 distinct minimal-pair choices with valid SVG and no consecutive repeats', () => {
    let prevEntryId: string | undefined;
    for (let i = 0; i < 40; i += 1) {
      const q = generateVnPhonicsContextQuestion(BASE_SETTINGS, {
        questionIndex: i,
        prevEntryId,
      });
      expect(q.mode).toBe('vn-phonics-context');
      expect(q.visual.kind).toBe('vn-phonics-context');
      if (q.visual.kind !== 'vn-phonics-context') {
        continue;
      }

      expect(q.visual.entryId).not.toBe(prevEntryId);
      prevEntryId = q.visual.entryId;

      expect(VN_SVG_ID_SET.has(q.visual.svgId)).toBe(true);
      expect(q.visual.options.length).toBe(4);
      const uniqueSyllables = new Set(q.visual.options.map((o) => o.syllable));
      expect(uniqueSyllables.size).toBe(4);
      expect(uniqueSyllables.has(q.visual.target.syllable)).toBe(true);

      for (const opt of q.visual.options) {
        expect(composeSyllable(opt.onset, opt.rime, opt.tone)).toBe(
          opt.syllable,
        );
      }
    }
  });
});
