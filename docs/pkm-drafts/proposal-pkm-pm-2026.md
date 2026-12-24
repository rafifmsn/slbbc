> [!WARNING]
> **DRAF EKSPERIMENTAL PKM-PM 2026 (NON-KANONIKAL).**
> Dokumen ini adalah draf kerja penulisan proposal PKM-PM 2026 dan bersifat eksperimental.
> Sebagian angka lapangan (khususnya rincian jumlah siswa aktif per rombel Tunarungu dan Tunagrahita) masih menggunakan tanda `[PERLU KONFIRMASI MITRA]` karena mitra sedang dalam masa libur semester dan belum mengirimkan modul internal sekolah.
> Agen atau kontributor tidak boleh menjadikan berkas ini sebagai sumber kebenaran teknis kode sumber; selalu rujuk kode aktual dan `src/data/school.json` untuk fakta implementasi aplikasi web.

# LANGKAH INKLUSI: MEDIA LITERASI VISUAL LURING TERINTEGRASI BUKU PENDAMPING PENGUAT BAHASA BAKU SISWA TUNARUNGU SLB B-C SUMBER BUDI

**Catatan Metadata Konversi DOCX (Hapus bagian ini saat ekspor akhir ke template resmi PKM-PM 2026):**
Bidang PKM: PKM Pengabdian kepada Masyarakat (PKM-PM).
Tema Pilihan: Tema 7 (Penguatan kesetaraan gender dan perlindungan hak-hak perempuan, anak, dan penyandang disabilitas).
Perguruan Tinggi Pengusul: Universitas Mercu Buana, Jakarta Barat.
Mitra Sasaran: SLB B-C Sumber Budi (NPSN 20103058), Petukangan Selatan, Jakarta Selatan.
Akun Media Sosial Wajib: `@langkah.inklusi` (Instagram).
Aturan Format Final: Kertas A4, Times New Roman 12 pt, spasi 1,15, margin kiri 4 cm serta atas-kanan-bawah 3 cm, tanpa halaman sampul, tanpa halaman pengesahan, tanpa ringkasan/abstrak, inti proposal (Bab 1 hingga Daftar Pustaka) maksimal 10 halaman, dan Daftar Isi/Gambar/Tabel dibangkitkan otomatis di DOCX.

## BAB 1. PENDAHULUAN

### 1.1 Latar Belakang

Pemenuhan hak pendidikan setara bagi murid penyandang disabilitas di Indonesia diperkuat oleh Peraturan Menteri Pendidikan Dasar dan Menengah Republik Indonesia Nomor 29 Tahun 2026 tentang Akomodasi yang Layak untuk Murid Penyandang Disabilitas (Kementerian Pendidikan Dasar dan Menengah Republik Indonesia, 2026).
Regulasi tersebut mengamanatkan satuan pendidikan melaksanakan asesmen fungsional, mengadaptasi pembelajaran, serta menyediakan teknologi pendukung berbasis visual, kamus bahasa isyarat, simbol komunikasi augmentatif dan alternatif (AAC), dan perangkat baca teks ke suara (*text-to-speech*).
Namun, pada tingkat operasional sekolah luar biasa (SLB) swasta, kesenjangan antara amanat kebijakan dan ketersediaan media belajar adaptif yang siap pakai di ruang kelas masih sangat lebar.

Kondisi tersebut tampak nyata di SLB B-C Sumber Budi (NPSN 20103058), Petukangan Selatan, Pesanggrahan, Jakarta Selatan.
Berdasarkan data resmi Kemendikdasmen per Desember 2026, sekolah swasta berstatus Akreditasi A dan penerima Program Sekolah Swasta Gratis DKI Jakarta (Kepgub DKI Jakarta No. 312 Tahun 2026) ini melayani 82 peserta didik aktif dalam 14 rombongan belajar bersama 10 guru.
Observasi awal bersama pimpinan guru mengungkap dua hambatan operasional utama.
Pertama, di tengah renovasi gedung yang membagi jam belajar menjadi dua sesi singkat (07.00-09.30 dan 10.00-12.00), sekolah telah memiliki tiga unit televisi kelas berukuran besar, namun tidak memiliki komputer aktif (dua ruang komputer rusak sedang) dan belum memiliki media latihan visual interaktif khusus layar televisi.
Kedua, 6 dari 10 guru berusia di atas 55 tahun, sehingga aplikasi yang mensyaratkan login rumit atau koneksi internet stabil sulit diadopsi secara berkelanjutan.

