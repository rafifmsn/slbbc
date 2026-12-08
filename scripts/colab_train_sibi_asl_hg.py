#!/usr/bin/env python3
"""
Google Colab training script for SLB B-C Sumber Budi 24-letter static SIBI MLP.

Uses the participant-disjoint `juanjodurillo/asl-hg` Hugging Face dataset (CC BY 4.0,
10 distinct subjects) so validation accuracy measures true cross-user generalization.

Colab quickstart:
  1. Mount Google Drive:
       from google.colab import drive
       drive.mount('/content/drive')
  2. Install dependencies:
       !pip -q install datasets mediapipe torch numpy pillow tqdm
  3. Set BASE_DIR below (or via env var `SIBI_BASE_DIR`) and run:
       !python colab_train_sibi_asl_hg.py
  4. Copy `<BASE_DIR>/sibi-mlp.json` into `public/models/sibi-mlp.json` in this repo.
"""

from __future__ import annotations

import json
import math
import os
import urllib.request
from pathlib import Path

import mediapipe as mp
import numpy as np
import torch
import torch.nn as nn
from datasets import load_dataset
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision
from tqdm import tqdm

# Point this to your Google Drive folder (or override via SIBI_BASE_DIR env var).
BASE_DIR = Path(os.environ.get("SIBI_BASE_DIR", "/content/drive/MyDrive/slbbc-sibi"))
BASE_DIR.mkdir(parents=True, exist_ok=True)

CACHE_NPZ = BASE_DIR / "asl_hg_landmarks_24.npz"
MODEL_OUT = BASE_DIR / "sibi-mlp.json"
HAND_TASK_PATH = BASE_DIR / "hand_landmarker.task"
HAND_TASK_URL = (
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/"
    "hand_landmarker/float16/1/hand_landmarker.task"
)

STATIC_SIBI_LETTERS = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I",
    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y",
]
LETTER_TO_IDX = {ch: i for i, ch in enumerate(STATIC_SIBI_LETTERS)}

# Must match `src/lib/sibi/normalizeLandmarks.ts` 1:1.
JOINT_TRIPLETS = [
    (0, 1, 2), (1, 2, 3), (2, 3, 4),
    (0, 5, 6), (5, 6, 7), (6, 7, 8),
    (0, 9, 10), (9, 10, 11), (10, 11, 12),
    (0, 13, 14), (13, 14, 15), (14, 15, 16),
    (0, 17, 18), (17, 18, 19), (18, 19, 20),
]

DISTANCE_PAIRS = [
    (4, 8), (4, 12), (4, 16), (4, 20),
    (4, 10),
    (8, 12), (12, 16), (16, 20),
    (8, 0), (20, 0),
]


def ensure_hand_landmarker_model() -> Path:
    if not HAND_TASK_PATH.exists():
        print(f"Downloading MediaPipe hand_landmarker.task to {HAND_TASK_PATH}...")
        urllib.request.urlretrieve(HAND_TASK_URL, HAND_TASK_PATH)
    return HAND_TASK_PATH


def normalize_landmarks(pts_21x3: np.ndarray, aspect_ratio: float = 1.0) -> np.ndarray:
    pts = pts_21x3.astype(np.float32).copy()
    wrist = pts[0].copy()
    pts[:, 0] = (pts[:, 0] - wrist[0]) * aspect_ratio
    pts[:, 1] = pts[:, 1] - wrist[1]
    pts[:, 2] = (pts[:, 2] - wrist[2]) * aspect_ratio
    scale = float(np.linalg.norm(pts[9]))
    if scale > 1e-6:
        pts /= scale
    return pts


def extract_features_88(pts_21x3: np.ndarray) -> np.ndarray:
    flat = pts_21x3.reshape(63)
    angles = []
    for a, b, c in JOINT_TRIPLETS:
        v1 = pts_21x3[b] - pts_21x3[a]
        v2 = pts_21x3[c] - pts_21x3[b]
        denom = float(np.linalg.norm(v1) * np.linalg.norm(v2))
        cos = float(np.dot(v1, v2) / denom) if denom > 1e-6 else 0.0
        angles.append(max(-1.0, min(1.0, cos)))
    dists = [float(np.linalg.norm(pts_21x3[b] - pts_21x3[a])) for a, b in DISTANCE_PAIRS]
    return np.concatenate([flat, np.array(angles, dtype=np.float32), np.array(dists, dtype=np.float32)])


