"""storyboard.json + build/alignment.json -> remotion/public/episodes/<slug>/episode.json (vox-map).

Usage: python3 scripts/build_timeline.py <slug>

The video is ONE continuous map: every frame written to episode.json is absolute. Each storyboard scene owns
a slice of the narration (`say`) and adds camera keys, map layers, screen overlays and sounds on its words.

Time values (when, until, landAt, markAt; camera "when", sfx "when"; `at` is always a PLACE):
  "@phrase"        frame where the phrase starts (searched from the scene's narration, then from the start)
  "@phrase|end"    frame where it ends;  "|+N" / "|-N" / "|end+N": shifted by N frames
  "@phrase#2"      2nd occurrence in the whole narration
  12               frames after the scene start
  "b4"             start of scene b4;  "scene": end of this scene;  "end": end of the video
Lifetimes: `when` (default scene start) -> `until` (or `hold` frames). Defaults: the geography stays
(region, route, pin, label, zone, line: until the end), the annotations leave with their scene
(icon, arrow, circle, every overlay). Each item gets its default sound (see SOUND) unless "sfx": false.

Shots: a scene's "shot" ({"type": "desk" | "diorama" | "wall" | "scene" | "map"}) says which family of shot it is. A period
shot becomes a full-frame overlay covering the scene (the map is not drawn under it); its own times (doc.markAt,
items[].at, figures[].at, cues) are words of the voice like everything else. "map" (or no shot) = the map scene.
"scene" is a drawn, animated scene of remotion/src/tableaux (characters and events, its own camera, acting on twos):
{"type": "scene", "art": "street", "v": "news", "cues": {"paper": "@newspaper", ...}, "sfx": [{"name", "when", "vol"}]}.
World: the storyboard's "world" (alias "era") is a preset of remotion/src/worlds.json, or an object composed on one
({"base": "ops-room", "year": 2019, "grade": {...}, "sound": {"room": "rain"}}): resolved here (deep merge) and written
whole into episode.json. It gives the look, and the default ambient bed, room tone, stutter and foley.
"""
from __future__ import annotations

import difflib
import math
import re
import shutil
import subprocess
import sys

from common import FPS, ROOT, SFX_DIR, frame_size, ep_dir, master_text, narration, narration_lines, is_punct, norm_text, pub_dir, read_json, split_words, write_json

TAIL_S = 0.6  # silence kept after the last word (loop-friendly)
PERSIST = {"region", "route", "pin", "label", "zone", "line"}
LAYER_KINDS = PERSIST | {"icon", "arrow", "circle"}
OVERLAY_KINDS = {"fig", "note", "ransom", "stamp", "paper", "figure", "tableau", "document", "portrait", "macro", "coins", "calendar", "wipe", "set", "shot"}
SHOT_TYPES = {"desk", "diorama", "wall", "map", "scene"}
WORLDS = {k: v for k, v in read_json(ROOT / "remotion" / "src" / "worlds.json").items() if not k.startswith("_")}
WORLD_KEYS = {"label", "year", "palette", "grade", "light", "wall", "wallColor", "desk", "deskTexture", "sky", "ground",
              "props", "fonts", "sound", "stutter"}


def deep_merge(a: dict, b: dict) -> dict:
    out = dict(a)
    for k, v in b.items():
        out[k] = deep_merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def resolve_world(spec) -> dict | None:
    """storyboard "world" -> the full world: a preset id, or {"base": <preset>, ...overrides} (any key of a preset)."""
    if not spec:
        return None
    if isinstance(spec, str):
        spec = {"base": spec}
    base = spec.get("base", "modern-dossier")
    if base not in WORLDS:
        sys.exit(f"[x] world {base!r} unknown ({', '.join(WORLDS)})")
    unknown = set(spec) - WORLD_KEYS - {"base", "id"}
    if unknown:
        sys.exit(f"[x] world: unknown keys {sorted(unknown)} (allowed: base, {', '.join(sorted(WORLD_KEYS))})")
    w = deep_merge(WORLDS[base], {k: v for k, v in spec.items() if k not in ("base", "id")})
    w["id"] = spec.get("id", base if len(spec) == 1 else f"{base}+custom")
    w["base"] = base
    return w
