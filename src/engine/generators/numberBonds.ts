import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  BondTargetSetting,
  DotColorToken,
  Question,
  SkillMetric,
} from '../types';
import { buildNearbyChoices } from './shared';

export interface NumberBondGenerateOptions {
  questionIndex?: number;
  previousQuestion?: Question;
  skillMetrics?: Record<string, SkillMetric>;
  rng?: () => number;
}

const BOND_COLOR_PAIRS: ReadonlyArray<readonly [DotColorToken, DotColorToken]> = [
  ['sky', 'amber'],
  ['emerald', 'rose'],
  ['sky', 'emerald'],
  ['amber', 'rose'],
];

let bondSeq = 0;

function getGivenPool(
  target: BondTargetSetting,
  questionIndex: number,
): number[] {
  const pool: number[] = [];
  const start = target === 20 && questionIndex < 3 ? 10 : 1;
  for (let a = start; a < target; a += 1) {
    pool.push(a);
  }
  return pool;
}

/**
 * Generates a Number Bonds ("Ghép tròn 10") question for targets 5, 10, or 20.
 * Pure TypeScript function with no React/DOM dependencies.
 */
export function generateNumberBondQuestion(
  settings: AppSettings,
  options: NumberBondGenerateOptions = {},
): Question {
  const rng = options.rng ?? Math.random;
  const questionIndex = options.questionIndex ?? 0;
  const skillMetrics = options.skillMetrics ?? {};
  const previousQuestion = options.previousQuestion;
  const target = settings.bondTarget;

  const basePool = getGivenPool(target, questionIndex);
  const prevGiven =
    previousQuestion?.visual?.kind === 'number-bonds' &&
    previousQuestion.visual.target === target
      ? previousQuestion.visual.given
      : undefined;

  const candidatePool =
    prevGiven !== undefined && basePool.length > 1
      ? basePool.filter((a) => a !== prevGiven)
      : basePool;

  const given = pickWeightedItem(
    candidatePool,
    (a) => getSkillWeight(skillMetrics[`bond_${target}_${a}`]),
    rng,
  );
  const missing = target - given;

  const palette =
    BOND_COLOR_PAIRS[Math.floor(rng() * BOND_COLOR_PAIRS.length)] ??
    BOND_COLOR_PAIRS[0]!;

  const choices = buildNearbyChoices(missing, {
    min: 0,
    max: target,
    rng,
  });

  bondSeq += 1;
  return {
    id: `bond-${target}-${given}-${bondSeq}`,
    mode: 'number-bonds',
    skillKey: `bond_${target}_${given}`,
    prompt: `Cần thêm mấy để đủ ${target}?`,
    correctAnswer: missing,
    choices,
    visual: {
      kind: 'number-bonds',
      target,
      given,
      missing,
      filledColor: palette[0],
      missingColor: palette[1],
    },
  };
}
