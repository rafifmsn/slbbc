import { describe, it, expect, beforeEach } from 'vitest';
import { generateRound } from '../../src/lib/literacy/generator';
import { WORD_BANK } from '../../src/data/literacy/words';
import { SPOK_GRAPHS } from '../../src/data/literacy/spok';
import { EYD_PAIRS } from '../../src/data/literacy/eyd';
import { MORPHOLOGY_ROOTS } from '../../src/lib/literacy/morphology';

describe('Combinatorial Literacy Generator', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('generates deterministic sessions for the same seed and has zero duplicate IDs or symbols per round', () => {
    window.localStorage.clear();
    const roundA = generateRound({ mode: 'mixed', mastery: {}, count: 10, seed: 42 });
    window.localStorage.clear();
    const roundB = generateRound({ mode: 'mixed', mastery: {}, count: 10, seed: 42 });

    expect(roundA).toHaveLength(10);
    expect(roundA).toEqual(roundB);

    const uniqueIds = new Set(roundA.map((item) => item.id));
    expect(uniqueIds.size).toBe(10);

    const symbols = roundA.map((item) => item.photoUrl).filter(Boolean);
    expect(new Set(symbols).size).toBe(symbols.length);
  });

  it('produces broad combinatorial variety across 50 generated sessions', () => {
    const seenIds = new Set<string>();

    for (let seed = 1; seed <= 50; seed++) {
      const session = generateRound({ mode: 'mixed', mastery: {}, count: 10, seed: seed * 1337 });
      expect(session).toHaveLength(10);
      for (const item of session) {
        seenIds.add(item.id);
      }
    }

    expect(seenIds.size).toBeGreaterThanOrEqual(250);
  });

  it('has combinatorial capacity exceeding 3,000 unique exercises across static banks', () => {
    const spellingCapacity = WORD_BANK.reduce((acc, w) => acc + Math.max(2, w.word.length), 0);
    const affixCapacity = MORPHOLOGY_ROOTS.reduce((acc, r) => acc + r.prefixes.length, 0);
    const spokCapacity = SPOK_GRAPHS.reduce(
      (acc, g) => acc + g.subjects.length * g.verbs.length * g.objects.length * g.complements.length * 2,
      0,
    );
    const eydCapacity = EYD_PAIRS.length * 2;
    const vocabCapacity = WORD_BANK.length * 2;

    expect(spellingCapacity + affixCapacity + spokCapacity + eydCapacity + vocabCapacity).toBeGreaterThan(3000);
  });
});
