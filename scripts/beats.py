"""Audio-first: the beat map of the finished voice, to build the video on it.

Usage: python scripts/beats.py <slug> [--words]

Reads build/alignment.json (made by tts.py / tts_local.py) and narration.txt (one beat per line),
prints every beat with its real start, end, length and the pause after it, flags beats that are too
long for one shot, and writes build/beats.json:
  [{"i", "text", "t0", "t1", "f0", "f1", "pause_after", "words": [{"w", "s", "e", "f"}]}]
(seconds, and frames at 30 fps). With --words, also prints each word's frame (to place cuts and hits).

How to use it (references/storyboard-schema.md, "Audio d'abord"):
- a scene starts on the first word of its `say`: cut on beat starts, or inside a long beat on the word
  that deserves a new picture;
- a hit (storyboard "hits") lands on the exact word it illustrates;
- something must change on screen at least every ~3 s (cut, hit, or a cue inside the scene).
"""
from __future__ import annotations

import sys

from common import FPS, ep_dir, master_text, narration_lines, read_json, write_json

LONG_BEAT = 4.5  # s: longer than one shot, cut it or add a hit inside


def word_times(text: str, starts: list[float], ends: list[float]) -> list[dict]:
    out, i, n = [], 0, len(text)
    while i < n:
        if text[i].isspace():
            i += 1
            continue
        j = i
        while j < n and not text[j].isspace():
            j += 1
        w = text[i:j]
        if out and not any(ch.isalnum() for ch in w):  # French " :" / " ?": glued to the previous word
            out[-1]["w"] += ("\u202f" + w) if w[0] in ":;!?»" else w
            out[-1]["e"] = round(ends[j - 1], 3)
        else:
            out.append({"w": w, "s": round(starts[i], 3), "e": round(ends[j - 1], 3), "c": i})
        i = j
    return out


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: beats.py <slug> [--words]")
    slug = sys.argv[1]
    ed = ep_dir(slug)
    al_p = ed / "build" / "alignment.json"
    if not al_p.exists():
        sys.exit("[x] no build/alignment.json: generate the voice first (tts_local.py or tts.py --import)")
    al = read_json(al_p)
    text = master_text(ed)
    if al["text"] != text:
        sys.exit("[x] the voice was made from another text than narration.txt: regenerate it")
    if len(al["starts"]) != len(text):
        sys.exit("[x] alignment.json is not character-aligned with the text (re-import the voice)")
    words = word_times(text, al["starts"], al["ends"])

    beats, pos, wi = [], 0, 0
    for k, line in enumerate(narration_lines(ed), 1):
        c0 = text.find(line, pos)
        if c0 < 0:
            sys.exit(f"[x] beat {k} not found in the narration: {line[:50]}")
        c1 = c0 + len(line)
        pos = c1
        ws = []
        while wi < len(words) and words[wi]["c"] < c1:
            if words[wi]["c"] >= c0:
                ws.append(words[wi])
            wi += 1
        beats.append({"i": k, "text": line, "t0": ws[0]["s"], "t1": ws[-1]["e"], "words": ws})
    for a, b in zip(beats, beats[1:]):
        a["pause_after"] = round(b["t0"] - a["t1"], 2)
    beats[-1]["pause_after"] = 0.0

    end = words[-1]["e"]
    wpm = len(words) / max(end - words[0]["s"], 0.01) * 60
    print(f"== {slug}: voice {end:.1f}s, {len(words)} words, {wpm:.0f} wpm, {len(beats)} beats")
    print(f"{'#':>3} {'start':>6} {'end':>6} {'len':>5} {'pause':>5}  frames      text")
    longs = 0
    for b in beats:
        ln = b["t1"] - b["t0"]
        flag = "  <-- long: cut inside or add a hit" if ln > LONG_BEAT else ""
        longs += bool(flag)
        f0, f1 = round(b["t0"] * FPS), round(b["t1"] * FPS)
        print(f"{b['i']:>3} {b['t0']:6.2f} {b['t1']:6.2f} {ln:5.2f} {b['pause_after']:5.2f}  {f0:>4}-{f1:<5}  {b['text']}{flag}")
        if "--words" in sys.argv:
            print("      " + "  ".join(f"{w['w']}@{round(w['s'] * FPS)}" for w in b["words"]))
    print(f"[i] {longs} beat(s) over {LONG_BEAT}s. Pauses >= 0.35 s are natural cut points.")

    out = []
    for b in beats:
        out.append({
            "i": b["i"], "text": b["text"], "t0": b["t0"], "t1": b["t1"],
            "f0": round(b["t0"] * FPS), "f1": round(b["t1"] * FPS), "pause_after": b["pause_after"],
            "words": [{"w": w["w"], "s": w["s"], "e": w["e"], "f": round(w["s"] * FPS)} for w in b["words"]],
        })
    write_json(ed / "build" / "beats.json", out)
    print(f"[ok] {ed / 'build' / 'beats.json'}")


if __name__ == "__main__":
    main()
