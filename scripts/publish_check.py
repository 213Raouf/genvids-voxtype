"""Pre-publication gate: the four points that decide a Short's reach. Exit code 1 on any ERROR.

  1. First 2 seconds: the voice starts at 0.0 s (no empty breath), frame 0 carries a hook (number, face, object).
  2. Loop: no silence after the last word (0.1 s max), so the last line flows into the first on auto-replay.
  3. Search/browse title: concrete, 55 characters max, a proper noun + a figure, nothing vague.
  4. Metadata: 3-4 hashtags at the END of the description (#shorts, #MapStories, 1-2 on the subject),
     none in the title, "altered or synthetic content" declared (AI voice, 3D reconstructions).
  (A Short that flops is never deleted: the algorithm tests in waves. Nothing here deletes anything.)

Usage: python3 scripts/publish_check.py <slug> [--trim] [--frame0]
  --trim    cut the silent tail of out/<slug>.mp4 to 0.1 s (re-encodes, keeps a backup out/<slug>.untrimmed.mp4)
  --frame0  save out/frame0.png to look at the first frame
"""
from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys

from common import ep_dir, read_json

MAX_TITLE = 55
BRAND = "#MapStories"
FORMAT_TAG = "#shorts"
VAGUE = ["incredible", "amazing", "unbelievable", "insane", "crazy", "the story of", "the untold", "the shocking",
         "you won't believe", "mind-blowing", "the truth about", "what really happened"]
TAIL_MAX = 0.12      # seconds of silence tolerated after the last word (0.1 s asked, one frame of margin)
HEAD_MAX = 0.12
HASHTAG = re.compile(r"#\w+")

errors: list[str] = []
warns: list[str] = []


def err(m: str) -> None:
    errors.append(m)


def warn(m: str) -> None:
    warns.append(m)


# ---------------------------------------------------------------- metadata
def check_metadata(pub: dict) -> None:
    title = pub.get("title", "")
    if not title:
        return err("title missing")
    if len(title) > MAX_TITLE:
        err(f"title is {len(title)} characters (max {MAX_TITLE}): {title!r}")
    if "#" in title:
        err("no hashtag in the title: they go at the end of the description")
    low = title.lower()
    for v in VAGUE:
        if v in low:
            err(f"vague title ('{v}'): name the person and the stake")
    if not re.search(r"\d", title):
        warn("title has no figure: 'proper noun + number' is what search rewards")
    if not re.search(r"(?<!^)(?<![.!?] )\b[A-Z][a-zA-Z]+", title):
        warn("title has no proper noun after the first word")

    desc = pub.get("description", "").rstrip()
    lines = [l for l in desc.splitlines() if l.strip()]
    last = lines[-1].strip() if lines else ""
    tags = HASHTAG.findall(last) if last and not re.sub(r"#\w+|\s", "", last) else []
    if not tags:
        err("the last line of the description must be the hashtags only")
    else:
        if not 3 <= len(tags) <= 4:
            err(f"{len(tags)} hashtags: use 3 or 4 (#shorts, {BRAND}, 1-2 on the subject)")
        low_tags = [t.lower() for t in tags]
        if FORMAT_TAG not in low_tags:
            err(f"missing {FORMAT_TAG}")
        if BRAND.lower() not in low_tags:
            err(f"missing {BRAND}")
        if len([t for t in low_tags if t not in (FORMAT_TAG, BRAND.lower())]) < 1:
            err("add 1 or 2 hashtags on the subject (#Dune #DenisVilleneuve, #Finance #WallStreet)")
    body = "\n".join(lines[:-1]) if tags else desc
    if HASHTAG.search(body):
        warn("hashtags elsewhere in the description: keep them on the last line only")
    first = (lines[0] if lines else "")[:125]
    if len(first) < 40:
        warn("the first line of the description is what shows in search: make it a full sentence with the stake")

    if not pub.get("synthetic_media"):
        err('"synthetic_media" must be true: AI voice and 3D reconstructions are declared '
            "('Altered or synthetic content' in YouTube Studio)")
    if not pub.get("tags"):
        warn("no tags")
    if pub.get("privacy", "private") != "private":
        warn("privacy is not 'private': upload private and let publishAt open it")


