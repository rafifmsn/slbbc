import type { StudyBrief } from '../../components/belajar/ModuleEntryGate';
import type { LearningLevel } from '../../lib/belajar/levels';
import type { NumerasiTopic } from '../../lib/numerasi/types';

export function getNumerasiStudyBrief(level: LearningLevel, topic: NumerasiTopic): StudyBrief {
  if (topic === 'uang') {
    if (level === 'dasar') {
      return {
        title: 'Mengenal Uang Rupiah',
        summary: 'Kenali pecahan koin dan uang kertas Rupiah dengan membaca angka nominalnya.',
        examples: [
          { label: 'Koin', visual: 'Rp500 & Rp1.000', note: 'Uang logam untuk belanja kecil' },
          { label: 'Kertas Kecil', visual: 'Rp2.000 & Rp5.000', note: 'Perhatikan jumlah angka nol (3 nol = ribu)' },
          { label: 'Kertas Sedang', visual: 'Rp10.000', note: 'Sepuluh ribu rupiah' },
        ],
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'Menjumlahkan Uang Rupiah',
        summary: 'Jumlahkan beberapa lembar uang Rupiah dari nominal terbesar ke terkecil.',
        examples: [
          { label: 'Contoh 1', visual: 'Rp5.000 + Rp5.000 = Rp10.000', note: 'Dua lembar 5 ribu = 10 ribu' },
          { label: 'Contoh 2', visual: 'Rp10.000 + Rp2.000 = Rp12.000', note: 'Gabungkan ribuan dengan ribuan' },
          { label: 'Contoh 3', visual: 'Rp20.000 + Rp10.000 = Rp30.000', note: 'Cek ulang jumlah angka nol' },
        ],
      };
    }
    return {
      title: 'Belanja, Kembalian, Diskon & Untung-Rugi',
      summary: 'Terapkan hitung uang dalam jual beli sehari-hari: kembalian, potongan harga, dan laba/rugi.',
      examples: [
        { label: 'Kembalian', visual: 'Bayar - Total Belanja', note: 'Rp20.000 - Rp13.000 = Rp7.000' },
        { label: 'Diskon 50%', visual: 'Setengah Harga', note: 'Diskon 50% dari Rp40.000 = Rp20.000' },
        { label: 'Untung / Rugi', visual: 'Jual > Beli = Untung', note: 'Jika harga jual lebih rendah = Rugi' },
      ],
    };
  }

  if (topic === 'ukur') {
    if (level === 'dasar') {
      return {
        title: 'Membandingkan Ukuran',
        summary: 'Amati dua gambar benda dan bandingkan mana yang lebih panjang, tinggi, atau besar.',
        examples: [
          { label: 'Panjang', visual: 'Panjang vs Pendek', note: 'Lihat ujung garis yang lebih jauh' },
          { label: 'Tinggi', visual: 'Tinggi vs Rendah', note: 'Lihat puncak menara yang lebih atas' },
          { label: 'Ukuran', visual: 'Besar vs Kecil', note: 'Bandingkan luas lingkaran benda' },
        ],
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'Jam Analog, Hari & Bulan',
        summary: 'Baca jam analog (jarum pendek = jam, jarum panjang = menit) serta urutan hari dan bulan.',
        examples: [
          { label: 'Tepat (.00)', visual: 'Jarum panjang di 12', note: 'Contoh: pukul 08.00' },
          { label: 'Setengah (.30)', visual: 'Jarum panjang di 6', note: '30 menit setelah jam dimulai' },
          { label: 'Urutan Hari', visual: 'Senin -> Selasa -> Rabu', note: '7 hari dalam 1 minggu' },
        ],
      };
    }
    return {
      title: 'Satuan Berat, Volume & Lama Waktu',
      summary: 'Konversi satuan baku (kg ke gram, liter ke ml) serta menghitung waktu selesai kegiatan.',
      examples: [
        { label: 'Berat', visual: '1 kg = 1.000 gram', note: '2 kg 500 g = 2.500 gram' },
        { label: 'Volume', visual: '1 liter = 1.000 ml', note: '3 liter = 3.000 ml' },
        { label: 'Lama Waktu', visual: '08.00 + 2 jam = 10.00', note: 'Tambahkan jam dan menitnya' },
      ],
    };
  }

  if (topic === 'bentuk') {
    if (level === 'dasar') {
      return {
        title: 'Mengenal Bangun Ruang Dasar',
        summary: 'Kenali tiga bangun ruang yang sering ditemui sehari-hari: kubus, balok, dan bola.',
        examples: [
          { label: 'Kubus', visual: 'Kotak sama sisi', note: 'Seperti dadu atau rubik' },
          { label: 'Balok', visual: 'Kotak memanjang', note: 'Seperti kotak sepatu atau buku tebal' },
          { label: 'Bola', visual: 'Bulat penuh', note: 'Seperti bola basket atau kelereng' },
        ],
      };
    }
    if (level === 'sdlb') {
      return {
        title: 'Bangun Datar, Ruang & Tabel Data',
        summary: 'Kenali persegi, segitiga, lingkaran, tabung, kerucut, serta cara membaca tabel sederhana.',
        examples: [
          { label: 'Segitiga', visual: '3 sisi & 3 sudut', note: 'Bentuk seperti atap rumah' },
          { label: 'Tabung', visual: 'Alas & tutup bulat', note: 'Seperti kaleng minuman' },
          { label: 'Tabel', visual: 'Bandingkan angka kolom', note: 'Cari angka paling besar/kecil' },
        ],
      };
    }
    return {
      title: 'Keliling, Luas & Daftar Harga',
      summary: 'Hitung keliling dan luas persegi/persegi panjang, serta bandingkan harga pada tabel belanja.',
      examples: [
        { label: 'Keliling', visual: '2 x (panjang + lebar)', note: 'Jumlah seluruh sisi luar (cm)' },
        { label: 'Luas', visual: 'panjang x lebar', note: 'Isi bagian dalam bangun (cm²)' },
        { label: 'Tabel Harga', visual: 'Murah vs Mahal', note: 'Bandingkan nominal Rupiah per barang' },
      ],
    };
  }

  if (level === 'dasar') {
    return {
      title: 'Numerasi Dasar (Matrikulasi)',
      summary: 'Berhitung benda konkret 1-20, penjumlahan sampai 10, mengenal uang Rupiah, perbandingan ukuran, dan bangun ruang.',
      examples: [
        { label: 'Hitung', visual: '3 + 4 = 7', note: 'Hitung lingkaran secara visual' },
        { label: 'Uang', visual: 'Rp1.000 - Rp10.000', note: 'Kenali angka nominalnya' },
        { label: 'Bentuk', visual: 'Kubus, Balok, Bola', note: 'Bangun ruang di sekitar kita' },
      ],
    };
  }

  if (level === 'smplb') {
    return {
      title: 'Numerasi SMPLB / SMALB',
      summary: 'Operasi hitung lanjut, perkalian/pembagian, pecahan, transaksi kembalian & diskon, keliling/luas, dan satuan berat/volume.',
      examples: [
        { label: 'Pecahan', visual: '2/6 + 3/6 = 5/6', note: 'Jumlahkan pembilang saat penyebut sama' },
        { label: 'Diskon', visual: 'Rp40.000 - 25% = Rp30.000', note: 'Potongan 25% adalah seperempat harga' },
        { label: 'Luas', visual: '6 cm x 4 cm = 24 cm²', note: 'Panjang dikali lebar' },
      ],
    };
  }

  return {
    title: 'Numerasi SDLB',
    summary: 'Nilai tempat puluhan-satuan, penjumlahan & pengurangan sampai 50, total uang Rupiah, jam analog, bangun datar, dan tabel.',
    examples: [
      { label: 'Nilai Tempat', visual: '47 = 4 puluhan + 7 satuan', note: 'Kiri puluhan, kanan satuan' },
      { label: 'Uang', visual: 'Rp10.000 + Rp5.000 = Rp15.000', note: 'Jumlahkan pecahan uang' },
      { label: 'Jam', visual: 'Jarum pendek = Jam', note: 'Jarum panjang di 6 = 30 menit' },
    ],
  };
}
