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
    subtitle: '5 Mode Interaktif + Isyarat SIBI',
    description:
      'Latihan ejaan kata konkret, rakit imbuhan, susun kalimat SPOK aktif-pasif, detektif kalimat EYD, dan kosakata lawan kata dengan 580+ simbol Mulberry.',
    href: '/belajar/bahasa',
    svgUrl: '/svg/module-bahasa.svg',
    badge: 'Aktif · 5 Mode',
    status: 'active',
    accentClass: 'border-brand-purple/25 bg-brand-purple/5',
    features: [
      'Ejaan Kata & Kalimat Rumpang',
      'Rakit Imbuhan (meN-, ber-, di-, peN-)',
      'Susun SPOK & Aktif-Pasif',
      'Detektif Kalimat & Kosakata',
    ],
  },
  {
    id: 'numerasi',
    title: 'Numerasi Dasar',
    subtitle: 'Berhitung Visual & Soal Cerita',
    description:
      'Mengenal angka, penjumlahan, pengurangan, serta soal cerita sehari-hari dengan alat bantu visual konkret.',
    href: '#numerasi',
    svgUrl: '/svg/module-numerasi.svg',
    badge: 'Segera Hadir',
    status: 'coming_soon',
    accentClass: 'border-brand-blue/20 bg-brand-blue/5',
    features: [
      'Mengenal Bilangan 1-100',
      'Operasi Hitung Visual',
      'Belanja & Nilai Uang Rupiah',
    ],
  },
  {
    id: 'sibi-dasar',
    title: 'SIBI Dasar',
    subtitle: 'Abjad Jari & Kosakata Isyarat',
    description:
      'Belajar abjad jari SIBI A-Z dan kosakata isyarat dasar dengan panduan kamera interaktif di layar.',
    href: '#sibi-dasar',
    svgUrl: '/svg/module-sibi.svg',
    badge: 'Segera Hadir',
    status: 'coming_soon',
    accentClass: 'border-brand-green/20 bg-brand-green/5',
    features: [
      'Latihan Abjad Jari A-Z',
      'Deteksi Tangan Real-Time',
      'Kosakata Sehari-hari',
    ],
  },
  {
    id: 'pengetahuan-umum',
    title: 'Pengetahuan Umum',
    subtitle: 'Alam, Lingkungan & Kemandirian',
    description:
      'Mengenal hewan, tumbuhan, cuaca, rambu lalu lintas, dan keterampilan hidup sehari-hari.',
    href: '#pengetahuan-umum',
    svgUrl: '/svg/module-pengetahuan.svg',
    badge: 'Segera Hadir',
    status: 'coming_soon',
    accentClass: 'border-brand-orange/20 bg-brand-orange/5',
    features: [
      'Flora, Fauna & Cuaca',
      'Rambu & Keselamatan Jalan',
      'Kebiasaan Hidup Sehat',
    ],
  },
];
