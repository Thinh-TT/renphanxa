import type { VnTone } from './types';
import { VN_AVAILABLE_AUDIO_IDS } from './vietnamese/audioManifest';
import { getVnAudioUrl } from './vietnamese/audioPaths';
import {
  onsetToAudioId,
  rimeToAudioId,
  syllableToPhonicsAudioId,
  VN_TONE_META,
} from './vietnamese/phonology';

const MAX_CACHE_ENTRIES = 160;

let sharedCtx: AudioContext | null = null;
let unlockBound = false;
let playbackToken = 0;
let activeSource: AudioBufferSourceNode | null = null;
let activeDelayTimer: number | null = null;

const bufferCache = new Map<string, AudioBuffer>();
const inflightFetches = new Map<string, Promise<AudioBuffer | null>>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    return null;
  }

  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
  }

  return sharedCtx;
}

/**
 * Unlocks AudioContext on iOS Safari via resume() + silent 1-sample buffer playback.
 * Safe to call repeatedly and on SSR/Node.
 */
export function unlockPhonicsAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }

  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore errors when unlocking before user gesture
  }
}

function ensureUnlockListener(): void {
  if (unlockBound || typeof window === 'undefined') {
    return;
  }
  unlockBound = true;

  const handler = () => {
    unlockPhonicsAudio();
    window.removeEventListener('pointerdown', handler);
    window.removeEventListener('touchstart', handler);
  };

  window.addEventListener('pointerdown', handler, { passive: true, once: true });
  window.addEventListener('touchstart', handler, { passive: true, once: true });
}

if (typeof window !== 'undefined') {
  ensureUnlockListener();
}

function cacheBuffer(clipId: string, buffer: AudioBuffer): void {
  if (bufferCache.has(clipId)) {
    bufferCache.delete(clipId);
  }
  bufferCache.set(clipId, buffer);

  if (bufferCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = bufferCache.keys().next().value;
    if (oldestKey !== undefined) {
      bufferCache.delete(oldestKey);
    }
  }
}

async function fetchAndDecodeClip(clipId: string): Promise<AudioBuffer | null> {
  if (!clipId || !VN_AVAILABLE_AUDIO_IDS.has(clipId)) {
    return null;
  }

  const cached = bufferCache.get(clipId);
  if (cached) {
    return cached;
  }

  const inflight = inflightFetches.get(clipId);
  if (inflight) {
    return inflight;
  }

  const ctx = getAudioContext();
  if (!ctx || typeof fetch === 'undefined') {
    return null;
  }

  const promise = (async (): Promise<AudioBuffer | null> => {
    try {
      const response = await fetch(getVnAudioUrl(clipId));
      if (!response.ok) {
        return null;
      }
      const arrayBuffer = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      cacheBuffer(clipId, decoded);
      return decoded;
    } catch {
      return null;
    } finally {
      inflightFetches.delete(clipId);
    }
  })();

  inflightFetches.set(clipId, promise);
  return promise;
}

/**
 * Preloads a list of clip IDs into the Web Audio API AudioBuffer cache.
 */
export async function preloadPhonicsClips(
  clipIds: readonly string[],
): Promise<void> {
  const unique = Array.from(
    new Set(clipIds.filter((id) => Boolean(id) && VN_AVAILABLE_AUDIO_IDS.has(id))),
  );
  if (unique.length === 0) {
    return;
  }
  await Promise.allSettled(unique.map((id) => fetchAndDecodeClip(id)));
}

function clearActivePlayback(): void {
  if (activeDelayTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeDelayTimer);
    activeDelayTimer = null;
  }
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
      activeSource.disconnect();
    } catch {
      // Already stopped
    }
    activeSource = null;
  }
}

/**
 * Stops any currently playing phonics buffer or pending phonetic sequence.
 */
export function stopPhonicsAudio(): void {
  playbackToken += 1;
  clearActivePlayback();
}

function playDecodedBuffer(
  buffer: AudioBuffer,
  token: number,
  rate: number,
): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx || token !== playbackToken) {
    return Promise.resolve(false);
  }

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }

  return new Promise((resolve) => {
    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      source.connect(ctx.destination);
      activeSource = source;

      source.onended = () => {
        if (activeSource === source) {
          activeSource = null;
        }
        try {
          source.disconnect();
        } catch {
          // Ignore
        }
        resolve(token === playbackToken);
      };

      source.start(0);
    } catch {
      resolve(false);
    }
  });
}

function waitGap(ms: number, token: number): Promise<boolean> {
  if (ms <= 0 || typeof window === 'undefined') {
    return Promise.resolve(token === playbackToken);
  }

  return new Promise((resolve) => {
    activeDelayTimer = window.setTimeout(() => {
      activeDelayTimer = null;
      resolve(token === playbackToken);
    }, ms);
  });
}

