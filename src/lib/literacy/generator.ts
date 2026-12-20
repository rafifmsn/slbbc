import { MULBERRY_BANK, type MulberryEntry } from '../../data/literacy/mulberry-bank';
import { SPOK_GRAPHS } from '../../data/literacy/spok';
import { EYD_PAIRS } from '../../data/literacy/eyd';
import { FUNCTIONAL_TEXTS, type FunctionalTextItem } from '../../data/literacy/functional-texts';
import type { LearningLevel } from '../belajar/levels';
import {
  DECK_STORAGE_KEY,
  RECENT_STORAGE_KEY,
  getSkillPriority,
} from './bkt';
import {
  MORPHOLOGY_ROOTS,
  buildAffixDistractors,
  inflectAffix,
  type AffixPrefix,
} from './morphology';
import type { ExerciseItem, ExerciseKind, MasteryRecord, SpokRole } from './types';

const SPOK_ROLES: SpokRole[] = ['Subjek', 'Predikat', 'Objek', 'Keterangan'];
const RECENT_COOLDOWN_LIMIT = 30;

interface DeckState {
  [mode: string]: string[];
}

function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function loadRecentItemIds(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveRecentItemIds(ids: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      RECENT_STORAGE_KEY,
      JSON.stringify(ids.slice(-RECENT_COOLDOWN_LIMIT)),
    );
  } catch {
    // Ignore storage errors
  }
}

function loadDeckState(): DeckState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(DECK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as DeckState)
      : {};
  } catch {
    return {};
  }
}

function saveDeckState(deck: DeckState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(deck));
  } catch {
    // Ignore storage errors
  }
}

function buildMaskedWordByMastery(word: string, masteryProb: number, variant: number): string {
  const chars = Array.from(word.toUpperCase());
  const letterIndices = chars
    .map((ch, idx) => (/[A-Z]/.test(ch) ? idx : -1))
    .filter((idx) => idx >= 0);

  if (masteryProb > 0.75) {
    return chars.map((ch) => (/[A-Z]/.test(ch) ? '_' : ch)).join('');
  }

  let revealCount: number;
  if (masteryProb < 0.45) {
    revealCount = Math.max(1, Math.round(letterIndices.length * 0.4));
  } else {
    revealCount = letterIndices.length <= 4 ? 1 : 2;
  }

  const revealed = new Set<number>();
  for (let k = 0; k < revealCount; k++) {
    const pickPos = (variant + k * 2) % letterIndices.length;
    revealed.add(letterIndices[pickPos]);
  }

  return chars
    .map((ch, idx) => {
      if (!/[A-Z]/.test(ch)) return ch;
      return revealed.has(idx) ? ch : '_';
    })
    .join('');
}

const SPELLABLE_WORDS = MULBERRY_BANK.filter(
  (w) => /^[a-z]+(-[a-z]+)?$/i.test(w.word) && w.word.length >= 2 && w.word.length <= 12,
);

const SHORT_SPELLABLE_WORDS = SPELLABLE_WORDS.filter(
  (w) => /^[a-z]+$/i.test(w.word) && w.word.length >= 3 && w.word.length <= 6,
);

const ADVANCED_SPELLABLE_WORDS = SPELLABLE_WORDS.filter((w) => w.word.length >= 5);

function buildClozeSentence(entry: MulberryEntry): string | undefined {
  if (entry.pos === 'verb') {
    return `Adik sedang _______ di rumah.`;
  }
  if (entry.category === 'buah' || entry.category === 'makanan') {
    return `Ibu menyiapkan _______ di meja makan.`;
  }
  if (entry.category === 'hewan') {
    return `Di taman ada seekor _______ yang lucu.`;
  }
  if (entry.category === 'sekolah') {
    return `Siswa membawa _______ ke dalam kelas.`;
  }
  return undefined;
}

