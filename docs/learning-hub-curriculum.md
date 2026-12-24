# Learning Hub Curriculum, Capacity & QR Schema

This document tracks the 3-level capability mapping, complete question combination capacity across all 3 active modules, adaptive/telemetry keys, and the QR deep-link URL schema.

## 1. Three-Level Capability Mapping

All three active modules share `src/components/belajar/ModuleEntryGate.tsx` with three capability levels selected by actual student readiness (not rigid grade labels) and instant visual topic previews before starting:

| UI Label | Internal ID | Kurikulum Merdeka SLB Reference | Pedagogical Focus |
| :--- | :--- | :--- | :--- |
| **Level 1 (Dasar)** | `dasar` | Fase A (mental age <= 7 yrs) | Concrete words, counting 1-18, basic Rupiah notes, size comparisons, 3D shapes, pancaindra, and daily self-care steps. |
| **Level 2 (Menengah)** | `sdlb` | Fase B-C (mental age ~8 yrs) | Indonesian affixes, 4-slot active/passive SPOK, EYD & function words, place value, +/- <= 50, summing Rupiah, analog clock, and daily IPAS. |
| **Level 3 (Lanjut)** | `smplb` | Fase D-F (mental age ~9-10 yrs) | Passive SPOK, typed affixes, functional reading, multiplication/division (2-12), fractions, change/discounts/profit-loss, perimeter/area, and applied IPA/IPS & digital safety. |

## 2. Visual & Audio Strategy

* **Typography:** Self-hosted variable Lexend (`public/fonts/lexend-variable.ttf`) across all pages to reduce visual crowding and cognitive load.
* **Bahasa Indonesia (`/belajar/bahasa`):** 582 curated Mulberry AAC SVG symbols (`public/symbols/mulberry/`, CC BY-SA 2.0 UK), attributed on active question cards where symbols render.
* **Numerasi Dasar (`/belajar/numerasi`):** 7 parametric inline SVG primitives (`NumerasiVisualCard.tsx`) with zero external image assets.
* **Pengetahuan Umum (`/belajar/pengetahuan`):** Optional verified local Mulberry SVGs for clean concrete matches (attributed when rendered) plus 4-step Task Analysis cards.
* **On-Demand TTS (`id_ID`):** Click-to-speak `Bacakan` button on every question card powered by self-hosted `okasi/piper-indonesian-news-tts-onnx-q8` (`src/lib/belajar/piperTts.ts` + `src/lib/belajar/tts.ts`, cached offline on first use with Web Speech fallback), always silent by default, primarily supporting Type C students against reading fatigue with spoiler-safe rules that never read hidden target labels.

## 3. Bahasa Indonesia (`/belajar/bahasa`) Capacity

All counts below exclude trivial choice or tile shuffle permutations.

| Mode | Source | Base Items | Non-Permutation Combinations | Rubric Notes |
| :--- | :--- | ---: | ---: | :--- |
| Ejaan Kata & Kalimat Rumpang (`masked_spelling`) | `src/data/literacy/mulberry-bank.ts` | 463 spellable words | 2,700+ | Level- and BKT-scaled letter masks + optional 24-letter static SIBI camera input. |
| Rakit Imbuhan (`rakit_imbuhan`) | `src/lib/literacy/morphology.ts` | 133 root words | 396 base pairs (792 with adaptive mode) | Deterministic `meN-` (K-P-T-S *luluh*), `ber-`, `di-`, `peN-` engine; MCQ at Level 1-2, typed input at higher mastery/Level 3. |
| Susun SPOK & Aktif-Pasif (`spok_order`) | `src/data/literacy/spok.ts` | 8 semantic graphs | 2,304 sentences | Active-only at Level 1, mixed at Level 2, higher passive (`di-`) rate at Level 3. |
| Detektif Kalimat (`eyd_baku`) | `src/data/literacy/eyd.ts` | 45 rules (18 imbuhan, 12 kata baku, 15 kata fungsi) | 135 mistake variants | 2-step error spotting targeting affixes, KBBI spelling, and Type B BISINDO-transfer function words (`di`, `ke`, `dari`, `karena`, `sebelum`, `sesudah`, `untuk`, `tetapi`). |
| Kosakata & Lawan Kata (`vocab_synonym`) | `src/data/literacy/mulberry-bank.ts` | 582 concepts + 57 antonyms | 1,221 | Meaning-to-word at Level 1; adds word-to-meaning and antonym pairs at Level 2-3. |
| Bacaan Fungsional (`reading_functional`) | `src/data/literacy/functional-texts.ts` | 20 functional mini-texts | 20 | Announcements, instructions, posters, short letters, interviews, reports, and labels. |
| **Total** | | **1,300+ base items** | **6,770+** | **Excluding choice/tile shuffle permutations** |

## 4. Numerasi Dasar (`/belajar/numerasi`) Capacity

Generated parametrically in `src/lib/numerasi/generator.ts` across 22 deterministic RNG templates spanning 4 topics (`bilangan`, `uang`, `ukur`, `bentuk`) and 3 levels.

