"""Combine the reels of a series into one long YouTube video (16:9 by default), reusing their voices: no new TTS.

Usage:
  python3 scripts/combine.py <new-slug> <slug1> <slug2> [<slug3> ...] --chapters "Title 1|Title 2|Title 3"
         [--format 16:9] [--gap 1.8] [--label "Partie"]
Then, as for any episode: python3 scripts/produce.py <new-slug> --stills, read the sheets, python3 scripts/produce.py <new-slug>.

What it writes in episodes/<new-slug>/ (regenerated on every run, never edit them by hand):
  narration.txt, delivery.json      the parts' lines one after the other (delivery line numbers shifted)
  build/voice.mp3, alignment.json   the parts' voices joined with `gap` seconds of silence, timings shifted
  storyboard.json                   the parts' scenes, ids prefixed p1_, p2_ ... ("end" of a part = start of the next one),
                                    a chapter card (ransom letters over a wide shot) in each gap, places and regions merged
  chapters.txt                      the YouTube chapter timestamps (paste them in the description)
Tweaks for the long format go in episodes/<new-slug>/patch.json and survive a re-run:
  {"p1_s5": {"camera": {...}}, "p2_s11": {"overlays.2": {"dy": 60}}, "ch2": {"camera": {...}}}
  a plain key replaces that field of the scene; "map.N" / "overlays.N" merge into the N-th item (from 0).
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import subprocess
import sys
import wave
from pathlib import Path

from common import EPISODES, FPS, ep_dir, frame_size, narration, narration_lines, norm_text, pub_dir, read_json, write_json

RATE = 44100
TIME_KEYS = ("when", "until", "landAt", "markAt")
ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]  # a chapter number is not a spoken figure


def decode(mp3: Path, out: Path) -> bytes:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ac", "1", "-ar", str(RATE), "-f", "wav", str(out)], check=True)
    with wave.open(str(out)) as w:
        return w.readframes(w.getnframes())


def remap(v, ids: set[str], prefix: str, end_to: str | None):
    if not isinstance(v, str):
        return v
    if v in ids:
        return prefix + v
    if v == "end" and end_to:
        return end_to
    return v


def retime(obj, ids: set[str], prefix: str, end_to: str | None):
    """Walk a scene and rewrite every time value that names a scene id (or 'end')."""
    if isinstance(obj, list):
        return [retime(x, ids, prefix, end_to) for x in obj]
    if not isinstance(obj, dict):
        return obj
    out = {}
    for k, v in obj.items():
        if k in TIME_KEYS:
            out[k] = remap(v, ids, prefix, end_to)
        else:
            out[k] = retime(v, ids, prefix, end_to)
    return out


def apply_patch(scenes: list[dict], patch: dict) -> None:
    by_id = {s["id"]: s for s in scenes}
    for sid, changes in patch.items():
        if sid not in by_id:
            sys.exit(f"[x] patch.json: scene {sid!r} not in the combined storyboard")
        s = by_id[sid]
        for key, val in changes.items():
            field, _, n = key.partition(".")
            if n:
                items = s.get(field, [])
                if not n.isdigit() or int(n) >= len(items):
                    sys.exit(f"[x] patch.json: {sid}.{key} does not exist")
                items[int(n)].update(val)
            else:
                s[field] = val


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("parts", nargs="+")
    ap.add_argument("--chapters", required=True, help="chapter titles, separated by |")
    ap.add_argument("--format", default="16:9")
    ap.add_argument("--gap", type=float, default=2.4, help="seconds of silence between two parts (the chapter card)")
    ap.add_argument("--label", default=None, help='chapter label ("Partie" in French, "Part" otherwise)')
    a = ap.parse_args()
    titles = [t.strip() for t in a.chapters.split("|")]
    if len(titles) != len(a.parts):
        sys.exit(f"[x] {len(a.parts)} parts but {len(titles)} chapter titles")
    out_dir = EPISODES / a.slug
    (out_dir / "build").mkdir(parents=True, exist_ok=True)

    sbs = [read_json(ep_dir(p) / "storyboard.json") for p in a.parts]
    als = [read_json(ep_dir(p) / "build" / "alignment.json") for p in a.parts]
    for p, sb, al in zip(a.parts, sbs, als):
        if norm_text(narration(sb)) != al["text"]:
            sys.exit(f"[x] {p}: the storyboard does not match its voice (run produce.py {p} --stills first)")
    lang = sbs[0].get("lang", "en")
    label = a.label or ("Partie" if lang == "fr" else "Part")

    # 1. voices: decode, join with silence, keep each part's offset
    pcm, offsets, t = bytearray(), [], 0.0
    gap = b"\x00\x00" * int(round(a.gap * RATE))
    for i, p in enumerate(a.parts):
        if i:
            pcm += gap
        offsets.append(len(pcm) / 2 / RATE)
        pcm += decode(ep_dir(p) / "build" / "voice.mp3", out_dir / "build" / f"part{i + 1}.wav")
        (out_dir / "build" / f"part{i + 1}.wav").unlink()
    wav = out_dir / "build" / "voice.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(pcm))
    mp3 = out_dir / "build" / "voice.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)
    wav.unlink()
    (pub_dir(a.slug) / "voice.mp3").write_bytes(mp3.read_bytes())

    # 2. alignment: characters one after the other, a space between parts, times shifted
    chars, starts, ends = [], [], []
    for i, (al, off) in enumerate(zip(als, offsets)):
        if i:
            chars.append(" ")
            starts.append(off - a.gap / 2)
            ends.append(off - a.gap / 2)
        chars += al["chars"]
        starts += [s + off for s in al["starts"]]
        ends += [e + off for e in al["ends"]]
    text = " ".join(al["text"] for al in als)
    write_json(out_dir / "build" / "alignment.json", {
        "hash": hashlib.sha1(text.encode()).hexdigest()[:16], "source": "combine.py " + " ".join(a.parts),
        "text": text, "chars": chars, "starts": starts, "ends": ends})

    # 3. narration.txt and delivery.json, lines one after the other
    lines, dl = [], {}
    for p in a.parts:
        ed = ep_dir(p)
        part_lines = narration_lines(ed)
        spec = read_json(ed / "delivery.json").get("lines", {}) if (ed / "delivery.json").exists() else {}
        for n in range(1, len(part_lines) + 1):
            if str(n) in spec:
                dl[str(len(lines) + n)] = spec[str(n)]
        lines += part_lines
    (out_dir / "narration.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    write_json(out_dir / "delivery.json", {"lang": lang, "lines": dl})

    # 4. storyboard: prefixed scenes, chapter cards in the gaps, places and regions merged
    places, regions, emphasis, scenes = {}, {}, [], []
    for pi, sb in enumerate(sbs, 1):
        for kind, acc in (("places", places), ("regions", regions)):
            for k, v in sb.get(kind, {}).items():
                if k in acc and acc[k] != v:
                    sys.exit(f"[x] {kind} {k!r} differs between parts: give it one definition (or rename it in one part)")
                acc[k] = v
        emphasis += [e for e in sb.get("emphasis", []) if e not in emphasis]
    for pi, sb in enumerate(sbs, 1):
        ids = {s["id"] for s in sb["scenes"]}
        prefix = f"p{pi}_"
        end_to = f"ch{pi + 1}" if pi < len(sbs) else None
        if pi > 1:
            first_cam = sb["scenes"][0].get("camera")
            first_cam = copy.deepcopy(first_cam[0] if isinstance(first_cam, list) else first_cam)
            first_cam.pop("when", None)
            first_cam["move"] = "fly"
            scenes.append({
                "id": f"ch{pi}",
                "start_frame": int(round((offsets[pi - 1] - a.gap + 0.1) * FPS)),
                "camera": first_cam,
                "overlays": [{"kind": "ransom", "text": f"{label.upper()} {ROMAN[pi]}", "sub": titles[pi - 1].upper(),
                              "pos": "center", "size": 120, "sfx": "page"}],
            })
        for s in sb["scenes"]:
            s2 = retime(copy.deepcopy(s), ids, prefix, end_to)
            s2["id"] = prefix + s["id"]
            if end_to:  # a reel's lasting layers (regions, pins, routes) end with its part, not in the next one
                for item in s2.get("map", []):
                    if "until" not in item and "hold" not in item:
                        item["until"] = end_to
            scenes.append(s2)
    head = {k: v for k, v in sbs[0].items() if k not in ("slug", "scenes", "places", "regions", "emphasis", "target", "format")}
    sb_out = {"slug": a.slug, "target": "youtube", "format": a.format, **head, "emphasis": emphasis,
              "places": places, "regions": regions, "scenes": scenes}
    frame_size(sb_out)
    patch = out_dir / "patch.json"
    if patch.exists():
        apply_patch(sb_out["scenes"], read_json(patch))
    write_json(out_dir / "storyboard.json", sb_out)

    # 5. facts for the checks: the parts' facts.json merged
    facts = {"topic": " / ".join(titles), "lang": lang, "convicted": False, "facts": [], "places": {}}
    for p in a.parts:
        fj = ep_dir(p) / "facts.json"
        if fj.exists():
            f = read_json(fj)
            facts["facts"] += f.get("facts", [])
            facts["places"].update(f.get("places", {}))
            facts["convicted"] = facts["convicted"] or f.get("convicted", False)
    write_json(out_dir / "facts.json", facts)

    # 6. YouTube chapters (description): 00:00 for part 1, the chapter card for the others
    def stamp(sec: float) -> str:
        sec = max(0, int(sec))
        return f"{sec // 60}:{sec % 60:02d}" if sec < 3600 else f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}"
    ch = [f"{stamp(0 if i == 0 else off - a.gap)} {label} {i + 1} — {title}" for i, (off, title) in enumerate(zip(offsets, titles))]
    (out_dir / "chapters.txt").write_text("\n".join(ch) + "\n", encoding="utf-8")
    total = len(pcm) / 2 / RATE
    print(f"[ok] {a.slug}: {len(a.parts)} parts, {len(scenes)} scenes, voice {total:.1f} s, format {a.format}")
    print("\n".join("     " + c for c in ch))


if __name__ == "__main__":
    main()
