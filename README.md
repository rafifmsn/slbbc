# SLB B-C Sumber Budi Web Platform & Visual Learning Hub

![Astro 5](https://img.shields.io/badge/Astro-5-BC52EE?logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)

A zero-maintenance, static-first web platform and visual Indonesian learning hub for **SLB B-C Sumber Budi** (NPSN `20103058`, Akreditasi A, Jakarta Selatan), deployed at `https://slbbc.rafifmsn.com`.
It combines static school profile and SPMB pages (`/`, `/spmb`) with a multi-module learning hub (`/belajar`) and an interactive Indonesian literacy playground (`/belajar/bahasa`) designed for deaf (tunarungu) and intellectual-disability (tunagrahita) SDLB students on classroom TVs, laptops, and phones.

## Motivation

Teachers at SLB B-C Sumber Budi report that deaf students in upper elementary grades struggle with Indonesian sentence structure (SPOK), affixes (*imbuhan*), standard spelling (*kata baku*/EYD), and concrete vocabulary, while existing classroom TVs remain underutilized.
Generic edtech platforms rely on audio cues, paid accounts, or backend databases that fail on low-bandwidth school Wi-Fi and break after community programs end.
This platform runs 100% statically on Cloudflare with zero backend maintenance, 582 curated Mulberry AAC SVG symbols (CC BY-SA 2.0 UK), five interactive literacy modes, Shuffle-Bag + BKT client-side mastery tracking, and optional on-device SIBI camera recognition.

## Architecture Overview

```mermaid
flowchart LR
    U["Student / Teacher"] --> PUB["Static Astro Pages (/, /spmb, /belajar, /404)"]
    U --> HUB["React Island Literacy Hub (/belajar/bahasa)"]
    HUB --> ENG["5-Mode Generator + Shuffle-Bag + BKT (localStorage v2)"]
    HUB --> SIBI["Optional MediaPipe Hands WASM + 24-Letter SIBI MLP"]
    HUB --> SUM["Instant Deterministic Summary"]
    SUM -. "Optional Async (IndexedDB BYOK)" .-> OR["OpenRouter Diagnostic Review"]
```

The `/belajar` hub is structured around a typed module registry (`src/data/modules.ts`) so additional subject modules can be added incrementally alongside Bahasa Indonesia.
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
| Test | `pnpm test` | Runs all 13 Vitest suites (engine, morphology, ML, UI, security headers) |
| Lint & Check | `pnpm check` | Runs `astro check` strict TypeScript and template diagnostics |
| Build | `pnpm build` | Produces optimized static `dist/` with WebP images, Mulberry SVGs, sitemap, and `_headers` |
| Deploy | `npx wrangler deploy` | Publishes `dist/` to Cloudflare worker `slbbc` via `wrangler.jsonc` |
