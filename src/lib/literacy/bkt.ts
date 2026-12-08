import type { AnswerOutcome, MasteryRecord } from './types';

export const MASTERY_STORAGE_KEY = 'slbbc:v2:bahasa:mastery';
export const RECENT_STORAGE_KEY = 'slbbc:v2:bahasa:recent';
export const DECK_STORAGE_KEY = 'slbbc:v2:bahasa:deck';
export const HUB_PREFS_STORAGE_KEY = 'slbbc:v2:hub:prefs';

const P_INIT = 0.25;
const P_TRANSIT = 0.2;
const P_SLIP = 0.1;
const P_GUESS = 0.2;

const LEITNER_INTERVAL_HOURS = [0, 4, 24, 72, 168, 336];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function updateMastery(
  prev: MasteryRecord | undefined,
  outcome: AnswerOutcome,
  nowIso: string,
): MasteryRecord {
  const prior = prev ? clamp(prev.masteryProb, 0.05, 0.99) : P_INIT;
  const prevBox = prev ? prev.boxLevel : 1;
  const attempts = (prev ? prev.attempts : 0) + 1;

  const isCleanCorrect = outcome.correct && !outcome.skipped && outcome.hintsUsed === 0;
  const isAssistedCorrect = outcome.correct && !outcome.skipped && outcome.hintsUsed > 0;

  let posterior: number;
  if (isCleanCorrect) {
    const num = prior * (1 - P_SLIP);
    const den = num + (1 - prior) * P_GUESS;
    posterior = num / den;
  } else if (isAssistedCorrect) {
    const num = prior * (1 - P_SLIP * 2);
    const den = num + (1 - prior) * (P_GUESS + 0.15);
    posterior = (prior + num / den) / 2;
  } else {
    const num = prior * P_SLIP;
    const den = num + (1 - prior) * (1 - P_GUESS);
    posterior = num / den;
  }

  let nextProb: number;
  if (isCleanCorrect) {
    nextProb = posterior + (1 - posterior) * P_TRANSIT;
  } else if (isAssistedCorrect) {
    nextProb = posterior + (1 - posterior) * (P_TRANSIT * 0.35);
  } else {
    nextProb = posterior;
  }

  nextProb = Number(clamp(nextProb, 0.05, 0.99).toFixed(4));

  let boxLevel: number;
  if (isCleanCorrect) {
    boxLevel = Math.min(5, prevBox + 1);
  } else if (isAssistedCorrect) {
    boxLevel = prevBox;
  } else {
    boxLevel = 1;
  }

  const nowMs = Date.parse(nowIso);
  const baseMs = Number.isNaN(nowMs) ? Date.now() : nowMs;
  const intervalHours = LEITNER_INTERVAL_HOURS[boxLevel] ?? 24;
  const nextReviewIso = new Date(baseMs + intervalHours * 3600 * 1000).toISOString();

  return {
    skillId: outcome.skillId,
    masteryProb: nextProb,
    boxLevel,
    nextReviewIso,
    attempts,
  };
}

export function getSkillPriority(record: MasteryRecord | undefined, nowIso: string): number {
  if (!record) return 0.65;
  const nowMs = Date.parse(nowIso);
  const reviewMs = Date.parse(record.nextReviewIso);
  const isDue = !Number.isNaN(nowMs) && !Number.isNaN(reviewMs) && reviewMs <= nowMs;
  const weakness = 1 - record.masteryProb;
  return weakness + (isDue ? 0.35 : 0);
}

export function loadMasteryMap(): Record<string, MasteryRecord> {
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, MasteryRecord> = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (val && typeof val === 'object') {
        const rec = val as Partial<MasteryRecord>;
        if (
          typeof rec.skillId === 'string' &&
          typeof rec.masteryProb === 'number' &&
          typeof rec.boxLevel === 'number' &&
          typeof rec.nextReviewIso === 'string' &&
          typeof rec.attempts === 'number'
        ) {
          clean[key] = rec as MasteryRecord;
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveMasteryMap(mastery: Record<string, MasteryRecord>): void {
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(mastery));
  } catch {
    // Gracefully fall back to in-memory mastery if storage is full or restricted.
  }
}
