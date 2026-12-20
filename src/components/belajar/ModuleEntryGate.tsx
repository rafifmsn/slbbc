import type { ReactNode } from 'react';
import { TactileButton } from '../ui/TactileButton';
import { LEARNING_LEVELS, type LearningLevel } from '../../lib/belajar/levels';

export interface EntryTopicOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export interface StudyExample {
  label: string;
  visual: string;
  note?: string;
}

export interface StudyBrief {
  title: string;
  summary: string;
  examples: StudyExample[];
}

export interface ModuleEntryGateProps<T extends string = string> {
  moduleTitle: string;
  moduleSubtitle: string;
  accentColor: 'purple' | 'blue' | 'orange';
  level: LearningLevel;
  onLevelChange: (level: LearningLevel) => void;
  topics: ReadonlyArray<EntryTopicOption<T>>;
  selectedTopic: T;
  onTopicChange: (topic: T) => void;
  studyBrief: StudyBrief;
  studyVisual?: ReactNode;
  onStart: () => void;
}

const ACCENT_STYLES = {
  purple: {
    pill: 'bg-brand-purple/15 text-brand-purple-dark',
    topicActive: 'border-brand-purple-dark bg-brand-purple text-white',
    briefBorder: 'border-brand-purple/25 bg-brand-purple/5',
  },
  blue: {
    pill: 'bg-brand-blue/15 text-brand-blue-dark',
    topicActive: 'border-brand-blue-dark bg-brand-blue text-white',
    briefBorder: 'border-brand-blue/25 bg-brand-blue/5',
  },
  orange: {
    pill: 'bg-brand-orange/15 text-brand-orange-dark',
    topicActive: 'border-brand-orange-dark bg-brand-orange text-white',
    briefBorder: 'border-brand-orange/25 bg-brand-orange/5',
  },
} as const;

export function ModuleEntryGate<T extends string>({
  moduleTitle,
  moduleSubtitle,
  accentColor,
  level,
  onLevelChange,
  topics,
  selectedTopic,
  onTopicChange,
  studyBrief,
  studyVisual,
  onStart,
}: ModuleEntryGateProps<T>) {
  const accent = ACCENT_STYLES[accentColor];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5">
        <a
          href="/belajar"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-muted hover:text-ink"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Kembali ke Hub Belajar</span>
        </a>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          {moduleTitle}
        </h1>
        <p className="mt-1 text-sm font-medium text-ink-muted sm:text-base">
          {moduleSubtitle}
        </p>
      </div>

      <div className="hc-card space-y-6 rounded-[2rem] border-2 border-ink/10 bg-white p-5 shadow-sm sm:p-8">
        <section aria-labelledby="pilih-level-heading">
          <div className="mb-3 flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 font-display text-xs font-extrabold ${accent.pill}`}>
              Langkah 1
            </span>
            <h2 id="pilih-level-heading" className="font-display text-base font-extrabold text-ink sm:text-lg">
              Pilih Level Kemampuan
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Pilih level kemampuan">
            {LEARNING_LEVELS.map((lvl) => {
              const isSelected = level === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onLevelChange(lvl.id)}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all ${
                    isSelected
                      ? `${lvl.activeBorderClass} shadow-xs`
                      : 'border-ink/10 bg-cream/60 hover:border-ink/25'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-base font-extrabold text-ink">
                      {lvl.label}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${lvl.accentClass}`}>
                      {lvl.phaseBadge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-ink-muted">
                    {lvl.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="pilih-topik-heading">
          <div className="mb-3 flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 font-display text-xs font-extrabold ${accent.pill}`}>
              Langkah 2
            </span>
            <h2 id="pilih-topik-heading" className="font-display text-base font-extrabold text-ink sm:text-lg">
              Pilih Topik Latihan
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Pilih topik latihan">
            {topics.map((topic) => {
              const isSelected = selectedTopic === topic.value;
              return (
                <button
                  key={topic.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onTopicChange(topic.value)}
                  className={`rounded-xl border-2 px-3.5 py-2 font-display text-sm font-extrabold transition-colors ${
                    isSelected
                      ? accent.topicActive
                      : 'border-ink/15 bg-white text-ink hover:border-ink/35'
                  }`}
                >
                  {topic.label}
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="ringkasan-materi-heading"
          className={`rounded-2xl border-2 p-4 sm:p-5 ${accent.briefBorder}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="ringkasan-materi-heading" className="font-display text-sm font-extrabold uppercase tracking-wide text-ink">
              Ringkasan Singkat: {studyBrief.title}
            </h2>
            <span className="text-xs font-bold text-ink-muted">
              10 soal per ronde
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">
            {studyBrief.summary}
          </p>

          {studyVisual ? <div className="mt-3">{studyVisual}</div> : null}

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {studyBrief.examples.map((ex, idx) => (
              <div key={idx} className="rounded-xl border border-ink/10 bg-white p-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-muted">
                  {ex.label}
                </p>
                <p className="mt-1 font-display text-sm font-extrabold text-ink">
                  {ex.visual}
                </p>
                {ex.note ? (
                  <p className="mt-0.5 text-xs font-medium text-ink-muted">{ex.note}</p>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-center pt-1">
          <TactileButton variant="primary" size="lg" onClick={onStart}>
            Mulai Latihan
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