function buildMaskedSpellingExercise(
  entry: MulberryEntry,
  mastery: Record<string, MasteryRecord>,
  rng: () => number,
  level: LearningLevel = 'sdlb',
): ExerciseItem {
  const skillId = `spell:${entry.id}`;
  const rawProb = mastery[skillId]?.masteryProb ?? 0.25;
  const prob = level === 'dasar' ? Math.min(rawProb, 0.35) : level === 'smplb' ? Math.max(rawProb, 0.55) : rawProb;
  const variant = Math.floor(rng() * Math.max(2, entry.word.length));
  const maskedDisplay = buildMaskedWordByMastery(entry.word, prob, variant);
  const firstHiddenIdx = maskedDisplay.indexOf('_');
  const firstHiddenLetter =
    firstHiddenIdx >= 0
      ? (entry.word[firstHiddenIdx]?.toUpperCase() ?? entry.word[0].toUpperCase())
      : entry.word[0].toUpperCase();

  const useCloze = level !== 'dasar' && prob >= 0.45 && rng() < (level === 'smplb' ? 0.55 : 0.4);
  const clozeSentence = useCloze ? buildClozeSentence(entry) : undefined;

  return {
    id: `spell:${entry.id}:v${variant}`,
    kind: 'masked_spelling',
    skillId,
    conceptKey: entry.word,
    photoUrl: entry.photoUrl,
    photoLabel: entry.word,
    promptText: clozeSentence
      ? 'Lengkapi kalimat rumpang berikut berdasarkan simbol gambar!'
      : 'Lihat simbol gambar di atas. Ketik kata bahasa Indonesia yang tepat!',
    clozeSentence,
    maskedDisplay,
    answer: entry.word,
    hints: [
      `Petunjuk 1: Salah satu huruf yang hilang adalah "${firstHiddenLetter}".`,
      `Petunjuk 2: Kategori ${entry.category}, suku kata: ${entry.syllables}. ${entry.clue}`,
    ],
    explanation: `Kata yang tepat adalah "${entry.word}" (${entry.syllables}). ${entry.clue}`,
  };
}

interface AffixCandidate {
  id: string;
  root: string;
  prefix: AffixPrefix;
  clue: string;
  symbolUrl?: string;
}

const AFFIX_POOL: AffixCandidate[] = MORPHOLOGY_ROOTS.flatMap((item) =>
  item.prefixes.map((prefix) => ({
    id: `affix:${prefix}:${item.root}`,
    root: item.root,
    prefix,
    clue: item.clue,
    symbolUrl: item.symbolUrl,
  })),
);

function buildRakitImbuhanExercise(
  cand: AffixCandidate,
  mastery: Record<string, MasteryRecord>,
  rng: () => number,
  level: LearningLevel = 'sdlb',
): ExerciseItem {
  const skillId = cand.id;
  const prob = mastery[skillId]?.masteryProb ?? 0.25;
  const answer = inflectAffix(cand.prefix, cand.root);
  const distractors = buildAffixDistractors(cand.prefix, cand.root, answer);
  const choices = shuffleWithRng([answer, ...distractors], rng);
  const inputMode: 'choices' | 'type' =
    level === 'dasar' ? 'choices' : level === 'smplb' && prob >= 0.4 ? 'type' : prob >= 0.65 ? 'type' : 'choices';

  return {
    id: `${cand.id}:${inputMode}`,
    kind: 'rakit_imbuhan',
    skillId,
    conceptKey: cand.root,
    photoUrl: cand.symbolUrl,
    photoLabel: `${cand.prefix} + ${cand.root}`,
    promptText:
      inputMode === 'type'
        ? `Ketik hasil kata berimbuhan yang baku dari [${cand.prefix}] + [${cand.root}]!`
        : `Pilih hasil kata berimbuhan yang baku dari [${cand.prefix}] + [${cand.root}]!`,
    affixEquation: { prefix: cand.prefix, root: cand.root },
    inputMode,
    answer,
    choices: inputMode === 'choices' ? choices : undefined,
    hints: [
      `Petunjuk 1: Perhatikan peluluhan huruf awal kata dasar "${cand.root}" saat bertemu "${cand.prefix}".`,
      `Petunjuk 2: ${cand.clue} Jawaban diawali "${answer.slice(0, 3)}...".`,
    ],
    explanation: `Penggabungan [${cand.prefix}] + [${cand.root}] menghasilkan kata baku "${answer}".`,
  };
}

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text[0].toUpperCase() + text.slice(1);
}

