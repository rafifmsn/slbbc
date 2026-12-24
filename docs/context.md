# Canonical Project Context (SLB B-C Sumber Budi)

This file consolidates verified school data, field constraints, visual direction, PKM-PM 2026 rules, and ML dataset references into one source of truth.
If any prose summary in `docs/` ever differs from live code or `src/data/school.json`, treat the repository code and JSON data as authoritative.

## 1. Partner School Profile (Verified Kemendikdasmen 2026/2027)

* Official name: SLB B-C SUMBER BUDI (Type B: Tunarungu / deaf, Type C: Tunagrahita / intellectual disability).
* NPSN: `20103058` (do not confuse with SLB C Asih Budi II `20109285` or SLB BC Nurasih `20103056`).
* Status and accreditation: Private (Swasta), **Akreditasi A** (SK `599/BAN-PDM/SK/2025`, valid 19 Dec 2025 to 31 Dec 2030, upgraded from C in 2020).
* Foundation: Yayasan Pembinaan SLB (PSLB) Sumber Budi.
* Free school status: Official recipient of **Program Sekolah Swasta Gratis DKI Jakarta 2026/2027** (Kepgub DKI Jakarta No. 312 Tahun 2026, quota 116 students) and active PIP recipient.
* Address: Jl. Inpres III No. 15, RT 14/RW 02, Kel. Petukangan Selatan, Kec. Pesanggrahan, Kota Adm. Jakarta Selatan, DKI Jakarta (`-6.243, 106.7488`).
* Contact: Office phone `(021) 7341849`, mobile/WhatsApp `0818-0797-3565`, email `slbbcsumberbudi@gmail.com`.
* Curriculum and schedule: Kurikulum SMLB Merdeka, morning 5-day school week.
* Students: 82 active students (43 male, 39 female) across 14 classes (avg 6 students/class).
* Grade distribution: SDLB grades 1-6 (64 students: G1=12, G2=6, G3=6, G4=18, G5=15, G6=7), SMPLB grades 7-9 (15 students: G7=7, G8=3, G9=5), SMALB grades 10-11 (3 students: G10=1, G11=2).
* Teachers: 10 teachers (90% S1+, 60% certified, 40% PNS/DPK); **6 out of 10 teachers are over age 55** (only 1 is under 35).
* Facilities: 13 classrooms, 2 computer labs (listed as *rusak sedang*, 0 school-owned PCs in Dapodik), 3 libraries, dedicated internet, 2,200 VA PLN power.

Last updated: December 2026

## 2. Field Survey Constraints and Pedagogical Scope

* Renovation and short shifts: The school is undergoing renovation, splitting learning into two short morning shifts (07:00-09:30 and 10:00-12:00).
* Program schedule: Weekly Friday sessions for 3 to 4 months starting February.
* Classroom hardware: The school owns **3 working large TVs/monitors** (1 used daily, 2 new) that can connect to a laptop or mirrored phone.
* Primary audience (Type B - Tunarungu): Students whose primary barrier is hearing and written standard Indonesian (not motor), using BISINDO in daily communication and needing structured practice on SPOK, affixes (*imbuhan*), EYD/*kata baku*, function words (`di`, `ke`, `dari`, `karena`, `sebelum`, `sesudah`, `untuk`, `tetapi`), and functional reading.
* Secondary inclusive support (Type C - Tunagrahita): Students with intellectual/cognitive barriers (often paired with fine motor coordination needs) supported through `Level 1` concrete recognition, functional numeracy, 4-step Task Analysis (*Urutkan Langkah*), Lexend typography, and on-demand click-to-speak Indonesian TTS to reduce reading fatigue.
* SIBI scope: Optional fingerspelling drill for word spelling (also helpful for parents and family members), not a replacement for BISINDO; camera detection stays strictly in Bahasa Indonesia text-input questions.
* Non-negotiable visual rule from teachers: All learning imagery must be concrete and clear, avoiding abstract shapes or confusing cartoons.

## 3. Design Taste and Asset Map

* Typography: Self-hosted variable **Lexend** (`public/fonts/lexend-variable.ttf`, SIL OFL) selected to reduce visual crowding and cognitive load for developing readers while staying 100% offline.
* Visual aesthetic: Expressive, warm, playful editorial style with playful geometric SVG mascots on landing/chrome and strictly concrete visuals (Mulberry AAC SVGs and parametric math SVGs) inside exercises.
* Tactile controls: Elevated tactile buttons with crisp bottom border lip, press-down active state, large touch/click targets, and full keyboard shortcuts.
* Verified school photos in `src/assets/photos/`:
  * `hero-group.png` (and `hero-group-alt.png`): Students and teachers gathered in front of the school (primary hero cover).
  * `students-card.png`: Four students in turquoise uniforms smiling and posing (secondary card / SVG-masked feature photo).
  * `school-entrance.png`: Front gate and official signboard showing `SLB B-C SUMBER BUDI` and phone number (location/contact section).

## 4. PKM-PM 2026 Compliance and PIMNAS 36 Validation

* Eligible themes: Theme 6 (*Penguatan pendidikan, sains, dan teknologi*) and Theme 7 (*Penguatan kesetaraan gender dan perlindungan hak-hak perempuan, anak, dan penyandang disabilitas*).
* Proposal scoring weights: Value-add for partner (25%), solution fit (20%), sustainability (20%), partner fit (15%), problem formulation (10%), schedule and budget (10%).
* Budget and sustainability rule: Software/license leases cannot exceed 6 months, and mandatory deliverables include *Buku Pedoman Mitra* (operational SOP for independent continuation).
* Architecture implication: The core web app must be 100% static, offline-first, and zero-maintenance on Cloudflare with no critical database and no required paid API.

## 5. SIBI Camera ML Dataset Reference

* SIBI vs. ASL alphabet: SIBI fingerspelling matches ASL across all 26 letters (24 static handshapes A-I and K-Y; J and Z are dynamic trajectories).
* Camera scope: Strictly 24 static SIBI letters (A-I, K-Y) via self-hosted `@mediapipe/tasks-vision` (`HandLandmarker` WASM in `public/vendor/mediapipe/`) plus a lightweight trained MLP classifier (`public/models/sibi-mlp.json`) with 1-click keyboard fallback.
* Datasets: `juanjodurillo/asl-hg` (CC BY 4.0) for training/unseen-participant validation and `borisgraudt/asl-alphabet-hand-landmarks` (CC0) for cross-dataset generalization checks.
