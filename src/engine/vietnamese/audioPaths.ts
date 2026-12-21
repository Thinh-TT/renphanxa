import { VN_AUDIO_BASE_PATH } from './audioManifest';

const PHONICS_TONES = new Set([
  'ngang',
  'sac',
  'huyen',
  'hoi',
  'nga',
  'nang',
]);

/**
 * Returns the relative MP3 path inside `public/audio/vi-south/` for any clip ID.
 * Keeps `src/engine/vietnamese/audioPaths.ts` strictly aligned with
 * `clip_relative_path()` in `scripts/generate-vi-audio.py`.
 */
export function getVnAudioRelativePath(clipId: string): string {
  if (clipId.startsWith('onset_')) {
    return `onsets/${clipId}.mp3`;
  }
  if (clipId.startsWith('rime_')) {
    return `rimes/${clipId}.mp3`;
  }
  if (clipId.startsWith('tone_')) {
    return `tones/${clipId}.mp3`;
  }
  if (clipId.startsWith('word_')) {
    return `words/${clipId}.mp3`;
  }
  if (clipId.startsWith('sent_')) {
    return `sentences/${clipId}.mp3`;
  }
  if (clipId.startsWith('spell_')) {
    return `spelling/${clipId}.mp3`;
  }
  if (clipId.startsWith('syl_')) {
    const parts = clipId.split('_');
    const rime = parts[2];
    const tone = parts[3];
    if (parts.length === 4 && rime && tone && PHONICS_TONES.has(tone)) {
      return `syllables/${rime}/${clipId}.mp3`;
    }
    return `syllables/legacy/${clipId}.mp3`;
  }
  return `misc/${clipId}.mp3`;
}

/**
 * Returns the public URL for a static Southern Vietnamese MP3 clip.
 */
export function getVnAudioUrl(clipId: string): string {
  return `${VN_AUDIO_BASE_PATH}/${getVnAudioRelativePath(clipId)}`;
}
