import { useEffect, useState } from 'react';
import { isTtsSupported, speakIndonesian, stopSpeech } from '../../lib/belajar/tts';

export interface SpeakButtonProps {
  text: string;
  label?: string;
  className?: string;
}

export function SpeakButton({ text, label = 'Bacakan', className = '' }: SpeakButtonProps) {
  const [supported, setSupported] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');

  useEffect(() => {
    setSupported(isTtsSupported());
  }, []);

  useEffect(() => {
    stopSpeech();
    setPhase('idle');
    return () => {
      stopSpeech();
    };
  }, [text]);

  if (!supported) return null;

  const isActive = phase === 'loading' || phase === 'playing';

  const handleToggle = () => {
    if (isActive) {
      stopSpeech();
      setPhase('idle');
      return;
    }
    void speakIndonesian(text, {
      onLoading: () => setPhase('loading'),
      onPlaying: () => setPhase('playing'),
      onEnd: () => setPhase('idle'),
      onError: () => setPhase('error'),
    });
  };

  return (
    <span className="no-print inline-flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isActive}
        aria-label={isActive ? 'Hentikan suara bacakan' : `${label} soal dan pilihan`}
        className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-display text-xs font-extrabold transition-colors sm:text-sm ${
          isActive
            ? 'border-brand-blue-dark bg-brand-blue text-white'
            : 'border-ink/15 bg-cream text-ink hover:border-brand-blue hover:text-brand-blue-dark'
        } ${className}`}
      >
        <svg
          viewBox="0 0 24 24"
          className={`h-4 w-4 shrink-0 ${phase === 'loading' ? 'animate-pulse' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {phase === 'playing' ? (
            <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" />
          ) : (
            <>
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </>
          )}
        </svg>
        <span>
          {phase === 'loading' ? 'Menyiapkan...' : phase === 'playing' ? 'Hentikan' : label}
        </span>
      </button>
      {phase === 'error' ? (
        <span role="status" className="text-[11px] font-semibold text-brand-orange-dark">
          Gagal memutar suara. Coba klik lagi.
        </span>
      ) : null}
    </span>
  );
}