# default sound of each item (name, volume); "splash" icons use the splash sound
SOUND = {
    "region": ("marker", 0.35), "route": ("pencil", 0.4), "pin": ("pop", 0.35), "label": None, "zone": ("brush", 0.35),
    "line": ("pencil", 0.4), "icon": ("pop", 0.4), "arrow": ("marker", 0.35), "circle": ("marker", 0.35),
    "fig": ("paper", 0.45), "note": ("marker", 0.3), "ransom": ("snip", 0.45), "stamp": ("stamp", 0.6),
    "paper": ("paper", 0.5), "figure": ("pop", 0.4), "tableau": ("paper", 0.5),
    "document": ("paper", 0.5), "portrait": ("paper", 0.45), "macro": ("thud", 0.4), "coins": ("tick", 0.35), "set": ("whoosh", 0.3),
    "calendar": ("page", 0.45), "wipe": ("page", 0.5), "shot": None,
}
# default sound of a period shot as it cuts in, and of what happens in it
SHOT_SOUND = {"desk": ("paper", 0.45), "wall": None, "diorama": None}


def tableau_arts() -> set[str]:
    """Names of the drawn scenes registered in remotion/src/tableaux/registry.ts (SCENES)."""
    src = (ROOT / "remotion" / "src" / "tableaux" / "registry.ts").read_text(encoding="utf-8")
    body = src.split("export const SCENES", 1)[1].split("};", 1)[0]
    return set(re.findall(r"^\s*(\w+)\s*[,:]", body.split("{", 1)[1], re.M))


def shot_bed(shot: dict) -> str | None:
    """Looped ambience under a period shot: rain on the street, the press in the print shop, waves at the harbour."""
    if shot.get("type") != "diorama":
        return None
    w, place = shot.get("weather", "clear"), shot.get("place", "street")
    if w == "rain":
        return "rain"
    if w == "snow":
        return "wind"
    return {"printshop": "press", "harbor": "waves"}.get(place)
TIME_KEYS = ("when", "until", "hold", "sfx", "vol", "landAt", "markAt", "stampAt", "signAt", "heroAt")


def map_offsets(text: str, chars: list[str]) -> list[int]:
    """index in `text` -> index in alignment chars (robust if the TTS altered whitespace)."""
    al = "".join(chars)
    if al == text:
        return list(range(len(text)))
    m = [-1] * len(text)
    for a, b, size in difflib.SequenceMatcher(None, text, al, autojunk=False).get_matching_blocks():
        for k in range(size):
            m[a + k] = b + k
    last = 0
    for i in range(len(m)):
        if m[i] == -1:
            m[i] = last
        else:
            last = m[i]
    return m


def words_from(chars, starts, ends):
    words, cur, s0, prev_e = [], "", None, 0.0
    for c, s, e in zip(chars, starts, ends):
        if c.isspace():
            if cur:
                words.append({"w": cur, "s": round(s0, 3), "e": round(prev_e, 3)})
            cur, s0 = "", None
            continue
        if not cur:
            s0 = s
        cur += c
        prev_e = e
    if cur:
        words.append({"w": cur, "s": round(s0, 3), "e": round(prev_e, 3)})
    merged: list[dict] = []  # French " :" / " ?" tokens are not words: they stick to the previous one
    for w in words:
        if merged and is_punct(w["w"]):
            merged[-1]["w"] += ("\u202f" + w["w"]) if w["w"][0] in ":;!?»" else w["w"]
        elif not is_punct(w["w"]):
            merged.append(w)
    return merged