/**
 * Plays a single static MP3 clip via Web Audio API.
 * Never falls back to window.speechSynthesis.
 */
export async function playPhonicsClip(
  clipId: string,
  options?: { rate?: number },
): Promise<boolean> {
  if (!clipId || !VN_AVAILABLE_AUDIO_IDS.has(clipId)) {
    return false;
  }

  unlockPhonicsAudio();
  playbackToken += 1;
  const token = playbackToken;
  clearActivePlayback();

  const buffer = await fetchAndDecodeClip(clipId);
  if (!buffer || token !== playbackToken) {
    return false;
  }

  return playDecodedBuffer(buffer, token, options?.rate ?? 1);
}

/**
 * Plays a sequence of static MP3 clips smoothly back-to-back.
 * Any new play call cancels the previous sequence immediately.
 */
export async function playPhonicsSequence(
  clipIds: readonly string[],
  options?: { gapMs?: number; rate?: number },
): Promise<void> {
  const available = clipIds.filter(
    (id) => Boolean(id) && VN_AVAILABLE_AUDIO_IDS.has(id),
  );
  if (available.length === 0) {
    return;
  }

  unlockPhonicsAudio();
  playbackToken += 1;
  const token = playbackToken;
  clearActivePlayback();

  // Warm up remaining clips in parallel while playing the first
  const bufferPromises = available.map((id) => fetchAndDecodeClip(id));
  const gapMs = options?.gapMs ?? 130;
  const rate = options?.rate ?? 1;

  for (let i = 0; i < bufferPromises.length; i += 1) {
    if (token !== playbackToken) {
      return;
    }
    const buffer = await bufferPromises[i];
    if (token !== playbackToken) {
      return;
    }
    if (buffer) {
      const ok = await playDecodedBuffer(buffer, token, rate);
      if (!ok || token !== playbackToken) {
        return;
      }
      if (i < bufferPromises.length - 1) {
        const cont = await waitGap(gapMs, token);
        if (!cont) {
          return;
        }
      }
    }
  }
}

/**
 * Returns the first available exact syllable clip ID from candidates, or null.
 */
export function resolveExactSyllableClipId(
  onset: string,
  rime: string,
  tone: VnTone,
  preferredClipIds?: readonly string[],
): string | null {
  const candidates: string[] = [];
  if (preferredClipIds) {
    for (const id of preferredClipIds) {
      if (id) {
        candidates.push(id);
      }
    }
  }
  candidates.push(syllableToPhonicsAudioId(onset, rime, tone));

  for (const id of candidates) {
    if (VN_AVAILABLE_AUDIO_IDS.has(id)) {
      return id;
    }
  }
  return null;
}

/**
 * Builds the phonetic blend sequence IDs: [onset?, rime, tone?].
 */
export function getBlendSequenceIds(
  onset: string,
  rime: string,
  tone: VnTone,
  includeTone = true,
): string[] {
  const ids: string[] = [];
  if (onset.trim()) {
    ids.push(onsetToAudioId(onset));
  }
  ids.push(rimeToAudioId(rime));
  if (includeTone && tone !== 'ngang') {
    ids.push(VN_TONE_META[tone].audioId);
  }
  return ids;
}

/**
 * Plays the exact syllable MP3 if available; otherwise blends onset -> rime -> (tone)
 * purely from preloaded MP3 AudioBuffers (zero speechSynthesis).
 */
export async function playSyllableOrBlend(
  onset: string,
  rime: string,
  tone: VnTone,
  preferredClipIds?: readonly string[],
): Promise<void> {
  const exact = resolveExactSyllableClipId(onset, rime, tone, preferredClipIds);
  if (exact) {
    await playPhonicsClip(exact, { rate: 1 });
    return;
  }

  const blendIds = getBlendSequenceIds(onset, rime, tone, true);
  await playPhonicsSequence(blendIds, { gapMs: 110, rate: 0.98 });
}

/**
 * Plays spelling mode: onset -> rime -> (tone if non-ngang) -> exact fluent syllable.
 */
export async function playSpellingThenFluent(
  onset: string,
  rime: string,
  tone: VnTone,
  preferredClipIds?: readonly string[],
): Promise<void> {
  const ids = getBlendSequenceIds(onset, rime, tone, true);
  const exact = resolveExactSyllableClipId(onset, rime, tone, preferredClipIds);
  if (exact) {
    ids.push(exact);
  }
  await playPhonicsSequence(ids, { gapMs: 145, rate: 0.96 });
}
