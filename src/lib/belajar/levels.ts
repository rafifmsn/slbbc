export type LearningLevel = 'dasar' | 'sdlb' | 'smplb';

export interface LearningLevelMeta {
  id: LearningLevel;
  number: 1 | 2 | 3;
  label: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  accentClass: string;
  activeBorderClass: string;
}

export const LEARNING_LEVELS: readonly LearningLevelMeta[] = [
  {
    id: 'dasar',
    number: 1,
    label: 'Level 1',
    shortLabel: 'Level 1',
    subtitle: 'Dasar',
    description: 'Kata konkret, hitung 1-20, uang dasar, dan kemandirian awal.',
    accentClass: 'bg-brand-green/15 text-brand-green-dark',
    activeBorderClass: 'border-brand-green bg-brand-green/10',
  },
  {
    id: 'sdlb',
    number: 2,
    label: 'Level 2',
    shortLabel: 'Level 2',
    subtitle: 'Menengah',
    description: 'Imbuhan, kalimat SPOK, hitung sampai 50, jam, dan IPAS harian.',
    accentClass: 'bg-brand-blue/15 text-brand-blue-dark',
    activeBorderClass: 'border-brand-blue bg-brand-blue/10',
  },
  {
    id: 'smplb',
    number: 3,
    label: 'Level 3',
    shortLabel: 'Level 3',
    subtitle: 'Lanjut',
    description: 'SPOK pasif, bacaan fungsional, belanja & diskon, dan IPA/IPS terapan.',
    accentClass: 'bg-brand-purple/15 text-brand-purple-dark',
    activeBorderClass: 'border-brand-purple bg-brand-purple/10',
  },
] as const;

export const LEVEL_STORAGE_KEY = 'slbbc:v2:hub:level';

export function parseLevelParam(value: string | null | undefined): LearningLevel | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'level1' || normalized === 'dasar') return 'dasar';
  if (normalized === '2' || normalized === 'level2' || normalized === 'menengah' || normalized === 'sdlb') return 'sdlb';
  if (normalized === '3' || normalized === 'level3' || normalized === 'lanjut' || normalized === 'smplb' || normalized === 'smalb') return 'smplb';
  return null;
}

export function loadSavedLevel(): LearningLevel {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'sdlb';
    const raw = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    return parseLevelParam(raw) ?? 'sdlb';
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
