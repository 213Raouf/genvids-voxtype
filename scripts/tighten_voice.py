"""Tighten a slow voice-over: shorten long pauses, then speed up (pitch kept) to a target duration.
Word timings (Scribe words.json) are remapped onto the new audio, so tts.py --import stays in sync.

Usage: python scripts/tighten_voice.py <slug> <raw.mp3> <words.json> [--pause 0.2] [--target 84] [--max-tempo 1.18]
Writes episodes/<slug>/build/voice.mp3 and episodes/<slug>/build/words.json
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

from common import ep_dir

SR = 44100


def load(path: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def silences(x: np.ndarray, min_len: float, thresh_db: float = -40) -> list[tuple[float, float]]:
    win = SR // 100
    n = len(x) // win
    e = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1))
    sil = 20 * np.log10(e + 1e-9) < thresh_db
    out, start = [], None
    for i, s in enumerate(list(sil) + [False]):
        if s and start is None:
            start = i
        elif not s and start is not None:
            if (i - start) / 100 >= min_len:
                out.append((start / 100, i / 100))
            start = None
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("raw")
    ap.add_argument("words")
    ap.add_argument("--pause", type=float, default=0.2, help="max pause kept between phrases (s)")
    ap.add_argument("--target", type=float, default=84.0, help="target duration (s)")
    ap.add_argument("--max-tempo", type=float, default=1.18)
    a = ap.parse_args()
    ed = ep_dir(a.slug)
    x = load(Path(a.raw))
    dur = len(x) / SR

    # 1) cut the middle of every pause longer than --pause (keep half the pause on each side)
    cuts = []
    for s, e in silences(x, a.pause + 0.05):
        if s < 0.05 or e > dur - 0.05:
            continue
        half = a.pause / 2
        cuts.append((s + half, e - half))
    keep, t = [], 0.0
    for s, e in cuts:
        keep.append((t, s))
        t = e
    keep.append((t, dur))
    fade = int(0.006 * SR)
    parts = []
    for s, e in keep:
        seg = x[int(s * SR): int(e * SR)].copy()
        if len(seg) > 2 * fade:
            seg[:fade] *= np.linspace(0, 1, fade)
            seg[-fade:] *= np.linspace(1, 0, fade)
        parts.append(seg)
    y = np.concatenate(parts)
    mid = len(y) / SR

    # 2) tempo to reach the target (pitch preserved by ffmpeg atempo)
    tempo = max(1.0, min(a.max_tempo, mid / a.target))
    out = ed / "build" / "voice.mp3"
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-filter:a", f"atempo={tempo:.4f}", "-ar", "44100", "-b:a", "192k", str(out)],
        input=y.astype(np.float32).tobytes(),
        check=True,
    )

    # 3) remap word timings: original time -> time after cuts -> divided by tempo
    def remap(tt: float) -> float:
        removed = 0.0
        for s, e in cuts:
            if tt >= e:
                removed += e - s
            elif tt > s:
                removed += tt - s
        return (tt - removed) / tempo

    raw = json.loads(Path(a.words).read_text(encoding="utf-8"))
    words = raw.get("words", raw) if isinstance(raw, dict) else raw
    for w in words:
        w["start"] = round(remap(float(w["start"])), 3)
        w["end"] = round(remap(float(w["end"])), 3)
    (ed / "build" / "words.json").write_text(json.dumps({"words": words}, indent=1), encoding="utf-8")
    final = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout)
    print(f"[ok] {dur:.1f}s -> {len(cuts)} pauses cut -> {mid:.1f}s -> tempo x{tempo:.3f} -> {final:.1f}s")
    if final > 90:
        print("[!] still over 90 s: raise --max-tempo or lower --pause", file=sys.stderr)


if __name__ == "__main__":
    main()
