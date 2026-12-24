export type ExerciseKind =
  | 'masked_spelling'
  | 'rakit_imbuhan'
  | 'spok_order'
  | 'eyd_baku'
  | 'vocab_synonym'
  | 'reading_functional';

export type SpokRole = 'Subjek' | 'Predikat' | 'Objek' | 'Keterangan';

export interface WordEntry {
  id: string;
  word: string;
  category: string;
  syllables: string;
  photoUrl: string;
  synonyms: string[];
  distractors: string[];
  clue: string;
}

export interface SpokTemplate {
  id: string;
  gradeLevel: '3' | '5';
  photoUrl: string;
  sceneLabel: string;
  subjects: string[];
  predicates: string[];
  objects: string[];
  complements: string[];
}

export interface EydPair {
  id: string;
  skillTag: 'kata_baku' | 'imbuhan' | 'kata_fungsi';
  baku: string;
  nonStandard: string[];
  photoUrl?: string;
  photoLabel: string;
  sentenceFrame: string;
  hintClue: string;
  explanation: string;
}

export interface AffixEquation {
  prefix: string;
  root: string;
}

export interface ReadingPassage {
  typeLabel: string;
  title: string;
  body: string;
}

export interface ExerciseItem {
  id: string;
  kind: ExerciseKind;
  skillId: string;
  conceptKey?: string;
  photoUrl?: string;
  photoLabel: string;
  promptText: string;
  maskedDisplay?: string;
  clozeSentence?: string;
  affixEquation?: AffixEquation;
  readingPassage?: ReadingPassage;
  sentenceTokens?: string[];
  wrongTokenIndex?: number;
  isPassiveTransform?: boolean;
  activeReference?: string;
  inputMode?: 'choices' | 'type';
  answer: string | string[];
  choices?: string[];
  spokRoles?: SpokRole[];
  hints: [string, string];
  explanation: string;
}

export type InputMethod = 'keyboard' | 'sibi_camera' | 'click';

export interface AnswerOutcome {
  exerciseId: string;
  skillId: string;
  kind?: ExerciseKind;
  targetAnswer?: string;
  correct: boolean;
  hintsUsed: number;
  skipped: boolean;
  userAnswer: string;
  responseTimeMs?: number;
  inputMethod?: InputMethod;
  editCount?: number;
}

export interface MasteryRecord {
  skillId: string;
  masteryProb: number;
  boxLevel: number;
  nextReviewIso: string;
  attempts: number;
}

export interface DeterministicSummary {
  sessionId: string;
  correctCount: number;
  totalCount: number;
  accuracyPercent: number;
  hintsUsed: number;
  skippedCount: number;
  weakSkills: string[];
  encouragementBadge: 'bintang_emas' | 'semangat_hebat' | 'terus_berlatih';
}
