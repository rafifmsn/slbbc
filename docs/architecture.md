# Architecture

This document outlines the runtime data flow and module boundaries of the SLB B-C Sumber Budi static web platform.

## End-to-End Learning Flow

```mermaid
sequenceDiagram
    actor User as Student / Teacher
    participant UI as LiteracyHub (React)
    participant Engine as generator + bkt (localStorage)
    participant SIBI as SibiCameraPanel (WASM + MLP)
    participant Store as byokStore (IndexedDB AES-GCM)
    participant AI as OpenRouter API

    User->>UI: Start 10-question round
    UI->>Engine: generateSession(seed, count, mastery)
    Engine-->>UI: Concrete exercises (Spelling, SPOK, EYD, Vocab)
    opt SIBI Camera Toggled On
        User->>SIBI: Hold static handshape (700 ms)
        SIBI-->>UI: Commit letter (A-I, K-Y)
    end
    User->>UI: Submit / Hint / Skip
    UI->>Engine: updateMastery() -> saveMasteryMap()
    UI->>User: Render instant deterministic SessionSummaryCard
    UI->>Store: loadByokConfig()
    alt Key configured and online
        UI->>AI: fetchLazyAiReview() (anonymized counts only)
        AI-->>UI: Short Indonesian diagnostic tip
        UI->>User: Append LazyAiReviewCard
    else Missing key, offline, or HTTP error
        UI->>User: Keep deterministic summary silently
    end
```

## Static School Pages

Astro compiles `/`, `/spmb`, `/404`, `robots.txt`, and `sitemap-index.xml` into pure static HTML at build time with zero client-side React hydration.
`BaseLayout.astro` derives canonical URLs, OpenGraph metadata, and Schema.org `School` JSON-LD directly from `Astro.site` (`https://slbbc.rafifmsn.com`).
Verified school profile facts live in `src/data/school.ts`, and verified school photos in `src/assets/photos/` are converted to responsive WebP via `astro:assets`.

## Combinatorial Literacy Engine

`generateRound` in `src/lib/literacy/generator.ts` uses a deterministic seeded PRNG, Shuffle-Bag deck, 30-item cooldown buffer, and bounded BKT injection over 582 Mulberry AAC SVGs (`src/data/literacy/mulberry-bank.ts`), 133 morphology roots (`src/lib/literacy/morphology.ts`), 8 semantic SPOK graphs (`src/data/literacy/spok.ts`), and 30 KBBI/EYD rules (`src/data/literacy/eyd.ts`).
`updateMastery` and `getSkillPriority` in `src/lib/literacy/bkt.ts` combine Bayesian Knowledge Tracing with Leitner box intervals in `localStorage` so missed or hinted skills resurface earlier in subsequent rounds.
`buildDeterministicSummary` in `src/lib/literacy/summary.ts` calculates round scores, weak skill tags, and encouragement badges instantly on the client with zero network dependency.

## Optional SIBI Camera WASM Pipeline

`SibiCameraPanel` lazy-loads `@mediapipe/tasks-vision` `HandLandmarker` WASM only when explicitly toggled on during `masked_spelling` exercises.
`normalizeLandmarks` and `extractSibiFeatures` in `src/lib/sibi/normalizeLandmarks.ts` transform 21 3D hand landmarks into an 88-feature aspect-corrected, rotation-invariant vector.
`classifyStaticSibi` in `src/lib/sibi/classifier.ts` runs pure `Float32Array` forward passes against `public/models/sibi-mlp.json` across the 24 static SIBI letters (`A`-`I`, `K`-`Y`), with an 8-frame majority smoother, 700 ms dwell timer, and 1-click keyboard fallback.

## Lazy BYOK OpenRouter Reviewer & Security

`byokStore.ts` stores the teacher's optional OpenRouter API key and model (`tencent/hy4-flash` default) locally in IndexedDB using Web Crypto AES-256-GCM with a non-extractable `CryptoKey` (with deterministic obfuscation fallback outside secure contexts).
`fetchLazyAiReview` in `src/lib/ai/openrouter.ts` sends strictly anonymized session counters with a 10-second `AbortController` timeout and `reasoning: { effort: 'none', exclude: true }` so reasoning models write directly to `message.content`.
`public/_headers` enforces Cloudflare security headers including CSP (`'wasm-unsafe-eval'`, `https://openrouter.ai`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(self)`.
