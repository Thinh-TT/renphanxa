import type { VnSyllablePart, VnTone } from '../types';

export interface ToneMeta {
  id: VnTone;
  symbol: string;
  label: string;
  shortLabel: string;
  colorClass: string;
  audioId: string;
  speakText: string;
}

export const VN_TONE_ORDER: readonly VnTone[] = [
  'ngang',
  'sac',
  'huyen',
  'hoi',
  'nga',
  'nang',
];

export const VN_TONE_META: Record<VnTone, ToneMeta> = {
  ngang: {
    id: 'ngang',
    symbol: '—',
    label: 'Không dấu',
    shortLabel: 'Ngang',
    colorClass: 'text-slate-700',
    audioId: 'tone_ngang',
    speakText: 'thanh ngang, không dấu',
  },
  sac: {
    id: 'sac',
    symbol: '´',
    label: 'Dấu sắc',
    shortLabel: 'Sắc',
    colorClass: 'text-rose-600',
    audioId: 'tone_sac',
    speakText: 'dấu sắc',
  },
  huyen: {
    id: 'huyen',
    symbol: '`',
    label: 'Dấu huyền',
    shortLabel: 'Huyền',
    colorClass: 'text-sky-600',
    audioId: 'tone_huyen',
    speakText: 'dấu huyền',
  },
  hoi: {
    id: 'hoi',
    symbol: '?',
    label: 'Dấu hỏi',
    shortLabel: 'Hỏi',
    colorClass: 'text-amber-600',
    audioId: 'tone_hoi',
    speakText: 'dấu hỏi',
  },
  nga: {
    id: 'nga',
    symbol: '~',
    label: 'Dấu ngã',
    shortLabel: 'Ngã',
    colorClass: 'text-violet-600',
    audioId: 'tone_nga',
    speakText: 'dấu ngã',
  },
  nang: {
    id: 'nang',
    symbol: '•',
    label: 'Dấu nặng',
    shortLabel: 'Nặng',
    colorClass: 'text-emerald-600',
    audioId: 'tone_nang',
    speakText: 'dấu nặng',
  },
};

export interface OnsetReading {
  clipId: string;
  speakText: string;
}

/**
 * Standard Grade 1 GDPT 2018 phonetic onset readings (not legacy letter names).
 */
export const VN_ONSET_READINGS: Record<string, OnsetReading> = {
  '': { clipId: 'onset_empty', speakText: '' },
  b: { clipId: 'onset_b', speakText: 'bờ' },
  c: { clipId: 'onset_c', speakText: 'cờ' },
  ch: { clipId: 'onset_ch', speakText: 'chờ' },
  d: { clipId: 'onset_d', speakText: 'dờ' },
  đ: { clipId: 'onset_dd', speakText: 'đờ' },
  g: { clipId: 'onset_g', speakText: 'gờ' },
  gh: { clipId: 'onset_gh', speakText: 'gờ' },
  gi: { clipId: 'onset_gi', speakText: 'dờ' },
  h: { clipId: 'onset_h', speakText: 'hờ' },
  k: { clipId: 'onset_k', speakText: 'ca' },
  kh: { clipId: 'onset_kh', speakText: 'khờ' },
  l: { clipId: 'onset_l', speakText: 'lờ' },
  m: { clipId: 'onset_m', speakText: 'mờ' },
  n: { clipId: 'onset_n', speakText: 'nờ' },
  ng: { clipId: 'onset_ng', speakText: 'ngờ' },
  ngh: { clipId: 'onset_ngh', speakText: 'ngờ' },
  nh: { clipId: 'onset_nh', speakText: 'nhờ' },
  p: { clipId: 'onset_p', speakText: 'pờ' },
  ph: { clipId: 'onset_ph', speakText: 'phờ' },
  qu: { clipId: 'onset_qu', speakText: 'quờ' },
  r: { clipId: 'onset_r', speakText: 'rờ' },
  s: { clipId: 'onset_s', speakText: 'sờ' },
  t: { clipId: 'onset_t', speakText: 'tờ' },
  th: { clipId: 'onset_th', speakText: 'thờ' },
  tr: { clipId: 'onset_tr', speakText: 'trờ' },
  v: { clipId: 'onset_v', speakText: 'vờ' },
  x: { clipId: 'onset_x', speakText: 'xờ' },
};

