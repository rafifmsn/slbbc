# Canonical Project Context (SLB B-C Sumber Budi)

This file consolidates all verified school data, field constraints, visual direction, PKM-PM 2026 rules, and ML dataset references into one conflict-free source of truth.
When earlier notes disagreed (for example, missing school data vs. Kemendikdasmen records, or SMP vs. SD target grades), the verified facts below take precedence.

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

## 2. Field Survey Constraints and Pedagogical Scope

* Renovation and short shifts: The school is undergoing renovation, splitting learning into two short morning shifts (07:00-09:30 and 10:00-12:00).
* Program schedule: Weekly Friday sessions for 3 to 4 months starting February.
* Classroom hardware: The school owns **3 working large TVs/monitors** (1 used daily, 2 new) that can connect to a laptop or mirrored phone, though screen-based teaching has not yet been effective.
* Primary target students: **Tunarungu (Type B) students in SDLB grades 3 and 5** who have normal IQ, can already read, and can engage with visual interactive media and sign language.
* Out-of-scope groups for MVP: Younger students (not yet conducive for screen sessions) and Tunagrahita (Type C) students (require separate repetitive cognitive interventions).
* Core academic pain point: Teachers report difficulty understanding deaf students' Indonesian writing because of non-standard sentence structure, omitted affixes (*imbuhan*), EYD/*kata baku* errors, and limited vocabulary, alongside SIBI/BISINDO bridging needs.
* Non-negotiable visual rule from teachers: **All learning imagery must be concrete and realistic** (real-world photos or realistic depictions of actual objects and scenes), never abstract shapes or confusing cartoons.

## 3. Design Taste and Asset Map

* Visual aesthetic: Expressive, warm, playful editorial style inspired by `leka.studio` (`references/design-inspo/image 1.png` through `image 8.png`) and modern kids' language school UI (`references/design-inspo/image 15.png`).
* Mascots and chrome vs. content: Use playful geometric SVG blob mascots (with expressive eyes) and vibrant brand accents (purple `#835DFF`, red `#E00700`, blue `#0092E1`, green `#00B142`, orange `#FF6A1B`, warm yellow, crisp white `#F5F5F5`) for the landing page and UI chrome, while keeping actual quiz/lesson visuals strictly concrete and realistic.
* Tactile gamified controls: Use elevated, Duolingo / Quizizz / Wayground-style tactile buttons (crisp bottom border lip, press-down active state, large touch/click targets, clear focus rings for keyboard navigation).
* SLB accessibility bar: Include font-size toggles (`A- A A+`), high-contrast mode, reduced-motion toggle, and a **Big-TV Classroom Mode** (enlarged 16:9 typography with zero clutter).
* Verified school photos in `references/photos/`:
  * `hero-group.png` (and `hero-group-alt.png`): Students and teachers gathered in front of the school (primary hero cover).
  * `students-card.png`: Four students in turquoise uniforms smiling and posing (secondary card / SVG-masked feature photo).
  * `school-entrance.png`: Front gate and official signboard showing `SLB B-C SUMBER BUDI` and phone number (location/contact section).

## 4. PKM-PM 2026 Compliance and PIMNAS 36 Validation

* Eligible themes: Theme 6 (*Penguatan pendidikan, sains, dan teknologi*) and Theme 7 (*Penguatan kesetaraan gender dan perlindungan hak-hak perempuan, anak, dan penyandang disabilitas*).
* Proposal scoring weights: Value-add for partner (25%), solution fit (20%), sustainability (20%), partner fit (15%), problem formulation (10%), schedule and budget (10%).
* Budget and sustainability rule: Software/license leases cannot exceed 6 months, and mandatory deliverables include *Buku Pedoman Mitra* (operational SOP for independent continuation).
* Architecture implication: The core web app must be 100% static and zero-maintenance on Cloudflare Pages with no critical database and no required paid API.
* PIMNAS 36 benchmark: 100% of SLB-partnered PIMNAS 36 finalists came from PKM-PM (13 teams), including tunarungu vocabulary building, AI-based online games for SLB, and sign-language literacy tools.

## 5. SIBI Camera ML Dataset Reference

* SIBI vs. ASL alphabet: SIBI fingerspelling is 1:1 identical to ASL across all 26 letters (24 static handshapes A-I and K-Y; J and Z are dynamic).
* MVP camera scope: Strictly 24 static SIBI letters (A-I, K-Y) via `@mediapipe/tasks-vision` (`HandLandmarker` WASM) plus a lightweight trained MLP classifier (~50 KB) with 1-click keyboard fallback.
* Primary training dataset: `borisgraudt/asl-alphabet-hand-landmarks` on Kaggle (**CC0 Public Domain**, 10,508 balanced 21-point 3D MediaPipe landmarks).
* Optional augmentation dataset: `juanjodurillo/asl-hg` on Hugging Face (**CC BY 4.0**, 36,000 participant-disjoint images across 10 subjects).
* Required landmark preprocessing: Translate origin to wrist (`landmark[0] = (0,0,0)`), normalize all `(x, y, z)` by Euclidean distance from `landmark[0]` to `landmark[9]` (scale invariance), and augment with X-axis mirroring (`x = -x`) for left/right hand support.
