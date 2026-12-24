# Architecture

This document outlines the runtime data flow and module boundaries of the SLB B-C Sumber Budi static web platform.

## End-to-End Learning Flow

```mermaid
sequenceDiagram
    actor User as Student / Teacher
    participant Gate as ModuleEntryGate (React)
    participant UI as Module Hub (Bahasa / Numerasi / Pengetahuan)
    participant Engine as Generator + BKT + Telemetry (localStorage)
    participant TTS as Piper Q8 ONNX TTS (Self-Hosted WASM)
    participant SIBI as SibiCameraPanel (Self-Hosted WASM + MLP)
    participant Rekap as RekapDashboard (/belajar/rekap)
    participant AI as OpenRouter API (Optional BYOK)

    User->>Gate: Open module (or scan QR URL params) -> Level 1-3 + Topic + Visual Preview
    Gate->>UI: Start round (or autostart when go=1)
    UI->>Engine: generateRound / generateNumerasiRound / generatePengetahuanRound
    Engine-->>UI: Level-scoped exercises + concrete visuals
    opt User clicks Bacakan
        User->>TTS: Read prompt + non-spoiler context + options (id-ID)
    end
    opt SIBI Camera Toggled On (Bahasa text input)
        User->>SIBI: Hold static handshape (700 ms)
        SIBI-->>UI: Commit letter (A-I, K-Y)
    end
    User->>UI: Submit / Hint / Skip
    UI->>Engine: Update mastery (Bahasa) & record compact session telemetry
    UI->>User: Render instant SessionSummaryCard + optional PPI student name & print
    opt Teacher opens /belajar/rekap
        User->>Rekap: Filter by date/student -> SVG charts -> Export .xlsx / .csv / PDF
    end
    opt BYOK Key Configured and Online
        UI->>AI: fetchLazyAiReview() (anonymized telemetry only)
        AI-->>UI: Short Indonesian diagnostic tip
    end
```

## Static School Pages & Data Boundary

Astro compiles `/`, `/spmb`, `/belajar`, `/404`, `robots.txt`, and `sitemap-index.xml` into static HTML at build time with zero client-side React hydration.
All mutable school profile fields, stat cards, services, grades, and SPMB details live in `src/data/school.json` (typed via `src/data/school.ts`), feeding inline data-driven SVG badges (`BadgeAkreditasi.astro`, `BadgeSekolahGratis.astro`) and Schema.org `School` JSON-LD in `BaseLayout.astro`.
Verified school photos in `src/assets/photos/` are optimized to responsive WebP via `astro:assets`.
Typography uses self-hosted variable Lexend (`public/fonts/lexend-variable.ttf`).

## Interactive Learning Modules & Local Recap

Four routes mount standalone React 19 islands (`client:only="react"`):

* **Bahasa Indonesia (`/belajar/bahasa`):** `LiteracyHub.tsx` + `src/lib/literacy/generator.ts` over 582 Mulberry AAC SVGs, 133 morphology roots, 8 semantic SPOK graphs, 45 KBBI/EYD & function-word rules, and 20 functional texts, with BKT + Leitner spacing in `localStorage`.
* **Numerasi Dasar (`/belajar/numerasi`):** `NumerasiHub.tsx` + `src/lib/numerasi/generator.ts` + `NumerasiVisualCard.tsx` rendering parametric inline SVGs across 22 generator templates.
* **Pengetahuan Umum (`/belajar/pengetahuan`):** `PengetahuanHub.tsx` + `src/lib/pengetahuan/generator.ts` + `src/data/pengetahuan/bank.ts` serving 114 curated IPAS/IPA/IPS/Progsus MCQs, classification items, and 4-step Task Analysis sequences.
* **Rekap Guru (`/belajar/rekap`):** `RekapDashboard.tsx` reading `slbbc:v1:telemetry` from `localStorage` with date-range filters (start/end optional), 3-mode student filters (`Semua Sesi`, `Dengan Nama`, `Tanpa Nama (Anonim)` + per-student list), 25-row table pagination, inline SVG charts, printable views, and pure-TS `.xlsx` (`src/lib/belajar/xlsxExport.ts`) and `.csv` export.

## Self-Hosted Offline PWA, Streaming Piper TTS & SIBI Pipeline

`src/lib/pwa/swIntegration.ts` generates a content-hashed `dist/sw.js` during `astro build` that precaches static routes, scripts, CSS, Lexend font, Mulberry SVGs, and `public/models/sibi-mlp.json`, warms SIMD MediaPipe files from `public/vendor/mediapipe/`, caches `/vendor/piper/*` (`okasi/piper-indonesian-news-tts-onnx-q8` + ONNX Runtime Web + eSpeak-NG WASM) lazily on first `Bacakan` click, strips query strings (`ignoreSearch: true`) for offline QR deep-links, and auto-updates when online.
`piperTts.ts` fetches Piper assets through persistent `CacheStorage` (`slbbc-piper-v1`), keeps `wasmBinary` and `piper_phonemize.data` preloaded in memory (`getPreloadedPackage`) to avoid repeated 18 MB XHR fetches, and streams sentence WAV chunks so the prompt plays immediately while options synthesize in the background.
`SibiCameraPanel.tsx` lazy-loads `/vendor/mediapipe/vision_bundle.mjs`, `/vendor/mediapipe/wasm`, and `/vendor/mediapipe/hand_landmarker.task` locally without external CDN calls.
During `astro dev`, `servePublicVendorPlugin` in `astro.config.mjs` streams `/vendor/*` raw from `public/vendor/` with immutable caching before Vite's transform middleware runs.
`public/_headers` enforces a strict self-hosted CSP (`'wasm-unsafe-eval'`, `media-src 'self' blob:`, `https://openrouter.ai` only for optional BYOK), `no-cache` on `/sw.js`, immutable caching on `/vendor/*`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(self)`.
