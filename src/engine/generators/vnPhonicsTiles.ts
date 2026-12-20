import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  SkillMetric,
  VnLevelSetting,
  VnPhonicsTilesVisual,
  VnQuestion,
  VnTone,
} from '../types';
import { VN_LEXICON, type VnLexiconEntry } from '../vietnamese/lexicon';
import {
  getPhonicsRimeByValue,
  getValidOnsetsForRime,
  getValidRimesForOnset,
} from '../vietnamese/phonics/phonicsCatalog';
import {
  getAllowedTonesForRime,
  syllableToPhonicsAudioId,
} from '../vietnamese/phonology';
import { shuffleWithRng } from './shared';

export interface VnPhonicsTilesGeneratorOptions {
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

function getSkillKeyForEntry(entry: VnLexiconEntry): string {
  const rimeMeta = getPhonicsRimeByValue(entry.rime);
  if (!rimeMeta || rimeMeta.group === 'open') {
    return 'vn_ptiles_open';
  }
  if (rimeMeta.group === 'diphthong') {
    return 'vn_ptiles_diphthong';
  }
  return 'vn_ptiles_closed';
}

function buildOnsetPool(
  targetOnset: string,
  targetRime: string,
  rng: () => number,
): string[] {
  const validOnsets = getValidOnsetsForRime(targetRime)
    .map((o) => o.grapheme)
    .filter((g) => g !== targetOnset);
  const distractors = shuffleWithRng(validOnsets, rng).slice(0, 3);
  return shuffleWithRng([targetOnset, ...distractors], rng);
}

function buildRimePool(
  entry: VnLexiconEntry,
  rng: () => number,
): string[] {
  const validForOnset = getValidRimesForOnset(entry.onset).map((r) => r.rime);
  const validSet = new Set(validForOnset);
  const pool: string[] = [entry.rime];

  for (const d of entry.rimeDistractors) {
    if (d !== entry.rime && validSet.has(d) && !pool.includes(d)) {
      pool.push(d);
    }
  }

  if (pool.length < 4) {
    const extras = shuffleWithRng(
      validForOnset.filter((r) => !pool.includes(r)),
      rng,
    );
    for (const extra of extras) {
      if (pool.length >= 4) {
        break;
      }
      pool.push(extra);
    }
  }

  return shuffleWithRng(pool.slice(0, 4), rng);
}

function buildTonePool(
  targetTone: VnTone,
  targetRime: string,
  rng: () => number,
): VnTone[] {
  const allowed = getAllowedTonesForRime(targetRime);
  if (allowed.length <= 2) {
    // Checked rimes only allow 'sac' and 'nang'
    return [...allowed];
  }
  const distractors = shuffleWithRng(
    allowed.filter((t) => t !== targetTone),
    rng,
  ).slice(0, 3);
  return shuffleWithRng([targetTone, ...distractors], rng);
}

let tileCounter = 0;

/**
 * Generates a Phonics Tiles question (Mode 1: Ghép mảnh trực quan).
 * Only picks entries with a non-empty onset so all 3 slots (Âm đầu + Vần + Thanh) are active.
 */
export function generateVnPhonicsTilesQuestion(
  settings: AppSettings,
  options: VnPhonicsTilesGeneratorOptions = {},
): VnQuestion {
  const rng = options.rng ?? Math.random;
  const level: VnLevelSetting = settings.vnLevel ?? 'hk1-mid';
  const maxRank = LEVEL_RANK[level];

  const eligibleAll = VN_LEXICON.filter(
    (entry) => entry.onset.trim().length > 0 && LEVEL_RANK[entry.level] <= maxRank,
  );
  const nonRepeat = eligibleAll.filter(
    (entry) => entry.id !== options.prevEntryId,
  );
  const candidates =
    nonRepeat.length > 0
      ? nonRepeat
      : eligibleAll.length > 0
        ? eligibleAll
        : VN_LEXICON.filter((e) => e.onset.trim().length > 0);

  const metrics = options.skillMetrics ?? {};
  const selected = pickWeightedItem(
    candidates,
    (entry) => getSkillWeight(metrics[getSkillKeyForEntry(entry)]),
    rng,
  );

  tileCounter += 1;
  const phonicsAudioId = syllableToPhonicsAudioId(
    selected.onset,
    selected.rime,
    selected.tone,
  );
  const onsetPool = buildOnsetPool(selected.onset, selected.rime, rng);
  const rimePool = buildRimePool(selected, rng);
  const tonePool = buildTonePool(selected.tone, selected.rime, rng);

  const visual: VnPhonicsTilesVisual = {
    kind: 'vn-phonics-tiles',
    entryId: selected.id,
    word: selected.word,
    targetSyllable: selected.targetSyllable,
    onset: selected.onset,
    rime: selected.rime,
    tone: selected.tone,
    svgId: selected.svgId,
    audioId: selected.audioId,
    targetAudioId: selected.targetAudioId,
    phonicsAudioId,
    onsetPool,
    rimePool,
    tonePool,
  };

  return {
    id: `vn-ptiles-${tileCounter}-${selected.id}`,
    mode: 'vn-phonics-tiles',
    skillKey: getSkillKeyForEntry(selected),
    prompt: `Ghép tiếng "${selected.targetSyllable}"`,
    correctAnswer: selected.targetSyllable,
    choices: [selected.targetSyllable],
    visual,
  };
}
