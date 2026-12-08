"""Build the portable skill zip, to upload on claude.ai (Settings > Capabilities > Skills) or to copy into ~/.claude/skills.

The portable skill (docs/vox-map-shorts-writer/SKILL.md) does the editorial part anywhere (research, Go/No-Go, script,
voice delivery, shot plan) and sends Claude to this repo for production. Its references are copied from the repo's skill,
so there is one source of truth: rebuild the zip after changing them.

Usage: python3 scripts/pack_skill.py [--out dist/vox-map-shorts-writer.zip]
"""
from __future__ import annotations

import argparse
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "vox-map-shorts-writer" / "SKILL.md"
REFS = ROOT / ".claude" / "skills" / "vox-map-shorts" / "references"
# what helps without a shell: the editorial rules, the visual vocabulary for the shot plan, the geo notes
KEEP = ["research-protocol.md", "format-and-angle.md", "script-beats.md", "visual-grammar.md", "storyboard-schema.md",
        "geo-data.md", "sound-design.md"]
NAME = "vox-map-shorts-writer"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "dist" / f"{NAME}.zip"))
    out = Path(ap.parse_args().out)
    out.parent.mkdir(parents=True, exist_ok=True)
    missing = [k for k in KEEP if not (REFS / k).exists()]
    if missing:
        raise SystemExit(f"[x] references missing: {missing}")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(SRC, f"{NAME}/SKILL.md")
        for k in KEEP:
            z.write(REFS / k, f"{NAME}/references/{k}")
    print(f"[ok] {out} ({out.stat().st_size // 1024} KB, SKILL.md + {len(KEEP)} references)")


if __name__ == "__main__":
    main()