Secara pedagogis, pimpinan guru mengarahkan pendampingan kelas terstruktur difokuskan pada peserta didik Tunarungu (Tipe B) jenjang SDLB dan SMPLB yang lebih siap belajar bersama di layar besar, sementara peserta didik Tunagrahita (Tipe C) yang dominan berusia dini tetap didukung melalui jalur adaptif bertahap.
Secara linguistik, peserta didik Tunarungu pengguna Bahasa Isyarat Indonesia (BISINDO) menghadapi kendala khas dalam bahasa Indonesia tulis baku.
Arnawa, Geria dan Arsana (2022) membuktikan bahwa anak Tunarungu di Indonesia cenderung didominasi kosakata konkret, lemah dalam kata berimbuhan, sering membalik urutan predikat-subjek (non-SPOK), serta memiliki kecepatan baca efektif rendah sebesar 33,04 hingga 68,30 kata per menit.
Analisis korpus 668 kata siswa Tunarungu oleh Septiani et al. (2024) mengonfirmasi dominasi kata benda (37,4%) dan kata kerja (22,4%) disertai kelangkaan ekstrem kata depan (1,2%) dan konjungsi (4,5%), selaras dengan temuan Irawati dan Waningyun (2026) terkait pelesapan imbuhan dan kata penghubung akibat transfer bahasa isyarat.

Sebagai solusi tepat guna tanpa biaya langganan, tim menghadirkan program **Langkah Inklusi**, yakni ekosistem hibrida berupa **Hub Literasi Visual Luring (*Progressive Web App*)** di `https://slbbc.rafifmsn.com` yang terintegrasi dengan **Buku Fisik Pendamping berkode QR**.
Pemanfaatan *Progressive Web App* (PWA) luring pada sekolah berketerbatasan jaringan di Indonesia terbukti meningkatkan akses belajar dari 46,2% menjadi 87,9% dengan 68,1% materi diakses tanpa internet (Mara, Surjono dan Yuniarti, 2026).

### 1.2 Rumusan Masalah

1. Bagaimana menghadirkan media latihan visual konkret yang menjembatani kesenjangan bahasa Indonesia baku (ejaan, imbuhan, SPOK, kata fungsi, bacaan fungsional), numerasi fungsional, dan pengetahuan kemandirian bagi siswa Tipe B sekaligus tetap aksesibel bagi siswa Tipe C?
2. Bagaimana mengoptimalkan tiga televisi kelas dan ponsel orang tua melalui media PWA luring yang ramah guru senior serta terhubung langsung dengan Buku Fisik Pendamping berkode QR?
3. Bagaimana menyediakan pencatatan kemajuan belajar lokal yang privat dan praktis guna mendukung evaluasi berkala serta arsip Program Pembelajaran Individual (PPI)?

### 1.3 Tujuan dan Manfaat Program

Program bertujuan mengimplementasikan Hub Literasi Visual Luring berjenjang Level 1-3 beserta Buku Fisik Pendamping QR, melatih 10 guru mengoperasikan TV kelas dan rekap PPI lokal, serta mewujudkan kemandirian mitra lewat Buku Pedoman Mitra.
Bagi mitra, program mengoptimalkan aset 3 TV kelas, menyediakan bank soal luas (6.770+ kombinasi Bahasa Indonesia, 5.640+ instansi Numerasi, 114 butir Pengetahuan Umum), serta mempercepat pelaporan PPI melalui ekspor Excel dan CSV.
Bagi mahasiswa Universitas Mercu Buana, program memadukan keilmuan Teknik Informatika dan Ilmu Komunikasi dalam pengabdian inklusif.

### 1.4 Luaran yang Diharapkan

Luaran wajib sesuai Pedoman PKM-PM 2026 meliputi Laporan Kemajuan, Laporan Akhir, **Buku Pedoman Mitra** (SOP operasional dan pemeliharaan mandiri), serta akun media sosial aktif Instagram `@langkah.inklusi`.
Produk pendukung bernilai tambah bagi mitra meliputi **Hub Literasi Visual Luring (`slbbc.rafifmsn.com`)** dan **Buku Fisik Pendamping Literasi berkode QR**.

## BAB 2. GAMBARAN UMUM MASYARAKAT MITRA

SLB B-C Sumber Budi merupakan lembaga pendidikan khusus swasta nirlaba di bawah naungan Yayasan Pembinaan SLB (PSLB) Sumber Budi yang berlokasi di Jl. Inpres III No. 15, RT 14/RW 02, Kelurahan Petukangan Selatan, Kecamatan Pesanggrahan, Jakarta Selatan.
Jarak lokasi mitra dari kampus Universitas Mercu Buana (Jl. Meruya Selatan No. 1, Kembangan, Jakarta Barat) sangat dekat, yaitu sekitar 3,2 km pada rute terdekat atau 6,6 km (sekitar 11 menit perjalanan darat), sehingga memudahkan koordinasi dan pendampingan tatap muka rutin sepanjang masa program.

Berdasarkan profil resmi Kemendikdasmen (pembaruan Desember 2026), SLB B-C Sumber Budi berstatus **Akreditasi A** berdasarkan SK 599/BAN-PDM/SK/2025 (berlaku 19 Desember 2025 hingga 31 Desember 2030) dan resmi tergabung dalam Program Sekolah Swasta Gratis DKI Jakarta 2026/2027 (Kepgub DKI Jakarta No. 312 Tahun 2026 dengan kuota 116 siswa) serta program Kartu Indonesia Pintar (PIP).
Kondisi mayoritas keluarga peserta didik berasal dari kalangan menengah ke bawah yang sangat terbantu oleh layanan pendidikan gratis tersebut, namun memiliki keterbatasan akses perangkat belajar berbayar maupun kuota internet di rumah.