def ambient_curve(total: int, words: list[dict], drops: list[tuple], ducking: bool = True):
    """Gain keyframes of the ambient bed: dips in silences >= 0.4 s, swell into a drop then a cut to zero."""
    g = [1.0] * (total + 1)

    def region(f0: int, f1: int, depth: float, fade_in: int, fade_out: int) -> None:
        for f in range(max(0, f0 - fade_in), min(total, f1 + fade_out) + 1):
            if f < f0:
                v = 1 - (1 - depth) * (f - (f0 - fade_in)) / max(1, fade_in)
            elif f <= f1:
                v = depth
            else:
                v = depth + (1 - depth) * (f - f1) / max(1, fade_out)
            g[f] = min(g[f], v)

    for d_f, _sil, swell_s, swell_gain in drops:
        f0 = max(0, d_f - int(round(swell_s * FPS)))
        for f in range(f0, min(total, d_f) + 1):
            g[f] = max(g[f], 1 + (swell_gain - 1) * ((f - f0) / max(1, d_f - f0)) ** 1.5)
    if ducking:
        for a, b in zip(words, words[1:]):
            gap = b["s"] - a["e"]
            if gap >= 0.4:
                region(int(round((a["e"] + 0.05) * FPS)), int(round((b["s"] - 0.06) * FPS)), 0.35 if gap < 0.6 else 0.12, 4, 10)
    for d_f, sil, _sw, _sg in drops:
        region(d_f + 1, d_f + int(round(sil * FPS)), 0.0, 1, 26)
    if all(abs(v - 1.0) < 1e-6 for v in g):
        return None
    keep = [f for f in range(total + 1) if f in (0, total) or abs(g[f] - g[f - 1]) > 1e-3 or abs(g[min(f + 1, total)] - g[f]) > 1e-3]
    return [[f, round(g[f], 3)] for f in keep]


