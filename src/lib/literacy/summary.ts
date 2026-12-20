import type { AnswerOutcome, DeterministicSummary } from './types';

export function buildDeterministicSummary(
  outcomes: AnswerOutcome[],
  sessionId: string = `sesi-${Date.now()}`,
): DeterministicSummary {
  const totalCount = outcomes.length;
  const correctCount = outcomes.filter((o) => o.correct && !o.skipped).length;
  const skippedCount = outcomes.filter((o) => o.skipped).length;
  const hintsUsed = outcomes.reduce((acc, o) => acc + Math.max(0, o.hintsUsed), 0);
  const accuracyPercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const missCounts = new Map<string, number>();
  for (const outcome of outcomes) {
    if (!outcome.correct || outcome.skipped || outcome.hintsUsed > 0) {
      const weight = !outcome.correct || outcome.skipped ? 2 : 1;
      missCounts.set(outcome.skillId, (missCounts.get(outcome.skillId) ?? 0) + weight);
    }
  }

  const weakSkills = Array.from(missCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([skillId]) => skillId);

  let encouragementBadge: DeterministicSummary['encouragementBadge'];
  if (accuracyPercent >= 80) {
    encouragementBadge = 'bintang_emas';
  } else if (accuracyPercent >= 50) {
    encouragementBadge = 'semangat_hebat';
  } else {
    encouragementBadge = 'terus_berlatih';
  }

  return {
    sessionId,
    correctCount,
    totalCount,
    accuracyPercent,
    hintsUsed,
    skippedCount,
    weakSkills,
    encouragementBadge,
  };
}

export function formatSkillLabel(skillId: string): string {
  const [group, detail] = skillId.split(':');
  const groupLabels: Record<string, string> = {
    spelling: 'Ejaan Kata',
    spell: 'Ejaan Kata',
    affix: 'Rakit Imbuhan',
    spok: 'Susun SPOK',
    eyd: 'EYD & Imbuhan',
    vocab: 'Kosakata',
    bacaan: 'Bacaan Fungsional',
    num: 'Numerasi',
    pengetahuan: 'Pengetahuan Umum',
  };
  const detailLabels: Record<string, string> = {
    grade3: 'Kelas 3',
    grade5: 'Kelas 5',
    kata_baku: 'Kata Baku',
    imbuhan: 'Imbuhan',
    bilangan: 'Bilangan & Hitung',
    uang: 'Uang & Belanja',
    ukur: 'Ukur & Waktu',
    bentuk: 'Bentuk & Data',
    tubuh: 'Tubuh & Kesehatan',
    alam: 'Alam & Sains',
    sosial: 'Sosial & Lingkungan',
    keselamatan: 'Keselamatan & Kemandirian',
  };
  const g = groupLabels[group] ?? group;
  const d = detailLabels[detail] ?? (detail ? detail.charAt(0).toUpperCase() + detail.slice(1) : '');
  return d ? `${g} (${d})` : g;
}
