import type { StudyBrief } from '../../components/belajar/ModuleEntryGate';
import type { LearningLevel } from '../../lib/belajar/levels';
import type { ExerciseKind } from '../../lib/literacy/types';

type BahasaTopic = ExerciseKind | 'mixed';

export function getBahasaStudyBrief(level: LearningLevel, topic: BahasaTopic): StudyBrief {
  if (topic === 'masked_spelling') {
    if (level === 'dasar') {
      return {
        title: 'Ejaan Kata Dasar',
        summary: 'Lihat simbol gambar, baca huruf petunjuknya, lalu ketik kata lengkapnya.',
        examples: [
          { label: 'Contoh 1', visual: 'A P _ L  ->  apel', note: 'Nama buah berwarna merah/hijau' },
          { label: 'Contoh 2', visual: 'B _ K U  ->  buku', note: 'Benda untuk membaca di kelas' },
          { label: 'Tips', visual: 'Suku Kata', note: 'Eja pelan per suku kata: a-pel, bu-ku' },
        ],
      };
    }
    return {
      title: 'Ejaan Kata & Kalimat Rumpang',
      summary: 'Lengkapi kata yang hurufnya tersembunyi berdasarkan simbol gambar dan konteks kalimat.',
      examples: [
        { label: 'Ejaan', visual: 'P _ R _ H U  ->  perahu', note: 'Isi semua huruf tanpa tanda garis bawah' },
        { label: 'Kalimat Rumpang', visual: 'Ibu menyiapkan ___ di meja.', note: 'Cocokkan gambar dengan kalimat' },
        { label: 'Isyarat SIBI', visual: 'Kamera Opsional', note: 'Bisa mengetik langsung atau pakai kamera SIBI' },
      ],
    };
  }

  if (topic === 'rakit_imbuhan') {
    return {
      title: 'Rakit Imbuhan (meN-, ber-, di-, peN-)',
      summary: 'Gabungkan awalan dengan kata dasar. Ingat aturan huruf K, P, T, S yang luluh saat bertemu meN-/peN-.',
      examples: [
        { label: 'Huruf S Luluh', visual: 'meN- + sapu = menyapu', note: 'Huruf s berubah menjadi ny' },
        { label: 'Huruf T Luluh', visual: 'meN- + tulis = menulis', note: 'Huruf t luluh menjadi n' },
        { label: 'Awalan di-', visual: 'di- + baca = dibaca', note: 'Menjadi kata kerja pasif' },
      ],
    };
  }

  if (topic === 'spok_order') {
    if (level === 'smplb') {
      return {
        title: 'Susun SPOK Aktif & Pasif',
        summary: 'Urutkan potongan kata sesuai warna: Subjek (Biru), Predikat (Ungu), Objek (Oranye), Keterangan (Hijau).',
        examples: [
          { label: 'Aktif (meN-)', visual: 'Budi | membaca | buku | di kelas', note: 'Subjek melakukan pekerjaan' },
          { label: 'Pasif (di-)', visual: 'Buku | dibaca | Budi | di kelas', note: 'Objek berpindah ke posisi Subjek' },
          { label: 'Urutan', visual: 'S -> P -> O -> K', note: 'Klik kotak terisi jika ingin melepas kata' },
        ],
      };
    }
    return {
      title: 'Susun Kalimat SPOK',
      summary: 'Susun potongan kata menjadi kalimat yang benar sesuai 4 kotak warna S - P - O - K.',
      examples: [
        { label: 'Subjek (Siapa)', visual: 'Ibu / Budi / Siswa', note: 'Pelaku kegiatan di awal kalimat' },
        { label: 'Predikat (Apa)', visual: 'menyapu / membaca', note: 'Kata kerja atau kegiatan' },
        { label: 'Objek + Ket.', visual: 'halaman | di pagi hari', note: 'Sasaran + tempat atau waktu' },
      ],
    };
  }

  if (topic === 'eyd_baku') {
    return {
      title: 'Detektif Kalimat (EYD & Kata Baku)',
      summary: 'Langkah 1: klik kata yang tidak baku di kalimat. Langkah 2: pilih kata baku KBBI yang benar.',
      examples: [
        { label: 'Tidak Baku -> Baku', visual: 'apotik  ->  apotek', note: 'Gunakan huruf e, bukan i' },
        { label: 'Imbuhan Baku', visual: 'mensapu  ->  menyapu', note: 'Huruf s luluh setelah meN-' },
        { label: 'Kata Serapan', visual: 'aktifitas  ->  aktivitas', note: 'Baku menggunakan huruf v' },
      ],
    };
  }

  if (topic === 'vocab_synonym') {
    return {
      title: 'Kosakata & Lawan Kata',
      summary: 'Cocokkan simbol gambar dengan kata, arti, atau lawan kata (antonim) yang paling tepat.',
      examples: [
        { label: 'Arti Kata', visual: 'Payung -> pelindung hujan', note: 'Perhatikan simbol dan kegunaannya' },
        { label: 'Lawan Kata', visual: 'Besar  x  Kecil', note: 'Antonim adalah kata berlawanan arti' },
        { label: 'Lawan Kata', visual: 'Terbuka  x  Tertutup', note: 'Baca kata kunci dengan teliti' },
      ],
    };
  }

  if (topic === 'reading_functional') {
    return {
      title: 'Bacaan Fungsional',
      summary: 'Baca teks singkat (pengumuman, petunjuk, iklan, atau laporan), lalu temukan informasi penting atau ide pokoknya.',
      examples: [
        { label: 'Siapa / Kapan', visual: 'Cari nama, hari, jam', note: 'Biasanya tertulis jelas di teks' },
        { label: 'Petunjuk', visual: 'Perhatikan urutan nomor', note: 'Langkah 1, 2, 3 saling berurutan' },
        { label: 'Ide Pokok', visual: 'Lihat judul & kalimat awal', note: 'Merangkum inti seluruh bacaan' },
      ],
    };
  }

  if (level === 'dasar') {
    return {
      title: 'Semua Mode - Dasar (Matrikulasi)',
      summary: 'Campuran latihan ringan: ejaan kata pendek, mengenal kosakata bergambar, dan menyusun kalimat aktif sederhana.',
      examples: [
        { label: 'Ejaan', visual: 'B _ K U  ->  buku', note: 'Kata konkret sehari-hari' },
        { label: 'Kosakata', visual: 'Gambar -> Pilih Kata', note: 'Mencocokkan gambar dengan kata' },
        { label: 'SPOK Dasar', visual: 'S - P - O - K Aktif', note: 'Menyusun 4 potongan kata' },
      ],
    };
  }

  if (level === 'smplb') {
    return {
      title: 'Semua Mode - SMPLB / SMALB',
      summary: 'Latihan lengkap tingkat lanjut: ejaan, ketik imbuhan, SPOK aktif-pasif, detektif EYD, kosakata, dan bacaan fungsional.',
      examples: [
        { label: 'SPOK Pasif', visual: 'Buku dibaca Budi di kelas', note: 'Mengubah kalimat aktif ke pasif' },
        { label: 'Imbuhan', visual: 'meN- + potong = memotong', note: 'Ketik kata berimbuhan baku' },
        { label: 'Bacaan', visual: 'Pengumuman & Petunjuk', note: 'Menemukan ide pokok & info kunci' },
      ],
    };
  }

  return {
    title: 'Semua Mode - SDLB',
    summary: 'Campuran 5 mode bahasa Indonesia: ejaan kata, rakit imbuhan, susun SPOK, detektif kalimat, dan kosakata.',
    examples: [
      { label: 'Imbuhan', visual: 'meN- + sapu = menyapu', note: 'Aturan peluluhan K-P-T-S' },
      { label: 'SPOK', visual: 'Subjek - Predikat - Objek - Ket.', note: 'Urutan kalimat baku' },
      { label: 'Detektif', visual: 'Cari kata salah -> Perbaiki', note: 'Ejaan dan kata baku KBBI' },
    ],
  };
}
