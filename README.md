# rafifmsn/slbbc

![Astro 5](https://img.shields.io/badge/Astro-5-BC52EE?logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)

A zero-maintenance, static-first web platform and visual learning hub for **SLB B-C Sumber Budi** (NPSN `20103058`, Akreditasi A, Jakarta Selatan), deployed at `https://slbbc.rafifmsn.com`.
It combines static school profile and SPMB pages (`/`, `/spmb`) with a 3-module interactive learning hub (`/belajar`) covering **Bahasa Indonesia & Literasi**, **Numerasi Dasar**, and **Pengetahuan Umum** across 3 capability levels (`Dasar / Matrikulasi`, `SDLB`, `SMPLB / SMALB`) designed for classroom TVs, laptops, and phones.

## Motivation

Teachers at SLB B-C Sumber Budi need concise, visual interactive worksheets tailored primarily for deaf (tunarungu, SLB-B) students while remaining accessible at foundational levels for intellectual-disability (tunagrahita, SLB-C) students.
Generic edtech platforms rely on audio cues, paid accounts, or backend databases that fail on low-bandwidth school Wi-Fi and break after community programs end.
This platform runs 100% statically on Cloudflare with zero backend maintenance, 582 curated Mulberry AAC SVG symbols (CC BY-SA 2.0 UK), parametric inline math SVGs, pre-session visual summary cards, Shuffle-Bag + BKT client-side mastery tracking, and optional on-device SIBI camera recognition.

## Architecture Overview

```mermaid
flowchart LR
    U["Student / Teacher"] --> PUB["Static Astro Pages (/, /spmb, /belajar, /404)"]
    U --> GATE["Shared Level + Topic Entry Gate & Ringkasan Singkat"]
    GATE --> BAH["Bahasa Indonesia (/belajar/bahasa)"]
    GATE --> NUM["Numerasi Dasar (/belajar/numerasi)"]
    GATE --> PEN["Pengetahuan Umum (/belajar/pengetahuan)"]
    BAH --> SIBI["Optional MediaPipe Hands WASM + 24-Letter SIBI MLP"]
    BAH & NUM & PEN --> SUM["Instant Deterministic Summary"]
    SUM -. "Optional Async (IndexedDB BYOK)" .-> OR["OpenRouter Diagnostic Review"]
```

For end-to-end sequence details, rubrics, and subsystem trade-offs, see [docs/architecture.md](docs/architecture.md), [docs/decisions.md](docs/decisions.md), [docs/learning-hub-curriculum.md](docs/learning-hub-curriculum.md), and [docs/sibi-model-benchmark.md](docs/sibi-model-benchmark.md).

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
| Test | `pnpm test` | Runs all Vitest suites (engine, modules, morphology, ML, UI, security headers) |
| Lint & Check | `pnpm check` | Runs `astro check` strict TypeScript and template diagnostics |
| Build | `pnpm build` | Produces optimized static `dist/` with WebP images, Mulberry SVGs, sitemap, and `_headers` |
| Deploy | `npx wrangler deploy` | Publishes `dist/` to Cloudflare worker `slbbc` via `wrangler.jsonc` |
