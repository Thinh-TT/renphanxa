export type GameMode =
  | 'subitizing'
  | 'number-bonds'
  | 'shape-grouping'
  | 'quick-math';

export type NumberRangeSetting = '0-10' | '0-20-no-carry' | '0-20-carry' | '0-100-tens';

export type BondTargetSetting = 5 | 10 | 20;

export type SubitizingDurationMs = 1200 | 1800 | 2500;

export type SessionLengthSetting = 10 | 15;

export interface AppSettings {
  numberRange: NumberRangeSetting;
  bondTarget: BondTargetSetting;
  subitizingDurationMs: SubitizingDurationMs;
  sessionLength: SessionLengthSetting;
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

export interface Question {
  id: string;
  mode: GameMode;
  skillKey: string;
  prompt: string;
  correctAnswer: number;
  choices: number[];
}
