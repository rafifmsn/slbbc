import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TactileButton } from '../ui/TactileButton';
import { ConcretePhoto } from './ConcretePhoto';
import { ModuleEntryGate } from './ModuleEntryGate';
import { SessionSummaryCard } from './SessionSummaryCard';
import { SpeakButton } from './SpeakButton';
import { TeacherSettingsModal } from './TeacherSettingsModal';
import { generatePengetahuanRound } from '../../lib/pengetahuan/generator';
import { getPengetahuanStudyBrief } from '../../data/pengetahuan/study-briefs';
import { getLevelMeta, loadSavedLevel, saveLevel, type LearningLevel } from '../../lib/belajar/levels';
import { readPengetahuanQuery } from '../../lib/belajar/urlParams';
import { buildPengetahuanSpeechText } from '../../lib/belajar/tts';
import { recordTelemetrySession } from '../../lib/belajar/telemetry';
import { buildDeterministicSummary } from '../../lib/literacy/summary';
import type { AnswerOutcome, ExerciseItem } from '../../lib/literacy/types';
import type {
  PengetahuanExercise,
  PengetahuanTopic,
  PengetahuanTopicKind,
} from '../../lib/pengetahuan/types';

export interface PengetahuanHubProps {
  initialExercises?: PengetahuanExercise[];
  roundSize?: number;
}

const TOPIC_OPTIONS: Array<{ value: PengetahuanTopic; label: string }> = [
  { value: 'mixed', label: 'Semua Topik' },
  { value: 'tubuh', label: 'Tubuh & Kesehatan' },
  { value: 'alam', label: 'Alam & Sains' },
  { value: 'sosial', label: 'Sosial & Lingkungan' },
  { value: 'keselamatan', label: 'Keselamatan & Kemandirian' },
];

const TOPIC_BADGE: Record<PengetahuanTopicKind, { label: string; className: string }> = {
  tubuh: { label: 'Tubuh & Kesehatan', className: 'bg-brand-green text-white' },
  alam: { label: 'Alam & Sains', className: 'bg-brand-blue text-white' },
  sosial: { label: 'Sosial & Lingkungan', className: 'bg-brand-purple text-white' },
  keselamatan: { label: 'Keselamatan & Kemandirian', className: 'bg-brand-orange text-white' },
};

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as Document & { webkitFullscreenEnabled?: boolean };
  return Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
}

function toSummaryExercises(items: PengetahuanExercise[]): ExerciseItem[] {
  return items.map((item) => ({
    id: item.id,
    kind: item.kind === 'sequence' ? 'spok_order' : 'vocab_synonym',
    skillId: item.skillId,
    photoLabel: item.photoLabel ?? item.topic,
    promptText: item.promptText,
    answer: item.answer,
    choices: item.choices,
    hints: item.hints,
    explanation: item.explanation,
  }));
}