def resolve_label(row: dict, label_names: list[str] | None) -> str | None:
    raw = row.get("label")
    if isinstance(raw, int) and label_names and 0 <= raw < len(label_names):
        text = str(label_names[raw]).strip().upper()
    else:
        text = str(raw).strip().upper()
    return text if text in LETTER_TO_IDX else None


def extract_or_load_landmarks() -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    if CACHE_NPZ.exists():
        print(f"Loading cached landmarks from {CACHE_NPZ}...")
        data = np.load(CACHE_NPZ)
        return data["X_train"], data["y_train"], data["X_val"], data["y_val"]

    ensure_hand_landmarker_model()
    options = vision.HandLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(HAND_TASK_PATH)),
        running_mode=vision.RunningMode.IMAGE,
        num_hands=1,
        min_hand_detection_confidence=0.4,
    )
    detector = vision.HandLandmarker.create_from_options(options)

    print("Loading juanjodurillo/asl-hg from Hugging Face...")
    ds = load_dataset("juanjodurillo/asl-hg")

    def process_split(split_ds, split_name: str) -> tuple[np.ndarray, np.ndarray]:
        label_feat = split_ds.features.get("label")
        label_names = getattr(label_feat, "names", None)
        xs, ys = [], []
        skipped = 0
        for row in tqdm(split_ds, desc=f"Extracting {split_name}"):
            letter = resolve_label(row, label_names)
            if letter is None:
                continue
            img = row["image"].convert("RGB")
            w, h = img.size
            aspect = float(w) / float(h) if h > 0 else 1.0
            mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.array(img))
            result = detector.detect(mp_img)
            if not result.hand_landmarks:
                skipped += 1
                continue
            lm = result.hand_landmarks[0]
            pts = np.array([[p.x, p.y, p.z] for p in lm], dtype=np.float32)
            xs.append(normalize_landmarks(pts, aspect_ratio=aspect))
            ys.append(LETTER_TO_IDX[letter])
        print(f"{split_name}: kept {len(xs)} hands, skipped {skipped} undetected.")
        return np.stack(xs), np.array(ys, dtype=np.int64)

    train_key = "train"
    val_key = "test" if "test" in ds else ("validation" if "validation" in ds else None)

    if val_key is not None:
        X_train, y_train = process_split(ds[train_key], train_key)
        X_val, y_val = process_split(ds[val_key], val_key)
    else:
        X_all, y_all = process_split(ds[train_key], train_key)
        rng = np.random.default_rng(42)
        perm = rng.permutation(len(X_all))
        split = int(len(X_all) * 0.85)
        X_train, y_train = X_all[perm[:split]], y_all[perm[:split]]
        X_val, y_val = X_all[perm[split:]], y_all[perm[split:]]

    detector.close()
    np.savez_compressed(CACHE_NPZ, X_train=X_train, y_train=y_train, X_val=X_val, y_val=y_val)
    print(f"Saved landmark cache to {CACHE_NPZ}")
    return X_train, y_train, X_val, y_val


def augment_hand(pts: np.ndarray, rng: np.random.Generator) -> np.ndarray:
    out = pts.copy()
    if rng.random() < 0.5:
        out[:, 0] = -out[:, 0]
    angle_z = rng.uniform(-0.35, 0.35)
    c, s = math.cos(angle_z), math.sin(angle_z)
    x_new = out[:, 0] * c - out[:, 1] * s
    y_new = out[:, 0] * s + out[:, 1] * c
    out[:, 0], out[:, 1] = x_new, y_new
    out[:, 0] *= rng.uniform(0.9, 1.1)
    out[:, 1] *= rng.uniform(0.9, 1.1)
    out += rng.normal(0.0, 0.015, size=out.shape).astype(np.float32)
    return out


class SibiMlp(nn.Module):
    def __init__(self) -> None:
        super().__init__()
        self.fc1 = nn.Linear(88, 96)
        self.fc2 = nn.Linear(96, 48)
        self.fc3 = nn.Linear(48, 24)
        self.drop = nn.Dropout(0.2)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.drop(torch.relu(self.fc1(x)))
        x = self.drop(torch.relu(self.fc2(x)))
        return self.fc3(x)


