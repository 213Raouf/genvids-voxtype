"""Engraved relief for the map: shaded relief + hachures, from open elevation tiles, in the map's own plate pixels.

Usage:
  python3 scripts/make_relief.py <name> --bbox LON0 LAT0 LON1 LAT1 --zoom Z [--exag 2.0] [--spacing 5] [--scale 2]
  python3 scripts/make_relief.py --preset alger1830      (the layers of the Alger 1830 series)
  python3 scripts/make_relief.py --layer maghreb_z8      (one layer of a preset; build_timeline.py does it on first use)
Writes remotion/public/relief/<name>.png (ink strokes and shadows, transparent elsewhere) and <name>.json (its bounds
in plate pixels). A storyboard uses it with "map": {"relief": ["<name>", ...]}: coarse to fine, the engine shows the
finest layer that is sharp at the current zoom and cross-fades between them.

Elevation: Terrain Tiles on AWS (terrarium PNG, Web Mercator, like the map's default projection), cached in
~/.cache/voxmap-terrain. Sources for the Mediterranean: SRTM and GMTED2010 (public domain), ETOPO1 (NOAA, public
domain), EU-DEM over Europe ("Produced using Copernicus data and information funded by the European Union - EU-DEM
layers"). Put that credit in the description when a relief is shown over Europe. Attribution list:
https://github.com/tilezen/joerd/blob/master/docs/attribution.md

Style (old copper-plate maps): light from the north-west; shadows in ink at low opacity; hachures along the slope,
thicker on the shadow side and on steep ground; plains and the sea stay blank paper.
"""
from __future__ import annotations

import argparse
import io
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "remotion" / "public" / "relief"
CACHE = Path.home() / ".cache" / "voxmap-terrain"
TILE_URL = "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png"
PLATE = 4000  # remotion/src/map/camera.ts: the mercator plate is PLATE px wide for 360 degrees
INK = (31, 27, 22)
CONTOUR = {6: 300.0, 7: 200.0, 8: 120.0, 9: 80.0, 10: 50.0, 11: 30.0, 12: 20.0}  # hachure row height (m)

# zoom ranges: a layer is shown while 1 of its pixels covers <= ~2 screen pixels (see BaseMap.tsx)
PRESETS = {
    "alger1830": [
        # name, bbox (lon0, lat0, lon1, lat1), zoom, exaggeration, hachure spacing (px of the output), upscale
        ("med_z6", (-7.0, 29.5, 31.0, 51.5), 6, 4.0, 4.0, 2),
        ("maghreb_z8", (-2.5, 33.3, 10.0, 37.7), 8, 2.6, 4.5, 2),
        ("provence_z8", (1.5, 38.3, 8.5, 44.2), 8, 2.6, 4.5, 1),
        ("alger_z10", (2.25, 36.35, 3.85, 37.0), 10, 1.8, 5.0, 2),
        ("alger_z12", (2.72, 36.58, 3.30, 36.86), 12, 1.4, 5.0, 2),
    ],
}


