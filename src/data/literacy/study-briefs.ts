import type { StudyBrief } from '../../components/belajar/ModuleEntryGate';
import type { LearningLevel } from '../../lib/belajar/levels';
import type { ExerciseKind } from '../../lib/literacy/types';

type BahasaTopic = ExerciseKind | 'mixed';

export function getBahasaStudyBrief(level: LearningLevel, topic: BahasaTopic): StudyBrief {
  if (topic === 'masked_spelling') {
    return {
      title: level === 'dasar' ? 'Ejaan Kata Dasar' : 'Ejaan Kata & Kalimat Rumpang',
      summary:
        level === 'dasar'
          ? 'Lihat simbol gambar, lalu lengkapi huruf kata sederhananya.'
          : 'Lengkapi huruf yang hilang dari simbol gambar atau kalimat rumpang (bisa pakai keyboard atau kamera SIBI).',
      preview: {
        type: 'spelling',
        symbolUrl: '/symbols/mulberry/apel.svg',
        symbolAlt: 'Simbol apel',
        tiles: level === 'dasar' ? ['A', 'P', '_', 'L'] : ['A', '_', '_', 'L'],
        answer: 'apel',
      },
    };
  }

  if (topic === 'rakit_imbuhan') {
    return {
      title: 'Rakit Imbuhan (meN-, ber-, di-, peN-)',
      summary: 'Gabungkan awalan dan kata dasar sesuai aturan peluluhan huruf K-P-T-S.',
      preview: {
        type: 'affix',
        prefix: 'meN-',
        root: 'sapu',
        result: 'menyapu',
        note: 'Huruf s luluh menjadi ny',
      },
    };
  }

  if (topic === 'spok_order') {
    if (level === 'smplb') {
      return {
        title: 'Susun SPOK Aktif & Pasif',
        summary: 'Susun balok kata sesuai urutan S - P - O - K, termasuk bentuk kalimat pasif (di-).',
        preview: {
          type: 'spok',
          slots: [
            { role: 'S', text: 'Buku' },
            { role: 'P', text: 'dibaca' },
            { role: 'O', text: 'Budi' },
            { role: 'K', text: 'di kelas' },
          ],
          note: 'Aktif: Budi membaca buku di kelas',
        },
      };
    }
    return {
      title: 'Susun Kalimat SPOK',
      summary: 'Urutkan potongan kata ke 4 kotak warna Subjek, Predikat, Objek, dan Keterangan.',
      preview: {
        type: 'spok',
        slots: [
          { role: 'S', text: 'Ibu' },
          { role: 'P', text: 'memasak' },
          { role: 'O', text: 'sayur' },
          { role: 'K', text: 'di dapur' },
        ],
      },
    };
  }

  if (topic === 'eyd_baku') {
    return {
      title: 'Detektif Kalimat (EYD, Kata Baku & Kata Fungsi)',
      summary: 'Klik kata yang kurang tepat di kalimat, lalu pilih bentuk baku KBBI atau kata depan yang benar.',
      preview: {
        type: 'detective',
        before: 'Ayah membeli obat di',
        wrong: 'apotik',
        after: 'dekat rumah.',
        fix: 'apotek',
      },
    };
  }

  if (topic === 'vocab_synonym') {
    return {
      title: 'Kosakata & Lawan Kata',
      summary: 'Cocokkan simbol gambar dengan kata, maknanya, atau pasangan lawan kata (antonim).',
      preview:
        level === 'dasar'
          ? {
              type: 'vocab',
              symbolUrl: '/symbols/mulberry/payung.svg',
              symbolAlt: 'Simbol payung',
              left: 'Pelindung hujan',
              connector: '->',
              right: 'payung',
            }
          : {
              type: 'vocab',
              symbolUrl: '/symbols/mulberry/besar.svg',
              symbolAlt: 'Simbol besar',
              left: 'besar',
              connector: '<->',
              right: 'kecil',
            },
    };
  }

  if (topic === 'reading_functional') {
    return {
      title: 'Bacaan Fungsional',
      summary: 'Baca teks pendek (pengumuman, petunjuk, label), lalu jawab informasi utamanya.',
      preview: {
        type: 'reading',
        badge: 'Pengumuman',
        title: 'Kerja Bakti Jumat',
        snippet: 'Siswa membawa lap bersih pukul 07.30 di halaman sekolah.',
        sampleQ: 'Kapan kegiatan dimulai?',
      },
    };
  }

  if (level === 'dasar') {
    return {
      title: 'Semua Mode - Level 1',
      summary: 'Campuran ejaan kata pendek, kosakata bergambar, dan susun kalimat aktif sederhana.',
      preview: {
        type: 'mix',
        chips: [
          { label: 'Ejaan', sample: 'A P _ L -> apel' },
          { label: 'Kosakata', sample: 'Simbol -> Kata' },
          { label: 'SPOK', sample: 'S - P - O - K Aktif' },
        ],
      },
    };
  }

  if (level === 'smplb') {
    return {
      title: 'Semua Mode - Level 3',
      summary: 'Latihan lengkap: ejaan, ketik imbuhan, SPOK pasif, detektif EYD, kosakata, dan bacaan fungsional.',
      preview: {
        type: 'mix',
        chips: [
          { label: 'SPOK Pasif', sample: 'Buku dibaca Budi' },
          { label: 'Detektif EYD', sample: 'di rumah / apotek' },
          { label: 'Bacaan', sample: 'Info kunci & ide pokok' },
        ],
      },
    };
  }

  return {
    title: 'Semua Mode - Level 2',
    summary: 'Campuran ejaan, rakit imbuhan, susun SPOK, detektif kalimat EYD, dan kosakata.',
    preview: {
      type: 'mix',
      chips: [
        { label: 'Imbuhan', sample: 'meN- + sapu = menyapu' },
        { label: 'SPOK', sample: 'Subjek - Predikat - Objek' },
        { label: 'Detektif EYD', sample: 'Cari salah -> Perbaiki' },
      ],
    },
  };
}
