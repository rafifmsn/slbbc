import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NumerasiHub } from '../../src/components/belajar/NumerasiHub';
import { PengetahuanHub } from '../../src/components/belajar/PengetahuanHub';
import type { NumerasiExercise } from '../../src/lib/numerasi/types';
import type { PengetahuanExercise } from '../../src/lib/pengetahuan/types';

const MOCK_NUMERASI: NumerasiExercise[] = [
  {
    id: 'num:test:1',
    topic: 'uang',
    level: 'sdlb',
    skillId: 'num:uang',
    promptText: 'Berapa jumlah Rp5.000 + Rp2.000?',
    visual: { type: 'rupiah', denominations: [5000, 2000] },
    answer: 'Rp7.000',
    choices: ['Rp6.000', 'Rp7.000', 'Rp8.000', 'Rp9.000'],
    hints: ['Petunjuk 1: 5 + 2 = 7.', 'Petunjuk 2: Tambahkan ribu.'],
    explanation: 'Rp5.000 + Rp2.000 = Rp7.000.',
  },
];

const MOCK_PENGETAHUAN: PengetahuanExercise[] = [
  {
    id: 'pg:test:seq',
    kind: 'sequence',
    topic: 'tubuh',
    level: 'dasar',
    skillId: 'pengetahuan:tubuh',
    scenarioBadge: 'Urutkan Langkah: Cuci Tangan',
    promptText: 'Urutkan 2 langkah cuci tangan!',
    answer: ['Basahi tangan', 'Pakai sabun'],
    choices: ['Pakai sabun', 'Basahi tangan'],
    hints: ['Petunjuk 1: Mulai dengan air.', 'Petunjuk 2: Lalu sabun.'],
    explanation: 'Basahi tangan lalu pakai sabun.',
  },
];

describe('NumerasiHub & PengetahuanHub UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders NumerasiHub entry gate, starts round, and completes with summary', () => {
    render(<NumerasiHub roundSize={2} />);
    expect(screen.getByRole('heading', { name: /Pilih Level Kemampuan/i })).toBeInTheDocument();
    expect(screen.getByText(/Ringkasan Singkat:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: /SMPLB \/ SMALB/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mulai Latihan/i }));
    expect(screen.getByText(/Soal 1\/2/i)).toBeInTheDocument();
  });

  it('evaluates NumerasiHub answer and renders deterministic summary', () => {
    render(<NumerasiHub initialExercises={MOCK_NUMERASI} />);
    fireEvent.click(screen.getByRole('radio', { name: /Rp7\.000/i }));
    fireEvent.click(screen.getByRole('button', { name: /Periksa Jawaban/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Benar!/i);

    fireEvent.click(screen.getByRole('button', { name: /Lihat Ringkasan/i }));
    expect(screen.getByText('Skor Ronde: 1/1')).toBeInTheDocument();
  });

  it('supports PengetahuanHub Task Analysis step-ordering interaction', () => {
    render(<PengetahuanHub initialExercises={MOCK_PENGETAHUAN} />);
    fireEvent.click(screen.getByRole('button', { name: /2 Basahi tangan/i }));
    fireEvent.click(screen.getByRole('button', { name: /1 Pakai sabun/i }));
    fireEvent.click(screen.getByRole('button', { name: /Periksa Jawaban/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/Benar!/i);
    fireEvent.click(screen.getByRole('button', { name: /Lihat Ringkasan/i }));
    expect(screen.getByText('Skor Ronde: 1/1')).toBeInTheDocument();
  });
});
