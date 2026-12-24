interface PiperVoiceConfig {
  audio: { sample_rate: number };
  espeak: { voice: string };
  num_speakers?: number;
  speaker_id_map?: Record<string, number>;
  inference: {
    noise_scale: number;
    length_scale: number;
    noise_w: number;
  };
}

interface OrtTensorLike {
  data: Float32Array;
}

interface OrtSessionLike {
  run(feeds: Record<string, unknown>): Promise<Record<string, OrtTensorLike>>;
}

interface OrtModuleLike {
  env: {
    wasm: {
      wasmPaths: string;
      numThreads: number;
    };
  };
  Tensor: new (type: string, data: BigInt64Array | Float32Array, dims?: number[]) => unknown;
  InferenceSession: {
    create(buffer: ArrayBuffer, options?: Record<string, unknown>): Promise<OrtSessionLike>;
  };
}

interface PiperPhonemizeModuleLike {
  createPiperPhonemize(options: {
    print: (line: string) => void;
    printErr: (line: string) => void;
    locateFile: (filename: string) => string;
    wasmBinary?: ArrayBuffer;
    getPreloadedPackage?: (name: string, size: number) => ArrayBuffer;
  }): Promise<{ callMain(args: string[]): void }>;
}

const PIPER_BASE = '/vendor/piper';
const PIPER_CACHE_NAME = 'slbbc-piper-v1';
const MODEL_URL = `${PIPER_BASE}/id_ID-news_tts-medium-q8.onnx`;
const CONFIG_URL = `${PIPER_BASE}/id_ID-news_tts-medium-q8.onnx.json`;
const PHONEMIZE_JS_URL = `${PIPER_BASE}/piper_phonemize.mjs`;
const PHONEMIZE_WASM_URL = `${PIPER_BASE}/piper_phonemize.wasm`;
const PHONEMIZE_DATA_URL = `${PIPER_BASE}/piper_phonemize.data`;
const ORT_JS_URL = `${PIPER_BASE}/ort.wasm.min.mjs`;

const MAX_AUDIO_CACHE = 24;

let initPromise: Promise<{
  ort: OrtModuleLike;
  session: OrtSessionLike;
  phonemizer: PiperPhonemizeModuleLike;
  phonemizeWasm: ArrayBuffer;
  phonemizeData: ArrayBuffer;
  config: PiperVoiceConfig;
}> | null = null;

const audioChunksCache = new Map<string, Blob[]>();

async function fetchCachedResponse(url: string): Promise<Response> {
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(PIPER_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) return cached;
      const fresh = await fetch(url);
      if (fresh.ok) {
        await cache.put(url, fresh.clone()).catch(() => undefined);
      }
      return fresh;
    } catch {
      // Fall through to plain fetch if Cache API is blocked in private mode
    }
  }
  return fetch(url);
}

export function pcmToWavBuffer(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const numChannels = 1;
  const headerSize = 44;
  const buffer = new ArrayBuffer(headerSize + samples.length * 2);
  const view = new DataView(buffer);

  view.setUint32(0, 0x46464952, true); // "RIFF"
  view.setUint32(4, buffer.byteLength - 8, true);
  view.setUint32(8, 0x45564157, true); // "WAVE"
  view.setUint32(12, 0x20746d66, true); // "fmt "
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  view.setUint32(36, 0x61746164, true); // "data"
  view.setUint32(40, samples.length * 2, true);

  let offset = headerSize;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
    offset += 2;
  }

  return buffer;
}

export function isPiperSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof WebAssembly !== 'undefined' &&
    typeof BigInt64Array !== 'undefined' &&
    typeof Audio !== 'undefined'
  );
}