const TONE_TABLE: Record<string, Record<VnTone, string>> = {
  a: { ngang: 'a', sac: 'á', huyen: 'à', hoi: 'ả', nga: 'ã', nang: 'ạ' },
  ă: { ngang: 'ă', sac: 'ắ', huyen: 'ằ', hoi: 'ẳ', nga: 'ẵ', nang: 'ặ' },
  â: { ngang: 'â', sac: 'ấ', huyen: 'ầ', hoi: 'ẩ', nga: 'ẫ', nang: 'ậ' },
  e: { ngang: 'e', sac: 'é', huyen: 'è', hoi: 'ẻ', nga: 'ẽ', nang: 'ẹ' },
  ê: { ngang: 'ê', sac: 'ế', huyen: 'ề', hoi: 'ể', nga: 'ễ', nang: 'ệ' },
  i: { ngang: 'i', sac: 'í', huyen: 'ì', hoi: 'ỉ', nga: 'ĩ', nang: 'ị' },
  o: { ngang: 'o', sac: 'ó', huyen: 'ò', hoi: 'ỏ', nga: 'õ', nang: 'ọ' },
  ô: { ngang: 'ô', sac: 'ố', huyen: 'ồ', hoi: 'ổ', nga: 'ỗ', nang: 'ộ' },
  ơ: { ngang: 'ơ', sac: 'ớ', huyen: 'ờ', hoi: 'ở', nga: 'ỡ', nang: 'ợ' },
  u: { ngang: 'u', sac: 'ú', huyen: 'ù', hoi: 'ủ', nga: 'ũ', nang: 'ụ' },
  ư: { ngang: 'ư', sac: 'ứ', huyen: 'ừ', hoi: 'ử', nga: 'ữ', nang: 'ự' },
  y: { ngang: 'y', sac: 'ý', huyen: 'ỳ', hoi: 'ỷ', nga: 'ỹ', nang: 'ỵ' },
};

const CHAR_TO_BASE_TONE = new Map<string, { base: string; tone: VnTone }>();
for (const [base, tones] of Object.entries(TONE_TABLE)) {
  for (const [tone, accented] of Object.entries(tones) as Array<[VnTone, string]>) {
    CHAR_TO_BASE_TONE.set(accented, { base, tone });
    CHAR_TO_BASE_TONE.set(accented.toUpperCase(), {
      base: base.toUpperCase(),
      tone,
    });
  }
}

