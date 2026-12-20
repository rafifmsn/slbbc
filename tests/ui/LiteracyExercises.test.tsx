import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LiteracyHub } from '../../src/components/belajar/LiteracyHub';
import type { ExerciseItem } from '../../src/lib/literacy/types';

const MOCK_EXERCISES: ExerciseItem[] = [
  {
    id: 'spell:obj-apel:v0',
    kind: 'masked_spelling',
    skillId: 'spelling:buah',
    photoUrl: '/images/belajar/obj-apel.webp',
    photoLabel: 'apel',
    promptText: 'Ketik nama buah pada foto!',
    maskedDisplay: '_P__',
    answer: 'apel',
    hints: [
      'Petunjuk 1: Salah satu huruf yang hilang adalah "A".',
      'Petunjuk 2: Kategori buah, suku kata: a-pel.',
    ],
    explanation: 'Benda pada foto adalah apel.',
  },
  {
    id: 'spok:scn-membaca-buku:0-0-0-0',
    kind: 'spok_order',
    skillId: 'spok:grade3',
    photoUrl: '/images/belajar/scn-membaca-buku.webp',
    photoLabel: 'Membaca buku',
    promptText: 'Susun kalimat SPOK yang tepat!',
    answer: ['Budi', 'membaca', 'buku cerita', 'di perpustakaan'],
    choices: ['di perpustakaan', 'Budi', 'buku cerita', 'membaca'],
    spokRoles: ['Subjek', 'Predikat', 'Objek', 'Keterangan'],
    hints: [
      'Petunjuk 1: Mulai dengan Subjek "Budi".',
      'Petunjuk 2: Predikat setelah Subjek adalah "membaca".',
    ],
    explanation: 'Kalimat SPOK yang tepat: Budi membaca buku cerita di perpustakaan.',
  },
  {
    id: 'eyd:eyd-menyapu:f0',
    kind: 'eyd_baku',
    skillId: 'eyd:imbuhan',
    photoUrl: '/images/belajar/scn-menyapu-lantai.webp',
    photoLabel: 'Menyapu lantai',
    promptText: 'Pilih kata baku yang tepat!',
    answer: 'menyapu',
    choices: ['mensapu', 'menyapu', 'nyapu', 'mesapu'],
    hints: ['Petunjuk 1: Huruf s luluh.', 'Petunjuk 2: Diawali huruf M.'],
    explanation: 'Kata baku KBBI adalah menyapu.',
  },
];

describe('LiteracyHub Exercises UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('supports masked_spelling keyboard submission with normalization, progressive hints, SPOK add/remove, skip, and summary', () => {
    render(<LiteracyHub initialExercises={MOCK_EXERCISES} />);

    fireEvent.click(screen.getByRole('button', { name: /Petunjuk \(0\/2\)/i }));
    expect(screen.getByText(/Petunjuk 1:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Petunjuk \(1\/2\)/i }));
    expect(screen.getByText(/Petunjuk 2:/i)).toBeInTheDocument();

    const input = screen.getByLabelText('Ketik jawaban ejaan');
    fireEvent.change(input, { target: { value: '  APEL  ' } });
    fireEvent.click(screen.getByRole('button', { name: /Periksa Jawaban/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/Benar!/i);

    fireEvent.click(screen.getByRole('button', { name: /Soal Berikutnya/i }));

    fireEvent.click(screen.getByRole('button', { name: /di perpustakaan/i }));
    const placedSlot = screen.getByRole('button', { name: /Subjek di perpustakaan/i });
    fireEvent.click(placedSlot);

    fireEvent.click(screen.getByRole('button', { name: /2 Budi/i }));
    fireEvent.click(screen.getByRole('button', { name: /4 membaca/i }));
    fireEvent.click(screen.getByRole('button', { name: /3 buku cerita/i }));
    fireEvent.click(screen.getByRole('button', { name: /1 di perpustakaan/i }));
    fireEvent.click(screen.getByRole('button', { name: /Periksa Jawaban/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/Benar!/i);

    fireEvent.click(screen.getByRole('button', { name: /Soal Berikutnya/i }));

    fireEvent.click(screen.getByRole('button', { name: /Lihat Jawaban/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Jawaban yang tepat: "menyapu"/i);

    fireEvent.click(screen.getByRole('button', { name: /Lihat Ringkasan/i }));
    expect(screen.getByText('Skor Ronde: 2/3')).toBeInTheDocument();
  });

  it('shows Level + Topic entry gate first, then synchronizes rendered photo src after starting a round', () => {
    render(<LiteracyHub roundSize={4} />);

    expect(screen.getByRole('heading', { name: /Pilih Level Kemampuan/i })).toBeInTheDocument();
    expect(screen.getByText(/Ringkasan Singkat:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mulai Latihan/i }));

    const img = screen.getByRole('img') as HTMLImageElement;
    const src = img.getAttribute('src') ?? '';
    expect(src).toMatch(/^\/symbols\/mulberry\/[a-z0-9-]+\.svg$/);

    fireEvent.click(screen.getByRole('button', { name: /Lihat Jawaban/i }));
    const statusText = screen.getByRole('status').textContent?.toLowerCase() ?? '';
    expect(statusText).toContain('jawaban yang tepat');
  });

  it('skips the current exercise on Ctrl+K and reveals hint on Ctrl+H even when focus is inside text input', () => {
    render(<LiteracyHub initialExercises={MOCK_EXERCISES} roundSize={3} />);

    const input = screen.getByLabelText('Ketik jawaban ejaan');
    input.focus();
    fireEvent.keyDown(input, { key: 'h', ctrlKey: true });
    expect(screen.getByText(/Petunjuk 1:/i)).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('status')).toHaveTextContent(/Jawaban yang tepat: "apel"/i);
  });
});
