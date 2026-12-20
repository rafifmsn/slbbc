# Engineering Decisions

This document records the core architectural trade-offs made for the SLB B-C Sumber Budi platform.

## Astro 5 SSG + React 19 Islands

Public school pages (`/`, `/spmb`, `/belajar`, `/404`) need fast first paint on low-bandwidth school connections and zero runtime JavaScript.
The three module playgrounds (`/belajar/bahasa`, `/belajar/numerasi`, `/belajar/pengetahuan`) require rich keyboard state, tile manipulation, camera lifecycle cleanup, and async summary loading.
Using Astro 5 for static pages with isolated React 19 islands (`client:only="react"`) on the module routes avoids shipping React to visitors reading school or SPMB info while keeping interactive UI logic maintainable and testable with Vitest.

## Zero-Database Static Hosting on Cloudflare

PKM-PM sustainability rules prohibit reliance on paid backend servers, CMS accounts, live video conferencing embeds, or expiring software leases after the program concludes.
Storing mastery progress and level preferences in `localStorage` and optional teacher AI keys in IndexedDB keeps hosting 100% static, offline-capable, and zero-maintenance via `wrangler.jsonc` (`dist/`).

## Capability Levels & Visual Bridging Over Rigid Grade Schedules

SLB B-C Sumber Budi serves both deaf (SLB-B) and intellectual-disability (SLB-C) students across combined classrooms.
Instead of rigid grade labels or an LMS schedule, every module opens with a pre-session `ModuleEntryGate` offering 3 capability levels mapped to KepKa BSKAP 046/2025 (`Dasar / Matrikulasi`, `SDLB`, `SMPLB / SMALB`), topic selection, and a 1-screen visual *Ringkasan Singkat* card before starting exercises.

## Right-Sized Visuals Per Subject

* **Bahasa Indonesia:** Uses 582 curated Mulberry AAC SVG symbols (`public/symbols/mulberry/`, CC BY-SA 2.0 UK) on high-contrast cream cards so concrete vocabulary builds accurate mental models.
* **Numerasi Dasar:** Uses parametric inline SVG components (`NumerasiVisualCard.tsx`) rather than static pictograms, enabling exact rendering of counts, Rupiah denominations, analog clocks, geometric dimensions, fractions, and tables with zero external assets.
* **Pengetahuan Umum:** Uses optional local Mulberry SVGs only for clean concrete matches alongside Task Analysis step-ordering cards.

## 88-Feature Static SIBI MLP & Omitting Standalone SIBI Module

Retraining on the 10-participant `juanjodurillo/asl-hg` dataset with aspect-corrected landmarks plus 15 rotation-invariant finger-curl cosines and 10 pairwise fingertip/knuckle distances (`88 -> 96 -> 48 -> 24`, 104.3 KB JSON) achieved 98.93% unseen-participant accuracy on the 24 static letters with zero ML runtime framework overhead.
Dynamic letters `J` and `Z` are intentionally omitted from camera detection (handled via direct keyboard input) rather than shipping a low-reliability heuristic, and the standalone *SIBI Dasar* hub card was removed so `/belajar` showcases three complete, active modules.

## Local IndexedDB AES-GCM for Optional BYOK OpenRouter

Bundling an API key in a static frontend exposes credentials publicly, while requiring a backend proxy violates zero-maintenance hosting.
Encrypting the teacher's optional OpenRouter key locally in IndexedDB with a non-extractable Web Crypto AES-256-GCM key keeps the key out of plaintext storage and repository builds, while failing silently back to the instant deterministic summary whenever offline or unconfigured.
