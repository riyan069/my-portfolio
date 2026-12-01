#!/usr/bin/env python3
"""
Accurate portrait matte for the hero image.

    python scripts/matte_portrait.py <original.jpg> <modnet.onnx> <out.png>

Pipeline
 1. MODNet (portrait matting, ONNX) → soft alpha at low resolution.
 2. Trimap from that alpha: sure-foreground / sure-background / an unknown
    band around every edge (hair, beard line, ears, glasses, shoulders).
 3. Known-background matting inside the band: the backdrop is a plain light
    studio wall, so with local estimates of the background colour B and the
    foreground colour F, alpha = <I − B, F − B> / |F − B|². This recovers
    individual hair strands at full resolution.
 4. Foreground decontamination: F = (I − (1 − α)·B) / α removes the old
    background's light spill from semi-transparent pixels (no halos/fringes).
 5. Gentle warm grade on the foreground only (no blur, no beauty filter).

Requirements: numpy, onnxruntime, pillow.
"""
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image


def box(a, r):
    """Separable box blur (mean filter) of radius r via cumulative sums."""
    if r <= 0:
        return a
    out = a
    for axis in (0, 1):
        pad = [(0, 0)] * out.ndim
        pad[axis] = (r + 1, r)
        c = np.cumsum(np.pad(out, pad, mode="edge"), axis=axis, dtype=np.float64)
        n = out.shape[axis]
        hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=axis)
        lo = np.take(c, np.arange(0, n), axis=axis)
        out = ((hi - lo) / (2 * r + 1)).astype(np.float32)
    return out


def normalized_blur(values, weights, r):
    """Fill/propagate colours from weighted pixels outward (normalized convolution)."""
    w = box(weights, r)[..., None]
    v = box(values * weights[..., None], r)
    return v / np.maximum(w, 1e-4)


def dilate(mask, r):
    return box(mask.astype(np.float32), r) > 1e-3


def erode(mask, r):
    return box(mask.astype(np.float32), r) > 1 - 1e-3


def modnet_alpha(img, model):
    h, w = img.shape[:2]
    ref = 512
    s = ref / max(h, w) if max(h, w) > ref else 1.0
    rh, rw = int(round(h * s / 32)) * 32, int(round(w * s / 32)) * 32
    small = np.asarray(Image.fromarray((img * 255).astype(np.uint8)).resize((rw, rh), Image.BICUBIC)).astype(np.float32) / 255
    x = ((small - 0.5) / 0.5).transpose(2, 0, 1)[None].astype(np.float32)
    sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
    a = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
    return np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255


def main(src, model, out):
    img = np.asarray(Image.open(src).convert("RGB")).astype(np.float32) / 255
    h, w = img.shape[:2]
    a0 = modnet_alpha(img, model)

    # 2. trimap (band width scales with image size)
    k = max(2, int(round(min(h, w) / 160)))  # ≈14px at 2239px
    fg = erode(a0 > 0.95, k)
    bg = erode(a0 < 0.05, k)
    band = ~(fg | bg)

    # 3. local colour models
    B = normalized_blur(img, bg.astype(np.float32), 6 * k)  # backdrop colour around each pixel
    F = normalized_blur(img, fg.astype(np.float32), 2 * k)  # nearby solid-foreground colour
    d = F - B
    denom = np.sum(d * d, axis=2)
    alpha_km = np.sum((img - B) * d, axis=2) / np.maximum(denom, 1e-4)
    alpha_km = np.clip(alpha_km, 0, 1)
    # where foreground and background colours are too similar, trust MODNet
    reliable = denom > 0.04
    # MODNet's confidence is a floor for interior pixels (skin highlights, ears),
    # the colour model decides the outer edge (individual hair strands)
    conf = np.clip((a0 - 0.5) / 0.45, 0, 1)
    conf = conf * conf * (3 - 2 * conf)
    alpha = a0.copy()
    km = np.where(a0 > 0.5, np.maximum(alpha_km, conf), alpha_km)
    alpha[band & reliable] = km[band & reliable]
    alpha[band & ~reliable] = a0[band & ~reliable]
    alpha[fg] = 1.0
    alpha[bg] = 0.0
    # remove isolated specks far from the subject (keep fine strands near it)
    near = dilate(a0 > 0.02, 4 * k)
    alpha[~near] = 0.0
    alpha[alpha < 0.03] = 0.0

    # 4. decontaminate foreground colour
    a3 = alpha[..., None]
    Fc = (img - (1 - a3) * B) / np.maximum(a3, 1e-3)
    Fc = np.clip(Fc, 0, 1)
    # low alpha: dividing by α amplifies noise and leaves light rims → thin
    # strands take the local foreground colour (dark hair / shirt)
    weak = np.clip((0.55 - alpha) / 0.35, 0, 1)[..., None]
    Fc = Fc * (1 - weak) + F * weak
    # high alpha: original pixels (no seams where the band meets solid foreground)
    t = np.clip((alpha - 0.88) / 0.11, 0, 1)[..., None]
    t = t * t * (3 - 2 * t)
    Fc = Fc * (1 - t) + img * t

    # choke ~½px: the source already carries a faint light halo on its outline
    alpha = np.clip((alpha - 0.12) / 0.88, 0, 1)

    # 5. gentle warm grade
    Fc[..., 0] = np.clip(Fc[..., 0] * 1.02 + 0.006, 0, 1)
    Fc[..., 2] = np.clip(Fc[..., 2] * 0.97, 0, 1)
    Fc = np.clip((Fc - 0.5) * 1.03 + 0.5, 0, 1)

    rgba = np.dstack([Fc, alpha])
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(out, optimize=True)
    print(f"matte {w}x{h} → {out}; band px: {int(band.sum())}, reliable {int((band & reliable).sum())}")


if __name__ == "__main__":
    main(*sys.argv[1:4])
