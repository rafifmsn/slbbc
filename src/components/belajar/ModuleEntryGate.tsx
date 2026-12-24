import type { ReactNode } from 'react';
import { TactileButton } from '../ui/TactileButton';
import { LEARNING_LEVELS, type LearningLevel } from '../../lib/belajar/levels';

export interface EntryTopicOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export type StudyPreview =
  | {
      type: 'spelling';
      symbolUrl: string;
      symbolAlt: string;
      tiles: string[];
      answer: string;
    }
  | {
      type: 'affix';
      prefix: string;
      root: string;
      result: string;
      note: string;
    }
  | {
      type: 'spok';
      slots: Array<{ role: 'S' | 'P' | 'O' | 'K'; text: string }>;
      note?: string;
    }
  | {
      type: 'detective';
      before: string;
      wrong: string;
      after: string;
      fix: string;
    }
  | {
      type: 'vocab';
      symbolUrl: string;
      symbolAlt: string;
      left: string;
      connector: string;
      right: string;
    }
  | {
      type: 'reading';
      badge: string;
      title: string;
      snippet: string;
      sampleQ: string;
    }
  | {
      type: 'counters';
      a: number;
      b?: number;
      result: string;
    }
  | {
      type: 'rupiah';
      bills: string[];
      result: string;
    }
  | {
      type: 'clock';
      hours: number;
      minutes: number;
      caption: string;
    }
  | {
      type: 'shapes';
      labels: string[];
      formula?: string;
    }
  | {
      type: 'fraction';
      n1: number;
      n2: number;
      den: number;
    }
  | {
      type: 'steps';
      items: string[];
    }
  | {
      type: 'classify';
      symbolUrl?: string;
      symbolAlt?: string;
      item: string;
      categories: string[];
    }
  | {
      type: 'mix';
      chips: Array<{ label: string; sample: string }>;
    };

