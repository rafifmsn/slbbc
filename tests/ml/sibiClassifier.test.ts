import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { classifyStaticSibi, setSibiWeights } from '../../src/lib/sibi/classifier';
import { STATIC_SIBI_LETTERS, type SibiMlpWeights } from '../../src/lib/sibi/types';

let golden: Record<string, number[]> = {};

describe('classifyStaticSibi', () => {
  beforeAll(() => {
    const weightsPath = resolve(process.cwd(), 'public/models/sibi-mlp.json');
    const weights = JSON.parse(readFileSync(weightsPath, 'utf-8')) as SibiMlpWeights;
    setSibiWeights(weights);

    const fixturePath = resolve(process.cwd(), 'tests/ml/fixtures/sibi-golden.json');
    golden = JSON.parse(readFileSync(fixturePath, 'utf-8')) as Record<string, number[]>;
  });

  it('returns the expected static SIBI letter with confidence in [0, 1] on golden vectors', () => {
    for (const [expectedLetter, vec] of Object.entries(golden)) {
      const pred = classifyStaticSibi(new Float32Array(vec), 0.75);
      expect(pred, `Expected prediction for ${expectedLetter}`).not.toBeNull();
      expect(pred?.letter).toBe(expectedLetter);
      expect(STATIC_SIBI_LETTERS).toContain(pred?.letter);
      expect(pred?.confidence).toBeGreaterThanOrEqual(0.75);
      expect(pred?.confidence).toBeLessThanOrEqual(1);
    }
  });

  it('returns null when confidence is below threshold', () => {
    const zeros = new Float32Array(63);
    const pred = classifyStaticSibi(zeros, 0.9999);
    expect(pred).toBeNull();
  });
});
