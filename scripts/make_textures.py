"""Paper and grain textures for the map (deterministic, seeded, no download): remotion/public/textures/.

Usage: python3 scripts/make_textures.py
- paper_v.jpg (1080x1920) and paper_h.jpg (1920x1080): stains, fibres, faint fold creases of an old printed sheet,
  near-white so they can be laid over the map with mix-blend-mode: multiply;
- grain_0..2.png (540x960, upscaled at render): print grain that changes every 2 frames ("boil").
"""
from __future__ import annotations

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from common import PUBLIC

OUT = PUBLIC / "textures"


def blotches(w: int, h: int, rng: np.random.Generator) -> np.ndarray:
    acc = np.zeros((h, w), np.float32)
    for scale, weight in ((240, 1.0), (90, 0.55), (30, 0.25)):
        small = rng.standard_normal((max(2, h // scale), max(2, w // scale))).astype(np.float32)
        im = Image.fromarray(((small - small.min()) / (np.ptp(small) + 1e-6) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        im = im.filter(ImageFilter.GaussianBlur(scale / 3))
        acc += (np.asarray(im, np.float32) / 255 - 0.5) * weight
    return acc


def paper(w: int, h: int, seed: int) -> Image.Image:
    rng = np.random.default_rng(seed)
    base = 246 + blotches(w, h, rng) * 22  # soft stains
    base += rng.normal(0, 2.2, (h, w))  # fine tooth of the paper
    im = Image.fromarray(np.clip(base, 200, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for _ in range(int(w * h / 2600)):  # fibres
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        a, L = rng.uniform(0, np.pi), rng.uniform(6, 26)
        pts = [(x + np.cos(a) * t + rng.normal(0, 0.8), y + np.sin(a) * t + rng.normal(0, 0.8)) for t in np.linspace(0, L, 5)]
        d.line(pts, fill=int(rng.uniform(222, 238)), width=1)
    for _ in range(int(w * h / 90000)):  # foxing spots
        x, y, r = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(1.5, 5)
        d.ellipse((x - r, y - r, x + r, y + r), fill=int(rng.uniform(205, 228)))
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    arr = np.asarray(im, np.float32)
    # fold creases: a dark hairline with a lighter edge, like a map folded in a drawer
    folds = [("v", w // 2)] + [("h", h // 3), ("h", 2 * h // 3)] if h > w else [("v", w // 3), ("v", 2 * w // 3), ("h", h // 2)]
    for kind, pos in folds:
        for off, delta in ((-1, -14), (0, -22), (1, -10), (2, 6), (3, 4)):
            if kind == "v":
                arr[:, min(w - 1, pos + off)] += delta
            else:
                arr[min(h - 1, pos + off), :] += delta
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGB").point(lambda v: v)


def tint(im: Image.Image) -> Image.Image:
    """Warm the grey sheet a touch (multiply over the map: keep it near white)."""
    a = np.asarray(im, np.float32)
    a[..., 0] *= 1.0
    a[..., 1] *= 0.985
    a[..., 2] *= 0.95
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def grain(seed: int) -> Image.Image:
    rng = np.random.default_rng(100 + seed)
    g = 250 - np.abs(rng.normal(0, 9, (960, 540)))
    return Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    tint(paper(1080, 1920, 1)).save(OUT / "paper_v.jpg", quality=88)
    tint(paper(1920, 1080, 2)).save(OUT / "paper_h.jpg", quality=88)
    for i in range(3):
        grain(i).save(OUT / f"grain_{i}.png", optimize=True)
    print(f"[ok] textures in {OUT}")


if __name__ == "__main__":
    main()