def tile_xy(lon: float, lat: float, z: int) -> tuple[float, float]:
    n = 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def fetch(z: int, x: int, y: int) -> np.ndarray:
    f = CACHE / f"{z}_{x}_{y}.png"
    if not f.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        for attempt in range(4):
            r = subprocess.run(["curl", "-sf", "-o", str(f), TILE_URL.format(z=z, x=x, y=y)])
            if r.returncode == 0:
                break
        else:
            sys.exit(f"[x] could not download tile {z}/{x}/{y} (is elevation-tiles-prod.s3.amazonaws.com allowed?)")
    a = np.asarray(Image.open(f).convert("RGB"), dtype=np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def mosaic(bbox, z: int):
    x0, y0 = tile_xy(bbox[0], bbox[3], z)
    x1, y1 = tile_xy(bbox[2], bbox[1], z)
    tx0, ty0, tx1, ty1 = int(x0), int(y0), int(x1), int(y1)
    rows = []
    for ty in range(ty0, ty1 + 1):
        rows.append(np.concatenate([fetch(z, tx, ty) for tx in range(tx0, tx1 + 1)], axis=1))
    elev = np.concatenate(rows, axis=0)
    # global pixel bounds of the mosaic
    return elev, (tx0 * 256, ty0 * 256, (tx1 + 1) * 256, (ty1 + 1) * 256)


def blur(a: np.ndarray, r: int) -> np.ndarray:
    """Two passes of a separable box blur (close to a gaussian)."""
    if r < 1:
        return a
    out = a.astype(np.float64)
    for _ in range(2):
        for axis in (0, 1):
            pad = [(0, 0), (0, 0)]
            pad[axis] = (r + 1, r)
            c = np.cumsum(np.pad(out, pad, mode="edge"), axis=axis)
            if axis == 0:
                out = (c[2 * r + 1:, :] - c[:-2 * r - 1, :]) / (2 * r + 1)
            else:
                out = (c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)
    return out.astype(np.float32)


def resize_f(a: np.ndarray, w: int, h: int) -> np.ndarray:
    return np.asarray(Image.fromarray(a.astype(np.float32), mode="F").resize((w, h), Image.BILINEAR))


def build(name: str, bbox, z: int, exag: float, spacing: float, scale: int = 2, seed: int = 7) -> None:
    interval = CONTOUR[z] if z in CONTOUR else 100.0  # metres between hachure rows
    smin = 3.0  # degrees (after exaggeration): flatter ground stays blank
    max_len = spacing * 4.5
    elev, (gx0, gy0, gx1, gy1) = mosaic(bbox, z)
    elev = np.maximum(elev, 0)
    h0, w0 = elev.shape
    lat_c = (bbox[1] + bbox[3]) / 2
    m_px = 156543.03392 * math.cos(math.radians(lat_c)) / 2 ** z
    W, H = w0 * scale, h0 * scale
    E = resize_f(elev, W, H)
    px = m_px / scale
    Es = blur(E, 2 * scale)  # the raw DEM is noisy at the pixel level: smooth before slopes
    dzdy, dzdx = np.gradient(Es, px)
    dzdx, dzdy = dzdx * exag, dzdy * exag
    # Shaded relief: light from the north-west (top-left), 45 degrees high.
    alt, az = math.radians(45), math.radians(315)
    lx, ly, lz = math.cos(alt) * math.sin(az), -math.cos(alt) * math.cos(az), math.sin(alt)  # y grows southward
    norm = np.sqrt(dzdx ** 2 + dzdy ** 2 + 1)
    shade = (-dzdx * lx - dzdy * ly + lz) / norm  # 1 = facing the light
    flat = lz
    shadow = np.clip((flat - shade) / flat, 0, 1)  # 0 on flat ground or lit slopes, ->1 in deep shadow
    land = Es > 1
    a_shade = np.where(land, shadow ** 0.8 * 0.5, 0)

    # Hachures (Lehmann-style engraving): strokes start on a contour and run down the slope to the next one, so they
    # line up in rows between contours; thicker on steep ground and on the shadow side, none on plains.
    slope = np.degrees(np.arctan(np.hypot(dzdx, dzdy)))
    band = np.floor(Es / interval).astype(np.int32)
    edge = np.zeros_like(band, dtype=bool)
    edge[:, :-1] |= band[:, :-1] != band[:, 1:]
    edge[:-1, :] |= band[:-1, :] != band[1:, :]
    edge &= land & (slope > smin)
    ys_, xs_ = np.nonzero(edge)
    rng = np.random.default_rng(seed)
    order = rng.permutation(len(xs_))
    taken: set[tuple[int, int]] = set()
    cell = spacing
    ss = 3  # supersampling for anti-aliased strokes
    canvas = Image.new("L", (W * ss, H * ss), 0)
    d = ImageDraw.Draw(canvas)
    count = 0
    for i in order:
        x, y = float(xs_[i]), float(ys_[i])
        cx, cy = int(x // cell), int(y // cell)
        if any((cx + a, cy + b) in taken for a in (-1, 0, 1) for b in (-1, 0, 1)
               if math.hypot((cx + a + 0.5) * cell - x, (cy + b + 0.5) * cell - y) < cell * 0.9):
            continue
        taken.add((cx, cy))
        k = band[int(y), int(x)]
        pts = [(x, y)]
        for _ in range(int(max_len / 0.8)):
            ix, iy = int(x), int(y)
            gx, gy = dzdx[iy, ix], dzdy[iy, ix]
            g = math.hypot(gx, gy)
            if g < 1e-6:
                break
            x -= gx / g * 0.8
            y -= gy / g * 0.8
            if not (0 <= x < W - 1 and 0 <= y < H - 1):
                break
            pts.append((x, y))
            if band[int(y), int(x)] < k - 0 and len(pts) > 2 and Es[int(y), int(x)] < (k) * interval - interval * 0.98:
                break
        if len(pts) < 3:
            continue
        ix, iy = int(pts[0][0]), int(pts[0][1])
        steep = min(1.0, (slope[iy, ix] - smin) / 28)
        dark = shadow[iy, ix]
        width = 0.35 + 1.6 * steep * (0.35 + 0.95 * dark)
        val = int(255 * min(1.0, 0.5 + 0.45 * steep + 0.3 * dark))
        d.line([(px_ * ss, py_ * ss) for px_, py_ in pts], fill=val, width=max(1, int(round(width * ss))), joint="curve")
        count += 1
    a_hatch = np.asarray(canvas.resize((W, H), Image.LANCZOS), dtype=np.float32) / 255 * 0.85
    alpha = 1 - (1 - a_shade) * (1 - a_hatch)
    rgba = np.zeros((H, W, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = INK
    rgba[..., 3] = np.clip(alpha * 255, 0, 255).astype(np.uint8)
    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.fromarray(rgba, "RGBA")
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    (OUT / f"{name}.png").write_bytes(buf.getvalue())
    world = 256 * 2 ** z
    bounds = [gx0 / world * PLATE, gy0 / world * PLATE, gx1 / world * PLATE, gy1 / world * PLATE]
    meta = {"name": name, "src": f"relief/{name}.png", "zoom": z, "size": [W, H], "plate": bounds,
            "metersPerPx": round(px, 2), "bbox": list(bbox), "exaggeration": exag,
            "credit": "Terrain Tiles (AWS Open Data): SRTM, GMTED2010, ETOPO1 (public domain); EU-DEM (Copernicus)"}
    (OUT / f"{name}.json").write_text(json.dumps(meta, indent=1) + "\n", encoding="utf-8")
    kb = len(buf.getvalue()) // 1024
    print(f"[ok] relief/{name}.png {W}x{H} ({kb} KB), {count} hachures, plate {[round(b, 1) for b in bounds]}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("name", nargs="?")
    ap.add_argument("--preset")
    ap.add_argument("--layer", help="build one named layer of the presets")
    ap.add_argument("--bbox", nargs=4, type=float)
    ap.add_argument("--zoom", type=int, default=8)
    ap.add_argument("--exag", type=float, default=2.0)
    ap.add_argument("--spacing", type=float, default=5.0)
    ap.add_argument("--scale", type=int, default=2)
    a = ap.parse_args()
    if a.layer:
        found = [x for p in PRESETS.values() for x in p if x[0] == a.layer]
        if not found:
            sys.exit(f"[x] relief layer {a.layer!r} is in no preset: add it to PRESETS in scripts/make_relief.py")
        build(*found[0])
    elif a.preset:
        for name, bbox, z, exag, spacing, scale in PRESETS[a.preset]:
            build(name, bbox, z, exag, spacing, scale)
    elif a.name and a.bbox:
        build(a.name, a.bbox, a.zoom, a.exag, a.spacing, a.scale)
    else:
        sys.exit("[x] give a name with --bbox, or --preset")


if __name__ == "__main__":
    main()
