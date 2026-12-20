import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeEach } from 'vitest';
import { generateRound } from '../../src/lib/literacy/generator';
import { generateNumerasiRound } from '../../src/lib/numerasi/generator';
import { generatePengetahuanRound } from '../../src/lib/pengetahuan/generator';
import { CURATED_MCQ_BANK, CLASSIFICATION_POOLS, STEP_SEQUENCES } from '../../src/data/pengetahuan/bank';
import type { LearningLevel } from '../../src/lib/belajar/levels';
import type { NumerasiTopic } from '../../src/lib/numerasi/types';
import type { PengetahuanTopic } from '../../src/lib/pengetahuan/types';

const LEVELS: LearningLevel[] = ['dasar', 'sdlb', 'smplb'];

describe('Three-Level Multi-Module Generators', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('scales Bahasa Indonesia across dasar, sdlb, and smplb including reading_functional', () => {
    const dasarSpok = generateRound({ mode: 'spok_order', level: 'dasar', mastery: {}, count: 8, seed: 101 });
    expect(dasarSpok.every((item) => !item.isPassiveTransform)).toBe(true);

    const smplbReading = generateRound({
      mode: 'reading_functional',
      level: 'smplb',
      mastery: {},
      count: 6,
      seed: 202,
    });
    expect(smplbReading).toHaveLength(6);
    for (const item of smplbReading) {
      expect(item.kind).toBe('reading_functional');
      expect(item.readingPassage?.body.length).toBeGreaterThan(20);
      expect(item.choices).toContain(item.answer);
    }
  });

  it('generates valid, deterministic Numerasi rounds across all 3 levels and 4 topics', () => {
    const topics: NumerasiTopic[] = ['mixed', 'bilangan', 'uang', 'ukur', 'bentuk'];
    for (const level of LEVELS) {
      for (const topic of topics) {
        const roundA = generateNumerasiRound({ level, topic, count: 10, seed: 777 });
        const roundB = generateNumerasiRound({ level, topic, count: 10, seed: 777 });
        expect(roundA).toHaveLength(10);
        expect(roundA).toEqual(roundB);

        for (const item of roundA) {
          expect(item.choices).toHaveLength(4);
          expect(new Set(item.choices).size).toBe(4);
          expect(item.choices).toContain(item.answer);
          expect(item.promptText).not.toContain('NaN');
          expect(item.answer).not.toContain('NaN');
        }
      }
    }
  });

  it('generates valid Pengetahuan Umum rounds across all 3 levels and verifies all referenced Mulberry SVGs exist', () => {
    const topics: PengetahuanTopic[] = ['mixed', 'tubuh', 'alam', 'sosial', 'keselamatan'];
    for (const level of LEVELS) {
      for (const topic of topics) {
        const round = generatePengetahuanRound({ level, topic, count: 10, seed: 555 });
        expect(round.length).toBeGreaterThan(0);
        expect(round.length).toBeLessThanOrEqual(10);
        for (const item of round) {
          if (item.kind === 'mcq') {
            expect(item.choices).toContain(item.answer);
          } else {
            expect(Array.isArray(item.answer)).toBe(true);
            expect(item.choices).toHaveLength((item.answer as string[]).length);
          }
        }
      }
    }

    const allPhotoUrls: string[] = [];
    for (const m of CURATED_MCQ_BANK) if (m.photoUrl) allPhotoUrls.push(m.photoUrl);
    for (const s of STEP_SEQUENCES) if (s.photoUrl) allPhotoUrls.push(s.photoUrl);
    for (const p of CLASSIFICATION_POOLS) {
      for (const it of p.items) if (it.photoUrl) allPhotoUrls.push(it.photoUrl);
    }

    for (const url of allPhotoUrls) {
      const fullPath = path.resolve(process.cwd(), 'public', url.replace(/^\//, ''));
      expect(fs.existsSync(fullPath), `Missing SVG referenced in Pengetahuan Umum: ${url}`).toBe(true);
    }
  });
});
