import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TactileButton } from '../ui/TactileButton';
import { ConcretePhoto } from './ConcretePhoto';
import { ModuleEntryGate } from './ModuleEntryGate';
import { SessionSummaryCard } from './SessionSummaryCard';
import { SibiCameraPanel } from './SibiCameraPanel';
import { SpeakButton } from './SpeakButton';
import { TeacherSettingsModal } from './TeacherSettingsModal';
import { generateRound } from '../../lib/literacy/generator';
import { loadMasteryMap, saveMasteryMap, updateMastery } from '../../lib/literacy/bkt';
import { checkExerciseAnswer, revealMaskedLetter } from '../../lib/literacy/checkAnswer';
import { buildDeterministicSummary } from '../../lib/literacy/summary';
import { getLevelMeta, loadSavedLevel, saveLevel, type LearningLevel } from '../../lib/belajar/levels';
import { readBahasaQuery } from '../../lib/belajar/urlParams';
import { buildBahasaSpeechText } from '../../lib/belajar/tts';
import { recordTelemetrySession } from '../../lib/belajar/telemetry';
import { getBahasaStudyBrief } from '../../data/literacy/study-briefs';
import type {
  AnswerOutcome,
  ExerciseItem,
  ExerciseKind,
  InputMethod,
  MasteryRecord,
} from '../../lib/literacy/types';
import type { StaticSibiLetter } from '../../lib/sibi/types';

export interface LiteracyHubProps {
  initialExercises?: ExerciseItem[];
  roundSize?: number;
}

type ModeFilter = ExerciseKind | 'mixed';

const MODE_OPTIONS: Array<{ value: ModeFilter; label: string }> = [
  { value: 'mixed', label: 'Semua Mode' },
  { value: 'masked_spelling', label: 'Ejaan Kata' },
  { value: 'rakit_imbuhan', label: 'Rakit Imbuhan' },
  { value: 'spok_order', label: 'Susun SPOK' },
  { value: 'eyd_baku', label: 'Detektif Kalimat' },
  { value: 'vocab_synonym', label: 'Kosakata' },
  { value: 'reading_functional', label: 'Bacaan Fungsional' },
];

const KIND_BADGE: Record<ExerciseKind, { label: string; className: string }> = {
  masked_spelling: { label: 'Ejaan & Rumpang', className: 'bg-brand-purple text-white' },
  rakit_imbuhan: { label: 'Rakit Imbuhan', className: 'bg-brand-yellow text-ink' },
  spok_order: { label: 'Susun SPOK', className: 'bg-brand-blue text-white' },
  eyd_baku: { label: 'Detektif Kalimat', className: 'bg-brand-orange text-white' },
  vocab_synonym: { label: 'Kosakata & Lawan Kata', className: 'bg-brand-green text-white' },
  reading_functional: { label: 'Bacaan Fungsional', className: 'bg-brand-purple-dark text-white' },
};

const SPOK_SLOT_STYLES = [
  { role: 'Subjek', border: 'border-brand-blue', bg: 'bg-brand-blue', tint: 'bg-brand-blue/10 text-brand-blue-dark' },
  { role: 'Predikat', border: 'border-brand-purple', bg: 'bg-brand-purple', tint: 'bg-brand-purple/10 text-brand-purple-dark' },
  { role: 'Objek', border: 'border-brand-orange', bg: 'bg-brand-orange', tint: 'bg-brand-orange/10 text-brand-orange-dark' },
  { role: 'Keterangan', border: 'border-brand-green', bg: 'bg-brand-green', tint: 'bg-brand-green/10 text-brand-green-dark' },
] as const;

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as Document & { webkitFullscreenEnabled?: boolean };
  return Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
}

