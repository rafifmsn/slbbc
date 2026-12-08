import { useEffect, useState } from 'react';

export interface AccessibilityPrefs {
  fontScale: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  reducedMotion: boolean;
  tvMode: boolean;
}

export const A11Y_STORAGE_KEY = 'slbbc_a11y_prefs_v1';

export const DEFAULT_A11Y_PREFS: AccessibilityPrefs = {
  fontScale: 'normal',
  highContrast: false,
  reducedMotion: false,
  tvMode: false,
};

export function loadAccessibilityPrefs(): AccessibilityPrefs {
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return DEFAULT_A11Y_PREFS;
    const parsed = JSON.parse(raw) as Partial<AccessibilityPrefs>;
    const validScale =
      parsed.fontScale === 'normal' || parsed.fontScale === 'large' || parsed.fontScale === 'xlarge'
        ? parsed.fontScale
        : 'normal';
    return {
      fontScale: validScale,
      highContrast: Boolean(parsed.highContrast),
      reducedMotion: Boolean(parsed.reducedMotion),
      tvMode: Boolean(parsed.tvMode),
    };
  } catch {
    return DEFAULT_A11Y_PREFS;
  }
}

export function applyAccessibilityPrefs(prefs: AccessibilityPrefs): void {
  const root = document.documentElement;
  root.dataset.fontScale = prefs.fontScale;
  root.dataset.highContrast = String(prefs.highContrast);
  root.dataset.reducedMotion = String(prefs.reducedMotion);
  root.dataset.tvMode = String(prefs.tvMode);
}

export function AccessibilityToolbar() {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() => loadAccessibilityPrefs());

  useEffect(() => {
    applyAccessibilityPrefs(prefs);
    try {
      window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota or private-mode failures.
    }
  }, [prefs]);

  const setFontScale = (fontScale: AccessibilityPrefs['fontScale']) => {
    setPrefs((prev) => ({ ...prev, fontScale }));
  };

  const toggle = (key: 'highContrast' | 'reducedMotion' | 'tvMode') => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      role="region"
      aria-label="Pengaturan Aksesibilitas"
      className="border-b border-ink/10 bg-white/95 text-ink"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <span className="text-xs font-bold tracking-wide text-ink/70">
          Aksesibilitas SLB
        </span>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="inline-flex items-center rounded-xl border border-ink/15 bg-cream p-0.5" role="group" aria-label="Ukuran Teks">
            <button
              type="button"
              onClick={() => setFontScale('normal')}
              aria-pressed={prefs.fontScale === 'normal'}
              aria-label="Ukuran teks normal"
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                prefs.fontScale === 'normal' ? 'bg-ink text-white' : 'text-ink/75 hover:text-ink'
              }`}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontScale('large')}
              aria-pressed={prefs.fontScale === 'large'}
              aria-label="Ukuran teks besar"
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                prefs.fontScale === 'large' ? 'bg-ink text-white' : 'text-ink/75 hover:text-ink'
              }`}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontScale('xlarge')}
              aria-pressed={prefs.fontScale === 'xlarge'}
              aria-label="Ukuran teks sangat besar"
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                prefs.fontScale === 'xlarge' ? 'bg-ink text-white' : 'text-ink/75 hover:text-ink'
              }`}
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => toggle('highContrast')}
            aria-pressed={prefs.highContrast}
            className={`rounded-xl border px-3 py-1 text-xs font-bold transition-colors ${
              prefs.highContrast
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-cream text-ink hover:border-ink/40'
            }`}
          >
            Kontras Tinggi
          </button>

          <button
            type="button"
            onClick={() => toggle('reducedMotion')}
            aria-pressed={prefs.reducedMotion}
            className={`rounded-xl border px-3 py-1 text-xs font-bold transition-colors ${
              prefs.reducedMotion
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-cream text-ink hover:border-ink/40'
            }`}
          >
            Kurangi Gerak
          </button>

          <button
            type="button"
            onClick={() => toggle('tvMode')}
            aria-pressed={prefs.tvMode}
            className={`rounded-xl border px-3 py-1 text-xs font-bold transition-colors ${
              prefs.tvMode
                ? 'border-brand-purple-dark bg-brand-purple text-white'
                : 'border-brand-purple/40 bg-brand-purple/10 text-brand-purple-dark hover:bg-brand-purple/20'
            }`}
          >
            Mode TV Kelas
          </button>
        </div>
      </div>
    </div>
  );
}