def sfx_path(name: str) -> str:
    for ext in (".mp3", ".wav"):
        if (SFX_DIR / f"{name}{ext}").exists():
            return f"sfx/{name}{ext}"
    sys.exit(f"[x] sound '{name}' missing. Run: python3 scripts/sfx_library.py")


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: build_timeline.py <slug>")
    slug = sys.argv[1]
    ed, pd = ep_dir(slug), pub_dir(slug)
    sb = read_json(ed / "storyboard.json")
    world = resolve_world(sb.get("world", sb.get("era")))
    era = world or {}
    esound = era.get("sound", {})
    for kind, name in esound.get("foley", {}).items():  # the world's own foley (typewriter for a 1940s FIG card...)
        if SOUND.get(kind):
            SOUND[kind] = (name, SOUND[kind][1])
    al = read_json(ed / "build" / "alignment.json")
    text = norm_text(narration(sb))
    if (ed / "narration.txt").exists():
        master = master_text(ed)
        if text != master:
            i = next((k for k, (a, b) in enumerate(zip(text, master)) if a != b), min(len(text), len(master)))
            sys.exit("[x] audio-first: the scenes' `say` must join to narration.txt word for word.\n"
                     f"    storyboard: ...{text[max(0, i - 40):i + 40]}...\n    narration : ...{master[max(0, i - 40):i + 40]}...")
    if text != al["text"]:
        sys.exit("[x] the narration changed since the voice was made. Run the voice again (tts.py / tts_local.py).")

    chars, starts, ends = al["chars"], al["starts"], al["ends"]
    idx = map_offsets(text, chars)
    t_start = lambda i: starts[idx[min(i, len(idx) - 1)]]
    t_end = lambda i: ends[idx[min(i, len(idx) - 1)]]
    total = math.ceil((ends[-1] + TAIL_S) * FPS)
    low = text.lower()
    scenes = sb["scenes"]
    ids = [s["id"] for s in scenes]
    if len(set(ids)) != len(ids):
        sys.exit("[x] scene ids must be unique")

    offsets, pos = [], 0
    for s in scenes:
        say = norm_text(s.get("say", ""))
        if not say:
            offsets.append(None)
            continue
        j = text.find(say, pos)
        if j < 0:
            sys.exit(f"[x] scene {s['id']}: 'say' not found in the narration")
        offsets.append(j)
        pos = j + len(say)
    froms = []
    for i, s in enumerate(scenes):
        if i == 0:
            froms.append(0)
        elif offsets[i] is None:
            froms.append(int(s.get("start_frame", froms[-1] + 30)))
        else:
            froms.append(int(round(t_start(offsets[i]) * FPS)))
    tos = froms[1:] + [total]

    def cue(v, si: int, what: str) -> int:
        """Any time value -> absolute frame."""
        if isinstance(v, bool) or v is None:
            sys.exit(f"[x] scene {ids[si]}: bad time {v!r} ({what})")
        if isinstance(v, (int, float)):
            return froms[si] + int(v)
        if v == "end":
            return total
        if v == "scene":
            return tos[si]
        if v in ids:
            return froms[ids.index(v)]
        if not v.startswith("@"):
            sys.exit(f"[x] scene {ids[si]}: time {v!r} ({what}) must be '@phrase', a number of frames, a scene id, 'scene' or 'end'")
        body, _, mod = v[1:].partition("|")
        m = re.fullmatch(r"\s*(end)?\s*([+-]\d+)?\s*", mod)
        if not m:
            sys.exit(f"[x] cue {v!r}: the modifier must be |end, |+N, |-N or |end+N (scene {ids[si]})")
        nth = 0
        mm = re.match(r"^(.*)#(\d+)$", body)
        if mm:
            body, nth = mm.group(1), int(mm.group(2))
        phrase = norm_text(body).lower()
        if nth:
            j = -1
            for _ in range(nth):
                j = low.find(phrase, j + 1)
                if j < 0:
                    break
        else:
            j = low.find(phrase, offsets[si] or 0)
            if j < 0:
                j = low.find(phrase)
                if j >= 0:
                    print(f"[!] cue {v!r} (scene {ids[si]}) found only before the scene's own words")
        if j < 0:
            sys.exit(f"[x] cue {v!r} not found in the narration (scene {ids[si]}, {what})")
        tsec = t_end(j + len(phrase) - 1) if m.group(1) else t_start(j)
        return max(0, int(round(tsec * FPS)) + (int(m.group(2)) if m.group(2) else 0))

    def copy_asset(v: str) -> str:
        local = ed / v
        if not local.exists():
            sys.exit(f"[x] asset not found: {local}")
        target = pd / v
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(local, target)
        return f"episodes/{slug}/{v}"

    sfx: list[dict] = []

    def add_sound(spec, default, at: int, si: int) -> None:
        if spec is False or (spec is None and not default):
            return
        name, vol, when = (default[0], default[1], at) if spec is None else (spec, default[1] if default else 0.4, at)
        if isinstance(spec, dict):
            name, vol = spec["name"], spec.get("vol", vol)
            when = cue(spec["when"], si, "sfx when") if "when" in spec else at
        sfx.append({"src": sfx_path(name), "at": max(0, when), "vol": vol})

    def lifetime(item: dict, si: int, persist: bool) -> tuple[int, int]:
        t0 = cue(item.get("when", 0), si, "when")
        if "until" in item:
            t1 = cue(item["until"], si, "until")
        elif "hold" in item:
            t1 = t0 + int(item["hold"])
        else:
            t1 = total if persist else tos[si]
        if t0 == 0:  # the hook: what is there at frame 0 is already in place, not still sliding in
            t0 = -15
        return t0, min(total, max(t1, t0 + 6))

    camera, layers, overlays, out_scenes, beds, grades = [], [], [], [], [], []
    map_scenes: list[int] = []
    fig_n, place_ids, region_ids = 0, set(sb.get("places", {})), set(sb.get("regions", {}))
    for si, s in enumerate(scenes):
        shot = s.get("shot") or {"type": "map"}
        if shot.get("type") not in SHOT_TYPES:
            sys.exit(f"[x] scene {s['id']}: shot type {shot.get('type')!r} unknown ({', '.join(sorted(SHOT_TYPES))})")
        out_scenes.append({"id": s["id"], "from": froms[si], "dur": max(1, tos[si] - froms[si]), "say": s.get("say", ""), "shot": shot["type"]})
        if shot["type"] == "map":
            map_scenes.append(si)
        else:
            # a period shot: one full-frame overlay over the scene (by default), its inner beats on words
            t0, t1 = lifetime({**shot, "until": shot.get("until", "scene")}, si, False)
            if shot["type"] == "scene":
                # a drawn, animated scene (remotion/src/tableaux): characters and events, full frame, cut in and out;
                # its cues (words of the narration) drive the acting and the camera
                out = {kk: vv for kk, vv in shot.items() if kk not in TIME_KEYS + ("ambience", "type", "cues")}
                if out.get("art") not in tableau_arts():
                    sys.exit(f"[x] scene {s['id']}: drawn scene {out.get('art')!r} unknown ({', '.join(sorted(tableau_arts()))})")
                out.update({"kind": "tableau", "enter": shot.get("enter", "cut"), "exit": shot.get("exit", "cut"),
                            "id": shot.get("id", f"{s['id']}.scene"), "t0": t0, "t1": t1, "scene": s["id"]})
                out["cues"] = {k: cue(v, si, f"shot.cues.{k}") for k, v in shot.get("cues", {}).items()}
                overlays.append(out)
                amb = shot.get("ambience")
                if amb:
                    name, vol = (amb["name"], amb.get("vol", 0.08)) if isinstance(amb, dict) else (amb, 0.08)
                    beds.append({"src": sfx_path(name), "from": max(0, t0), "to": t1, "vol": vol})
                for fx in shot.get("sfx", []) if isinstance(shot.get("sfx"), list) else []:
                    add_sound({"name": fx["name"], "vol": fx.get("vol", 0.4), "when": fx.get("when", 0)}, None, 0, si)
            else:
                out = {kk: vv for kk, vv in shot.items() if kk not in TIME_KEYS + ("ambience",)}
                out.update({"kind": "shot", "id": shot.get("id", f"{s['id']}.shot"), "t0": t0, "t1": t1, "scene": s["id"]})
                out["cues"] = {k: cue(v, si, f"shot.cues.{k}") for k, v in shot.get("cues", {}).items()}
                add_sound(shot.get("sfx"), SHOT_SOUND.get(shot["type"]), max(0, t0), si)
                if "heroAt" in shot:  # the hero object of a desk lands on a word
                    out["heroAt"] = cue(shot["heroAt"], si, "shot.heroAt")
                    add_sound(None, ("thud", 0.45), out["heroAt"], si)
                if "doc" in shot:
                    doc = dict(shot["doc"])
                    if doc.get("src"):  # a scan of the real document: copied with the episode
                        doc["src"] = copy_asset(doc["src"])
                    for k, snd in (("markAt", ("marker", 0.35)), ("strikeAt", ("marker", 0.4)), ("signAt", ("pencil", 0.35)), ("stampAt", ("stamp", 0.6))):
                        if k in doc:
                            doc[k] = cue(doc[k], si, f"shot.doc.{k}")
                            add_sound(None, snd, doc[k], si)
                    out["doc"] = doc
                if "items" in shot:
                    items = []
                    for n, it in enumerate(shot["items"]):
                        it = dict(it)
                        it["at"] = cue(it["at"], si, f"shot.items[{n}].at") if "at" in it else max(0, t0) + 6 + n * 20
                        if it.get("src"):
                            it["src"] = copy_asset(it["src"])
                        add_sound(it.pop("sfx", None), ("pin", 0.45) if shot.get("surface", "cork") in ("cork", "wood") else ("paper", 0.4), it["at"], si)
                        if "stampAt" in it:  # the stamp falls on its own word (default: 10 frames after the piece)
                            it["stampAt"] = cue(it["stampAt"], si, f"shot.items[{n}].stampAt")
                        if it.get("stamp"):
                            add_sound(None, ("stamp", 0.55), it.get("stampAt", it["at"] + 10), si)
                        items.append(it)
                    out["items"] = items
                if "figures" in shot:
                    out["figures"] = [{**p, **({"at": cue(p["at"], si, f"shot.figures[{n}].at")} if "at" in p else {})} for n, p in enumerate(shot["figures"])]
                overlays.append(out)
                amb = shot.get("ambience", shot_bed(shot))
                if amb:
                    name, vol = (amb["name"], amb.get("vol", 0.08)) if isinstance(amb, dict) else (amb, 0.08)
                    beds.append({"src": sfx_path(name), "from": max(0, t0), "to": t1, "vol": vol})
        if "grade" in s:  # the look changes from this scene: {"when", "dur", "reset": back to the world's, else grade keys}
            if not world:
                sys.exit(f"[x] scene {s['id']}: a grade change needs a world")
            g = dict(s["grade"])
            when, dur, reset = g.pop("when", 0), int(g.pop("dur", 18)), g.pop("reset", False)
            unknown = set(g) - set(world["grade"])
            if unknown:
                sys.exit(f"[x] scene {s['id']}: grade keys {sorted(unknown)} unknown ({', '.join(world['grade'])})")
            grades.append({"at": max(0, cue(when, si, "grade when")), "dur": max(0, dur), "grade": dict(world["grade"]) if reset else {**world["grade"], **g}})
        cams = s.get("camera") or []
        for k in cams if isinstance(cams, list) else [cams]:
            key = {kk: vv for kk, vv in k.items() if kk not in ("when", "dur", "sfx")}
            key["at"] = cue(k.get("when", 0), si, "camera when")
            key["move"] = k.get("move", "fly")
            d = k.get("dur", "auto")
            key["dur"] = 0 if key["move"] == "cut" else (-1 if d == "auto" else int(d))
            camera.append(key)
            if key["move"] == "fly":
                add_sound(k.get("sfx"), ("whoosh", 0.22), key["at"], si)
        n_item = 0
        for item in s.get("map", []):
            kind = item.get("kind")
            if kind not in LAYER_KINDS:
                sys.exit(f"[x] scene {s['id']}: map kind {kind!r} unknown ({', '.join(sorted(LAYER_KINDS))})")
            n_item += 1
            t0, t1 = lifetime(item, si, kind in PERSIST)
            out = {kk: vv for kk, vv in item.items() if kk not in TIME_KEYS}
            out.update({"id": item.get("id", f"{s['id']}.m{n_item}"), "t0": t0, "t1": t1, "scene": s["id"]})
            layers.append(out)
            default = SOUND.get(kind)
            if kind == "icon" and item.get("anim") == "splash":
                default = ("splash", 0.45)
            add_sound(item.get("sfx"), default, t0, si)
        fig = s.get("fig")
        items = ([{**fig, "kind": "fig"}] if fig else []) + list(s.get("overlays", []))
        for item in items:
            kind = item.get("kind")
            if kind not in OVERLAY_KINDS:
                sys.exit(f"[x] scene {s['id']}: overlay kind {kind!r} unknown ({', '.join(sorted(OVERLAY_KINDS))})")
            n_item += 1
            t0, t1 = lifetime(item, si, False)
            out = {kk: vv for kk, vv in item.items() if kk not in TIME_KEYS}
            out.update({"id": item.get("id", f"{s['id']}.o{n_item}"), "t0": t0, "t1": t1, "scene": s["id"]})
            if kind == "fig":
                fig_n += 1
                out["n"] = item.get("n", fig_n)
            for k in ("landAt", "markAt", "stampAt", "signAt"):
                if k in item:
                    out[k] = cue(item[k], si, k)
            if kind == "coins":  # each step changes the piles on a word; coins land by its landAt
                out["steps"] = [
                    {**st, "at": cue(st["at"], si, f"steps[{n}].at"), **({"landAt": cue(st["landAt"], si, f"steps[{n}].landAt")} if "landAt" in st else {})}
                    for n, st in enumerate(item.get("steps", []))
                ]
            if kind == "portrait" and item.get("stamp") and "stampAt" in item:
                add_sound(None, ("stamp", 0.6), out["stampAt"], si)
            if kind == "set":  # full-frame drawn set: beats, pile moves and ledger lines on words
                out["cues"] = {k: cue(v, si, f"cues.{k}") for k, v in item.get("cues", {}).items()}
                if "steps" in item:
                    out["steps"] = [
                        {**st, "at": cue(st["at"], si, f"steps[{n}].at"), **({"landAt": cue(st["landAt"], si, f"steps[{n}].landAt")} if "landAt" in st else {})}
                        for n, st in enumerate(item["steps"])
                    ]
                if "lines" in item:
                    out["lines"] = [
                        {**ln, **({"at": cue(ln["at"], si, f"lines[{n}].at")} if "at" in ln else {}), **({"strikeAt": cue(ln["strikeAt"], si, f"lines[{n}].strikeAt")} if "strikeAt" in ln else {})}
                        for n, ln in enumerate(item["lines"])
                    ]
            if kind == "tableau":  # drawn scene: its animation cues are words of the narration
                out["cues"] = {k: cue(v, si, f"cues.{k}") for k, v in item.get("cues", {}).items()}
            overlays.append(out)
            add_sound(item.get("sfx"), SOUND.get(kind), t0 - 6 if kind == "wipe" else t0, si)
            if kind == "coins" and item.get("sfx") is not False:
                for st in out["steps"][1:]:
                    add_sound(None, ("tick", 0.35), st["at"], si)
        for fx in s.get("sfx", []):
            add_sound({"name": fx["name"], "vol": fx.get("vol", 0.4), "when": fx.get("when", 0)}, None, 0, si)

    # references to places / regions must exist (typos fail here, not as a blank frame in the render)
    def check_ref(v, where: str) -> None:
        if isinstance(v, str) and v not in place_ids and v not in region_ids:
            sys.exit(f"[x] {where}: unknown place or region {v!r} (define it in storyboard places / regions)")

    for k in camera:
        for v in k.get("fit", []) + ([k["center"]] if "center" in k else []):
            check_ref(v, f"camera at frame {k['at']}")
    for l in layers + overlays:
        for f in ("at", "from", "to", "near"):
            if f in l and l["kind"] not in ("fig",):
                check_ref(l[f], f"{l['id']}.{f}")
        for v in l.get("via", []) + l.get("points", []):
            check_ref(v, f"{l['id']}")
        if l["kind"] == "region" and l["region"] not in region_ids:
            sys.exit(f"[x] {l['id']}: unknown region {l['region']!r}")
    # the map is a family of shots, not a permanent background: an episode may have no map at all
    if map_scenes:
        first = froms[map_scenes[0]]
        if not camera or min(k["at"] for k in camera) > first:
            sys.exit(f"[x] scene {ids[map_scenes[0]]} is a map shot: it needs a camera key at its start (no camera, no map)")
        if froms[0] == 0 and map_scenes[0] == 0 and camera[0]["at"] > 0:
            sys.exit("[x] the first scene needs a camera key at its start (the opening shot)")
        if camera and not any(k["at"] <= 0 for k in camera):  # the track starts where the map is first seen
            camera.sort(key=lambda k: k["at"])
            camera.insert(0, {**camera[0], "at": 0, "move": "cut", "dur": 0})
    elif camera:
        print("[!] camera keys but no map scene: they are ignored")
        camera = []

    regions = {}
    for rid, r in sb.get("regions", {}).items():
        r = dict(r)
        if r.get("geojson"):
            r["geojson"] = copy_asset(r["geojson"])
        regions[rid] = r
    mp = dict(sb.get("map", {}))
    if mp.get("relief"):  # engraved relief layers (scripts/make_relief.py), built on first use
        metas = []
        for name in mp["relief"]:
            meta = ROOT / "remotion" / "public" / "relief" / f"{name}.json"
            if not meta.exists():
                print(f"[..] relief {name}: building it (scripts/make_relief.py)")
                subprocess.run([sys.executable, str(ROOT / "scripts" / "make_relief.py"), "--layer", name], check=True)
            metas.append(read_json(meta))
        mp["reliefLayers"] = [{k: m[k] for k in ("name", "src", "size", "plate")} for m in metas]
    if mp.get("cartouche"):
        ct = dict(mp["cartouche"])
        ct["t0"] = cue(ct.pop("when", 0), 0, "cartouche when")
        ct["t1"] = cue(ct.pop("until", "scene"), 0, "cartouche until")
        add_sound(ct.pop("sfx", None), ("page", 0.35), ct["t0"], 0)
        mp["cartouche"] = ct

    # the drop(s): delivery.json lines with a "drop" (inhale -> impact at the end of that line -> void)
    drops, dj, wlist = [], ed / "delivery.json", words_from(chars, starts, ends)
    if dj.exists():
        spec, wi = read_json(dj).get("lines", {}), 0
        for n, ln in enumerate(narration_lines(ed), 1):
            wi += len(split_words(ln))
            d = spec.get(str(n), {}).get("drop") if isinstance(spec.get(str(n)), dict) else None
            if d and wi <= len(wlist):
                d_f = int(round(wlist[wi - 1]["e"] * FPS))
                inh = float(d.get("inhale", 0.55))
                for name, at, vol in (("inhale", d_f - int(round(inh * FPS)), d.get("inhale_vol", 0.6)), ("boom", d_f, d.get("boom", 0.6)), ("hit", d_f, d.get("hit", 0.5))):
                    if vol:
                        sfx.append({"src": sfx_path(name), "at": max(0, at), "vol": vol})
                drops.append((d_f, float(d.get("silence", 0.6)), float(d.get("swell", 1.4)), float(d.get("swell_gain", 2.2))))

    amb = sb.get("ambient", esound.get("ambient", "pizz"))
    room = sb.get("room", esound.get("room"))
    cap = sb.get("captions", {"style": "paper"})
    data = {
        "slug": slug, "fps": FPS, "width": frame_size(sb)[0], "height": frame_size(sb)[1], "durationInFrames": total,
        "voice": f"episodes/{slug}/" + ("voice.mp3" if (pd / "voice.mp3").exists() else "voice.wav"),
        "ambient": sfx_path(amb) if amb else None,
        "ambientVolume": sb.get("ambient_volume", 0.09),
        "ambientGain": ambient_curve(total, wlist, drops, sb.get("ambient_ducking", True)),
        "words": wlist,
        "emphasis": sb.get("emphasis", []),
        "captions": ({"style": "paper"} if cap is True else cap) or None,
        "stutter": sb.get("stutter", era.get("stutter", 2)),
        "world": world,
        "room": sfx_path(room) if room else None,
        "roomVolume": sb.get("room_volume", esound.get("roomVolume", 0.04)),
        "beds": beds,
        "grades": sorted(grades, key=lambda k: k["at"]),
        "palette": sb.get("palette"),
        "map": mp,
        "places": sb.get("places", {}),
        "regions": regions,
        "camera": sorted(camera, key=lambda k: k["at"]),
        "layers": layers,
        "overlays": overlays,
        "scenes": out_scenes,
        "sfx": sorted(sfx, key=lambda x: x["at"]),
    }
    write_json(pd / "episode.json", data)
    write_json(ed / "build" / "props.json", {"slug": slug})
    print(f"[ok] episode.json: {len(out_scenes)} scenes ({len(map_scenes)} on the map), world {world['id'] if world else '-'}, {len(camera)} camera keys, {len(layers)} map layers, "
          f"{len(overlays)} overlays, {len(sfx)} sounds, {total / FPS:.1f}s")


if __name__ == "__main__":
    main()
