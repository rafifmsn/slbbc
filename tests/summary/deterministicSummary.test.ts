import { describe, it, expect } from 'vitest';
import { buildDeterministicSummary } from '../../src/lib/literacy/summary';
import type { AnswerOutcome } from '../../src/lib/literacy/types';

describe('buildDeterministicSummary', () => {
  it('computes accurate counts, weak skill ranking, and badge thresholds', () => {
    const outcomes: AnswerOutcome[] = [
      { exerciseId: '1', skillId: 'spelling:buah', correct: true, hintsUsed: 0, skipped: false, userAnswer: 'apel' },
      { exerciseId: '2', skillId: 'spok:grade3', correct: false, hintsUsed: 1, skipped: false, userAnswer: 'salah' },
      { exerciseId: '3', skillId: 'spok:grade3', correct: false, hintsUsed: 0, skipped: true, userAnswer: '' },
      { exerciseId: '4', skillId: 'eyd:imbuhan', correct: true, hintsUsed: 1, skipped: false, userAnswer: 'menyapu' },
      { exerciseId: '5', skillId: 'vocab:hewan', correct: true, hintsUsed: 0, skipped: false, userAnswer: 'kucing' },
    ];

    const summary = buildDeterministicSummary(outcomes, 'sesi-test');
    expect(summary.sessionId).toBe('sesi-test');
    expect(summary.correctCount).toBe(3);
    expect(summary.totalCount).toBe(5);
    expect(summary.accuracyPercent).toBe(60);
    expect(summary.hintsUsed).toBe(2);
    expect(summary.skippedCount).toBe(1);
    expect(summary.weakSkills[0]).toBe('spok:grade3');
    expect(summary.encouragementBadge).toBe('semangat_hebat');
  });

  it('assigns bintang_emas at >=80% and terus_berlatih below 50%', () => {
    const high = buildDeterministicSummary([
      { exerciseId: '1', skillId: 'a', correct: true, hintsUsed: 0, skipped: false, userAnswer: 'x' },
      { exerciseId: '2', skillId: 'b', correct: true, hintsUsed: 0, skipped: false, userAnswer: 'y' },
    ]);
    expect(high.encouragementBadge).toBe('bintang_emas');

    const low = buildDeterministicSummary([
      { exerciseId: '1', skillId: 'a', correct: false, hintsUsed: 0, skipped: true, userAnswer: '' },
      { exerciseId: '2', skillId: 'b', correct: false, hintsUsed: 0, skipped: false, userAnswer: 'z' },
    ]);
    expect(low.encouragementBadge).toBe('terus_berlatih');
  });
});
