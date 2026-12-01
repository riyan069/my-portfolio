#!/usr/bin/env python3
"""
make-portrait.py — accurate hero cut-out with strand-level hair alpha and no fringe.

    python scripts/make-portrait.py                      # uses the cached MODNet matte
    python scripts/make-portrait.py --modnet modnet.onnx # re-run MODNet first (needs onnxruntime)

Input   assets/photo/riyan-original.jpg       untouched original (2239×2365)
        assets/photo/riyan-modnet-alpha.png   cached base matte (MODNet + known-background matting)
Output  assets/photo/riyan-portrait-master.png  RGBA, export size, alpha-bled
        docs/portrait-check/*.png               composites + 400 % crops + halo score
Then    npm run portrait                         encodes AVIF / WebP / PNG + icons from the master

Steps
 1. Base matte (MODNet portrait matting) → trimap: sure-FG / sure-BG / unknown band,
    widened in the hair zone so loose strands are solved, not thresholded.
 2. Closed-form matting (Levin et al.) inside the band, using the fast large-kernel
    matting-Laplacian operator (He et al. 2010) and conjugate gradients — the same
    closed-form solution pymatting computes, implemented in numpy.
 3. Clean-up: ½px-equivalent choke in the hair/shoulder zone only (never the face),
    stray islands removed, interior holes filled.
 4. Foreground colour: the backdrop is a near-uniform light wall, so the true colour is
    solved exactly: F = (C − (1 − α)·B) / α with B sampled from the backdrop. Thin strands
    fall back to the local hair colour; solid pixels keep the original colour.
 5. Alpha bleeding: every transparent pixel gets the nearest foreground colour, so resize,
    mipmapping and lossy encoders can never pull white into the edge.
 6. Gentle warm grade (foreground only). No blur, no beauty filter.
"""
import argparse
import json
import os
from collections import deque

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGINAL = os.path.join(ROOT, "assets/photo/riyan-original.jpg")
BASE = os.path.join(ROOT, "assets/photo/riyan-modnet-alpha.png")
MASTER = os.path.join(ROOT, "assets/photo/riyan-portrait-master.png")
CHECKS = os.path.join(ROOT, "docs/portrait-check")

PORTRAIT = (0.107, 0.122, 0.893, 1.0)  # hero crop of the full frame (l, t, r, b)
EXPORT_W = 1000                       # ≥ 2× the ~416 px display width
HERO_DARK = (18 / 255, 14 / 255, 13 / 255)  # darkest stop of the hero backdrop


# ── small numpy toolkit ──────────────────────────────────────────────────
def box(a, r):
    """Mean filter of radius r (separable cumulative sums), edge-padded."""
    out = a.astype(np.float32)
    for axis in (0, 1):
        pad = [(0, 0)] * out.ndim
        pad[axis] = (r + 1, r)
        c = np.cumsum(np.pad(out, pad, mode="edge"), axis=axis, dtype=np.float64)
        n = out.shape[axis]
        hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=axis)
        lo = np.take(c, np.arange(0, n), axis=axis)
        out = ((hi - lo) / (2 * r + 1)).astype(np.float32)
    return out


def nblur(values, weights, r):
    w = box(weights, r)
    v = box(values * weights[..., None], r)
    return v / np.maximum(w[..., None], 1e-6), w


def dilate(m, r):
    return box(m.astype(np.float32), r) > 1e-4


def erode(m, r):
    return box(m.astype(np.float32), r) > 1 - 1e-4


def lum(c):
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


def components(mask):
    """4-connected component labels (BFS) — mask is small (quarter resolution)."""
    h, w = mask.shape
    lab = np.zeros((h, w), np.int32)
    n = 0
    for y0 in range(h):
        for x0 in range(w):
            if mask[y0, x0] and not lab[y0, x0]:
                n += 1
                q = deque([(y0, x0)])
                lab[y0, x0] = n
                while q:
                    y, x = q.popleft()
                    for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                        if 0 <= yy < h and 0 <= xx < w and mask[yy, xx] and not lab[yy, xx]:
                            lab[yy, xx] = n
                            q.append((yy, xx))
    return lab, n


