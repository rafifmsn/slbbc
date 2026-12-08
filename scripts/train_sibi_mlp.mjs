import { readdirSync, readFileSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const STATIC_SIBI_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y',
];

function loadNpy63(filePath) {
  const buf = readFileSync(filePath);
  if (buf.subarray(0, 6).toString('latin1') !== '\x93NUMPY') {
    throw new Error(`Invalid npy file: ${filePath}`);
  }
  const major = buf[6];
  const headerLen = major === 1 ? buf.readUInt16LE(8) : buf.readUInt32LE(8);
  const headerStart = major === 1 ? 10 : 12;
  const header = buf.subarray(headerStart, headerStart + headerLen).toString('latin1');
  const offset = headerStart + headerLen;
  const out = new Float32Array(63);
  if (header.includes('<f8') || header.includes('float64')) {
    for (let i = 0; i < 63; i++) out[i] = buf.readDoubleLE(offset + i * 8);
  } else if (header.includes('<f4') || header.includes('float32')) {
    for (let i = 0; i < 63; i++) out[i] = buf.readFloatLE(offset + i * 4);
  } else {
    throw new Error(`Unsupported dtype in ${filePath}: ${header}`);
  }
  return out;
}

function normalizeLandmarks(raw63, mirrorX = false) {
  const wx = raw63[0];
  const wy = raw63[1];
  const wz = raw63[2];
  const dx = raw63[27] - wx;
  const dy = raw63[28] - wy;
  const dz = raw63[29] - wz;
  const scale = Math.hypot(dx, dy, dz) || 1;
  const out = new Float32Array(63);
  for (let i = 0; i < 21; i++) {
    const x = (raw63[i * 3] - wx) / scale;
    out[i * 3] = mirrorX ? -x : x;
    out[i * 3 + 1] = (raw63[i * 3 + 1] - wy) / scale;
    out[i * 3 + 2] = (raw63[i * 3 + 2] - wz) / scale;
  }
  return out;
}

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randn(rng) {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

const datasetDir = 'docs/dataset/asl/landmarks';
const rng = createRng(42);
const train = [];
const val = [];
const goldenFixtures = {};

for (let cls = 0; cls < STATIC_SIBI_LETTERS.length; cls++) {
  const letter = STATIC_SIBI_LETTERS[cls];
  const dir = join(datasetDir, letter);
  const files = readdirSync(dir).filter((f) => f.endsWith('.npy')).sort();
  for (let i = files.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [files[i], files[j]] = [files[j], files[i]];
  }
  const split = Math.floor(files.length * 0.85);
  for (let i = 0; i < files.length; i++) {
    const raw = loadNpy63(join(dir, files[i]));
    const norm = normalizeLandmarks(raw, false);
    const normM = normalizeLandmarks(raw, true);
    if (i < split) {
      train.push({ x: norm, y: cls }, { x: normM, y: cls });
    } else {
      val.push({ x: norm, y: cls }, { x: normM, y: cls });
      if (!goldenFixtures[letter]) {
        goldenFixtures[letter] = Array.from(norm, (v) => Number(v.toFixed(4)));
      }
    }
  }
}

console.log(`Loaded ${train.length} train samples and ${val.length} val samples across 24 SIBI classes.`);

const H1 = 48;
const H2 = 32;
const OUT = 24;

function initWeights(inDim, outDim) {
  const arr = new Float32Array(inDim * outDim);
  const scale = Math.sqrt(2 / inDim);
  for (let i = 0; i < arr.length; i++) arr[i] = randn(rng) * scale;
  return arr;
}

const W1 = initWeights(63, H1);
const B1 = new Float32Array(H1);
const W2 = initWeights(H1, H2);
const B2 = new Float32Array(H2);
const W3 = initWeights(H2, OUT);
const B3 = new Float32Array(OUT);

const params = [W1, B1, W2, B2, W3, B3];
const grads = params.map((p) => new Float32Array(p.length));
const adamM = params.map((p) => new Float32Array(p.length));
const adamV = params.map((p) => new Float32Array(p.length));

const z1 = new Float32Array(H1);
const a1 = new Float32Array(H1);
const z2 = new Float32Array(H2);
const a2 = new Float32Array(H2);
const logits = new Float32Array(OUT);
const probs = new Float32Array(OUT);
const dLogits = new Float32Array(OUT);
const dZ2 = new Float32Array(H2);
const dZ1 = new Float32Array(H1);

let step = 0;
const batchSize = 64;
const epochs = 45;
const baseLr = 0.004;

function evalAccuracy(samples) {
  let correct = 0;
  for (let s = 0; s < samples.length; s++) {
    const x = samples[s].x;
    for (let j = 0; j < H1; j++) {
      let sum = B1[j];
      for (let i = 0; i < 63; i++) sum += x[i] * W1[i * H1 + j];
      a1[j] = sum > 0 ? sum : 0;
    }
    for (let j = 0; j < H2; j++) {
      let sum = B2[j];
      for (let i = 0; i < H1; i++) sum += a1[i] * W2[i * H2 + j];
      a2[j] = sum > 0 ? sum : 0;
    }
    let bestIdx = 0;
    let bestVal = -Infinity;
    for (let j = 0; j < OUT; j++) {
      let sum = B3[j];
      for (let i = 0; i < H2; i++) sum += a2[i] * W3[i * OUT + j];
      if (sum > bestVal) {
        bestVal = sum;
        bestIdx = j;
      }
    }
    if (bestIdx === samples[s].y) correct++;
  }
  return correct / samples.length;
}

for (let epoch = 1; epoch <= epochs; epoch++) {
  for (let i = train.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [train[i], train[j]] = [train[j], train[i]];
  }
  const lr = baseLr * (1 - (epoch - 1) / (epochs * 1.4));

  for (let start = 0; start < train.length; start += batchSize) {
    const end = Math.min(start + batchSize, train.length);
    const bs = end - start;
    for (const g of grads) g.fill(0);

    for (let s = start; s < end; s++) {
      const { x, y } = train[s];
      for (let j = 0; j < H1; j++) {
        let sum = B1[j];
        for (let i = 0; i < 63; i++) sum += x[i] * W1[i * H1 + j];
        z1[j] = sum;
        a1[j] = sum > 0 ? sum : 0;
      }
      for (let j = 0; j < H2; j++) {
        let sum = B2[j];
        for (let i = 0; i < H1; i++) sum += a1[i] * W2[i * H2 + j];
        z2[j] = sum;
        a2[j] = sum > 0 ? sum : 0;
      }
      let maxL = -Infinity;
      for (let j = 0; j < OUT; j++) {
        let sum = B3[j];
        for (let i = 0; i < H2; i++) sum += a2[i] * W3[i * OUT + j];
        logits[j] = sum;
        if (sum > maxL) maxL = sum;
      }
      let expSum = 0;
      for (let j = 0; j < OUT; j++) {
        const e = Math.exp(logits[j] - maxL);
        probs[j] = e;
        expSum += e;
      }
      for (let j = 0; j < OUT; j++) {
        dLogits[j] = (probs[j] / expSum - (j === y ? 1 : 0)) / bs;
        grads[5][j] += dLogits[j];
      }
      for (let i = 0; i < H2; i++) {
        const ai = a2[i];
        let back = 0;
        for (let j = 0; j < OUT; j++) {
          grads[4][i * OUT + j] += ai * dLogits[j];
          back += W3[i * OUT + j] * dLogits[j];
        }
        dZ2[i] = z2[i] > 0 ? back : 0;
        grads[3][i] += dZ2[i];
      }
      for (let i = 0; i < H1; i++) {
        const ai = a1[i];
        let back = 0;
        for (let j = 0; j < H2; j++) {
          grads[2][i * H2 + j] += ai * dZ2[j];
          back += W2[i * H2 + j] * dZ2[j];
        }
        dZ1[i] = z1[i] > 0 ? back : 0;
        grads[1][i] += dZ1[i];
      }
      for (let i = 0; i < 63; i++) {
        const xi = x[i];
        for (let j = 0; j < H1; j++) {
          grads[0][i * H1 + j] += xi * dZ1[j];
        }
      }
    }

    step++;
    const b1Corr = 1 - Math.pow(0.9, step);
    const b2Corr = 1 - Math.pow(0.999, step);
    for (let pIdx = 0; pIdx < params.length; pIdx++) {
      const p = params[pIdx];
      const g = grads[pIdx];
      const m = adamM[pIdx];
      const v = adamV[pIdx];
      const isWeight = pIdx % 2 === 0;
      for (let i = 0; i < p.length; i++) {
        const gi = isWeight ? g[i] + 1e-4 * p[i] : g[i];
        m[i] = 0.9 * m[i] + 0.1 * gi;
        v[i] = 0.999 * v[i] + 0.001 * gi * gi;
        p[i] -= (lr * (m[i] / b1Corr)) / (Math.sqrt(v[i] / b2Corr) + 1e-8);
      }
    }
  }

  if (epoch % 9 === 0 || epoch === epochs) {
    console.log(`Epoch ${String(epoch).padStart(2, '0')} | val_acc=${(evalAccuracy(val) * 100).toFixed(2)}%`);
  }
}

const roundArr = (arr) => Array.from(arr, (x) => Math.round(x * 10000) / 10000);
const payload = {
  version: 1,
  letters: STATIC_SIBI_LETTERS,
  layers: [
    { in: 63, out: H1, activation: 'relu', w: roundArr(W1), b: roundArr(B1) },
    { in: H1, out: H2, activation: 'relu', w: roundArr(W2), b: roundArr(B2) },
    { in: H2, out: OUT, activation: 'softmax', w: roundArr(W3), b: roundArr(B3) },
  ],
};

mkdirSync('public/models', { recursive: true });
writeFileSync('public/models/sibi-mlp.json', JSON.stringify(payload));
const sizeKb = (statSync('public/models/sibi-mlp.json').size / 1024).toFixed(1);
console.log(`Exported public/models/sibi-mlp.json (${sizeKb} KB)`);

mkdirSync('tests/ml/fixtures', { recursive: true });
writeFileSync(
  'tests/ml/fixtures/sibi-golden.json',
  JSON.stringify({
    A: goldenFixtures.A,
    B: goldenFixtures.B,
    C: goldenFixtures.C,
    L: goldenFixtures.L,
    S: goldenFixtures.S,
  }),
);
console.log('Exported tests/ml/fixtures/sibi-golden.json');
