export type SubjectId = 'math' | 'vietnamese';

export type MathGameMode =
  | 'subitizing'
  | 'number-bonds'
  | 'shape-grouping'
  | 'quick-math';

export type VietnameseGameMode =
  | 'vn-blending'
  | 'vn-spelling'
  | 'vn-sight-reading'
  | 'vn-sentence'
  | 'vn-phonics-tiles'
  | 'vn-phonics-wheel'
  | 'vn-phonics-context';

export type PhonicsReadingMode = 'spelling' | 'fluent';

export type GameMode = MathGameMode | VietnameseGameMode;

export type VnLevelSetting = 'hk1-early' | 'hk1-mid' | 'hk1-late';

export type VnTone = 'ngang' | 'sac' | 'huyen' | 'hoi' | 'nga' | 'nang';

export type VnSpellingGroup =
  | 'rule_ck_ggh_ngngh'
  | 'south_hoi_nga'
  | 'south_d_gi'
  | 'south_tr_ch'
  | 'south_s_x'
  | 'south_coda_n_ng'
  | 'south_coda_t_c';

export type VnSightFlashMode = 'always' | 'flash-3s';

export type VnBlendingVariant = 'missing-rime' | 'missing-tone' | 'assemble-syllable';

export type VnBlendingPreference = 'mixed' | VnBlendingVariant;

export type VnSightVariant = 'picture-to-word' | 'word-to-picture';

export type VnSightPreference = 'mixed' | VnSightVariant;

export type VnSentenceVariant = 'order-words' | 'cloze-reading';

export type VnSentencePreference = 'mixed' | VnSentenceVariant;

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
  vnLevel?: VnLevelSetting;
  vnSpellingGroups?: VnSpellingGroup[];
  vnSightFlashMode?: VnSightFlashMode;
  vnAutoSpeak?: boolean;
  phonicsReadingMode?: PhonicsReadingMode;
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

export interface VnBlendingVisual {
  kind: 'vn-blending';
  variant: VnBlendingVariant;
  entryId: string;
  word: string;
  targetSyllable: string;
  onset: string;
  rime: string;
  tone: VnTone;
  svgId: string;
  audioId: string;
  targetAudioId: string;
  onsetPool?: string[];
  rimePool?: string[];
  tonePool?: VnTone[];
}

export interface VnSpellingVisual {
  kind: 'vn-spelling';
  entryId: string;
  group: VnSpellingGroup;
  svgId: string;
  audioId: string;
  fullWord: string;
  beforeBlank: string;
  afterBlank: string;
  triggerHighlight?: string;
  ruleHint: string;
}

export interface VnSightImageChoice {
  id: string;
  word: string;
  svgId: string;
}

export interface VnSyllablePart {
  raw: string;
  onset: string;
  rimeWithTone: string;
}

export interface VnSightReadingVisual {
  kind: 'vn-sight-reading';
  variant: VnSightVariant;
  entryId: string;
  word: string;
  svgId: string;
  audioId: string;
  syllableParts: VnSyllablePart[];
  imageChoices?: VnSightImageChoice[];
}

export interface VnSentenceVisual {
  kind: 'vn-sentence';
  variant: VnSentenceVariant;
  entryId: string;
  svgId: string;
  audioId: string;
  tokens?: string[];
  scrambledTokens?: string[];
  acceptedOrders?: string[][];
  beforeBlank?: string;
  afterBlank?: string;
  keywordHint?: string;
}

export interface PhonicsChoiceItem {
  syllable: string;
  onset: string;
  rime: string;
  tone: VnTone;
  audioId: string;
}

export interface VnPhonicsTilesVisual {
  kind: 'vn-phonics-tiles';
  entryId: string;
  word: string;
  targetSyllable: string;
  onset: string;
  rime: string;
  tone: VnTone;
  svgId: string;
  audioId: string;
  targetAudioId: string;
  phonicsAudioId: string;
  onsetPool: string[];
  rimePool: string[];
  tonePool: VnTone[];
}

export interface VnPhonicsContextVisual {
  kind: 'vn-phonics-context';
  entryId: string;
  displayWord: string;
  contrastType: 'tone-contrast' | 'onset-contrast' | 'rime-contrast';
  svgId: string;
  wordAudioId: string;
  target: PhonicsChoiceItem;
  options: PhonicsChoiceItem[];
}

export type VnQuestionVisual =
  | VnBlendingVisual
  | VnSpellingVisual
  | VnSightReadingVisual
  | VnSentenceVisual
  | VnPhonicsTilesVisual
  | VnPhonicsContextVisual;

export interface VnQuestion {
  id: string;
  mode: VietnameseGameMode;
  skillKey: string;
  prompt: string;
  correctAnswer: string;
  choices: string[];
  visual: VnQuestionVisual;
}
