import type { LearningLevel } from '../belajar/levels';
import {
  CLASSIFICATION_POOLS,
  CURATED_MCQ_BANK,
  STEP_SEQUENCES,
  type ClassificationPool,
  type CuratedMcqItem,
  type StepSequenceItem,
} from '../../data/pengetahuan/bank';
import type { PengetahuanExercise, PengetahuanTopic, PengetahuanTopicKind } from './types';

function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fromCuratedMcq(item: CuratedMcqItem, rng: () => number): PengetahuanExercise {
  return {
    id: item.id,
    kind: 'mcq',
    topic: item.topic,
    level: item.level,
    skillId: `pengetahuan:${item.topic}`,
    photoUrl: item.photoUrl,
    photoLabel: item.photoLabel,
    scenarioBadge: item.scenarioBadge,
    promptText: item.promptText,
    answer: item.answer,
    choices: shuffle([item.answer, ...item.distractors], rng),
    hints: item.hints,
    explanation: item.explanation,
  };
}

function fromClassificationPool(
  pool: ClassificationPool,
  itemIdx: number,
  rng: () => number,
): PengetahuanExercise {
  const item = pool.items[itemIdx % pool.items.length];
  return {
    id: `${pool.id}:${item.label.toLowerCase().replace(/\s+/g, '-')}`,
    kind: 'mcq',
    topic: pool.topic,
    level: pool.level,
    skillId: `pengetahuan:${pool.topic}`,
    photoUrl: item.photoUrl,
    photoLabel: item.label,
    scenarioBadge: 'Klasifikasi',
    promptText: pool.promptTemplate.replace('{item}', item.label),
    answer: item.category,
    choices: shuffle(pool.categories, rng),
    hints: [
      `Petunjuk 1: Ciri "${item.label}": ${item.clue}`,
      `Petunjuk 2: Pilih kelompok yang paling sesuai dengan ciri tersebut.`,
    ],
    explanation: `"${item.label}" termasuk ${item.category}. ${item.clue}`,
  };
}

function fromStepSequence(seq: StepSequenceItem, rng: () => number): PengetahuanExercise {
  let shuffled = shuffle(seq.steps, rng);
  if (shuffled.every((s, idx) => s === seq.steps[idx])) {
    shuffled = [seq.steps[1], seq.steps[3], seq.steps[0], seq.steps[2]];
  }
  return {
    id: seq.id,
    kind: 'sequence',
    topic: seq.topic,
    level: seq.level,
    skillId: `pengetahuan:${seq.topic}`,
    photoUrl: seq.photoUrl,
    photoLabel: seq.photoLabel,
    scenarioBadge: `Urutkan Langkah: ${seq.title}`,
    promptText: seq.promptText,
    answer: [...seq.steps],
    choices: shuffled,
    hints: seq.hints,
    explanation: seq.explanation,
  };
}

export function generatePengetahuanRound(options: {
  level: LearningLevel;
  topic: PengetahuanTopic;
  count?: number;
  seed?: number;
}): PengetahuanExercise[] {
  const count = options.count ?? 10;
  const rng = createRng(options.seed ?? Date.now());

  const matchesTopic = (t: PengetahuanTopicKind) =>
    options.topic === 'mixed' ? true : t === options.topic;

  const levelMcqs = CURATED_MCQ_BANK.filter((m) => m.level === options.level && matchesTopic(m.topic));
  const fallbackMcqs = CURATED_MCQ_BANK.filter((m) => matchesTopic(m.topic));
  const levelPools = CLASSIFICATION_POOLS.filter((p) => p.level === options.level && matchesTopic(p.topic));
  const levelSeqs = STEP_SEQUENCES.filter((s) => s.level === options.level && matchesTopic(s.topic));
  const fallbackSeqs = STEP_SEQUENCES.filter((s) => matchesTopic(s.topic));

  const candidates: PengetahuanExercise[] = [];

  for (const mcq of shuffle(levelMcqs, rng)) {
    candidates.push(fromCuratedMcq(mcq, rng));
  }

  for (const pool of shuffle(levelPools, rng)) {
    const indices = shuffle(
      pool.items.map((_, idx) => idx),
      rng,
    ).slice(0, 4);
    for (const idx of indices) {
      candidates.push(fromClassificationPool(pool, idx, rng));
    }
  }

  for (const seq of shuffle(levelSeqs, rng)) {
    candidates.push(fromStepSequence(seq, rng));
  }

  // Top up with cross-level same-topic items if a single narrow topic has fewer than `count` items
  if (candidates.length < count) {
    const existingIds = new Set(candidates.map((c) => c.id));
    for (const mcq of shuffle(fallbackMcqs, rng)) {
      if (!existingIds.has(mcq.id)) {
        candidates.push(fromCuratedMcq(mcq, rng));
        existingIds.add(mcq.id);
      }
      if (candidates.length >= count) break;
    }
    if (candidates.length < count) {
      for (const seq of shuffle(fallbackSeqs, rng)) {
        if (!existingIds.has(seq.id)) {
          candidates.push(fromStepSequence(seq, rng));
          existingIds.add(seq.id);
        }
        if (candidates.length >= count) break;
      }
    }
  }

  return shuffle(candidates, rng).slice(0, count);
}
