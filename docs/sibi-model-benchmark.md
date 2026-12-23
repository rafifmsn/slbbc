# SIBI Static Hand-Landmark Model Benchmark

This document records the training configuration, feature pipeline, unseen-participant evaluation, and cross-dataset generalization benchmark for `public/models/sibi-mlp.json` (version 2).

## Model Overview

* **Scope:** 24 static SIBI/ASL fingerspelling letters (`A`-`I`, `K`-`Y`). Dynamic motion letters (`J` and `Z`) are handled via automatic keyboard prompt in `SibiCameraPanel.tsx`.
* **Architecture:** 3-layer MLP (`88 -> 96 (ReLU) -> 48 (ReLU) -> 24 (Softmax)`), exported as compact JSON (`104.3 KB`) for zero-framework pure `Float32Array` browser inference.
* **Feature Vector (88 dimensions):** 63 aspect-ratio-corrected, wrist-centered, palm-scale-normalized 3D MediaPipe landmarks + 15 rotation-invariant finger-curl cosines + 10 key fingertip/knuckle pairwise distances.
* **Training Dataset:** `juanjodurillo/asl-hg` on Hugging Face (CC BY 4.0), participant-disjoint split (`train`: 16,066 detected hands across P1-P8; `test`: 3,769 detected hands across unseen P9-P10).
* **Augmentation & Optimization:** 4x training augmentation (X-axis mirroring for left/right hands, Z-roll rotation +/-20 deg, X/Y scale jitter, Gaussian landmark noise), AdamW (`lr=3e-3`, `weight_decay=1e-3`), Dropout `0.2`, label smoothing `0.05`, CosineAnnealingLR for 60 epochs.
* **Live Browser Runtime:** Self-hosted `@mediapipe/tasks-vision` `HandLandmarker` WASM and `hand_landmarker.task` (`public/vendor/mediapipe/`, `numHands: 1`), `0.50` confidence threshold, 8-frame majority-vote smoothing window (minimum 4/8 agreement), and `700 ms` dwell timer before committing a letter.

## Unseen-Participant Validation (`juanjodurillo/asl-hg`, Best Epoch)

Overall unseen-participant validation accuracy: **98.93%** (7,538 mirrored + unmirrored validation vectors from P9-P10).

| Letter | Accuracy | Eval Samples | Notes |
| --- | --- | --- | --- |
| A | N/A | 0 | Closed-fist `A` frames were filtered by MediaPipe `min_hand_detection_confidence=0.4` in P9-P10; verified 50/50 on `borisgraudt` below |
| B | 100.0% | 400 | |
| C | 96.2% | 208 | |
| D | 100.0% | 400 | |
| E | 100.0% | 400 | |
| F | 100.0% | 400 | |
| G | 100.0% | 400 | |
| H | 97.8% | 400 | |
| I | 100.0% | 400 | |
| K | 100.0% | 400 | |
| L | 100.0% | 400 | |
| M | 95.1% | 370 | |
| N | 100.0% | 202 | |
| O | 100.0% | 6 | Low MediaPipe detection rate on `asl-hg` test images |
| P | 100.0% | 400 | |
| Q | 100.0% | 200 | |
| R | 97.0% | 400 | |
| S | 100.0% | 200 | |
| T | 0.0% | 2 | Only 2 detected test frames in `asl-hg`; verified 50/50 on `borisgraudt` below |
| U | 100.0% | 400 | |
| V | 100.0% | 400 | |
| W | 100.0% | 400 | |
| X | 92.0% | 376 | |
| Y | 99.5% | 374 | |

## Cross-Dataset Generalization (`borisgraudt/asl-alphabet-hand-landmarks`, 50 samples/letter)

To verify generalization to a completely independent camera and signer not seen during training, the `asl-hg`-trained model was evaluated on 50 held-out samples per letter from `borisgraudt/asl-alphabet-hand-landmarks` (CC0):

| Letter | Correct / 50 | Accuracy | Primary Confusions |
| --- | --- | --- | --- |
| A | 50 / 50 | 100.0% | None |
| B | 50 / 50 | 100.0% | None |
| C | 50 / 50 | 100.0% | None |
| D | 50 / 50 | 100.0% | None |
| E | 50 / 50 | 100.0% | None |
| F | 50 / 50 | 100.0% | None |
| G | 0 / 50 | 0.0% | `T` (50) due to sideways hand orientation difference between datasets |
| H | 0 / 50 | 0.0% | `O` (42), `T` (5), `G` (3) due to sideways hand orientation difference |
| I | 50 / 50 | 100.0% | None |
| K | 46 / 50 | 92.0% | `R` (2), `A` (1), `S` (1) |
| L | 50 / 50 | 100.0% | None |
| M | 14 / 50 | 28.0% | `S` (33), `A` (3) due to thumb tuck occlusion |
| N | 50 / 50 | 100.0% | None |
| O | 42 / 50 | 84.0% | `E` (7), `B` (1) |
| P | 0 / 50 | 0.0% | `E` (48), `O` (2) due to downward hand orientation difference |
| Q | 50 / 50 | 100.0% | None |
| R | 44 / 50 | 88.0% | `U` (6) |
| S | 50 / 50 | 100.0% | None |
| T | 50 / 50 | 100.0% | None |
| U | 50 / 50 | 100.0% | None |
| V | 43 / 50 | 86.0% | `U` (7) |
| W | 49 / 50 | 98.0% | `B` (1) |
| X | 34 / 50 | 68.0% | `D` (16) |
| Y | 50 / 50 | 100.0% | None |

## Practical Notes for Classroom Use

* Live hand poses perform significantly better than holding flat printed photos up to the webcam, because MediaPipe's 3D depth estimation (`z`) relies on real hand depth cues for closed-fist letters (`A`, `M`, `N`, `S`, `T`).
* Letters `J` and `Z` require wrist/finger motion and are intentionally excluded from static classification; `SibiCameraPanel.tsx` prompts direct keyboard entry whenever the next target letter is `J` or `Z`.
* One-click fallback to keyboard mode remains visible at all times so students are never blocked by lighting or camera angles.
