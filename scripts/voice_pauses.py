"""Give an ElevenLabs voice its delivery: silences between lines from delivery.json, then an optional tempo.

ElevenLabs reads the whole narration in one take, so the drop after the hook and the silence before a reveal
(delivery.json roles, scripts/common.py BEATS) do not exist in the file. This script adds them after the fact,
without touching the words: it cuts the audio in the middle of the natural gap between two lines and inserts
silence until the gap reaches the role's pause. Gaps already long enough are kept as they are.

Usage:
  python3 scripts/voice_pauses.py <slug> episodes/<slug>/build/voice_raw.mp3 episodes/<slug>/build/words_raw.json
          [--target 88] [--tempo 1.05] [--out-dir episodes/<slug>/build]
  then: python3 scripts/tts.py <slug> --import episodes/<slug>/build/voice.mp3 --words episodes/<slug>/build/words.json

--target S  tempo chosen so the result lasts about S seconds (bounded 0.92-1.12, pitch kept: ffmpeg atempo)
--tempo F   explicit tempo factor instead of --target
Words file: the ElevenLabs Scribe transcription (list or {"words": [...]} with text/start/end/type).
"""
from __future__ import annotations

import argparse
import difflib
import json
import subprocess
import sys
from pathlib import Path

from common import delivery_for, ep_dir, narration_lines, read_json, split_words

RATE = 44100
DEFAULT_GAP = 0.22  # a line without any role pause still gets a short breath when ElevenLabs ran two lines together


def tok(w: str) -> str:
    import re
    import unicodedata

    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^0-9a-z]", "", "".join(ch for ch in w if not unicodedata.combining(ch)))


def decode(mp3: Path) -> bytes:
    return subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"],
                          check=True, capture_output=True).stdout


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("mp3")
    ap.add_argument("words")
    ap.add_argument("--target", type=float)
    ap.add_argument("--tempo", type=float)
    ap.add_argument("--out-dir")
    a = ap.parse_args()
    ed = ep_dir(a.slug)
    out = Path(a.out_dir) if a.out_dir else ed / "build"
    out.mkdir(parents=True, exist_ok=True)

    lines = narration_lines(ed)
    spec = read_json(ed / "delivery.json").get("lines", {}) if (ed / "delivery.json").exists() else {}
    dl = [delivery_for({"id": f"l{i}", **(spec.get(str(i)) or {})}) for i in range(1, len(lines) + 1)]

    raw = json.loads(Path(a.words).read_text(encoding="utf-8"))
    raw = raw.get("words", raw) if isinstance(raw, dict) else raw
    tw = [w for w in raw if w.get("type", "word") == "word" and tok(w["text"])]
    sw, owner = [], []
    for li, ln in enumerate(lines):
        for w in split_words(ln):
            if tok(w):
                sw.append(tok(w))
                owner.append(li)
    match = [None] * len(sw)
    sm = difflib.SequenceMatcher(None, sw, [tok(w["text"]) for w in tw], autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            match[blk.a + k] = blk.b + k
    if sum(m is not None for m in match) < 0.6 * len(sw):
        sys.exit("[x] voice and narration.txt do not match (wrong file, or the text changed since the voice was made)")

    # cut points: middle of the natural gap between the last word of line i and the first word of line i+1
    cuts: list[tuple[float, float]] = []  # (time in the original audio, seconds of silence to insert)
    for li in range(len(lines) - 1):
        last = [match[k] for k in range(len(sw)) if owner[k] == li and match[k] is not None]
        first = [match[k] for k in range(len(sw)) if owner[k] == li + 1 and match[k] is not None]
        if not last or not first:
            continue
        e, s = float(tw[last[-1]]["end"]), float(tw[first[0]]["start"])
        want = max(dl[li]["pause_after"] if dl[li]["pause_after"] is not None else DEFAULT_GAP, dl[li + 1]["pause_before"])
        if s - e < want - 0.02:
            cuts.append(((e + s) / 2, want - max(0.0, s - e)))

    pcm = decode(Path(a.mp3))
    bps = 2  # s16 mono
    parts, pos = [], 0
    for t, add in cuts:
        cut = min(len(pcm), int(t * RATE) * bps)
        parts += [pcm[pos:cut], b"\x00\x00" * int(add * RATE)]
        pos = cut
    parts.append(pcm[pos:])
    padded = b"".join(parts)
    dur = len(padded) / bps / RATE

    tempo = a.tempo or (min(1.12, max(0.92, dur / a.target)) if a.target else 1.0)
    wav = out / "voice_paused.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", str(wav)],
                   input=padded, check=True)
    af = [] if abs(tempo - 1) < 0.005 else ["-af", f"atempo={tempo:.4f}"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), *af, "-c:a", "libmp3lame", "-b:a", "192k",
                    str(out / "voice.mp3")], check=True)
    wav.unlink(missing_ok=True)

    def shift(t: float) -> float:
        return round((t + sum(add for c, add in cuts if c <= t)) / tempo, 3)

    words = [{**w, "start": shift(float(w["start"])), "end": shift(float(w["end"]))} for w in raw if "start" in w]
    (out / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    added = sum(add for _, add in cuts)
    print(f"[ok] {len(cuts)} silences added ({added:.1f} s), tempo {tempo:.3f}: "
          f"{len(pcm) / bps / RATE:.1f} s -> {dur / tempo:.1f} s  ->  {out / 'voice.mp3'}, {out / 'words.json'}")
    print(f"[>] next: python3 scripts/tts.py {a.slug} --import {out / 'voice.mp3'} --words {out / 'words.json'}")


if __name__ == "__main__":
    main()
