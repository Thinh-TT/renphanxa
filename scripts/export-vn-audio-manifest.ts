import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VN_LEXICON } from '../src/engine/vietnamese/lexicon.ts';
import {
  rimeToAudioId,
  VN_ONSET_READINGS,
  VN_TONE_META,
} from '../src/engine/vietnamese/phonology.ts';
import { VN_SENTENCE_BANK } from '../src/engine/vietnamese/sentenceBank.ts';
import { VN_SPELLING_BANK } from '../src/engine/vietnamese/spellingBank.ts';

interface AudioItem {
  id: string;
  text: string;
  category: string;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, 'vn-audio-items.json');

const itemsMap = new Map<string, AudioItem>();

const addItem = (id: string, text: string, category: string) => {
  const cleanText = text.trim();
  if (!id || !cleanText || itemsMap.has(id)) {
    return;
  }
  itemsMap.set(id, { id, text: cleanText, category });
};

// 1. Greeting sample for Parent Zone test button
addItem(
  'sample_greeting',
  'Chào bé! Mình cùng luyện tiếng Việt mỗi ngày nhé!',
  'greeting',
);

// 2. Phonetic onsets (Grade 1 standard readings)
for (const reading of Object.values(VN_ONSET_READINGS)) {
  if (reading.speakText) {
    addItem(reading.clipId, reading.speakText, 'onset');
  }
}

// 3. Tone labels
for (const meta of Object.values(VN_TONE_META)) {
  addItem(meta.audioId, meta.speakText, 'tone');
}

// 4. Lexicon words, target syllables, and isolated rimes
for (const entry of VN_LEXICON) {
  addItem(entry.audioId, entry.word, 'word');
  addItem(entry.targetAudioId, entry.targetSyllable, 'syllable');
  addItem(rimeToAudioId(entry.rime), entry.rime, 'rime');
}

// 5. Spelling phrases
for (const sp of VN_SPELLING_BANK) {
  addItem(sp.audioId, sp.fullWord, 'spelling');
}

// 6. Sentences
for (const sent of VN_SENTENCE_BANK) {
  addItem(sent.audioId, sent.fullSentence, 'sentence');
}

const items = Array.from(itemsMap.values());
fs.writeFileSync(outPath, JSON.stringify(items, null, 2), 'utf8');
console.log(`Exported ${items.length} unique audio items to ${outPath}`);
