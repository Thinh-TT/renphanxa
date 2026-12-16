import { getSkillWeight, pickWeightedItem } from '../adaptive';
import type {
  AppSettings,
  Question,
  ShapeColorToken,
  ShapeFilterMode,
  ShapeInteractionVariant,
  ShapeItem,
  ShapeKind,
  ShapePlayPreference,
  SkillMetric,
} from '../types';
import { buildNearbyChoices, shuffleWithRng } from './shared';

export const SHAPE_CANVAS_WIDTH = 360;
export const SHAPE_CANVAS_HEIGHT = 240;
export const SHAPE_MIN_COUNT = 6;
export const SHAPE_MAX_COUNT = 14;
export const SHAPE_MIN_DISTANCE = 50;

export interface ShapeGroupingGenerateOptions {
  questionIndex?: number;
  previousQuestion?: Question;
  skillMetrics?: Record<string, SkillMetric>;
  preference?: ShapePlayPreference;
  rng?: () => number;
}

export const SHAPE_KIND_LABELS: Record<ShapeKind, string> = {
  circle: 'hình tròn',
  square: 'hình vuông',
  triangle: 'hình tam giác',
  star: 'ngôi sao',
};

export const SHAPE_COLOR_LABELS: Record<ShapeColorToken, string> = {
  red: 'đỏ',
  blue: 'xanh dương',
  yellow: 'vàng',
  green: 'xanh lá',
};

const ALL_KINDS: readonly ShapeKind[] = ['circle', 'square', 'triangle', 'star'];
const ALL_COLORS: readonly ShapeColorToken[] = ['red', 'blue', 'yellow', 'green'];
const GRID_COLS = [42, 111, 180, 249, 318] as const;
const GRID_ROWS = [46, 120, 194] as const;

let shapeSeq = 0;

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  const first = items[0];
  if (first === undefined) {
    throw new Error('pickRandom requires a non-empty array');
  }
  const idx = Math.floor(rng() * items.length);
  return items[idx] ?? first;
}

function getSkillKey(filterMode: ShapeFilterMode): string {
  return `shape_filter_${filterMode}`;
}

export function describeShapeTarget(
  filterMode: ShapeFilterMode,
  targetKind?: ShapeKind,
  targetColor?: ShapeColorToken,
): string {
  if (filterMode === 'color' && targetColor) {
    return `hình màu ${SHAPE_COLOR_LABELS[targetColor]}`;
  }
  if (filterMode === 'kind' && targetKind) {
    return SHAPE_KIND_LABELS[targetKind];
  }
  if (filterMode === 'both' && targetKind && targetColor) {
    return `${SHAPE_KIND_LABELS[targetKind]} màu ${SHAPE_COLOR_LABELS[targetColor]}`;
  }
  return 'hình';
}

function doesMatchTarget(
  kind: ShapeKind,
  color: ShapeColorToken,
  filterMode: ShapeFilterMode,
  targetKind?: ShapeKind,
  targetColor?: ShapeColorToken,
): boolean {
  if (filterMode === 'color') {
    return color === targetColor;
  }
  if (filterMode === 'kind') {
    return kind === targetKind;
  }
  return kind === targetKind && color === targetColor;
}

function buildGridSlots(rng: () => number): Array<{ x: number; y: number }> {
  const slots: Array<{ x: number; y: number }> = [];
  for (const rowY of GRID_ROWS) {
    for (const colX of GRID_COLS) {
      const dx = Math.round((rng() * 2 - 1) * 7);
      const dy = Math.round((rng() * 2 - 1) * 7);
      slots.push({ x: colX + dx, y: rowY + dy });
    }
  }
  return shuffleWithRng(slots, rng);
}

/**
 * Generates a Shape Grouping ("Gom nhóm & Đếm hình") question with 6-14 non-overlapping shapes.
 * Pure TypeScript function with no React/DOM dependencies.
 */
