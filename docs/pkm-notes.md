# PKM-PM Notes & Future Deliverables Parking Lot

> [!NOTE]
> These notes are contextual scaffolding for future PKM-PM deliverables (proposal report, physical companion book, and *Buku Pedoman Mitra*).
> They are not rigid engineering specifications; if any detail here diverges from the repository code or `src/data/school.json`, always trust the live code and JSON data.

## 1. Pedagogical Positioning & Grounding Notes

* **Primary target (Type B - Tunarungu):** Focuses on the written standard Indonesian gap caused by BISINDO-to-Indonesian transfer (word order, omitted affixes, non-standard spelling, and function words like `di`, `ke`, `dari`, `karena`, `sebelum`, `sesudah`, `untuk`, `tetapi`).
* **Secondary inclusive support (Type C - Tunagrahita):** Supported through `Level 1` concrete recognition, functional numeracy, 4-step Task Analysis, self-hosted Lexend typography (reduced visual crowding and cognitive load), and on-demand click-to-speak Indonesian neural TTS (`okasi/piper-indonesian-news-tts-onnx-q8`, cached offline on first use so no OS voice pack is needed) to reduce reading fatigue without disrupting silent Type B TV sessions.
* **SIBI positioning:** Companion fingerspelling drill for word spelling (usable by students, parents, and family members); 24 static letters (`A`-`I`, `K`-`Y`) with keyboard fallback for dynamic `J` and `Z` matching standard static MediaPipe/ASL pipelines.
* **Field interview rubric:** Existing interview questions are for establishing baseline partner conditions (*latar belakang* / Bab 1-2) and collecting anonymous writing error samples, outside the website implementation scope.

## 2. Three-Schema PKM-PM Evaluation Protocol

Program impact is evaluated across three complementary schemas plus supporting classroom adoption metrics:

1. **Schema 1 - Local Session Telemetry (Baseline vs. Post-Program):** All 3 modules automatically record compact local session entries in `localStorage` (`slbbc:v1:telemetry`) with date, module, level, score, accuracy, hints used, skipped count, and average response time per question. Teachers and the team run baseline rounds in Week 1, continue weekly classroom practice, and compare date ranges on `/belajar/rekap` (exporting `.xlsx` or `.csv` filtered by date range and/or student name).
2. **Schema 2 - Partner & Teacher Questionnaire (1-5 Likert Scale, Pre vs. Post):** Structured 1-5 scale survey administered to SLB B-C Sumber Budi teachers before the initial workshop and again weeks after guided implementation to measure ease of use, classroom TV confidence, curriculum fit, perceived student engagement, and PPI documentation usefulness.
3. **Schema 3 - Student Aggregate Performance (Pre vs. Post) & Behavioral Metrics:** Aggregate pre- vs. post-program accuracy and mastery scores across Bahasa Indonesia (SPOK, affixes, EYD/function words), Numerasi Dasar, and Pengetahuan Umum for the core participant cohort, complemented by supporting indicators: hint-usage reduction, skipped-question reduction, average response time stability, offline PWA installation count among teachers/parents, and repeat weekly session frequency.
4. **PPI (*Program Pembelajaran Individual*) Support:** Starting a session requires zero login or upfront name entry; teachers who need individual PPI documentation can optionally enter a student name at the end of a round on `SessionSummaryCard` and print/save PDF or bulk-export by name from `/belajar/rekap`.

## 3. Experimental Drafts Workspace (`docs/pkm-drafts/`)

Working drafts for the three PKM-PM 2026 writing deliverables live in `docs/pkm-drafts/` (each marked with an experimental non-canonical banner so code remains the single source of truth):

* `docs/pkm-drafts/proposal-pkm-pm-2026.md`: Proposal PKM-PM 2026 (Bab 1-4, verified 15-source Harvard UCD bibliography, and Lampiran templates).
* `docs/pkm-drafts/buku-pedoman-mitra.md`: Mandatory operational SOP manual for SLB B-C Sumber Budi teachers and school maintainers.
* `docs/pkm-drafts/buku-fisik-pendamping.md`: 16-page A5/B5 printed companion workbook linking visual warm-ups directly to the QR URL schema.

## 4. Physical Companion Book Notes

* **Structure concept:** Short printed introductory examples or tactile/visual warm-up exercises followed by a scannable QR code that opens the matching interactive drill online or offline.
* **Reference pages:** Include a clear printed SIBI 26-letter reference chart (highlighting static letters vs. motion arrows for `J` and `Z`), color-coded SPOK slot legend (Blue = Subjek, Purple = Predikat, Orange = Objek, Green = Keterangan), and Rupiah denomination guide.
* **QR mapping:** Use the short URL schema documented in [docs/learning-hub-curriculum.md](learning-hub-curriculum.md) (e.g., `/belajar/bahasa?l=1&m=spok&go=1`, `/belajar/numerasi?l=1&t=uang&go=1`, `/belajar/pengetahuan?l=1&t=keselamatan&go=1`).

## 5. Buku Pedoman Mitra Outline (Synced to `docs/pkm-drafts/buku-pedoman-mitra.md`)

1. **Gambaran Umum Platform:** Tujuan media belajar visual untuk Tipe B & Tipe C serta arsitektur offline-first tanpa biaya server bulanan.
2. **SOP Penggunaan di Kelas (TV & Laptop):** Cara menyambungkan laptop/HP ke 3 TV kelas, memilih Level 1-3 berdasarkan kemampuan aktual anak, menggunakan shortcut keyboard (`1-4`, `Enter`, `Ctrl+H`, `Ctrl+K`), mode layar penuh, tombol `Bacakan` (TTS), dan kamera SIBI opsional.
3. **Panduan Pemasangan PWA Offline:** Langkah instalasi "Tambahkan ke Layar Utama" di Android/Windows untuk guru dan orang tua di rumah, plus klik `Bacakan` sekali saat online agar model suara Piper tersimpan permanen di cache offline.
4. **Panduan Rekap & Arsip PPI:** Cara mencatat nama siswa opsional di akhir sesi, membuka `/belajar/rekap`, memfilter tanggal/nama, membaca grafik tren, dan mengekspor `.xlsx` / `.csv` / cetak PDF.
5. **Pemeliharaan Mandiri Data Sekolah:** Ringkasan dari [docs/content-maintenance.md](content-maintenance.md) untuk memperbarui `src/data/school.json`, mengganti foto di `src/assets/photos/`, dan menjalankan `pnpm build && npx wrangler deploy`.
