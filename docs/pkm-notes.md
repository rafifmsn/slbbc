# PKM-PM Notes & Future Deliverables Parking Lot

> [!NOTE]
> These notes are contextual scaffolding for future PKM-PM deliverables (proposal report, physical companion book, and *Buku Pedoman Mitra*).
> They are not rigid engineering specifications; if any detail here diverges from the repository code or `src/data/school.json`, always trust the live code and JSON data.

## 1. Pedagogical Positioning & Grounding Notes

* **Primary target (Type B - Tunarungu):** Focuses on the written standard Indonesian gap caused by BISINDO-to-Indonesian transfer (word order, omitted affixes, non-standard spelling, and function words like `di`, `ke`, `dari`, `karena`, `sebelum`, `sesudah`, `untuk`, `tetapi`).
* **Secondary inclusive support (Type C - Tunagrahita):** Supported through `Level 1` concrete recognition, functional numeracy, 4-step Task Analysis, self-hosted Lexend typography (reduced visual crowding and cognitive load), and on-demand click-to-speak Indonesian neural TTS (`okasi/piper-indonesian-news-tts-onnx-q8`, cached offline on first use so no OS voice pack is needed) to reduce reading fatigue without disrupting silent Type B TV sessions.
* **SIBI positioning:** Companion fingerspelling drill for word spelling (usable by students, parents, and family members); 24 static letters (`A`-`I`, `K`-`Y`) with keyboard fallback for dynamic `J` and `Z` matching standard static MediaPipe/ASL pipelines.
* **Field interview rubric:** Existing interview questions are for establishing baseline partner conditions (*latar belakang* / Bab 1-2) and collecting anonymous writing error samples, outside the website implementation scope.

## 2. Baseline vs. Post-Program Telemetry Protocol

* All 3 modules automatically record compact local session entries in `localStorage` (`slbbc:v1:telemetry`) with date, module, level, score, accuracy, hints used, skipped count, and average response time per question.
* **PKM-PM evaluation flow:** Run baseline rounds in Week 1, continue weekly classroom practice, and compare date ranges on `/belajar/rekap` (exporting `.xlsx` or `.csv` filtered by date range and/or student name).
* **PPI (*Program Pembelajaran Individual*) support:** Starting a session requires zero login or upfront name entry; teachers who need individual PPI documentation can optionally enter a student name at the end of a round on `SessionSummaryCard` and print/save PDF or bulk-export by name from `/belajar/rekap`.

## 3. Physical Companion Book Ideas (Future Work)

* **Structure concept:** Short printed introductory examples or tactile/visual warm-up exercises followed by a scannable QR code that opens the matching interactive drill online or offline.
* **Reference pages:** Include a clear printed SIBI 26-letter reference chart (highlighting static letters vs. motion arrows for `J` and `Z`), color-coded SPOK slot legend (Blue = Subjek, Purple = Predikat, Orange = Objek, Green = Keterangan), and Rupiah denomination guide.
* **QR mapping:** Use the short URL schema documented in [docs/learning-hub-curriculum.md](learning-hub-curriculum.md) (e.g., `/belajar/bahasa?l=1&m=spok&go=1`, `/belajar/numerasi?l=1&t=uang&go=1`, `/belajar/pengetahuan?l=1&t=keselamatan&go=1`).

## 4. Buku Pedoman Mitra Outline (Future Deliverable)

1. **Gambaran Umum Platform:** Tujuan media belajar visual untuk Tipe B & Tipe C serta arsitektur offline-first tanpa biaya server bulanan.
2. **SOP Penggunaan di Kelas (TV & Laptop):** Cara menyambungkan laptop/HP ke 3 TV kelas, memilih Level 1-3 berdasarkan kemampuan aktual anak, menggunakan shortcut keyboard (`1-4`, `Enter`, `Ctrl+H`, `Ctrl+K`), mode layar penuh, tombol `Bacakan` (TTS), dan kamera SIBI opsional.
3. **Panduan Pemasangan PWA Offline:** Langkah instalasi "Tambahkan ke Layar Utama" di Android/Windows untuk guru dan orang tua di rumah, plus klik `Bacakan` sekali saat online agar model suara Piper tersimpan permanen di cache offline.
4. **Panduan Rekap & Arsip PPI:** Cara mencatat nama siswa opsional di akhir sesi, membuka `/belajar/rekap`, memfilter tanggal/nama, membaca grafik tren, dan mengekspor `.xlsx` / `.csv` / cetak PDF.
5. **Pemeliharaan Mandiri Data Sekolah:** Ringkasan dari [docs/content-maintenance.md](content-maintenance.md) untuk memperbarui `src/data/school.json`, mengganti foto di `src/assets/photos/`, dan menjalankan `pnpm build && npx wrangler deploy`.
