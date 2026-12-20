export interface LearningModule {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  href: string;
  svgUrl: string;
  badge: string;
  status: 'active' | 'coming_soon';
  accentClass: string;
  features: string[];
}

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'bahasa',
    title: 'Bahasa Indonesia & Literasi',
    subtitle: '3 Level · 6 Mode + Isyarat SIBI',
    description:
      'Latihan ejaan kata konkret, rakit imbuhan, susun kalimat SPOK aktif-pasif, detektif kalimat EYD, kosakata, dan bacaan fungsional dengan 580+ simbol Mulberry.',
    href: '/belajar/bahasa',
    svgUrl: '/svg/module-bahasa.svg',
    badge: 'Aktif · 3 Level',
    status: 'active',
    accentClass: 'border-brand-purple/25 bg-brand-purple/5',
    features: [
      'Ejaan Kata, Imbuhan & Kosakata',
      'Susun SPOK & Aktif-Pasif',
      'Detektif Kalimat EYD',
      'Bacaan Fungsional (SMPLB/SMALB)',
    ],
  },
  {
    id: 'numerasi',
    title: 'Numerasi Dasar',
    subtitle: '3 Level · Berhitung Visual & Transaksi',
    description:
      'Latihan bilangan konkret, operasi hitung, kesetaraan uang Rupiah, belanja & diskon, membaca jam, bentuk bangun, dan tabel data dengan visual interaktif.',
    href: '/belajar/numerasi',
    svgUrl: '/svg/module-numerasi.svg',
    badge: 'Aktif · 3 Level',
    status: 'active',
    accentClass: 'border-brand-blue/25 bg-brand-blue/5',
    features: [
      'Bilangan, Nilai Tempat & Operasi Hitung',
      'Uang Rupiah, Kembalian & Diskon',
      'Jam Analog, Satuan Berat & Volume',
      'Bangun Datar, Ruang & Tabel Harga',
    ],
  },
  {
    id: 'pengetahuan-umum',
    title: 'Pengetahuan Umum',
    subtitle: '3 Level · IPAS, IPA/IPS Terapan & Progsus',
    description:
      'Mengenal tubuh, makhluk hidup, sains sehari-hari, lingkungan sosial, keselamatan diri, dan urutan langkah kemandirian (Task Analysis).',
    href: '/belajar/pengetahuan',
    svgUrl: '/svg/module-pengetahuan.svg',
    badge: 'Aktif · 3 Level',
    status: 'active',
    accentClass: 'border-brand-orange/25 bg-brand-orange/5',
    features: [
      'Tubuh, Pancaindra & Hidup Sehat',
      'Alam, Wujud Benda & Energi Terapan',
      'Lingkungan Sosial & Keragaman',
      'Keselamatan & Urutkan Langkah',
    ],
  },
];
