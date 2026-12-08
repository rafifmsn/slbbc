import type { Landmark3D } from './types';

const JOINT_TRIPLETS: ReadonlyArray<[number, number, number]> = [
  [0, 1, 2], [1, 2, 3], [2, 3, 4],
  [0, 5, 6], [5, 6, 7], [6, 7, 8],
  [0, 9, 10], [9, 10, 11], [10, 11, 12],
  [0, 13, 14], [13, 14, 15], [14, 15, 16],
  [0, 17, 18], [17, 18, 19], [18, 19, 20],
];

const DISTANCE_PAIRS: ReadonlyArray<[number, number]> = [
  [4, 8], [4, 12], [4, 16], [4, 20],
  [4, 10],
  [8, 12], [12, 16], [16, 20],
  [8, 0], [20, 0],
];

export const SIBI_FEATURE_DIM = 88;

export function normalizeLandmarks(raw: Landmark3D[], aspectRatio: number = 1): Float32Array {
  if (!Array.isArray(raw) || raw.length !== 21) {
    throw new Error(`Expected exactly 21 hand landmarks, received ${Array.isArray(raw) ? raw.length : 0}`);
  }

  const safeAspect = Number.isFinite(aspectRatio) && aspectRatio > 0.1 ? aspectRatio : 1;
  const wrist = raw[0];
  const middleMcp = raw[9];
  const dx = (middleMcp.x - wrist.x) * safeAspect;
  const dy = middleMcp.y - wrist.y;
  const dz = (middleMcp.z - wrist.z) * safeAspect;
  const scale = Math.hypot(dx, dy, dz);
  const safeScale = scale > 1e-6 ? scale : 1;

  const normalized = new Float32Array(63);
  for (let i = 0; i < 21; i++) {
    const pt = raw[i];
    normalized[i * 3] = ((pt.x - wrist.x) * safeAspect) / safeScale;
    normalized[i * 3 + 1] = (pt.y - wrist.y) / safeScale;
    normalized[i * 3 + 2] = ((pt.z - wrist.z) * safeAspect) / safeScale;
  }

  return normalized;
}

export function extractSibiFeatures(normalized63: Float32Array): Float32Array {
  if (normalized63.length !== 63) {
    throw new Error(`Expected 63 normalized landmark values, received ${normalized63.length}`);
  }

  const out = new Float32Array(SIBI_FEATURE_DIM);
  out.set(normalized63, 0);

  let offset = 63;
  for (const [a, b, c] of JOINT_TRIPLETS) {
    const v1x = normalized63[b * 3] - normalized63[a * 3];
    const v1y = normalized63[b * 3 + 1] - normalized63[a * 3 + 1];
    const v1z = normalized63[b * 3 + 2] - normalized63[a * 3 + 2];

    const v2x = normalized63[c * 3] - normalized63[b * 3];
    const v2y = normalized63[c * 3 + 1] - normalized63[b * 3 + 1];
    const v2z = normalized63[c * 3 + 2] - normalized63[b * 3 + 2];

    const denom = Math.hypot(v1x, v1y, v1z) * Math.hypot(v2x, v2y, v2z);
    const cos = denom > 1e-6 ? (v1x * v2x + v1y * v2y + v1z * v2z) / denom : 0;
    out[offset++] = Math.max(-1, Math.min(1, cos));
  }

  for (const [a, b] of DISTANCE_PAIRS) {
    const dx = normalized63[b * 3] - normalized63[a * 3];
    const dy = normalized63[b * 3 + 1] - normalized63[a * 3 + 1];
    const dz = normalized63[b * 3 + 2] - normalized63[a * 3 + 2];
    out[offset++] = Math.hypot(dx, dy, dz);
  }

  return out;
}
