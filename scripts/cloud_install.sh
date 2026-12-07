#!/bin/bash
# SessionStart hook: installs project deps in Claude Code CLOUD sessions only (exits at once on a PC).
if [ "$CLAUDE_CODE_REMOTE" != "true" ]; then
  exit 0
fi
cd "$CLAUDE_PROJECT_DIR" || exit 0
[ -f .env ] || cp .env.example .env
hashes=remotion/node_modules/.install.sha256
if ! sha256sum --check --status "$hashes" 2>/dev/null; then
  rm -f "$hashes"
  (cd remotion && npm ci --no-audit --no-fund) \
    && sha256sum scripts/cloud_install.sh remotion/package.json remotion/package-lock.json > "$hashes"
fi
pip install -q --break-system-packages -r requirements.txt 2>/dev/null || pip install -q -r requirements.txt || true
[ -f remotion/public/sfx/pizz.wav ] || python3 scripts/sfx_library.py
[ -f remotion/public/textures/paper_v.jpg ] || python3 scripts/make_textures.py
exit 0