function buildSpokExercise(
  graphIdx: number,
  rng: () => number,
  level: LearningLevel = 'sdlb',
): ExerciseItem {
  const graph = SPOK_GRAPHS[graphIdx % SPOK_GRAPHS.length];
  const sIdx = Math.floor(rng() * graph.subjects.length);
  const vIdx = Math.floor(rng() * graph.verbs.length);
  const oIdx = Math.floor(rng() * graph.objects.length);
  const kIdx = Math.floor(rng() * graph.complements.length);

  const subject = graph.subjects[sIdx];
  const verbPair = graph.verbs[vIdx];
  const obj = graph.objects[oIdx];
  const comp = graph.complements[kIdx];
  const passiveChance = level === 'dasar' ? 0 : level === 'smplb' ? 0.55 : 0.25;
  const isPassive = rng() < passiveChance;

  const ordered = isPassive
    ? [capitalizeFirst(obj), verbPair.passive, subject, comp]
    : [subject, verbPair.active, obj, comp];

  let shuffled = shuffleWithRng(ordered, rng);
  if (shuffled.every((part, idx) => part === ordered[idx])) {
    shuffled = [ordered[1], ordered[3], ordered[0], ordered[2]];
  }

  return {
    id: `spok:${graph.id}:${isPassive ? 'pasif' : 'aktif'}:${sIdx}-${vIdx}-${oIdx}-${kIdx}`,
    kind: 'spok_order',
    skillId: `spok:${graph.id}:${isPassive ? 'pasif' : 'aktif'}`,
    conceptKey: `${graph.domain}:${verbPair.active}:${obj}`,
    photoUrl: graph.photoUrl,
    photoLabel: graph.sceneLabel,
    promptText: isPassive
      ? 'Susun kalimat PASIF (di-) menjadi urutan S - P - O - K yang tepat!'
      : 'Susun potongan kata menjadi kalimat SPOK (Subjek - Predikat - Objek - Keterangan) yang tepat!',
    isPassiveTransform: isPassive,
    activeReference: isPassive ? `${subject} ${verbPair.active} ${obj} ${comp}` : undefined,
    answer: ordered,
    choices: shuffled,
    spokRoles: SPOK_ROLES,
    hints: [
      `Petunjuk 1: Mulai dengan Subjek "${ordered[0]}".`,
      `Petunjuk 2: Urutan Predikat setelah Subjek adalah "${ordered[1]}".`,
    ],
    explanation: `Kalimat SPOK yang tepat: "${ordered.join(' ')}."`,
  };
}

function buildEydDetektifExercise(
  pairIdx: number,
  rng: () => number,
): ExerciseItem {
  const pair = EYD_PAIRS[pairIdx % EYD_PAIRS.length];
  const wrongWord = pair.nonStandard[Math.floor(rng() * pair.nonStandard.length)] ?? pair.nonStandard[0];
  const fullWrongSentence = pair.sentenceFrame.replace('___', wrongWord);
  const rawTokens = fullWrongSentence.split(/\s+/);
  const wrongTokenIndex = rawTokens.findIndex(
    (t) => t.replace(/[.,!?]/g, '').toLowerCase() === wrongWord.toLowerCase(),
  );

  const choices = shuffleWithRng([pair.baku, ...pair.nonStandard.slice(0, 3)], rng);

  return {
    id: `eyd:${pair.id}:${wrongWord}`,
    kind: 'eyd_baku',
    skillId: `eyd:${pair.id}`,
    conceptKey: pair.baku,
    photoUrl: pair.photoUrl,
    photoLabel: pair.photoLabel,
    promptText: 'Detektif Kalimat: Klik kata yang salah ejaan/imbuhan, lalu pilih perbaikannya!',
    sentenceTokens: rawTokens,
    wrongTokenIndex: wrongTokenIndex >= 0 ? wrongTokenIndex : 0,
    answer: pair.baku,
    choices,
    hints: [
      `Petunjuk 1: Periksa kata "${wrongWord}" di dalam kalimat tersebut.`,
      `Petunjuk 2: ${pair.hintClue}`,
    ],
    explanation: pair.explanation,
  };
}