| Level | Topic | Templates & Parameter Space | Distinct Exact Instances | Notes |
| :--- | :--- | :--- | ---: | :--- |
| Level 1 | Bilangan & Hitung | Dot count (3-18: 16), visual add `<=10` (35), next number (15) | 66 | Visual concrete counters |
| Level 1 | Uang & Belanja | Single Rupiah recognition (`Rp500`-`Rp10.000`) | 5 | Finite core currency set |
| Level 1 | Ukur & Waktu | Length, height, size visual comparison (`high`/`low`) | 6 templates (~7,800 visual pairs) | Continuous bar/ball sizing |
| Level 1 | Bentuk & Data | 3D shapes (`Kubus`, `Balok`, `Bola`) | 3 | Finite basic 3D set |
| Level 2 | Bilangan & Hitung | Place value (144), `+ <= 50` (504), `- <= 50` (837) | 1,485 | Puluhan/satuan & arithmetic |
| Level 2 | Uang & Belanja | Dynamic 2-4 Rupiah note combos (`<= Rp50.000`) | 120+ | Dynamically sampled combinations |
| Level 2 | Ukur & Waktu | Analog clock (`12h x 4 quarters`: 48), days (6), months (11) | 65 | Inline analog clock SVG |
| Level 2 | Bentuk & Data | 2D/3D shapes (6) + randomized 4-fruit data tables | 6 shapes + 20,000+ tables | Visual shapes & table reading |
| Level 3 | Bilangan & Hitung | Mul (110), div (110), same-denom fractions (55), `+/-` (2,318) | 2,593 | Parametric fraction bars |
| Level 3 | Uang & Belanja | 2-item change (49), discounts (15), profit/loss (24) | 88 | Functional shopping math |
| Level 3 | Ukur & Waktu | `kg/g` & `L/ml` conversions (30), elapsed time (48) | 78 | Applied daily measurement |
| Level 3 | Bentuk & Data | Rect/square perimeter & area (144), 4-item price tables (990) | 1,134 | Inline labeled geometry & tables |
| **Total** | **22 templates** | **Parametric RNG + 3 finite recognition sets** | **5,640+ exact (35,000+ with visual/table variants)** | **Excluding choice shuffles** |

## 5. Pengetahuan Umum (`/belajar/pengetahuan`) Capacity

Unlike Numerasi, Pengetahuan Umum uses a finite, factually verified curated bank in `src/data/pengetahuan/bank.ts` (intended as classroom practice reinforcing teacher instruction rather than procedurally generated trivia).

| Format | Level 1 | Level 2 | Level 3 | Unique Items | Coverage |
| :--- | ---: | ---: | ---: | ---: | :--- |
| Curated MCQs (`CURATED_MCQ_BANK`) | 24 | 18 | 17 | **59** | Tubuh, Alam/IPAS, Sosial/IPS, Keselamatan & literasi digital |
| Classification Pools (`CLASSIFICATION_POOLS`) | 8 (1 pool) | 18 (2 pools) | 20 (2 pools) | **46** | Hewan jinak/buas, padat/cair/gas, sampah organik/anorganik, ovipar/vivipar, kenampakan alam/buatan |
| Task Analysis (`STEP_SEQUENCES`) | 3 | 3 | 3 | **9** | 4-step daily independence and emergency procedures |
| **Total** | **35** | **39** | **40** | **114** | **Excluding MCQ choice and step shuffle permutations** |

## 6. QR Code Deep-Link URL Schema

All three module routes parse short query parameters (`src/lib/belajar/urlParams.ts`) so printed QR codes in future companion books can jump directly to a target drill (supported offline via Service Worker `ignoreSearch: true`):

| Parameter | Short Alias | Accepted Values | Behavior |
| :--- | :--- | :--- | :--- |
| `level` | `l` | `1`, `2`, `3` (or `dasar`, `sdlb`, `smplb`) | Pre-selects capability level |
| `mode` / `topic` | `m` / `t` | Bahasa: `all`, `ejaan`, `imbuhan`, `spok`, `eyd`, `kosakata`, `bacaan`<br>Numerasi: `all`, `bilangan`, `uang`, `ukur`, `bentuk`<br>Pengetahuan: `all`, `tubuh`, `alam`, `sosial`, `keselamatan` | Pre-selects mode/topic |
| `autostart` | `go` | `1` or `true` | Skips `ModuleEntryGate` and starts immediately |
| `sibi` | `sibi` | `1` or `true` (Bahasa only) | Opens text questions with SIBI camera active |
| `count` | `n` | Integer `5` to `20` | Sets round question count |

Example QR URLs:

* `https://slbbc.rafifmsn.com/belajar/bahasa?l=1&m=spok` (Level 1 SPOK entry preview)
* `https://slbbc.rafifmsn.com/belajar/bahasa?l=2&m=ejaan&go=1` (Level 2 spelling, instant start)
* `https://slbbc.rafifmsn.com/belajar/numerasi?l=1&t=uang&go=1` (Level 1 Rupiah, instant start)
* `https://slbbc.rafifmsn.com/belajar/pengetahuan?l=1&t=keselamatan&go=1` (Level 1 safety, instant start)

## 7. Local Storage & Telemetry Keys

* `slbbc:v2:hub:level`: Shared capability level preference across modules.
* `slbbc:v2:bahasa:deck`, `slbbc:v2:bahasa:recent`, `slbbc:v2:bahasa:mastery`: Bahasa Shuffle-Bag, 30-item cooldown, and BKT mastery state.
* `slbbc:v1:telemetry`: Compact local session history across all 3 modules (max 2,000 sessions) used by `/belajar/rekap` for date/student filtering, charts, and `.xlsx`/`.csv` export.
* `slbbc_teacher_settings_v1` (IndexedDB): Encrypted optional BYOK OpenRouter settings.
