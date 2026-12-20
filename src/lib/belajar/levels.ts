export type LearningLevel = 'dasar' | 'sdlb' | 'smplb';

export interface LearningLevelMeta {
  id: LearningLevel;
  label: string;
  shortLabel: string;
  phaseBadge: string;
  description: string;
  accentClass: string;
  activeBorderClass: string;
}

export const LEARNING_LEVELS: readonly LearningLevelMeta[] = [
  {
    id: 'dasar',
    label: 'Dasar / Matrikulasi',
    shortLabel: 'Dasar',
    phaseBadge: 'Fase A',
    description: 'Pengenalan konkret, langkah sederhana, dan penyamaan dasar.',
    accentClass: 'bg-brand-green/15 text-brand-green-dark',
    activeBorderClass: 'border-brand-green bg-brand-green/10',
  },
  {
    id: 'sdlb',
    label: 'SDLB',
    shortLabel: 'SDLB',
    phaseBadge: 'Fase B-C',
    description: 'Struktur kalimat, berhitung & uang Rupiah, serta IPAS sehari-hari.',
    accentClass: 'bg-brand-blue/15 text-brand-blue-dark',
    activeBorderClass: 'border-brand-blue bg-brand-blue/10',
  },
  {
    id: 'smplb',
    label: 'SMPLB / SMALB',
    shortLabel: 'SMPLB/SMALB',
    phaseBadge: 'Fase D-F',
    description: 'Bacaan fungsional, transaksi & diskon, serta IPA/IPS terapan.',
    accentClass: 'bg-brand-purple/15 text-brand-purple-dark',
    activeBorderClass: 'border-brand-purple bg-brand-purple/10',
  },
] as const;

export const LEVEL_STORAGE_KEY = 'slbbc:v2:hub:level';

export function loadSavedLevel(): LearningLevel {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'sdlb';
    const raw = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    if (raw === 'dasar' || raw === 'sdlb' || raw === 'smplb') {
      return raw;
    }
    return 'sdlb';
  } catch {
    return 'sdlb';
  }
}

export function saveLevel(level: LearningLevel): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(LEVEL_STORAGE_KEY, level);
  } catch {
    // Ignore storage errors
  }
}

export function getLevelMeta(level: LearningLevel): LearningLevelMeta {
  return LEARNING_LEVELS.find((l) => l.id === level) ?? LEARNING_LEVELS[1];
}
