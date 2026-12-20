import { describe, expect, it } from 'vitest';
import { VN_LEXICON } from '../vietnamese/lexicon';
import { getVnAudioUrl } from '../vietnamese/audioPaths';
import {
  getValidOnsetsForRime,
  PHONICS_CONTEXT_BANK,
  PHONICS_ONSETS,
  PHONICS_RIMES,
} from '../vietnamese/phonics';
import {
  composeSyllable,
  getAllowedTonesForRime,
  isCheckedRime,
  isValidOnsetRimePair,
  onsetToAudioId,
  rimeToAudioId,
  syllableToPhonicsAudioId,
  VN_ONSET_READINGS,
} from '../vietnamese/phonology';
import { VN_SVG_ID_SET } from '../vietnamese/svgIds';

describe('phonicsCatalog & contextBank', () => {
  it('includes all 27 non-empty onsets from VN_ONSET_READINGS', () => {
    const expectedOnsets = Object.keys(VN_ONSET_READINGS).filter((k) => k.length > 0);
    expect(PHONICS_ONSETS.length).toBe(expectedOnsets.length);
    const catalogSet = new Set(PHONICS_ONSETS.map((o) => o.grapheme));
    for (const onset of expectedOnsets) {
      expect(catalogSet.has(onset)).toBe(true);
      expect(onsetToAudioId(onset)).toMatch(/^onset_[a-z]+$/);
    }
  });

  it('includes every unique rime from VN_LEXICON with valid audio IDs', () => {
    const lexiconRimes = new Set(VN_LEXICON.map((entry) => entry.rime));
    const catalogRimes = new Set(PHONICS_RIMES.map((r) => r.rime));
    expect(catalogRimes.size).toBe(lexiconRimes.size);
    for (const rime of lexiconRimes) {
      expect(catalogRimes.has(rime)).toBe(true);
      expect(rimeToAudioId(rime)).toMatch(/^rime_[a-z0-9]+$/);
    }
  });

  it('enforces c/k, g/gh, ng/ngh, and qu orthographic rules', () => {
    expect(isValidOnsetRimePair('k', 'e')).toBe(true);
    expect(isValidOnsetRimePair('k', 'ê')).toBe(true);
    expect(isValidOnsetRimePair('k', 'i')).toBe(true);
    expect(isValidOnsetRimePair('k', 'a')).toBe(false);
    expect(isValidOnsetRimePair('c', 'e')).toBe(false);
    expect(isValidOnsetRimePair('c', 'a')).toBe(true);

    expect(isValidOnsetRimePair('gh', 'e')).toBe(true);
    expect(isValidOnsetRimePair('gh', 'a')).toBe(false);
    expect(isValidOnsetRimePair('g', 'e')).toBe(false);
    expect(isValidOnsetRimePair('g', 'a')).toBe(true);

    expect(isValidOnsetRimePair('ngh', 'ê')).toBe(true);
    expect(isValidOnsetRimePair('ngh', 'o')).toBe(false);
    expect(isValidOnsetRimePair('ng', 'ê')).toBe(false);
    expect(isValidOnsetRimePair('ng', 'o')).toBe(true);

    expect(isValidOnsetRimePair('qu', 'a')).toBe(true);
    expect(isValidOnsetRimePair('qu', 'u')).toBe(false);
    expect(isValidOnsetRimePair('qu', 'o')).toBe(false);

    const onsetsForE = getValidOnsetsForRime('e').map((o) => o.grapheme);
    expect(onsetsForE).toContain('k');
    expect(onsetsForE).toContain('gh');
    expect(onsetsForE).toContain('ngh');
    expect(onsetsForE).not.toContain('c');
    expect(onsetsForE).not.toContain('g');
    expect(onsetsForE).not.toContain('ng');
  });

  it('restricts checked rimes to sac and nang tones only', () => {
    expect(isCheckedRime('it')).toBe(true);
    expect(isCheckedRime('ach')).toBe(true);
    expect(isCheckedRime('oc')).toBe(true);
    expect(isCheckedRime('ep')).toBe(true);
    expect(isCheckedRime('an')).toBe(false);
    expect(isCheckedRime('a')).toBe(false);

    expect(getAllowedTonesForRime('it')).toEqual(['sac', 'nang']);
    expect(getAllowedTonesForRime('an').length).toBe(6);
  });

  it('generates collision-free ASCII syllable audio IDs', () => {
    expect(syllableToPhonicsAudioId('c', 'a', 'sac')).toBe('syl_c_a_sac');
    expect(syllableToPhonicsAudioId('c', 'a', 'huyen')).toBe('syl_c_a_huyen');
    expect(syllableToPhonicsAudioId('đ', 'ê', 'hoi')).toBe('syl_dd_ee_hoi');
    expect(syllableToPhonicsAudioId('', 'ong', 'ngang')).toBe('syl_0_ong_ngang');
  });

  it('maps clip IDs deterministically to organized audio subdirectories', () => {
    expect(getVnAudioUrl('onset_b')).toBe('/audio/vi-south/onsets/onset_b.mp3');
    expect(getVnAudioUrl('rime_a')).toBe('/audio/vi-south/rimes/rime_a.mp3');
    expect(getVnAudioUrl('tone_sac')).toBe('/audio/vi-south/tones/tone_sac.mp3');
    expect(getVnAudioUrl('word_ca')).toBe('/audio/vi-south/words/word_ca.mp3');
    expect(getVnAudioUrl('sent_be_di_hoc')).toBe(
      '/audio/vi-south/sentences/sent_be_di_hoc.mp3',
    );
    expect(getVnAudioUrl('spell_ban_go')).toBe(
      '/audio/vi-south/spelling/spell_ban_go.mp3',
    );
    expect(getVnAudioUrl('sample_greeting')).toBe(
      '/audio/vi-south/misc/sample_greeting.mp3',
    );
    expect(getVnAudioUrl('syl_c_a_sac')).toBe(
      '/audio/vi-south/syllables/a/syl_c_a_sac.mp3',
    );
    expect(getVnAudioUrl('syl_ca')).toBe(
      '/audio/vi-south/syllables/legacy/syl_ca.mp3',
    );
  });

  it('validates every PHONICS_CONTEXT_BANK entry for phonology and SVG coverage', () => {
    expect(PHONICS_CONTEXT_BANK.length).toBeGreaterThanOrEqual(24);
    for (const entry of PHONICS_CONTEXT_BANK) {
      expect(VN_SVG_ID_SET.has(entry.svgId)).toBe(true);
      const all = [entry.target, ...entry.distractors];
      expect(all.length).toBe(4);
      const syllables = new Set(all.map((c) => c.syllable));
      expect(syllables.size).toBe(4);

      for (const item of all) {
        expect(composeSyllable(item.onset, item.rime, item.tone)).toBe(
          item.syllable,
        );
        expect(isValidOnsetRimePair(item.onset, item.rime)).toBe(true);
        expect(getAllowedTonesForRime(item.rime)).toContain(item.tone);
        expect(item.audioId).toBe(
          syllableToPhonicsAudioId(item.onset, item.rime, item.tone),
        );
      }
    }
  });
});
