# rafifmsn/slbbc

![Astro 5](https://img.shields.io/badge/Astro-5-BC52EE?logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)

A zero-maintenance, offline-first static web platform and visual learning hub for **SLB B-C Sumber Budi** (NPSN `20103058`, Akreditasi A, Jakarta Selatan), deployed at `https://slbbc.rafifmsn.com`.
It pairs JSON-driven school profile and SPMB pages (`/`, `/spmb`) with a 3-module interactive learning hub (`/belajar`) covering **Bahasa Indonesia & Literasi**, **Numerasi Dasar**, and **Pengetahuan Umum** across 3 capability levels (`Level 1`, `Level 2`, `Level 3`), plus a local teacher recap and PPI export dashboard (`/belajar/rekap`).

## Positioning & Motivation

The hub acts as a visual bridge and daily formative diagnostic exercise designed primarily to strengthen standard written Indonesian literacy (SPOK, affixes, EYD spelling, function words, and functional reading) for **Type B (Tunarungu)** students who communicate in BISINDO, while remaining inclusive for **Type C (Tunagrahita)** students through functional numeracy, concrete visuals, Task Analysis step ordering, self-hosted Lexend typography, and on-demand Indonesian neural text-to-speech (`okasi/piper-indonesian-news-tts-onnx-q8`, 15.75 MiB INT8 ONNX, MIT) to reduce reading fatigue.
SIBI camera detection is positioned as an optional companion fingerspelling drill for word spelling (useful for students as well as parents and family members learning letters), not a replacement for BISINDO.
Dynamic motion letters `J` and `Z` are intentionally handled via keyboard fallback so the on-device MLP preserves 98.93% static accuracy across the 24 static letters (`A`-`I`, `K`-`Y`), matching standard static MediaPipe/ASL pipelines.

The entire application runs 100% statically on Cloudflare Workers Assets with zero backend database, self-hosted Lexend font, self-hosted MediaPipe WASM/model binaries, self-hosted Piper Q8 ONNX Indonesian TTS (lazy-loaded and cached offline on first use), build-hashed Service Worker auto-updates (`sw.js`), QR code deep-linking, and local-only telemetry export (`.xlsx` and `.csv`).

## Architecture Overview

```mermaid
flowchart LR
    U["Student / Teacher / QR Code"] --> PUB["Static Astro Pages (/, /spmb, /belajar, /404)"]
    U --> GATE["ModuleEntryGate (Level 1-3, Visual Preview, QR Deep-Links)"]
    GATE --> BAH["Bahasa Indonesia (/belajar/bahasa)"]
    GATE --> NUM["Numerasi Dasar (/belajar/numerasi)"]
    GATE --> PEN["Pengetahuan Umum (/belajar/pengetahuan)"]
    BAH --> SIBI["Self-Hosted MediaPipe WASM + 24-Letter SIBI MLP"]
    BAH & NUM & PEN --> TTS["On-Demand Piper Q8 ONNX TTS (id_ID)"]
    BAH & NUM & PEN --> SUM["Instant Summary + Optional PPI Name + Local Telemetry"]
    SUM --> REKAP["Local Recap & Excel/CSV Export (/belajar/rekap)"]
    SUM -. "Optional Async (IndexedDB BYOK)" .-> OR["OpenRouter Diagnostic Review"]
```

For architecture, decisions, full module capacity tables, maintenance instructions, and PKM-PM planning notes, see [docs/architecture.md](docs/architecture.md), [docs/decisions.md](docs/decisions.md), [docs/learning-hub-curriculum.md](docs/learning-hub-curriculum.md), [docs/sibi-model-benchmark.md](docs/sibi-model-benchmark.md), [docs/content-maintenance.md](docs/content-maintenance.md), and [docs/pkm-notes.md](docs/pkm-notes.md).

## Quickstart

```sh
pnpm install
pnpm dev
```

Build and deploy to Cloudflare using Wrangler:

```sh
pnpm build
npx wrangler deploy
```

## Development & Commands

| Task | Command | Notes |
| :--- | :--- | :--- |
| Dev | `pnpm dev` | Starts local Astro dev server on `http://localhost:4321` |
| Test | `pnpm test` | Runs all Vitest suites (engine, modules, morphology, ML, TTS, telemetry, UI, headers) |
| Lint & Check | `pnpm check` | Runs `astro check` strict TypeScript and template diagnostics |
| Build | `pnpm build` | Produces static `dist/` with WebP images, Mulberry SVGs, self-hosted fonts/MediaPipe, `sw.js`, and `_headers` |
| Deploy | `npx wrangler deploy` | Publishes `dist/` to Cloudflare worker `slbbc` via `wrangler.jsonc` |
