> [!WARNING]
> **DRAF EKSPERIMENTAL BUKU PEDOMAN MITRA (NON-KANONIKAL).**
> Dokumen ini adalah draf luaran wajib Buku Pedoman Mitra PKM-PM 2026 untuk SLB B-C Sumber Budi.
> Sebagian informasi operasional lapangan dapat berubah setelah validasi akhir bersama pihak sekolah.
> Agen atau pengembang tidak boleh menjadikan berkas ini sebagai sumber kebenaran teknis kode; selalu verifikasi rute, pintasan, dan skema data pada kode aktual serta `docs/content-maintenance.md`.

# BUKU PEDOMAN MITRA LANGKAH INKLUSI: PANDUAN OPERASIONAL DAN PEMELIHARAAN HUB LITERASI VISUAL SLB B-C SUMBER BUDI

**Spesifikasi Tata Letak Cetak (Untuk Konversi DOCX/Canva/InDesign):**
Ukuran Kertas: A5 (14,8 x 21 cm) atau B5 (17,6 x 25 cm), cetak berwarna, jilid laminasi doff.
Fon Utama: Lexend (ukuran minimal 11 pt untuk isi, spasi 1,3) agar nyaman dibaca oleh guru senior maupun orang tua.
Sifat Dokumen: Panduan operasional praktis (*Standard Operating Procedure*), bukan laporan kegiatan.

`[GAMBAR SAMPUL: Ilustrasi sampul depan A5/B5 dengan logo Universitas Mercu Buana, identitas SLB B-C Sumber Budi, judul Buku Pedoman Mitra, dan pratinjau ringkas antarmuka Hub Literasi.]`

## 1. Deskripsi Masalah Mitra (SLB B-C Sumber Budi)

SLB B-C Sumber Budi (NPSN 20103058, Akreditasi A) melayani peserta didik Tunarungu (Tipe B) dan Tunagrahita (Tipe C) di Petukangan Selatan, Pesanggrahan, Jakarta Selatan.
Sekolah memiliki 3 unit televisi kelas yang siap pakai, namun belum memiliki media latihan literasi digital khusus layar besar yang mudah dioperasikan tanpa koneksi internet stabil.

Di dalam kelas, peserta didik Tunarungu yang terbiasa berkomunikasi dengan BISINDO membutuhkan latihan terstruktur untuk menguasai bahasa Indonesia tulis baku, terutama susunan kalimat SPOK, kata berimbuhan (`meN-`, `ber-`, `di-`, `peN-`), ejaan EYD, serta kata fungsi (`di`, `ke`, `dari`, `karena`, `sebelum`, `sesudah`, `untuk`, `tetapi`).
Sementara itu, peserta didik Tunagrahita memerlukan tampilan yang tenang, huruf berjarak lega agar tidak melelahkan mata, latihan bertahap dari benda konkret, serta bantuan suara bacakan opsional untuk mengurangi kelelahan membaca.

## 2. Solusi yang Diberikan: Ekosistem Belajar Hibrida

Program PKM-PM **Langkah Inklusi** menghadirkan dua perangkat yang saling melengkapi dan bebas biaya langganan bulanan:
1. **Hub Literasi Visual Luring (`https://slbbc.rafifmsn.com`):** Aplikasi web statis (*Progressive Web App*) berisi profil sekolah, informasi SPMB Gratis, tiga modul latihan adaptif berjenjang **Level 1 (Dasar), Level 2 (Menengah), dan Level 3 (Lanjut)**, serta halaman **Rekap & Ekspor PPI** di `/belajar/rekap`.
2. **Buku Fisik Pendamping berkode QR:** Buku latihan cetak ringkas berisi pemanasan visual konkret (kartu SPOK warna, bagan 26 huruf SIBI, pecahan uang Rupiah) yang setiap topiknya memuat kode QR menuju latihan digital yang sesuai.

| Modul Latihan | Alamat Rute | Cakupan Utama | Fitur Bantu Utama |
| :--- | :--- | :--- | :--- |
| Bahasa Indonesia | `/belajar/bahasa` | Ejaan konkret, Rakit Imbuhan, Susun SPOK, Detektif EYD & Kata Fungsi, Kosakata, Bacaan Fungsional | 582 simbol Mulberry AAC, warna slot SPOK, kamera ejaan SIBI 24 huruf statis, tombol `Bacakan` |
| Numerasi Dasar | `/belajar/numerasi` | Bilangan & Hitung, Uang & Belanja Rupiah, Ukur & Waktu (jam analog), Bentuk & Data | Ilustrasi konkret vektor langsung di layar, tombol `Bacakan` |
| Pengetahuan Umum | `/belajar/pengetahuan` | Tubuh & Pancaindra, Alam/IPAS, Sosial/IPS, Keselamatan & Urutkan Langkah (*Task Analysis*) | Klasifikasi dua kelompok, susun 4 langkah kemandirian, tombol `Bacakan` |
| Rekap & Arsip PPI | `/belajar/rekap` | Ringkasan skor lokal, grafik perkembangan, filter tanggal dan nama siswa | Ekspor `.xlsx` (Excel), `.csv`, dan cetak PDF |