const BASE_VOWELS = new Set(['a', 'ă', 'â', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư', 'y']);
const CODA_ENDINGS = ['ch', 'ng', 'nh', 'c', 'm', 'n', 'p', 't'];
const ONSETS_SORTED = Object.keys(VN_ONSET_READINGS)
  .filter((k) => k.length > 0)
  .sort((a, b) => b.length - a.length);

export function stripTone(text: string): string {
  let result = '';
  for (const ch of text) {
    const entry = CHAR_TO_BASE_TONE.get(ch);
    result += entry ? entry.base : ch;
  }
  return result;
}

export function detectTone(syllable: string): VnTone {
  for (const ch of syllable) {
    const entry = CHAR_TO_BASE_TONE.get(ch);
    if (entry && entry.tone !== 'ngang') {
      return entry.tone;
    }
  }
  return 'ngang';
}

function findRimeToneIndex(cleanRime: string): number {
  const lower = cleanRime.toLowerCase();
  const vowelIndices: number[] = [];

  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i];
    if (ch && BASE_VOWELS.has(ch)) {
      vowelIndices.push(i);
    }
  }

  if (vowelIndices.length === 0) {
    return -1;
  }
  if (vowelIndices.length === 1) {
    return vowelIndices[0] ?? -1;
  }

  // 1. Priority vowels ê, ơ (handles iê, yê, uê, ươ)
  for (const idx of vowelIndices) {
    const ch = lower[idx];
    if (ch === 'ê' || ch === 'ơ') {
      return idx;
    }
  }

  // 2. Modified vowels ô, â, ă (handles uô, uôn, ân, ăn)
  for (const idx of vowelIndices) {
    const ch = lower[idx];
    if (ch === 'ô' || ch === 'â' || ch === 'ă') {
      return idx;
    }
  }

  // 3. Open centered diphthongs ia, ua, ưa -> tone on first vowel
  if (lower === 'ia' || lower === 'ua' || lower === 'ưa') {
    return vowelIndices[0] ?? -1;
  }

  // 4. Modern GDPT 2018 placement for oa, oe, uy -> tone on second vowel
  if (
    lower.startsWith('oa') ||
    lower.startsWith('oe') ||
    lower.startsWith('uy')
  ) {
    return vowelIndices[1] ?? vowelIndices[0] ?? -1;
  }

  // 5. Closed syllable with consonant coda -> tone on last vowel
  const hasCoda = CODA_ENDINGS.some((coda) => lower.endsWith(coda));
  if (hasCoda) {
    return vowelIndices[vowelIndices.length - 1] ?? -1;
  }

  // 6. Diphthongs ending in semivowel glide (ai, ao, au, ay, eo, iu, oi, ui, ưi)
  return vowelIndices[0] ?? -1;
}

/**
 * Applies a Vietnamese tone mark to an isolated rime (vần) using standard GDPT 2018 rules.
 */
export function applyToneToRime(rime: string, tone: VnTone): string {
  const clean = stripTone(rime);
  if (tone === 'ngang') {
    return clean;
  }

  const targetIdx = findRimeToneIndex(clean);
  if (targetIdx < 0) {
    return clean;
  }

  const ch = clean[targetIdx];
  if (!ch) {
    return clean;
  }

  const lower = ch.toLowerCase();
  const mapped = TONE_TABLE[lower]?.[tone];
  if (!mapped) {
    return clean;
  }

  const finalCh = ch === ch.toUpperCase() ? mapped.toUpperCase() : mapped;
  return `${clean.slice(0, targetIdx)}${finalCh}${clean.slice(targetIdx + 1)}`;
}

/**
 * Composes a complete Vietnamese syllable from onset + base rime + tone.
 * Handles the special 'gi' + 'i' orthography (e.g. gi + i + huyen -> gì).
 */
export function composeSyllable(
  onset: string,
  rime: string,
  tone: VnTone,
): string {
  const tonedRime = applyToneToRime(rime, tone);
  if (onset.toLowerCase() === 'gi' && rime.toLowerCase().startsWith('i')) {
    return `${onset.slice(0, 1)}${tonedRime}`;
  }
  return `${onset}${tonedRime}`;
}

const RIME_ASCII_MAP: Record<string, string> = {
  ă: 'aw',
  â: 'aa',
  ê: 'ee',
  ô: 'oo',
  ơ: 'ow',
  ư: 'uw',
};

const CHECKED_CODAS = ['ch', 'c', 'p', 't'] as const;

export const CHECKED_TONES: readonly VnTone[] = ['sac', 'nang'];

/**
 * Maps a Vietnamese onset grapheme to its audio clip ID (e.g. 'đ' -> 'onset_dd').
 */
export function onsetToAudioId(onset: string): string {
  const key = onset.toLowerCase();
  const reading = VN_ONSET_READINGS[key];
  if (reading) {
    return reading.clipId;
  }
  const slug = key.replace(/đ/g, 'dd').replace(/[^a-z0-9]/g, '');
  return slug ? `onset_${slug}` : 'onset_empty';
}

/**
 * Converts a Vietnamese base rime into a strict ASCII audio clip ID (e.g. 'uyên' -> 'rime_uyeen').
 */