def export_model_json(model: SibiMlp, out_path: Path) -> None:
    model_cpu = model.eval().cpu()

    def pack_layer(fc: nn.Linear, activation: str) -> dict:
        w = fc.weight.detach().numpy().T.reshape(-1)
        b = fc.bias.detach().numpy().reshape(-1)
        return {
            "in": int(fc.in_features),
            "out": int(fc.out_features),
            "activation": activation,
            "w": [round(float(v), 4) for v in w],
            "b": [round(float(v), 4) for v in b],
        }

    payload = {
        "version": 2,
        "letters": STATIC_SIBI_LETTERS,
        "layers": [
            pack_layer(model_cpu.fc1, "relu"),
            pack_layer(model_cpu.fc2, "relu"),
            pack_layer(model_cpu.fc3, "softmax"),
        ],
    }
    out_path.write_text(json.dumps(payload, separators=(",", ":")))
    print(f"Exported {out_path} ({out_path.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    X_train_pts, y_train, X_val_pts, y_val = extract_or_load_landmarks()

    rng = np.random.default_rng(42)
    print("Building 88-feature vectors with 4x rotation/mirror/jitter augmentation...")
    train_feats, train_labels = [], []
    for pts, label in zip(X_train_pts, y_train):
        train_feats.append(extract_features_88(pts))
        train_labels.append(label)
        mirrored = pts.copy()
        mirrored[:, 0] = -mirrored[:, 0]
        train_feats.append(extract_features_88(mirrored))
        train_labels.append(label)
        for _ in range(2):
            train_feats.append(extract_features_88(augment_hand(pts, rng)))
            train_labels.append(label)

    val_feats, val_labels = [], []
    for pts, label in zip(X_val_pts, y_val):
        val_feats.append(extract_features_88(pts))
        val_labels.append(label)
        mirrored = pts.copy()
        mirrored[:, 0] = -mirrored[:, 0]
        val_feats.append(extract_features_88(mirrored))
        val_labels.append(label)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    X_tr = torch.tensor(np.stack(train_feats), dtype=torch.float32, device=device)
    y_tr = torch.tensor(np.array(train_labels), dtype=torch.long, device=device)
    X_va = torch.tensor(np.stack(val_feats), dtype=torch.float32, device=device)
    y_va = torch.tensor(np.array(val_labels), dtype=torch.long, device=device)

    model = SibiMlp().to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-3)
    epochs = 60
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=epochs)
    loss_fn = nn.CrossEntropyLoss(label_smoothing=0.05)

    best_acc = 0.0
    best_state = None
    batch_size = 256

    for epoch in range(1, epochs + 1):
        model.train()
        perm = torch.randperm(len(X_tr), device=device)
        for start in range(0, len(X_tr), batch_size):
            idx = perm[start : start + batch_size]
            opt.zero_grad()
            loss = loss_fn(model(X_tr[idx]), y_tr[idx])
            loss.backward()
            opt.step()
        sched.step()

        model.eval()
        with torch.no_grad():
            preds = model(X_va).argmax(dim=1)
            acc = float((preds == y_va).float().mean().item())
        if acc > best_acc:
            best_acc = acc
            best_state = {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}
        if epoch % 10 == 0 or epoch == epochs:
            print(f"Epoch {epoch:02d} | unseen-participant val_acc={acc * 100:.2f}% (best={best_acc * 100:.2f}%)")

    if best_state is not None:
        model.load_state_dict(best_state)

    model.eval()
    with torch.no_grad():
        preds = model(X_va).argmax(dim=1).cpu().numpy()
        y_true = y_va.cpu().numpy()
    print("\nPer-letter unseen-participant accuracy:")
    for idx, letter in enumerate(STATIC_SIBI_LETTERS):
        mask = y_true == idx
        if mask.any():
            acc_l = float((preds[mask] == idx).mean()) * 100
            print(f"  {letter}: {acc_l:5.1f}% ({int(mask.sum())} samples)")

    export_model_json(model, MODEL_OUT)


if __name__ == "__main__":
    main()
