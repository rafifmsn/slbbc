# Engineering Decisions

This document records the core architectural trade-offs made for the SLB B-C Sumber Budi platform.

## Astro 5 SSG + React 19 Islands

Public school pages (`/`, `/spmb`, `/404`) need fast first paint on low-bandwidth school connections and zero runtime JavaScript.
The `/belajar` hub requires rich keyboard state, SPOK tile manipulation, camera lifecycle cleanup, and async summary loading.
Using Astro 5 for static pages with a single React 19 island (`client:load`) on `/belajar` avoids shipping React to visitors reading school or SPMB info while keeping interactive UI logic maintainable and testable with Vitest.

## Zero-Database Static Hosting on Cloudflare

PKM-PM sustainability rules prohibit reliance on paid backend servers or expiring software leases after the 3-4 month program concludes.
Storing mastery progress in `localStorage` and optional teacher AI keys in IndexedDB keeps hosting 100% static and zero-maintenance via `wrangler.jsonc` (`dist/`).

## Mulberry AAC Symbols vs. Decorative SVG Chrome

SLB teachers require all learning content to depict clear, concrete concepts so deaf elementary students build accurate mental models.
Playful custom SVG mascots (`public/svg/`) are used for landing page sections, module cards, and summary chrome, while `/belajar/bahasa` exercises render 582 curated Mulberry AAC SVG symbols (`public/symbols/mulberry/`, CC BY-SA 2.0 UK) on high-contrast cream cards with text fallbacks.

## 88-Feature Multi-Person SIBI MLP Over Raw Landmarks

Initial training on single-signer consecutive frames (`borisgraudt`) hit 100% random-split validation accuracy but failed live due to pose memorization and webcam aspect-ratio stretching.
Retraining on the 10-participant `juanjodurillo/asl-hg` dataset with aspect-corrected landmarks plus 15 rotation-invariant finger-curl cosines and 10 pairwise fingertip/knuckle distances (`88 -> 96 -> 48 -> 24`, 104.3 KB JSON) achieved 98.93% unseen-participant accuracy with zero ML runtime framework overhead in the browser.
Dynamic letters `J` and `Z` are intentionally handled via keyboard input rather than adding a fragile temporal sequence model.

## Local IndexedDB AES-GCM for Optional BYOK OpenRouter

Bundling an API key in a static frontend exposes credentials publicly, while requiring a backend proxy violates zero-maintenance hosting.
Encrypting the teacher's optional OpenRouter key locally in IndexedDB with a non-extractable Web Crypto AES-256-GCM key keeps the key out of plaintext storage and repository builds, while failing silently back to the instant deterministic summary whenever offline or unconfigured.