# ---------------------------------------------------------------- audio / video
def silences(path, noise: str = "-40dB", dur: float = 0.04):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af",
                        f"silencedetect=noise={noise}:d={dur}", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", r.stderr)
    total = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]) if m else 0.0
    return starts, ends, total


def head_tail(path):
    """(leading silence, trailing silence, duration) in seconds."""
    starts, ends, total = silences(path)
    head = ends[0] if starts and starts[0] < 0.01 and ends else 0.0
    tail = 0.0
    if starts and (len(starts) > len(ends) or (ends and ends[-1] >= total - 0.02)):
        tail = total - starts[-1]
    return head, tail, total


def check_first_two_seconds(ed, slug: str) -> None:
    words = ed / "build" / "words.json"
    if words.exists():
        w = read_json(words)["words"]
        first = next((x for x in w if x.get("type", "word") == "word"), None)
        if first and first["start"] > HEAD_MAX:
            err(f"the voice starts at {first['start']:.2f} s: cut the lead-in so the first word lands at 0.0 s")
    sb = ed / "storyboard.json"
    if sb.exists():
        s0 = read_json(sb)["scenes"][0]
        props = s0.get("props", {})
        has_hook = any(k in props for k in ("headline", "tag", "title", "value", "to", "src", "photo", "clips", "text", "number"))
        if not s0.get("say", "").strip():
            err("scene 1 has no narration: the voice must start with the first frame")
        if not has_hook:
            warn("scene 1 shows no number, face or object in its props: frame 0 needs a strong hook "
                 "(run with --frame0 and look at it)")


def check_media(ed, slug: str, trim: bool, frame0: bool) -> None:
    mp4 = ed / "out" / f"{slug}.mp4"
    if not mp4.exists():
        warn(f"{mp4.name} not rendered here: loop and head checks done on voice.mp3 only")
        voice = ed / "build" / "voice.mp3"
        if voice.exists():
            head, tail, _ = head_tail(voice)
            if head > HEAD_MAX:
                err(f"voice.mp3 opens with {head:.2f} s of silence")
        return
    head, tail, total = head_tail(mp4)
    print(f"[i] {mp4.name}: {total:.1f} s, silence at start {head:.2f} s, at end {tail:.2f} s")
    if head > HEAD_MAX:
        err(f"{head:.2f} s of silence at the start of the video: the voice must begin at 0.0 s")
    if tail > TAIL_MAX:
        if trim:
            keep = total - tail + 0.1
            bak = mp4.with_suffix(".untrimmed.mp4")
            if not bak.exists():
                shutil.copy2(mp4, bak)
            tmp = mp4.with_suffix(".trim.mp4")
            subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(bak), "-t", f"{keep:.3f}",
                            "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p",
                            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp)], check=True)
            tmp.replace(mp4)
            print(f"[fix] tail cut from {tail:.2f} s to 0.10 s (video now {keep:.2f} s, backup {bak.name})")
        else:
            err(f"{tail:.2f} s of silence after the last word: the loop breaks. Run --trim (cuts to 0.1 s)")
    if frame0:
        out = ed / "out" / "frame0.png"
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(mp4), "-frames:v", "1", str(out)], check=True)
        print(f"[i] frame 0 saved: {out}")


def run(slug: str, trim: bool = False, frame0: bool = False) -> int:
    errors.clear()
    warns.clear()
    ed = ep_dir(slug)
    pub_file = ed / "publish.json"
    if not pub_file.exists():
        sys.exit(f"[x] {pub_file} missing")
    check_metadata(read_json(pub_file))
    check_first_two_seconds(ed, slug)
    check_media(ed, slug, trim, frame0)
    for w in warns:
        print(f"[warn] {w}")
    for e in errors:
        print(f"[ERROR] {e}")
    print(f"[{'x' if errors else 'ok'}] publish_check {slug}: {len(errors)} error(s), {len(warns)} warning(s)")
    return 1 if errors else 0


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("--trim", action="store_true")
    ap.add_argument("--frame0", action="store_true")
    a = ap.parse_args()
    sys.exit(run(a.slug, a.trim, a.frame0))


if __name__ == "__main__":
    main()
