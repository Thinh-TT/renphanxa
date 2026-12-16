import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  SkillMetric,
  VnBlendingPreference,
  VnBlendingVariant,
  VnLevelSetting,
  VnQuestion,
  VnTone,
} from '../types';
import { VN_LEXICON, type VnLexiconEntry } from '../vietnamese/lexicon';
import { VN_TONE_ORDER } from '../vietnamese/phonology';
import { shuffleWithRng } from './shared';

export interface VnBlendingGeneratorOptions {
  questionIndex?: number;
  previousEntryId?: string;
  skillMetrics?: Record<string, SkillMetric>;
  preference?: VnBlendingPreference;
  rng?: () => number;
}

const LEVEL_RANK: Record<VnLevelSetting, number> = {
  'hk1-early': 1,
  'hk1-mid': 2,
  'hk1-late': 3,
};

function getBlendingSkillKey(
  entry: VnLexiconEntry,
  variant: VnBlendingVariant,
): string {
  if (variant === 'missing-tone') {
    if (entry.tone === 'hoi' || entry.tone === 'nga') {
      return 'vn_tone_hoi_nga';
    }
    if (entry.tone === 'sac' || entry.tone === 'huyen') {
      return 'vn_tone_sac_huyen';
    }
    return 'vn_tone_nang';
  }
  if (variant === 'assemble-syllable') {
    return 'vn_assemble_syllable';
  }
  const hasCoda = ['c', 'ch', 'm', 'n', 'ng', 'nh', 'p', 't'].some((c) =>
    entry.rime.endsWith(c),
  );
  return hasCoda ? 'vn_blend_closed' : 'vn_blend_open';
}

function chooseVariant(
  preference: VnBlendingPreference,
  entry: VnLexiconEntry,
  rng: () => number,
): VnBlendingVariant {
  if (preference !== 'mixed') {
    // Only use missing-tone if entry actually has a tone or allow ngang too
    return preference;
  }

  const candidates: VnBlendingVariant[] = ['missing-rime'];
  if (entry.onset !== '') {
    candidates.push('assemble-syllable');
  }
  if (entry.tone !== 'ngang' || rng() < 0.35) {
    candidates.push('missing-tone');
  }
  const idx = Math.min(candidates.length - 1, Math.floor(rng() * candidates.length));
  return candidates[idx] ?? 'missing-rime';
}

function buildAssemblePools(
  entry: VnLexiconEntry,
  allEntries: readonly VnLexiconEntry[],
  rng: () => number,
): {
  onsetPool: string[];
  rimePool: string[];
  tonePool: VnTone[];
} {
  const otherOnsets = shuffleWithRng(
    Array.from(
      new Set(
        allEntries
          .map((e) => e.onset)
          .filter((o) => o.length > 0 && o !== entry.onset),
      ),
    ),
    rng,
  );
  const onsetPool = entry.onset
    ? shuffleWithRng([entry.onset, ...otherOnsets.slice(0, 2)], rng)
    : [];

  const rimePool = shuffleWithRng(
    [entry.rime, ...entry.rimeDistractors.slice(0, 2)],
    rng,
  );

  const otherTones = shuffleWithRng(
    VN_TONE_ORDER.filter((t) => t !== entry.tone && t !== 'ngang'),
    rng,
  );
  const toneSet: VnTone[] =
    entry.tone === 'ngang'
      ? ['ngang', ...otherTones.slice(0, 2)]
      : [entry.tone, 'ngang', otherTones[0] ?? 'sac'];

  const tonePool = shuffleWithRng(toneSet, rng);

  return { onsetPool, rimePool, tonePool };
}

export function generateVnBlendingQuestion(
  settings: AppSettings,
  options: VnBlendingGeneratorOptions = {},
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

  const eligible = VN_LEXICON.filter((e) => {
    const rank = LEVEL_RANK[e.level];
    if (rank > maxRank) {
      return false;
    }
    if (preference === 'assemble-syllable' && e.onset === '') {
      return false;
    }
    return true;
  });

  const nonRepeating = eligible.filter((e) => e.id !== previousEntryId);
  const pool = nonRepeating.length > 0 ? nonRepeating : eligible;

  const pickedEntry = pickWeightedItem(
    pool,
    (entry) => {
      const baseVariant =
        preference === 'mixed' ? 'missing-rime' : preference;
      const key = getBlendingSkillKey(entry, baseVariant);
      const levelBoost = entry.level === targetLevel ? 1.5 : 1;
      return getSkillWeight(skillMetrics[key]) * levelBoost;
    },
    rng,
  );

  const variant = chooseVariant(preference, pickedEntry, rng);
  const skillKey = getBlendingSkillKey(pickedEntry, variant);

  if (variant === 'missing-tone') {
    return {
      id: `vnb-${questionIndex}-${pickedEntry.id}-${Math.floor(rng() * 10000)}`,
      mode: 'vn-blending',
      skillKey,
      prompt: `Chọn dấu thanh cho tiếng "${pickedEntry.targetSyllable}"`,
      correctAnswer: pickedEntry.tone,
      choices: [...VN_TONE_ORDER],
      visual: {
        kind: 'vn-blending',
        variant,
        entryId: pickedEntry.id,
        word: pickedEntry.word,
        targetSyllable: pickedEntry.targetSyllable,
        onset: pickedEntry.onset,
        rime: pickedEntry.rime,
        tone: pickedEntry.tone,
        svgId: pickedEntry.svgId,
        audioId: pickedEntry.audioId,
        targetAudioId: pickedEntry.targetAudioId,
      },
    };
  }

  if (variant === 'assemble-syllable') {
    const pools = buildAssemblePools(pickedEntry, VN_LEXICON, rng);
    return {
      id: `vnb-${questionIndex}-${pickedEntry.id}-${Math.floor(rng() * 10000)}`,
      mode: 'vn-blending',
      skillKey,
      prompt: `Ghép thành tiếng "${pickedEntry.targetSyllable}"`,
      correctAnswer: pickedEntry.targetSyllable,
      choices: [pickedEntry.targetSyllable],
      visual: {
        kind: 'vn-blending',
        variant,
        entryId: pickedEntry.id,
        word: pickedEntry.word,
        targetSyllable: pickedEntry.targetSyllable,
        onset: pickedEntry.onset,
        rime: pickedEntry.rime,
        tone: pickedEntry.tone,
        svgId: pickedEntry.svgId,
        audioId: pickedEntry.audioId,
        targetAudioId: pickedEntry.targetAudioId,
        onsetPool: pools.onsetPool,
        rimePool: pools.rimePool,
        tonePool: pools.tonePool,
      },
    };
  }

  // Default: missing-rime
  const choices = shuffleWithRng(
    [pickedEntry.rime, ...pickedEntry.rimeDistractors],
    rng,
  );

  return {
    id: `vnb-${questionIndex}-${pickedEntry.id}-${Math.floor(rng() * 10000)}`,
    mode: 'vn-blending',
    skillKey,
    prompt: `Chọn vần đúng cho tiếng "${pickedEntry.targetSyllable}"`,
    correctAnswer: pickedEntry.rime,
    choices,
    visual: {
      kind: 'vn-blending',
      variant: 'missing-rime',
      entryId: pickedEntry.id,
      word: pickedEntry.word,
      targetSyllable: pickedEntry.targetSyllable,
      onset: pickedEntry.onset,
      rime: pickedEntry.rime,
      tone: pickedEntry.tone,
      svgId: pickedEntry.svgId,
      audioId: pickedEntry.audioId,
      targetAudioId: pickedEntry.targetAudioId,
    },
  };
}
