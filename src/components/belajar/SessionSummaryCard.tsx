import { useEffect, useState } from 'react';
import { TactileButton } from '../ui/TactileButton';
import { LazyAiReviewCard } from './LazyAiReviewCard';
import { formatSkillLabel } from '../../lib/literacy/summary';
import {
  formatModuleName,
  getKnownStudentNames,
  loadTelemetryRecords,
  updateTelemetryStudentName,
} from '../../lib/belajar/telemetry';
import type { LearningLevel } from '../../lib/belajar/levels';
import type { ModuleId } from '../../lib/belajar/urlParams';
import type { AnswerOutcome, DeterministicSummary, ExerciseItem } from '../../lib/literacy/types';

interface SessionSummaryCardProps {
  summary: DeterministicSummary;
  exercises: ExerciseItem[];
  outcomes: AnswerOutcome[];
  moduleId?: ModuleId;
  level?: LearningLevel;
  onRestart: () => void;
  onChangeSetup?: () => void;
}

const BADGE_META = {
  bintang_emas: {
    title: 'Bintang Emas!',
    subtitle: 'Hebat sekali! Pemahaman materimu di ronde ini sangat kuat.',
    mascot: '/svg/mascot-ceria-sun.svg',
    pillClass: 'bg-brand-yellow text-ink',
  },
  semangat_hebat: {
    title: 'Semangat Hebat!',
    subtitle: 'Bagus! Terus berlatih agar semua materi makin lancar.',
    mascot: '/svg/mascot-budi-star.svg',
    pillClass: 'bg-brand-purple text-white',
  },
  terus_berlatih: {
    title: 'Terus Berlatih!',
    subtitle: 'Tidak apa-apa salah. Setiap latihan membuatmu semakin pintar.',
    mascot: '/svg/mascot-tumbuh-clover.svg',
    pillClass: 'bg-brand-green text-white',
  },
} as const;

