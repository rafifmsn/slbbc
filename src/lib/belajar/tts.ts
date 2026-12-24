import { isPiperSupported, streamIndonesianWavChunks } from './piperTts';
import type { ExerciseItem } from '../literacy/types';
import type { NumerasiExercise } from '../numerasi/types';
import type { PengetahuanExercise } from '../pengetahuan/types';

let playbackGeneration = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let resolveActiveAudio: (() => void) | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;

function isWebSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function isTtsSupported(): boolean {
  return isPiperSupported() || isWebSpeechSupported();
}

function cleanupAudio(): void {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
  if (resolveActiveAudio) {
    const done = resolveActiveAudio;
    resolveActiveAudio = null;
    done();
  }
}

export function stopSpeech(): void {
  playbackGeneration += 1;
  cleanupAudio();
  if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
  if (isWebSpeechSupported()) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

function fallbackWebSpeech(
  text: string,
  callbacks?: { onPlaying?: () => void; onEnd?: () => void; onError?: () => void },
): boolean {
  if (!isWebSpeechSupported()) {
    callbacks?.onError?.();
    return false;
  }
  try {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.92;
    const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
    if (idVoice) utterance.voice = idVoice;
    utterance.onstart = () => callbacks?.onPlaying?.();
    utterance.onend = () => {
      activeUtterance = null;
      callbacks?.onEnd?.();
    };
    utterance.onerror = () => {
      activeUtterance = null;
      callbacks?.onError?.();
    };
    activeUtterance = utterance;
    synth.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.();
    return false;
  }
}

function playBlobChunk(blob: Blob, myGen: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (myGen !== playbackGeneration) {
      resolve();
      return;
    }
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    activeAudio = audio;
    activeAudioUrl = url;
    resolveActiveAudio = resolve;

    audio.onended = () => {
      cleanupAudio();
    };
    audio.onerror = () => {
      resolveActiveAudio = null;
      cleanupAudio();
      reject(new Error('Audio playback failed'));
    };

    audio.play().catch((err) => {
      resolveActiveAudio = null;
      cleanupAudio();
      reject(err);
    });
  });
}

