import { describe, it, expect, beforeEach } from 'vitest';
import {
  MASTERY_STORAGE_KEY,
  getSkillPriority,
  loadMasteryMap,
  updateMastery,
} from '../../src/lib/literacy/bkt';
import { generateRound } from '../../src/lib/literacy/generator';
import type { MasteryRecord } from '../../src/lib/literacy/types';

describe('BKT & Leitner Mastery Engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('increases mastery probability and box level on first-try correct answers', () => {
    const now = '2026-12-07T10:00:00.000Z';
    const first = updateMastery(
      undefined,
      {
        exerciseId: 'spell:obj-apel:v0',
        skillId: 'spelling:buah',
        correct: true,
        hintsUsed: 0,
        skipped: false,
        userAnswer: 'apel',
      },
      now,
    );

    expect(first.masteryProb).toBeGreaterThan(0.5);
    expect(first.boxLevel).toBe(2);
    expect(first.attempts).toBe(1);
  });

  it('penalizes hints and skips compared to clean correct answers', () => {
    const now = '2026-12-07T10:00:00.000Z';
    const clean = updateMastery(
      undefined,
      {
        exerciseId: 'e1',
        skillId: 'eyd:kata_baku',
        correct: true,
        hintsUsed: 0,
        skipped: false,
        userAnswer: 'praktik',
      },
      now,
    );
    const hinted = updateMastery(
      undefined,
      {
        exerciseId: 'e1',
        skillId: 'eyd:kata_baku',
        correct: true,
        hintsUsed: 2,
        skipped: false,
        userAnswer: 'praktik',
      },
      now,
    );
    const skipped = updateMastery(
      clean,
      {
        exerciseId: 'e2',
        skillId: 'eyd:kata_baku',
        correct: false,
        hintsUsed: 0,
        skipped: true,
        userAnswer: '',
      },
      now,
    );

    expect(clean.masteryProb).toBeGreaterThan(hinted.masteryProb);
    expect(skipped.masteryProb).toBeLessThan(clean.masteryProb);
    expect(skipped.boxLevel).toBe(1);
  });

  it('prioritizes low-mastery skills over mastered skills with bounded BKT injection', () => {
    const now = '2026-12-07T10:00:00.000Z';
    const mastery: Record<string, MasteryRecord> = {
      'spell:mb-apel': {
        skillId: 'spell:mb-apel',
        masteryProb: 0.08,
        boxLevel: 1,
        nextReviewIso: '2026-12-07T08:00:00.000Z',
        attempts: 3,
      },
      'spell:mb-pisang': {
        skillId: 'spell:mb-pisang',
        masteryProb: 0.96,
        boxLevel: 5,
        nextReviewIso: '2026-12-20T08:00:00.000Z',
        attempts: 5,
      },
    };

    expect(getSkillPriority(mastery['spell:mb-apel'], now)).toBeGreaterThan(
      getSkillPriority(mastery['spell:mb-pisang'], now),
    );

    window.localStorage.clear();
    const round = generateRound({
      mode: 'masked_spelling',
      mastery,
      count: 10,
      seed: 42,
    });
    expect(round).toHaveLength(10);
    const weakHits = round.filter((item) => item.skillId === 'spell:mb-apel').length;
    expect(weakHits).toBeGreaterThanOrEqual(1);
    expect(weakHits).toBeLessThanOrEqual(3);
  });

  it('recovers cleanly from corrupted localStorage JSON without throwing', () => {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, '{corrupted-json');
    expect(loadMasteryMap()).toEqual({});
  });
});
