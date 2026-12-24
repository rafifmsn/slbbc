import { getLevelMeta, type LearningLevel } from './levels';
import type { ModuleId } from './urlParams';
import type { AnswerOutcome, DeterministicSummary } from '../literacy/types';

export const TELEMETRY_STORAGE_KEY = 'slbbc:v1:telemetry';
const MAX_TELEMETRY_RECORDS = 2000;

export interface TelemetrySessionRecord {
  id: string;
  completedAt: string;
  date: string;
  module: ModuleId;
  level: LearningLevel;
  levelNumber: 1 | 2 | 3;
  topic: string;
  correctCount: number;
  totalCount: number;
  accuracyPercent: number;
  hintsUsed: number;
  skippedCount: number;
  avgResponseTimeMs: number;
  weakSkills: string[];
  studentName: string;
}

export interface TelemetryFilter {
  fromDate?: string;
  toDate?: string;
  studentName?: string;
}

export function formatLocalDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadTelemetryRecords(): TelemetrySessionRecord[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(TELEMETRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TelemetrySessionRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as TelemetrySessionRecord).id === 'string' &&
        typeof (item as TelemetrySessionRecord).date === 'string' &&
        typeof (item as TelemetrySessionRecord).module === 'string',
    );
  } catch {
    return [];
  }
}

function saveTelemetryRecords(records: TelemetrySessionRecord[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      TELEMETRY_STORAGE_KEY,
      JSON.stringify(records.slice(-MAX_TELEMETRY_RECORDS)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function recordTelemetrySession(params: {
  summary: DeterministicSummary;
  outcomes: AnswerOutcome[];
  module: ModuleId;
  level: LearningLevel;
  topic: string;
  studentName?: string;
  now?: Date;
}): TelemetrySessionRecord {
  const now = params.now ?? new Date();
  const timedOutcomes = params.outcomes.filter((o) => typeof o.responseTimeMs === 'number');
  const avgResponseTimeMs =
    timedOutcomes.length > 0
      ? Math.round(
          timedOutcomes.reduce((sum, o) => sum + (o.responseTimeMs ?? 0), 0) / timedOutcomes.length,
        )
      : 0;

  const levelMeta = getLevelMeta(params.level);
  const record: TelemetrySessionRecord = {
    id: params.summary.sessionId,
    completedAt: now.toISOString(),
    date: formatLocalDate(now),
    module: params.module,
    level: params.level,
    levelNumber: levelMeta.number,
    topic: params.topic,
    correctCount: params.summary.correctCount,
    totalCount: params.summary.totalCount,
    accuracyPercent: params.summary.accuracyPercent,
    hintsUsed: params.summary.hintsUsed,
    skippedCount: params.summary.skippedCount,
    avgResponseTimeMs,
    weakSkills: params.summary.weakSkills.slice(0, 5),
    studentName: (params.studentName ?? '').trim(),
  };

  const existing = loadTelemetryRecords();
  const idx = existing.findIndex((r) => r.id === record.id);
  if (idx >= 0) {
    existing[idx] = { ...existing[idx], ...record, studentName: record.studentName || existing[idx].studentName };
  } else {
    existing.push(record);
  }
  saveTelemetryRecords(existing);
  return record;
}

export function updateTelemetryStudentName(sessionId: string, studentName: string): void {
  const cleaned = studentName.trim();
  const existing = loadTelemetryRecords();
  const idx = existing.findIndex((r) => r.id === sessionId);
  if (idx < 0) return;
  existing[idx] = { ...existing[idx], studentName: cleaned };
  saveTelemetryRecords(existing);
}

export function clearTelemetryRecords(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(TELEMETRY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getKnownStudentNames(records: readonly TelemetrySessionRecord[]): string[] {
  const names = new Set<string>();
  for (const r of records) {
    if (r.studentName.trim()) names.add(r.studentName.trim());
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b, 'id'));
}

export function filterTelemetryRecords(
  records: readonly TelemetrySessionRecord[],
  filter: TelemetryFilter,
): TelemetrySessionRecord[] {
  return records.filter((rec) => {
    if (filter.fromDate && rec.date < filter.fromDate) return false;
    if (filter.toDate && rec.date > filter.toDate) return false;
    if (filter.studentName && filter.studentName !== '__ALL__') {
      if (filter.studentName === '__ANON__') {
        if (rec.studentName.trim() !== '') return false;
      } else if (filter.studentName === '__NAMED__') {
        if (rec.studentName.trim() === '') return false;
      } else {
        const needle = filter.studentName.trim().toLowerCase();
        if (rec.studentName.trim().toLowerCase() !== needle) return false;
      }
    }
    return true;
  });
}

export function formatModuleName(module: ModuleId): string {
  if (module === 'bahasa') return 'Bahasa Indonesia';
  if (module === 'numerasi') return 'Numerasi Dasar';
  return 'Pengetahuan Umum';
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildTelemetryCsv(records: readonly TelemetrySessionRecord[]): string {
  const headers = [
    'Tanggal',
    'Waktu',
    'Nama Siswa',
    'Modul',
    'Level',
    'Topik',
    'Benar',
    'Total Soal',
    'Akurasi (%)',
    'Petunjuk',
    'Dilewati',
    'Rata-rata Waktu (detik)',
    'Topik Perlu Latihan',
  ];

  const rows = records.map((r) => [
    r.date,
    r.completedAt.slice(11, 19),
    r.studentName || 'Anonim',
    formatModuleName(r.module),
    `Level ${r.levelNumber}`,
    r.topic,
    r.correctCount,
    r.totalCount,
    r.accuracyPercent,
    r.hintsUsed,
    r.skippedCount,
    (r.avgResponseTimeMs / 1000).toFixed(1),
    r.weakSkills.join('; '),
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${lines.join('\r\n')}`;
}
