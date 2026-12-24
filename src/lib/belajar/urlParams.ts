import { parseLevelParam, type LearningLevel } from './levels';
import type { ExerciseKind } from '../literacy/types';
import type { NumerasiTopic } from '../numerasi/types';
import type { PengetahuanTopic } from '../pengetahuan/types';

export type BahasaTopic = ExerciseKind | 'mixed';
export type ModuleId = 'bahasa' | 'numerasi' | 'pengetahuan';

export interface ParsedModuleQuery<TTopic extends string> {
  level?: LearningLevel;
  topic?: TTopic;
  autostart: boolean;
  sibi: boolean;
  count?: number;
}

const BAHASA_ALIASES: Record<string, BahasaTopic> = {
  all: 'mixed',
  semua: 'mixed',
  mixed: 'mixed',
  ejaan: 'masked_spelling',
  spelling: 'masked_spelling',
  masked_spelling: 'masked_spelling',
  imbuhan: 'rakit_imbuhan',
  rakit_imbuhan: 'rakit_imbuhan',
  spok: 'spok_order',
  spok_order: 'spok_order',
  eyd: 'eyd_baku',
  detektif: 'eyd_baku',
  eyd_baku: 'eyd_baku',
  kosakata: 'vocab_synonym',
  vocab: 'vocab_synonym',
  vocab_synonym: 'vocab_synonym',
  bacaan: 'reading_functional',
  reading: 'reading_functional',
  reading_functional: 'reading_functional',
};

const NUMERASI_ALIASES: Record<string, NumerasiTopic> = {
  all: 'mixed',
  semua: 'mixed',
  mixed: 'mixed',
  bilangan: 'bilangan',
  hitung: 'bilangan',
  uang: 'uang',
  belanja: 'uang',
  ukur: 'ukur',
  waktu: 'ukur',
  jam: 'ukur',
  bentuk: 'bentuk',
  data: 'bentuk',
};

const PENGETAHUAN_ALIASES: Record<string, PengetahuanTopic> = {
  all: 'mixed',
  semua: 'mixed',
  mixed: 'mixed',
  tubuh: 'tubuh',
  kesehatan: 'tubuh',
  alam: 'alam',
  sains: 'alam',
  sosial: 'sosial',
  lingkungan: 'sosial',
  keselamatan: 'keselamatan',
  kemandirian: 'keselamatan',
};

function isTruthyParam(val: string | null): boolean {
  if (!val) return false;
  const norm = val.trim().toLowerCase();
  return norm === '1' || norm === 'true' || norm === 'yes';
}

function parseCountParam(val: string | null): number | undefined {
  if (!val) return undefined;
  const num = Number.parseInt(val, 10);
  if (!Number.isFinite(num)) return undefined;
  return Math.max(5, Math.min(20, num));
}

export function parseModuleQuery<TTopic extends string>(
  search: string,
  aliases: Record<string, TTopic>,
): ParsedModuleQuery<TTopic> {
  const params = new URLSearchParams(search);
  const level = parseLevelParam(params.get('l') ?? params.get('level')) ?? undefined;
  const rawTopic = (params.get('m') ?? params.get('mode') ?? params.get('t') ?? params.get('topic') ?? '')
    .trim()
    .toLowerCase();
  const topic = rawTopic ? aliases[rawTopic] : undefined;
  const autostart = isTruthyParam(params.get('go') ?? params.get('autostart'));
  const sibi = isTruthyParam(params.get('sibi'));
  const count = parseCountParam(params.get('n') ?? params.get('count'));

  return { level, topic, autostart, sibi, count };
}

export function readBahasaQuery(search?: string): ParsedModuleQuery<BahasaTopic> {
  const query = search ?? (typeof window !== 'undefined' ? window.location.search : '');
  return parseModuleQuery(query, BAHASA_ALIASES);
}

export function readNumerasiQuery(search?: string): ParsedModuleQuery<NumerasiTopic> {
  const query = search ?? (typeof window !== 'undefined' ? window.location.search : '');
  return parseModuleQuery(query, NUMERASI_ALIASES);
}

export function readPengetahuanQuery(search?: string): ParsedModuleQuery<PengetahuanTopic> {
  const query = search ?? (typeof window !== 'undefined' ? window.location.search : '');
  return parseModuleQuery(query, PENGETAHUAN_ALIASES);
}
