import { describe, it, expect } from 'vitest';
import { extractSibiFeatures, normalizeLandmarks, SIBI_FEATURE_DIM } from '../../src/lib/sibi/normalizeLandmarks';
import type { Landmark3D } from '../../src/lib/sibi/types';

function makeSampleHand(scale: number = 1, offset: Landmark3D = { x: 0.2, y: 0.3, z: -0.1 }): Landmark3D[] {
  return Array.from({ length: 21 }, (_, idx) => ({
    x: offset.x + idx * 0.02 * scale,
    y: offset.y - idx * 0.03 * scale,
    z: offset.z + idx * 0.005 * scale,
  }));
}

describe('normalizeLandmarks', () => {
  it('maps wrist landmark[0] to (0, 0, 0)', () => {
    const out = normalizeLandmarks(makeSampleHand(1));
    expect(out).toHaveLength(63);
    expect(out[0]).toBeCloseTo(0, 6);
    expect(out[1]).toBeCloseTo(0, 6);
    expect(out[2]).toBeCloseTo(0, 6);
  });

  it('is invariant under uniform 2x and 0.5x scaling and translation', () => {
    const base = normalizeLandmarks(makeSampleHand(1, { x: 0.1, y: 0.2, z: 0 }));
    const scaled2x = normalizeLandmarks(makeSampleHand(2, { x: 0.6, y: 0.8, z: -0.4 }));
    const scaledHalf = normalizeLandmarks(makeSampleHand(0.5, { x: -0.2, y: 0.5, z: 0.2 }));

    for (let i = 0; i < 63; i++) {
      expect(scaled2x[i]).toBeCloseTo(base[i], 4);
      expect(scaledHalf[i]).toBeCloseTo(base[i], 4);
    }
  });

  it('rejects landmark arrays with length !== 21', () => {
    expect(() => normalizeLandmarks([])).toThrow(/21/);
    expect(() => normalizeLandmarks(makeSampleHand(1).slice(0, 20))).toThrow(/21/);
  });

  it('extractSibiFeatures returns 88 rotation-invariant angle and distance features', () => {
    const base = makeSampleHand(1);
    const theta = 0.4;
    const rotated = base.map((pt) => ({
      x: pt.x * Math.cos(theta) - pt.y * Math.sin(theta),
      y: pt.x * Math.sin(theta) + pt.y * Math.cos(theta),
      z: pt.z,
    }));

    const fBase = extractSibiFeatures(normalizeLandmarks(base));
    const fRot = extractSibiFeatures(normalizeLandmarks(rotated));

    expect(fBase).toHaveLength(SIBI_FEATURE_DIM);
    for (let i = 63; i < SIBI_FEATURE_DIM; i++) {
      expect(fRot[i]).toBeCloseTo(fBase[i], 4);
    }
  });
});