export function generateShapeGroupingQuestion(
  _settings: AppSettings,
  options: ShapeGroupingGenerateOptions = {},
): Question {
  const rng = options.rng ?? Math.random;
  const questionIndex = options.questionIndex ?? 0;
  const skillMetrics = options.skillMetrics ?? {};
  const previousQuestion = options.previousQuestion;
  const preference = options.preference ?? 'mixed';

  // Determine interaction variant
  let variant: ShapeInteractionVariant;
  if (preference !== 'mixed') {
    variant = preference;
  } else {
    variant = questionIndex % 2 === 0 ? 'count-direct' : 'tap-to-basket';
  }

  // Ramp up filter complexity: early questions use single-attribute filters
  const filterPool: ShapeFilterMode[] =
    questionIndex < 3 ? ['color', 'kind'] : ['color', 'kind', 'both'];

  const filterMode = pickWeightedItem(
    filterPool,
    (mode) => getSkillWeight(skillMetrics[getSkillKey(mode)]),
    rng,
  );

  // Pick 2 or 3 active colors and 2-4 active shape kinds
  const totalCount =
    SHAPE_MIN_COUNT +
    Math.floor(rng() * (SHAPE_MAX_COUNT - SHAPE_MIN_COUNT + 1));
  const colorCount = totalCount >= 9 && rng() > 0.35 ? 3 : 2;
  const kindCount = filterMode === 'both' ? (rng() > 0.4 ? 3 : 2) : rng() > 0.4 ? 3 : 4;

  const activeColors = shuffleWithRng(ALL_COLORS, rng).slice(0, colorCount);
  const activeKinds = shuffleWithRng(ALL_KINDS, rng).slice(0, kindCount);

  const prevVisual =
    previousQuestion?.visual?.kind === 'shape-grouping'
      ? previousQuestion.visual
      : undefined;

  // Choose targetKind / targetColor avoiding exact repeat with previous question
  const targetColorPool =
    filterMode !== 'kind' &&
    prevVisual &&
    prevVisual.filterMode === filterMode &&
    activeColors.length > 1
      ? activeColors.filter((c) => c !== prevVisual.targetColor)
      : activeColors;

  const targetKindPool =
    filterMode !== 'color' &&
    prevVisual &&
    prevVisual.filterMode === filterMode &&
    activeKinds.length > 1
      ? activeKinds.filter((k) => k !== prevVisual.targetKind)
      : activeKinds;

  const targetColor =
    filterMode === 'kind' ? undefined : pickRandom(targetColorPool, rng);
  const targetKind =
    filterMode === 'color' ? undefined : pickRandom(targetKindPool, rng);

  const maxTarget = Math.min(8, totalCount - 2);
  let targetCount = 2 + Math.floor(rng() * (maxTarget - 1));

  if (
    prevVisual &&
    prevVisual.filterMode === filterMode &&
    prevVisual.targetColor === targetColor &&
    prevVisual.targetKind === targetKind &&
    prevVisual.targetCount === targetCount &&
    maxTarget > 2
  ) {
    targetCount = targetCount < maxTarget ? targetCount + 1 : targetCount - 1;
  }

  // Build matching & distractor specs
  const specs: Array<{ kind: ShapeKind; color: ShapeColorToken }> = [];

  for (let i = 0; i < targetCount; i += 1) {
    if (filterMode === 'color' && targetColor) {
      specs.push({ kind: pickRandom(activeKinds, rng), color: targetColor });
    } else if (filterMode === 'kind' && targetKind) {
      specs.push({ kind: targetKind, color: pickRandom(activeColors, rng) });
    } else if (targetKind && targetColor) {
      specs.push({ kind: targetKind, color: targetColor });
    }
  }

  const nonTargetColors = activeColors.filter((c) => c !== targetColor);
  const nonTargetKinds = activeKinds.filter((k) => k !== targetKind);
  const bothDistractorPairs: Array<{ kind: ShapeKind; color: ShapeColorToken }> = [];
  for (const k of activeKinds) {
    for (const c of activeColors) {
      if (!(k === targetKind && c === targetColor)) {
        bothDistractorPairs.push({ kind: k, color: c });
      }
    }
  }

  const distractorCount = totalCount - targetCount;
  for (let i = 0; i < distractorCount; i += 1) {
    if (filterMode === 'color') {
      specs.push({
        kind: pickRandom(activeKinds, rng),
        color: pickRandom(nonTargetColors, rng),
      });
    } else if (filterMode === 'kind') {
      specs.push({
        kind: pickRandom(nonTargetKinds, rng),
        color: pickRandom(activeColors, rng),
      });
    } else {
      specs.push(pickRandom(bothDistractorPairs, rng));
    }
  }

  const shuffledSpecs = shuffleWithRng(specs, rng);
  const slots = buildGridSlots(rng).slice(0, totalCount);

  const items: ShapeItem[] = shuffledSpecs.map((spec, idx) => {
    const slot = slots[idx] ?? { x: 180, y: 120 };
    const rotation =
      spec.kind === 'square' || spec.kind === 'star'
        ? Math.round((rng() * 2 - 1) * 12)
        : 0;

    return {
      id: `shape-${idx}`,
      kind: spec.kind,
      color: spec.color,
      x: slot.x,
      y: slot.y,
      rotation,
      matchesTarget: doesMatchTarget(
        spec.kind,
        spec.color,
        filterMode,
        targetKind,
        targetColor,
      ),
    };
  });

  const targetPhrase = describeShapeTarget(filterMode, targetKind, targetColor);
  const prompt =
    variant === 'count-direct'
      ? `Có mấy ${targetPhrase}?`
      : `Chạm hết ${targetPhrase} để gom vào giỏ nhé!`;

  const choices = buildNearbyChoices(targetCount, {
    min: 1,
    max: totalCount,
    rng,
  });

  shapeSeq += 1;
  return {
    id: `shape-${filterMode}-${variant}-${shapeSeq}`,
    mode: 'shape-grouping',
    skillKey: getSkillKey(filterMode),
    prompt,
    correctAnswer: targetCount,
    choices,
    visual: {
      kind: 'shape-grouping',
      variant,
      filterMode,
      targetKind,
      targetColor,
      targetCount,
      totalCount,
      items,
    },
  };
}
