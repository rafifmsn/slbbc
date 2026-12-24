# Engineering Decisions

This document records the core architectural and pedagogical trade-offs made for the SLB B-C Sumber Budi platform.

## Astro 5 SSG + React 19 Islands

Public school pages (`/`, `/spmb`, `/belajar`, `/404`) need fast first paint on low-bandwidth school connections and zero runtime JavaScript.
Interactive learning modules (`/belajar/bahasa`, `/belajar/numerasi`, `/belajar/pengetahuan`) and the local teacher recap page (`/belajar/rekap`) mount isolated React 19 islands (`client:only="react"`).

## Centralized `school.json`, Data-Driven SVG Badges & Local Wrangler Deploy

All mutable school profile data (statistics cards array, services array, grades, schedule/facilities, accreditation details, SPMB steps/documents, and contact links) lives in `src/data/school.json` wrapped by typed `src/data/school.ts`.
Accreditation and Free School stamps (`BadgeAkreditasi.astro`, `BadgeSekolahGratis.astro`) render inline SVGs driven directly from `school.json` with visibility flags so annual or 5-year renewals require editing JSON only.
Deployment remains local via `pnpm build && npx wrangler deploy` rather than introducing a CMS OAuth proxy or backend service.

## Self-Hosted Lexend Typography

Google Fonts links break offline and add external network dependencies.
Self-hosting the variable **Lexend** typeface (`public/fonts/lexend-variable.ttf`, ~174 KB raw, SIL OFL) eliminates external font requests while reducing letter crowding and cognitive load for deaf students learning standard Indonesian and students with intellectual disabilities.

## Click-to-Speak Piper Q8 ONNX TTS (`id_ID`) Over OS-Only Web Speech

Browser `window.speechSynthesis` relies on OS speech packs that are often absent or disabled on Linux/Brave or unconfigured devices, causing silent failure.
Self-hosting the MIT-licensed INT8 quantized Indonesian Piper voice (`okasi/piper-indonesian-news-tts-onnx-q8`, 15.75 MiB) alongside `onnxruntime-web` WASM (12.1 MiB) and `@diffusionstudio/piper-wasm` eSpeak-NG phonemizer (17.2 MiB data + 621 KB WASM) under `public/vendor/piper/` keeps every individual file safely under Cloudflare Workers Assets' 25 MiB per-file limit while delivering consistent, natural Indonesian audio across every OS and browser (with Web Speech API kept only as a fallback if WASM fails).
Assets are lazy-loaded strictly on the first `Bacakan` click (zero bytes downloaded for users who never use audio), cached permanently in persistent `CacheStorage` (`slbbc-piper-v1`) and in-RAM Emscripten buffers (`wasmBinary` + `getPreloadedPackage`), streamed sentence-by-sentence for low time-to-first-audio, and never auto-played on navigation so classroom TVs for Type B students stay silent unless requested.
Spoiler-safe speech builders (`src/lib/belajar/tts.ts`) prevent reading hidden target `photoLabel` answers in spelling or identification prompts.

## Offline-First PWA & Self-Hosted MediaPipe Runtime

To ensure zero broken icons or camera failures without internet, MediaPipe's `vision_bundle.mjs`, WASM binaries, and `hand_landmarker.task` are self-hosted in `public/vendor/mediapipe/` and removed from external CDN CSP allowances.
A zero-dependency Astro build hook (`src/lib/pwa/swIntegration.ts`) emits a content-hashed `dist/sw.js` that precaches all static routes, scripts, CSS, Lexend font, SVGs, and `sibi-mlp.json`, warms SIMD MediaPipe files in a dedicated cache, matches offline navigations with `ignoreSearch: true` (so QR query parameters work offline), and updates automatically when reconnected.

## Capability Levels (Level 1-3) & Visual Entry Previews

UI level selectors use plain capability labels (`Level 1 - Dasar`, `Level 2 - Menengah`, `Level 3 - Lanjut`) instead of rigid `SD/SMP/SMA` or Kurikulum Merdeka `Fase A / B-C / D-F` jargon.
`ModuleEntryGate` shows a compact visual mini-preview for each selected topic (letter tiles, affix equations, colored SPOK chips, mini Rupiah bills, clock SVG, or numbered steps) so teachers can skim topics at a glance without reading dense prose.

## Zero-Friction Local Telemetry, PPI Naming & `/belajar/rekap`

Sessions never require login or upfront student names.
Each completed round across all 3 modules automatically writes a compact record (~250 bytes) to `localStorage` (`slbbc:v1:telemetry`) to support PKM-PM baseline vs. post-program aggregation by date.
Teachers can optionally attach a student name (with local autocomplete) and print a single session (`@media print`) on `SessionSummaryCard`, or open `/belajar/rekap` to filter by optional start/end dates and student status (`Semua Sesi`, `Dengan Nama`, `Tanpa Nama (Anonim)`, or individual student), browse paginated 25-row history tables without DOM lag, view inline SVG trend/module charts, and export multi-sheet `.xlsx` (via a zero-dependency pure-TS OOXML builder) or UTF-8 BOM `.csv`.

## 88-Feature Static SIBI MLP & Omitting J/Z from Camera

Retraining on the 10-participant `juanjodurillo/asl-hg` dataset with aspect-corrected landmarks, 15 rotation-invariant finger-curl cosines, and 10 pairwise fingertip/knuckle distances (`88 -> 96 -> 48 -> 24`, 104.3 KB JSON) achieved 98.93% unseen-participant accuracy across the 24 static letters (`A`-`I`, `K`-`Y`).
Dynamic motion letters `J` and `Z` are intentionally omitted from static camera classification and handled via direct keyboard entry, matching standard static fingerspelling pipelines and avoiding fragile motion heuristics.
Camera input remains scoped to Bahasa Indonesia text-input exercises.

## Local IndexedDB AES-GCM for Optional BYOK OpenRouter

Optional OpenRouter API keys are encrypted locally in IndexedDB with a non-extractable Web Crypto AES-256-GCM key and send strictly anonymized telemetry, failing silently back to the instant deterministic summary whenever offline or unconfigured.