export function rimeToAudioId(rime: string): string {
  const clean = stripTone(rime).toLowerCase();
  let slug = '';
  for (const ch of clean) {
    slug += RIME_ASCII_MAP[ch] ?? ch;
  }
  return `rime_${slug.replace(/[^a-z0-9]/g, '')}`;
}

/**
 * Returns true when a rime ends in a checked obstruent coda (-c, -ch, -p, -t).
 */
export function isCheckedRime(rime: string): boolean {
  const clean = stripTone(rime).toLowerCase();
  return CHECKED_CODAS.some((coda) => clean.endsWith(coda));
}

/**
 * Returns the tones legally permitted on a given rime according to Vietnamese phonology.
 * Checked rimes (-c, -ch, -p, -t) only allow 'sac' and 'nang'.
 */
export function getAllowedTonesForRime(rime: string): readonly VnTone[] {
  return isCheckedRime(rime) ? CHECKED_TONES : VN_TONE_ORDER;
}

/**
 * Checks whether an onset + rime combination obeys Grade 1 GDPT 2018 orthographic rules
 * (c/k, g/gh, ng/ngh before e/ê/i, and qu before rounded vowels u/ư/o/ô/ơ).
 */
export function isValidOnsetRimePair(onset: string, rime: string): boolean {
  const cleanOnset = onset.trim().toLowerCase();
  const cleanRime = stripTone(rime).trim().toLowerCase();
  if (!cleanRime) {
    return false;
  }
  if (!cleanOnset) {
    return true;
  }

  const isFrontIE =
    cleanRime.startsWith('e') ||
    cleanRime.startsWith('ê') ||
    cleanRime.startsWith('i');
  const isFrontIEY = isFrontIE || cleanRime.startsWith('y');

  if (cleanOnset === 'k') {
    return isFrontIEY;
  }
  if (cleanOnset === 'gh' || cleanOnset === 'ngh') {
    return isFrontIE;
  }
  if (cleanOnset === 'c') {
    return !isFrontIEY;
  }
  if (cleanOnset === 'g' || cleanOnset === 'ng') {
    return !isFrontIE;
  }
  if (cleanOnset === 'qu') {
    const first = cleanRime[0] ?? '';
    return !['u', 'ư', 'o', 'ô', 'ơ'].includes(first);
  }

  return true;
}

/**
 * Converts (onset, rime, tone) into a collision-free strict ASCII phonics audio ID.
 * Example: ('c', 'a', 'sac') -> 'syl_c_a_sac', ('đ', 'e', 'hoi') -> 'syl_dd_e_hoi'.
 */
export function syllableToPhonicsAudioId(
  onset: string,
  rime: string,
  tone: VnTone,
): string {
  const cleanOnset = onset.trim().toLowerCase();
  const onsetSlug = cleanOnset
    ? cleanOnset.replace(/đ/g, 'dd').replace(/[^a-z0-9]/g, '')
    : '0';
  const rimeSlug = rimeToAudioId(rime).replace(/^rime_/, '');
  return `syl_${onsetSlug}_${rimeSlug}_${tone}`;
}

/**
 * Splits a multi-syllable Vietnamese word/phrase into onset + rimeWithTone for visual hints.
 */
export function splitWordForHighlight(word: string): VnSyllablePart[] {
  return word
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const lower = raw.toLowerCase();
      for (const onset of ONSETS_SORTED) {
        if (lower.startsWith(onset)) {
          // Special case: 'gi' followed by consonant or end -> onset 'g', rime 'i...'
          if (onset === 'gi') {
            const rest = raw.slice(2);
            if (rest.length === 0) {
              return { raw, onset: raw.slice(0, 1), rimeWithTone: raw.slice(1) };
            }
          }
          return {
            raw,
            onset: raw.slice(0, onset.length),
            rimeWithTone: raw.slice(onset.length),
          };
        }
      }
      return { raw, onset: '', rimeWithTone: raw };
    });
}