export async function speakIndonesian(
  text: string,
  callbacks?: {
    onLoading?: () => void;
    onPlaying?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
): Promise<boolean> {
  if (!text.trim()) return false;
  stopSpeech();
  const myGen = playbackGeneration;
  const isCancelled = () => myGen !== playbackGeneration;

  if (isPiperSupported()) {
    callbacks?.onLoading?.();
    try {
      const queue: Blob[] = [];
      let producerDone = false;
      let producerError: unknown = null;
      let wakeConsumer: (() => void) | null = null;

      const notify = () => {
        if (wakeConsumer) {
          const fn = wakeConsumer;
          wakeConsumer = null;
          fn();
        }
      };

      const producer = (async () => {
        try {
          for await (const chunk of streamIndonesianWavChunks(text, isCancelled)) {
            if (isCancelled()) break;
            queue.push(chunk);
            notify();
          }
        } catch (err) {
          producerError = err;
        } finally {
          producerDone = true;
          notify();
        }
      })();

      let notifiedPlaying = false;
      while (!isCancelled()) {
        if (queue.length === 0) {
          if (producerDone) break;
          await new Promise<void>((resolve) => {
            wakeConsumer = resolve;
          });
          continue;
        }
        const nextBlob = queue.shift()!;
        if (!notifiedPlaying) {
          notifiedPlaying = true;
          callbacks?.onPlaying?.();
        }
        await playBlobChunk(nextBlob, myGen);
      }

      await producer;
      if (isCancelled()) return false;
      if (producerError && !notifiedPlaying) throw producerError;
      callbacks?.onEnd?.();
      return true;
    } catch {
      if (isCancelled()) return false;
      return fallbackWebSpeech(text, callbacks);
    }
  }

  return fallbackWebSpeech(text, callbacks);
}

function normalizeSpokenIndonesian(text: string): string {
  return text
    .replace(/Rp\s?([\d.]+)/g, '$1 rupiah')
    .replace(/_{2,}/g, ' titik-titik ')
    .replace(/\.\.\./g, ' titik-titik ')
    .replace(/\s*->\s*/g, ', lalu ')
    .replace(/\s*x\s*/gi, ' kali ')
    .replace(/\s*:\s*/g, ' bagi ')
    .replace(/cm²/g, 'sentimeter persegi')
    .replace(/\bcm\b/g, 'sentimeter')
    .replace(/\bml\b/g, 'mililiter')
    .replace(/\bkg\b/g, 'kilogram')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatChoicesForSpeech(choices: readonly string[]): string {
  if (!choices.length) return '';
  return choices
    .map((choice, idx) => `Pilihan ${idx + 1}: ${normalizeSpokenIndonesian(choice)}.`)
    .join(' ');
}

function isSpoilerLabel(label: string | undefined, answer: string | string[]): boolean {
  if (!label) return true;
  const normLabel = label.trim().toLowerCase();
  if (!normLabel) return true;
  const ansList = Array.isArray(answer) ? answer : [answer];
  return ansList.some((a) => {
    const normAns = a.trim().toLowerCase();
    return normAns === normLabel || normAns.includes(normLabel) || normLabel.includes(normAns);
  });
}

export function buildBahasaSpeechText(
  exercise: ExerciseItem,
  options?: { includeDetectiveChoices?: boolean },
): string {
  const parts: string[] = [];

  if (exercise.readingPassage) {
    parts.push(`${exercise.readingPassage.typeLabel}. ${exercise.readingPassage.title}.`);
    parts.push(normalizeSpokenIndonesian(exercise.readingPassage.body));
  }

  parts.push(normalizeSpokenIndonesian(exercise.promptText));

  if (exercise.kind === 'masked_spelling') {
    if (exercise.clozeSentence) {
      parts.push(normalizeSpokenIndonesian(exercise.clozeSentence));
    }
    return parts.join(' ');
  }

  if (exercise.kind === 'rakit_imbuhan') {
    if (exercise.affixEquation) {
      parts.push(`Awalan ${exercise.affixEquation.prefix.replace('-', '')} ditambah kata dasar ${exercise.affixEquation.root}.`);
    }
    if (exercise.choices?.length) {
      parts.push(formatChoicesForSpeech(exercise.choices));
    }
    return parts.join(' ');
  }

  if (exercise.kind === 'spok_order') {
    if (exercise.activeReference) {
      parts.push(`Kalimat aktif: ${exercise.activeReference}.`);
    }
    if (exercise.choices?.length) {
      parts.push(
        `Potongan kata: ${exercise.choices.map((c, idx) => `${idx + 1}, ${c}`).join('. ')}.`,
      );
    }
    return parts.join(' ');
  }

  if (exercise.kind === 'eyd_baku') {
    if (exercise.sentenceTokens?.length) {
      parts.push(`Kalimat: ${exercise.sentenceTokens.join(' ')}.`);
    }
    if (options?.includeDetectiveChoices && exercise.choices?.length) {
      parts.push(formatChoicesForSpeech(exercise.choices));
    }
    return parts.join(' ');
  }

  if (exercise.choices?.length) {
    parts.push(formatChoicesForSpeech(exercise.choices));
  }

  return parts.join(' ');
}

export function buildNumerasiSpeechText(exercise: NumerasiExercise): string {
  const parts: string[] = [normalizeSpokenIndonesian(exercise.promptText)];

  if (exercise.visual?.type === 'table') {
    parts.push(`${exercise.visual.title}.`);
    for (const [col1, col2] of exercise.visual.rows) {
      parts.push(`${col1}: ${normalizeSpokenIndonesian(col2)}.`);
    }
  } else if (exercise.visual?.type === 'rupiah' && exercise.topic === 'uang' && exercise.level === 'smplb') {
    if (exercise.visual.caption) {
      parts.push(normalizeSpokenIndonesian(exercise.visual.caption));
    }
  }

  parts.push(formatChoicesForSpeech(exercise.choices));
  return parts.join(' ');
}

export function buildPengetahuanSpeechText(exercise: PengetahuanExercise): string {
  const parts: string[] = [];

  if (exercise.photoUrl && exercise.photoLabel && !isSpoilerLabel(exercise.photoLabel, exercise.answer)) {
    parts.push(`Gambar: ${exercise.photoLabel}.`);
  }

  parts.push(normalizeSpokenIndonesian(exercise.promptText));

  if (exercise.kind === 'sequence') {
    parts.push(
      `Pilihan langkah: ${exercise.choices.map((c, idx) => `${idx + 1}, ${normalizeSpokenIndonesian(c)}`).join('. ')}.`,
    );
  } else {
    parts.push(formatChoicesForSpeech(exercise.choices));
  }

  return parts.join(' ');
}
