import { useEffect, useRef, useState } from 'react';
import { TactileButton } from '../ui/TactileButton';
import { normalizeLandmarks } from '../../lib/sibi/normalizeLandmarks';
import { classifyStaticSibi, loadSibiWeights } from '../../lib/sibi/classifier';
import type { Landmark3D, StaticSibiLetter } from '../../lib/sibi/types';

export interface SibiCameraPanelProps {
  targetLetter?: string;
  onLetterCommit: (letter: StaticSibiLetter) => void;
  onFallbackToKeyboard: (reason?: string) => void;
}

const DWELL_MS = 700;
const NO_HAND_HINT_MS = 5000;
const LIVE_CONFIDENCE_THRESHOLD = 0.5;

const HAND_CONNECTIONS: ReadonlyArray<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

interface MediaPipeHandResult {
  landmarks?: Landmark3D[][];
}

interface HandLandmarkerLike {
  detectForVideo(video: HTMLVideoElement, timestampMs: number): MediaPipeHandResult;
  close(): void;
}

async function loadMediaPipeLandmarker(): Promise<HandLandmarkerLike> {
  const visionUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/+esm';
  const vision = (await import(/* @vite-ignore */ visionUrl)) as {
    FilesetResolver: { forVisionTasks(wasmPath: string): Promise<unknown> };
    HandLandmarker: {
      createFromOptions(fileset: unknown, options: Record<string, unknown>): Promise<HandLandmarkerLike>;
    };
  };
  const fileset = await vision.FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm',
  );
  return vision.HandLandmarker.createFromOptions(fileset, {
    baseOptions: {
      modelAssetPath:
        'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
      delegate: 'GPU',
    },
    runningMode: 'VIDEO',
    numHands: 1,
  });
}