const ANTONYM_ENTRIES = MULBERRY_BANK.filter((w) => typeof w.antonym === 'string' && w.antonym.length > 0);

function buildVocabExercise(
  entry: MulberryEntry,
  rng: () => number,
  level: LearningLevel = 'sdlb',
): ExerciseItem {
  const hasAntonym = Boolean(entry.antonym);
  const modeRoll =
    level === 'dasar'
      ? 'meaning_to_word'
      : hasAntonym && rng() < 0.35
        ? 'antonym'
        : rng() < 0.5
          ? 'meaning_to_word'
          : 'word_to_meaning';

  if (modeRoll === 'antonym' && entry.antonym) {
    const otherWords = shuffleWithRng(
      MULBERRY_BANK.filter((w) => w.word !== entry.antonym && w.word !== entry.word),
      rng,
    )
      .slice(0, 3)
      .map((w) => w.word);
    const choices = shuffleWithRng([entry.antonym, ...otherWords], rng);
    return {
      id: `vocab:${entry.id}:antonym`,
      kind: 'vocab_synonym',
      skillId: `vocab:${entry.id}`,
      conceptKey: entry.word,
      photoUrl: entry.photoUrl,
      photoLabel: entry.word,
      promptText: `Apa lawan kata (antonim) dari "${entry.word}"?`,
      answer: entry.antonym,
      choices,
      hints: [
        `Petunjuk 1: "${entry.word}" berarti: ${entry.clue}`,
        `Petunjuk 2: Lawan katanya diawali huruf "${entry.antonym[0].toUpperCase()}".`,
      ],
      explanation: `Lawan kata dari "${entry.word}" adalah "${entry.antonym}".`,
    };
  }

  if (modeRoll === 'meaning_to_word') {
    const distractors = shuffleWithRng(
      MULBERRY_BANK.filter((w) => w.id !== entry.id && w.word !== entry.word),
      rng,
    )
      .slice(0, 3)
      .map((w) => w.word);
    const choices = shuffleWithRng([entry.word, ...distractors], rng);
    return {
      id: `vocab:${entry.id}:m2w`,
      kind: 'vocab_synonym',
      skillId: `vocab:${entry.id}`,
      conceptKey: entry.word,
      photoUrl: entry.photoUrl,
      photoLabel: entry.word,
      promptText: `Pilih kata yang paling tepat untuk arti berikut: "${entry.clue}"`,
      answer: entry.word,
      choices,
      hints: [
        `Petunjuk 1: Kata ini termasuk kategori ${entry.category}.`,
        `Petunjuk 2: Suku kata: ${entry.syllables} (diawali huruf "${entry.word[0].toUpperCase()}").`,
      ],
      explanation: `"${entry.word}" (${entry.syllables}) berarti: ${entry.clue}`,
    };
  }

  const otherMeanings = shuffleWithRng(
    MULBERRY_BANK.filter((w) => w.id !== entry.id),
    rng,
  )
    .slice(0, 3)
    .map((w) => w.clue);
  const choices = shuffleWithRng([entry.clue, ...otherMeanings], rng);

  return {
    id: `vocab:${entry.id}:w2m`,
    kind: 'vocab_synonym',
    skillId: `vocab:${entry.id}`,
    conceptKey: entry.word,
    photoUrl: entry.photoUrl,
    photoLabel: entry.word,
    promptText: `Apa arti kata "${entry.word}" sesuai simbol gambar di atas?`,
    answer: entry.clue,
    choices,
    hints: [
      `Petunjuk 1: Kata "${entry.word}" termasuk kelompok ${entry.category}.`,
      `Petunjuk 2: Perhatikan simbol gambarnya, lalu pilih penjelasan yang sesuai.`,
    ],
    explanation: `Kata "${entry.word}" (${entry.syllables}) berarti: ${entry.clue}`,
  };
}

