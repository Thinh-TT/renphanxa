import { getSkillWeight, pickWeightedItem } from '../adaptive';
import { buildNearbyChoices } from './shared';
import type {
  AppSettings,
  DotColorToken,
  Question,
  SkillMetric,
  SubitizingDot,
  SubitizingLayout,
  SubitizingVisual,
} from '../types';

export const SUBITIZING_MIN_COUNT = 3;
export const SUBITIZING_MAX_COUNT = 10;
export const SUBITIZING_MIN_DOT_DISTANCE = 36;

export interface SubitizingGenerateOptions {
  questionIndex?: number;
  previousQuestion?: Question;
  skillMetrics?: Record<string, SkillMetric>;
  preferredLayout?: SubitizingLayout;
  rng?: () => number;
}

interface Point {
  x: number;
  y: number;
}

const COLOR_PAIRS: ReadonlyArray<readonly [DotColorToken, DotColorToken]> = [
  ['sky', 'amber'],
  ['emerald', 'rose'],
  ['sky', 'rose'],
  ['emerald', 'amber'],
];

const SINGLE_DICE_POINTS: Record<number, readonly Point[]> = {
  1: [{ x: 160, y: 100 }],
  2: [
    { x: 112, y: 56 },
    { x: 208, y: 144 },
  ],
  3: [
    { x: 108, y: 52 },
    { x: 160, y: 100 },
    { x: 212, y: 148 },
  ],
  4: [
    { x: 110, y: 54 },
    { x: 210, y: 54 },
    { x: 110, y: 146 },
    { x: 210, y: 146 },
  ],
  5: [
    { x: 108, y: 52 },
    { x: 212, y: 52 },
    { x: 160, y: 100 },
    { x: 108, y: 148 },
    { x: 212, y: 148 },
  ],
  6: [
    { x: 112, y: 48 },
    { x: 208, y: 48 },
    { x: 112, y: 100 },
    { x: 208, y: 100 },
    { x: 112, y: 152 },
    { x: 208, y: 152 },
  ],
};

// Compact cluster offsets centered at (0, 0), safe for side-by-side placement at x=86 and x=234
const CLUSTER_OFFSETS: Record<number, readonly Point[]> = {
  1: [{ x: 0, y: 0 }],
  2: [
    { x: -28, y: -28 },
    { x: 28, y: 28 },
  ],
  3: [
    { x: -34, y: -34 },
    { x: 0, y: 0 },
    { x: 34, y: 34 },
  ],
  4: [
    { x: -32, y: -32 },
    { x: 32, y: -32 },
    { x: -32, y: 32 },
    { x: 32, y: 32 },
  ],
  5: [
    { x: -36, y: -40 },
    { x: 36, y: -40 },
    { x: 0, y: 0 },
    { x: -36, y: 40 },
    { x: 36, y: 40 },
  ],
};

const GROUP_SPLITS: Record<number, ReadonlyArray<readonly [number, number]>> = {
  3: [[2, 1]],
  4: [[2, 2], [3, 1]],
  5: [[3, 2], [4, 1]],
  6: [[3, 3], [4, 2], [5, 1]],
  7: [[5, 2], [4, 3]],
  8: [[5, 3], [4, 4]],
  9: [[5, 4]],
  10: [[5, 5]],
};

const TEN_FRAME_COLS = [60, 110, 160, 210, 260] as const;
const TEN_FRAME_ROWS = [70, 130] as const;

let questionSeq = 0;

function getAllowedLayouts(count: number): SubitizingLayout[] {
  if (count <= 5) {
    return ['dice-3d', 'ten-frame'];
  }
  if (count === 6) {
    return ['dice-3d', 'ten-frame', 'color-groups'];
  }
  return ['ten-frame', 'color-groups', 'dice-3d'];
}

function pickGroupSplit(count: number, rng: () => number): [number, number] {
  const splits = GROUP_SPLITS[count] ?? [[Math.ceil(count / 2), Math.floor(count / 2)]];
  const chosen = splits[Math.floor(rng() * splits.length)] ?? splits[0];
  if (!chosen) {
    return [count, 0];
  }
  return [chosen[0], chosen[1]];
}

function jitterPoint(point: Point, maxOffset: number, rng: () => number): Point {
  if (maxOffset <= 0) {
    return point;
  }
  const dx = Math.round((rng() * 2 - 1) * maxOffset);
  const dy = Math.round((rng() * 2 - 1) * maxOffset);
  return {
    x: point.x + dx,
    y: point.y + dy,
  };
}