export interface StudyBrief {
  title: string;
  summary: string;
  preview: StudyPreview;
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

const SPOK_ROLE_COLORS: Record<'S' | 'P' | 'O' | 'K', string> = {
  S: 'border-brand-blue bg-brand-blue/10 text-brand-blue-dark',
  P: 'border-brand-purple bg-brand-purple/10 text-brand-purple-dark',
  O: 'border-brand-orange bg-brand-orange/10 text-brand-orange-dark',
  K: 'border-brand-green bg-brand-green/10 text-brand-green-dark',
};

function StudyPreviewVisual({ preview }: { preview: StudyPreview }) {
  if (preview.type === 'spelling') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-ink/10 bg-white p-3.5 sm:justify-start">
        <img
          src={preview.symbolUrl}
          alt={preview.symbolAlt}
          width={56}
          height={56}
          className="h-14 w-14 rounded-xl border border-ink/10 bg-cream object-contain p-1.5"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {preview.tiles.map((ch, idx) => (
            <span
              key={idx}
              className={`inline-flex h-10 w-9 items-center justify-center rounded-lg border-2 font-display text-lg font-extrabold ${
                ch === '_'
                  ? 'border-brand-purple/40 bg-cream text-brand-purple'
                  : 'border-brand-purple bg-brand-purple/10 text-ink'
              }`}
            >
              {ch}
            </span>
          ))}
          <span className="mx-1 font-display text-sm font-extrabold text-ink-muted">&rarr;</span>
          <span className="rounded-lg bg-brand-green/15 px-3 py-1.5 font-display text-sm font-extrabold text-brand-green-dark">
            {preview.answer}
          </span>
        </div>
      </div>
    );
  }

  if (preview.type === 'affix') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
        <div className="flex flex-wrap items-center gap-2 font-display text-sm font-extrabold sm:text-base">
          <span className="rounded-lg bg-brand-purple px-2.5 py-1 text-white">{preview.prefix}</span>
          <span>+</span>
          <span className="rounded-lg border border-ink/15 bg-cream px-2.5 py-1 text-ink">{preview.root}</span>
          <span>=</span>
          <span className="rounded-lg bg-brand-green/15 px-3 py-1 text-brand-green-dark">{preview.result}</span>
        </div>
        <span className="text-xs font-semibold text-ink-muted">{preview.note}</span>
      </div>
    );
  }

  if (preview.type === 'spok') {
    return (
      <div className="space-y-2 rounded-xl border border-ink/10 bg-white p-3.5">
        <div className="flex flex-wrap gap-2">
          {preview.slots.map((slot, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-display text-sm font-extrabold ${SPOK_ROLE_COLORS[slot.role]}`}
            >
              <span className="text-[11px] opacity-80">{slot.role}</span>
              <span className="text-ink">{slot.text}</span>
            </span>
          ))}
        </div>
        {preview.note ? <p className="text-xs font-semibold text-ink-muted">{preview.note}</p> : null}
      </div>
    );
  }

  if (preview.type === 'detective') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-white p-3.5 font-display text-sm font-bold text-ink sm:text-base">
        <span>{preview.before}</span>
        <span className="rounded-lg border-2 border-brand-orange bg-brand-orange/15 px-2.5 py-0.5 line-through">
          {preview.wrong}
        </span>
        <span>{preview.after}</span>
        <span className="text-ink-muted">&rarr;</span>
        <span className="rounded-lg bg-brand-green/15 px-2.5 py-0.5 font-extrabold text-brand-green-dark">
          {preview.fix}
        </span>
      </div>
    );
  }

  if (preview.type === 'vocab') {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
        <img
          src={preview.symbolUrl}
          alt={preview.symbolAlt}
          width={52}
          height={52}
          className="h-13 w-13 rounded-xl border border-ink/10 bg-cream object-contain p-1.5"
        />
        <div className="flex flex-wrap items-center gap-2 font-display text-sm font-extrabold sm:text-base">
          <span className="rounded-lg bg-cream px-3 py-1 text-ink">{preview.left}</span>
          <span className="text-brand-purple">{preview.connector}</span>
          <span className="rounded-lg bg-brand-green/15 px-3 py-1 text-brand-green-dark">{preview.right}</span>
        </div>
      </div>
    );
  }

  if (preview.type === 'reading') {
    return (
      <div className="flex flex-col gap-2 rounded-xl border border-ink/10 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full bg-brand-purple/15 px-2.5 py-0.5 text-[11px] font-extrabold text-brand-purple-dark">
            {preview.badge}
          </span>
          <p className="mt-1 font-display text-sm font-extrabold text-ink">{preview.title}</p>
          <p className="text-xs font-medium text-ink-muted">{preview.snippet}</p>
        </div>
        <span className="shrink-0 rounded-xl bg-cream px-3 py-1.5 text-xs font-bold text-ink">
          {preview.sampleQ}
        </span>
      </div>
    );
  }

  if (preview.type === 'counters') {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
        <div className="flex gap-1.5">
          {Array.from({ length: preview.a }).map((_, i) => (
            <span key={i} className="inline-block h-5 w-5 rounded-full bg-brand-purple" aria-hidden="true" />
          ))}
        </div>
        {preview.b !== undefined ? (
          <>
            <span className="font-display text-lg font-extrabold text-ink">+</span>
            <div className="flex gap-1.5">
              {Array.from({ length: preview.b }).map((_, i) => (
                <span key={i} className="inline-block h-5 w-5 rounded-full bg-brand-green" aria-hidden="true" />
              ))}
            </div>
          </>
        ) : null}
        <span className="font-display text-lg font-extrabold text-ink-muted">=</span>
        <span className="rounded-lg bg-brand-blue/15 px-3 py-1 font-display text-base font-extrabold text-brand-blue-dark">
          {preview.result}
        </span>
      </div>
    );
  }

  if (preview.type === 'rupiah') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-white p-3.5">
        {preview.bills.map((bill, idx) => (
          <span key={idx} className="inline-flex items-center gap-2">
            {idx > 0 ? <span className="font-display text-sm font-extrabold text-ink-muted">+</span> : null}
            <span className="rounded-xl border-2 border-brand-green/50 bg-brand-green/12 px-3 py-1.5 font-display text-sm font-extrabold text-brand-green-dark">
              {bill}
            </span>
          </span>
        ))}
        <span className="font-display text-sm font-extrabold text-ink-muted">&rarr;</span>
        <span className="rounded-xl bg-cream px-3 py-1.5 font-display text-sm font-extrabold text-ink">
          {preview.result}
        </span>
      </div>
    );
  }

  if (preview.type === 'clock') {
    const minuteAngle = preview.minutes * 6;
    const hourAngle = ((preview.hours % 12) + preview.minutes / 60) * 30;
    return (
      <div className="flex items-center gap-3.5 rounded-xl border border-ink/10 bg-white p-3.5">
        <svg viewBox="0 0 80 80" className="h-14 w-14 shrink-0" aria-hidden="true">
          <circle cx="40" cy="40" r="35" fill="#FDF8EC" stroke="#18181B" strokeWidth="3.5" />
          <line
            x1="40"
            y1="40"
            x2={40 + Math.cos(((hourAngle - 90) * Math.PI) / 180) * 16}
            y2={40 + Math.sin(((hourAngle - 90) * Math.PI) / 180) * 16}
            stroke="#18181B"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="40"
            y1="40"
            x2={40 + Math.cos(((minuteAngle - 90) * Math.PI) / 180) * 24}
            y2={40 + Math.sin(((minuteAngle - 90) * Math.PI) / 180) * 24}
            stroke="#0092E1"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="40" cy="40" r="3" fill="#835DFF" />
        </svg>
        <p className="font-display text-sm font-extrabold text-ink sm:text-base">{preview.caption}</p>
      </div>
    );
  }

  if (preview.type === 'shapes') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
        <div className="flex flex-wrap gap-2">
          {preview.labels.map((lbl, idx) => (
            <span
              key={idx}
              className="rounded-xl border border-brand-blue/30 bg-brand-blue/10 px-3 py-1 font-display text-xs font-extrabold text-brand-blue-dark sm:text-sm"
            >
              {lbl}
            </span>
          ))}
        </div>
        {preview.formula ? (
          <span className="rounded-lg bg-cream px-3 py-1 font-display text-xs font-extrabold text-ink">
            {preview.formula}
          </span>
        ) : null}
      </div>
    );
  }

  if (preview.type === 'fraction') {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
        <div className="flex overflow-hidden rounded-lg border-2 border-ink/20">
          {Array.from({ length: preview.den }).map((_, i) => (
            <span
              key={i}
              className={`h-7 w-6 border-r border-ink/15 last:border-r-0 ${
                i < preview.n1
                  ? 'bg-brand-purple'
                  : i < preview.n1 + preview.n2
                    ? 'bg-brand-green'
                    : 'bg-cream'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>
        <span className="font-display text-sm font-extrabold text-ink">
          {preview.n1}/{preview.den} + {preview.n2}/{preview.den} = {preview.n1 + preview.n2}/{preview.den}
        </span>
      </div>
    );
  }

  if (preview.type === 'steps') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-white p-3.5">
        {preview.items.map((step, idx) => (
          <span key={idx} className="inline-flex items-center gap-1.5">
            {idx > 0 ? <span className="text-xs font-bold text-ink-muted">&rarr;</span> : null}
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-cream px-2.5 py-1 text-xs font-bold text-ink">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-brand-orange font-display text-[11px] font-extrabold text-white">
                {idx + 1}
              </span>
              <span>{step}</span>
            </span>
          </span>
        ))}
      </div>
    );
  }

  if (preview.type === 'classify') {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 bg-white p-3.5">
        {preview.symbolUrl ? (
          <img
            src={preview.symbolUrl}
            alt={preview.symbolAlt ?? preview.item}
            width={48}
            height={48}
            className="h-12 w-12 rounded-xl border border-ink/10 bg-cream object-contain p-1"
          />
        ) : null}
        <span className="rounded-lg bg-cream px-3 py-1 font-display text-sm font-extrabold text-ink">
          {preview.item}
        </span>
        <span className="text-ink-muted">&rarr;</span>
        <div className="flex flex-wrap gap-1.5">
          {preview.categories.map((cat, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-brand-orange/35 bg-brand-orange/10 px-2.5 py-1 text-xs font-extrabold text-ink"
            >
              {cat}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {preview.chips.map((chip, idx) => (
        <div key={idx} className="rounded-xl border border-ink/10 bg-white px-3 py-2.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-muted">
            {chip.label}
          </p>
          <p className="mt-0.5 font-display text-sm font-extrabold text-ink">
            {chip.sample}
          </p>
        </div>
      ))}
    </div>
  );
}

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
                      {lvl.subtitle}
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
          <h2 id="ringkasan-materi-heading" className="font-display text-sm font-extrabold uppercase tracking-wide text-ink">
            Ringkasan Singkat: {studyBrief.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            {studyBrief.summary}
          </p>

          {studyVisual ? <div className="mt-3">{studyVisual}</div> : null}

          <div className="mt-3">
            <StudyPreviewVisual preview={studyBrief.preview} />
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
