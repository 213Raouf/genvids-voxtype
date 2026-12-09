"""Second opinion from Gemini on a vox-map episode, at the cheapest moment of each stage. Never the pilot: Claude decides.

Usage: python3 scripts/gemini_review.py <slug> angle|script|plan|stills [--dry] [--model NAME]
  angle   the Go/No-Go and the angle (review.md + facts.json), before any script polish
  script  narration.txt + delivery.json + facts, BEFORE the human validation and before any voice
  plan    the storyboard on the real voice timing (camera moves, layers, overlays, sounds), nothing rendered yet
  stills  the contact sheets of qa_stills.py (images), before the full render
  --dry   write the prompt to episodes/<slug>/gemini/<role>.prompt.md and call nothing
  --probe list the models this key can call
Answer saved to episodes/<slug>/gemini/<role>.md. Format asked: items [BLOCKER]/[SHOULD]/[IDEA] + COST, then VERDICT.
Key: GEMINI_API_KEY in .env (PC). Cloud session: network secret of the environment for generativelanguage.googleapis.com
(header x-goog-api-key), added by the proxy. Only the prompt and the sheets go to Google.
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
from pathlib import Path

from common import FPS, ep_dir, load_env, pub_dir, read_json

API = "https://generativelanguage.googleapis.com/v1beta"
MODEL_CHAIN = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3-flash-preview"]

CONTEXT = """You are the editorial challenger of a YouTube Shorts / TikTok channel of short true-story documentaries in the style of Vox /
Johnny Harris ("vox-map"): a "living archive" look in a visual WORLD composed for each subject (its period, place, climate, milieu,
light, mood and sounds: a candle-lit 1860s desk, a 1962 classified file, a 2024 crisis room in the half-dark, a sun-bleached desert
town...) with four families of shots built in depth: the ARCHIVE DESK (the desk of that world, the document laid on it,
highlighter, red-ink strike and stamp on the words), the DIORAMA (a street, interior, print shop or harbour of that world, people
dressed for its year, weather, 2.5D camera), the MONTAGE WALL (clippings and photos pinned on the voice's impacts) and the
GEO / TACTICAL MAP (engraved paper map, camera flying between places, routes, regions), plus FIG. 01 cards, ransom-note numbers,
captions on torn paper. Vertical 1080x1920. Formats: short (25-45 s), long (61-85 s), reel (75-100 s). The map is used ONLY when space
explains the story (a movement, a route, a border, a distance); people and politics go to the desk, the diorama or the wall.
Structure: a paradox before the chronology (0-3 s), the world anchored with its ambience (3-15 s), a chain of "but / therefore" where each
line answers a micro-question, then the resonance with today (an anniversary, the week's news) that loops back to the hook.
Hard rules: every fact and number comes from facts.json (with sources); a number on screen is the number said, and lands no later
than the end of the spoken number; one idea per line; each transition is a cause, an obstacle or an answer; nothing new in the last
15 s; no static frame longer than ~4 s; legal words (thief, fraud...) only if convicted.
Answer in English, short. List items as `- [BLOCKER|SHOULD|IDEA] (COST: text|json|voice|render) what, where, and the concrete fix`.
End with `VERDICT: SHIP` or `VERDICT: FIX`."""

TASKS = {
    "angle": "TASK: challenge the ANGLE and the Go/No-Go. Is the paradox of the hook true per facts.json? Is the 'I didn't know that' "
             "fact (facts.json surprise) really counter-intuitive and sourced? Is the bridge to today (facts.json bridge) real and dated? "
             "Which lines truly need the map, and which belong on the desk, in a diorama or on the wall? Is there a sharper, truer angle? "
             "Is the format (short/long/reel) right for it?",
    "script": "TASK: review the SCRIPT before the voice exists (wording is free). Hook in line 1? Can a stranger follow each line on "
              "first hearing? Is the map movement said aloud (from where to where, and why it matters)? Numbers backed by facts? "
              "Delivery roles (delivery.json) fitting? Propose replacement wording.",
    "plan": "TASK: review the PLAN on the real voice timing (nothing rendered). For each scene: does the camera show the place being "
            "said at that instant? Is every on-screen number spoken? Any run without camera move or new element over ~3.5 s? Too many "
            "layers at once? Is the key pivot drawn (route, arrow, region, highlighted line, stamp) rather than just said? Is the map used "
            "only where space explains, with the desk, diorama and wall shots alternating? Does the world (look and sound) fit THIS subject? Prefer json fixes.",
    "stills": "TASK: look at the CONTACT SHEETS (labels fNNNN = frame, with the time). Report only defects a viewer would notice and "
              "that are cheap to fix: text cut or overlapping, labels covered by icons, unreadable on a phone, a number different "
              "from the words being said, an empty or confusing frame, two neighbouring frames that look the same. No taste critique.",
}


def api_key() -> str:
    load_env()
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if k:
        return k
    if os.environ.get("CLAUDE_CODE_REMOTE") == "true":
        return "placeholder-replaced-by-the-proxy"
    sys.exit("[x] Gemini: no key. Put GEMINI_API_KEY=... in .env (key from https://aistudio.google.com/apikey).")


def call(model: str, parts: list[dict], key: str) -> tuple[int, dict]:
    import requests

    body = {"contents": [{"role": "user", "parts": parts}], "generationConfig": {"temperature": 0.4, "maxOutputTokens": 8192}}
    try:
        r = requests.post(f"{API}/models/{model}:generateContent", headers={"x-goog-api-key": key}, json=body, timeout=200)
        return r.status_code, r.json()
    except Exception as e:  # network error or non-JSON answer: try the next model
        return 0, {"error": {"message": str(e)[:160]}}


def plan_digest(slug: str, ed: Path) -> str:
    ep = read_json(pub_dir(slug) / "episode.json")
    t = lambda f: f"{f / FPS:5.1f}s"
    out = [f"Duration {ep['durationInFrames'] / FPS:.1f}s. Words with times:"]
    out.append(" ".join(f"{w['w']}@{w['s']:.1f}" for w in ep["words"]))
    for s in ep["scenes"]:
        out.append(f"\nSCENE {s['id']} {t(s['from'])} +{s['dur'] / FPS:.1f}s  SAY: {s['say']}")
        for k in ep["camera"]:
            if s["from"] <= k["at"] < s["from"] + s["dur"]:
                out.append(f"  camera {t(k['at'])} {k['move']} " + json.dumps({x: k[x] for x in ('fit', 'center', 'span') if x in k}))
        for l in ep["layers"] + ep["overlays"]:
            if l.get("scene") == s["id"]:
                keep = {x: v for x, v in l.items() if x not in ("id", "scene", "t0", "t1")}
                out.append(f"  {l['kind']:7} {t(max(0, l['t0']))}-{t(l['t1'])} {json.dumps(keep, ensure_ascii=False)}")
    out.append("\nSOUNDS: " + ", ".join(f"{Path(x['src']).stem}@{x['at'] / FPS:.1f}" for x in ep["sfx"]))
    return "\n".join(out)


def build(role: str, slug: str, ed: Path) -> tuple[str, list[Path]]:
    rd = lambda n: (ed / n).read_text(encoding="utf-8") if (ed / n).exists() else "(missing)"
    parts = [CONTEXT, TASKS[role], "\n=== facts.json ===\n" + rd("facts.json")]
    images: list[Path] = []
    if role in ("angle", "script"):
        parts += ["\n=== review.md ===\n" + rd("review.md"), "\n=== narration.txt ===\n" + rd("narration.txt"), "\n=== delivery.json ===\n" + rd("delivery.json")]
    if role == "plan":
        parts += ["\n=== plan on the voice ===\n" + plan_digest(slug, ed)]
    if role == "stills":
        images = sorted((ed / "build" / "qa").glob("sheet_*.jpg"))
        if not images:
            sys.exit("[x] no contact sheets: run qa_stills.py first")
        ep = read_json(pub_dir(slug) / "episode.json")
        legend = []
        for f in sorted((ed / "build" / "qa").glob("f*.png")):
            fr = int(f.stem[1:])
            said = " ".join(w["w"] for w in ep["words"] if fr / FPS - 1.2 <= w["s"] <= fr / FPS + 0.3)
            legend.append(f"{f.stem} {fr / FPS:.1f}s: \"...{said}...\"")
        parts += ["\n=== legend (frame: words around it) ===\n" + "\n".join(legend)]
    return "\n".join(parts), images


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", nargs="?")
    ap.add_argument("role", nargs="?", choices=list(TASKS))
    ap.add_argument("--dry", action="store_true")
    ap.add_argument("--probe", action="store_true")
    ap.add_argument("--model")
    a = ap.parse_args()
    key = api_key()
    if a.probe:
        import requests

        r = requests.get(f"{API}/models?pageSize=200", headers={"x-goog-api-key": key}, timeout=30)
        for m in r.json().get("models", []):
            if "generateContent" in m.get("supportedGenerationMethods", []) and re.match(r"models/gemini", m["name"]):
                print(" ", m["name"].split("/")[1])
        return
    if not (a.slug and a.role):
        sys.exit("usage: gemini_review.py <slug> angle|script|plan|stills [--dry]")
    ed = ep_dir(a.slug)
    out = ed / "gemini"
    out.mkdir(exist_ok=True)
    prompt, images = build(a.role, a.slug, ed)
    (out / f"{a.role}.prompt.md").write_text(prompt, encoding="utf-8")
    if a.dry:
        print(f"[dry] prompt: {out / (a.role + '.prompt.md')} ({len(prompt)} chars, {len(images)} images)")
        return
    parts: list[dict] = [{"text": prompt}]
    for im in images:
        parts += [{"text": f"[{im.name}]"}, {"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(im.read_bytes()).decode()}}]
    tried = []
    for m in [a.model or os.environ.get("GEMINI_MODEL")] if (a.model or os.environ.get("GEMINI_MODEL")) else MODEL_CHAIN:
        code, data = call(m, parts, key)
        if code == 200:
            cand = (data.get("candidates") or [{}])[0]
            text = "".join(p.get("text", "") for p in (cand.get("content") or {}).get("parts", []) if not p.get("thought")).strip()
            if text:
                (out / f"{a.role}.md").write_text(f"<!-- model: {m} -->\n{text}\n", encoding="utf-8")
                items = [ln for ln in text.splitlines() if re.match(r"^\s*[-*]\s*\[(BLOCKER|SHOULD|IDEA)\]", ln, re.I)]
                print(f"[ok] Gemini {m}: {len(items)} items -> {out / (a.role + '.md')}")
                for ln in items:
                    print("   ", ln.strip()[:220])
                print("   ", next((ln for ln in text.splitlines() if "VERDICT" in ln), "VERDICT: ?"))
                return
        err = data.get("error", {})
        if code in (400, 401, 403) and "key" in str(err.get("message", "")).lower():
            sys.exit(f"[x] Gemini rejected the key: {err.get('message', '')[:200]}")
        tried.append(f"{m}: {code} {str(err.get('message', ''))[:100]}")
    sys.exit("[x] no Gemini model answered (nothing retried):\n    " + "\n    ".join(tried))


if __name__ == "__main__":
    main()
