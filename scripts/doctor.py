"""Check that this machine can run the pipeline (PC or cloud session) and say how to fix what is missing.

Usage: python3 scripts/doctor.py        (Windows: python scripts\\doctor.py)
"""
from __future__ import annotations

import importlib.util
import os
import shutil
import subprocess
import sys

from common import REMOTION, ROOT, load_env

PC = os.environ.get("CLAUDE_CODE_REMOTE") != "true"
PY = "python" if os.name == "nt" else "python3"
problems: list[str] = []


def check(ok: bool, label: str, fix: str = "") -> None:
    print(f"  [{'ok' if ok else 'x '}] {label}" + ("" if ok or not fix else f"\n       -> {fix}"))
    if not ok:
        problems.append(label)


def version(cmd: list[str]) -> str:
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=20).stdout.strip().splitlines()[0]
    except Exception:
        return ""


def main() -> None:
    load_env()
    print(f"genvids-voxtype: {ROOT}  ({'PC' if PC else 'cloud session'}, {sys.platform})")

    print("Tools")
    check(sys.version_info >= (3, 10), f"Python {sys.version.split()[0]} (3.10+)", "install Python 3.10 or newer")
    node = shutil.which("node")
    nv = version([node, "--version"]) if node else ""
    major = int(nv.lstrip("v").split(".")[0]) if nv[:1] == "v" else 0
    check(major >= 20, f"Node {nv or 'missing'} (20+)", "install Node.js 20 or newer (nodejs.org)")
    check(bool(shutil.which("ffmpeg")) and bool(shutil.which("ffprobe")), "ffmpeg + ffprobe",
          "Windows: winget install Gyan.FFmpeg (then reopen the terminal); Linux: apt-get install ffmpeg")

    print("Project")
    for mod in ("requests", "numpy", "PIL"):
        check(importlib.util.find_spec(mod) is not None, f"python package {mod}", f"{PY} -m pip install -r requirements.txt")
    check((REMOTION / "node_modules" / "remotion").exists(), "remotion/node_modules", "cd remotion && npm ci")
    check((ROOT / ".env").exists(), ".env", "copy .env.example to .env")
    check((REMOTION / "public" / "sfx" / "pizz.wav").exists(), "sound library", f"{PY} scripts/sfx_library.py")
    check((REMOTION / "public" / "textures" / "paper_v.jpg").exists(), "paper textures", f"{PY} scripts/make_textures.py")

    print("Rendering")
    br = os.environ.get("REMOTION_BROWSER")
    if br:
        check(os.path.exists(br), f"browser {br}")
    elif PC:
        print("  [ok] browser: Remotion downloads its own on the first render")
    else:
        check(False, "browser", "no headless Chromium under /opt/pw-browsers: set REMOTION_BROWSER in .env")
    print(f"  [i ] GL: {os.environ.get('REMOTION_GL') or ('angle' if PC else 'swangle')}")

    print("Voice and services (optional)")
    ids = {k: v for k, v in os.environ.items() if k.startswith("ELEVENLABS_VOICE_ID") and v}
    print(f"  [i ] ElevenLabs voice ids: {', '.join(f'{k}={v}' for k, v in sorted(ids.items())) or 'none (ask the user)'}"
          " (the voice is generated with the ElevenLabs connector)")
    print(f"  [i ] Kokoro (free English voice): {'installed' if os.path.exists('/opt/tts/env') else 'bash scripts/setup_local_tts.sh'}")
    yt = all(os.environ.get(k) for k in ("YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET", "YOUTUBE_REFRESH_TOKEN"))
    print(f"  [i ] YouTube upload: {'configured' if yt else 'not configured (only needed to publish)'}")

    print()
    if problems:
        sys.exit(f"[x] {len(problems)} thing(s) to fix: {', '.join(problems)}")
    print(f"[ok] ready. Test: {PY} scripts/produce.py 000-demo-boston-tea --stills")


if __name__ == "__main__":
    main()
