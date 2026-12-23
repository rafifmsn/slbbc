# Content Maintenance & Deployment Guide

This guide explains how school administrators or developers update school profile data, school photos, and deploy updates locally without any CMS or backend database.

## 1. Updating School Text, Numbers, Badges & SPMB Info

Edit [src/data/school.json](../src/data/school.json) directly.
Changes automatically propagate to the navbar, hero section, stat cards, service cards, SPMB page, footer, Schema.org metadata, and inline SVG badges (`BadgeAkreditasi.astro` and `BadgeSekolahGratis.astro`).

Key editable sections in `src/data/school.json`:

* **Identity & Accreditation:** `name`, `npsn`, `accreditation`, `accreditationGrade`, `accreditationIssuer`, `accreditationYearRange`, `accreditationSk`, `accreditationPeriod`, and `showAccreditationBadge` (`true`/`false`).
* **Free School & SPMB:** `academicYear`, `freeSchoolProgram`, `freeSchoolBadgeTop`, `freeSchoolBadgeBottom`, `freeSchoolPill`, `freeSchoolDecree`, `freeSchoolQuota`, `freeSchoolPortalUrl`, `showFreeSchoolBadge`, and `spmb.steps[]` / `spmb.documents[]`.
* **Dynamic Stat Cards (`statCards[]`):** Add, edit, or reorder objects with `{ value, title, description, color }` (`purple`, `blue`, `green`, `orange`).
* **Services & Grades (`services[]`, `grades[]`):** Update Tipe B / Tipe C descriptions, bullet highlights, or grade summaries.
* **Schedule & Facilities:** `curriculum`, `schedule`, and `facilitiesSummary[]`.
* **Contacts:** `address`, `shortAddress`, `phoneOffice`, `whatsappDisplay`, `whatsappHref`, `email`, and `mapsUrl`.

## 2. Replacing School Photos (Fixed Filename Constraints)

School photos are imported statically at build time so Astro optimizes them into responsive WebP variants.
To replace a photo without editing code, overwrite the exact filename in its directory while matching the recommended aspect ratio:

| Location & Exact Filename | Where It Appears | Recommended Aspect Ratio |
| :--- | :--- | :--- |
| `src/assets/photos/hero-group.png` | Landing page hero frame (`/`) | 4:3 landscape (min 1280x960) |
| `src/assets/photos/students-card.png` | Services scalloped portrait (`/`) | 1:1 square (min 640x640) |
| `src/assets/photos/school-entrance.png` | Location & contact section (`/`) | 4:3 landscape (min 960x720) |
| `public/og-image.jpg` | Social media share preview (WhatsApp, OpenGraph) | 1200x630 JPG |

## 3. Offline Indonesian Neural TTS (`Bacakan`)

The `Bacakan` button runs a self-hosted quantized Piper Indonesian model (`public/vendor/piper/id_ID-news_tts-medium-q8.onnx`, 15.75 MiB, MIT) via ONNX Runtime Web and eSpeak-NG WASM, so no OS voice pack installation is required on Windows, Linux, Android, or macOS.
To prepare a device for offline classroom use with audio, click `Bacakan` once while connected to the internet so the Service Worker stores `/vendor/piper/*` in its persistent offline cache.

## 4. Building & Deploying Locally via Wrangler

Prerequisites on Windows/Linux/macOS: Node.js LTS, `pnpm`, and a one-time `npx wrangler login`.

```sh
pnpm check
pnpm test
pnpm build
npx wrangler deploy
```

Connected PWA clients automatically detect the updated `sw.js` hash on their next online visit and refresh cached assets in the background.
