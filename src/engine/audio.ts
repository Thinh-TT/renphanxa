let sharedAudioCtx: AudioContext | null = null;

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

/**
 * Speaks Vietnamese text via Web Speech API when available in the browser.
 */
export function speakVietnamese(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const viVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith('vi'),
    );
    if (viVoice) {
      utterance.voice = viVoice;
    }
    utterance.lang = 'vi-VN';
    utterance.rate = 0.95;
    utterance.pitch = 1.05;
    synth.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted devices
  }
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