`[GAMBAR 2.1: Tangkapan layar halaman utama Hub Literasi (/belajar) menampilkan tiga kartu modul utama dan tautan Rekap Latihan Guru.]`

## 3. SOP Penggunaan di Ruang Kelas (TV Kelas dan Laptop)

### 3.1 Persiapan Perangkat (2 Menit Sebelum Kelas)

1. Sambungkan kabel HDMI dari laptop guru ke salah satu dari 3 unit televisi kelas, lalu pilih saluran input **HDMI** pada remote televisi.
2. Buka peramban (Chrome, Edge, atau Brave) dan akses `https://slbbc.rafifmsn.com/belajar`.
3. Tekan tombol `F11` di papan ketik (atau klik tombol **Layar Penuh** di pojok atas modul) agar layar televisi bersih dan seluruh perhatian siswa tertuju pada soal.
4. Tidak perlu login atau membuat akun siswa agar waktu belajar pada sesi singkat (07.00-09.30 atau 10.00-12.00) dapat dimanfaatkan sepenuhnya.

### 3.2 Memilih Level Kemampuan dan Topik

Sistem tidak membatasi siswa berdasarkan nomor kelas kaku, melainkan berdasarkan kemampuan aktual hasil observasi guru:
1. **Level 1 (Dasar):** Cocok untuk siswa pemula, siswa Tunagrahita (Tipe C), atau pengenalan awal kosakata konkret, hitung 1-18, uang dasar, dan bina diri.
2. **Level 2 (Menengah):** Cocok untuk mayoritas siswa Tunarungu (Tipe B) jenjang SDLB guna melatih imbuhan, kalimat SPOK 4 slot, EYD dasar, penjumlahan Rupiah, dan jam analog.
3. **Level 3 (Lanjut):** Cocok untuk siswa SMPLB/SMALB guna melatih kalimat pasif (`di-`), ketikan imbuhan, bacaan fungsional, perkalian/pembagian, uang kembalian/diskon, dan literasi keselamatan digital.

`[GAMBAR 3.1: Tangkapan layar gerbang awal modul (tanpa header/footer web) yang memperlihatkan pilihan Level 1-3 dan pratinjau visual topik latihan.]`

### 3.3 Pintasan Papan Ketik untuk Guru di Depan TV

Guru dapat mengendalikan latihan dari laptop tanpa sering menggeser kursor mouse:

| Tombol Papan Ketik | Fungsi di Layar Latihan |
| :--- | :--- |
| `1`, `2`, `3`, `4` | Memilih opsi jawaban A, B, C, atau D pada soal pilihan ganda |
| `Enter` | Memeriksa jawaban atau lanjut ke soal berikutnya |
| `Ctrl + H` | Menampilkan petunjuk (*hint*) visual saat siswa kesulitan |
| `Ctrl + K` | Menyalakan atau mematikan kamera ejaan SIBI (khusus soal ketikan Bahasa Indonesia) |
| `F11` | Masuk atau keluar dari mode layar penuh televisi |

### 3.4 Panduan Tombol Suara `Bacakan` (Khususnya untuk Tipe C)

1. Secara bawaan, aplikasi selalu **diam (senyap)** agar tidak menimbulkan suara yang mengganggu kelas Tunarungu (Tipe B).
2. Jika guru mendampingi siswa Tunagrahita (Tipe C) atau siswa yang membutuhkan bantuan dengar, klik tombol **`Bacakan`** pada kartu soal.
3. Suara berbahasa Indonesia ditenagai model lokal (*Piper Q8*).
   Pada klik pertama saat perangkat terhubung ke internet, berkas suara sekitar 16 MB akan diunduh otomatis dan tersimpan permanen di *cache* peramban; klik berikutnya langsung berbunyi meskipun internet dimatikan.
4. Tombol `Bacakan` dirancang aman dari bocoran jawaban (*spoiler-safe*): pada soal ejaan huruf hilang, sistem hanya membacakan perintah dan petunjuk tanpa membocorkan ejaan huruf yang sedang diuji.

`[GAMBAR 3.2: Tangkapan layar potongan kartu soal (tanpa header/footer web) dengan penanda panah ke tombol Bacakan, tombol Petunjuk, dan kode warna slot SPOK.]`

### 3.5 Panduan Mode Kamera Ejaan SIBI (Opsional)

