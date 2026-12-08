export const STATIC_SIBI_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y',
] as const;

export type StaticSibiLetter = (typeof STATIC_SIBI_LETTERS)[number];

export interface Landmark3D {
  x: number;
  y: number;
  z: number;
}

export interface SibiPrediction {
  letter: StaticSibiLetter;
  confidence: number;
  stableMs: number;
}

export interface MlpLayer {
  in: number;
  out: number;
  activation: 'relu' | 'softmax';
  w: number[];
  b: number[];
}

export interface SibiMlpWeights {
  version: number;
  letters: readonly StaticSibiLetter[];
  layers: MlpLayer[];
}