function buildReadingFunctionalExercise(
  item: FunctionalTextItem,
  rng: () => number,
): ExerciseItem {
  const choices = shuffleWithRng([item.answer, ...item.distractors], rng);
  return {
    id: `bacaan:${item.id}`,
    kind: 'reading_functional',
    skillId: `bacaan:${item.id}`,
    conceptKey: item.id,
    photoLabel: item.passage.title,
    promptText: item.question,
    readingPassage: item.passage,
    answer: item.answer,
    choices,
    hints: item.hints,
    explanation: item.explanation,
  };
}

function drawFromShuffleBag(
  modeKey: string,
  allIds: string[],
  recentSet: Set<string>,
  deckState: DeckState,
  rng: () => number,
): string | undefined {
  let bag = deckState[modeKey];
  if (!Array.isArray(bag) || bag.length === 0) {
    const eligible = allIds.filter((id) => !recentSet.has(id));
    const source = eligible.length >= 10 || allIds.length < 30 ? eligible : allIds;
    bag = shuffleWithRng(source.length > 0 ? source : allIds, rng);
  }
  const picked = bag.shift();
  deckState[modeKey] = bag;
  return picked;
}

export function generateRound(options: {
  mode: ExerciseKind | 'mixed';
  level?: LearningLevel;
  mastery: Record<string, MasteryRecord>;
  count?: number;
  seed?: number;
}): ExerciseItem[] {
  const level: LearningLevel = options.level ?? 'sdlb';
  const count = options.count ?? 10;
  const rng = createRng(options.seed ?? Date.now());
  const nowIso = new Date().toISOString();

  const recentIds = loadRecentItemIds();
  const recentSet = new Set(recentIds);
  const deckState = loadDeckState();

  const usedConcepts = new Set<string>();
  const usedSymbolUrls = new Set<string>();
  const pickedRoundIds: string[] = [];
  const items: ExerciseItem[] = [];

  const mixedModesByLevel: Record<LearningLevel, ExerciseKind[]> = {
    dasar: ['masked_spelling', 'vocab_synonym', 'spok_order'],
    sdlb: ['masked_spelling', 'rakit_imbuhan', 'spok_order', 'eyd_baku', 'vocab_synonym'],
    smplb: ['masked_spelling', 'rakit_imbuhan', 'spok_order', 'eyd_baku', 'vocab_synonym', 'reading_functional'],
  };

  const modes: ExerciseKind[] =
    options.mode === 'mixed' ? mixedModesByLevel[level] : [options.mode];

  const spellPool =
    level === 'dasar'
      ? SHORT_SPELLABLE_WORDS
      : level === 'smplb'
        ? ADVANCED_SPELLABLE_WORDS
        : SPELLABLE_WORDS;

  const maxBktSlots = Math.min(3, Math.floor(count * 0.3));
  let bktInjected = 0;

  // Find due/weak fine-grained skills for bounded BKT injection (max 2-3 slots)
  const weakSkillIds = Object.values(options.mastery)
    .filter((rec) => getSkillPriority(rec, nowIso) > 0.55)
    .sort((a, b) => getSkillPriority(b, nowIso) - getSkillPriority(a, nowIso))
    .map((r) => r.skillId);

  for (let i = 0; i < count; i++) {
    const targetKind = modes[i % modes.length];
    let candidate: ExerciseItem | null = null;

    for (let attempt = 0; attempt < 25; attempt++) {
      const tryBkt =
        bktInjected < maxBktSlots &&
        weakSkillIds.length > 0 &&
        attempt === 0 &&
        i % 3 === 1;

      if (targetKind === 'masked_spelling') {
        let entry: MulberryEntry | undefined;
        if (tryBkt) {
          const weakSpell = weakSkillIds.find((s) => s.startsWith('spell:'));
          if (weakSpell) {
            const id = weakSpell.replace('spell:', '');
            entry = spellPool.find((w) => w.id === id);
          }
        }
        if (!entry) {
          const id = drawFromShuffleBag(
            `masked_spelling:${level}`,
            spellPool.map((w) => w.id),
            recentSet,
            deckState,
            rng,
          );
          entry = spellPool.find((w) => w.id === id) ?? spellPool[0];
        }
        candidate = buildMaskedSpellingExercise(entry, options.mastery, rng, level);
      } else if (targetKind === 'rakit_imbuhan') {
        let cand: AffixCandidate | undefined;
        if (tryBkt) {
          const weakAffix = weakSkillIds.find((s) => s.startsWith('affix:'));
          if (weakAffix) {
            cand = AFFIX_POOL.find((a) => a.id === weakAffix);
          }
        }
        if (!cand) {
          const id = drawFromShuffleBag(
            'rakit_imbuhan',
            AFFIX_POOL.map((a) => a.id),
            recentSet,
            deckState,
            rng,
          );
          cand = AFFIX_POOL.find((a) => a.id === id) ?? AFFIX_POOL[0];
        }
        candidate = buildRakitImbuhanExercise(cand, options.mastery, rng, level);
      } else if (targetKind === 'spok_order') {
        const graphIds = SPOK_GRAPHS.map((g) => g.id);
        const pickedGraphId = drawFromShuffleBag('spok_order', graphIds, new Set(), deckState, rng);
        const graphIdx = Math.max(0, SPOK_GRAPHS.findIndex((g) => g.id === pickedGraphId));
        candidate = buildSpokExercise(graphIdx, rng, level);
      } else if (targetKind === 'eyd_baku') {
        const eydIds = EYD_PAIRS.map((e) => e.id);
        const pickedEydId = drawFromShuffleBag('eyd_baku', eydIds, recentSet, deckState, rng);
        const eydIdx = Math.max(0, EYD_PAIRS.findIndex((e) => e.id === pickedEydId));
        candidate = buildEydDetektifExercise(eydIdx, rng);
      } else if (targetKind === 'reading_functional') {
        const ftIds = FUNCTIONAL_TEXTS.map((f) => f.id);
        const pickedFtId = drawFromShuffleBag('reading_functional', ftIds, recentSet, deckState, rng);
        const ftItem = FUNCTIONAL_TEXTS.find((f) => f.id === pickedFtId) ?? FUNCTIONAL_TEXTS[0];
        candidate = buildReadingFunctionalExercise(ftItem, rng);
      } else {
        const pool =
          level === 'dasar'
            ? SHORT_SPELLABLE_WORDS
            : rng() < 0.25 && ANTONYM_ENTRIES.length > 0
              ? ANTONYM_ENTRIES
              : MULBERRY_BANK;
        const id = drawFromShuffleBag(
          `vocab_synonym:${level}`,
          pool.map((w) => w.id),
          recentSet,
          deckState,
          rng,
        );
        const entry = MULBERRY_BANK.find((w) => w.id === id) ?? pool[0];
        candidate = buildVocabExercise(entry, rng, level);
      }

      const concept = candidate.conceptKey ?? candidate.photoLabel;
      const sym = candidate.photoUrl;
      const conceptDup = usedConcepts.has(concept);
      const symDup = sym ? usedSymbolUrls.has(sym) : false;

      if (!conceptDup && !symDup) {
        if (tryBkt) bktInjected++;
        break;
      }
    }

    if (candidate) {
      if (candidate.conceptKey) usedConcepts.add(candidate.conceptKey);
      if (candidate.photoUrl) usedSymbolUrls.add(candidate.photoUrl);
      pickedRoundIds.push(candidate.skillId);
      items.push(candidate);
    }
  }

  saveDeckState(deckState);
  saveRecentItemIds([...recentIds, ...pickedRoundIds]);

  return items;
}
