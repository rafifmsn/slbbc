import type { StudyBrief } from '../../components/belajar/ModuleEntryGate';
import type { LearningLevel } from '../../lib/belajar/levels';
import type { NumerasiTopic } from '../../lib/numerasi/types';

export function getNumerasiStudyBrief(level: LearningLevel, topic: NumerasiTopic): StudyBrief {
  if (topic === 'bilangan') {
    if (level === 'dasar') {
      return {
        title: 'Bilangan & Hitung Dasar',
        summary: 'Hitung jumlah titik konkret, penjumlahan ringan sampai 10, dan urutan angka.',
        preview: { type: 'counters', a: 3, b: 2, result: '5' },
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'Nilai Tempat & Operasi sampai 50',
        summary: 'Tentukan puluhan-satuan serta hitung penjumlahan dan pengurangan sampai 50.',
        preview: {
          type: 'mix',
          chips: [
            { label: 'Nilai Tempat', sample: '47 = 4 puluhan + 7' },
            { label: 'Tambah', sample: '24 + 13 = 37' },
            { label: 'Kurang', sample: '42 - 15 = 27' },
          ],
        },
      };
    }
    return {
      title: 'Perkalian, Pembagian & Pecahan',
      summary: 'Latihan kali-bagi (2-12), penjumlahan pecahan berpenyebut sama, dan hitung cepat.',
      preview: { type: 'fraction', n1: 2, n2: 3, den: 6 },
    };
  }

  if (topic === 'uang') {
    if (level === 'dasar') {
      return {
        title: 'Mengenal Uang Rupiah',
        summary: 'Kenali nilai uang logam dan kertas Rupiah dari angka nominalnya.',
        preview: { type: 'rupiah', bills: ['Rp1.000', 'Rp5.000'], result: 'Baca nominalnya' },
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'Menjumlahkan Uang Rupiah',
        summary: 'Hitung total beberapa pecahan uang Rupiah dari nominal terbesar ke terkecil.',
        preview: { type: 'rupiah', bills: ['Rp10.000', 'Rp5.000'], result: 'Rp15.000' },
      };
    }
    return {
      title: 'Belanja, Kembalian, Diskon & Untung-Rugi',
      summary: 'Hitung uang kembalian belanja, potongan diskon, dan selisih untung atau rugi.',
      preview: { type: 'rupiah', bills: ['Rp20.000 - Rp13.000'], result: 'Kembali Rp7.000' },
    };
  }

  if (topic === 'ukur') {
    if (level === 'dasar') {
      return {
        title: 'Membandingkan Ukuran',
        summary: 'Bandingkan dua benda secara visual: panjang-pendek, tinggi-rendah, besar-kecil.',
        preview: {
          type: 'shapes',
          labels: ['Panjang vs Pendek', 'Tinggi vs Rendah', 'Besar vs Kecil'],
        },
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'Jam Analog, Hari & Bulan',
        summary: 'Baca posisi jarum jam pendek dan panjang serta urutan hari dan bulan.',
        preview: { type: 'clock', hours: 7, minutes: 30, caption: 'Pukul 07.30 (jarum panjang di angka 6)' },
      };
    }
    return {
      title: 'Satuan Berat, Volume & Lama Waktu',
      summary: 'Konversi kg-gram dan liter-ml serta menghitung jam selesai kegiatan.',
      preview: {
        type: 'clock',
        hours: 9,
        minutes: 0,
        caption: '09.00 + 2 jam = 11.00 · 1 kg = 1.000 gram',
      },
    };
  }

  if (topic === 'bentuk') {
    if (level === 'dasar') {
      return {
        title: 'Mengenal Bangun Ruang Dasar',
        summary: 'Kenali bentuk kubus, balok, dan bola dari gambar 3D.',
        preview: { type: 'shapes', labels: ['Kubus', 'Balok', 'Bola'] },
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'Bangun Datar, Ruang & Tabel Data',
        summary: 'Kenali nama bangun datar/ruang dan bandingkan angka pada tabel buah.',
        preview: {
          type: 'shapes',
          labels: ['Persegi', 'Segitiga', 'Lingkaran', 'Tabung', 'Tabel Data'],
        },
      };
    }
    return {
      title: 'Keliling, Luas & Daftar Harga',
      summary: 'Hitung keliling/luas persegi & persegi panjang serta bandingkan daftar harga.',
      preview: {
        type: 'shapes',
        labels: ['Persegi', 'Persegi Panjang', 'Daftar Harga'],
        formula: 'Luas = p x l · Keliling = 2 x (p + l)',
      },
    };
  }

  if (level === 'dasar') {
    return {
      title: 'Semua Topik - Level 1',
      summary: 'Campuran hitung lingkaran 1-18, uang Rupiah dasar, perbandingan ukuran, dan bangun ruang.',
      preview: {
        type: 'mix',
        chips: [
          { label: 'Bilangan', sample: '3 + 4 = 7' },
          { label: 'Uang', sample: 'Rp500 - Rp10.000' },
          { label: 'Bentuk', sample: 'Kubus, Balok, Bola' },
        ],
      },
    };
  }

  if (level === 'smplb') {
    return {
      title: 'Semua Topik - Level 3',
      summary: 'Campuran kali-bagi, pecahan, kembalian & diskon, konversi satuan, dan keliling/luas.',
      preview: {
        type: 'mix',
        chips: [
          { label: 'Pecahan', sample: '2/6 + 3/6 = 5/6' },
          { label: 'Diskon', sample: 'Rp40.000 - 25%' },
          { label: 'Luas', sample: '6 cm x 4 cm = 24 cm²' },
        ],
      },
    };
  }

  return {
    title: 'Semua Topik - Level 2',
    summary: 'Campuran nilai tempat, hitung sampai 50, total Rupiah, jam analog, bangun, dan tabel.',
    preview: {
      type: 'mix',
      chips: [
        { label: 'Nilai Tempat', sample: '47 = 40 + 7' },
        { label: 'Uang', sample: 'Rp10.000 + Rp5.000' },
        { label: 'Jam', sample: 'Pukul 07.30' },
      ],
    },
  };
}
