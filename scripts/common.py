"""Shared paths and helpers for the vox-map pipeline."""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EPISODES = ROOT / "episodes"
REMOTION = ROOT / "remotion"
PUBLIC = REMOTION / "public"
SFX_DIR = PUBLIC / "sfx"
FPS = 30
WIDTH, HEIGHT = 1080, 1920  # vertical (Shorts / Reels / TikTok), the default
FORMATS = {"9:16": (1080, 1920), "16:9": (1920, 1080)}


def frame_size(storyboard: dict) -> tuple[int, int]:
    """Frame size from the storyboard's "format": "9:16" (default) or "16:9" (YouTube, e.g. a combined series)."""
    fmt = storyboard.get("format", "9:16")
    if fmt not in FORMATS:
        sys.exit(f"[x] format {fmt!r} unknown ({' | '.join(FORMATS)})")
    return FORMATS[fmt]


def load_env() -> None:
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    resolve_browser()


def resolve_browser() -> None:
    """REMOTION_BROWSER that works here: the configured one if it exists, else the container's headless shell
    (its version folder changes with the image), else none (on a PC Remotion downloads its own browser)."""
    import glob

    cur = os.environ.get("REMOTION_BROWSER", "")
    if cur and Path(cur).exists():
        return
    found = sorted(glob.glob("/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux*/chrome-headless-shell"))
    if found:
        os.environ["REMOTION_BROWSER"] = found[-1]
    elif cur:
        print(f"[!] REMOTION_BROWSER={cur} not found: Remotion will use its own browser")
        os.environ.pop("REMOTION_BROWSER", None)


# the interpreter name for a child script that must run outside a venv (Windows has no python3)
PY = "python" if os.name == "nt" else "python3"


def ep_dir(slug: str) -> Path:
    d = EPISODES / slug
    if not d.exists():
        sys.exit(f"[x] Episode folder not found: {d}")
    return d


def pub_dir(slug: str) -> Path:
    d = PUBLIC / "episodes" / slug
    d.mkdir(parents=True, exist_ok=True)
    return d


def read_json(p: Path):
    return json.loads(p.read_text(encoding="utf-8"))


def write_json(p: Path, data) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def narration(storyboard: dict) -> str:
    """The storyboard's narration: the join of the scenes' `say` fields, in order."""
    return " ".join(s["say"].strip() for s in storyboard["scenes"] if s.get("say", "").strip())


def master_text(ed: Path) -> str:
    """Text the voice is generated from (normalized).

    Audio-first episodes have `narration.txt` (one sentence per line): the voice is made from it
    BEFORE any storyboard exists, then the storyboard's `say` fields must join back to it word for word.
    Older episodes have no narration.txt: the storyboard is the source.
    """
    nt = ed / "narration.txt"
    if nt.exists():
        lines = [ln.strip() for ln in nt.read_text(encoding="utf-8").splitlines()]
        return norm_text(" ".join(ln for ln in lines if ln and not ln.startswith("#")))
    return norm_text(narration(read_json(ed / "storyboard.json")))


def narration_lines(ed: Path) -> list[str]:
    """narration.txt as a list of beats (one per line), or the scenes' `say` fields."""
    nt = ed / "narration.txt"
    if nt.exists():
        return [norm_text(ln) for ln in nt.read_text(encoding="utf-8").splitlines() if ln.strip() and not ln.strip().startswith("#")]
    return [norm_text(s["say"]) for s in read_json(ed / "storyboard.json")["scenes"] if s.get("say", "").strip()]


def is_punct(tok: str) -> bool:
    """A token with no letter or digit: French puts a space before ":", "?", "!", ";" and inside « ».
    Such a token is not a spoken word: it sticks to the previous word (captions, word counts)."""
    return not any(ch.isalnum() for ch in tok)


def split_words(line: str) -> list[str]:
    """Spoken words of a line (whitespace split, punctuation-only tokens merged into the previous word)."""
    out: list[str] = []
    for tok in line.split():
        if out and is_punct(tok):
            out[-1] += ("\u202f" + tok) if tok[0] in ":;!?»" else tok  # French spacing kept, unbreakable
        elif is_punct(tok):
            continue
        else:
            out.append(tok)
    return out


def norm_text(t: str) -> str:
    t = t.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", t).strip()


# ---- voice delivery: the role of each line decides how it is spoken (references/sound-design.md) ----
# speed = multiplier on the base speed; gain_db = level offset; pause_before / pause_after = silence added around the line
# (seconds; the gap between two lines is the LONGER of the previous line's pause_after and the next line's pause_before);
# pitch = semitones (opt-in, formant preserved; never in a default, nobody has listened to it).
# Measured on Kokoro am_michael: punctuation only gives 0.07-0.16 s of pause and a "?" does not raise the pitch,
# so rhythm and silence come from here, not from the text.
BEATS: dict[str, dict] = {
    "hook":   {"speed": 0.95, "gain_db": 1.0, "pause_after": 0.60},                       # the striking opening line, then the drop
    "setup":  {},                                                                          # default: plain explanation
    "turn":   {"speed": 0.97, "pause_before": 0.18},                                       # "But...", "Then...": the story changes direction
    "reveal": {"speed": 0.92, "gain_db": 1.5, "pause_before": 0.38},                       # the line the story was waiting for: silence first
    "punch":  {"speed": 0.88, "gain_db": 1.0, "pause_before": 0.22, "pause_after": 0.35},  # 3-6 words, hits and lets it land
    "breath": {"speed": 0.95, "pause_before": 0.20, "pause_after": 0.30},                  # a question or a one-line pause in the middle
    "list":   {"speed": 1.08, "pause_after": 0.10},                                        # quick enumeration: faster, tight
    "context": {"speed": 1.05},                                                            # simple scene-setting: a touch faster (script-craft.md §12)
    "bridge": {"speed": 0.94, "pause_before": 0.12, "pause_after": 0.32},                 # the WHY line before a decision: calmer, then it lands
    "figure": {"speed": 0.96, "pause_after": 0.35},                                        # a key number: said clearly, a breath after it
    "close":  {"speed": 0.90, "gain_db": 0.5, "pause_before": 0.45},                       # the last line: slower, silence before
}
DELIVERY_KEYS = ("speed", "gain_db", "pause_before", "pause_after", "pitch")


def delivery_for(scene: dict) -> dict:
    """Resolved delivery of one storyboard line: beat defaults < scene "pause_after" < scene "delivery" < "drop".
    pause_after stays None when nobody asked for one (the caller then uses its default gap)."""
    d: dict = {"speed": 1.0, "gain_db": 0.0, "pause_before": 0.0, "pause_after": None, "pitch": 0.0}
    beat = scene.get("beat", "setup")
    if beat not in BEATS:
        sys.exit(f"[x] scene {scene.get('id', '?')}: unknown beat '{beat}' (use: {', '.join(BEATS)})")
    d.update(BEATS[beat])
    if "pause_after" in scene:
        d["pause_after"] = float(scene["pause_after"])
    over = scene.get("delivery", {})
    bad = set(over) - set(DELIVERY_KEYS)
    if bad:
        sys.exit(f"[x] scene {scene.get('id', '?')}: unknown delivery key(s) {sorted(bad)} (use: {', '.join(DELIVERY_KEYS)})")
    d.update({k: float(v) for k, v in over.items()})
    drop = scene.get("drop")
    if drop:  # the silence after the last word of the line; the sound design (inhale, hit, ambient cut) is built in build_timeline.py
        d["pause_after"] = max(d["pause_after"] or 0.0, float(drop.get("silence", 0.6)))
    d["beat"] = beat
    return d
