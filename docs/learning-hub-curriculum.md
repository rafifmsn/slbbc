# Learning Hub Curriculum, Rubrics & Roadmap

This document tracks the active exercise rubrics, question combination capacity, and upcoming module roadmap for the SLB B-C Sumber Budi interactive learning hub (`/belajar`).

## 1. Visual Asset Bank

All visual literacy exercises are backed by **582** curated Mulberry AAC SVG symbols stored in `public/symbols/mulberry/` and indexed in `src/data/literacy/mulberry-bank.ts` (CC BY-SA 2.0 UK).
Pure text and morphology exercises treat `photoUrl` as optional so no forced image is required.

## 2. Bahasa Indonesia Module (`/belajar/bahasa`) Rubrics & Capacity

All counts below exclude trivial multiple-choice or tile-shuffle permutations.

| Mode | Source | Base Items | Non-Permutation Combinations | How Combinations & Rubrics Work |
| :--- | :--- | ---: | ---: | :--- |
| Ejaan Kata & Kalimat Rumpang (`masked_spelling`) | `src/data/literacy/mulberry-bank.ts` | 463 spellable words | 2,700+ | BKT-scaled masks (40% revealed at low mastery, 1-2 letters at medium, 0 letters at high mastery) plus optional sentence-cloze framing and SIBI camera input. |
| Rakit Imbuhan (`rakit_imbuhan`) | `src/lib/literacy/morphology.ts` | 133 root words | 396 base pairs (792 with adaptive mode) | Deterministic Indonesian morphophonemic engine (`meN-` K-P-T-S *luluh*, `ber-`, `di-`, `peN-`, and KBBI exceptions) rendered as tactile 4-choice cards at low mastery and direct typing/SIBI at high mastery. |
| Susun SPOK & Aktif-Pasif (`spok_order`) | `src/data/literacy/spok.ts` | 8 semantic graphs | 2,304 sentences | 8 domain-scoped grammar graphs (*Sekolah*, *Dapur*, *Kebun*, *Klinik*, *Pasar*, *Perpustakaan*, *Transportasi*, *Taman*) x 4 subjects x 3 verb pairs x 4 objects x 3 complements x 2 voices (active `me-` and passive `di-`). |
| Detektif Kalimat (`eyd_baku`) | `src/data/literacy/eyd.ts` | 30 KBBI/EYD rules | 90 mistake variants | 2-step error spotting: Step 1 locates the injected non-standard or un-lulled token in a complete sentence, and Step 2 selects the standard KBBI fix. |
| Kosakata & Lawan Kata (`vocab_synonym`) | `src/data/literacy/mulberry-bank.ts` | 582 concepts + 57 antonyms | 1,221 | Meaning-to-word (582), word-to-meaning (582), and antonym pairs (`Lawan Kata`, 57). |
| **Total** | | **1,265+ base items** | **6,700+** | **Excluding choice/tile shuffle permutations** |

## 3. Adaptive Selection & Telemetry Rubrics

* **Shuffle-Bag + Cooldown:** Each mode draws sequentially from a deterministically shuffled deck stored in `slbbc:v2:bahasa:deck` and excludes items in the 30-item recency buffer (`slbbc:v2:bahasa:recent`).
* **Bounded BKT Injection:** Mastery is tracked per fine-grained `skillId` in `slbbc:v2:bahasa:mastery`, reserving at most 2 to 3 slots per 10-question round for weak or due items while filling remaining slots from the fresh Shuffle-Bag.
* **Cross-Mode Deduplication:** Shared per-round `usedConcepts` and `usedSymbolUrls` sets ensure no concept or symbol repeats within the same session.
* **Zero-PII AI Telemetry:** Session summaries send anonymized per-question telemetry (`kind`, `skillId`, `targetAnswer`, `userAnswer`, `correct`, `skipped`, `hintsUsed`, `responseTimeMs`, `inputMethod`, `editCount`) to OpenRouter when teacher BYOK settings are configured in IndexedDB (`slbbc_teacher_settings_v1`).

## 4. Coming Next (Roadmap)

The multi-module hub at `/belajar` (`src/data/modules.ts`) is structured to host the following upcoming modules:

1. **Numerasi Dasar (`/belajar/numerasi`):** Visual number recognition (1-100), concrete addition and subtraction, and Rupiah money word problems.
2. **SIBI Dasar (`/belajar/sibi`):** Interactive A-Z finger-spelling practice and everyday sign vocabulary powered by the MediaPipe hand-landmark classifier.
3. **Pengetahuan Umum (`/belajar/pengetahuan`):** Flora, fauna, weather, road safety signs, and daily living independence exercises.
