import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  SkillMetric,
  VnLevelSetting,
  VnQuestion,
  VnSightImageChoice,
  VnSightPreference,
  VnSightVariant,
} from '../types';
import { VN_LEXICON, type VnLexiconEntry } from '../vietnamese/lexicon';
import { splitWordForHighlight } from '../vietnamese/phonology';
import { shuffleWithRng } from './shared';

export interface VnSightReadingGeneratorOptions {
  questionIndex?: number;
  previousEntryId?: string;
  skillMetrics?: Record<string, SkillMetric>;
  preference?: VnSightPreference;
  rng?: () => number;
}

const LEVEL_RANK: Record<VnLevelSetting, number> = {
  'hk1-early': 1,
  'hk1-mid': 2,
  'hk1-late': 3,
};

function getSightSkillKey(entry: VnLexiconEntry): string {
  if (entry.word.includes(' ')) {
    return 'vn_read_compound';
  }
  const hasCoda = ['c', 'ch', 'm', 'n', 'ng', 'nh', 'p', 't'].some((c) =>
    entry.rime.endsWith(c),
  );
  return hasCoda ? 'vn_read_closed' : 'vn_read_cv';
}

export function generateVnSightReadingQuestion(
  settings: AppSettings,
  options: VnSightReadingGeneratorOptions = {},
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

  const eligible = VN_LEXICON.filter((e) => LEVEL_RANK[e.level] <= maxRank);
  const nonRepeating = eligible.filter((e) => e.id !== previousEntryId);
  const pool = nonRepeating.length > 0 ? nonRepeating : eligible;

  const picked = pickWeightedItem(
    pool,
    (entry) => {
      const key = getSightSkillKey(entry);
      const levelBoost = entry.level === targetLevel ? 1.4 : 1;
      return getSkillWeight(skillMetrics[key]) * levelBoost;
    },
    rng,
  );

  const variant: VnSightVariant =
    preference === 'mixed'
      ? rng() < 0.55
        ? 'picture-to-word'
        : 'word-to-picture'
      : preference;

  const skillKey = getSightSkillKey(picked);
  const syllableParts = splitWordForHighlight(picked.word);

  if (variant === 'word-to-picture') {
    // Pick 3 other lexicon entries with distinct svgId values so all 4 cards look distinct
    const usedSvgIds = new Set<string>([picked.svgId]);
    const distractorEntries: VnLexiconEntry[] = [];

    const shuffledOthers = shuffleWithRng(
      VN_LEXICON.filter((e) => e.id !== picked.id && e.svgId !== picked.svgId),
      rng,
    );

    for (const candidate of shuffledOthers) {
      if (distractorEntries.length >= 3) {
        break;
      }
      if (!usedSvgIds.has(candidate.svgId)) {
        usedSvgIds.add(candidate.svgId);
        distractorEntries.push(candidate);
      }
    }

    const imageChoices: VnSightImageChoice[] = shuffleWithRng(
      [
        { id: picked.id, word: picked.word, svgId: picked.svgId },
        ...distractorEntries.map((d) => ({
          id: d.id,
          word: d.word,
          svgId: d.svgId,
        })),
      ],
      rng,
    );

    return {
      id: `vnr-${questionIndex}-${picked.id}-${Math.floor(rng() * 10000)}`,
      mode: 'vn-sight-reading',
      skillKey,
      prompt: 'Đọc chữ và chọn hình đúng nhé!',
      correctAnswer: picked.id,
      choices: imageChoices.map((c) => c.id),
      visual: {
        kind: 'vn-sight-reading',
        variant,
        entryId: picked.id,
        word: picked.word,
        svgId: picked.svgId,
        audioId: picked.audioId,
        syllableParts,
        imageChoices,
      },
    };
  }

  // picture-to-word
  const choices = shuffleWithRng(
    [picked.word, ...picked.distractorWords],
    rng,
  );

  return {
    id: `vnr-${questionIndex}-${picked.id}-${Math.floor(rng() * 10000)}`,
    mode: 'vn-sight-reading',
    skillKey,
    prompt: 'Hình này gọi là gì nhỉ?',
    correctAnswer: picked.word,
    choices,
    visual: {
      kind: 'vn-sight-reading',
      variant: 'picture-to-word',
      entryId: picked.id,
      word: picked.word,
      svgId: picked.svgId,
      audioId: picked.audioId,
      syllableParts,
    },
  };
}