# ── closed-form matting with the fast matting-Laplacian operator ──────────
def closed_form(I, known, values, r=2, eps=1e-5, lam=100.0, iters=600, tol=1e-7):
    """Solve (L + λD) α = λ D v with L the (normalised) matting Laplacian."""
    h, w, _ = I.shape
    mu = box(I, r)
    cov = np.empty((h, w, 3, 3), np.float64)
    for a in range(3):
        for b in range(a, 3):
            cov[..., a, b] = box(I[..., a] * I[..., b], r) - mu[..., a] * mu[..., b]
            cov[..., b, a] = cov[..., a, b]
    win = (2 * r + 1) ** 2
    cov += (eps / win) * np.eye(3)
    inv = np.linalg.inv(cov).astype(np.float32)  # float64 inverse: no overflow on flat regions
    del cov

    def L(p):
        mp = box(p, r)
        mIp = box(I * p[..., None], r) - mu * mp[..., None]
        a = np.einsum("hwij,hwj->hwi", inv, mIp)
        b = mp - np.einsum("hwi,hwi->hw", a, mu)
        return p - (np.einsum("hwi,hwi->hw", box(a, r), I) + box(b, r))

    D = known.astype(np.float32)
    A = lambda x: L(x) + lam * D * x
    rhs = lam * D * values
    x = values.astype(np.float32).copy()
    res = rhs - A(x)
    p = res.copy()
    rs = float(np.sum(res * res))
    r0 = rs
    for k in range(iters):
        Ap = A(p)
        step = rs / max(float(np.sum(p * Ap)), 1e-20)
        x += step * p
        res -= step * Ap
        rn = float(np.sum(res * res))
        if not np.isfinite(rn):
            raise RuntimeError("closed-form solve diverged")
        if rn < tol * r0:
            break
        p = res + (rn / rs) * p
        rs = rn
    return np.clip(x, 0, 1), k + 1


def modnet_alpha(img, model):
    import onnxruntime as ort  # optional dependency

    h, w = img.shape[:2]
    s = 512 / max(h, w)
    rh, rw = int(round(h * s / 32)) * 32, int(round(w * s / 32)) * 32
    small = np.asarray(Image.fromarray((img * 255).astype(np.uint8)).resize((rw, rh), Image.BICUBIC), np.float32) / 255
    x = ((small - 0.5) / 0.5).transpose(2, 0, 1)[None]
    sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
    a = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
    return np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255


