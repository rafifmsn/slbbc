import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LiteracyHub } from '../../src/components/belajar/LiteracyHub';
import type { ExerciseItem } from '../../src/lib/literacy/types';

const SPELLING_ITEM: ExerciseItem[] = [
  {
    id: 'spell:obj-buku:v0',
    kind: 'masked_spelling',
    skillId: 'spelling:sekolah',
    photoUrl: '/images/belajar/obj-buku.webp',
    photoLabel: 'buku',
    promptText: 'Ketik kata benda pada foto!',
    maskedDisplay: 'B_K_',
    answer: 'buku',
    hints: ['Petunjuk 1: U', 'Petunjuk 2: bu-ku'],
    explanation: 'Benda pada foto adalah buku.',
  },
];

describe('SibiCameraToggle fallback', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('gracefully switches back to keyboard mode with a clear Indonesian notice when camera permission is denied', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new DOMException('Permission denied', 'NotAllowedError'));
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });

    render(<LiteracyHub initialExercises={SPELLING_ITEM} />);

    fireEvent.click(screen.getByRole('button', { name: /Aktifkan Mode Isyarat SIBI/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Dialihkan ke mode keyboard/i);
    });

    expect(screen.getByLabelText('Ketik jawaban ejaan')).toBeInTheDocument();
  });
});
