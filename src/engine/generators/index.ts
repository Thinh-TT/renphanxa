import type {
  AppSettings,
  GameMode,
  MathGameMode,
  Question,
  VietnameseGameMode,
} from '../types';

export type QuestionGenerator = (settings: AppSettings) => Question;

export { generateNumberBondQuestion } from './numberBonds';
export { generateQuickMathQuestion } from './quickMath';
export { generateShapeGroupingQuestion } from './shapeGrouping';
export { generateSubitizingQuestion } from './subitizing';

export { generateVnBlendingQuestion } from './vnBlending';
export { generateVnPhonicsContextQuestion } from './vnPhonicsContext';
export { generateVnPhonicsTilesQuestion } from './vnPhonicsTiles';
export { generateVnSentenceQuestion } from './vnSentence';
export { generateVnSightReadingQuestion } from './vnSightReading';
export { generateVnSpellingQuestion } from './vnSpelling';

export const MATH_MODES: readonly MathGameMode[] = [
  'subitizing',
  'number-bonds',
  'shape-grouping',
  'quick-math',
];

export const VIETNAMESE_MODES: readonly VietnameseGameMode[] = [
  'vn-phonics-tiles',
  'vn-phonics-wheel',
  'vn-phonics-context',
  'vn-blending',
  'vn-spelling',
  'vn-sight-reading',
  'vn-sentence',
];

export const GENERATOR_MODES: readonly GameMode[] = [...MATH_MODES];

export const ALL_GAME_MODES: readonly GameMode[] = [
  ...MATH_MODES,
  ...VIETNAMESE_MODES,
];