1. Mode kamera SIBI hanya tersedia pada soal ketikan ejaan kata di modul **Bahasa Indonesia** sebagai latihan ejaan jari tambahan bagi siswa maupun keluarga di rumah.
2. Pasang webcam USB pada penyangga meja menghadap siswa dengan pencahayaan ruang kelas yang cukup (hindari membelakangi jendela terang).
3. Klik tombol **Kamera SIBI** (atau tekan `Ctrl + K`) lalu izinkan akses kamera pada peramban.
4. Deteksi kamera mengenali **24 huruf statis (`A`-`I` dan `K`-`Y`)** secara lokal di perangkat tanpa mengirim video ke server mana pun.
5. Untuk huruf dinamis **`J`** dan **`Z`** yang memerlukan gerakan tangan, klik tombol huruf `J`/`Z` di layar atau ketik langsung melalui papan ketik agar akurasi kelas tetap stabil.

`[GAMBAR 3.3: Tangkapan layar mode kamera SIBI aktif menampilkan kerangka 21 titik sendi tangan dan indikator huruf yang terdeteksi.]`

## 4. SOP Pemasangan Aplikasi Luring (PWA) di HP Guru dan Orang Tua

Agar latihan dapat dibuka di rumah atau di ruang kelas tanpa kuota internet, pasang aplikasi sekali saja saat tersambung Wi-Fi sekolah:
1. Buka `https://slbbc.rafifmsn.com/belajar` menggunakan **Google Chrome** di ponsel Android atau **Chrome/Edge** di laptop Windows.
2. Tunggu sekitar 5 detik hingga aplikasi selesai menyimpan aset dasar di latar belakang.
3. Di ponsel Android: ketuk ikon **titik tiga** di pojok kanan atas Chrome, lalu pilih **Tambahkan ke layar utama** (*Install App / Add to Home Screen*).
4. Di laptop Windows: klik ikon **pasang aplikasi** (monitor dengan panah bawah) pada bilah alamat kanan Chrome/Edge, lalu klik **Instal**.
5. *Langkah Opsional Khusus Suara Luring:* Buka satu soal apa saja saat masih tersambung internet, lalu klik tombol **`Bacakan`** satu kali sampai suara selesai keluar agar berkas suara bahasa Indonesia ikut tersimpan luring.
6. Saat perangkat kembali terhubung ke internet di kemudian hari, aplikasi akan memperbarui dirinya secara otomatis di latar belakang tanpa perlu dipasang ulang.

## 5. SOP Rekap Evaluasi Belajar dan Arsip PPI

Setiap ronde latihan yang diselesaikan otomatis tercatat secara privat pada memori lokal peramban perangkat tersebut (tidak dikirim ke server eksternal).

### 5.1 Mencatat Nama Siswa di Akhir Sesi (Opsional)

1. Setelah siswa menyelesaikan ronde, halaman ringkasan menampilkan skor, persentase akurasi, dan waktu rata-rata.
2. Jika guru ingin menyimpan hasil tersebut untuk dokumentasi **Program Pembelajaran Individual (PPI)**, ketik nama siswa pada kolom input nama lalu klik **Simpan Nama**.
3. Jika latihan dilakukan secara klasikal di televisi kelas tanpa menarget satu siswa tertentu, biarkan kolom nama kosong (sesi tetap tersimpan sebagai sesi anonim).
4. Klik **Cetak / PDF** apabila guru ingin langsung mencetak atau menyimpan lembar hasil sesi tersebut.

`[GAMBAR 5.1: Tangkapan layar kartu ringkasan akhir sesi yang memperlihatkan kolom nama siswa opsional, tombol Simpan Nama, dan tombol Cetak / PDF.]`

### 5.2 Memfilter dan Mengekspor Rekap di `/belajar/rekap`

1. Buka halaman **`https://slbbc.rafifmsn.com/belajar/rekap`** (dapat diakses dari bagian bawah halaman utama `/belajar`).
2. Gunakan filter **Tanggal Mulai**, **Tanggal Akhir** (boleh diisi salah satu saja atau dikosongkan untuk seluruh riwayat), serta filter **Nama Siswa** (`Semua Sesi`, `Dengan Nama`, `Tanpa Nama`, atau nama siswa tertentu).
3. Amati grafik tren perkembangan akurasi serta ringkasan per modul untuk membandingkan kondisi awal (*baseline*) dan hasil beberapa minggu setelah pendampingan.
4. Klik **Unduh Excel (.xlsx)** untuk langsung membuka tabel di Microsoft Excel, atau **Unduh CSV (.csv)** untuk pengolahan data lanjutan.
5. Gunakan tombol **Halaman Sebelumnya / Berikutnya** (25 sesi per halaman) jika data riwayat sudah banyak.

