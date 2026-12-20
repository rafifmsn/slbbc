# Learning Hub Curriculum, Rubrics & Roadmap

This document tracks the active exercise rubrics, 3-level CP SLB mapping, and question combination capacity for the SLB B-C Sumber Budi interactive learning hub (`/belajar`).

## 1. Three-Level Capability Mapping (KepKa BSKAP 046/2025)

All three active modules share a unified pre-session entry gate (`src/components/belajar/ModuleEntryGate.tsx`) with three capability levels, topic selection, and a 1-screen visual summary card (*Ringkasan Singkat*) before each 10-question round:

* **Level 1 - Dasar / Matrikulasi (Fase A):** Concrete recognition, short words, counting 1-20, basic safety, and step-by-step Bina Diri.
* **Level 2 - SDLB (Fase B-C):** Indonesian affixes, 4-slot SPOK, place value, +/- up to 50, Rupiah equivalence (Rp500-Rp50.000), analog clock, and daily IPAS.
* **Level 3 - SMPLB / SMALB (Fase D-F):** Active-passive SPOK, typed affixes, functional short texts, multiplication/division (2-12), fractions, 2-step shopping/change & discounts, perimeter/area, and applied IPA/IPS & digital/financial safety.

## 2. Visual Asset Strategy

* **Bahasa Indonesia (`/belajar/bahasa`):** Backed by **582** curated Mulberry AAC SVG symbols in `public/symbols/mulberry/` indexed in `src/data/literacy/mulberry-bank.ts` (CC BY-SA 2.0 UK).
* **Numerasi Dasar (`/belajar/numerasi`):** Uses 7 deterministic parametric inline visual primitives (`src/components/belajar/NumerasiVisualCard.tsx`): concrete dot counters, size/length/height comparisons, Rupiah bills/coins, analog clock SVG, 2D/3D geometry diagrams, fraction bars, and data/price tables.
* **Pengetahuan Umum (`/belajar/pengetahuan`):** Treats `photoUrl` as optional, reusing verified local Mulberry SVGs only for clean concrete matches while using scenario badges and Task Analysis step-ordering cards for abstract or procedural concepts.

## 3. Bahasa Indonesia (`/belajar/bahasa`) Rubrics & Capacity

All counts below exclude trivial multiple-choice or tile-shuffle permutations.

| Mode | Source | Base Items | Non-Permutation Combinations | How Combinations & Rubrics Work |
| :--- | :--- | ---: | ---: | :--- |
| Ejaan Kata & Kalimat Rumpang (`masked_spelling`) | `src/data/literacy/mulberry-bank.ts` | 463 spellable words | 2,700+ | Level- and BKT-scaled masks (short words & generous reveals at Dasar; longer words & cloze framing at SMPLB) with optional static SIBI camera input. |
| Rakit Imbuhan (`rakit_imbuhan`) | `src/lib/literacy/morphology.ts` | 133 root words | 396 base pairs (792 with adaptive mode) | Deterministic Indonesian morphophonemic engine (`meN-` K-P-T-S *luluh*, `ber-`, `di-`, `peN-`, KBBI exceptions) using choices at Dasar/SDLB and typed input at higher mastery/SMPLB. |
| Susun SPOK & Aktif-Pasif (`spok_order`) | `src/data/literacy/spok.ts` | 8 semantic graphs | 2,304 sentences | Active-only at Dasar, mixed at SDLB, and higher passive (`di-`) transform rate at SMPLB across 8 domain graphs. |
| Detektif Kalimat (`eyd_baku`) | `src/data/literacy/eyd.ts` | 30 KBBI/EYD rules | 90 mistake variants | 2-step error spotting: locate the non-standard token in a sentence, then pick the standard KBBI fix. |
| Kosakata & Lawan Kata (`vocab_synonym`) | `src/data/literacy/mulberry-bank.ts` | 582 concepts + 57 antonyms | 1,221 | Concrete meaning-to-word at Dasar, expanding to word-to-meaning and antonym pairs at SDLB/SMPLB. |
| Bacaan Fungsional (`reading_functional`) | `src/data/literacy/functional-texts.ts` | 20 functional mini-texts | 20 | Announcements, instructions, service posters, short letters, interviews, observation reports, and product labels testing key info and main ideas. |
| **Total** | | **1,285+ base items** | **6,720+** | **Excluding choice/tile shuffle permutations** |

## 4. Numerasi Dasar (`/belajar/numerasi`) Rubrics & Capacity

Generated parametrically in `src/lib/numerasi/generator.ts` across 4 topics (`Bilangan & Hitung`, `Uang & Belanja`, `Ukur & Waktu`, `Bentuk & Data`) and 3 levels, producing **4,500+ non-repeating problem variations**:

* **Dasar:** Counting 1-18, visual addition (`<= 10`), sequence ordering, Rupiah note recognition (`Rp500-Rp10.000`), visual length/height/size comparison, and 3D shapes (`Kubus`, `Balok`, `Bola`).
* **SDLB:** Place value (puluhan/satuan), `+/- <= 50`, summing multiple Rupiah notes (`Rp500-Rp50.000`), analog clock (`:00`, `:15`, `:30`, `:45`), days/months, 2D/3D shapes, and simple data tables.
* **SMPLB / SMALB:** `+/- <= 100`, multiplication & division (`2-12`), same-denominator fraction addition, 2-step shopping & change (`<= Rp100.000`), discounts (`10%`, `25%`, `50%`), profit/loss (*untung-rugi*), `kg/g` & `L/ml` conversions, elapsed time, rectangle/square perimeter & area, and price comparison tables.

## 5. Pengetahuan Umum (`/belajar/pengetahuan`) Rubrics & Capacity

Generated in `src/lib/pengetahuan/generator.ts` from `src/data/pengetahuan/bank.ts` across 4 topics (`Tubuh & Kesehatan`, `Alam & Sains`, `Sosial & Lingkungan`, `Keselamatan & Kemandirian`):

* **Curated MCQ Bank:** Factually verified, short-sentence questions tailored to SLB-B readability across IPAS (SDLB), Applied IPA/IPS (SMPLB/SMALB), and Progsus safety/independence.
* **Randomized Classification Pools:** 5 multi-item pools (*Hewan Jinak vs Buas*, *Benda Padat/Cair/Gas*, *Ovipar vs Vivipar*, *Kenampakan Alam vs Buatan*, *Sampah Organik vs Anorganik*) sampling fresh item-category prompts per round.
* **Task Analysis ("Urutkan Langkah"):** 9 four-step procedural ordering exercises (handwashing, toothbrushing, road crossing, earthquake safety, planting seeds, first aid, independent shopping, water cycle, safe computer shutdown).

## 6. Adaptive Selection & Telemetry Rubrics

* **Shuffle-Bag + Cooldown (Bahasa):** Each mode draws sequentially from a deterministically shuffled deck stored in `slbbc:v2:bahasa:deck` and excludes items in the 30-item recency buffer (`slbbc:v2:bahasa:recent`).
* **Bounded BKT Injection (Bahasa):** Mastery is tracked per fine-grained `skillId` in `slbbc:v2:bahasa:mastery`, reserving at most 2 to 3 slots per 10-question round for weak or due items.
* **Shared Level Preference:** The selected capability level is persisted in `slbbc:v2:hub:level` across all three modules.
* **Zero-PII AI Telemetry:** Optional OpenRouter session reviews send strictly anonymized performance telemetry when configured by teachers in IndexedDB (`slbbc_teacher_settings_v1`).
