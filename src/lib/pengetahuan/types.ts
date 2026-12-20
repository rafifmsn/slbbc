import type { LearningLevel } from '../belajar/levels';

export type PengetahuanTopic = 'mixed' | 'tubuh' | 'alam' | 'sosial' | 'keselamatan';
export type PengetahuanTopicKind = Exclude<PengetahuanTopic, 'mixed'>;
export type PengetahuanExerciseKind = 'mcq' | 'sequence';

export interface PengetahuanExercise {
  id: string;
  kind: PengetahuanExerciseKind;
  topic: PengetahuanTopicKind;
  level: LearningLevel;
  skillId: string;
  photoUrl?: string;
  photoLabel?: string;
  scenarioBadge?: string;
  promptText: string;
  answer: string | string[];
  choices: string[];
  hints: [string, string];
  explanation: string;
}
