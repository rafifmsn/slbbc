import type { AnswerOutcome, DeterministicSummary } from '../literacy/types';
import type { ByokConfig } from './byokStore';

const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_TIMEOUT_MS = 20_000;

export const DEFAULT_AI_SYSTEM_PROMPT = [
  'Kamu adalah pendamping literasi ramah untuk guru dan siswa SDLB tunarungu (kelas 3-5).',
  'Tugasmu: analisis pola kesalahan spesifik dari telemetri soal anonim (misalnya peluluhan K-P-T-S pada imbuhan meN-, tertukarnya posisi Objek dan Keterangan pada SPOK, atau jeda ragu/responseTimeMs tinggi), lalu berikan 2-3 kalimat saran latihan konkret dalam bahasa Indonesia yang positif dan mudah dibaca.',
  'JANGAN mengulang angka skor mentah (seperti "Dari 10 soal, 7 benar"). Jangan gunakan emoji atau jargon teknis.',
].join(' ');

export const DEFAULT_AI_FEW_SHOT_EXAMPLES = [
  'Contoh 1 -> Input: kesalahan pada "mensapu" -> "menyapu" dan "mentulis" -> "menulis".',
  'Output: Siswa sudah memahami makna kata kerja, namun masih perlu latihan peluluhan huruf awal S dan T pada awalan meN-. Coba ulangi mode Rakit Imbuhan dengan fokus kata dasar berawalan s, t, p, dan k.',
  'Contoh 2 -> Input: SPOK tertukar antara Objek dan Keterangan dengan responseTimeMs > 12000.',
  'Output: Siswa tampak berhati-hati menyusun kalimat panjang, terutama membedakan Objek benda dan Keterangan tempat. Latih pola warna S-P-O-K secara bertahap dimulai dari kalimat aktif sederhana.',
].join('\n');

export async function fetchLazyAiReview(
  summary: DeterministicSummary,
  config: ByokConfig,
  signal?: AbortSignal,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  outcomes?: AnswerOutcome[],
): Promise<string> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('offline');
  }

  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const anonymizedTelemetry = (outcomes ?? []).map((o) => ({
      kind: o.kind ?? 'unknown',
      skillId: o.skillId,
      targetAnswer: o.targetAnswer ?? '',
      userAnswer: o.userAnswer,
      correct: o.correct,
      skipped: o.skipped,
      hintsUsed: o.hintsUsed,
      responseTimeMs: o.responseTimeMs,
      inputMethod: o.inputMethod ?? 'click',
      editCount: o.editCount ?? 0,
    }));

    const anonymizedPayload = {
      correctCount: summary.correctCount,
      totalCount: summary.totalCount,
      accuracyPercent: summary.accuracyPercent,
      hintsUsed: summary.hintsUsed,
      skippedCount: summary.skippedCount,
      weakSkills: summary.weakSkills,
      items: anonymizedTelemetry,
    };

    const effort = config.reasoningEffort ?? 'none';
    const maxTokens = effort === 'none' ? 768 : 1024;
    const systemText = config.systemPrompt?.trim() || DEFAULT_AI_SYSTEM_PROMPT;
    const fewShotText = config.fewShotExamples?.trim() || DEFAULT_AI_FEW_SHOT_EXAMPLES;

    const response = await fetch(OPENROUTER_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
        'X-Title': 'SLB B-C Sumber Budi Literacy Hub',
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: maxTokens,
        temperature: 0.4,
        reasoning: {
          effort,
          exclude: true,
        },
        messages: [
          {
            role: 'system',
            content: `${systemText}\n\n${fewShotText}`,
          },
          {
            role: 'user',
            content: `Telemetri sesi anonim (tanpa data pribadi): ${JSON.stringify(anonymizedPayload)}. Berikan diagnosis pola belajar singkat dan saran latihan berikutnya.`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`OpenRouter HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      throw new Error('Empty OpenRouter response');
    }
    return text;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}