export function LiteracyHub({ initialExercises, roundSize = 10 }: LiteracyHubProps) {
  const initialQuery = useMemo(() => (initialExercises ? null : readBahasaQuery()), [initialExercises]);
  const effectiveRoundSize = initialQuery?.count ?? roundSize;
  const initialLevel: LearningLevel = initialQuery?.level ?? loadSavedLevel();
  const initialMode: ModeFilter = initialQuery?.topic ?? 'mixed';

  const [level, setLevel] = useState<LearningLevel>(initialLevel);
  const [modeFilter, setModeFilter] = useState<ModeFilter>(initialMode);
  const [hasStarted, setHasStarted] = useState<boolean>(
    () => Boolean(initialExercises) || Boolean(initialQuery?.autostart),
  );
  const [mastery, setMastery] = useState<Record<string, MasteryRecord>>(() => loadMasteryMap());
  const [seed, setSeed] = useState<number>(() => Date.now());
  const [exercises, setExercises] = useState<ExerciseItem[]>(() =>
    initialExercises ??
    generateRound({
      mode: initialMode,
      level: initialLevel,
      mastery: loadMasteryMap(),
      count: effectiveRoundSize,
      seed: Date.now(),
    }),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<AnswerOutcome[]>([]);
  const [showSummary, setShowSummary] = useState(false);

  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [placedTileIndices, setPlacedTileIndices] = useState<number[]>([]);
  const [detectiveStep, setDetectiveStep] = useState<'find_error' | 'pick_fix'>('find_error');
  const [detectiveNotice, setDetectiveNotice] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealedMask, setRevealedMask] = useState('');
  const [feedback, setFeedback] = useState<{ status: 'correct' | 'wrong' | 'skipped'; message: string } | null>(null);
  const [sibiEnabled, setSibiEnabled] = useState<boolean>(() => Boolean(initialQuery?.sibi));
  const [sibiNotice, setSibiNotice] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenCapable, setFullscreenCapable] = useState(false);

  const hubContainerRef = useRef<HTMLDivElement | null>(null);
  const spellingInputRef = useRef<HTMLInputElement | null>(null);
  const questionStartMsRef = useRef<number>(Date.now());
  const editCountRef = useRef<number>(0);
  const inputMethodRef = useRef<InputMethod>('click');

  const currentExercise = exercises[currentIndex];
  const isFinished = showSummary && exercises.length > 0;
  const usesTextInput =
    currentExercise?.kind === 'masked_spelling' ||
    (currentExercise?.kind === 'rakit_imbuhan' && currentExercise.inputMode === 'type');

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
    setTypedAnswer('');
    setSelectedChoice(null);
    setPlacedTileIndices([]);
    setDetectiveStep(currentExercise?.sentenceTokens ? 'find_error' : 'pick_fix');
    setDetectiveNotice(null);
    setHintsUsed(0);
    setFeedback(null);
    setRevealedMask(currentExercise?.maskedDisplay ?? '');
    questionStartMsRef.current = Date.now();
    editCountRef.current = 0;
    inputMethodRef.current = usesTextInput ? 'keyboard' : 'click';
    if (usesTextInput) {
      spellingInputRef.current?.focus();
    }
  }, [currentIndex, currentExercise, usesTextInput]);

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
      // Ignore fullscreen rejection if browser blocks it
    }
  }, []);

  const handleLevelChange = useCallback((nextLevel: LearningLevel) => {
    setLevel(nextLevel);
    saveLevel(nextLevel);
  }, []);

  const startNewRound = useCallback(
    (nextMode: ModeFilter = modeFilter, nextLevel: LearningLevel = level) => {
      const nextSeed = seed + 97;
      const nextExercises = generateRound({
        mode: nextMode,
        level: nextLevel,
        mastery,
        count: effectiveRoundSize,
        seed: nextSeed,
      });
      setSeed(nextSeed);
      setLevel(nextLevel);
      saveLevel(nextLevel);
      setModeFilter(nextMode);
      setExercises(nextExercises);
      setCurrentIndex(0);
      setOutcomes([]);
      setShowSummary(false);
      setFeedback(null);
      setHasStarted(true);
    },
    [effectiveRoundSize, level, mastery, modeFilter, seed],
  );

  const recordOutcome = useCallback(
    (outcome: AnswerOutcome) => {
      setOutcomes((prev) => [...prev, outcome]);
      setMastery((prev) => {
        const updated = {
          ...prev,
          [outcome.skillId]: updateMastery(prev[outcome.skillId], outcome, new Date().toISOString()),
        };
        saveMasteryMap(updated);
        return updated;
      });
    },
    [],
  );

  const handleHint = useCallback(() => {
    if (!currentExercise || feedback) return;
    if (hintsUsed >= 2) return;
    const nextHintCount = hintsUsed + 1;
    setHintsUsed(nextHintCount);
    if (
      currentExercise.kind === 'masked_spelling' &&
      nextHintCount === 1 &&
      typeof currentExercise.answer === 'string'
    ) {
      setRevealedMask((prev) => revealMaskedLetter(currentExercise.answer as string, prev));
    }
  }, [currentExercise, feedback, hintsUsed]);

  const handleSkip = useCallback(() => {
    if (!currentExercise || feedback) return;
    const expectedText = Array.isArray(currentExercise.answer)
      ? currentExercise.answer.join(' ')
      : currentExercise.answer;

    setFeedback({
      status: 'skipped',
      message: `Jawaban yang tepat: "${expectedText}". ${currentExercise.explanation}`,
    });

    recordOutcome({
      exerciseId: currentExercise.id,
      skillId: currentExercise.skillId,
      kind: currentExercise.kind,
      targetAnswer: expectedText,
      correct: false,
      hintsUsed,
      skipped: true,
      userAnswer: '',
      responseTimeMs: Math.max(0, Date.now() - questionStartMsRef.current),
      inputMethod: inputMethodRef.current,
      editCount: editCountRef.current,
    });
  }, [currentExercise, feedback, hintsUsed, recordOutcome]);

  const handleSubmit = useCallback(
    (overrideChoice?: string) => {
      if (!currentExercise || feedback) return;

      let candidate: string | string[];
      if (usesTextInput) {
        if (!typedAnswer.trim()) return;
        candidate = typedAnswer;
      } else if (currentExercise.kind === 'spok_order') {
        const choices = currentExercise.choices ?? [];
        if (placedTileIndices.length !== choices.length) return;
        candidate = placedTileIndices.map((idx) => choices[idx]);
      } else {
        const chosen = overrideChoice ?? selectedChoice;
        if (!chosen) return;
        candidate = chosen;
      }

      const isCorrect = checkExerciseAnswer(currentExercise, candidate);
      const expectedText = Array.isArray(currentExercise.answer)
        ? currentExercise.answer.join(' ')
        : currentExercise.answer;

      setFeedback({
        status: isCorrect ? 'correct' : 'wrong',
        message: isCorrect
          ? `Benar! ${currentExercise.explanation}`
          : `Belum tepat. Jawaban yang benar adalah "${expectedText}". ${currentExercise.explanation}`,
      });

      recordOutcome({
        exerciseId: currentExercise.id,
        skillId: currentExercise.skillId,
        kind: currentExercise.kind,
        targetAnswer: expectedText,
        correct: isCorrect,
        hintsUsed,
        skipped: false,
        userAnswer: Array.isArray(candidate) ? candidate.join(' ') : candidate,
        responseTimeMs: Math.max(0, Date.now() - questionStartMsRef.current),
        inputMethod: inputMethodRef.current,
        editCount: editCountRef.current,
      });
    },
    [
      currentExercise,
      feedback,
      hintsUsed,
      placedTileIndices,
      recordOutcome,
      selectedChoice,
      typedAnswer,
      usesTextInput,
    ],
  );

  const handleNext = useCallback(() => {
    if (!feedback) return;
    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  }, [currentIndex, exercises.length, feedback]);

  const handlePlaceSpokTile = useCallback(
    (tileIdx: number) => {
      if (feedback) return;
      inputMethodRef.current = 'click';
      setPlacedTileIndices((prev) => (prev.includes(tileIdx) ? prev : [...prev, tileIdx]));
    },
    [feedback],
  );

  const handleRemoveSpokTile = useCallback(
    (tileIdx: number) => {
      if (feedback) return;
      editCountRef.current += 1;
      setPlacedTileIndices((prev) => prev.filter((idx) => idx !== tileIdx));
    },
    [feedback],
  );

  const handleSibiLetterCommit = useCallback((letter: StaticSibiLetter) => {
    inputMethodRef.current = 'sibi_camera';
    setTypedAnswer((prev) => prev + letter.toLowerCase());
  }, []);

  const handleSibiFallback = useCallback((reason?: string) => {
    setSibiEnabled(false);
    setSibiNotice(reason ?? null);
    inputMethodRef.current = 'keyboard';
    spellingInputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isFinished) {
      const onFinishKey = (event: KeyboardEvent) => {
        if (event.key === 'Enter' && !settingsOpen) {
          event.preventDefault();
          startNewRound();
        }
      };
      window.addEventListener('keydown', onFinishKey);
      return () => window.removeEventListener('keydown', onFinishKey);
    }

    if (!currentExercise || settingsOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingInInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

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

      if (event.key === 'Enter' && !isTypingInInput) {
        event.preventDefault();
        handleSubmit();
        return;
      }

      if ((event.key === 'h' || event.key === 'H') && !isTypingInInput) {
        event.preventDefault();
        handleHint();
        return;
      }

      if (currentExercise.kind === 'spok_order') {
        if (event.key === 'Backspace' && !isTypingInInput) {
          event.preventDefault();
          editCountRef.current += 1;
          setPlacedTileIndices((prev) => prev.slice(0, -1));
          return;
        }
        const num = Number(event.key);
        const choices = currentExercise.choices ?? [];
        if (num >= 1 && num <= choices.length) {
          event.preventDefault();
          handlePlaceSpokTile(num - 1);
        }
      } else if (
        (currentExercise.kind === 'eyd_baku' && detectiveStep === 'pick_fix') ||
        currentExercise.kind === 'vocab_synonym' ||
        currentExercise.kind === 'reading_functional' ||
        (currentExercise.kind === 'rakit_imbuhan' && currentExercise.inputMode !== 'type')
      ) {
        const num = Number(event.key);
        const choices = currentExercise.choices ?? [];
        if (num >= 1 && num <= choices.length) {
          event.preventDefault();
          inputMethodRef.current = 'keyboard';
          setSelectedChoice(choices[num - 1]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentExercise,
    detectiveStep,
    feedback,
    handleHint,
    handleNext,
    handlePlaceSpokTile,
    handleSkip,
    handleSubmit,
    isFinished,
    settingsOpen,
    startNewRound,
  ]);

  const summary = useMemo(
    () => (isFinished ? buildDeterministicSummary(outcomes, `sesi-${seed}`) : null),
    [isFinished, outcomes, seed],
  );

  useEffect(() => {
    if (!isFinished || !summary) return;
    recordTelemetrySession({
      summary,
      outcomes,
      module: 'bahasa',
      level,
      topic: modeFilter,
    });
  }, [isFinished, level, modeFilter, outcomes, summary]);

  const speechText = useMemo(
    () =>
      currentExercise
        ? buildBahasaSpeechText(currentExercise, {
            includeDetectiveChoices: detectiveStep === 'pick_fix',
          })
        : '',
    [currentExercise, detectiveStep],
  );

  const progressPercent = exercises.length > 0 ? Math.round((outcomes.length / exercises.length) * 100) : 0;
  const levelMeta = getLevelMeta(level);
  const studyBrief = useMemo(() => getBahasaStudyBrief(level, modeFilter), [level, modeFilter]);

  if (!hasStarted) {
    return (
      <ModuleEntryGate
        moduleTitle="Bahasa Indonesia & Literasi"
        moduleSubtitle="Pilih level kemampuan dan topik latihan sebelum memulai ronde."
        accentColor="purple"
        level={level}
        onLevelChange={handleLevelChange}
        topics={MODE_OPTIONS}
        selectedTopic={modeFilter}
        onTopicChange={setModeFilter}
        studyBrief={studyBrief}
        onStart={() => startNewRound(modeFilter, level)}
      />
    );
  }

  return (
    <div
      ref={hubContainerRef}
      className={`mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 ${isFullscreen ? 'min-h-screen bg-cream' : ''}`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pilih mode latihan">
          <button
            type="button"
            onClick={() => setHasStarted(false)}
            className="rounded-xl border-2 border-ink/15 bg-cream px-3 py-1.5 font-display text-xs font-extrabold text-ink hover:border-brand-purple sm:text-sm"
          >
            &larr; {levelMeta.shortLabel}
          </button>
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={modeFilter === opt.value}
              onClick={() => startNewRound(opt.value, level)}
              className={`rounded-xl border-2 px-3 py-1.5 font-display text-xs font-extrabold transition-colors sm:text-sm ${
                modeFilter === opt.value
                  ? 'border-brand-purple-dark bg-brand-purple text-white'
                  : 'border-ink/10 bg-white text-ink hover:border-brand-purple/40'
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
              title={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-ink/15 bg-white text-ink/75 hover:border-brand-purple hover:text-brand-purple"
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
            title="Pengaturan Guru"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-ink/15 bg-white text-ink/75 hover:border-brand-purple hover:text-brand-purple"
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
          className="h-full rounded-full bg-brand-green transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {isFinished && summary ? (
        <SessionSummaryCard
          summary={summary}
          exercises={exercises}
          outcomes={outcomes}
          moduleId="bahasa"
          level={level}
          onRestart={() => startNewRound(modeFilter, level)}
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
                  label={currentExercise.photoLabel}
                  hideLabelInFallback={currentExercise.kind === 'masked_spelling'}
                />
              </div>
            ) : null}

            <div className="flex w-full flex-col items-center space-y-4 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className={`rounded-full px-3.5 py-1 font-display text-xs font-extrabold ${KIND_BADGE[currentExercise.kind].className}`}>
                  {KIND_BADGE[currentExercise.kind].label}
                </span>
                <SpeakButton text={speechText} />
              </div>

              <h1 className="font-display text-xl font-extrabold leading-snug text-ink sm:text-2xl">
                {currentExercise.promptText}
              </h1>
            </div>

            {currentExercise.kind === 'masked_spelling' ? (
              <div className="w-full space-y-4">
                {currentExercise.clozeSentence ? (
                  <p className="rounded-2xl border border-ink/10 bg-cream px-4 py-3 text-center font-display text-lg font-bold text-ink">
                    {currentExercise.clozeSentence}
                  </p>
                ) : null}

                <div className="flex flex-wrap justify-center gap-2" aria-label="Pola huruf yang tersembunyi">
                  {Array.from(revealedMask).map((ch, idx) =>
                    ch === ' ' ? (
                      <span key={idx} className="w-4" aria-hidden="true" />
                    ) : (
                      <span
                        key={idx}
                        className={`inline-flex h-12 w-10 items-center justify-center rounded-xl border-2 font-display text-2xl font-extrabold sm:h-14 sm:w-12 ${
                          ch === '_'
                            ? 'border-brand-purple/40 bg-cream text-brand-purple'
                            : 'border-brand-purple bg-brand-purple/10 text-ink'
                        }`}
                      >
                        {ch}
                      </span>
                    ),
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (feedback) handleNext();
                    else handleSubmit();
                  }}
                >
                  <label htmlFor="spelling-answer-input" className="sr-only">
                    Ketik jawaban ejaan
                  </label>
                  <input
                    ref={spellingInputRef}
                    id="spelling-answer-input"
                    type="text"
                    value={typedAnswer}
                    disabled={Boolean(feedback)}
                    onChange={(e) => {
                      if (e.target.value.length < typedAnswer.length) editCountRef.current += 1;
                      inputMethodRef.current = 'keyboard';
                      setTypedAnswer(e.target.value);
                    }}
                    placeholder="Ketik kata lengkap di sini..."
                    autoComplete="off"
                    className="w-full rounded-2xl border-2 border-ink/20 bg-cream px-4 py-3.5 text-center font-display text-xl font-bold text-ink placeholder:text-ink/40 focus:border-brand-purple focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                </form>
              </div>
            ) : null}

            {currentExercise.kind === 'rakit_imbuhan' ? (
              <div className="w-full space-y-4">
                {currentExercise.affixEquation ? (
                  <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-brand-yellow/50 bg-brand-yellow/10 p-4 font-display text-lg font-extrabold text-ink sm:text-xl">
                    <span className="rounded-xl bg-brand-purple px-3 py-1 text-white">
                      {currentExercise.affixEquation.prefix}
                    </span>
                    <span>+</span>
                    <span className="rounded-xl border-2 border-ink/15 bg-white px-3 py-1">
                      {currentExercise.affixEquation.root}
                    </span>
                    <span>=</span>
                    <span className="rounded-xl border-2 border-dashed border-brand-purple/50 bg-cream px-3 py-1 text-brand-purple">
                      {typedAnswer || selectedChoice || '_______'}
                    </span>
                  </div>
                ) : null}

                {currentExercise.inputMode === 'type' ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (feedback) handleNext();
                      else handleSubmit();
                    }}
                  >
                    <label htmlFor="affix-answer-input" className="sr-only">
                      Ketik kata berimbuhan
                    </label>
                    <input
                      ref={spellingInputRef}
                      id="affix-answer-input"
                      type="text"
                      value={typedAnswer}
                      disabled={Boolean(feedback)}
                      onChange={(e) => {
                        if (e.target.value.length < typedAnswer.length) editCountRef.current += 1;
                        inputMethodRef.current = 'keyboard';
                        setTypedAnswer(e.target.value);
                      }}
                      placeholder="Ketik hasil kata berimbuhan..."
                      autoComplete="off"
                      className="w-full rounded-2xl border-2 border-ink/20 bg-cream px-4 py-3.5 text-center font-display text-xl font-bold text-ink placeholder:text-ink/40 focus:border-brand-purple focus:bg-white focus:outline-none disabled:opacity-60"
                    />
                  </form>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pilihan kata berimbuhan">
                    {(currentExercise.choices ?? []).map((choice, idx) => {
                      const isSelected = selectedChoice === choice;
                      return (
                        <button
                          key={`${choice}-${idx}`}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={Boolean(feedback)}
                          onClick={() => {
                            inputMethodRef.current = 'click';
                            setSelectedChoice(choice);
                          }}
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
              </div>
            ) : null}

            {currentExercise.kind === 'spok_order' ? (
              <div className="w-full space-y-4">
                {currentExercise.activeReference ? (
                  <p className="rounded-xl bg-brand-blue/10 px-3.5 py-2 text-center text-xs font-bold text-brand-blue-dark">
                    Kalimat aktif: &ldquo;{currentExercise.activeReference}&rdquo;
                  </p>
                ) : null}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" aria-label="Susunan kalimat SPOK">
                  {SPOK_SLOT_STYLES.map((slot, slotIdx) => {
                    const tileIdx = placedTileIndices[slotIdx];
                    const word = tileIdx !== undefined ? currentExercise.choices?.[tileIdx] : null;
                    return (
                      <button
                        key={slot.role}
                        type="button"
                        disabled={!word || Boolean(feedback)}
                        onClick={() => tileIdx !== undefined && handleRemoveSpokTile(tileIdx)}
                        className={`flex min-h-[58px] flex-col items-start justify-center rounded-2xl border-2 px-3.5 py-2 text-left transition-all ${
                          word
                            ? `${slot.border} bg-white shadow-xs hover:opacity-85`
                            : `border-dashed ${slot.border}/50 ${slot.tint}`
                        }`}
                      >
                        <span className={`rounded-md px-2 py-0.5 font-display text-[11px] font-extrabold text-white ${slot.bg}`}>
                          {slot.role}
                        </span>
                        <span className="mt-1 font-display text-base font-extrabold text-ink">
                          {word ?? 'Pilih potongan kata...'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-center gap-2.5" aria-label="Bank potongan kata">
                  {(currentExercise.choices ?? []).map((word, idx) => {
                    const isUsed = placedTileIndices.includes(idx);
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={isUsed || Boolean(feedback)}
                        onClick={() => handlePlaceSpokTile(idx)}
                        className={`btn-tactile px-4 py-2.5 text-base ${
                          isUsed ? 'btn-tactile-ghost opacity-35' : 'btn-tactile-ghost hover:border-brand-purple'
                        }`}
                      >
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-cream-dark text-xs font-extrabold text-ink">
                          {idx + 1}
                        </span>
                        <span>{word}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {currentExercise.kind === 'eyd_baku' ? (
              <div className="w-full space-y-4">
                {currentExercise.sentenceTokens ? (
                  <div className="space-y-2 rounded-2xl border-2 border-ink/10 bg-cream p-4 text-center">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                      {detectiveStep === 'find_error'
                        ? 'Langkah 1: Klik kata yang salah di kalimat ini'
                        : 'Langkah 2: Pilih kata baku yang benar'}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {currentExercise.sentenceTokens.map((token, idx) => {
                        const isWrongToken = idx === currentExercise.wrongTokenIndex;
                        const foundWrong = detectiveStep === 'pick_fix' && isWrongToken;
                        return (
                          <button
                            key={`${token}-${idx}`}
                            type="button"
                            disabled={Boolean(feedback) || detectiveStep === 'pick_fix'}
                            onClick={() => {
                              if (isWrongToken) {
                                setDetectiveNotice(null);
                                setDetectiveStep('pick_fix');
                              } else {
                                editCountRef.current += 1;
                                setDetectiveNotice(`Kata "${token}" sudah baku. Cari kata lain yang kurang tepat!`);
                              }
                            }}
                            className={`rounded-xl border-2 px-3 py-1.5 font-display text-base font-extrabold transition-colors ${
                              foundWrong
                                ? 'border-brand-orange bg-brand-orange/15 text-ink line-through'
                                : 'border-ink/15 bg-white text-ink hover:border-brand-purple'
                            }`}
                          >
                            {token}
                          </button>
                        );
                      })}
                    </div>
                    {detectiveNotice ? (
                      <p className="text-xs font-bold text-brand-orange">{detectiveNotice}</p>
                    ) : null}
                  </div>
                ) : null}

                {detectiveStep === 'pick_fix' ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pilihan perbaikan kata">
                    {(currentExercise.choices ?? []).map((choice, idx) => {
                      const isSelected = selectedChoice === choice;
                      return (
                        <button
                          key={`${choice}-${idx}`}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={Boolean(feedback)}
                          onClick={() => {
                            inputMethodRef.current = 'click';
                            setSelectedChoice(choice);
                          }}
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
                ) : null}
              </div>
            ) : null}

            {currentExercise.kind === 'vocab_synonym' || currentExercise.kind === 'reading_functional' ? (
              <div className="w-full space-y-4">
                {currentExercise.readingPassage ? (
                  <div className="rounded-2xl border-2 border-brand-purple/25 bg-cream p-4 text-left sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-brand-purple/15 px-3 py-0.5 text-xs font-extrabold text-brand-purple-dark">
                        {currentExercise.readingPassage.typeLabel}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-extrabold text-ink">
                      {currentExercise.readingPassage.title}
                    </h2>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-ink sm:text-base">
                      {currentExercise.readingPassage.body}
                    </p>
                  </div>
                ) : null}

                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Pilihan jawaban">
                  {(currentExercise.choices ?? []).map((choice, idx) => {
                    const isSelected = selectedChoice === choice;
                    return (
                      <button
                        key={`${choice}-${idx}`}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={Boolean(feedback)}
                        onClick={() => {
                          inputMethodRef.current = 'click';
                          setSelectedChoice(choice);
                        }}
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
              </div>
            ) : null}

            {hintsUsed > 0 ? (
              <div className="w-full space-y-1.5 rounded-2xl border-2 border-brand-yellow bg-brand-yellow/15 p-4 text-sm font-semibold text-ink">
                <p>{currentExercise.hints[0]}</p>
                {hintsUsed >= 2 ? <p>{currentExercise.hints[1]}</p> : null}
              </div>
            ) : null}

            {usesTextInput && sibiEnabled ? (
              <div className="w-full">
                <SibiCameraPanel
                  targetLetter={
                    typeof currentExercise.answer === 'string'
                      ? currentExercise.answer[typedAnswer.length]?.toUpperCase()
                      : undefined
                  }
                  onLetterCommit={handleSibiLetterCommit}
                  onFallbackToKeyboard={handleSibiFallback}
                />
              </div>
            ) : null}

            {sibiNotice ? (
              <p role="alert" className="w-full rounded-xl border border-brand-orange/40 bg-brand-orange/12 px-3.5 py-2 text-center text-xs font-bold text-ink">
                {sibiNotice}
              </p>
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
                  {usesTextInput ? (
                    <TactileButton
                      variant={sibiEnabled ? 'primary' : 'secondary'}
                      size="md"
                      className="min-h-[51px] px-4"
                      ariaLabel={sibiEnabled ? 'Tutup Kamera SIBI' : 'Aktifkan Mode Isyarat SIBI (Kamera)'}
                      onClick={() => {
                        setSibiNotice(null);
                        setSibiEnabled((prev) => !prev);
                      }}
                    >
                      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
                        <rect x="2" y="6" width="14" height="12" rx="2" />
                      </svg>
                    </TactileButton>
                  ) : null}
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
                      (usesTextInput && !typedAnswer.trim()) ||
                      (currentExercise.kind === 'spok_order' &&
                        placedTileIndices.length !== (currentExercise.choices?.length ?? 0)) ||
                      ((currentExercise.kind === 'eyd_baku' ||
                        currentExercise.kind === 'vocab_synonym' ||
                        currentExercise.kind === 'reading_functional' ||
                        (currentExercise.kind === 'rakit_imbuhan' && currentExercise.inputMode !== 'type')) &&
                        !selectedChoice)
                    }
                    onClick={() => handleSubmit()}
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
