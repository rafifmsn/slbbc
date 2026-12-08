import { extractSibiFeatures, SIBI_FEATURE_DIM } from './normalizeLandmarks';
import { STATIC_SIBI_LETTERS, type SibiMlpWeights, type SibiPrediction, type StaticSibiLetter } from './types';

export const DEFAULT_CONFIDENCE_THRESHOLD = 0.75;

let cachedWeights: SibiMlpWeights | null = null;

export function setSibiWeights(weights: SibiMlpWeights | null): void {
  cachedWeights = weights;
}

export function getSibiWeights(): SibiMlpWeights | null {
  return cachedWeights;
}

export async function loadSibiWeights(modelUrl: string = '/models/sibi-mlp.json'): Promise<SibiMlpWeights> {
  if (cachedWeights) return cachedWeights;
  const res = await fetch(modelUrl);
  if (!res.ok) {
    throw new Error(`Gagal memuat model SIBI (${res.status})`);
  }
  const data = (await res.json()) as SibiMlpWeights;
  cachedWeights = data;
  return data;
}

export function classifyStaticSibi(
  normalized: Float32Array,
  minConfidence: number = DEFAULT_CONFIDENCE_THRESHOLD,
  weights: SibiMlpWeights | null = cachedWeights,
): SibiPrediction | null {
  if (!weights || weights.layers.length === 0) {
    return null;
  }

  const expectedIn = weights.layers[0].in;
  let current: Float32Array;
  if (expectedIn === SIBI_FEATURE_DIM && normalized.length === 63) {
    current = extractSibiFeatures(normalized);
  } else if (normalized.length === expectedIn) {
    current = normalized;
  } else {
    return null;
  }
  for (const layer of weights.layers) {
    const next = new Float32Array(layer.out);
    for (let j = 0; j < layer.out; j++) {
      let sum = layer.b[j];
      for (let i = 0; i < layer.in; i++) {
        sum += current[i] * layer.w[i * layer.out + j];
      }
      if (layer.activation === 'relu') {
        next[j] = sum > 0 ? sum : 0;
      } else {
        next[j] = sum;
      }
    }

    if (layer.activation === 'softmax') {
      let maxVal = -Infinity;
      for (let j = 0; j < next.length; j++) {
        if (next[j] > maxVal) maxVal = next[j];
      }
      let expSum = 0;
      for (let j = 0; j < next.length; j++) {
        next[j] = Math.exp(next[j] - maxVal);
        expSum += next[j];
      }
      if (expSum > 0) {
        for (let j = 0; j < next.length; j++) {
          next[j] /= expSum;
        }
      }
    }
    current = next;
  }

  let bestIdx = 0;
  let bestProb = -1;
  for (let i = 0; i < current.length; i++) {
    if (current[i] > bestProb) {
      bestProb = current[i];
      bestIdx = i;
    }
  }

  if (bestProb < minConfidence) {
    return null;
  }

  const letters = weights.letters.length === current.length ? weights.letters : STATIC_SIBI_LETTERS;
  const letter = letters[bestIdx] as StaticSibiLetter | undefined;
  if (!letter) return null;

  return {
    letter,
    confidence: Number(bestProb.toFixed(4)),
    stableMs: 0,
  };
}
