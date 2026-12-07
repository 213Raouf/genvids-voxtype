"""Fast visual QA in ONE browser: the frames where something lands, then contact sheets of 6 to look at.

Usage: python3 scripts/qa_stills.py <slug>                 # auto picks (below)
       python3 scripts/qa_stills.py <slug> 0 230 740       # only these frames
Auto picks: frame 0, each camera move once settled, each scene at 75 %, each overlay just after it lands
(ransom numbers on their landAt, FIG cards once the highlighter has passed), the last frame.
Output: episodes/<slug>/build/qa/fNNNN.png and sheet_00.jpg, sheet_01.jpg ... (read the sheets).
About 1 s per frame at half scale.
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys

from common import REMOTION, ep_dir, load_env, pub_dir, read_json


def picks(ep: dict) -> list[int]:
    total = ep["durationInFrames"]
    fs = {0, total - 2}
    for k in ep.get("camera", []):
        fs.add(k["at"] + (k["dur"] if k["dur"] >= 0 else 45) + 4)
    for s in ep["scenes"]:
        fs.add(s["from"] + int(s["dur"] * 0.75))
    for o in ep.get("overlays", []):
        if o["kind"] == "ransom":
            fs.add(o.get("landAt", o["t0"] + 12) + 2)
        elif o["kind"] == "fig":
            fs.add(o.get("markAt", o["t0"] + 8) + 12)
        else:
            fs.add(o["t0"] + 12)
    fs = sorted(f for f in fs if 0 <= f < total)
    out: list[int] = []
    for f in fs:  # frames closer than 8 apart show the same thing
        if not out or f - out[-1] >= 8:
            out.append(f)
    return out


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: qa_stills.py <slug> [frame ...]")
    slug = sys.argv[1]
    load_env()
    ed = ep_dir(slug)
    ep = read_json(pub_dir(slug) / "episode.json")
    frames = sorted({int(f) for f in sys.argv[2:]}) if len(sys.argv) > 2 else picks(ep)
    out = ed / "build" / "qa"
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    env = dict(os.environ)
    env.setdefault("REMOTION_GL", "swangle" if os.environ.get("CLAUDE_CODE_REMOTE") == "true" else "angle")
    node = "node.exe" if os.name == "nt" else "node"
    r = subprocess.run([node, str(REMOTION / "qa-stills.mjs"), str(REMOTION), slug, str(out), *map(str, frames)],
                       cwd=REMOTION, env=env, capture_output=True, text=True)
    done = [ln for ln in r.stdout.splitlines() if ln.startswith("frame ")]
    if r.returncode != 0:
        print(r.stderr[-2000:])
        sys.exit("[x] still rendering failed")
    print(f"[ok] {len(done)} stills in {out}")

    from PIL import Image, ImageDraw

    files = sorted(out.glob("f*.png"))
    for k in range(0, len(files), 6):
        sheet = Image.new("RGB", (3 * 400, 2 * 711), (20, 20, 20))
        for i, f in enumerate(files[k:k + 6]):
            im = Image.open(f).convert("RGB").resize((400, 711))
            d = ImageDraw.Draw(im)
            d.rectangle((0, 0, 120, 26), fill=(0, 0, 0))
            d.text((4, 6), f"{f.stem}  {int(f.stem[1:]) / 30:.1f}s", fill=(255, 255, 0))
            sheet.paste(im, ((i % 3) * 400, (i // 3) * 711))
        sheet.save(out / f"sheet_{k // 6:02d}.jpg", quality=85)
    print(f"[ok] contact sheets: {out}/sheet_*.jpg")


if __name__ == "__main__":
    main()