Data administratif sekolah mencatat 82 siswa aktif pada 14 rombongan belajar (rata-rata 6 siswa per kelas), terdiri atas 64 siswa SDLB (Kelas 1-6), 15 siswa SMPLB (Kelas 7-9), dan 3 siswa SMALB (Kelas 10-11), yang dibimbing oleh 10 guru (90% berkualifikasi S1+ dan 60% bersertifikasi pendidik).
Catatan lapangan menunjukkan bahwa kegiatan tatap muka aktif saat observasi dominan terlihat pada jenjang SDLB dan SMPLB, sementara rincian jumlah siswa per jenis ketunaan (Tipe B dan Tipe C) pada tiap rombel masih menunggu validasi akhir pascalibur semester `[PERLU KONFIRMASI MITRA]`.
Atas pertimbangan pimpinan guru bahwa siswa Tunagrahita (Tipe C) di sekolah cenderung berusia dini dan memerlukan pendekatan individual tatap muka intensif, kelompok inti peserta didik sasaran pada pendampingan kelas ditetapkan sebanyak **10-15 siswa Tunarungu (Tipe B) jenjang SDLB dan SMPLB** beserta **10 guru SLB B-C Sumber Budi**, sambil tetap menyediakan jalur adaptasi Level 1 dan fitur suara bacakan untuk siswa Tipe C saat guru menggunakannya secara personal.

Dari aspek sarana prasarana, sekolah mengoperasikan 13 ruang kelas dan 3 perpustakaan dengan daya listrik 2.200 VA serta jaringan internet terbatas.
Sekolah belum memiliki komputer aktif untuk siswa, namun memiliki 3 unit televisi kelas yang siap dimanfaatkan sebagai layar pembelajaran visual bersama apabila disambungkan dengan laptop atau ponsel guru.
Hambatan utama mitra saat ini meliputi ketiadaan media latihan bahasa Indonesia baku yang terstruktur untuk layar besar, keterbatasan guru senior (60% berusia di atas 55 tahun) dalam membuat media digital interaktif, belum adanya bahan ajar cetak yang terhubung ke latihan digital mandiri di rumah, serta pencatatan kemajuan belajar PPI yang masih sepenuhnya manual.

```mermaid
flowchart LR
    A["Kondisi Mitra SLB B-C Sumber Budi\n(82 siswa, 10 guru, 3 TV kelas, 0 PC)"] --> B["Masalah Inti\n1. Kesenjangan SPOK, imbuhan & kata fungsi Tipe B\n2. 3 TV kelas belum optimal & 60% guru >55 th\n3. Latihan rumah & rekap PPI masih manual"]
    B --> C["Solusi Hibrida PKM-PM\n1. Web PWA Luring (3 Modul, Level 1-3, TTS, SIBI)\n2. Buku Fisik Pendamping berkode QR\n3. Rekap Lokal & Ekspor PPI (.xlsx/.csv)"]
    C --> D["Dampak & Keberlanjutan\nKemandirian guru, latihan inklusif kelas-rumah,\ndan peningkatan literasi terukur"]
```

`[GAMBAR 2.1: Kolase 4 panel kondisi awal mitra dan antarmuka Hub Literasi SLB B-C Sumber Budi: (a) Tampak depan sekolah/papan nama, (b) Beranda web profil & info SPMB Gratis, (c) Hub Literasi 3 modul, (d) Contoh soal visual SPOK warna & ejaan SIBI]`

## BAB 3. METODE PELAKSANAAN

Pelaksanaan program PKM-PM dirancang selama 4 bulan secara luring dan hibrida di SLB B-C Sumber Budi dengan memadukan pendekatan berbasis bukti ilmiah (*evidence-based design*), pelatihan guru berbasis praktik langsung, serta evaluasi terukur berbasis data.

```mermaid
flowchart LR
    S1["Bulan 1: Persiapan & Baseline\nValidasi kohort 10-15 siswa Tipe B,\nprates diagnostik & kuesioner awal guru"] --> S2["Bulan 2: ToT Guru & Rilis Media\nPelatihan 10 guru (TV kelas, PWA,\nTTS, SIBI, PPI) & distribusi Buku QR"] --> S3["Bulan 3: Pendampingan Rutin\n12 sesi mingguan di 3 TV kelas\n& sosialisasi PWA orang tua"] --> S4["Bulan 4: Evaluasi & Serah Terima\nEvaluasi 3-skema (/belajar/rekap),\nserah terima Buku Pedoman Mitra"]
```

### 3.1 Landasan Ilmiah Rancangan Solusi

