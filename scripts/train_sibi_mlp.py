#!/usr/bin/env python3
"""Train a compact 24-letter static SIBI MLP classifier from MediaPipe 3D landmarks."""

from __future__ import annotations

import json
import math
import random
import struct
from pathlib import Path

STATIC_SIBI_LETTERS = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I",
    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y",
]


def load_npy_63(path: Path) -> list[float]:
    data = path.read_bytes()
    if data[:6] != b"\x93NUMPY":
        raise ValueError(f"Invalid .npy magic in {path}")
    major = data[6]
    if major == 1:
        header_len = struct.unpack("<H", data[8:10])[0]
        offset = 10 + header_len
    else:
        header_len = struct.unpack("<I", data[8:12])[0]
        offset = 12 + header_len
    header = data[10 if major == 1 else 12 : offset].decode("latin1")
    payload = data[offset:]
    if "<f8" in header or "float64" in header:
        vals = list(struct.unpack(f"<{len(payload) // 8}d", payload))
    elif "<f4" in header or "float32" in header:
        vals = list(struct.unpack(f"<{len(payload) // 4}f", payload))
    else:
        raise ValueError(f"Unsupported dtype in {path}: {header}")
    if len(vals) != 63:
        raise ValueError(f"Expected 63 values in {path}, got {len(vals)}")
    return vals


def normalize_landmarks(raw63: list[float], mirror_x: bool = False) -> list[float]:
    wx, wy, wz = raw63[0], raw63[1], raw63[2]
    dx = raw63[9 * 3] - wx
    dy = raw63[9 * 3 + 1] - wy
    dz = raw63[9 * 3 + 2] - wz
    scale = math.sqrt(dx * dx + dy * dy + dz * dz)
    if scale < 1e-6:
        scale = 1.0
    out: list[float] = []
    for i in range(21):
        x = (raw63[i * 3] - wx) / scale
        y = (raw63[i * 3 + 1] - wy) / scale
        z = (raw63[i * 3 + 2] - wz) / scale
        if mirror_x:
            x = -x
        out.extend((x, y, z))
    return out


def main() -> None:
    import numpy as np

    dataset_dir = Path("docs/dataset/asl/landmarks")
    output_path = Path("public/models/sibi-mlp.json")
    output_path.parent.mkdir(parents=True, exist_ok=True)

    train_x, train_y, val_x, val_y = [], [], [], []
    rng = random.Random(42)

    for class_idx, letter in enumerate(STATIC_SIBI_LETTERS):
        files = sorted((dataset_dir / letter).glob("*.npy"))
        rng.shuffle(files)
        split = int(len(files) * 0.85)
        for idx, file_path in enumerate(files):
            raw = load_npy_63(file_path)
            norm = normalize_landmarks(raw, mirror_x=False)
            norm_m = normalize_landmarks(raw, mirror_x=True)
            if idx < split:
                train_x.extend((norm, norm_m))
                train_y.extend((class_idx, class_idx))
            else:
                val_x.extend((norm, norm_m))
                val_y.extend((class_idx, class_idx))

    X_tr = np.array(train_x, dtype=np.float32)
    y_tr = np.array(train_y, dtype=np.int64)
    X_va = np.array(val_x, dtype=np.float32)
    y_va = np.array(val_y, dtype=np.int64)

    np_rng = np.random.default_rng(42)
    w1 = (np_rng.standard_normal((63, 64)) * math.sqrt(2.0 / 63)).astype(np.float32)
    b1 = np.zeros(64, dtype=np.float32)
    w2 = (np_rng.standard_normal((64, 32)) * math.sqrt(2.0 / 64)).astype(np.float32)
    b2 = np.zeros(32, dtype=np.float32)
    w3 = (np_rng.standard_normal((32, 24)) * math.sqrt(2.0 / 32)).astype(np.float32)
    b3 = np.zeros(24, dtype=np.float32)

    params = [w1, b1, w2, b2, w3, b3]
    m = [np.zeros_like(p) for p in params]
    v = [np.zeros_like(p) for p in params]
    lr = 0.004
    batch_size = 128
    step = 0

    for epoch in range(1, 51):
        perm = np_rng.permutation(len(X_tr))
        X_tr, y_tr = X_tr[perm], y_tr[perm]
        for start in range(0, len(X_tr), batch_size):
            xb = X_tr[start : start + batch_size]
            yb = y_tr[start : start + batch_size]
            bs = len(xb)

            z1 = xb @ w1 + b1
            a1 = np.maximum(0.0, z1)
            z2 = a1 @ w2 + b2
            a2 = np.maximum(0.0, z2)
            logits = a2 @ w3 + b3
            logits -= logits.max(axis=1, keepdims=True)
            exp_l = np.exp(logits)
            probs = exp_l / exp_l.sum(axis=1, keepdims=True)

            dlogits = probs.copy()
            dlogits[np.arange(bs), yb] -= 1.0
            dlogits /= bs

            gw3 = a2.T @ dlogits + 1e-4 * w3
            gb3 = dlogits.sum(axis=0)
            da2 = dlogits @ w3.T
            dz2 = da2 * (z2 > 0)
            gw2 = a1.T @ dz2 + 1e-4 * w2
            gb2 = dz2.sum(axis=0)
            da1 = dz2 @ w2.T
            dz1 = da1 * (z1 > 0)
            gw1 = xb.T @ dz1 + 1e-4 * w1
            gb1 = dz1.sum(axis=0)

            step += 1
            for i, (p, g) in enumerate(zip(params, [gw1, gb1, gw2, gb2, gw3, gb3])):
                m[i] = 0.9 * m[i] + 0.1 * g
                v[i] = 0.999 * v[i] + 0.001 * (g * g)
                m_hat = m[i] / (1 - 0.9**step)
                v_hat = v[i] / (1 - 0.999**step)
                p -= lr * m_hat / (np.sqrt(v_hat) + 1e-8)

        if epoch % 10 == 0:
            va_logits = np.maximum(0.0, np.maximum(0.0, X_va @ w1 + b1) @ w2 + b2) @ w3 + b3
            acc = float((va_logits.argmax(axis=1) == y_va).mean())
            print(f"Epoch {epoch:02d} | val_acc={acc * 100:.2f}%")

    def round_flat(arr: np.ndarray) -> list[float]:
        return [round(float(x), 4) for x in arr.reshape(-1)]

    payload = {
        "version": 1,
        "letters": STATIC_SIBI_LETTERS,
        "layers": [
            {"in": 63, "out": 64, "activation": "relu", "w": round_flat(w1), "b": round_flat(b1)},
            {"in": 64, "out": 32, "activation": "relu", "w": round_flat(w2), "b": round_flat(b2)},
            {"in": 32, "out": 24, "activation": "softmax", "w": round_flat(w3), "b": round_flat(b3)},
        ],
    }
    output_path.write_text(json.dumps(payload, separators=(",", ":")))
    print(f"Saved {output_path} ({output_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
