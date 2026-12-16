import type { SkillMetric } from './types';

export const DEFAULT_ADAPTIVE_WEIGHT = 1;
export const WEAK_ACCURACY_THRESHOLD = 0.8;
export const VERY_WEAK_ACCURACY_THRESHOLD = 0.6;
export const SLOW_RESPONSE_MS = 4000;
const EMA_ALPHA = 0.3;
const MIN_RESPONSE_MS = 100;
const MAX_RESPONSE_MS = 30_000;

/**
 * Calculates repetition priority weight for a skillKey.
 * Skills with < 80% accuracy or > 4000ms average response time receive 2x-3x weight.
 */
export function getSkillWeight(metric: SkillMetric | undefined): number {
  if (!metric || metric.attempts <= 0) {
    return DEFAULT_ADAPTIVE_WEIGHT;
  }

  const accuracy = metric.correct / metric.attempts;
  const isWeak = accuracy < WEAK_ACCURACY_THRESHOLD;
  const isVeryWeak = accuracy < VERY_WEAK_ACCURACY_THRESHOLD;
  const isSlow = metric.avgResponseMs > SLOW_RESPONSE_MS;

  if ((isWeak && isSlow) || isVeryWeak) {
    return 3;
  }
  if (isWeak || isSlow) {
    return 2;
  }
  return DEFAULT_ADAPTIVE_WEIGHT;
}

/**
 * Returns an updated SkillMetric using an exponential moving average for response time.
 */
export function updateSkillMetric(
  prev: SkillMetric | undefined,
  skillKey: string,
  isFirstTryCorrect: boolean,
  responseMs: number,
  now: number = Date.now(),
): SkillMetric {
  const clampedMs = Math.min(
    MAX_RESPONSE_MS,
    Math.max(MIN_RESPONSE_MS, Math.round(responseMs)),
  );

  const attempts = (prev?.attempts ?? 0) + 1;
  const correct = (prev?.correct ?? 0) + (isFirstTryCorrect ? 1 : 0);
  const avgResponseMs =
    prev && prev.attempts > 0
      ? Math.round(prev.avgResponseMs * (1 - EMA_ALPHA) + clampedMs * EMA_ALPHA)
      : clampedMs;

  return {
    skillKey,
    attempts,
    correct,
    avgResponseMs,
    lastSeenAt: now,
  };
}

/**
 * Selects an item from a non-empty list proportionally to its weight.
 */
export function pickWeightedItem<T>(
  items: readonly T[],
  getWeight: (item: T) => number,
  rng: () => number = Math.random,
): T {
  const first = items[0];
  if (first === undefined) {
    throw new Error('pickWeightedItem requires a non-empty array');
  }
  if (items.length === 1) {
    return first;
  }

  const weights = items.map((item) => Math.max(0, getWeight(item)));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  if (totalWeight <= 0) {
    const idx = Math.min(items.length - 1, Math.floor(rng() * items.length));
    return items[idx] ?? first;
  }

  let threshold = rng() * totalWeight;
  for (let i = 0; i < items.length; i += 1) {
    const weight = weights[i] ?? 0;
    if (threshold < weight) {
      return items[i] ?? first;
    }
    threshold -= weight;
  }

  return items[items.length - 1] ?? first;
}
