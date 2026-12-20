import type { StudyBrief } from '../../components/belajar/ModuleEntryGate';
import type { LearningLevel } from '../../lib/belajar/levels';
import type { PengetahuanTopic } from '../../lib/pengetahuan/types';

export function getPengetahuanStudyBrief(level: LearningLevel, topic: PengetahuanTopic): StudyBrief {
  if (topic === 'tubuh') {
    if (level === 'dasar') {
      return {
        title: 'Tubuh, Pancaindra & Perawatan Diri',
        summary: 'Kenali 5 pancaindra beserta fungsinya dan kebiasaan merawat kebersihan tubuh sehari-hari.',
        examples: [
          { label: 'Pancaindra', visual: 'Mata, Telinga, Hidung, Lidah, Kulit', note: 'Masing-masing punya fungsi khusus' },
          { label: 'Cuci Tangan', visual: 'Air Mengalir + Sabun', note: 'Wajib sebelum makan dan sesudah bermain' },
          { label: 'Gosok Gigi', visual: '2 Kali Sehari', note: 'Sesudah sarapan & sebelum tidur malam' },
        ],
      };
    }
    return {
      title: 'Hidup Sehat & Perawatan Tubuh',
      summary: 'Pelajari gizi seimbang, organ penting tubuh, pertolongan pertama luka kecil, dan cara membaca label makanan.',
      examples: [
        { label: 'Gizi Seimbang', visual: 'Pokok + Lauk + Sayur + Buah', note: 'Ditambah minum air putih cukup' },
        { label: 'P3K Luka', visual: 'Bilas -> Antiseptik -> Plester', note: 'Cegah infeksi pada luka gores' },
        { label: 'Label Kemasan', visual: 'Cek Tanggal Kedaluwarsa', note: 'Pastikan aman sebelum dimakan' },
      ],
    };
  }

  if (topic === 'alam') {
    if (level === 'dasar') {
      return {
        title: 'Alam Dekat: Siang-Malam, Hewan & Tumbuhan',
        summary: 'Kenali pergantian siang dan malam, bagian tumbuhan, serta cara merawat tanaman di sekitar kita.',
        examples: [
          { label: 'Siang & Malam', visual: 'Matahari vs Bulan-Bintang', note: 'Siang terang, malam gelap' },
          { label: 'Tumbuhan', visual: 'Akar -> Batang -> Daun', note: 'Akar menyerap air dari tanah' },
          { label: 'Perawatan', visual: 'Air + Sinar Matahari', note: 'Kebutuhan utama tanaman agar subur' },
        ],
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'IPAS: Wujud Benda, Musim & Energi',
        summary: 'Pahami perbedaan benda padat, cair, gas beserta perubahannya (mencair/membeku), musim Indonesia, dan sumber energi.',
        examples: [
          { label: 'Mencair', visual: 'Padat -> Cair (Es -> Air)', note: 'Terjadi saat menerima panas' },
          { label: 'Membeku', visual: 'Cair -> Padat (Air -> Es)', note: 'Terjadi saat didinginkan' },
          { label: 'Musim RI', visual: 'Hujan & Kemarau', note: 'Indonesia beriklim tropis' },
        ],
      };
    }
    return {
      title: 'IPA Terapan: Perubahan Wujud, Energi & Ekosistem',
      summary: 'Pelajari penguapan/pengembunan, perkembangbiakan hewan, rantai makanan, siklus air, dan energi terbarukan.',
      examples: [
        { label: 'Menguap/Mengembun', visual: 'Cair <-> Gas', note: 'Menjemur baju = menguap; embun gelas = mengembun' },
        { label: 'Hewan', visual: 'Ovipar (Telur) vs Vivipar (Lahir)', note: 'Ayam bertelur; sapi & lumba-lumba melahirkan' },
        { label: 'Energi Bersih', visual: 'Matahari, Air, Angin', note: 'Terbarukan dan ramah lingkungan' },
      ],
    };
  }

  if (topic === 'sosial') {
    return {
      title: level === 'smplb' ? 'IPS Terapan: Lingkungan & Masyarakat' : 'Keluarga, Keragaman & Kerja Sama',
      summary:
        level === 'smplb'
          ? 'Kenali kenampakan alam vs buatan, pengaruh lingkungan terhadap pekerjaan, dan solusi masalah lingkungan sekitar.'
          : 'Pahami peran keluarga, sikap sopan santun, keragaman suku/budaya, dan gotong royong di lingkungan.',
      examples:
        level === 'smplb'
          ? [
              { label: 'Alam', visual: 'Gunung, Sungai, Pantai', note: 'Terbentuk secara alami' },
              { label: 'Buatan', visual: 'Waduk, Pelabuhan, Jalan Tol', note: 'Dibangun oleh manusia' },
              { label: 'Kerja Sama', visual: 'Rawat Saluran Air & SDA', note: 'Mencegah banjir dan kekeringan' },
            ]
          : [
              { label: 'Sopan Santun', visual: 'Senyum & Salam', note: 'Saat bertemu guru, keluarga, dan teman' },
              { label: 'Keragaman', visual: 'Saling Menghormati', note: 'Berbeda suku & agama tetap rukun' },
              { label: 'Gotong Royong', visual: 'Kerja Bakti Bersama', note: 'Pekerjaan berat menjadi ringan' },
            ],
    };
  }

  if (topic === 'keselamatan') {
    return {
      title: level === 'smplb' ? 'Kemandirian, Keselamatan & Literasi Digital' : 'Keselamatan Diri & Urutkan Langkah',
      summary:
        level === 'smplb'
          ? 'Latih kemandirian belanja, keamanan uang elektronik & kode OTP, penyimpanan bahan kimia, serta prosedur darurat.'
          : 'Kenali alat pelindung diri (helm, sabuk pengaman, payung), bahaya api/listrik, dan langkah aman saat darurat.',
      examples:
        level === 'smplb'
          ? [
              { label: 'Keamanan Digital', visual: 'Rahasiakan PIN & OTP', note: 'Jangan berikan kode rahasia ke siapa pun' },
              { label: 'Belanja Mandiri', visual: 'Cek Harga & Kedaluwarsa', note: 'Sesuaikan dengan anggaran belanja' },
              { label: 'Urutkan Langkah', visual: 'Langkah 1 -> 2 -> 3 -> 4', note: 'Susun urutan tindakan yang aman' },
            ]
          : [
              { label: 'APD Dasar', visual: 'Helm & Sabuk Pengaman', note: 'Wajib dipakai saat berkendara' },
              { label: 'Bahaya Rumah', visual: 'Api & Listrik + Air', note: 'Keringkan tangan sebelum sentuh sakelar' },
              { label: 'Saat Gempa', visual: 'Tenang -> Bawah Meja -> Lapangan', note: 'Lindungi kepala terlebih dahulu' },
            ],
    };
  }

  return {
    title:
      level === 'dasar'
        ? 'Pengetahuan Umum - Dasar (Matrikulasi)'
        : level === 'smplb'
          ? 'Pengetahuan Umum - SMPLB / SMALB'
          : 'Pengetahuan Umum - SDLB',
    summary:
      level === 'dasar'
        ? 'Campuran soal bergambar dan urutan langkah tentang pancaindra, alam dekat, keluarga, dan keselamatan dasar.'
        : level === 'smplb'
          ? 'Campuran IPA/IPS terapan, klasifikasi, dan urutan langkah kemandirian (belanja, keamanan digital, siklus air).'
          : 'Campuran IPAS sehari-hari (wujud benda, musim, keragaman), klasifikasi sampah, dan langkah aman saat bencana.',
    examples: [
      { label: 'Pilihan Ganda', visual: 'Baca Singkat -> Pilih 1-4', note: 'Kalimat ringkas dan jelas' },
      { label: 'Klasifikasi', visual: 'Kelompokkan Benda/Hewan', note: 'Padat/cair/gas, jinak/buas, alam/buatan' },
      { label: 'Urutkan Langkah', visual: 'Task Analysis 1-4', note: 'Susun urutan kegiatan sehari-hari' },
    ],
  };
}
