import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  MathOperator,
  MathQuestionFormat,
  NumberRangeSetting,
  Question,
  SkillMetric,
} from '../types';
import { buildNearbyChoices } from './shared';

export interface QuickMathGenerateOptions {
  questionIndex?: number;
  previousQuestion?: Question;
  skillMetrics?: Record<string, SkillMetric>;
  rng?: () => number;
}

type MathCategory = 'add' | 'sub' | 'missing';

interface MathPair {
  a: number;
  b: number;
  operator: MathOperator;
}

const SKILL_KEYS: Record<NumberRangeSetting, Record<MathCategory, string>> = {
  '0-10': {
    add: 'add_within_10',
    sub: 'sub_within_10',
    missing: 'missing_within_10',
  },
  '0-20-no-carry': {
    add: 'add_within_20',
    sub: 'sub_within_20',
    missing: 'missing_within_20',
  },
  '0-20-carry': {
    add: 'add_over_10',
    sub: 'sub_over_10',
    missing: 'missing_over_10',
  },
  '0-100-tens': {
    add: 'add_tens_100',
    sub: 'sub_tens_100',
    missing: 'missing_tens_100',
  },
};

let mathSeq = 0;

function getAdditionPairs(range: NumberRangeSetting): MathPair[] {
  const pairs: MathPair[] = [];

  if (range === '0-10') {
    for (let a = 1; a <= 9; a += 1) {
      for (let b = 1; b <= 10 - a; b += 1) {
        pairs.push({ a, b, operator: '+' });
      }
    }
    return pairs;
  }

  if (range === '0-20-no-carry') {
    for (let a = 1; a <= 19; a += 1) {
      for (let b = 1; b <= 20 - a; b += 1) {
        if ((a % 10) + (b % 10) < 10) {
          pairs.push({ a, b, operator: '+' });
        }
      }
    }
    return pairs;
  }

  if (range === '0-20-carry') {
    for (let a = 2; a <= 9; a += 1) {
      for (let b = 2; b <= 9; b += 1) {
        if (a + b > 10) {
          pairs.push({ a, b, operator: '+' });
        }
      }
    }
    return pairs;
  }

  // 0-100-tens
  for (let a = 10; a <= 90; a += 10) {
    for (let b = 10; b <= 100 - a; b += 10) {
      pairs.push({ a, b, operator: '+' });
    }
  }
  return pairs;
}

function getSubtractionPairs(range: NumberRangeSetting): MathPair[] {
  const pairs: MathPair[] = [];

  if (range === '0-10') {
    for (let a = 2; a <= 10; a += 1) {
      for (let b = 1; b <= a; b += 1) {
        pairs.push({ a, b, operator: '-' });
      }
    }
    return pairs;
  }

  if (range === '0-20-no-carry') {
    for (let a = 2; a <= 20; a += 1) {
      for (let b = 1; b <= a; b += 1) {
        if ((a % 10) >= (b % 10)) {
          pairs.push({ a, b, operator: '-' });
        }
      }
    }
    return pairs;
  }

  if (range === '0-20-carry') {
    for (let a = 11; a <= 18; a += 1) {
      for (let b = 2; b <= 9; b += 1) {
        if (a % 10 < b % 10) {
          pairs.push({ a, b, operator: '-' });
        }
      }
    }
    return pairs;
  }

  // 0-100-tens
  for (let a = 20; a <= 100; a += 10) {
    for (let b = 10; b <= a; b += 10) {
      pairs.push({ a, b, operator: '-' });
    }
  }
  return pairs;
}

/**
 * Generates a Quick Math ("Phản xạ cộng trừ") question across 4 configured number ranges.
 * Pure TypeScript function with no React/DOM dependencies.
 */
export function generateQuickMathQuestion(
  settings: AppSettings,
  options: QuickMathGenerateOptions = {},
): Question {
  const rng = options.rng ?? Math.random;
  const questionIndex = options.questionIndex ?? 0;
  const skillMetrics = options.skillMetrics ?? {};
  const previousQuestion = options.previousQuestion;
  const range = settings.numberRange;
  const rangeSkills = SKILL_KEYS[range];

  const categoryPool: MathCategory[] =
    questionIndex < 3 ? ['add', 'sub'] : ['add', 'sub', 'missing'];

  const category = pickWeightedItem(
    categoryPool,
    (cat) => getSkillWeight(skillMetrics[rangeSkills[cat]]),
    rng,
  );

  const format: MathQuestionFormat =
    category === 'missing' ? 'missing-operand' : 'standard';

  const pairPool: MathPair[] =
    category === 'add'
      ? getAdditionPairs(range)
      : category === 'sub'
        ? getSubtractionPairs(range)
        : [...getAdditionPairs(range), ...getSubtractionPairs(range)];

  const prevVisual =
    previousQuestion?.visual?.kind === 'quick-math'
      ? previousQuestion.visual
      : undefined;

  const filteredPairs =
    prevVisual && prevVisual.range === range && pairPool.length > 1
      ? pairPool.filter(
          (p) =>
            !(
              p.operator === prevVisual.operator &&
              p.a === prevVisual.left &&
              p.b === prevVisual.right &&
              format === prevVisual.format
            ),
        )
      : pairPool;

  const chosen =
    filteredPairs[Math.floor(rng() * filteredPairs.length)] ??
    pairPool[0] ?? { a: 2, b: 1, operator: '+' as const };

  const result =
    chosen.operator === '+' ? chosen.a + chosen.b : chosen.a - chosen.b;
  const correctAnswer = format === 'standard' ? result : chosen.b;

  const unitStep: 1 | 10 = range === '0-100-tens' ? 10 : 1;
  const maxChoice = range === '0-100-tens' ? 100 : 20;
  const offsets =
    unitStep === 10 ? [-10, 10, -20, 20, -30, 30] : [-1, 1, -2, 2, -3, 3];

  const choices = buildNearbyChoices(correctAnswer, {
    min: 0,
    max: maxChoice,
    offsets,
    rng,
  });

  const prompt =
    format === 'standard'
      ? `${chosen.a} ${chosen.operator} ${chosen.b} = ?`
      : `${chosen.a} ${chosen.operator} ? = ${result}`;

  mathSeq += 1;
  return {
    id: `math-${range}-${category}-${mathSeq}`,
    mode: 'quick-math',
    skillKey: rangeSkills[category],
    prompt,
    correctAnswer,
    choices,
    visual: {
      kind: 'quick-math',
      range,
      operator: chosen.operator,
      format,
      left: chosen.a,
      right: chosen.b,
      result,
      unitStep,
    },
  };
}
