import type { VnLevelSetting, VnTone } from '../../types';
import { VN_LEXICON } from '../lexicon';
import {
  getAllowedTonesForRime,
  isCheckedRime,
  isValidOnsetRimePair,
  onsetToAudioId,
  rimeToAudioId,
  stripTone,
} from '../phonology';

export type RimeGroupId =
  | 'open'
  | 'diphthong'
  | 'closed-sonorant'
  | 'closed-checked';

export interface PhonicsOnset {
  id: string;
  grapheme: string;
  audioId: string;
  isDigraph: boolean;
  onlyBeforeIE?: boolean;
  forbidBeforeIE?: boolean;
}

export interface PhonicsRime {
  id: string;
  rime: string;
  group: RimeGroupId;
  level: VnLevelSetting;
  audioId: string;
  allowedTones: readonly VnTone[];
  defaultTone: VnTone;
}

export const RIME_GROUP_ORDER: readonly RimeGroupId[] = [
  'open',
  'diphthong',
  'closed-sonorant',
  'closed-checked',
];

export const RIME_GROUP_META: Record<
  RimeGroupId,
  { id: RimeGroupId; label: string; shortLabel: string; activeClass: string; badgeClass: string }
> = {
  open: {
    id: 'open',
    label: 'Vần mở',
    shortLabel: 'Vần mở',
    activeClass: 'clay-btn-sky text-white',
    badgeClass: 'bg-sky-100 text-sky-800',
  },
  diphthong: {
    id: 'diphthong',
    label: 'Vần đôi',
    shortLabel: 'Vần đôi',
    activeClass: 'clay-btn-amber text-amber-950',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  'closed-sonorant': {
    id: 'closed-sonorant',
    label: 'Vần cuối vang',
    shortLabel: 'Cuối vang',
    activeClass: 'clay-btn-emerald text-white',
    badgeClass: 'bg-emerald-100 text-emerald-800',
  },
  'closed-checked': {
    id: 'closed-checked',
    label: 'Vần cuối tắc',
    shortLabel: 'Cuối tắc',
    activeClass: 'clay-btn-violet text-white',
    badgeClass: 'bg-violet-100 text-violet-800',
  },
};

const PEDAGOGICAL_ONSET_ORDER: readonly string[] = [
  'b',
  'c',
  'm',
  'n',
  'l',
  't',
  'h',
  'd',
  'đ',
  'g',
  'v',
  's',
  'x',
  'r',
  'k',
  'p',
  'ch',
  'th',
  'nh',
  'ph',
  'kh',
  'tr',
  'gh',
  'gi',
  'ng',
  'ngh',
  'qu',
];

/**
 * Complete catalog of all 27 non-empty Vietnamese Grade 1 initial consonants (phụ âm đầu).
 */
export const PHONICS_ONSETS: readonly PhonicsOnset[] = PEDAGOGICAL_ONSET_ORDER.map(
  (grapheme) => {
    const audioId = onsetToAudioId(grapheme);
    const id = audioId.replace(/^onset_/, '');
    const isDigraph = grapheme.length >= 2;
    const onlyBeforeIE =
      grapheme === 'k' || grapheme === 'gh' || grapheme === 'ngh';
    const forbidBeforeIE =
      grapheme === 'c' || grapheme === 'g' || grapheme === 'ng';

    return {
      id,
      grapheme,
      audioId,
      isDigraph,
      ...(onlyBeforeIE ? { onlyBeforeIE: true } : {}),
      ...(forbidBeforeIE ? { forbidBeforeIE: true } : {}),
    };
  },
);

const SONORANT_CODAS = ['ng', 'nh', 'm', 'n'] as const;
const LEVEL_RANK: Record<VnLevelSetting, number> = {
  'hk1-early': 0,
  'hk1-mid': 1,
  'hk1-late': 2,
};

function classifyRimeGroup(rime: string): RimeGroupId {
  const clean = stripTone(rime).toLowerCase();
  if (isCheckedRime(clean)) {
    return 'closed-checked';
  }
  if (SONORANT_CODAS.some((coda) => clean.endsWith(coda))) {
    return 'closed-sonorant';
  }
  if (clean.length === 1) {
    return 'open';
  }
  return 'diphthong';
}

function buildPhonicsRimes(): PhonicsRime[] {
  const rimeLevelMap = new Map<string, VnLevelSetting>();

  for (const entry of VN_LEXICON) {
    const existing = rimeLevelMap.get(entry.rime);
    if (!existing || LEVEL_RANK[entry.level] < LEVEL_RANK[existing]) {
      rimeLevelMap.set(entry.rime, entry.level);
    }
  }

  const groupOrderMap: Record<RimeGroupId, number> = {
    open: 0,
    diphthong: 1,
    'closed-sonorant': 2,
    'closed-checked': 3,
  };

  const rimes: PhonicsRime[] = [];
  for (const [rime, level] of rimeLevelMap.entries()) {
    const audioId = rimeToAudioId(rime);
    const checked = isCheckedRime(rime);
    rimes.push({
      id: audioId,
      rime,
      group: classifyRimeGroup(rime),
      level,
      audioId,
      allowedTones: getAllowedTonesForRime(rime),
      defaultTone: checked ? 'sac' : 'ngang',
    });
  }

  return rimes.sort((a, b) => {
    const gDiff = groupOrderMap[a.group] - groupOrderMap[b.group];
    if (gDiff !== 0) {
      return gDiff;
    }
    const lDiff = LEVEL_RANK[a.level] - LEVEL_RANK[b.level];
    if (lDiff !== 0) {
      return lDiff;
    }
    return a.rime.localeCompare(b.rime, 'vi');
  });
}

/**
 * Complete catalog of all unique rimes extracted from VN_LEXICON (51 rimes),
 * grouped into open, diphthong, closed-sonorant, and closed-checked.
 */
export const PHONICS_RIMES: readonly PhonicsRime[] = buildPhonicsRimes();

export function getPhonicsRimeByValue(rime: string): PhonicsRime | undefined {
  return PHONICS_RIMES.find((r) => r.rime === rime);
}

/**
 * Returns all initial consonants legally combinable with the given rime.
 */
export function getValidOnsetsForRime(rime: string): PhonicsOnset[] {
  return PHONICS_ONSETS.filter((onset) =>
    isValidOnsetRimePair(onset.grapheme, rime),
  );
}

/**
 * Returns all rimes legally combinable with the given onset.
 */
export function getValidRimesForOnset(onset: string): PhonicsRime[] {
  return PHONICS_RIMES.filter((rime) =>
    isValidOnsetRimePair(onset, rime.rime),
  );
}

/**
 * Curated foundational rimes used to pre-generate extra Blending Wheel MP3s.
 */
export const WHEEL_CORE_RIMES: readonly string[] = [
  'a',
  'o',
  'ô',
  'ơ',
  'e',
  'ê',
  'u',
  'ư',
  'an',
  'ao',
  'ai',
  'en',
];
