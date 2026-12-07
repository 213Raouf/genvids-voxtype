"""Normalize a rendered MP4 to -14 LUFS (YouTube / TikTok / Reels loudness), video stream copied untouched.

Two-pass ffmpeg loudnorm: the first pass measures, the second applies a linear gain with those measures.
Usage:
  python3 scripts/loudnorm.py <slug>            # episodes/<slug>/out/<slug>.mp4, in place (the original kept as *_raw.mp4)
  python3 scripts/loudnorm.py path/to/file.mp4 [--target -14]
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def measure(src: Path, target: float) -> dict:
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af",
                          f"loudnorm=I={target}:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return json.loads(re.findall(r"\{[^{}]*\}", out)[-1])


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("what", help="episode slug or an MP4 path")
    ap.add_argument("--target", type=float, default=-14.0)
    a = ap.parse_args()
    src = Path(a.what)
    if not src.suffix:
        src = ROOT / "episodes" / a.what / "out" / f"{a.what}.mp4"
    raw = src.with_name(src.stem + "_raw.mp4")
    now = measure(src, a.target)
    if abs(float(now["input_i"]) - a.target) <= 0.5:
        print(f"[ok] {src.name}: already at {float(now['input_i']):.1f} LUFS")
        return
    shutil.copy2(src, raw)  # a fresh render (or a re-render): this file is the new original
    m = now
    af = (f"loudnorm=I={a.target}:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-c:v", "copy", "-af", af, "-ar", "48000",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(src)], check=True)
    after = measure(src, a.target)
    print(f"[ok] {src.name}: {float(m['input_i']):.1f} -> {float(after['input_i']):.1f} LUFS "
          f"(true peak {float(after['input_tp']):.1f} dBTP); original kept as {raw.name}")


if __name__ == "__main__":
    main()
