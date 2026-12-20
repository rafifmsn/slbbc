# Architecture

This document outlines the runtime data flow and module boundaries of the SLB B-C Sumber Budi static web platform.

## End-to-End Learning Flow

```mermaid
sequenceDiagram
    actor User as Student / Teacher
    participant Gate as ModuleEntryGate (React)
    participant UI as Module Hub (Bahasa / Numerasi / Pengetahuan)
    participant Engine as Generator + BKT (localStorage)
    participant SIBI as SibiCameraPanel (WASM + MLP)
    participant Store as byokStore (IndexedDB AES-GCM)
    participant AI as OpenRouter API

    User->>Gate: Select Level (Dasar / SDLB / SMPLB) + Topic + review Ringkasan Singkat
    Gate->>UI: Start 10-question round
    UI->>Engine: generateRound / generateNumerasiRound / generatePengetahuanRound
    Engine-->>UI: Level-scoped exercises + visuals
    opt SIBI Camera Toggled On (Bahasa text input)
        User->>SIBI: Hold static handshape (700 ms)
        SIBI-->>UI: Commit letter (A-I, K-Y)
    end
    User->>UI: Submit / Hint / Skip
    UI->>Engine: Update mastery (Bahasa) & collect outcomes
    UI->>User: Render instant deterministic SessionSummaryCard
    UI->>Store: loadByokConfig()
    alt Key configured and online
        UI->>AI: fetchLazyAiReview() (anonymized telemetry only)
        AI-->>UI: Short Indonesian diagnostic tip
        UI->>User: Append LazyAiReviewCard
    else Missing key, offline, or HTTP error
        UI->>User: Keep deterministic summary silently
    end
```

## Static School Pages

Astro compiles `/`, `/spmb`, `/belajar`, `/404`, `robots.txt`, and `sitemap-index.xml` into pure static HTML at build time with zero client-side React hydration.
`BaseLayout.astro` derives canonical URLs, OpenGraph metadata, and Schema.org `School` JSON-LD directly from `Astro.site` (`https://slbbc.rafifmsn.com`).
Verified school profile facts live in `src/data/school.ts`, and verified school photos in `src/assets/photos/` are converted to responsive WebP via `astro:assets`.

## Three Interactive Learning Modules

Each active module mounts a standalone React 19 island (`client:only="react"`) sharing `ModuleEntryGate`, `SessionSummaryCard`, `TeacherSettingsModal`, fullscreen support, keyboard shortcuts, and persisted level preference (`src/lib/belajar/levels.ts`):

* **Bahasa Indonesia (`/belajar/bahasa`):** `LiteracyHub.tsx` + `src/lib/literacy/generator.ts` over 582 Mulberry AAC SVGs, 133 morphology roots, 8 semantic SPOK graphs, 30 KBBI/EYD rules, and 20 functional short texts (`src/data/literacy/functional-texts.ts`), with BKT + Leitner spacing in `localStorage`.
* **Numerasi Dasar (`/belajar/numerasi`):** `NumerasiHub.tsx` + `src/lib/numerasi/generator.ts` + `NumerasiVisualCard.tsx` rendering parametric inline SVGs (counters, comparisons, Rupiah bills/coins, analog clocks, 2D/3D shapes, fraction bars, and data/price tables).
* **Pengetahuan Umum (`/belajar/pengetahuan`):** `PengetahuanHub.tsx` + `src/lib/pengetahuan/generator.ts` + `src/data/pengetahuan/bank.ts` combining curated IPAS/IPA/IPS/Progsus MCQs, randomized classification pools, and 4-step Task Analysis (*Urutkan Langkah*) ordering exercises.

## Optional SIBI Camera WASM Pipeline

`SibiCameraPanel` lazy-loads `@mediapipe/tasks-vision` `HandLandmarker` WASM only when explicitly toggled on during text-input exercises in Bahasa Indonesia.
`normalizeLandmarks` and `extractSibiFeatures` in `src/lib/sibi/normalizeLandmarks.ts` transform 21 3D hand landmarks into an 88-feature aspect-corrected, rotation-invariant vector.
`classifyStaticSibi` in `src/lib/sibi/classifier.ts` runs pure `Float32Array` forward passes against `public/models/sibi-mlp.json` across the 24 static SIBI letters (`A`-`I`, `K`-`Y`), with an 8-frame majority smoother, 700 ms dwell timer, and 1-click keyboard fallback.

## Lazy BYOK OpenRouter Reviewer & Security

`byokStore.ts` stores the teacher's optional OpenRouter API key and model (`tencent/hy4-flash` default) locally in IndexedDB using Web Crypto AES-256-GCM with a non-extractable `CryptoKey` (with deterministic obfuscation fallback outside secure contexts).
`fetchLazyAiReview` in `src/lib/ai/openrouter.ts` sends strictly anonymized session telemetry with a 10-second `AbortController` timeout and `reasoning: { effort: 'none', exclude: true }` so reasoning models write directly to `message.content`.
`public/_headers` enforces Cloudflare security headers including CSP (`'wasm-unsafe-eval'`, `https://openrouter.ai`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(self)`.
