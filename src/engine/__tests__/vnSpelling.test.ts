import { describe, expect, it } from 'vitest';
import { generateVnSpellingQuestion } from '../generators/vnSpelling';
import type { AppSettings, SkillMetric, VnSpellingGroup } from '../types';

const BASE_SETTINGS: AppSettings = {
  numberRange: '0-10',
  bondTarget: 10,
  subitizingDurationMs: 1800,
  sessionLength: 10,
  soundEnabled: true,
  speechEnabled: false,
  vnLevel: 'hk1-mid',
  vnSpellingGroups: [
    'rule_ck_ggh_ngngh',
    'south_hoi_nga',
    'south_d_gi',
    'south_tr_ch',
    'south_s_x',
    'south_coda_n_ng',
    'south_coda_t_c',
  ],
};

function makeSeededRng(seed = 77): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('vnSpelling generator', () => {
  it('generates 2 distinct choices, respects enabled groups, and avoids consecutive repeat across 200 questions', () => {
    const rng = makeSeededRng(303);
    const enabledGroups: VnSpellingGroup[] = [
      'rule_ck_ggh_ngngh',
      'south_hoi_nga',
      'south_d_gi',
    ];
    let prevId: string | undefined;

    for (let i = 0; i < 200; i += 1) {
      const q = generateVnSpellingQuestion(
        { ...BASE_SETTINGS, vnSpellingGroups: enabledGroups },
        { questionIndex: i, previousEntryId: prevId, rng },
      );

      expect(q.mode).toBe('vn-spelling');
      expect(q.choices).toHaveLength(2);
      expect(new Set(q.choices).size).toBe(2);
      expect(q.choices).toContain(q.correctAnswer);

      if (q.visual.kind === 'vn-spelling') {
        expect(enabledGroups).toContain(q.visual.group);
        expect(q.visual.entryId).not.toBe(prevId);
        prevId = q.visual.entryId;
      }
    }
  });

  it('increases frequency of weak spelling skills via adaptive weights', () => {
    const rng = makeSeededRng(909);
    const weakMetrics: Record<string, SkillMetric> = {
      vn_pair_hoinga: {
        skillKey: 'vn_pair_hoinga',
        attempts: 10,
        correct: 2,
        avgResponseMs: 5200,
        lastSeenAt: 1000,
      },
    };

    let hoiNgaCountBaseline = 0;
    let hoiNgaCountAdaptive = 0;

    for (let i = 0; i < 150; i += 1) {
      const baseQ = generateVnSpellingQuestion(BASE_SETTINGS, {
        questionIndex: i,
        rng,
      });
      if (baseQ.skillKey === 'vn_pair_hoinga') {
        hoiNgaCountBaseline += 1;
      }

      const adaptQ = generateVnSpellingQuestion(BASE_SETTINGS, {
        questionIndex: i,
        skillMetrics: weakMetrics,
        rng,
      });
      if (adaptQ.skillKey === 'vn_pair_hoinga') {
        hoiNgaCountAdaptive += 1;
      }
    }

    expect(hoiNgaCountAdaptive).toBeGreaterThan(hoiNgaCountBaseline);
  });
});
