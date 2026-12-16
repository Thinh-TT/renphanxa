/**
 * Shared pure-TypeScript helpers for question generators.
 */

export function shuffleWithRng<T>(
  items: readonly T[],
  rng: () => number,
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const current = copy[i];
    const swap = copy[j];
    if (current !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = current;
    }
  }
  return copy;
}

export interface NearbyChoiceOptions {
  min?: number;
  max?: number;
  offsets?: readonly number[];
  rng: () => number;
}

/**
 * Generates 4 shuffled distinct choices containing correctAnswer and 3 nearby distractors.
 */
export function buildNearbyChoices(
  correctAnswer: number,
  {
    min = 0,
    max = Number.POSITIVE_INFINITY,
    offsets = [-1, 1, -2, 2, -3, 3],
    rng,
  }: NearbyChoiceOptions,
): number[] {
  const validCandidates = shuffleWithRng(
    offsets
      .map((delta) => correctAnswer + delta)
      .filter(
        (val) => val >= min && val <= max && val !== correctAnswer,
      ),
    rng,
  );

  const distractors: number[] = [];
  for (const candidate of validCandidates) {
    if (distractors.length >= 3) {
      break;
    }
    if (!distractors.includes(candidate)) {
      distractors.push(candidate);
    }
  }

  return shuffleWithRng([correctAnswer, ...distractors], rng);
}