export function SibiCameraPanel({
  targetLetter,
  onLetterCommit,
  onFallbackToKeyboard,
}: SibiCameraPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [detectedLetter, setDetectedLetter] = useState<StaticSibiLetter | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [dwellProgress, setDwellProgress] = useState(0);
  const [lightingHint, setLightingHint] = useState(false);

  const isDynamicTarget = targetLetter === 'J' || targetLetter === 'Z';

  useEffect(() => {
    let active = true;
    let stream: MediaStream | null = null;
    let landmarker: HandLandmarkerLike | null = null;
    let rafId = 0;

    let holdLetter: StaticSibiLetter | null = null;
    let holdStartMs = 0;
    let lastHandSeenMs = performance.now();
    const recentPredictions: Array<StaticSibiLetter | null> = [];
    const SMOOTH_WINDOW = 8;

    const cleanup = () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) {
        for (const track of stream.getTracks()) track.stop();
        stream = null;
      }
      if (landmarker) {
        try {
          landmarker.close();
        } catch {
          // Ignore close errors during teardown.
        }
        landmarker = null;
      }
    };

    async function init() {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        onFallbackToKeyboard('Kamera tidak tersedia di perangkat ini. Dialihkan ke mode keyboard.');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
          audio: false,
        });
      } catch {
        if (active) {
          onFallbackToKeyboard('Izin kamera ditolak atau kamera tidak ditemukan. Dialihkan ke mode keyboard.');
        }
        return;
      }

      if (!active) {
        cleanup();
        return;
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }

      try {
        const [weights, detector] = await Promise.all([
          loadSibiWeights(),
          loadMediaPipeLandmarker(),
        ]);

        if (!active) {
          detector.close();
          cleanup();
          return;
        }

        landmarker = detector;
        setStatus('ready');

        const loop = () => {
          if (!active || !videoRef.current || !landmarker) return;
          const video = videoRef.current;
          const now = performance.now();

          if (video.readyState >= 2) {
            const result = landmarker.detectForVideo(video, now);
            const hand = result.landmarks?.[0];

            const canvas = canvasRef.current;
            if (canvas) {
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                if (hand && hand.length === 21) {
                  ctx.strokeStyle = '#A6E820';
                  ctx.lineWidth = 3;
                  for (const [a, b] of HAND_CONNECTIONS) {
                    const pa = hand[a];
                    const pb = hand[b];
                    ctx.beginPath();
                    ctx.moveTo((1 - pa.x) * canvas.width, pa.y * canvas.height);
                    ctx.lineTo((1 - pb.x) * canvas.width, pb.y * canvas.height);
                    ctx.stroke();
                  }
                  ctx.fillStyle = '#835DFF';
                  for (const pt of hand) {
                    ctx.beginPath();
                    ctx.arc((1 - pt.x) * canvas.width, pt.y * canvas.height, 4, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
              }
            }

            if (hand && hand.length === 21) {
              lastHandSeenMs = now;
              setLightingHint(false);
              const aspect = video.videoWidth > 0 && video.videoHeight > 0 ? video.videoWidth / video.videoHeight : 1;
              const normalized = normalizeLandmarks(hand, aspect);
              const pred = classifyStaticSibi(normalized, LIVE_CONFIDENCE_THRESHOLD, weights);
              recentPredictions.push(pred ? pred.letter : null);
              if (recentPredictions.length > SMOOTH_WINDOW) recentPredictions.shift();

              const counts = new Map<StaticSibiLetter, number>();
              for (const item of recentPredictions) {
                if (item) counts.set(item, (counts.get(item) ?? 0) + 1);
              }
              let votedLetter: StaticSibiLetter | null = null;
              let votedCount = 0;
              for (const [ltr, cnt] of counts.entries()) {
                if (cnt > votedCount) {
                  votedCount = cnt;
                  votedLetter = ltr;
                }
              }

              const stableVote = votedLetter && votedCount >= 4 ? votedLetter : null;

              if (stableVote) {
                setDetectedLetter(stableVote);
                setConfidence(pred && pred.letter === stableVote ? Math.round(pred.confidence * 100) : Math.round((votedCount / SMOOTH_WINDOW) * 100));
                if (holdLetter === stableVote) {
                  const elapsed = now - holdStartMs;
                  setDwellProgress(Math.min(100, Math.round((elapsed / DWELL_MS) * 100)));
                  if (elapsed >= DWELL_MS) {
                    onLetterCommit(stableVote);
                    holdLetter = null;
                    holdStartMs = now;
                    recentPredictions.length = 0;
                    setDwellProgress(0);
                  }
                } else {
                  holdLetter = stableVote;
                  holdStartMs = now;
                  setDwellProgress(0);
                }
              } else {
                holdLetter = null;
                setDetectedLetter(null);
                setConfidence(0);
                setDwellProgress(0);
              }
            } else {
              recentPredictions.length = 0;
              holdLetter = null;
              setDetectedLetter(null);
              setConfidence(0);
              setDwellProgress(0);
              if (now - lastHandSeenMs > NO_HAND_HINT_MS) {
                setLightingHint(true);
              }
            }
          }

          rafId = requestAnimationFrame(loop);
        };

        rafId = requestAnimationFrame(loop);
      } catch {
        if (active) {
          setStatus('error');
          onFallbackToKeyboard('Model deteksi tangan SIBI gagal dimuat (butuh koneksi untuk pertama kali). Dialihkan ke mode keyboard.');
        }
      }
    }

    init();
    return cleanup;
  }, [onFallbackToKeyboard, onLetterCommit]);

  return (
    <div className="space-y-3 rounded-2xl border-2 border-brand-blue/30 bg-cream p-4">
      <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-display text-sm font-extrabold text-ink">
            Mode Kamera Isyarat SIBI
          </p>
          <p className="text-[11px] font-semibold text-ink-muted">
            Huruf J dan Z diketik lewat keyboard.
          </p>
        </div>
        <TactileButton variant="ghost" size="md" onClick={() => onFallbackToKeyboard()}>
          Ganti ke Keyboard
        </TactileButton>
      </div>

      {isDynamicTarget ? (
        <div className="rounded-xl border-2 border-brand-yellow bg-brand-yellow/20 px-3.5 py-2.5 text-sm font-bold text-ink">
          Huruf "{targetLetter}" adalah isyarat dinamis (bergerak). Silakan ketik langsung huruf "{targetLetter}" di keyboard.
        </div>
      ) : null}

      <div className="relative overflow-hidden rounded-2xl bg-ink">
        <video
          ref={videoRef}
          playsInline
          muted
          className="aspect-[4/3] w-full -scale-x-100 object-cover"
        />
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        {status === 'loading' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/70 text-sm font-bold text-white">
            Menyiapkan kamera &amp; deteksi tangan SIBI...
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 text-center text-sm">
        <div className="rounded-xl bg-white p-3">
          <p className="text-xs font-bold text-ink-muted">Terdeteksi</p>
          <p className="mt-0.5 font-display text-2xl font-extrabold text-brand-purple">
            {detectedLetter ?? '-'}
          </p>
        </div>
        <div className="rounded-xl bg-white p-3">
          <p className="text-xs font-bold text-ink-muted">Keyakinan ({confidence}%)</p>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-cream-dark">
            <div
              className="h-full rounded-full bg-brand-green transition-all"
              style={{ width: `${dwellProgress}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] font-semibold text-ink-muted">
            Tahan pose 0,7 detik untuk mengisi huruf
          </p>
        </div>
      </div>

      {lightingHint ? (
        <p className="rounded-xl bg-brand-orange/15 px-3 py-2 text-xs font-bold text-ink">
          Tangan belum terdeteksi. Pastikan pencahayaan cukup terang dan posisikan satu tangan menghadap kamera.
        </p>
      ) : null}
    </div>
  );
}