Setiap fitur pada Hub Literasi Visual dan Buku Fisik Pendamping berlandaskan bukti empiris berikut:
1. **Perancah Visual AAC dan Pengodean Warna SPOK:** Modul Bahasa Indonesia memuat 582 simbol konkret Mulberry AAC (CC BY-SA 2.0 UK) dan 4 slot warna kalimat (Biru Subjek, Ungu Predikat, Oranye Objek, Hijau Keterangan).
   Pengodean warna sintaksis terbukti menaikkan ketuntasan kalimat SPOK siswa Tunarungu di SLB Indonesia dari 25% menjadi 91,6% melampaui KKM 75 (Irawati dan Waningyun, 2026), selaras dengan Balthazar, Ebbels dan Zwitserlood (2020) mengenai keunggulan instruksi gramatikal visual berbasis kertas dan digital.
   Pemasangan simbol AAC dengan teks juga meningkatkan membaca kata tunggal sebesar 52%-81% (Caron, Light dan McNaughton, 2021), sementara 15 aturan kata fungsi (`di`, `ke`, `dari`, `karena`, `sebelum`, `sesudah`, `untuk`, `tetapi`) langsung menargetkan defisit preposisi dan konjungsi (Septiani et al., 2024).
2. **Ejaan Jari SIBI dan Pemisahan Gestur Statis:** Tinjauan 26 studi oleh Schönström dan Holmström (2026) menegaskan peran pengaitan eksplisit ejaan jari ke teks cetak bagi pengodean ortografis anak Tunarungu.
   Deteksi kamera memakai *MediaPipe HandLandmarker* lokal (21 titik sendi tangan) dan model klasifikasi ringan khusus 24 huruf statis (`A`-`I`, `K`-`Y`) dengan tombol papan ketik untuk huruf dinamis `J` dan `Z`, sejalan dengan Lemmuela, Ayub dan Karnalim (2025) yang memisahkan gestur statis dari lintasan gerak dinamis abjad isyarat Indonesia.
3. **Tipografi Lexend dan Suara Bacakan Lokal (*On-Demand TTS*):** Antarmuka web dan buku memakai fon Lexend yang dihosting mandiri, merujuk temuan Zorzi et al. (2012) bahwa pelebaran jarak antarhuruf mengurangi kepadatan visual, menaikkan kecepatan baca sekitar 20%, dan memangkas kesalahan baca lebih dari separuh.
   Untuk mendukung siswa Tipe C tanpa mengganggu kelas senyap Tipe B, tombol klik `Bacakan` (*silent by default*) memakai model suara lokal *Piper ONNX Q8* tersimpan di *cache* luring.
   Meta-analisis Wood et al. (2018) atas 22 studi (N = 2.942) membuktikan manfaat TTS pada pemahaman bacaan (d = 0,35) setara narasi manusia, diperkuat Svensson et al. (2026) di mana 100% (8/8) siswa disabilitas intelektual meraih pemahaman teks lebih tinggi dengan TTS.
4. **Pemetaan 3 Level dan Pelacakan Penguasaan Adaptif (BKT):** Seluruh modul memakai **Level 1 (Dasar), Level 2 (Menengah), dan Level 3 (Lanjut)** sesuai semangat Asesmen Fungsional Permendikdasmen Nomor 29 Tahun 2026 (Kementerian Pendidikan Dasar dan Menengah Republik Indonesia, 2026).
   Penjadwalan ulang soal memakai *Bayesian Knowledge Tracing* (BKT) 4 parameter yang transparan (Abdelrahman, Wang dan Nunes, 2023), menjawab temuan Zhaxybayev et al. (2026) atas 82 studi bahwa jalur adaptif memangkas kesenjangan belajar 40%-60% namun wajib dapat dijelaskan kepada pendidik.