export function PengetahuanHub({ initialExercises, roundSize = 10 }: PengetahuanHubProps) {
  const initialQuery = useMemo(() => (initialExercises ? null : readPengetahuanQuery()), [initialExercises]);
  const effectiveRoundSize = initialQuery?.count ?? roundSize;
  const initialLevel: LearningLevel = initialQuery?.level ?? loadSavedLevel();
  const initialTopic: PengetahuanTopic = initialQuery?.topic ?? 'mixed';

  const [level, setLevel] = useState<LearningLevel>(initialLevel);
  const [topic, setTopic] = useState<PengetahuanTopic>(initialTopic);
  const [hasStarted, setHasStarted] = useState<boolean>(
    () => Boolean(initialExercises) || Boolean(initialQuery?.autostart),
  );
  const [seed, setSeed] = useState<number>(() => Date.now());
  const [exercises, setExercises] = useState<PengetahuanExercise[]>(() =>
    initialExercises ??
    generatePengetahuanRound({
      level: initialLevel,
      topic: initialTopic,
      count: effectiveRoundSize,
      seed: Date.now(),
    }),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<AnswerOutcome[]>([]);
  const [showSummary, setShowSummary] = useState(false);

  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [placedStepIndices, setPlacedStepIndices] = useState<number[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [feedback, setFeedback] = useState<{ status: 'correct' | 'wrong' | 'skipped'; message: string } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenCapable, setFullscreenCapable] = useState(false);

  const hubContainerRef = useRef<HTMLDivElement | null>(null);
  const questionStartMsRef = useRef<number>(Date.now());

  const currentExercise = exercises[currentIndex];
  const isFinished = showSummary && exercises.length > 0;

  useEffect(() => {
    setFullscreenCapable(isFullscreenSupported());
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  useEffect(() => {
    setSelectedChoice(null);
    setPlacedStepIndices([]);
    setHintsUsed(0);
    setFeedback(null);
    questionStartMsRef.current = Date.now();
  }, [currentIndex, currentExercise]);

  const toggleFullscreen = useCallback(async () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void>;
    };
    const el = (hubContainerRef.current ?? document.documentElement) as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      } else {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection
    }
  }, []);

  const handleLevelChange = useCallback((nextLevel: LearningLevel) => {
    setLevel(nextLevel);
    saveLevel(nextLevel);
  }, []);

  const startNewRound = useCallback(
    (nextTopic: PengetahuanTopic = topic, nextLevel: LearningLevel = level) => {
      const nextSeed = seed + 157;
      const nextExercises = generatePengetahuanRound({
        level: nextLevel,
        topic: nextTopic,
        count: effectiveRoundSize,
        seed: nextSeed,
      });
      setSeed(nextSeed);
      setLevel(nextLevel);
      saveLevel(nextLevel);
      setTopic(nextTopic);
      setExercises(nextExercises);
      setCurrentIndex(0);
      setOutcomes([]);
      setShowSummary(false);
      setFeedback(null);
      setHasStarted(true);
    },
    [effectiveRoundSize, level, seed, topic],
  );

  const handlePlaceStep = useCallback(
    (idx: number) => {
      if (feedback) return;
      setPlacedStepIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    },
    [feedback],
  );

  const handleRemoveStep = useCallback(
    (idx: number) => {
      if (feedback) return;
      setPlacedStepIndices((prev) => prev.filter((item) => item !== idx));
    },
    [feedback],
  );

  const handleHint = useCallback(() => {
    if (!currentExercise || feedback || hintsUsed >= 2) return;
    setHintsUsed((prev) => prev + 1);
  }, [currentExercise, feedback, hintsUsed]);

  const handleSkip = useCallback(() => {
    if (!currentExercise || feedback) return;
    const expectedText = Array.isArray(currentExercise.answer)
      ? currentExercise.answer.join(' -> ')
      : currentExercise.answer;
    setFeedback({
      status: 'skipped',
      message: `Jawaban yang tepat: "${expectedText}". ${currentExercise.explanation}`,
    });
    setOutcomes((prev) => [
      ...prev,
      {
        exerciseId: currentExercise.id,
        skillId: currentExercise.skillId,
        targetAnswer: expectedText,
        correct: false,
        hintsUsed,
        skipped: true,
        userAnswer: '',
        responseTimeMs: Math.max(0, Date.now() - questionStartMsRef.current),
        inputMethod: 'click',
      },
    ]);
  }, [currentExercise, feedback, hintsUsed]);

  const handleSubmit = useCallback(() => {
    if (!currentExercise || feedback) return;

    let isCorrect = false;
    let userAnswerText = '';
    const expectedText = Array.isArray(currentExercise.answer)
      ? currentExercise.answer.join(' -> ')
      : currentExercise.answer;

    if (currentExercise.kind === 'sequence') {
      if (placedStepIndices.length !== currentExercise.choices.length) return;
      const orderedUser = placedStepIndices.map((idx) => currentExercise.choices[idx]);
      userAnswerText = orderedUser.join(' -> ');
      isCorrect =
        Array.isArray(currentExercise.answer) &&
        orderedUser.every((step, idx) => step === currentExercise.answer[idx]);
    } else {
      if (!selectedChoice) return;
      userAnswerText = selectedChoice;
      isCorrect = selectedChoice === currentExercise.answer;
    }

    setFeedback({
      status: isCorrect ? 'correct' : 'wrong',
      message: isCorrect
        ? `Benar! ${currentExercise.explanation}`
        : `Belum tepat. Jawaban yang benar: "${expectedText}". ${currentExercise.explanation}`,
    });

    setOutcomes((prev) => [
      ...prev,
      {
        exerciseId: currentExercise.id,
        skillId: currentExercise.skillId,
        targetAnswer: expectedText,
        correct: isCorrect,
        hintsUsed,
        skipped: false,
        userAnswer: userAnswerText,
        responseTimeMs: Math.max(0, Date.now() - questionStartMsRef.current),
        inputMethod: 'click',
      },
    ]);
  }, [currentExercise, feedback, hintsUsed, placedStepIndices, selectedChoice]);

  const handleNext = useCallback(() => {
    if (!feedback) return;
    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  }, [currentIndex, exercises.length, feedback]);

  useEffect(() => {
    if (!hasStarted || settingsOpen) return;
    if (isFinished) {
      const onFinishKey = (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          startNewRound();
        }
      };
      window.addEventListener('keydown', onFinishKey);
      return () => window.removeEventListener('keydown', onFinishKey);
    }
    if (!currentExercise) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        if (!feedback) {
          event.preventDefault();
          handleSkip();
        }
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'h') {
        if (!feedback) {
          event.preventDefault();
          handleHint();
        }
        return;
      }
      if (feedback) {
        if (event.key === 'Enter') {
          event.preventDefault();
          handleNext();
        }
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        handleSubmit();
        return;
      }
      if (event.key === 'h' || event.key === 'H') {
        event.preventDefault();
        handleHint();
        return;
      }
      if (currentExercise.kind === 'sequence' && event.key === 'Backspace') {
        event.preventDefault();
        setPlacedStepIndices((prev) => prev.slice(0, -1));
        return;
      }
      const num = Number(event.key);
      if (num >= 1 && num <= currentExercise.choices.length) {
        event.preventDefault();
        if (currentExercise.kind === 'sequence') {
          handlePlaceStep(num - 1);
        } else {
          setSelectedChoice(currentExercise.choices[num - 1]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentExercise,
    feedback,
    handleHint,
    handleNext,
    handlePlaceStep,
    handleSkip,
    handleSubmit,
    hasStarted,
    isFinished,
    settingsOpen,
    startNewRound,
  ]);

  const summary = useMemo(
    () => (isFinished ? buildDeterministicSummary(outcomes, `pengetahuan-${seed}`) : null),
    [isFinished, outcomes, seed],
  );

  useEffect(() => {
    if (!isFinished || !summary) return;
    recordTelemetrySession({
      summary,
      outcomes,
      module: 'pengetahuan',
      level,
      topic,
    });
  }, [isFinished, level, outcomes, summary, topic]);

  const speechText = useMemo(
    () => (currentExercise ? buildPengetahuanSpeechText(currentExercise) : ''),
    [currentExercise],
  );
  const summaryExercises = useMemo(() => toSummaryExercises(exercises), [exercises]);
  const studyBrief = useMemo(() => getPengetahuanStudyBrief(level, topic), [level, topic]);
  const levelMeta = getLevelMeta(level);
  const progressPercent = exercises.length > 0 ? Math.round((outcomes.length / exercises.length) * 100) : 0;

  if (!hasStarted) {
    return (
      <ModuleEntryGate
        moduleTitle="Pengetahuan Umum"
        moduleSubtitle="Pilih level kemampuan dan topik IPAS, IPA/IPS terapan, atau keselamatan."
        accentColor="orange"
        level={level}
        onLevelChange={handleLevelChange}
        topics={TOPIC_OPTIONS}
        selectedTopic={topic}
        onTopicChange={setTopic}
        studyBrief={studyBrief}
        onStart={() => startNewRound(topic, level)}
      />
    );
  }

  return (
    <div
      ref={hubContainerRef}
      className={`mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 ${isFullscreen ? 'min-h-screen bg-cream' : ''}`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pilih topik pengetahuan umum">
          <button
            type="button"
            onClick={() => setHasStarted(false)}
            className="rounded-xl border-2 border-ink/15 bg-cream px-3 py-1.5 font-display text-xs font-extrabold text-ink hover:border-brand-orange sm:text-sm"
          >
            &larr; {levelMeta.shortLabel}
          </button>
          {TOPIC_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={topic === opt.value}
              onClick={() => startNewRound(opt.value, level)}
              className={`rounded-xl border-2 px-3 py-1.5 font-display text-xs font-extrabold transition-colors sm:text-sm ${
                topic === opt.value
                  ? 'border-brand-orange-dark bg-brand-orange text-white'
                  : 'border-ink/10 bg-white text-ink hover:border-brand-orange/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
          <span className="rounded-full bg-white px-3 py-1 text-ink shadow-2xs">
            Soal {Math.min(currentIndex + 1, exercises.length)}/{exercises.length}
          </span>
          {fullscreenCapable ? (
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-ink/15 bg-white text-ink/75 hover:border-brand-orange hover:text-brand-orange"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {isFullscreen ? (
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                ) : (
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                )}
              </svg>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Pengaturan Guru"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-ink/15 bg-white text-ink/75 hover:border-brand-orange hover:text-brand-orange"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="mb-6 h-3.5 w-full overflow-hidden rounded-full bg-cream-dark" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full rounded-full bg-brand-orange transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {isFinished && summary ? (
        <SessionSummaryCard
          summary={summary}
          exercises={summaryExercises}
          outcomes={outcomes}
          moduleId="pengetahuan"
          level={level}
          onRestart={() => startNewRound(topic, level)}
          onChangeSetup={() => setHasStarted(false)}
        />
      ) : currentExercise ? (
        <article className="hc-card rounded-[2rem] border-2 border-ink/10 bg-white p-5 shadow-sm sm:p-8">
          <div className="mx-auto flex max-w-2xl flex-col items-center space-y-5">
            {currentExercise.photoUrl ? (
              <div className="w-full max-w-xs">
                <ConcretePhoto
                  key={currentExercise.id}
                  src={currentExercise.photoUrl}
                  label={currentExercise.photoLabel ?? currentExercise.topic}
                />
              </div>
            ) : null}

            <div className="flex w-full flex-col items-center space-y-3 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className={`rounded-full px-3.5 py-1 font-display text-xs font-extrabold ${TOPIC_BADGE[currentExercise.topic].className}`}>
                  {TOPIC_BADGE[currentExercise.topic].label}
                </span>
                {currentExercise.scenarioBadge ? (
                  <span className="rounded-full bg-cream-dark px-3.5 py-1 font-display text-xs font-extrabold text-ink">
                    {currentExercise.scenarioBadge}
                  </span>
                ) : null}
                <SpeakButton text={speechText} />
              </div>
              <h1 className="font-display text-xl font-extrabold leading-snug text-ink sm:text-2xl">
                {currentExercise.promptText}
              </h1>
            </div>

            {currentExercise.kind === 'sequence' ? (
              <div className="w-full space-y-4">
                <div className="space-y-2.5" aria-label="Urutan langkah terpilih">
                  {currentExercise.choices.map((_, slotIdx) => {
                    const tileIdx = placedStepIndices[slotIdx];
                    const stepText = tileIdx !== undefined ? currentExercise.choices[tileIdx] : null;
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        disabled={!stepText || Boolean(feedback)}
                        onClick={() => tileIdx !== undefined && handleRemoveStep(tileIdx)}
                        className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                          stepText
                            ? 'border-brand-orange bg-white shadow-xs hover:opacity-85'
                            : 'border-dashed border-brand-orange/40 bg-brand-orange/5'
                        }`}
                      >
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-orange font-display text-xs font-extrabold text-white">
                          {slotIdx + 1}
                        </span>
                        <span className="font-display text-sm font-extrabold text-ink sm:text-base">
                          {stepText ?? `Pilih langkah ke-${slotIdx + 1}...`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2.5" aria-label="Pilihan langkah">
                  {currentExercise.choices.map((step, idx) => {
                    const isUsed = placedStepIndices.includes(idx);
                    return (
                      <button
                        key={`${step}-${idx}`}
                        type="button"
                        disabled={isUsed || Boolean(feedback)}
                        onClick={() => handlePlaceStep(idx)}
                        className={`btn-tactile justify-start px-4 py-3 text-left text-sm sm:text-base ${
                          isUsed ? 'btn-tactile-ghost opacity-35' : 'btn-tactile-ghost hover:border-brand-orange'
                        }`}
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cream-dark text-xs font-extrabold text-ink">
                          {idx + 1}
                        </span>
                        <span className="leading-snug">{step}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pilihan jawaban pengetahuan umum">
                {currentExercise.choices.map((choice, idx) => {
                  const isSelected = selectedChoice === choice;
                  return (
                    <button
                      key={`${choice}-${idx}`}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={Boolean(feedback)}
                      onClick={() => setSelectedChoice(choice)}
                      className={`btn-tactile justify-start px-4 py-3.5 text-left text-base ${
                        isSelected ? 'btn-tactile-primary' : 'btn-tactile-ghost'
                      }`}
                    >
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-cream-dark text-ink'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="leading-snug">{choice}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {hintsUsed > 0 ? (
              <div className="w-full space-y-1.5 rounded-2xl border-2 border-brand-yellow bg-brand-yellow/15 p-4 text-sm font-semibold text-ink">
                <p>{currentExercise.hints[0]}</p>
                {hintsUsed >= 2 ? <p>{currentExercise.hints[1]}</p> : null}
              </div>
            ) : null}

            {feedback ? (
              <div
                role="status"
                aria-live="polite"
                className={`w-full rounded-2xl border-2 p-4 text-sm font-bold sm:text-base ${
                  feedback.status === 'correct'
                    ? 'border-brand-green bg-brand-green/12 text-brand-green-dark'
                    : 'border-brand-orange bg-brand-orange/12 text-ink'
                }`}
              >
                {feedback.message}
              </div>
            ) : null}

            <div className="flex w-full flex-wrap items-center justify-center gap-2.5 pt-2">
              {!feedback ? (
                <>
                  <TactileButton
                    variant="warning"
                    size="md"
                    shortcutHint="⌘H"
                    disabled={hintsUsed >= 2}
                    onClick={handleHint}
                  >
                    Petunjuk ({hintsUsed}/2)
                  </TactileButton>
                  <TactileButton
                    variant="ghost"
                    size="md"
                    shortcutHint="⌘K"
                    onClick={handleSkip}
                  >
                    Lihat Jawaban
                  </TactileButton>
                  <TactileButton
                    variant="success"
                    size="md"
                    shortcutHint="Enter"
                    disabled={
                      currentExercise.kind === 'sequence'
                        ? placedStepIndices.length !== currentExercise.choices.length
                        : !selectedChoice
                    }
                    onClick={handleSubmit}
                  >
                    Periksa Jawaban
                  </TactileButton>
                </>
              ) : (
                <TactileButton variant="primary" size="lg" shortcutHint="Enter" onClick={handleNext}>
                  {currentIndex + 1 < exercises.length ? 'Soal Berikutnya' : 'Lihat Ringkasan'}
                </TactileButton>
              )}
            </div>
          </div>
        </article>
      ) : null}

      {!isFinished && currentExercise?.photoUrl?.startsWith('/symbols/mulberry/') ? (
        <p className="mt-6 text-center text-xs font-medium text-ink-muted">
          Simbol visual AAC:{' '}
          <a
            href="https://mulberrysymbols.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline hover:text-ink"
          >
            Mulberry Symbols
          </a>{' '}
          (CC BY-SA 2.0 UK).
        </p>
      ) : null}

      <TeacherSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
