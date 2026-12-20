import { describe, expect, it } from 'vitest';
import { VN_LEXICON } from '../vietnamese/lexicon';
import {
  applyToneToRime,
  composeSyllable,
  detectTone,
  rimeToAudioId,
  splitWordForHighlight,
  stripTone,
  VN_ONSET_READINGS,
  VN_TONE_META,
} from '../vietnamese/phonology';
import { VN_SENTENCE_BANK } from '../vietnamese/sentenceBank';
import { VN_SPELLING_BANK } from '../vietnamese/spellingBank';
import { VN_SVG_ID_SET } from '../vietnamese/svgIds';

describe('Vietnamese phonology & data integrity', () => {
  it('places tone marks accurately on single, modified, diphthong, and coda rimes', () => {
    expect(applyToneToRime('a', 'sac')).toBe('á');
    expect(applyToneToRime('eo', 'huyen')).toBe('èo');
    expect(applyToneToRime('ia', 'nga')).toBe('ĩa');
    expect(applyToneToRime('ưa', 'hoi')).toBe('ửa');
    expect(applyToneToRime('ưa', 'nga')).toBe('ữa');
    expect(applyToneToRime('oai', 'huyen')).toBe('oài');
    expect(applyToneToRime('uyên', 'huyen')).toBe('uyền');
    expect(applyToneToRime('ươc', 'sac')).toBe('ước');
    expect(applyToneToRime('uôi', 'sac')).toBe('uối');
    expect(applyToneToRime('ươi', 'hoi')).toBe('ưởi');
    expect(applyToneToRime('iêng', 'sac')).toBe('iếng');
  });

  it('composes syllables cleanly including qu- and gi- orthography', () => {
    expect(composeSyllable('qu', 'a', 'hoi')).toBe('quả');
    expect(composeSyllable('gi', 'i', 'huyen')).toBe('gì');
    expect(composeSyllable('gi', 'o', 'sac')).toBe('gió');
    expect(composeSyllable('ngh', 'ê', 'nang')).toBe('nghệ');
    expect(composeSyllable('th', 'uyên', 'huyen')).toBe('thuyền');
  });

  it('detectTone and stripTone round-trip cleanly', () => {
    expect(detectTone('mèo')).toBe('huyen');
    expect(detectTone('sữa')).toBe('nga');
    expect(detectTone('cam')).toBe('ngang');
    expect(stripTone('thuyền')).toBe('thuyên');
  });

  it('splits multi-syllable words into onset and rimeWithTone for hints', () => {
    const parts = splitWordForHighlight('con mèo');
    expect(parts).toEqual([
      { raw: 'con', onset: 'c', rimeWithTone: 'on' },
      { raw: 'mèo', onset: 'm', rimeWithTone: 'èo' },
    ]);
  });

  it('validates 100% of VN_LEXICON entries (composeSyllable, svgId, unique IDs, distinct distractors)', () => {
    const ids = new Set<string>();

    for (const entry of VN_LEXICON) {
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);

      expect(VN_SVG_ID_SET.has(entry.svgId)).toBe(true);
      expect(
        composeSyllable(entry.onset, entry.rime, entry.tone),
        `Entry ${entry.id} (${entry.targetSyllable})`,
      ).toBe(entry.targetSyllable);

      expect(entry.word.toLowerCase().includes(entry.targetSyllable)).toBe(
        true,
      );

      const wordChoices = [entry.word, ...entry.distractorWords];
      expect(new Set(wordChoices).size).toBe(4);

      const rimeChoices = [entry.rime, ...entry.rimeDistractors];
      expect(new Set(rimeChoices).size).toBe(4);
    }
  });

  it('validates 100% of VN_SPELLING_BANK and VN_SENTENCE_BANK entries', () => {
    const spellIds = new Set<string>();
    for (const item of VN_SPELLING_BANK) {
      expect(spellIds.has(item.id)).toBe(false);
      spellIds.add(item.id);
      expect(VN_SVG_ID_SET.has(item.svgId)).toBe(true);
      expect(item.correctOption).not.toBe(item.wrongOption);
      expect(item.ruleHint.length).toBeGreaterThan(5);
    }

    const sentIds = new Set<string>();
    for (const item of VN_SENTENCE_BANK) {
      expect(sentIds.has(item.id)).toBe(false);
      sentIds.add(item.id);
      expect(VN_SVG_ID_SET.has(item.svgId)).toBe(true);

      if (item.variant === 'order-words') {
        expect(item.tokens.length).toBeGreaterThanOrEqual(3);
        expect(item.acceptedOrders.length).toBeGreaterThanOrEqual(1);
      } else {
        const clozeChoices = [item.correctWord, ...item.distractors];
        expect(new Set(clozeChoices).size).toBe(4);
      }
    }
  });

  it('uses strict ASCII audio IDs across all Vietnamese banks and collision-free rimeToAudioId', () => {
    const asciiIdPattern = /^[a-z0-9_]+$/;

    for (const onset of Object.values(VN_ONSET_READINGS)) {
      expect(onset.clipId).toMatch(asciiIdPattern);
    }
    for (const tone of Object.values(VN_TONE_META)) {
      expect(tone.audioId).toMatch(asciiIdPattern);
    }

    const rimeMap = new Map<string, string>();
    for (const entry of VN_LEXICON) {
      expect(entry.audioId).toMatch(asciiIdPattern);
      expect(entry.targetAudioId).toMatch(asciiIdPattern);
      const rimeId = rimeToAudioId(entry.rime);
      expect(rimeId).toMatch(/^rime_[a-z]+$/);
      const prev = rimeMap.get(rimeId);
      if (prev !== undefined) {
        expect(prev).toBe(entry.rime);
      } else {
        rimeMap.set(rimeId, entry.rime);
      }
    }

    for (const item of VN_SPELLING_BANK) {
      expect(item.audioId).toMatch(asciiIdPattern);
    }
    for (const item of VN_SENTENCE_BANK) {
      expect(item.audioId).toMatch(asciiIdPattern);
    }
  });
});