async function ensurePiperReady() {
  if (!initPromise) {
    initPromise = (async () => {
      const [ortMod, phonemizerMod, configRes, modelRes, phonemizeWasmRes, phonemizeDataRes] =
        await Promise.all([
          import(/* @vite-ignore */ ORT_JS_URL) as Promise<OrtModuleLike & { default?: OrtModuleLike }>,
          import(/* @vite-ignore */ PHONEMIZE_JS_URL) as Promise<PiperPhonemizeModuleLike>,
          fetchCachedResponse(CONFIG_URL),
          fetchCachedResponse(MODEL_URL),
          fetchCachedResponse(PHONEMIZE_WASM_URL),
          fetchCachedResponse(PHONEMIZE_DATA_URL),
        ]);

      if (!configRes.ok) throw new Error(`Gagal memuat konfigurasi Piper (${configRes.status})`);
      if (!modelRes.ok) throw new Error(`Gagal memuat model Piper (${modelRes.status})`);
      if (!phonemizeWasmRes.ok) throw new Error(`Gagal memuat phonemizer WASM (${phonemizeWasmRes.status})`);
      if (!phonemizeDataRes.ok) throw new Error(`Gagal memuat data bahasa Piper (${phonemizeDataRes.status})`);

      const ort: OrtModuleLike = ortMod.InferenceSession ? ortMod : (ortMod.default as OrtModuleLike);
      ort.env.wasm.wasmPaths = `${PIPER_BASE}/`;
      ort.env.wasm.numThreads = 1;

      const [config, modelBuffer, phonemizeWasm, phonemizeData] = await Promise.all([
        configRes.json() as Promise<PiperVoiceConfig>,
        modelRes.arrayBuffer(),
        phonemizeWasmRes.arrayBuffer(),
        phonemizeDataRes.arrayBuffer(),
      ]);

      const session = await ort.InferenceSession.create(modelBuffer, {
        executionProviders: ['wasm'],
      });

      return { ort, session, phonemizer: phonemizerMod, phonemizeWasm, phonemizeData, config };
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function phonemizeSentences(
  phonemizer: PiperPhonemizeModuleLike,
  phonemizeWasm: ArrayBuffer,
  phonemizeData: ArrayBuffer,
  voice: string,
  text: string,
): Promise<number[][]> {
  const sentences: number[][] = [];
  const instance = await phonemizer.createPiperPhonemize({
    wasmBinary: phonemizeWasm,
    getPreloadedPackage: () => phonemizeData,
    print: (line: string) => {
      try {
        const parsed = JSON.parse(line) as { phoneme_ids?: number[] };
        if (Array.isArray(parsed.phoneme_ids) && parsed.phoneme_ids.length > 0) {
          sentences.push(parsed.phoneme_ids);
        }
      } catch {
        // Ignore non-JSON log lines from espeak
      }
    },
    printErr: () => {
      // Ignore stderr diagnostics from espeak-ng
    },
    locateFile: (filename: string) => {
      if (filename.endsWith('.wasm')) return PHONEMIZE_WASM_URL;
      if (filename.endsWith('.data')) return PHONEMIZE_DATA_URL;
      return `${PIPER_BASE}/${filename}`;
    },
  });

  instance.callMain([
    '-l',
    voice,
    '--input',
    JSON.stringify([{ text: text.trim() }]),
    '--espeak_data',
    '/espeak-ng-data',
  ]);

  return sentences;
}

export async function* streamIndonesianWavChunks(
  text: string,
  isCancelled: () => boolean,
): AsyncGenerator<Blob, void, void> {
  const key = text.trim();
  const cached = audioChunksCache.get(key);
  if (cached && cached.length > 0) {
    for (const chunk of cached) {
      if (isCancelled()) return;
      yield chunk;
    }
    return;
  }

  const { ort, session, phonemizer, phonemizeWasm, phonemizeData, config } =
    await ensurePiperReady();
  if (isCancelled()) return;

  const sentencePhonemes = await phonemizeSentences(
    phonemizer,
    phonemizeWasm,
    phonemizeData,
    config.espeak.voice || 'id',
    key,
  );
  if (sentencePhonemes.length === 0) {
    throw new Error('Tidak ada fonem yang dihasilkan dari teks.');
  }

  const sampleRate = config.audio.sample_rate || 22050;
  const scales = new ort.Tensor(
    'float32',
    new Float32Array([
      config.inference.noise_scale ?? 0.667,
      config.inference.length_scale ?? 1.0,
      config.inference.noise_w ?? 0.8,
    ]),
    [3],
  );

  const hasMultiSpeaker =
    (config.num_speakers ?? 1) > 1 &&
    Boolean(config.speaker_id_map && Object.keys(config.speaker_id_map).length > 0);

  const generatedChunks: Blob[] = [];

  for (const phonemeIds of sentencePhonemes) {
    if (isCancelled()) return;
    const input = new ort.Tensor(
      'int64',
      BigInt64Array.from(phonemeIds, (id) => BigInt(id)),
      [1, phonemeIds.length],
    );
    const inputLengths = new ort.Tensor(
      'int64',
      new BigInt64Array([BigInt(phonemeIds.length)]),
      [1],
    );
    const feeds: Record<string, unknown> = {
      input,
      input_lengths: inputLengths,
      scales,
    };
    if (hasMultiSpeaker) {
      feeds.sid = new ort.Tensor('int64', new BigInt64Array([0n]), [1]);
    }

    const outputs = await session.run(feeds);
    if (isCancelled()) return;
    const outTensor = outputs.output ?? Object.values(outputs)[0];
    if (outTensor?.data?.length) {
      const blob = new Blob([pcmToWavBuffer(outTensor.data, sampleRate)], { type: 'audio/wav' });
      generatedChunks.push(blob);
      yield blob;
    }
  }

  if (generatedChunks.length > 0 && !isCancelled()) {
    if (audioChunksCache.size >= MAX_AUDIO_CACHE) {
      const oldestKey = audioChunksCache.keys().next().value;
      if (oldestKey) audioChunksCache.delete(oldestKey);
    }
    audioChunksCache.set(key, generatedChunks);
  }
}