`[GAMBAR 5.2: Tangkapan layar halaman Rekap Latihan Guru (/belajar/rekap) menampilkan bar filter tanggal/nama, grafik tren SVG, dan tombol ekspor Excel/CSV.]`

## 6. SOP Perawatan dan Pemeliharaan Mandiri Data Sekolah

Seluruh data sekolah yang dapat berubah dari tahun ke tahun (jumlah siswa aktif, jumlah guru, masa berlaku Akreditasi, kuota Sekolah Swasta Gratis DKI, kontak WhatsApp, serta jadwal belajar) dipusatkan dalam satu berkas agar sekolah tidak perlu mengubah kode tampilan.

### 6.1 Mengubah Data Teks dan Angka Sekolah

1. Buka folder proyek situs pada komputer pengelola sekolah (Windows/Linux dengan Node.js terpasang).
2. Buka berkas **`src/data/school.json`** menggunakan Notepad atau VS Code.
3. Ubah nilai yang diperlukan (misalnya angka pada `statCards`, `academicYear`, `freeSchoolQuota`, atau `whatsappDisplay`) tanpa menghapus tanda kutip maupun koma pemisah JSON.
4. Simpan berkas.

### 6.2 Mengganti Foto Sekolah

Untuk mengganti foto kegiatan tanpa menyentuh kode, cukup timpa berkas foto di folder **`src/assets/photos/`** dengan **nama berkas persis sama**:
- `hero-group.png` : Foto utama di bagian atas halaman Beranda.
- `students-card.png` : Foto kegiatan siswa pada bagian layanan sekolah.
- `school-entrance.png` : Foto gerbang depan dan papan nama sekolah pada bagian lokasi.

### 6.3 Memublikasikan Perubahan ke Internet

1. Buka terminal (Command Prompt / PowerShell) di folder proyek.
2. Jalankan perintah berikut secara berurutan:
   `pnpm build`
   `npx wrangler deploy`
3. Pada pemakaian pertama di komputer baru, jalankan `npx wrangler login` dan masuk menggunakan akun Cloudflare resmi pengelola sekolah.
4. Tunggu hingga muncul alamat situs aktif (`https://slbbc.rafifmsn.com`), lalu cek pembaruan di peramban.

## 7. Panduan Penanganan Kendala Umum (*Troubleshooting*)

| Kendala yang Muncul | Penyebab Paling Umum | Langkah Penyelesaian Cepat |
| :--- | :--- | :--- |
| Layar laptop tidak tampil di TV kelas | Saluran input TV belum di HDMI atau mode layar Windows belum digandakan | Tekan tombol `Windows + P` di laptop, pilih **Duplicate**, lalu pastikan remote TV berada pada **HDMI 1/2** |
| Tombol `Bacakan` tidak bersuara saat offline | Model suara belum pernah diunduh saat online, atau volume TV/laptop masih bisu | Sambungkan internet sekali, klik `Bacakan` hingga suara keluar, dan cek ikon suara pada laptop/TV |
| Kamera SIBI tidak muncul | Izin kamera diblokir peramban atau kabel webcam longgar | Klik ikon gembok/kamera di sebelah alamat web, pilih **Izinkan Kamera**, lalu muat ulang halaman |
| Data rekap di `/belajar/rekap` tidak terlihat di perangkat lain | Data telemetri disimpan privat di memori lokal tiap perangkat (tanpa server) | Ekspor `.xlsx` dari laptop kelas masing-masing, lalu gabungkan arsipnya per bulan |
| Kode QR di Buku Fisik tidak langsung membuka latihan | Kamera ponsel tidak terhubung internet dan PWA belum pernah dibuka sebelumnya | Buka `slbbc.rafifmsn.com/belajar` sekali saat ada Wi-Fi sekolah agar *Service Worker* aktif, setelah itu seluruh QR berjalan luring |

## 8. Kontak Lanjutan dan Kanal Pendampingan

Apabila pihak SLB B-C Sumber Budi membutuhkan bantuan teknis, pembaruan bank soal, atau pelatihan lanjutan bagi guru baru, silakan menghubungi kanal resmi berikut:

- **Laman Web Resmi:** `https://slbbc.rafifmsn.com`
- **Media Sosial Program:** Instagram `@langkah.inklusi`
- **Kontak Mitra (SLB B-C Sumber Budi):** Jl. Inpres III No. 15, Petukangan Selatan, Pesanggrahan, Jakarta Selatan | Telp. (021) 7341849 | WhatsApp 0818-0797-3565 | Surel `slbbcsumberbudi@gmail.com`
- **Tim Pengabdian Masyarakat Universitas Mercu Buana:** `[LENGKAPI NOMOR WHATSAPP KETUA TIM (SAKTI) DAN KONTAK TEKNIS (RAFIF) SEBELUM CETAK FINAL]`
