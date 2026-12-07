"""One command from a validated storyboard to the MP4 (short logs, one call).

Usage:
  python3 scripts/produce.py <slug> --stills   # timeline + checks + QA stills and contact sheets
  python3 scripts/produce.py <slug>            # same checks, then the final MP4 at -14 LUFS (run it in the background)
The voice must exist first (tts_local.py or the ElevenLabs import through tts.py): it is never regenerated here.
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from common import ep_dir, narration, norm_text, read_json

HERE = Path(__file__).resolve().parent


def step(name: str, *args: str) -> None:
    r = subprocess.run([sys.executable, str(HERE / name), *args])
    if r.returncode != 0:
        sys.exit(f"[x] {name} failed")


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: produce.py <slug> [--stills]")
    slug = sys.argv[1]
    ed = ep_dir(slug)
    al = ed / "build" / "alignment.json"
    if not al.exists() or read_json(al)["text"] != norm_text(narration(read_json(ed / "storyboard.json"))):
        sys.exit("[x] no voice for this narration yet: run tts_local.py (free) or the ElevenLabs import (tts.py --import)")
    step("build_timeline.py", slug)
    step("check_episode.py", slug)
    if "--stills" in sys.argv:
        step("qa_stills.py", slug)
    else:
        step("render.py", slug)
        step("loudnorm.py", slug)  # the render comes out near -23 LUFS; Shorts / Reels / TikTok expect -14


if __name__ == "__main__":
    main()
