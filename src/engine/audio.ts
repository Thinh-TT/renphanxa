import { VN_AVAILABLE_AUDIO_IDS } from './vietnamese/audioManifest';
import { getVnAudioUrl } from './vietnamese/audioPaths';

let sharedAudioCtx: AudioContext | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let activePlaybackToken = 0;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerBound = false;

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

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }

  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => undefined);
  }

  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  startTime: number,
  startFreq: number,
  endFreq: number,
  durationSec: number,
  peakGain: number,
  type: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, endFreq),
      startTime + durationSec,
    );
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.02);
}

/**
 * Synthesizes child-friendly feedback tones using Web Audio API (no external audio assets).
 */
export function playFeedbackTone(kind: 'correct' | 'wrong'): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  if (kind === 'correct') {
    // Cheerful two-note chime: C5 -> E5
    playTone(ctx, now, 523.25, 523.25, 0.11, 0.16, 'sine');
    playTone(ctx, now + 0.09, 659.25, 659.25, 0.18, 0.18, 'triangle');
  } else {
    // Gentle soft boop so children are never startled
    playTone(ctx, now, 220, 170, 0.18, 0.1, 'sine');
  }
}

/**
 * Plays a short celebratory arpeggio at the end of a practice session.
 */
export function playCelebrationSound(): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;
  notes.forEach((freq, idx) => {
    playTone(ctx, now + idx * 0.09, freq, freq, 0.22, 0.15, 'triangle');
  });
}

function selectVietnameseVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  const viVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('vi'),
  );
  if (viVoices.length === 0) {
    return undefined;
  }

  // Prefer natural Southern/female Vietnamese voices when available on iOS/Android/macOS
  const preferred = viVoices.find((v) => {
    const name = v.name.toLowerCase();
    return (
      name.includes('linh') ||
      name.includes('south') ||
      name.includes('nam') ||
      name.includes('hoai')
    );
  });

  return preferred ?? viVoices[0];
}

function getCachedVoices(synth: SpeechSynthesis): SpeechSynthesisVoice[] {
  if (!voicesListenerBound && typeof synth.addEventListener === 'function') {
    voicesListenerBound = true;
    synth.addEventListener('voiceschanged', () => {
      cachedVoices = synth.getVoices();
    });
  }
  const latest = synth.getVoices();
  if (latest.length > 0) {
    cachedVoices = latest;
  }
  return cachedVoices;
}

/**
 * Speaks Vietnamese text via Web Speech API when available in the browser.
 */
export function speakVietnamese(
  text: string,
  options?: { rate?: number },
): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const voices = getCachedVoices(synth);
      const viVoice = selectVietnameseVoice(voices);
      if (viVoice) {
        utterance.voice = viVoice;
      }
      utterance.lang = 'vi-VN';
      utterance.rate = options?.rate ?? 0.92;
      utterance.pitch = 1.05;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      synth.speak(utterance);
    } catch {
      resolve();
    }
  });
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

function stopCurrentAudioElement(): void {
  if (!sharedAudioEl) {
    return;
  }
  try {
    sharedAudioEl.pause();
    sharedAudioEl.currentTime = 0;
  } catch {
    // Ignore
  }
}

/**
 * Stops all active MP3 playback, queued phonetic sequences, and Web Speech synthesis.
 */
export function stopAllAudio(): void {
  activePlaybackToken += 1;
  stopCurrentAudioElement();
  stopSpeech();
}

function playStaticClip(
  clipId: string,
  token: number,
  rate: number,
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    try {
      if (!sharedAudioEl) {
        sharedAudioEl = new Audio();
      }
      const el = sharedAudioEl;
      el.pause();
      el.src = getVnAudioUrl(clipId);
      el.playbackRate = rate;

      const cleanup = () => {
        el.onended = null;
        el.onerror = null;
      };

      el.onended = () => {
        cleanup();
        resolve(token === activePlaybackToken);
      };
      el.onerror = () => {
        cleanup();
        resolve(false);
      };

      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          cleanup();
          resolve(false);
        });
      }
    } catch {
      resolve(false);
    }
  });
}

/**
 * Hybrid Vietnamese audio:
 * 1) Plays pre-generated Southern female MP3 clip when present in VN_AVAILABLE_AUDIO_IDS.
 * 2) Falls back seamlessly to Web Speech API (vi-VN) if missing or blocked.
 */
export async function playVietnameseAudio(
  clipId: string,
  fallbackText: string,
  options?: { rate?: number },
): Promise<void> {
  activePlaybackToken += 1;
  const token = activePlaybackToken;
  stopCurrentAudioElement();
  stopSpeech();

  const rate = options?.rate ?? 1;

  if (VN_AVAILABLE_AUDIO_IDS.has(clipId)) {
    const played = await playStaticClip(clipId, token, rate);
    if (played || token !== activePlaybackToken) {
      return;
    }
  }

  if (token !== activePlaybackToken) {
    return;
  }

  await speakVietnamese(fallbackText, { rate: Math.min(1.1, Math.max(0.75, rate * 0.92)) });
}

/**
 * Plays a sequence of phonetic clips (e.g., onset -> rime -> syllable) for 2nd-wrong hints.
 */
export async function playPhoneticSequence(
  steps: ReadonlyArray<{ clipId: string; fallbackText: string }>,
): Promise<void> {
  activePlaybackToken += 1;
  const token = activePlaybackToken;
  stopCurrentAudioElement();
  stopSpeech();

  for (let i = 0; i < steps.length; i += 1) {
    if (token !== activePlaybackToken) {
      return;
    }
    const step = steps[i];
    if (!step) {
      continue;
    }

    if (VN_AVAILABLE_AUDIO_IDS.has(step.clipId)) {
      const played = await playStaticClip(step.clipId, token, 0.95);
      if (!played && token === activePlaybackToken) {
        await speakVietnamese(step.fallbackText, { rate: 0.88 });
      }
    } else {
      await speakVietnamese(step.fallbackText, { rate: 0.88 });
    }

    if (token !== activePlaybackToken) {
      return;
    }

    if (i < steps.length - 1) {
      await new Promise((r) => setTimeout(r, 160));
    }
  }
}