function buildSubitizingVisual(
  count: number,
  layout: SubitizingLayout,
  rng: () => number,
): SubitizingVisual {
  const palette =
    COLOR_PAIRS[Math.floor(rng() * COLOR_PAIRS.length)] ?? COLOR_PAIRS[0]!;
  const primaryColor = palette[0];
  const secondaryColor = palette[1];

  if (layout === 'ten-frame') {
    const dots: SubitizingDot[] = [];
    for (let i = 0; i < count; i += 1) {
      const row = i < 5 ? 0 : 1;
      const col = i % 5;
      const x = TEN_FRAME_COLS[col] ?? 160;
      const y = TEN_FRAME_ROWS[row] ?? 100;
      dots.push({
        id: `dot-${i}`,
        x,
        y,
        color: row === 0 ? primaryColor : secondaryColor,
        groupIndex: row === 0 ? 0 : 1,
      });
    }
    const groups: [number] | [number, number] =
      count <= 5 ? [count] : [5, count - 5];
    return {
      kind: 'subitizing',
      layout,
      count,
      dots,
      groups,
    };
  }

  if (layout === 'dice-3d' && count <= 6) {
    const basePoints = SINGLE_DICE_POINTS[count] ?? [];
    const splitAt = count <= 4 ? count : Math.min(3, count);
    const dots: SubitizingDot[] = basePoints.map((pt, idx) => {
      const jittered = jitterPoint(pt, 3, rng);
      return {
        id: `dot-${idx}`,
        x: jittered.x,
        y: jittered.y,
        color: primaryColor,
        groupIndex: idx < splitAt ? 0 : 1,
      };
    });
    const groups: [number] | [number, number] =
      count <= 4 ? [count] : [splitAt, count - splitAt];
    return {
      kind: 'subitizing',
      layout,
      count,
      dots,
      groups,
    };
  }

  // Dual cluster layout (used for color-groups and dice-3d with 7..10 dots)
  const [leftCount, rightCount] =
    layout === 'dice-3d' && count > 6
      ? [5, count - 5]
      : pickGroupSplit(count, rng);

  const leftOffsets = CLUSTER_OFFSETS[leftCount] ?? [];
  const rightOffsets = CLUSTER_OFFSETS[rightCount] ?? [];
  const leftCenter = { x: 86, y: 100 };
  const rightCenter = { x: 234, y: 100 };
  const rightColor = layout === 'color-groups' ? secondaryColor : primaryColor;
  const jitterRadius = layout === 'color-groups' ? 3 : 2;

  const dots: SubitizingDot[] = [];
  leftOffsets.forEach((offset, idx) => {
    const pos = jitterPoint(
      { x: leftCenter.x + offset.x, y: leftCenter.y + offset.y },
      jitterRadius,
      rng,
    );
    dots.push({
      id: `dot-l-${idx}`,
      x: pos.x,
      y: pos.y,
      color: primaryColor,
      groupIndex: 0,
    });
  });

  rightOffsets.forEach((offset, idx) => {
    const pos = jitterPoint(
      { x: rightCenter.x + offset.x, y: rightCenter.y + offset.y },
      jitterRadius,
      rng,
    );
    dots.push({
      id: `dot-r-${idx}`,
      x: pos.x,
      y: pos.y,
      color: rightColor,
      groupIndex: 1,
    });
  });

  const groups: [number] | [number, number] =
    rightCount > 0 ? [leftCount, rightCount] : [leftCount];

  return {
    kind: 'subitizing',
    layout,
    count,
    dots,
    groups,
  };
}

/**
 * Generates a Subitizing ("Nhìn nhanh đoán số") question for counts 3..10.
 * Pure TypeScript function with no React/DOM dependencies.
 */
export function generateSubitizingQuestion(
  _settings: AppSettings,
  options: SubitizingGenerateOptions = {},
): Question {
  const rng = options.rng ?? Math.random;
  const questionIndex = options.questionIndex ?? 0;
  const skillMetrics = options.skillMetrics ?? {};
  const previousQuestion = options.previousQuestion;

  // Ramp up gently in early questions (3..6), then open full 3..10 range
  const countPool =
    questionIndex < 3
      ? [3, 4, 5, 6]
      : [3, 4, 5, 6, 7, 8, 9, 10];

  const prevCount = previousQuestion?.correctAnswer;
  const prevLayout =
    previousQuestion?.visual?.kind === 'subitizing'
      ? previousQuestion.visual.layout
      : undefined;

  // Prefer not repeating the exact same count back-to-back
  const nonRepeatingPool =
    prevCount !== undefined && countPool.length > 1
      ? countPool.filter((c) => c !== prevCount)
      : countPool;

  const chosenCount = pickWeightedItem(
    nonRepeatingPool,
    (count) => getSkillWeight(skillMetrics[`subitizing_${count}`]),
    rng,
  );

  const allowedLayouts = getAllowedLayouts(chosenCount);
  let chosenLayout: SubitizingLayout;

  if (options.preferredLayout && allowedLayouts.includes(options.preferredLayout)) {
    chosenLayout = options.preferredLayout;
  } else {
    const layoutCandidates =
      prevCount === chosenCount && prevLayout && allowedLayouts.length > 1
        ? allowedLayouts.filter((l) => l !== prevLayout)
        : allowedLayouts;

    chosenLayout =
      layoutCandidates[Math.floor(rng() * layoutCandidates.length)] ??
      allowedLayouts[0] ??
      'dice-3d';
  }

  const visual = buildSubitizingVisual(chosenCount, chosenLayout, rng);
  const choices = buildNearbyChoices(chosenCount, { min: 1, rng });

  questionSeq += 1;
  return {
    id: `subitizing-${chosenCount}-${chosenLayout}-${questionSeq}`,
    mode: 'subitizing',
    skillKey: `subitizing_${chosenCount}`,
    prompt: 'Có mấy chấm tròn?',
    correctAnswer: chosenCount,
    choices,
    visual,
  };
}
