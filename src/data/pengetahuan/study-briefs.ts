import type { StudyBrief } from '../../components/belajar/ModuleEntryGate';
import type { LearningLevel } from '../../lib/belajar/levels';
import type { PengetahuanTopic } from '../../lib/pengetahuan/types';

export function getPengetahuanStudyBrief(level: LearningLevel, topic: PengetahuanTopic): StudyBrief {
  if (topic === 'tubuh') {
    if (level === 'dasar') {
      return {
        title: 'Tubuh, Pancaindra & Perawatan Diri',
        summary: 'Kenali fungsi 5 pancaindra serta urutan kebiasaan cuci tangan dan gosok gigi.',
        preview: {
          type: 'steps',
          items: ['Basahi air', 'Pakai sabun', 'Bilas bersih', 'Keringkan'],
        },
      };
    }
    return {
      title: 'Hidup Sehat & Perawatan Tubuh',
      summary: 'Gizi seimbang, organ penting tubuh, P3K luka kecil, dan cek kedaluwarsa kemasan.',
      preview: {
        type: 'classify',
        symbolUrl: '/symbols/mulberry/kotak-p3k.svg',
        symbolAlt: 'Simbol kotak P3K',
        item: 'Luka gores',
        categories: ['Bilas air', 'Antiseptik', 'Plester'],
      },
    };
  }

  if (topic === 'alam') {
    if (level === 'dasar') {
      return {
        title: 'Alam Dekat: Siang-Malam, Hewan & Tumbuhan',
        summary: 'Kenali benda langit, bagian tumbuhan, dan cara merawat tanaman di sekitar kita.',
        preview: {
          type: 'classify',
          symbolUrl: '/symbols/mulberry/pohon.svg',
          symbolAlt: 'Simbol pohon',
          item: 'Tumbuhan',
          categories: ['Akar', 'Batang', 'Daun'],
        },
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'IPAS: Wujud Benda, Musim & Energi',
        summary: 'Kelompokkan benda padat-cair-gas, pahami perubahan wujud, musim, dan sumber energi.',
        preview: {
          type: 'classify',
          item: 'Air minum',
          categories: ['Padat', 'Cair', 'Gas'],
        },
      };
    }
    return {
      title: 'IPA Terapan: Perubahan Wujud, Energi & Ekosistem',
      summary: 'Penguapan-pengembunan, cara berkembang biak hewan, rantai makanan, dan siklus air.',
      preview: {
        type: 'steps',
        items: ['Menguap', 'Jadi awan', 'Turun hujan', 'Ke sungai'],
      },
    };
  }

  if (topic === 'sosial') {
    return {
      title: level === 'smplb' ? 'IPS Terapan: Lingkungan & Masyarakat' : 'Keluarga, Keragaman & Kerja Sama',
      summary:
        level === 'smplb'
          ? 'Bedakan kenampakan alam vs buatan, profesi masyarakat, dan solusi masalah lingkungan.'
          : 'Kenali peran keluarga, sopan santun, toleransi keragaman, dan gotong royong.',
      preview:
        level === 'smplb'
          ? {
              type: 'classify',
              item: 'Waduk / Gunung',
              categories: ['Kenampakan Alam', 'Kenampakan Buatan'],
            }
          : {
              type: 'classify',
              symbolUrl: '/symbols/mulberry/dokter.svg',
              symbolAlt: 'Simbol dokter',
              item: 'Peran Sosial',
              categories: ['Keluarga', 'Profesi', 'Gotong Royong'],
            },
    };
  }

  if (topic === 'keselamatan') {
    if (level === 'smplb') {
      return {
        title: 'Kemandirian, Keselamatan & Literasi Digital',
        summary: 'Belanja mandiri sesuai anggaran, rahasia PIN/OTP, bahan kimia, dan urutan prosedur aman.',
        preview: {
          type: 'steps',
          items: ['Catat daftar', 'Cek harga', 'Bayar kasir', 'Cek kembalian'],
        },
      };
    }
    return {
      title: 'Keselamatan Diri & Urutkan Langkah',
      summary: 'Alat pelindung diri, hewan jinak vs buas, bahaya listrik/api, dan langkah darurat.',
      preview: {
        type: 'classify',
        symbolUrl: '/symbols/mulberry/kucing.svg',
        symbolAlt: 'Simbol kucing',
        item: 'Kucing',
        categories: ['Hewan Jinak', 'Hewan Buas'],
      },
    };
  }

  return {
    title:
      level === 'dasar'
        ? 'Semua Topik - Level 1'
        : level === 'smplb'
          ? 'Semua Topik - Level 3'
          : 'Semua Topik - Level 2',
    summary:
      level === 'dasar'
        ? 'Campuran soal bergambar, klasifikasi hewan, dan urutan langkah perawatan diri.'
        : level === 'smplb'
          ? 'Campuran IPA/IPS terapan, klasifikasi alam/buatan, dan urutan kemandirian.'
          : 'Campuran IPAS harian, klasifikasi wujud benda & sampah, dan langkah aman darurat.',
    preview: {
      type: 'mix',
      chips: [
        { label: 'Pilihan Ganda', sample: 'Soal konkret 1-4' },
        { label: 'Klasifikasi', sample: 'Kelompokkan benda' },
        { label: 'Urutkan Langkah', sample: 'Langkah 1 -> 2 -> 3 -> 4' },
      ],
    },
  };
}