# ── pipeline ─────────────────────────────────────────────────────────────
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modnet", help="path to MODNet ONNX to regenerate the base matte")
    args = ap.parse_args()

    full = np.asarray(Image.open(ORIGINAL).convert("RGB"), np.float32) / 255
    H0, W0 = full.shape[:2]
    if args.modnet:
        base_full = modnet_alpha(full, args.modnet)
        Image.fromarray((base_full * 255).astype(np.uint8)).save(BASE)
    base_full = np.asarray(Image.open(BASE).convert("L"), np.float32) / 255

    # crop + resize to export size (the solve happens at the resolution we ship)
    l, t, r_, b = (int(PORTRAIT[0] * W0), int(PORTRAIT[1] * H0), int(PORTRAIT[2] * W0), int(PORTRAIT[3] * H0))
    ew = EXPORT_W
    eh = int(round((b - t) * ew / (r_ - l)))
    C = np.asarray(Image.fromarray((full[t:b, l:r_] * 255).astype(np.uint8)).resize((ew, eh), Image.LANCZOS), np.float32) / 255
    base = np.asarray(Image.fromarray((base_full[t:b, l:r_] * 255).astype(np.uint8)).resize((ew, eh), Image.LANCZOS), np.float32) / 255
    h, w = base.shape

    # zones (fractions of the export frame): face is protected from the choke
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    face = (((xx / w - 0.5) / 0.17) ** 2 + ((yy / h - 0.44) / 0.2) ** 2) < 1.0
    hair_zone = (yy / h < 0.36) | (((xx / w < 0.34) | (xx / w > 0.66)) & (yy / h < 0.5))

    # 1. trimap
    sure_fg = erode(base > 0.97, 3)
    sure_bg = erode(base < 0.03, 5)
    unknown = ~(sure_fg | sure_bg)
    unknown |= dilate(unknown, 6) & hair_zone & ~sure_fg  # widen around hair: solve strands
    known = ~unknown
    values = np.where(sure_fg, 1.0, 0.0).astype(np.float32)

    # 2. closed-form solve
    alpha, n_it = closed_form(C, known, np.where(known, values, base).astype(np.float32))
    alpha[sure_fg] = 1.0
    alpha[sure_bg] = 0.0

    # 3. clean-up: choke outside the face, islands, holes
    choke = np.clip((alpha - 0.1) / 0.9, 0, 1)
    alpha = np.where(face, alpha, choke)
    alpha[alpha < 0.02] = 0.0
    q = 4
    small = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).resize((w // q, h // q), Image.BILINEAR)) > 10
    lab, n = components(small)
    if n > 1:
        sizes = np.bincount(lab.ravel())
        sizes[0] = 0
        keep_small = lab == int(np.argmax(sizes))
        keep = np.asarray(Image.fromarray(keep_small.astype(np.uint8) * 255).resize((w, h), Image.NEAREST)) > 0
        alpha[~dilate(keep, 3)] = 0.0
    holes_small = ~small
    hl, hn = components(holes_small)
    border = set(np.unique(np.concatenate([hl[0], hl[-1], hl[:, 0], hl[:, -1]])))
    interior = np.isin(hl, [i for i in range(1, hn + 1) if i not in border])
    interior_full = np.asarray(Image.fromarray(interior.astype(np.uint8) * 255).resize((w, h), Image.NEAREST)) > 0
    alpha[interior_full] = np.maximum(alpha[interior_full], base[interior_full])

    # 4. foreground colour (exact solve against the sampled backdrop)
    B, _ = nblur(C, sure_bg.astype(np.float32), 40)
    Fm, _ = nblur(C, sure_fg.astype(np.float32), 10)  # local solid-foreground colour
    a3 = alpha[..., None]
    F = np.clip((C - (1 - a3) * B) / np.maximum(a3, 1e-3), 0, 1)
    weak = np.clip((0.6 - alpha) / 0.45, 0, 1)[..., None]
    F = F * (1 - weak) + Fm * weak
    solid = np.clip((alpha - 0.9) / 0.09, 0, 1)[..., None]
    F = F * (1 - solid) + C * solid

    # 6. gentle warm grade
    F[..., 0] = np.clip(F[..., 0] * 1.02 + 0.006, 0, 1)
    F[..., 2] = np.clip(F[..., 2] * 0.97, 0, 1)
    F = np.clip((F - 0.5) * 1.03 + 0.5, 0, 1)

    # edge strands in the hair zone: neutralise colour cast (light-catching strands
    # otherwise read as an amber/white rim against a dark backdrop)
    edge = ((alpha > 0.0) & (alpha < 0.92) & hair_zone)[..., None]
    L3 = lum(F)[..., None]
    F = np.where(edge, L3 + (F - L3) * 0.35, F)

    # 5. alpha bleeding: transparent pixels take the nearest foreground colour
    filled = F.copy()
    have = alpha > 0.5
    for rad in (4, 16, 64, 256):
        est, wsum = nblur(F, have.astype(np.float32), rad)
        need = (alpha <= 0.5) & (wsum > 1e-4)
        mix = np.clip(1 - alpha / 0.5, 0, 1)[..., None]
        filled = np.where(need[..., None], est * mix + F * (1 - mix), filled)
        have = have | (wsum > 1e-4)
        if have.all():
            break
    F = filled

    rgba = np.dstack([F, alpha])
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(MASTER, optimize=True)

    # 7. proof: halo score + composites + 400 % crops
    os.makedirs(CHECKS, exist_ok=True)
    dark = np.array(HERO_DARK, np.float32)
    comp_dark = a3 * F + (1 - a3) * dark
    ring = (alpha > 0.12) & (alpha < 0.88) & hair_zone
    hair_core = (alpha > 0.98) & hair_zone & (lum(F) < 0.3)
    ring_l = float(lum(comp_dark)[ring].mean())
    core_l = float(lum(comp_dark)[hair_core].mean())
    score = ring_l - core_l
    passed = score <= 0.03
    report = {"export": [w, h], "cg_iterations": n_it, "ring_luminance": round(ring_l, 4), "hair_core_luminance": round(core_l, 4), "halo_score": round(score, 4), "threshold": 0.03, "pass": passed}
    with open(os.path.join(CHECKS, "halo-score.json"), "w") as f:
        json.dump(report, f, indent=2)
    write_checks(F, alpha, C)
    print(json.dumps(report))


def backdrops(w, h):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rr = np.clip(np.sqrt(((xx / w - 0.5) / 0.7) ** 2 + ((yy / h - 0.42) / 0.6) ** 2), 0, 1)[..., None]
    c0, c1, c2 = (np.array(c, np.float32) / 255 for c in ((106, 54, 32), (42, 24, 18), (18, 14, 13)))
    hero = np.where(rr < 0.55, c0 + (c1 - c0) * (rr / 0.55), c1 + (c2 - c1) * ((rr - 0.55) / 0.45))
    return {
        "hero": hero,
        "black": np.zeros((h, w, 3), np.float32),
        "white": np.ones((h, w, 3), np.float32),
        "grey": np.full((h, w, 3), 0.5, np.float32),
    }


def write_checks(F, alpha, C):
    h, w = alpha.shape
    a3 = alpha[..., None]
    bgs = backdrops(w, h)
    thumbs = []
    for name, bg in bgs.items():
        comp = a3 * F + (1 - a3) * bg
        im = Image.fromarray((comp * 255).astype(np.uint8))
        thumbs.append(im.resize((w // 3, h // 3), Image.LANCZOS))
    sheet = Image.new("RGB", (sum(t.width + 8 for t in thumbs), thumbs[0].height), (40, 40, 40))
    x = 0
    for t in thumbs:
        sheet.paste(t, (x, 0))
        x += t.width + 8
    sheet.save(os.path.join(CHECKS, "composites.png"), optimize=True)
    # 400 % crops on the hero backdrop and white (fractions of the export frame)
    crops = {
        "hair-top": (0.44, 0.04, 0.62, 0.14),
        "hair-wisp-right": (0.66, 0.10, 0.80, 0.21),
        "temple-left": (0.20, 0.16, 0.32, 0.28),
        "ear-left": (0.21, 0.34, 0.31, 0.46),
        "ear-right": (0.67, 0.34, 0.77, 0.46),
        "glasses": (0.36, 0.37, 0.50, 0.45),
        "shoulder": (0.0, 0.77, 0.13, 0.87),
    }
    for bgname in ("hero", "white"):
        comp = (a3 * F + (1 - a3) * bgs[bgname]) * 255
        tiles = []
        for name, (x0, y0, x1, y1) in crops.items():
            c = Image.fromarray(comp[int(y0 * h) : int(y1 * h), int(x0 * w) : int(x1 * w)].astype(np.uint8))
            c = c.resize((c.width * 4, c.height * 4), Image.NEAREST)
            ImageDraw.Draw(c).text((6, 6), f"{name} · {bgname} · 400%", fill=(255, 190, 120))
            tiles.append(c)
        tw = max(t.width for t in tiles)
        th = max(t.height for t in tiles)
        grid = Image.new("RGB", (4 * (tw + 6), 2 * (th + 6)), (30, 30, 30))
        for i, t in enumerate(tiles):
            grid.paste(t, ((i % 4) * (tw + 6), (i // 4) * (th + 6)))
        grid.save(os.path.join(CHECKS, f"crops-400-{bgname}.png"), optimize=True)


if __name__ == "__main__":
    main()
