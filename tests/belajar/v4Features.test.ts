import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeEach } from 'vitest';
import { readBahasaQuery, readNumerasiQuery, readPengetahuanQuery } from '../../src/lib/belajar/urlParams';
import {
  buildBahasaSpeechText,
  buildNumerasiSpeechText,
  buildPengetahuanSpeechText,
} from '../../src/lib/belajar/tts';
import { pcmToWavBuffer } from '../../src/lib/belajar/piperTts';
import {
  buildTelemetryCsv,
  clearTelemetryRecords,
  filterTelemetryRecords,
  loadTelemetryRecords,
  recordTelemetrySession,
  updateTelemetryStudentName,
} from '../../src/lib/belajar/telemetry';
import { buildTelemetryXlsx } from '../../src/lib/belajar/xlsxExport';
import { EYD_PAIRS } from '../../src/data/literacy/eyd';
import { generateNumerasiRound } from '../../src/lib/numerasi/generator';

describe('QR deep-link query parsing', () => {
  it('parses short and long query aliases across all 3 modules', () => {
    expect(readBahasaQuery('?l=1&m=spok&go=1&sibi=1&n=8')).toEqual({
      level: 'dasar',
      topic: 'spok_order',
      autostart: true,
      sibi: true,
      count: 8,
    });

    expect(readNumerasiQuery('?level=3&t=uang&autostart=true&count=99')).toEqual({
      level: 'smplb',
      topic: 'uang',
      autostart: true,
      sibi: false,
      count: 20,
    });

    expect(readPengetahuanQuery('?l=2&topic=keselamatan')).toEqual({
      level: 'sdlb',
      topic: 'keselamatan',
      autostart: false,
      sibi: false,
      count: undefined,
    });
  });
});

describe('Spoiler-safe Indonesian TTS builders', () => {
  it('never leaks target word in masked_spelling and expands Rupiah naturally in Numerasi', () => {
    const spellSpeech = buildBahasaSpeechText({
      id: 'spell:1',
      kind: 'masked_spelling',
      skillId: 'spell:apel',
      photoUrl: '/symbols/mulberry/apel.svg',
      photoLabel: 'apel',
      promptText: 'Ketik kata sesuai gambar!',
      clozeSentence: 'Ibu membeli _______ di pasar.',
      answer: 'apel',
      hints: ['h1', 'h2'],
      explanation: 'exp',
    });
    expect(spellSpeech.toLowerCase()).not.toContain('apel');
    expect(spellSpeech).toContain('titik-titik');

    const numSpeech = buildNumerasiSpeechText({
      id: 'num:1',
      topic: 'uang',
      level: 'sdlb',
      skillId: 'num:uang',
      promptText: 'Berapa total Rp5.000 + Rp2.000?',
      answer: 'Rp7.000',
      choices: ['Rp6.000', 'Rp7.000', 'Rp8.000', 'Rp9.000'],
      hints: ['h1', 'h2'],
      explanation: 'exp',
    });
    expect(numSpeech).toContain('5.000 rupiah');
    expect(numSpeech).toContain('Pilihan 1:');
  });

  it('omits photoLabel in Pengetahuan Umum when it matches or spoils the answer', () => {
    const spoiled = buildPengetahuanSpeechText({
      id: 'pg:1',
      kind: 'mcq',
      topic: 'tubuh',
      level: 'dasar',
      skillId: 'pengetahuan:tubuh',
      photoUrl: '/symbols/mulberry/mata.svg',
      photoLabel: 'Mata',
      promptText: 'Indra untuk melihat adalah ...',
      answer: 'Mata',
      choices: ['Mata', 'Hidung', 'Telinga', 'Kulit'],
      hints: ['h1', 'h2'],
      explanation: 'exp',
    });
    expect(spoiled.startsWith('Gambar:')).toBe(false);

    const safe = buildPengetahuanSpeechText({
      id: 'pg:2',
      kind: 'mcq',
      topic: 'tubuh',
      level: 'sdlb',
      skillId: 'pengetahuan:tubuh',
      photoUrl: '/symbols/mulberry/kotak-p3k.svg',
      photoLabel: 'Kotak P3K',
      promptText: 'Langkah pertama merawat luka gores adalah ...',
      answer: 'Bersihkan luka dengan air bersih',
      choices: ['Bersihkan luka dengan air bersih', 'Biarkan kotor', 'Tutup tanah', 'Garuk luka'],
      hints: ['h1', 'h2'],
      explanation: 'exp',
    });
    expect(safe).toContain('Gambar: Kotak P3K.');
  });

  it('encodes Float32 PCM samples into a valid RIFF/WAVE PCM-16 buffer', () => {
    const samples = new Float32Array([0, 0.5, -0.5, 1, -1]);
    const wav = pcmToWavBuffer(samples, 22050);
    expect(wav.byteLength).toBe(44 + samples.length * 2);
    const view = new DataView(wav);
    expect(String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3))).toBe('RIFF');
    expect(String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11))).toBe('WAVE');
    expect(view.getUint32(24, true)).toBe(22050);
    expect(view.getInt16(44 + 6, true)).toBe(32767);
    expect(view.getInt16(44 + 8, true)).toBe(-32768);
  });
});

