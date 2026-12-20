import type { ReadingPassage } from '../../lib/literacy/types';

export interface FunctionalTextItem {
  id: string;
  passage: ReadingPassage;
  question: string;
  answer: string;
  distractors: [string, string, string];
  hints: [string, string];
  explanation: string;
}

export const FUNCTIONAL_TEXTS: readonly FunctionalTextItem[] = [
  {
    id: 'ft-pengumuman-kerja-bakti',
    passage: {
      typeLabel: 'Pengumuman Sekolah',
      title: 'Kerja Bakti Jumat Bersih',
      body: 'Diberitahukan kepada seluruh siswa SLB Sumber Budi. Hari Jumat, 14 Maret, pukul 07.30 WIB diadakan kerja bakti membersihkan taman kelas. Harap membawa sapu lidi atau lap kain.',
    },
    question: 'Kapan kegiatan kerja bakti dilaksanakan?',
    answer: 'Hari Jumat, 14 Maret, pukul 07.30 WIB',
    distractors: [
      'Hari Senin, 14 Maret, pukul 07.30 WIB',
      'Hari Jumat, 14 Maret, pukul 10.00 WIB',
      'Hari Sabtu, 15 Maret, pukul 08.00 WIB',
    ],
    hints: [
      'Petunjuk 1: Cari nama hari, tanggal, dan jam pada kalimat kedua.',
      'Petunjuk 2: Kegiatan dimulai pada pagi hari di hari Jumat.',
    ],
    explanation: 'Pengumuman menyebutkan kerja bakti diadakan hari Jumat, 14 Maret, pukul 07.30 WIB.',
  },
  {
    id: 'ft-petunjuk-cuci-tangan',
    passage: {
      typeLabel: 'Teks Petunjuk',
      title: 'Cara Mencuci Tangan yang Benar',
      body: '1. Basahi tangan dengan air mengalir. 2. Gunakan sabun secukupnya. 3. Gosok telapak, punggung tangan, dan sela jari selama 20 detik. 4. Bilas sampai bersih lalu keringkan dengan handuk.',
    },
    question: 'Apa langkah yang dilakukan tepat setelah memakai sabun?',
    answer: 'Menggosok telapak, punggung tangan, dan sela jari',
    distractors: [
      'Langsung mengeringkan tangan dengan handuk',
      'Membasahi tangan dengan air mengalir',
      'Menutup keran air sebelum dibilas',
    ],
    hints: [
      'Petunjuk 1: Baca urutan nomor 2 lalu lihat nomor 3.',
      'Petunjuk 2: Nomor 3 menjelaskan bagian tangan yang digosok selama 20 detik.',
    ],
    explanation: 'Setelah memakai sabun (langkah 2), langkah 3 adalah menggosok telapak, punggung tangan, dan sela jari.',
  },
  {
    id: 'ft-iklan-perpustakaan',
    passage: {
      typeLabel: 'Iklan Layanan',
      title: 'Ayo Pinjam Buku di Perpustakaan!',
      body: 'Perpustakaan Sekolah buka Senin sampai Jumat pukul 08.00-14.00 WIB. Tersedia buku cerita bergambar, ensiklopedia hewan, dan majalah anak. Pinjam buku gratis dengan kartu siswa.',
    },
    question: 'Apa syarat untuk meminjam buku secara gratis?',
    answer: 'Menggunakan kartu siswa',
    distractors: [
      'Membayar uang pendaftaran',
      'Datang pada hari Minggu',
      'Membawa buku dari rumah',
    ],
    hints: [
      'Petunjuk 1: Baca kalimat terakhir pada iklan layanan tersebut.',
      'Petunjuk 2: Diperlukan kartu identitas milik siswa.',
    ],
    explanation: 'Kalimat terakhir menjelaskan bahwa peminjaman buku gratis menggunakan kartu siswa.',
  },
  {
    id: 'ft-surat-undangan',
    passage: {
      typeLabel: 'Surat Resmi Singkat',
      title: 'Undangan Pameran Karya Siswa',
      body: 'Yth. Bapak/Ibu Orang Tua Siswa. Kami mengundang Bapak/Ibu menghadiri Pameran Karya Keterampilan Siswa di Aula Sekolah pada Sabtu, 22 April, pukul 09.00 WIB. Atas kehadiran Bapak/Ibu, kami ucapkan terima kasih.',
    },
    question: 'Di mana Pameran Karya Keterampilan Siswa diadakan?',
    answer: 'Di Aula Sekolah',
    distractors: [
      'Di Lapangan Olahraga',
      'Di Ruang Perpustakaan',
      'Di Kantin Sekolah',
    ],
    hints: [
      'Petunjuk 1: Cari kata tempat yang diawali kata "di" pada teks undangan.',
      'Petunjuk 2: Lokasinya berada di ruang besar sekolah.',
    ],
    explanation: 'Undangan mencantumkan lokasi pameran di Aula Sekolah.',
  },
  {
    id: 'ft-laporan-tanaman',
    passage: {
      typeLabel: 'Laporan Pengamatan',
      title: 'Pertumbuhan Kacang Hijau',
      body: 'Kami menanam biji kacang hijau di kapas basah. Pada hari ke-2, kulit biji mulai pecah dan muncul akar kecil. Pada hari ke-5, batang tumbuh setinggi 6 cm dengan dua daun hijau.',
    },
    question: 'Apa ide pokok dari laporan pengamatan tersebut?',
    answer: 'Tahap pertumbuhan biji kacang hijau selama 5 hari',
    distractors: [
      'Cara memasak bubur kacang hijau di dapur',
      'Harga biji kacang hijau di pasar tradisional',
      'Jenis hewan yang memakan daun kacang hijau',
    ],
    hints: [
      'Petunjuk 1: Perhatikan judul dan perubahan dari hari ke-2 sampai hari ke-5.',
      'Petunjuk 2: Teks menceritakan perkembangan akar, batang, dan daun.',
    ],
    explanation: 'Ide pokok laporan adalah tahapan pertumbuhan biji kacang hijau dari hari ke-2 hingga hari ke-5.',
  },
  {
    id: 'ft-petunjuk-obat',
    passage: {
      typeLabel: 'Label Petunjuk',
      title: 'Aturan Pakai Sirup Vitamin',
      body: 'Kocok botol dahulu sebelum diminum. Anak usia 6-12 tahun: 1 sendok takar sekali sehari sesudah makan. Simpan botol di tempat sejuk dan jauh dari sinar matahari langsung.',
    },
    question: 'Kapan sirup vitamin sebaiknya diminum?',
    answer: 'Sesudah makan',
    distractors: [
      'Sebelum tidur siang saja',
      'Saat perut kosong di pagi hari',
      'Tiga kali sebelum sarapan',
    ],
    hints: [
      'Petunjuk 1: Perhatikan kalimat kedua pada aturan pakai.',
      'Petunjuk 2: Ada keterangan waktu terkait makan.',
    ],
    explanation: 'Aturan pakai menyebutkan dosis diminum sekali sehari sesudah makan.',
  },
  {
    id: 'ft-surat-pribadi',
    passage: {
      typeLabel: 'Surat Pribadi',
      title: 'Kabar dari Bandung',
      body: 'Halo Rani, apa kabar? Minggu lalu aku dan keluarga pergi ke kebun stroberi di Lembang. Udaranya sejuk sekali. Aku memetik stroberi merah untuk dibuat jus. Kapan kamu main ke rumahku? Salam, Dita.',
    },
    question: 'Siapa pengirim surat pribadi tersebut?',
    answer: 'Dita',
    distractors: ['Rani', 'Ibu Dita', 'Petani stroberi'],
    hints: [
      'Petunjuk 1: Pengirim surat biasanya menulis namanya di bagian penutup.',
      'Petunjuk 2: Lihat nama setelah kata "Salam".',
    ],
    explanation: 'Surat ditujukan untuk Rani dan ditutup dengan "Salam, Dita", jadi pengirimnya adalah Dita.',
  },
  {
    id: 'ft-iklan-hemat-air',
    passage: {
      typeLabel: 'Poster Layanan',
      title: 'Hemat Air, Selamatkan Bumi',
      body: 'Tutup keran air dengan rapat saat menggosok gigi. Gunakan ember saat mencuci sepeda agar air tidak terbuang sia-sia. Air bersih sangat berharga bagi kehidupan.',
    },
    question: 'Apa tujuan utama dari poster tersebut?',
    answer: 'Mengajak pembaca menghemat penggunaan air bersih',
    distractors: [
      'Menawarkan jasa cuci sepeda murah',
      'Menjual keran air model terbaru',
      'Melarang orang menggosok gigi di rumah',
    ],
    hints: [
      'Petunjuk 1: Baca judul poster dan contoh tindakan di dalamnya.',
      'Petunjuk 2: Poster mengajak menjaga ketersediaan air bersih.',
    ],
    explanation: 'Poster layanan ini bertujuan mengajak pembaca menghemat air bersih dalam kegiatan sehari-hari.',
  },
  {
    id: 'ft-deskripsi-kantin',
    passage: {
      typeLabel: 'Teks Deskripsi',
      title: 'Kantin Sehat Sekolah',
      body: 'Kantin sekolah kami bersih dan terang. Meja kayunya tersusun rapi di samping jendela besar. Ibu kantin menjual buah potong segar, nasi uduk, dan air mineral. Tidak ada sampah plastik berserakan di lantai.',
    },
    question: 'Apa gambaran utama kantin pada teks deskripsi tersebut?',
    answer: 'Kantin yang bersih, rapi, dan menjual makanan sehat',
    distractors: [
      'Kantin yang gelap dan penuh sampah plastik',
      'Kantin yang hanya buka di malam hari',
      'Kantin yang hanya menjual mainan anak',
    ],
    hints: [
      'Petunjuk 1: Perhatikan kata sifat di kalimat pertama dan makanan yang dijual.',
      'Petunjuk 2: Kantin digambarkan bersih, terang, rapi, dan menjual buah segar.',
    ],
    explanation: 'Teks mendeskripsikan kantin sekolah yang bersih, rapi, dan menyediakan makanan sehat.',
  },
  {
    id: 'ft-wawancara-tukang-kue',
    passage: {
      typeLabel: 'Teks Wawancara',
      title: 'Bincang dengan Pembuat Kue',
      body: 'Pewawancara: "Sejak pukul berapa Ibu mulai membuat kue?" Ibu Sari: "Saya mulai pukul 04.00 pagi agar kue masih hangat saat warung buka pukul 06.30." Pewawancara: "Kue apa yang paling disukai pembeli?" Ibu Sari: "Onde-onde isi kacang hijau."',
    },
    question: 'Mengapa Ibu Sari mulai membuat kue pukul 04.00 pagi?',
    answer: 'Agar kue masih hangat saat warung buka pukul 06.30',
    distractors: [
      'Karena listrik mati pada siang hari',
      'Agar bisa menjual kue di malam hari',
      'Karena kacang hijau hanya ada pukul 04.00',
    ],
    hints: [
      'Petunjuk 1: Baca jawaban pertama Ibu Sari pada teks wawancara.',
      'Petunjuk 2: Perhatikan kata "agar" yang menjelaskan alasan.',
    ],
    explanation: 'Ibu Sari mulai pukul 04.00 pagi agar kue masih hangat ketika warung buka pukul 06.30.',
  },
  {
    id: 'ft-petunjuk-evakuasi',
    passage: {
      typeLabel: 'Petunjuk Keselamatan',
      title: 'Saat Terjadi Gempa di Kelas',
      body: 'Tetap tenang dan jangan panik. Lindungi kepala dengan tas atau berlindung di bawah meja yang kuat. Setelah guncangan berhenti, berjalanlah keluar menuju lapangan terbuka mengikuti jalur evakuasi.',
    },
    question: 'Ke mana siswa harus pergi setelah guncangan gempa berhenti?',
    answer: 'Menuju lapangan terbuka mengikuti jalur evakuasi',
    distractors: [
      'Tetap duduk di dekat jendela kaca',
      'Berlari naik ke lantai paling atas',
      'Bersembunyi di dalam lemari buku',
    ],
    hints: [
      'Petunjuk 1: Baca kalimat terakhir pada petunjuk keselamatan.',
      'Petunjuk 2: Tempat aman setelah gempa adalah area terbuka di luar gedung.',
    ],
    explanation: 'Setelah guncangan berhenti, siswa diarahkan keluar menuju lapangan terbuka mengikuti jalur evakuasi.',
  },
  {
    id: 'ft-laporan-cuaca',
    passage: {
      typeLabel: 'Info Cuaca Singkat',
      title: 'Prakiraan Cuaca Jakarta Timur',
      body: 'Pagi hari diprakirakan cerah berawan dengan suhu 28 derajat Celsius. Pada sore hari berpotensi hujan sedang disertai angin. Warga disarankan membawa payung atau jas hujan saat bepergian.',
    },
    question: 'Perlengkapan apa yang disarankan dibawa pada sore hari?',
    answer: 'Payung atau jas hujan',
    distractors: [
      'Kacamata renang dan pelampung',
      'Selimut tebal dan bantal',
      'Kipas angin dan es batu',
    ],
    hints: [
      'Petunjuk 1: Lihat kalimat terakhir pada informasi cuaca.',
      'Petunjuk 2: Sore hari berpotensi hujan sedang.',
    ],
    explanation: 'Karena sore hari berpotensi hujan, warga disarankan membawa payung atau jas hujan.',
  },
  {
    id: 'ft-pengumuman-lomba',
    passage: {
      typeLabel: 'Pengumuman',
      title: 'Lomba Menggambar Hari Anak',
      body: 'Pendaftaran Lomba Menggambar dibuka hingga Rabu, 10 Juli. Peserta mendaftar ke Ibu Rina di Ruang Guru. Kertas gambar disediakan panitia, sedangkan pensil warna dibawa masing-masing peserta.',
    },
    question: 'Apa yang harus dibawa sendiri oleh peserta lomba?',
    answer: 'Pensil warna',
    distractors: [
      'Kertas gambar dari rumah',
      'Meja lipat dan kursi',
      'Hadiah piala lomba',
    ],
    hints: [
      'Petunjuk 1: Baca kalimat terakhir pengumuman tersebut.',
      'Petunjuk 2: Kertas sudah disediakan panitia, alat mewarnai dibawa peserta.',
    ],
    explanation: 'Panitia menyediakan kertas gambar, sedangkan pensil warna dibawa masing-masing peserta.',
  },
  {
    id: 'ft-petunjuk-komputer',
    passage: {
      typeLabel: 'Teks Petunjuk',
      title: 'Mematikan Komputer dengan Aman',
      body: 'Simpan semua pekerjaan terlebih dahulu. Klik menu Start di pojok kiri bawah, lalu pilih tombol Shut Down. Tunggu sampai layar benar-benar mati sebelum mencabut kabel listrik.',
    },
    question: 'Apa yang harus dilakukan pertama kali sebelum mematikan komputer?',
    answer: 'Menyimpan semua pekerjaan terlebih dahulu',
    distractors: [
      'Langsung mencabut kabel listrik',
      'Menekan tombol layar berkali-kali',
      'Menghapus semua dokumen di layar',
    ],
    hints: [
      'Petunjuk 1: Lihat kalimat paling awal pada petunjuk tersebut.',
      'Petunjuk 2: Langkah ini mencegah dokumen hilang saat komputer mati.',
    ],
    explanation: 'Langkah pertama adalah menyimpan semua pekerjaan agar data tidak hilang.',
  },
  {
    id: 'ft-iklan-kursus-menjahit',
    passage: {
      typeLabel: 'Iklan Keterampilan',
      title: 'Kelas Keterampilan Menjahit Dasar',
      body: 'Ingin bisa membuat tas kain dan taplak meja sendiri? Ikuti Kelas Menjahit Dasar setiap Selasa dan Kamis pukul 13.00-15.00 WIB di Ruang Keterampilan. Mesin jahit dan kain latihan sudah tersedia.',
    },
    question: 'Apa hasil karya yang dipelajari di Kelas Menjahit Dasar?',
    answer: 'Tas kain dan taplak meja',
    distractors: [
      'Kursi kayu dan rak buku',
      'Kue bolu dan roti tawar',
      'Pot bunga dari tanah liat',
    ],
    hints: [
      'Petunjuk 1: Baca kalimat pertama yang berbentuk pertanyaan.',
      'Petunjuk 2: Dua benda berbahan kain disebutkan di awal iklan.',
    ],
    explanation: 'Iklan menyebutkan peserta belajar membuat tas kain dan taplak meja sendiri.',
  },
  {
    id: 'ft-pantun-belajar',
    passage: {
      typeLabel: 'Pantun Nasihat',
      title: 'Rajin Membaca',
      body: 'Pergi ke pasar membeli mangga, / Pulang ke rumah membawa roti. / Rajin belajar sejak usia muda, / Ilmu berguna sepanjang hari.',
    },
    question: 'Apa pesan (isi) dari pantun tersebut?',
    answer: 'Rajin belajar sejak muda agar ilmunya berguna sepanjang hari',
    distractors: [
      'Setiap hari harus pergi ke pasar membeli mangga',
      'Roti dan mangga lebih enak dimakan di rumah',
      'Belajar hanya perlu dilakukan saat sudah tua',
    ],
    hints: [
      'Petunjuk 1: Pesan pantun selalu berada pada baris ke-3 dan ke-4.',
      'Petunjuk 2: Baris 1-2 hanya sampiran; perhatikan kalimat tentang belajar.',
    ],
    explanation: 'Isi pantun terdapat pada baris ke-3 dan ke-4, yaitu nasihat untuk rajin belajar sejak muda.',
  },
  {
    id: 'ft-deskripsi-pasar',
    passage: {
      typeLabel: 'Teks Deskripsi',
      title: 'Suasana Pasar Pagi',
      body: 'Pasar pagi mulai ramai sejak pukul 05.30 WIB. Pedagang menata sayur bayam, wortel, dan tomat segar di atas meja. Pembeli memilih bahan makanan sambil menanyakan harga dengan ramah.',
    },
    question: 'Apa ide pokok paragraf tersebut?',
    answer: 'Kegiatan jual beli yang ramai di pasar pagi',
    distractors: [
      'Cara menanam wortel dan bayam di pot',
      'Resep memasak sup sayur di rumah',
      'Jadwal tutup pasar pada malam hari',
    ],
    hints: [
      'Petunjuk 1: Lihat kalimat utama di awal paragraf.',
      'Petunjuk 2: Seluruh kalimat menggambarkan aktivitas pedagang dan pembeli di pasar pagi.',
    ],
    explanation: 'Ide pokoknya adalah suasana kegiatan jual beli yang ramai di pasar pagi.',
  },
  {
    id: 'ft-petunjuk-sampah',
    passage: {
      typeLabel: 'Aturan Lingkungan',
      title: 'Memilah Sampah di Sekolah',
      body: 'Tempat sampah hijau untuk sampah organik seperti daun kering dan sisa buah. Tempat sampah kuning untuk sampah anorganik seperti botol plastik dan kaleng. Memilah sampah memudahkan daur ulang.',
    },
    question: 'Ke tempat sampah warna apa botol plastik harus dibuang?',
    answer: 'Tempat sampah kuning',
    distractors: [
      'Tempat sampah hijau',
      'Di samping tanaman taman',
      'Di dalam laci meja kelas',
    ],
    hints: [
      'Petunjuk 1: Baca kalimat kedua tentang sampah anorganik.',
      'Petunjuk 2: Botol plastik dan kaleng masuk kelompok tempat sampah kuning.',
    ],
    explanation: 'Botol plastik adalah sampah anorganik yang dibuang ke tempat sampah warna kuning.',
  },
  {
    id: 'ft-wawancara-petani',
    passage: {
      typeLabel: 'Teks Wawancara',
      title: 'Merawat Tanaman Hidroponik',
      body: 'Siswa: "Apakah tanaman hidroponik memakai tanah, Pak?" Pak Budi: "Tidak, kita memakai air yang diberi nutrisi khusus dan media rockwool." Siswa: "Berapa hari selada bisa dipanen?" Pak Budi: "Sekitar 30 hari."',
    },
    question: 'Berapa lama tanaman selada hidroponik siap dipanen menurut Pak Budi?',
    answer: 'Sekitar 30 hari',
    distractors: ['Sekitar 5 hari', 'Sekitar 10 hari', 'Sekitar 90 hari'],
    hints: [
      'Petunjuk 1: Baca pertanyaan kedua siswa dan jawaban terakhir Pak Budi.',
      'Petunjuk 2: Jawabannya berupa jumlah hari sekitar satu bulan.',
    ],
    explanation: 'Pak Budi menjelaskan selada hidroponik dapat dipanen dalam waktu sekitar 30 hari.',
  },
  {
    id: 'ft-label-makanan',
    passage: {
      typeLabel: 'Label Kemasan',
      title: 'Kemasan Susu Kotak',
      body: 'Isi bersih: 200 ml. Komposisi: Susu sapi segar, gula, bubuk cokelat. Baik digunakan sebelum: 15 Desember 2026. Simpan di lemari pendingin setelah dibuka.',
    },
    question: 'Di mana susu kotak harus disimpan setelah kemasannya dibuka?',
    answer: 'Di lemari pendingin',
    distractors: [
      'Di bawah sinar matahari',
      'Di samping kompor menyala',
      'Di dalam tas sekolah seharian',
    ],
    hints: [
      'Petunjuk 1: Baca kalimat paling akhir pada label kemasan.',
      'Petunjuk 2: Susu perlu suhu dingin agar tidak cepat basi.',
    ],
    explanation: 'Label kemasan mengarahkan agar susu disimpan di lemari pendingin setelah dibuka.',
  },
];
