import type { SpokTemplate } from '../../lib/literacy/types';

export interface SpokVerbPair {
  active: string;
  passive: string;
}

export interface SemanticSpokGraph {
  id: string;
  domain: string;
  photoUrl: string;
  sceneLabel: string;
  subjects: string[];
  verbs: SpokVerbPair[];
  objects: string[];
  complements: string[];
}

export const SPOK_GRAPHS: SemanticSpokGraph[] = [
  {
    id: 'domain-sekolah',
    domain: 'Sekolah',
    photoUrl: '/symbols/mulberry/sekolah.svg',
    sceneLabel: 'Kegiatan belajar di ruang kelas',
    subjects: ['Ibu Guru', 'Budi', 'Siti', 'Rina'],
    verbs: [
      { active: 'menulis', passive: 'ditulis' },
      { active: 'membaca', passive: 'dibaca' },
      { active: 'merapikan', passive: 'dirapikan' },
    ],
    objects: ['catatan pelajaran', 'buku cerita', 'tugas kelas', 'daftar hadir'],
    complements: ['di ruang kelas', 'pada pagi hari', 'dengan rapi'],
  },
  {
    id: 'domain-dapur',
    domain: 'Dapur',
    photoUrl: '/symbols/mulberry/memasak.svg',
    sceneLabel: 'Memasak dan menyiapkan hidangan di dapur',
    subjects: ['Ibu', 'Kakak', 'Ayah', 'Koki'],
    verbs: [
      { active: 'memasak', passive: 'dimasak' },
      { active: 'memotong', passive: 'dipotong' },
      { active: 'mencuci', passive: 'dicuci' },
    ],
    objects: ['sayur bayam', 'buah wortel', 'buah tomat', 'nasi hangat'],
    complements: ['di dapur bersih', 'sebelum sarapan', 'dengan hati-hati'],
  },
  {
    id: 'domain-kebun',
    domain: 'Kebun',
    photoUrl: '/symbols/mulberry/menyiram.svg',
    sceneLabel: 'Merawat tanaman dan bunga di kebun',
    subjects: ['Kakek', 'Paman', 'Ayah', 'Tukang kebun'],
    verbs: [
      { active: 'menyiram', passive: 'disiram' },
      { active: 'menanam', passive: 'ditanam' },
      { active: 'merawat', passive: 'dirawat' },
    ],
    objects: ['bunga mawar', 'bibit tomat', 'tanaman hijau', 'pohon mangga'],
    complements: ['di halaman rumah', 'pada sore hari', 'setiap pagi'],
  },
  {
    id: 'domain-klinik',
    domain: 'Klinik',
    photoUrl: '/symbols/mulberry/dokter.svg',
    sceneLabel: 'Pemeriksaan kesehatan di klinik',
    subjects: ['Dokter', 'Perawat', 'Petugas medis', 'Dokter gigi'],
    verbs: [
      { active: 'memeriksa', passive: 'diperiksa' },
      { active: 'mengukur', passive: 'diukur' },
      { active: 'mencatat', passive: 'dicatat' },
    ],
    objects: ['suhu tubuh', 'kesehatan gigi', 'tekanan darah', 'kartu pasien'],
    complements: ['di ruang klinik', 'dengan teliti', 'pada siang hari'],
  },
  {
    id: 'domain-pasar',
    domain: 'Pasar',
    photoUrl: '/symbols/mulberry/toko.svg',
    sceneLabel: 'Membeli bahan makanan segar di pasar',
    subjects: ['Ibu', 'Nenek', 'Bibi', 'Pembeli'],
    verbs: [
      { active: 'membeli', passive: 'dibeli' },
      { active: 'memilih', passive: 'dipilih' },
      { active: 'membawa', passive: 'dibawa' },
    ],
    objects: ['buah pisang', 'ikan segar', 'buah jeruk', 'sayur kubis'],
    complements: ['di toko buah', 'dengan keranjang', 'pada pagi hari'],
  },
  {
    id: 'domain-perpustakaan',
    domain: 'Perpustakaan',
    photoUrl: '/symbols/mulberry/rak-buku.svg',
    sceneLabel: 'Membaca dan meminjam buku di perpustakaan',
    subjects: ['Siswa', 'Ani', 'Dodi', 'Pustakawan'],
    verbs: [
      { active: 'meminjam', passive: 'dipinjam' },
      { active: 'menyusun', passive: 'disusun' },
      { active: 'membuka', passive: 'dibuka' },
    ],
    objects: ['kamus bahasa', 'buku gambar', 'ensiklopedia anak', 'buku catatan'],
    complements: ['di perpustakaan', 'dengan tenang', 'saat jam istirahat'],
  },
  {
    id: 'domain-transportasi',
    domain: 'Transportasi',
    photoUrl: '/symbols/mulberry/bus.svg',
    sceneLabel: 'Perjalanan aman menggunakan kendaraan',
    subjects: ['Ayah', 'Pengemudi', 'Kakak', 'Petugas'],
    verbs: [
      { active: 'menyetir', passive: 'disetir' },
      { active: 'memeriksa', passive: 'diperiksa' },
      { active: 'mengendarai', passive: 'dikendarai' },
    ],
    objects: ['mobil keluarga', 'sepeda biru', 'bus sekolah', 'sepeda motor'],
    complements: ['di jalan raya', 'dengan tertib', 'menuju sekolah'],
  },
  {
    id: 'domain-taman',
    domain: 'Taman',
    photoUrl: '/symbols/mulberry/taman-bermain.svg',
    sceneLabel: 'Bermain dan berolahraga bersama di taman',
    subjects: ['Budi', 'Siti', 'Adi', 'Rudi'],
    verbs: [
      { active: 'menendang', passive: 'ditendang' },
      { active: 'menangkap', passive: 'ditangkap' },
      { active: 'melempar', passive: 'dilempar' },
    ],
    objects: ['bola sepak', 'bola basket', 'balon warna', 'bola kecil'],
    complements: ['di taman bermain', 'bersama teman', 'pada sore hari'],
  },
];

// Backward-compatible export for any legacy consumers/tests
export const SPOK_TEMPLATES: SpokTemplate[] = SPOK_GRAPHS.map((g, idx) => ({
  id: g.id,
  gradeLevel: idx % 2 === 0 ? '3' : '5',
  photoUrl: g.photoUrl,
  sceneLabel: g.sceneLabel,
  subjects: g.subjects,
  predicates: g.verbs.map((v) => v.active),
  objects: g.objects,
  complements: g.complements,
}));
