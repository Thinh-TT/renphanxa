import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  SkillMetric,
  VnLevelSetting,
  VnPhonicsContextVisual,
  VnQuestion,
} from '../types';
import {
  PHONICS_CONTEXT_BANK,
  type PhonicsContextEntry,
} from '../vietnamese/phonics/contextBank';
import { shuffleWithRng } from './shared';

export interface VnPhonicsContextGeneratorOptions {
  questionIndex?: number;
  prevEntryId?: string;
  skillMetrics?: Record<string, SkillMetric>;
  rng?: () => number;
}

const LEVEL_RANK: Record<VnLevelSetting, number> = {
  'hk1-early': 0,
  'hk1-mid': 1,
  'hk1-late': 2,
};

function getSkillKeyForContext(entry: PhonicsContextEntry): string {
  return entry.contrastType === 'tone-contrast'
    ? 'vn_pctx_tone'
    : 'vn_pctx_onset';
}

let contextCounter = 0;

/**
 * Generates a Listen-Look Context minimal-pair question (Mode 3: Nghe – Nhìn gắn ngữ cảnh).
 */
export function generateVnPhonicsContextQuestion(
  settings: AppSettings,
  options: VnPhonicsContextGeneratorOptions = {},
): VnQuestion {
  const rng = options.rng ?? Math.random;
  const level: VnLevelSetting = settings.vnLevel ?? 'hk1-mid';
  const maxRank = LEVEL_RANK[level];

  const eligibleAll = PHONICS_CONTEXT_BANK.filter(
    (entry) => LEVEL_RANK[entry.level] <= maxRank,
  );
  const nonRepeat = eligibleAll.filter(
    (entry) => entry.id !== options.prevEntryId,
  );
  const candidates =
    nonRepeat.length > 0
      ? nonRepeat
      : eligibleAll.length > 0
        ? eligibleAll
        : PHONICS_CONTEXT_BANK;

  const metrics = options.skillMetrics ?? {};
  const selected = pickWeightedItem(
    candidates,
    (entry) => getSkillWeight(metrics[getSkillKeyForContext(entry)]),
    rng,
  );

  contextCounter += 1;
  const shuffledOptions = shuffleWithRng(
    [selected.target, ...selected.distractors],
    rng,
  );

  const visual: VnPhonicsContextVisual = {
    kind: 'vn-phonics-context',
    entryId: selected.id,
    displayWord: selected.displayWord,
    contrastType: selected.contrastType,
    svgId: selected.svgId,
    wordAudioId: selected.wordAudioId,
    target: selected.target,
    options: shuffledOptions,
  };

  return {
    id: `vn-pctx-${contextCounter}-${selected.id}`,
    mode: 'vn-phonics-context',
    skillKey: getSkillKeyForContext(selected),
    prompt: 'Nghe và chọn đúng tiếng nhé!',
    correctAnswer: selected.target.syllable,
    choices: shuffledOptions.map((item) => item.syllable),
    visual,
  };
}
