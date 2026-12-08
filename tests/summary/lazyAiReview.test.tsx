import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { SessionSummaryCard } from '../../src/components/belajar/SessionSummaryCard';
import * as byokStore from '../../src/lib/ai/byokStore';
import type { DeterministicSummary } from '../../src/lib/literacy/types';

const SAMPLE_SUMMARY: DeterministicSummary = {
  sessionId: 'sesi-1',
  correctCount: 7,
  totalCount: 10,
  accuracyPercent: 70,
  hintsUsed: 2,
  skippedCount: 1,
  weakSkills: ['eyd:imbuhan'],
  encouragementBadge: 'semangat_hebat',
};

describe('LazyAiReviewCard & fetchLazyAiReview', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('appends AI review text when BYOK key exists and OpenRouter succeeds', async () => {
    vi.spyOn(byokStore, 'loadByokConfig').mockResolvedValue({
      provider: 'openrouter',
      apiKey: 'sk-or-test',
      model: 'tencent/hy4-flash',
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: 'Bagus! Coba ulangi latihan imbuhan me- pada ronde berikutnya.' } }],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <SessionSummaryCard
        summary={SAMPLE_SUMMARY}
        exercises={[]}
        outcomes={[]}
        onRestart={() => undefined}
      />,
    );

    expect(screen.getByText('Skor Ronde: 7/10')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Coba ulangi latihan imbuhan me-/i)).toBeInTheDocument();
    });

    const sentBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body ?? '{}'));
    expect(sentBody.max_tokens).toBeGreaterThanOrEqual(512);
    expect(sentBody.reasoning).toEqual({ effort: 'none', exclude: true });
  });

  it('silently hides AI card on HTTP 402 while keeping deterministic summary intact', async () => {
    vi.spyOn(byokStore, 'loadByokConfig').mockResolvedValue({
      provider: 'openrouter',
      apiKey: 'sk-or-empty-credit',
      model: 'tencent/hy4-flash',
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 402,
        json: async () => ({}),
      }),
    );

    render(
      <SessionSummaryCard
        summary={SAMPLE_SUMMARY}
        exercises={[]}
        outcomes={[]}
        onRestart={() => undefined}
      />,
    );

    await waitFor(() => {
      expect(screen.queryByText(/Catatan Pendamping AI/i)).not.toBeInTheDocument();
    });
    expect(screen.getByText('Skor Ronde: 7/10')).toBeInTheDocument();
  });

  it('obfuscates and deterministically restores API keys without storing raw sk-or strings', () => {
    const sampleKey = 'sk-or-v1-example-secret-key-987654';
    const encoded = byokStore.obfuscateSecret(sampleKey);
    const asText = String.fromCharCode(...encoded);

    expect(asText).not.toContain('sk-or-v1');
    expect(byokStore.deobfuscateSecret(encoded)).toBe(sampleKey);
  });
});
