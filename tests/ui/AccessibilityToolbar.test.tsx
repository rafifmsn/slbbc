import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { AccessibilityToolbar, A11Y_STORAGE_KEY } from '../../src/components/ui/AccessibilityToolbar';

describe('AccessibilityToolbar', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.fontScale = 'normal';
    document.documentElement.dataset.highContrast = 'false';
    document.documentElement.dataset.reducedMotion = 'false';
    document.documentElement.dataset.tvMode = 'false';
  });

  it('toggles fontScale, highContrast, reducedMotion, and tvMode on root and persists across reload', () => {
    render(<AccessibilityToolbar />);

    fireEvent.click(screen.getByRole('button', { name: 'Ukuran teks sangat besar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Kontras Tinggi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Kurangi Gerak' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mode TV Kelas' }));

    expect(document.documentElement.dataset.fontScale).toBe('xlarge');
    expect(document.documentElement.dataset.highContrast).toBe('true');
    expect(document.documentElement.dataset.reducedMotion).toBe('true');
    expect(document.documentElement.dataset.tvMode).toBe('true');

    const stored = JSON.parse(window.localStorage.getItem(A11Y_STORAGE_KEY) || '{}');
    expect(stored).toEqual({
      fontScale: 'xlarge',
      highContrast: true,
      reducedMotion: true,
      tvMode: true,
    });

    cleanup();
    document.documentElement.dataset.fontScale = 'normal';
    document.documentElement.dataset.highContrast = 'false';
    document.documentElement.dataset.reducedMotion = 'false';
    document.documentElement.dataset.tvMode = 'false';

    render(<AccessibilityToolbar />);
    expect(document.documentElement.dataset.fontScale).toBe('xlarge');
    expect(document.documentElement.dataset.highContrast).toBe('true');
    expect(document.documentElement.dataset.reducedMotion).toBe('true');
    expect(document.documentElement.dataset.tvMode).toBe('true');
  });
});
