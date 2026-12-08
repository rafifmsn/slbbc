import { useEffect, useState } from 'react';
import { loadByokConfig } from '../../lib/ai/byokStore';
import { fetchLazyAiReview } from '../../lib/ai/openrouter';
import type { AnswerOutcome, DeterministicSummary } from '../../lib/literacy/types';

interface LazyAiReviewCardProps {
  summary: DeterministicSummary;
  outcomes?: AnswerOutcome[];
}

export function LazyAiReviewCard({ summary, outcomes }: LazyAiReviewCardProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'hidden'>('idle');
  const [reviewText, setReviewText] = useState<string>('');

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function run() {
      const config = await loadByokConfig();
      if (!mounted) return;
      if (!config) {
        setState('hidden');
        return;
      }

      setState('loading');
      try {
        const text = await fetchLazyAiReview(summary, config, controller.signal, undefined, outcomes);
        if (!mounted) return;
        setReviewText(text);
        setState('ready');
      } catch {
        if (!mounted) return;
        setState('hidden');
      }
    }

    run();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [summary]);

  if (state === 'idle' || state === 'hidden') {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="mt-6 rounded-2xl border-2 border-brand-purple/25 bg-brand-purple/8 p-4 text-left"
    >
      <p className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-purple-dark">
        Catatan Pendamping AI
      </p>
      {state === 'loading' ? (
        <div className="mt-2 space-y-2" aria-label="Memuat catatan AI">
          <div className="h-3.5 w-5/6 animate-pulse rounded-full bg-brand-purple/20" />
          <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-brand-purple/20" />
        </div>
      ) : (
        <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">{reviewText}</p>
      )}
    </div>
  );
}
