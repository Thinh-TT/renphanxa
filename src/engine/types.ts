export type GameMode =
  | 'subitizing'
  | 'number-bonds'
  | 'shape-grouping'
  | 'quick-math';

export type NumberRangeSetting = '0-10' | '0-20-no-carry' | '0-20-carry' | '0-100-tens';

export type BondTargetSetting = 5 | 10 | 20;

export type SubitizingDurationMs = 1200 | 1800 | 2500;

export type SessionLengthSetting = 10 | 15;

export type DailyGoalSetting = 1 | 2 | 3;

export interface AppSettings {
  numberRange: NumberRangeSetting;
  bondTarget: BondTargetSetting;
  subitizingDurationMs: SubitizingDurationMs;
  sessionLength: SessionLengthSetting;
  dailyGoalSessions?: DailyGoalSetting;
  soundEnabled: boolean;
  speechEnabled: boolean;
}

export interface SkillMetric {
  skillKey: string;
  attempts: number;
  correct: number;
  avgResponseMs: number;
  lastSeenAt: number;
}

export type SubitizingLayout = 'dice-3d' | 'ten-frame' | 'color-groups';

export type DotColorToken = 'sky' | 'amber' | 'emerald' | 'rose';

export interface SubitizingDot {
  id: string;
  x: number;
  y: number;
  color: DotColorToken;
  groupIndex: 0 | 1;
}

export interface SubitizingVisual {
  kind: 'subitizing';
  layout: SubitizingLayout;
  count: number;
  dots: SubitizingDot[];
  groups: [number] | [number, number];
}

export interface NumberBondVisual {
  kind: 'number-bonds';
  target: BondTargetSetting;
  given: number;
  missing: number;
  filledColor: DotColorToken;
  missingColor: DotColorToken;
}

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'star';

export type ShapeColorToken = 'red' | 'blue' | 'yellow' | 'green';

export type ShapeFilterMode = 'color' | 'kind' | 'both';

export type ShapeInteractionVariant = 'count-direct' | 'tap-to-basket';

export type ShapePlayPreference = 'mixed' | ShapeInteractionVariant;

export interface ShapeItem {
  id: string;
  kind: ShapeKind;
  color: ShapeColorToken;
  x: number;
  y: number;
  rotation: number;
  matchesTarget: boolean;
}

export interface ShapeGroupingVisual {
  kind: 'shape-grouping';
  variant: ShapeInteractionVariant;
  filterMode: ShapeFilterMode;
  targetKind?: ShapeKind;
  targetColor?: ShapeColorToken;
  targetCount: number;
  totalCount: number;
  items: ShapeItem[];
}

export type MathOperator = '+' | '-';

export type MathQuestionFormat = 'standard' | 'missing-operand';

export type QuickMathInputMode = 'choices' | 'numpad';

export interface QuickMathVisual {
  kind: 'quick-math';
  range: NumberRangeSetting;
  operator: MathOperator;
  format: MathQuestionFormat;
  left: number;
  right: number;
  result: number;
  unitStep: 1 | 10;
}

export type QuestionVisual =
  | SubitizingVisual
  | NumberBondVisual
  | ShapeGroupingVisual
  | QuickMathVisual;

export interface ModeStats {
  sessionsCompleted: number;
  totalAttempts: number;
  firstTryCorrect: number;
}

export interface Question {
  id: string;
  mode: GameMode;
  skillKey: string;
  prompt: string;
  correctAnswer: number;
  choices: number[];
  visual?: QuestionVisual;
}
