import type { AppSettings, GameMode, Question } from '../types';

export type QuestionGenerator = (settings: AppSettings) => Question;

export { generateNumberBondQuestion } from './numberBonds';
export { generateQuickMathQuestion } from './quickMath';
export { generateShapeGroupingQuestion } from './shapeGrouping';
export { generateSubitizingQuestion } from './subitizing';

export const GENERATOR_MODES: readonly GameMode[] = [
  'subitizing',
  'number-bonds',
  'shape-grouping',
  'quick-math',
];