5. **PWA Luring dan Buku Fisik berkode QR:** Arsitektur statis dengan *Service Worker* otomatis menjaga operasional penuh tanpa internet di kelas maupun rumah (Mara, Surjono dan Yuniarti, 2026).
   Buku Fisik Pendamping memuat pemanasan cetak bertaut kode QR berparameter singkat (misalnya `/belajar/bahasa?l=1&m=spok&go=1`); studi kuasi-eksperimental Selga (2026) pada sekolah terbatas menunjukkan kartu cetak berkode QR meraih skor pascates 89,15 berbanding 78,42 pada kartu konvensional (p = 0,002; Cohen's d = 2,49; kepraktisan M = 4,50).

### 3.2 Tahapan Pelaksanaan dan Evaluasi 3-Skema

1. **Persiapan dan Pengukuran Awal (Bulan 1):** Validasi kohort inti (10-15 siswa Tipe B SDLB/SMPLB dan 10 guru), sinkronisasi jadwal dua sesi sekolah, serta tes awal dan kuesioner *baseline* guru.
2. **Pelatihan Guru (*ToT*) dan Distribusi Media (Bulan 2):** Lokakarya praktik bagi 10 guru mencakup koneksi HDMI ke 3 TV kelas, navigasi Level 1-3, pintasan papan ketik (`1`-`4`, `Enter`, `Ctrl+H`, `Ctrl+K`), suara `Bacakan` luring, webcam SIBI, dan ekspor arsip PPI, disertai penyerahan 30 Buku Fisik QR, 3 set kartu laminasi, dan 3 webcam USB.
3. **Pendampingan Kelas dan Sosialisasi Orang Tua (Bulan 2-3):** Pelaksanaan 12 pertemuan kelas (10 menit pemanasan Buku Fisik, 25 menit latihan di TV kelas, 5 menit refleksi skor) serta sosialisasi pemasangan PWA luring di ponsel orang tua.
4. **Monitoring dan Evaluasi 3-Skema (Bulan 3-4):**
   - **Skema 1 (Telemetri Sesi Lokal Pra vs. Pasca):** Rekaman otomatis pada `localStorage` perangkat dianalisis lintas tanggal melalui `/belajar/rekap` (akurasi, penurunan *hint*, soal dilewati, waktu jawab) dan diekspor ke `.xlsx`/`.csv`.
   - **Skema 2 (Kuesioner Likert 1-5 Mitra):** Pengisian survei oleh 10 guru pada Bulan 1 dan Bulan 4 untuk mengukur kemudahan pakai, kepercayaan diri mengoperasikan TV kelas, dan manfaat dokumentasi PPI.
   - **Skema 3 (Skor Agregat Siswa Pra vs. Pasca):** Pembandingan skor agregat diagnostik siswa inti antara Minggu 1 dan Minggu 12 lintas tiga modul, disertai metrik adopsi luring di rumah.

### 3.3 Peran Pihak Pendukung, Publikasi Wajib, dan Keberlanjutan

Pelaksanaan program melibatkan tiga pihak pendukung utama: Dosen Pendamping Universitas Mercu Buana sebagai pembimbing akademik dan penjamin mutu evaluasi, Kepala Sekolah beserta 10 Guru SLB B-C Sumber Budi sebagai fasilitator kelas dan kurator kesesuaian kebutuhan siswa, serta Orang Tua/Wali murid sebagai pendamping latihan luring di rumah.
Aktivitas program dipublikasikan secara terbuka melalui Instagram `@langkah.inklusi` dengan logo Kemdiktisaintek dan PKM, tagar `#pkm`, `#pkm2026`, `#pkmpendanaan2026`, penandaan akun `@kemahasiswaan.dikti`, `@belmawa.dikti`, `@ditjen.dikti`, `@kemdiktisaintek.ri`, serta iklan berbayar (*ads*) sesuai Tabel 1 Pedoman PKM-PM 2026 pada **23 Mei 2026**, **20 Juni 2026**, dan **8 Agustus 2026** pukul 12.00 WIB.
Keberlanjutan pascaprogram dijamin melalui arsitektur situs statis tanpa biaya server bulanan, pemusatan data dinamis sekolah dalam satu berkas `src/data/school.json`, serta penyerahan **Buku Pedoman Mitra** sebagai SOP mandiri bagi seluruh guru.

## BAB 4. BIAYA DAN JADWAL KEGIATAN

### 4.1 Anggaran Biaya

Rekapitulasi rencana anggaran biaya disusun mengikuti format Tabel 2 Pedoman PKM-PM 2026 (Belmawa Rp8.000.000 dan dana pendamping Perguruan Tinggi Rp2.000.000; rasio operasional 93% dan administrasi 7%).

**Tabel 4.1 Format Rekapitulasi Rencana Anggaran Biaya**

| No | Jenis Pengeluaran | Sumber Dana | Besaran Dana (Rp) |
| :--- | :--- | :--- | ---: |
| 1 | Bahan habis pakai (buku fisik QR, kartu visual, webcam & tripod TV kelas, kabel HDMI, ATK, kertas maks. 2 rim) - maks. 60% (57,0%) | Belmawa | 4.700.000 |
| | | Perguruan Tinggi | 1.000.000 |
| | | Instansi Lain | 0 |
| 2 | Sewa dan jasa (domain 6 bulan, jasa tata letak & pracetak buku, penjilidan) - maks. 15% (13,0%) | Belmawa | 1.000.000 |
| | | Perguruan Tinggi | 300.000 |
| | | Instansi Lain | 0 |
| 3 | Transportasi lokal (survei, pendampingan mingguan, distribusi cetak) - maks. 30% (16,0%) | Belmawa | 1.200.000 |
| | | Perguruan Tinggi | 400.000 |
| | | Instansi Lain | 0 |
| 4 | Lain-lain (iklan medsos 3 jadwal wajib, cetak Buku Pedoman Mitra, kuota internet tim, materai & berkas mitra) - maks. 15% (14,0%) | Belmawa | 1.100.000 |
| | | Perguruan Tinggi | 300.000 |
| | | Instansi Lain | 0 |
| | **Jumlah** | | **10.000.000** |
| | **Rekap Sumber Dana** | **Belmawa** | **8.000.000** |
| | | **Perguruan Tinggi** | **2.000.000** |
| | | **Instansi Lain** | **0** |
| | **Jumlah** | | **10.000.000** |

### 4.2 Jadwal Kegiatan

Pelaksanaan program berlangsung selama 4 bulan (Mei hingga Agustus 2026) dalam format *bar chart* sesuai Lampiran 1 Pedoman PKM-PM 2026.

**Tabel 4.2 Jadwal Kegiatan Program (Bar Chart 4 Bulan)**

| No | Jenis Kegiatan | Bulan 1 | Bulan 2 | Bulan 3 | Bulan 4 | Person Penanggung Jawab |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | Koordinasi mitra, validasi kohort siswa, & asesmen *baseline* | [X] | | | | Sakti |
| 2 | Finalisasi aset luring web, pracetak Buku Fisik QR, & kartu visual | [X] | [X] | | | Rafif, Pricilia |
| 3 | Pelatihan 10 guru (*ToT* TV kelas, TTS, SIBI, & rekap PPI) | | [X] | | | Rafif, Sakti |
| 4 | Pendampingan kelas mingguan (12 sesi) & sosialisasi orang tua | | [X] | [X] | [X] | Pricilia, Afwa, Sakti |
| 5 | Publikasi konten & iklan wajib `@langkah.inklusi` (23 Mei, 20 Jun, 8 Agu) | [X] | [X] | [X] | [X] | Qiara |
| 6 | Evaluasi pascaprogram 3-skema, serah terima Buku Pedoman Mitra, & laporan | | | [X] | [X] | Seluruh Tim |

## DAFTAR PUSTAKA

Abdelrahman, G., Wang, Q. and Nunes, B. (2023) 'Knowledge Tracing: A Survey', *ACM Computing Surveys*, 55(11), Article 224, pp. 1-37. Tersedia di: *https://doi.org/10.1145/3569576* (Diakses: 24 Desember 2026).

Arnawa, N., Geria, A.A.G.A. and Arsana, I.G.L.R. (2022) 'Indonesian Language Characteristics of Deaf Children and Implications for Literacy Skills', *Theory and Practice in Language Studies*, 12(1), pp. 103-109. Tersedia di: *https://doi.org/10.17507/tpls.1201.12* (Diakses: 24 Desember 2026).

Balthazar, C.H., Ebbels, S. and Zwitserlood, R. (2020) 'Explicit Grammatical Intervention for Developmental Language Disorder: Three Approaches', *Language, Speech, and Hearing Services in Schools*, 51(2), pp. 226-246. Tersedia di: *https://doi.org/10.1044/2019_LSHSS-19-00046* (Diakses: 24 Desember 2026).

Caron, J., Light, J. and McNaughton, D. (2021) 'Effects of a Literacy Feature in an Augmentative and Alternative Communication App on Single Word Reading of Individuals with Severe Autism Spectrum Disorders', *Research and Practice for Persons with Severe Disabilities*, 46(1), pp. 18-34. Tersedia di: *https://doi.org/10.1177/1540796921992123* (Diakses: 24 Desember 2026).

Irawati, Y. and Waningyun, P.P. (2026) 'The Role of Colored Character Cards in Improving Sentence Construction Skills among Deaf Students', *Bestari: Jurnal Pendidikan dan Kebudayaan*, 7(2), pp. 211-222. Tersedia di: *https://doi.org/10.46368/bjpd.v7i2.5438* (Diakses: 24 Desember 2026).

Kementerian Pendidikan Dasar dan Menengah Republik Indonesia (2026) *Peraturan Menteri Pendidikan Dasar dan Menengah Republik Indonesia Nomor 29 Tahun 2026 tentang Akomodasi yang Layak untuk Murid Penyandang Disabilitas pada Satuan Pendidikan Anak Usia Dini, Pendidikan Dasar, dan Pendidikan Menengah*. Berita Negara Republik Indonesia Tahun 2026 Nomor 908. Jakarta: Kementerian Pendidikan Dasar dan Menengah Republik Indonesia. Tersedia di: *https://jdih.kemendikdasmen.go.id* (Diakses: 24 Desember 2026).

Lemmuela, I.V., Ayub, M. and Karnalim, O. (2025) 'Dynamic Sign Language Recognition in Bahasa using MediaPipe, Long Short-Term Memory, and Convolutional Neural Network', *Journal of Information Systems Engineering and Business Intelligence*, 11(1), pp. 17-29. Tersedia di: *https://doi.org/10.20473/jisebi.11.1.17-29* (Diakses: 24 Desember 2026).

Mara, A.A.P.T., Surjono, H.D. and Yuniarti, N. (2026) 'Progressive web applications as a tool to achieve SDG 4 and SDG 8: Evidence from vocational schools in marginalized regions', *Journal of Education and e-Learning Research*, 13(2), pp. 42-53. Tersedia di: *https://doi.org/10.20448/jeelr.v13i2.8562* (Diakses: 24 Desember 2026).

Schönström, K. and Holmström, I. (2026) 'Fingerspelling as a pathway to deaf children's reading: a scoping review', *Journal of Deaf Studies and Deaf Education*, 31(2), pp. 173-188. Tersedia di: *https://doi.org/10.1093/jdsade/enaf065* (Diakses: 24 Desember 2026).

Selga, G.B. (2026) 'A QR-Code-Based Mobile Learning System for Science Instruction in Resource-Limited Schools', *International Journal of Advanced Computer Science and Applications*, 17(6), pp. 154-165. Tersedia di: *https://doi.org/10.14569/IJACSA.2026.0170615* (Diakses: 24 Desember 2026).

Septiani, D., Rafli, Z., Murtadho, F. and Tryana (2024) 'The Acquisition of Word Classes in the Indonesian Language by Students with Hearing Impairments', *Jurnal Sastra Indonesia*, 13(3), pp. 252-263. Tersedia di: *https://doi.org/10.15294/jsi.v13i3.14918* (Diakses: 24 Desember 2026).

Svensson, I., Nilsson, S., Fälth, L., Selenius, H. and Sand, C. (2026) 'Text-to-Speech as Reading Aid for Students With Intellectual Disabilities: A Single-Subject Design', *Journal of Special Education Technology*, 41(3), pp. 328-341. Tersedia di: *https://doi.org/10.1177/01626434251403017* (Diakses: 24 Desember 2026).

Wood, S.G., Moxley, J.H., Tighe, E.L. and Wagner, R.K. (2018) 'Does Use of Text-to-Speech and Related Read-Aloud Tools Improve Reading Comprehension for Students With Reading Disabilities? A Meta-Analysis', *Journal of Learning Disabilities*, 51(1), pp. 73-84. Tersedia di: *https://doi.org/10.1177/0022219416688170* (Diakses: 24 Desember 2026).

Zhaxybayev, D., Sambetbayeva, M., Dnekeshev, A., Igenov, A., Vakhitova, A. and Zhussip, T. (2026) 'Machine Learning, Gamification, and Critical Thinking in Adaptive Educational Platforms: A Systematic Literature Review', *Information*, 17(7), 619, pp. 1-48. Tersedia di: *https://doi.org/10.3390/info17070619* (Diakses: 24 Desember 2026).

Zorzi, M., Barbiero, C., Facoetti, A., Lonciari, I., Carrozzi, M., Montico, M., Bravar, L., George, F., Pech-Georgel, C. and Ziegler, J.C. (2012) 'Extra-large letter spacing improves reading in dyslexia', *Proceedings of the National Academy of Sciences of the United States of America*, 109(28), pp. 11455-11459. Tersedia di: *https://doi.org/10.1073/pnas.1205566109* (Diakses: 24 Desember 2026).

## LAMPIRAN (SESUAI URUTAN SISTEMATIKA PROPOSAL PKM-PM 2026)

### Lampiran 1. Biodata Ketua dan Anggota, serta Dosen Pendamping

`[PLACEHOLDER LAMPIRAN 1: Lengkapi nama lengkap sesuai PDDIKTI, NIM, tempat/tanggal lahir, surel, nomor HP, riwayat penghargaan/kegiatan, dan pindai penuh tanda tangan basah Ketua (Sakti), 4 Anggota (Rafif, Pricilia, Afwa, Qiara), serta Dosen Pendamping sesuai format Lampiran 2 dan Lampiran 3 Pedoman PKM-PM 2026.]`

### Lampiran 2. Justifikasi Anggaran Kegiatan

| No | Jenis Pengeluaran | Volume | Harga Satuan (Rp) | Total (Rp) | Sumber Dana |
| :--- | :--- | :--- | ---: | ---: | :--- |
| **1** | **Bahan Habis Pakai** | | | | |
| 1.1 | Cetak Buku Fisik Pendamping Literasi QR (A5, warna, jilid spiral tebal) | 30 eks | 55.000 | 1.650.000 | Belmawa |
| 1.2 | Cetak & laminasi set kartu visual SPOK warna, bagan SIBI, & Rupiah | 3 set | 250.000 | 750.000 | Belmawa |
| 1.3 | Webcam USB Full HD 1080p (deteksi ejaan SIBI TV kelas) | 3 unit | 450.000 | 1.350.000 | Belmawa |
| 1.4 | Penyangga/tripod meja webcam kelas | 3 unit | 150.000 | 450.000 | Belmawa |
| 1.5 | Kabel HDMI 3 meter (laptop ke 3 TV kelas) | 3 buah | 100.000 | 300.000 | Belmawa |
| 1.6 | Adaptor USB-C ke HDMI | 2 buah | 100.000 | 200.000 | Belmawa |
| 1.7 | Kertas HVS A4 80 gsm (maks. 2 rim) | 2 rim | 65.000 | 130.000 | PT |
| 1.8 | ATK pendampingan (spidol, map arsip PPI, catatan tempel) | 1 paket | 470.000 | 470.000 | PT |
| 1.9 | Cetak lembar asesmen & kuesioner evaluasi mitra (pre/post) | 1 paket | 200.000 | 200.000 | PT |
| 1.10 | Plastik laminasi & stiker QR pelindung meja/dinding kelas | 1 paket | 200.000 | 200.000 | PT |
| | **SUBTOTAL 1** | | | **5.700.000** | |
| **2** | **Sewa dan Jasa** | | | | |
| 2.1 | Sewa nama domain khusus sekolah & pengelolaan DNS (6 bulan) | 1 paket | 250.000 | 250.000 | Belmawa |
| 2.2 | Jasa tata letak grafis & pracetak ilustrasi ramah disabilitas | 1 paket | 750.000 | 750.000 | Belmawa |
| 2.3 | Jasa penjilidan & penyuntingan naskah cetak mitra | 1 paket | 300.000 | 300.000 | PT |
| | **SUBTOTAL 2** | | | **1.300.000** | |
| **3** | **Transportasi Lokal** | | | | |
| 3.1 | Transportasi lokal tim (5 orang) pendampingan mingguan ke SLB | 12 kali | 100.000 | 1.200.000 | Belmawa |
| 3.2 | Transportasi lokal survei awal, distribusi cetak, & evaluasi akhir | 4 kali | 100.000 | 400.000 | PT |
| | **SUBTOTAL 3** | | | **1.600.000** | |
| **4** | **Lain-lain** | | | | |
| 4.1 | Iklan berbayar Instagram `@langkah.inklusi` (23 Mei, 20 Jun, 8 Agu 2026) | 3 periode | 150.000 | 450.000 | Belmawa |
| 4.2 | Cetak Buku Pedoman Mitra (A5, warna, jilid laminasi) | 10 eks | 45.000 | 450.000 | Belmawa |
| 4.3 | Kuota internet tim (Bulan 1-2, maks. Rp100.000/bulan/tim) | 2 bulan | 100.000 | 200.000 | Belmawa |
| 4.4 | Kuota internet tim (Bulan 3-4, maks. Rp100.000/bulan/tim) | 2 bulan | 100.000 | 200.000 | PT |
| 4.5 | Materai pernyataan mitra, cetak surat kerjasama, & lembar presensi | 1 paket | 100.000 | 100.000 | PT |
| | **SUBTOTAL 4** | | | **1.400.000** | |
| | **GRAND TOTAL** | | | **10.000.000** | |

### Lampiran 3. Susunan Tim Pengusul dan Pembagian Tugas

| No | Nama / NIM | Program Studi | Bidang Ilmu | Alokasi Waktu (jam/minggu) | Uraian Tugas |
| :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | Sakti `[LENGKAPI NAMA & NIM]` (Ketua) | Teknik Informatika | Ilmu Komputer | 10 | Koordinasi tim, komunikasi dosen pendamping dan Kepala SLB B-C Sumber Budi, manajemen operasional pendampingan luring |
| 2 | Rafif `[LENGKAPI NAMA & NIM]` | Teknik Informatika | Ilmu Komputer | 12 | Manajemen proyek, arsitektur dan pengembangan penuh Hub Literasi PWA luring (TTS lokal, SIBI, telemetri PPI), pelatihan teknis guru |
| 3 | Pricilia `[LENGKAPI NAMA & NIM]` | Public Relations (Ilmu Komunikasi) | Ilmu Komunikasi | 8 | Penyusunan dan perancangan tata letak Buku Fisik Pendamping QR dan Buku Pedoman Mitra, pendampingan belajar luring |
| 4 | Afwa `[LENGKAPI NAMA & NIM]` | Public Relations (Ilmu Komunikasi) | Ilmu Komunikasi | 8 | Pendampingan belajar luring, pengelolaan kuesioner 1-5 mitra, administrasi logbook, dan distribusi media cetak |
| 5 | Qiara `[LENGKAPI NAMA & NIM]` | Broadcasting (Ilmu Komunikasi) | Ilmu Komunikasi | 8 | Pengelolaan media sosial `@langkah.inklusi`, produksi konten edukasi foto/video, dan eksekusi iklan berbayar jadwal wajib |

### Lampiran 4. Surat Pernyataan Ketua Tim Pengusul

`[PLACEHOLDER LAMPIRAN 4: Surat Pernyataan Ketua Tim Pengusul sesuai format resmi Lampiran 6 Pedoman PKM-PM 2026 bermaterai Rp10.000 dengan tanda tangan basah Ketua (Sakti) dan pindai penuh satu halaman.]`

### Lampiran 5. Surat Pernyataan Kesediaan Bekerja Sama dari Mitra

`[PLACEHOLDER LAMPIRAN 5: Formulir Surat Pernyataan Kesediaan Bekerja Sama dari Mitra sesuai format resmi Lampiran 7 Pedoman PKM-PM 2026 ditandatangani oleh Kepala Sekolah/Pimpinan SLB B-C Sumber Budi (stempel opsional sesuai panduan, pindai penuh satu halaman).]`

### Lampiran 6. Denah Detail Lokasi Mitra Program

`[GAMBAR LAMPIRAN 6: Tangkapan layar Google Maps rute dari Universitas Mercu Buana (Jl. Meruya Selatan No. 1, Kembangan, Jakarta Barat 11650) menuju SLB B-C Sumber Budi (Jl. Inpres III No. 15, Petukangan Selatan, Pesanggrahan, Jakarta Selatan) yang memperlihatkan jarak 3,2 km (rute terdekat) / 6,6 km (11 menit berkendara via Jl. Joglo Raya), jauh di bawah batas maksimum 200 km.]`

### Lampiran 7. Hasil Uji Periksa Similaritas Proposal

`[PLACEHOLDER LAMPIRAN 7: Tangkapan layar hasil uji periksa similaritas (Turnitin/iThenticate) khusus bagian inti proposal (Bab 1 Pendahuluan sampai dengan Daftar Pustaka) dengan indeks similaritas maksimum 25%.]`
