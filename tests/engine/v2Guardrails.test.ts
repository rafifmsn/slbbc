import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MULBERRY_BANK } from '../../src/data/literacy/mulberry-bank';
import { inflectAffix } from '../../src/lib/literacy/morphology';
import { fetchLazyAiReview } from '../../src/lib/ai/openrouter';
import type { AnswerOutcome, DeterministicSummary } from '../../src/lib/literacy/types';

describe('Literacy v2 Guardrails', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('has 500-700 curated Mulberry entries with existing normalized SVGs containing viewBox', () => {
    expect(MULBERRY_BANK.length).toBeGreaterThanOrEqual(500);
    expect(MULBERRY_BANK.length).toBeLessThanOrEqual(700);

    for (const entry of MULBERRY_BANK) {
      const rel = entry.photoUrl.replace(/^\//, '');
      const fullPath = path.resolve(process.cwd(), 'public', rel);
      expect(fs.existsSync(fullPath), `Missing SVG: ${fullPath}`).toBe(true);
      const content = fs.readFileSync(fullPath, 'utf8');
      expect(content).toMatch(/viewBox=/i);
    }
  });

  it('handles Indonesian K-P-T-S luluh rules and KBBI morphology exceptions accurately', () => {
    expect(inflectAffix('meN-', 'sapu')).toBe('menyapu');
    expect(inflectAffix('meN-', 'tulis')).toBe('menulis');
    expect(inflectAffix('meN-', 'potong')).toBe('memotong');
    expect(inflectAffix('meN-', 'kupas')).toBe('mengupas');

    // KBBI exceptions & monosyllabic roots
    expect(inflectAffix('ber-', 'ajar')).toBe('belajar');
    expect(inflectAffix('ber-', 'kerja')).toBe('bekerja');
    expect(inflectAffix('meN-', 'punya')).toBe('mempunyai');
    expect(inflectAffix('meN-', 'kaji')).toBe('mengkaji');
    expect(inflectAffix('meN-', 'cat')).toBe('mengecat');
    expect(inflectAffix('meN-', 'bom')).toBe('mengebom');
  });

  it('sends strictly zero-PII anonymized telemetry in fetchLazyAiReview', async () => {
    let capturedBody = '';
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      capturedBody = String(init?.body ?? '');
      return new Response(
        JSON.stringify({ choices: [{ message: { content: 'Saran latihan singkat.' } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const summary: DeterministicSummary = {
      sessionId: 'sesi-123',
      correctCount: 7,
      totalCount: 10,
      accuracyPercent: 70,
      hintsUsed: 2,
      skippedCount: 1,
      weakSkills: ['affix:meN-:sapu'],
      encouragementBadge: 'semangat_hebat',
    };

    const outcomes: AnswerOutcome[] = [
      {
        exerciseId: 'affix:meN-:sapu:choices',
        skillId: 'affix:meN-:sapu',
        kind: 'rakit_imbuhan',
        targetAnswer: 'menyapu',
        userAnswer: 'mensapu',
        correct: false,
        skipped: false,
        hintsUsed: 1,
        responseTimeMs: 8400,
        inputMethod: 'click',
        editCount: 0,
      },
    ];

    const result = await fetchLazyAiReview(
      summary,
      { provider: 'openrouter', apiKey: 'sk-test-123', model: 'tencent/hy4-flash' },
      undefined,
      5000,
      outcomes,
    );

    expect(result).toBe('Saran latihan singkat.');
    const parsed = JSON.parse(capturedBody) as {
      max_tokens: number;
      reasoning: { effort: string };
      messages: Array<{ content: string }>;
    };
    expect(parsed.max_tokens).toBe(768);
    expect(parsed.reasoning.effort).toBe('none');
    const userMsg = parsed.messages[1].content;
    expect(userMsg).toContain('rakit_imbuhan');
    expect(userMsg).toContain('responseTimeMs');
    expect(userMsg).not.toMatch(/email|studentName|deviceId|sk-test/i);
  });
});
