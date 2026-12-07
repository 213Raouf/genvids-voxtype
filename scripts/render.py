"""Render the final MP4 (stills for QA: qa_stills.py, much faster).

Usage: python3 scripts/render.py <slug>        # -> episodes/<slug>/out/<slug>.mp4
Env (.env): REMOTION_BROWSER=path/to/chrome-headless-shell (cloud: remotion.media is blocked, use the container's),
            REMOTION_GL=swangle in the cloud (no GPU), angle on a PC.
"""
from __future__ import annotations

import os
import subprocess
import sys

from common import REMOTION, ep_dir, load_env

NPX = "npx.cmd" if os.name == "nt" else "npx"


def remotion_flags() -> list[str]:
    out = []
    if os.environ.get("REMOTION_BROWSER"):
        out.append(f"--browser-executable={os.environ['REMOTION_BROWSER']}")
    gl = os.environ.get("REMOTION_GL") or ("swangle" if os.environ.get("CLAUDE_CODE_REMOTE") == "true" else "angle")
    return out + [f"--gl={gl}"]


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: render.py <slug>")
    slug = sys.argv[1]
    load_env()
    ed = ep_dir(slug)
    out = ed / "out" / f"{slug}.mp4"
    out.parent.mkdir(exist_ok=True)
    args = [NPX, "remotion", "render", "src/index.ts", "Episode", str(out), f"--props={ed / 'build' / 'props.json'}",
            "--codec=h264", "--crf=18", "--audio-bitrate=192k", "--concurrency=50%", "--log=error", *remotion_flags()]
    print("[>]", " ".join(args))
    r = subprocess.run(args, cwd=REMOTION)
    if r.returncode != 0:
        sys.exit(r.returncode)
    print(f"[ok] {out}")


if __name__ == "__main__":
    main()
