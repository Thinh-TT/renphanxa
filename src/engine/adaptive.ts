import type { SkillMetric } from './types';

export const DEFAULT_ADAPTIVE_WEIGHT = 1;

/**
 * Placeholder for client-side adaptive weight calculation.
 * Will prioritize weak or slow skillKeys in feature implementation.
 */
export function getSkillWeight(_metric: SkillMetric | undefined): number {
  return DEFAULT_ADAPTIVE_WEIGHT;
}