describe('Local telemetry, PPI student naming, and CSV/XLSX export', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('records sessions across modules, updates student name, filters by date/name, and builds valid CSV + XLSX', () => {
    recordTelemetrySession({
      summary: {
        sessionId: 's-1',
        correctCount: 8,
        totalCount: 10,
        accuracyPercent: 80,
        hintsUsed: 1,
        skippedCount: 0,
        weakSkills: ['eyd:eyd-di-rumah'],
        encouragementBadge: 'semangat_hebat',
      },
      outcomes: [{ exerciseId: 'e1', skillId: 'eyd:eyd-di-rumah', correct: true, hintsUsed: 1, skipped: false, userAnswer: 'di rumah', responseTimeMs: 4200 }],
      module: 'bahasa',
      level: 'sdlb',
      topic: 'eyd_baku',
      now: new Date(2026, 2, 10, 9, 0, 0),
    });

    recordTelemetrySession({
      summary: {
        sessionId: 's-2',
        correctCount: 9,
        totalCount: 10,
        accuracyPercent: 90,
        hintsUsed: 0,
        skippedCount: 0,
        weakSkills: [],
        encouragementBadge: 'bintang_emas',
      },
      outcomes: [{ exerciseId: 'n1', skillId: 'num:uang', correct: true, hintsUsed: 0, skipped: false, userAnswer: 'Rp15.000', responseTimeMs: 3000 }],
      module: 'numerasi',
      level: 'dasar',
      topic: 'uang',
      now: new Date(2026, 2, 24, 10, 0, 0),
    });

    updateTelemetryStudentName('s-1', 'Budi Santoso');

    const all = loadTelemetryRecords();
    expect(all).toHaveLength(2);

    const byName = filterTelemetryRecords(all, { studentName: 'Budi Santoso' });
    expect(byName).toHaveLength(1);
    expect(byName[0].id).toBe('s-1');

    const namedOnly = filterTelemetryRecords(all, { studentName: '__NAMED__' });
    expect(namedOnly).toHaveLength(1);
    expect(namedOnly[0].id).toBe('s-1');

    const anonOnly = filterTelemetryRecords(all, { studentName: '__ANON__' });
    expect(anonOnly).toHaveLength(1);
    expect(anonOnly[0].id).toBe('s-2');

    const fromOnly = filterTelemetryRecords(all, { fromDate: '2026-03-20' });
    expect(fromOnly).toHaveLength(1);
    expect(fromOnly[0].id).toBe('s-2');

    const toOnly = filterTelemetryRecords(all, { toDate: '2026-03-15' });
    expect(toOnly).toHaveLength(1);
    expect(toOnly[0].id).toBe('s-1');

    const noDateFilter = filterTelemetryRecords(all, {});
    expect(noDateFilter).toHaveLength(2);

    const csv = buildTelemetryCsv(all);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Budi Santoso');
    expect(csv).toContain('Bahasa Indonesia');
    expect(csv).toContain('Numerasi Dasar');

    const xlsx = buildTelemetryXlsx(all);
    expect(xlsx[0]).toBe(0x50); // 'P'
    expect(xlsx[1]).toBe(0x4b); // 'K'
    const decoded = new TextDecoder().decode(xlsx);
    expect(decoded).toContain('xl/worksheets/sheet1.xml');
    expect(decoded).toContain('xl/worksheets/sheet2.xml');
    expect(decoded).toContain('Budi Santoso');

    clearTelemetryRecords();
    expect(loadTelemetryRecords()).toHaveLength(0);
  });
});

describe('EYD function-word & Numerasi Level 2 Rupiah integrity', () => {
  it('ensures all 45 EYD rules have single-token nonStandard variants and valid Mulberry SVGs', () => {
    expect(EYD_PAIRS.length).toBeGreaterThanOrEqual(45);
    const functionWords = EYD_PAIRS.filter((p) => p.skillTag === 'kata_fungsi');
    expect(functionWords.length).toBeGreaterThanOrEqual(15);

    for (const pair of EYD_PAIRS) {
      expect(pair.sentenceFrame).toContain('___');
      for (const bad of pair.nonStandard) {
        expect(bad).not.toContain(' ');
      }
      if (pair.photoUrl) {
        const fullPath = path.resolve(process.cwd(), 'public', pair.photoUrl.replace(/^\//, ''));
        expect(fs.existsSync(fullPath), `Missing SVG in eyd.ts: ${pair.photoUrl}`).toBe(true);
      }
    }
  });

  it('generates diverse dynamic Level 2 Rupiah combinations within Rp50.000 budget', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 15; seed++) {
      const round = generateNumerasiRound({ level: 'sdlb', topic: 'uang', count: 10, seed });
      for (const item of round) {
        if (item.visual?.type === 'rupiah') {
          seen.add(item.visual.denominations.join('+'));
          const sum = item.visual.denominations.reduce((a, b) => a + b, 0);
          expect(sum).toBeLessThanOrEqual(50000);
        }
      }
    }
    expect(seen.size).toBeGreaterThan(25);
  });
});
