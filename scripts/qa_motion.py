"""Motion QA from the FINAL MP4 (no re-render): filmstrips around every hit and every cut, plus an audio report.

Usage: python3 scripts/qa_motion.py <slug>
Output: episodes/<slug>/build/motion/strip_00.jpg ...  (one row per event, 6 frames: -3, 0, +4, +8, +14, +24 frames)
        and the audio report (peak, silences > 0.7 s) printed.
Read the strips: a sticker hiding a face or text, a camera move that jumps, a hit landing off the word.
"""
from __future__ import annotations

import re
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw

from common import FPS, ep_dir, pub_dir, read_json

OFFS = [-3, 0, 4, 8, 14, 24]
W = 180


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: qa_motion.py <slug>")
    slug = sys.argv[1]
    ed = ep_dir(slug)
    mp4 = ed / "out" / f"{slug}.mp4"
    if not mp4.exists():
        sys.exit(f"[x] {mp4} not found: render first")
    ep = read_json(pub_dir(slug) / "episode.json")
    events = [(h["from"], f"hit {h['id']} " + str(h["props"].get("icon") or h["props"].get("text") or h["props"].get("kind"))) for h in ep.get("hits", [])]
    events += [(s["from"], f"cut {s['id']} {s['type']}") for s in ep["scenes"][1:]]
    events.sort()
    out = ed / "build" / "motion"
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    total = ep["durationInFrames"]
    rows = []
    for f0, label in events:
        row = Image.new("RGB", (W * len(OFFS), int(W * 16 / 9) + 18), (15, 15, 15))
        for i, o in enumerate(OFFS):
            f = min(max(f0 + o, 0), total - 1)
            png = out / "t.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{f / FPS:.3f}", "-i", str(mp4), "-frames:v", "1", "-vf", f"scale={W}:-1", str(png)], check=True)
            row.paste(Image.open(png).convert("RGB"), (i * W, 18))
        ImageDraw.Draw(row).text((4, 3), f"{label} @ {f0 / FPS:.2f}s  (frames {', '.join(f'{o:+d}' for o in OFFS)})", fill=(255, 255, 0))
        rows.append(row)
    (out / "t.png").unlink(missing_ok=True)
    per = 4
    for k in range(0, len(rows), per):
        chunk = rows[k:k + per]
        sheet = Image.new("RGB", (chunk[0].width, sum(r.height for r in chunk)))
        y = 0
        for r in chunk:
            sheet.paste(r, (0, y))
            y += r.height
        sheet.save(out / f"strip_{k // per:02d}.jpg", quality=80)
    print(f"[ok] {len(rows)} events -> {out}/strip_*.jpg")

    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "volumedetect,silencedetect=n=-45dB:d=0.7", "-f", "null", "-"], capture_output=True, text=True)
    mx = re.search(r"max_volume: (-?[\d.]+) dB", r.stderr)
    sil = re.findall(r"silence_duration: ([\d.]+)", r.stderr)
    print(f"[audio] max volume {mx.group(1) if mx else '?'} dB; silences > 0.7 s: {len(sil)} {sil[:6]}")
    if mx and float(mx.group(1)) > -0.5:
        print("[!] audio peaks near 0 dB: risk of clipping")


if __name__ == "__main__":
    main()
