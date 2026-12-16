import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  SkillMetric,
  VnLevelSetting,
  VnQuestion,
  VnSpellingGroup,
} from '../types';
import {
  VN_SPELLING_BANK,
  type VnSpellingItem,
} from '../vietnamese/spellingBank';
import { shuffleWithRng } from './shared';

export type VnSpellingFilter = 'enabled' | 'rules-only' | 'south-only';

export interface VnSpellingGeneratorOptions {
  questionIndex?: number;
  previousEntryId?: string;
  skillMetrics?: Record<string, SkillMetric>;
  quickFilter?: VnSpellingFilter;
  rng?: () => number;
}

const ALL_SPELLING_GROUPS: readonly VnSpellingGroup[] = [
  'rule_ck_ggh_ngngh',
  'south_hoi_nga',
  'south_d_gi',
  'south_tr_ch',
  'south_s_x',
  'south_coda_n_ng',
  'south_coda_t_c',
];

const LEVEL_RANK: Record<VnLevelSetting, number> = {
  'hk1-early': 1,
  'hk1-mid': 2,
  'hk1-late': 3,
};

export function generateVnSpellingQuestion(
  settings: AppSettings,
  options: VnSpellingGeneratorOptions = {},
): VnQuestion {
  const {
    questionIndex = 0,
    previousEntryId,
    skillMetrics = {},
    quickFilter = 'enabled',
    rng = Math.random,
  } = options;

  const enabledGroups =
    settings.vnSpellingGroups && settings.vnSpellingGroups.length > 0
      ? settings.vnSpellingGroups
      : ALL_SPELLING_GROUPS;

  const targetLevel = settings.vnLevel ?? 'hk1-mid';
  const maxRank = LEVEL_RANK[targetLevel];

  let groupFiltered: readonly VnSpellingItem[];
  if (quickFilter === 'rules-only') {
    groupFiltered = VN_SPELLING_BANK.filter(
      (item) => item.group === 'rule_ck_ggh_ngngh',
    );
  } else if (quickFilter === 'south-only') {
    groupFiltered = VN_SPELLING_BANK.filter(
      (item) => item.group !== 'rule_ck_ggh_ngngh',
    );
  } else {
    const allowed = new Set(enabledGroups);
    groupFiltered = VN_SPELLING_BANK.filter((item) => allowed.has(item.group));
  }

  if (groupFiltered.length === 0) {
    groupFiltered = VN_SPELLING_BANK;
  }

  const levelFiltered = groupFiltered.filter(
    (item) => LEVEL_RANK[item.level] <= maxRank,
  );
  const candidates =
    levelFiltered.length >= 4 ? levelFiltered : groupFiltered;

  const nonRepeating = candidates.filter((item) => item.id !== previousEntryId);
  const pool = nonRepeating.length > 0 ? nonRepeating : candidates;

  const picked = pickWeightedItem(
    pool,
    (item) => getSkillWeight(skillMetrics[item.skillKey]),
    rng,
  );

  const choices = shuffleWithRng(
    [picked.correctOption, picked.wrongOption],
    rng,
  );

  return {
    id: `vns-${questionIndex}-${picked.id}-${Math.floor(rng() * 10000)}`,
    mode: 'vn-spelling',
    skillKey: picked.skillKey,
    prompt: `Chọn chữ đúng cho "${picked.fullWord}"`,
    correctAnswer: picked.correctOption,
    choices,
    visual: {
      kind: 'vn-spelling',
      entryId: picked.id,
      group: picked.group,
      svgId: picked.svgId,
      audioId: picked.audioId,
      fullWord: picked.fullWord,
      beforeBlank: picked.beforeBlank,
      afterBlank: picked.afterBlank,
      triggerHighlight: picked.triggerHighlight,
      ruleHint: picked.ruleHint,
    },
  };
}
