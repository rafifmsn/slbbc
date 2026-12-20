import type { LearningLevel } from '../belajar/levels';

export type NumerasiTopic = 'mixed' | 'bilangan' | 'uang' | 'ukur' | 'bentuk';
export type NumerasiTopicKind = Exclude<NumerasiTopic, 'mixed'>;

export type NumerasiShape =
  | 'kubus'
  | 'balok'
  | 'bola'
  | 'persegi'
  | 'persegi_panjang'
  | 'segitiga'
  | 'lingkaran'
  | 'tabung'
  | 'kerucut';

export type NumerasiVisual =
  | {
      type: 'counters';
      count: number;
      secondCount?: number;
      operator?: '+';
      label?: string;
    }
  | {
      type: 'compare';
      leftLabel: string;
      leftValue: number;
      rightLabel: string;
      rightValue: number;
      mode: 'length' | 'height' | 'size';
    }
  | {
      type: 'rupiah';
      denominations: number[];
      caption?: string;
    }
  | {
      type: 'clock';
      hours: number;
      minutes: number;
    }
  | {
      type: 'geometry';
      shape: NumerasiShape;
      dimensions?: { a: number; b?: number; unit: string };
    }
  | {
      type: 'fraction';
      numerator: number;
      denominator: number;
      secondNumerator?: number;
      operator?: '+' | '-';
    }
  | {
      type: 'table';
      title: string;
      headers: [string, string];
      rows: Array<[string, string]>;
    };

export interface NumerasiExercise {
  id: string;
  topic: NumerasiTopicKind;
  level: LearningLevel;
  skillId: string;
  promptText: string;
  visual?: NumerasiVisual;
  answer: string;
  choices: string[];
  hints: [string, string];
  explanation: string;
}
