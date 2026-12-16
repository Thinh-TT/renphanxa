import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  SkillMetric,
  VnLevelSetting,
  VnQuestion,
  VnSentencePreference,
} from '../types';
import {
  VN_SENTENCE_BANK,
  type VnSentenceItem,
} from '../vietnamese/sentenceBank';
import { shuffleWithRng } from './shared';

export interface VnSentenceGeneratorOptions {
  questionIndex?: number;
  previousEntryId?: string;
  skillMetrics?: Record<string, SkillMetric>;
  preference?: VnSentencePreference;
  rng?: () => number;
}

const LEVEL_RANK: Record<VnLevelSetting, number> = {
  'hk1-early': 1,
  'hk1-mid': 2,
  'hk1-late': 3,
};

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  return a.every((val, idx) => val === b[idx]);
}

function scrambleTokens(
  tokens: readonly string[],
  acceptedOrders: readonly (readonly string[])[],
  rng: () => number,
): string[] {
  let scrambled = shuffleWithRng(tokens, rng);
  const isSolved = () =>
    acceptedOrders.some((order) => arraysEqual(scrambled, order));

  if (isSolved() && scrambled.length >= 2) {
    // Rotate by 1 to guarantee scrambled never starts already solved
    scrambled = [...scrambled.slice(1), scrambled[0]!];
  }

  return scrambled;
}

export function generateVnSentenceQuestion(
  settings: AppSettings,
  options: VnSentenceGeneratorOptions = {},
): VnQuestion {
  const {
    questionIndex = 0,
    previousEntryId,
    skillMetrics = {},
    preference = 'mixed',
    rng = Math.random,
  } = options;

  const targetLevel = settings.vnLevel ?? 'hk1-mid';
  const maxRank = LEVEL_RANK[targetLevel];

  let variantFiltered: readonly VnSentenceItem[] = VN_SENTENCE_BANK;
  if (preference !== 'mixed') {
    variantFiltered = VN_SENTENCE_BANK.filter(
      (item) => item.variant === preference,
    );
  }

  const levelFiltered = variantFiltered.filter(
    (item) => LEVEL_RANK[item.level] <= maxRank,
  );
  const candidates =
    levelFiltered.length >= 3 ? levelFiltered : variantFiltered;

  const nonRepeating = candidates.filter((item) => item.id !== previousEntryId);
  const pool = nonRepeating.length > 0 ? nonRepeating : candidates;

  const picked = pickWeightedItem(
    pool,
    (item) => {
      const levelBoost = item.level === targetLevel ? 1.4 : 1;
      return getSkillWeight(skillMetrics[item.skillKey]) * levelBoost;
    },
    rng,
  );

  if (picked.variant === 'order-words') {
    const scrambledTokens = scrambleTokens(
      picked.tokens,
      picked.acceptedOrders,
      rng,
    );
    return {
      id: `vnc-${questionIndex}-${picked.id}-${Math.floor(rng() * 10000)}`,
      mode: 'vn-sentence',
      skillKey: picked.skillKey,
      prompt: 'Xếp các từ thành câu đúng nhé!',
      correctAnswer: picked.tokens.join(' '),
      choices: [...picked.tokens],
      visual: {
        kind: 'vn-sentence',
        variant: 'order-words',
        entryId: picked.id,
        svgId: picked.svgId,
        audioId: picked.audioId,
        tokens: [...picked.tokens],
        scrambledTokens,
        acceptedOrders: picked.acceptedOrders.map((o) => [...o]),
      },
    };
  }

  // cloze-reading
  const choices = shuffleWithRng(
    [picked.correctWord, ...picked.distractors],
    rng,
  );

  return {
    id: `vnc-${questionIndex}-${picked.id}-${Math.floor(rng() * 10000)}`,
    mode: 'vn-sentence',
    skillKey: picked.skillKey,
    prompt: 'Chọn từ đúng để điền vào chỗ trống!',
    correctAnswer: picked.correctWord,
    choices,
    visual: {
      kind: 'vn-sentence',
      variant: 'cloze-reading',
      entryId: picked.id,
      svgId: picked.svgId,
      audioId: picked.audioId,
      beforeBlank: picked.beforeBlank,
      afterBlank: picked.afterBlank,
      keywordHint: picked.keywordHint,
    },
  };
}