export function SessionSummaryCard({
  summary,
  exercises,
  outcomes,
  moduleId,
  level,
  onRestart,
  onChangeSetup,
}: SessionSummaryCardProps) {
  const [studentName, setStudentName] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [knownNames, setKnownNames] = useState<string[]>([]);

  useEffect(() => {
    setKnownNames(getKnownStudentNames(loadTelemetryRecords()));
  }, [summary.sessionId]);

  const badge = BADGE_META[summary.encouragementBadge];
  const missedPairs = outcomes
    .map((outcome) => ({
      outcome,
      exercise: exercises.find((e) => e.id === outcome.exerciseId),
    }))
    .filter((pair) => pair.exercise && (!pair.outcome.correct || pair.outcome.skipped));

  const handleSaveName = (event: { preventDefault(): void }) => {
    event.preventDefault();
    updateTelemetryStudentName(summary.sessionId, studentName);
    setKnownNames(getKnownStudentNames(loadTelemetryRecords()));
    setSavedNotice(true);
  };

  return (
    <section
      aria-label="Ringkasan Sesi Belajar"
      className="hc-card mx-auto max-w-3xl rounded-[2rem] border-2 border-ink/10 bg-white p-6 shadow-sm sm:p-10"
    >
      <div className="flex flex-col items-center text-center">
        <img
          src={badge.mascot}
          alt=""
          width={112}
          height={112}
          className="h-24 w-24 sm:h-28 sm:w-28"
          aria-hidden="true"
        />
        <span className={`mt-3 rounded-full px-4 py-1 font-display text-sm font-extrabold ${badge.pillClass}`}>
          {badge.title}
        </span>
        <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Skor Ronde: {summary.correctCount}/{summary.totalCount}
        </h2>
        <p className="mt-2 max-w-md text-base text-ink-muted">{badge.subtitle}</p>
        {studentName.trim() ? (
          <p className="mt-2 text-sm font-bold text-ink">
            Peserta didik: {studentName.trim()}
            {moduleId ? ` · ${formatModuleName(moduleId)}` : ''}
            {level ? ` · ${level === 'dasar' ? 'Level 1' : level === 'sdlb' ? 'Level 2' : 'Level 3'}` : ''}
          </p>
        ) : null}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-cream p-4 text-center">
          <p className="font-display text-2xl font-extrabold text-brand-purple sm:text-3xl">
            {summary.accuracyPercent}%
          </p>
          <p className="mt-0.5 text-xs font-bold text-ink-muted sm:text-sm">Akurasi</p>
        </div>
        <div className="rounded-2xl bg-cream p-4 text-center">
          <p className="font-display text-2xl font-extrabold text-brand-blue sm:text-3xl">
            {summary.hintsUsed}
          </p>
          <p className="mt-0.5 text-xs font-bold text-ink-muted sm:text-sm">Petunjuk</p>
        </div>
        <div className="rounded-2xl bg-cream p-4 text-center">
          <p className="font-display text-2xl font-extrabold text-brand-orange sm:text-3xl">
            {summary.skippedCount}
          </p>
          <p className="mt-0.5 text-xs font-bold text-ink-muted sm:text-sm">Dilewati</p>
        </div>
      </div>

      {summary.weakSkills.length > 0 ? (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-cream/60 p-4">
          <p className="font-display text-sm font-extrabold text-ink">
            Topik yang akan diulang di ronde berikutnya:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {summary.weakSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-ink shadow-2xs"
              >
                {formatSkillLabel(skill)}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {missedPairs.length > 0 ? (
        <div className="mt-6 space-y-3">
          <h3 className="font-display text-lg font-extrabold text-ink">
            Ulasan Soal ({missedPairs.length})
          </h3>
          <ul className="space-y-2.5">
            {missedPairs.map(({ outcome, exercise }) => {
              if (!exercise) return null;
              const expectedText = Array.isArray(exercise.answer)
                ? exercise.answer.join(' ')
                : exercise.answer;
              return (
                <li key={outcome.exerciseId} className="rounded-2xl border border-ink/10 bg-cream p-4">
                  <p className="text-sm font-bold text-ink">
                    Jawaban benar: <span className="text-brand-green-dark">{expectedText}</span>
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">{exercise.explanation}</p>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="no-print mt-6 rounded-2xl border-2 border-ink/10 bg-cream/70 p-4">
        <form onSubmit={handleSaveName} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <label htmlFor="ppi-student-name" className="sr-only">
              Nama siswa untuk arsip PPI (opsional)
            </label>
            <input
              id="ppi-student-name"
              type="text"
              list="ppi-known-students"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                setSavedNotice(false);
              }}
              placeholder="Nama siswa (opsional untuk arsip PPI)..."
              autoComplete="off"
              className="min-h-[51px] w-full rounded-2xl border-2 border-ink/15 bg-white px-4 py-3 text-sm font-semibold text-ink placeholder:text-ink/40 focus:border-brand-purple focus:outline-none sm:text-base"
            />
            <datalist id="ppi-known-students">
              {knownNames.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <TactileButton type="submit" variant="secondary" size="md">
              Simpan Nama
            </TactileButton>
            <TactileButton
              type="button"
              variant="ghost"
              size="md"
              onClick={() => window.print()}
            >
              Cetak / PDF
            </TactileButton>
          </div>
        </form>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
          <span>
            {savedNotice
              ? 'Tersimpan lokal di perangkat ini untuk rekap PPI.'
              : 'Skor sesi ini otomatis tercatat lokal di perangkat tanpa mengirim data ke server.'}
          </span>
          <a href="/belajar/rekap" className="font-bold text-brand-purple-dark underline hover:text-ink">
            Lihat Rekap &amp; Ekspor
          </a>
        </div>
      </div>

      <LazyAiReviewCard summary={summary} outcomes={outcomes} />

      <div className="no-print mt-8 flex flex-wrap justify-center gap-3">
        {onChangeSetup ? (
          <TactileButton variant="ghost" size="lg" onClick={onChangeSetup}>
            Ubah Level / Topik
          </TactileButton>
        ) : null}
        <TactileButton variant="primary" size="lg" shortcutHint="Enter" onClick={onRestart}>
          Main Ronde Baru
        </TactileButton>
      </div>
    </section>
  );
}
