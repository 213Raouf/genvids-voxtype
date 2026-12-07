"""Quality gate of a vox-map episode, before any render. Exit code 1 on any ERROR.

Usage: python3 scripts/check_episode.py <slug>      (after build_timeline.py)
Rules: .claude/skills/vox-map-shorts/references/qa-checklist.md
"""
from __future__ import annotations

import math
import re
import sys
from pathlib import Path

from common import FPS, HEIGHT, WIDTH, ep_dir, narration, norm_text, pub_dir, read_json

TARGETS = {  # seconds (hard bounds / ideal) and words
    "short": {"sec": (25, 50), "ideal": (30, 45), "words": (65, 115)},
    "long": {"sec": (61, 92), "ideal": (61, 85), "words": (155, 215)},
}
BANNED = ["in this video", "link in", "subscribe", "part 2", "part two", "comment below", "have you ever wondered",
          "let's dive", "you won't believe", "crazy", "insane", "smash that", "stay tuned", "full video"]
LEGAL_WORDS = ["scammer", "thief", "fraudster", "criminal", "con man", "conman", "stole", "crook"]
STATIC_ERR, STATIC_WARN = 4.0, 3.2  # seconds without any camera move or new element
SAFE = {"left": 60, "right": WIDTH - 140, "top": 190, "bottom": 1190}  # visuals; captions sit at 1250
UNITS = r"(?:pence|penny|pennies|pounds?|dollars?|shillings?|cents?|euros?|percent|%|thousand|million|billion|trillion)[.,!?]?"
NUM_WORDS = r"(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|and|a|half|point|-)"

errors: list[str] = []
warns: list[str] = []
E, W = errors.append, warns.append


def digits(s: str) -> list[str]:
    return [n.replace(",", "").rstrip(".") for n in re.findall(r"\d[\d,.]*", s)]


def spoken_number_end(words: list[dict], value: str, t_from: float) -> float | None:
    """End time of the spoken number matching `value`, written with digits ("342", "$1.2") or in words
    ("three hundred forty-two"), searched from t_from. Spelled numbers: end of the run of number words."""
    for i, w in enumerate(words):
        if w["e"] < t_from - 0.05:
            continue
        tok = re.sub(r"[^\d.]", "", w["w"].replace(",", ""))
        if tok and tok.rstrip(".") == value:
            j = i
            while j + 1 < len(words) and re.fullmatch(UNITS, words[j + 1]["w"].lower()):
                j += 1
            return words[j]["e"]
    # spelled out: first run of number words after t_from
    for i, w in enumerate(words):
        if w["s"] < t_from - 0.05:
            continue
        if re.fullmatch(rf"{NUM_WORDS}+[.,!?]?", w["w"].lower().replace("-", "")) and w["w"].lower().strip(".,!?") not in ("a", "and", "-"):
            j = i
            while j + 1 < len(words) and re.fullmatch(rf"{NUM_WORDS}+[.,!?]?", words[j + 1]["w"].lower().replace("-", "")):
                j += 1
            while j + 1 < len(words) and re.fullmatch(UNITS, words[j + 1]["w"].lower()):  # "three pence": the unit is part of the figure
                j += 1
            return words[j]["e"]
    return None


def check_script(sb: dict, ed: Path, text: str) -> None:
    low = text.lower()
    for b in BANNED:
        if b in low:
            E(f"[script] formule interdite : '{b}'")
    facts_p = ed / "facts.json"
    facts = read_json(facts_p) if facts_p.exists() else None
    if not facts:
        E("[faits] facts.json manquant : aucun chiffre ni fait sans source (references/research-protocol.md)")
        return
    for f in facts.get("facts", []):
        if not f.get("sources"):
            E(f"[faits] fait sans source : {f.get('claim', '?')[:70]}")
    blob = " ".join(str(f.get("value", "")) + " " + f.get("claim", "") for f in facts.get("facts", [])).lower().replace(",", "")
    on_screen = []
    for s in sb["scenes"]:
        items = ([s["fig"]] if s.get("fig") else []) + s.get("overlays", []) + s.get("map", [])
        for o in items:
            on_screen += [o.get(k, "") for k in ("text", "sub", "label", "title") if isinstance(o.get(k), str)] + list(o.get("lines", []))
    for n in set(digits(text) + digits(" ".join(on_screen))):
        if n and n not in blob:
            W(f"[faits] chiffre '{n}' (voix ou écran) absent de facts.json")
    for w in LEGAL_WORDS:
        if re.search(rf"\b{w}\b", low) and not facts.get("convicted", False):
            E(f"[faits] '{w}' alors que facts.json ne dit pas « condamné » : écrire 'prosecutors alleged' / 'according to court filings'")
    rv = ed / "review.md"
    if rv.exists() and "go/no-go" not in rv.read_text(encoding="utf-8").lower():
        W("[angle] review.md sans section Go/No-Go : le test du mouvement géographique n'est pas écrit (references/format-and-angle.md)")


def check_timing(sb: dict, ep: dict) -> None:
    total = ep["durationInFrames"]
    dur = total / FPS
    words = ep["words"]
    target = sb.get("target", "short")
    if target not in TARGETS:
        E(f"[durée] target '{target}' inconnu (short | long)")
        return
    tg = TARGETS[target]
    if not tg["sec"][0] <= dur <= tg["sec"][1]:
        E(f"[durée] {dur:.1f} s hors de la cible {target} ({tg['sec'][0]}-{tg['sec'][1]} s)")
    elif not tg["ideal"][0] <= dur <= tg["ideal"][1]:
        W(f"[durée] {dur:.1f} s : cible idéale {target} {tg['ideal'][0]}-{tg['ideal'][1]} s")
    if not tg["words"][0] <= len(words) <= tg["words"][1]:
        W(f"[durée] {len(words)} mots (cible {target} : {tg['words'][0]}-{tg['words'][1]})")
    if words and words[0]["s"] > 0.15:
        W(f"[accroche] la voix commence à {words[0]['s']:.2f} s (viser 0,0 s)")

    # motion: a beat = one camera move or one new element; never a still frame longer than ~4 s
    moving = [(k["at"], k["at"] + (k["dur"] if k["dur"] >= 0 else 40)) for k in ep["camera"] if k["move"] != "cut"]
    events = sorted({k["at"] for k in ep["camera"]} | {l["t0"] for l in ep["layers"]} | {o["t0"] for o in ep["overlays"]}
                    | {o["landAt"] for o in ep["overlays"] if "landAt" in o})
    still_from, worst = 0, (0.0, 0)
    for f in range(total):
        busy = any(a <= f <= b for a, b in moving) or f in events
        if busy:
            still_from = f + 1
        elif (f - still_from) / FPS > worst[0]:
            worst = ((f - still_from) / FPS, still_from)
    if worst[0] > STATIC_ERR:
        E(f"[mouvement] {worst[0]:.1f} s sans mouvement de caméra ni nouvel élément à partir de {worst[1] / FPS:.1f} s (max {STATIC_ERR:.0f} s)")
    elif worst[0] > STATIC_WARN:
        W(f"[mouvement] {worst[0]:.1f} s statiques à partir de {worst[1] / FPS:.1f} s")
    moves = sum(1 for k in ep["camera"] if k["move"] != "cut")
    if moves < dur / 9:
        W(f"[mouvement] {moves} mouvements de caméra en {dur:.0f} s : la carte doit voyager (≈ 1 tous les 5-8 s)")
    places = {v for k in ep["camera"] for v in k.get("fit", []) + ([k["center"]] if "center" in k else []) if isinstance(v, str)}
    if len(places) < 3:
        W(f"[go/no-go] la caméra ne visite que {len(places)} lieu(x) : l'histoire a-t-elle vraiment besoin d'une carte ?")
    if not any(l["kind"] in ("route", "region", "arrow", "line", "zone") for l in ep["layers"]):
        E("[go/no-go] aucune route, région, flèche, ligne ni zone : sans mouvement géographique, ce n'est pas un vox-map")
    first = min((x["t0"] for x in ep["layers"] + ep["overlays"]), default=total)
    if first > 3 and not (ep["map"].get("cartouche") or {}).get("t0", 99) <= 3:
        W(f"[accroche] rien n'apparaît sur la carte avant {first / FPS:.1f} s : la frame 0 doit déjà dire quelque chose")
    # nothing new in the last 15 s: a place counts as new only if it is far (300 km+) from every place already shown
    last15 = total - 15 * FPS
    pl = ep.get("places", {})

    def far_from(v, seen) -> bool:
        if v not in pl:
            return v not in seen
        lo, la = pl[v]["at"]
        for u in seen:
            if u in pl:
                lo2, la2 = pl[u]["at"]
                if math.hypot((lo - lo2) * math.cos(math.radians((la + la2) / 2)), la - la2) * 111 < 300:
                    return False
        return True

    seen: set = set()
    for k in sorted(ep["camera"], key=lambda k: k["at"]):
        for v in k.get("fit", []) + ([k["center"]] if "center" in k else []):
            if k["at"] >= last15 and dur > 30 and far_from(v, seen):
                W(f"[fin] nouveau lieu « {v} » à {k['at'] / FPS:.1f} s : rien de neuf dans les 15 dernières secondes")
            seen.add(v)

    # numbers on screen = numbers said: a ransom/FIG number is down by the end of the spoken number
    for o in ep["overlays"]:
        if o["kind"] == "ransom" and digits(o["text"]):
            if "landAt" not in o:
                E(f"[chiffres] {o['id']} : chiffre '{o['text']}' sans landAt (« @le nombre|end »)")
                continue
            end = spoken_number_end(words, digits(o["text"])[0], o["t0"] / FPS - 1.5)
            if end is None:
                W(f"[chiffres] {o['id']} : '{o['text']}' n'est pas retrouvé dans la voix autour de {o['t0'] / FPS:.1f} s")
            elif o["landAt"] > round(end * FPS) + 1:
                E(f"[chiffres] {o['id']} : '{o['text']}' atterrit à {o['landAt'] / FPS:.2f} s, après la fin du nombre dit ({end:.2f} s)")

    # layout: one FIG at a time, safe area, clutter
    figs = sorted((o for o in ep["overlays"] if o["kind"] == "fig"), key=lambda o: o["t0"])
    for a, b in zip(figs, figs[1:]):
        if b["t0"] < a["t1"]:
            E(f"[mise en page] FIG {a['n']} et FIG {b['n']} se chevauchent ({b['t0'] / FPS:.1f} s)")
    for o in ep["overlays"]:
        p = o.get("pos")
        if isinstance(p, list) and not (SAFE["left"] <= p[0] <= SAFE["right"] and SAFE["top"] <= p[1] <= SAFE["bottom"]):
            E(f"[zone sûre] {o['id']} en {p} hors de la zone sûre {SAFE}")
    for f in range(0, total, 15):
        scr = [o for o in ep["overlays"] if o["t0"] <= f < o["t1"] and o["kind"] != "fig"]
        ann = [l for l in ep["layers"] if l["t0"] <= f < l["t1"] and l["kind"] not in ("region", "label")]
        if len(scr) > 3:
            W(f"[lisibilité] {len(scr)} éléments collés à l'écran à {f / FPS:.1f} s (max 3 + la FIG)")
            break
        if len(ann) > 8:
            W(f"[lisibilité] {len(ann)} annotations sur la carte à {f / FPS:.1f} s : faire partir les anciennes (until)")
            break

    # sound: impacts on a word boundary, not a wall of foley
    bounds = sorted({w["s"] for w in words} | {w["e"] for w in words})
    for fx in ep["sfx"]:
        if Path(fx["src"]).stem in ("stamp", "boom", "hit", "thud"):
            t = fx["at"] / FPS
            near = min(bounds, key=lambda b: abs(b - t)) if bounds else t
            if abs(near - t) > 0.12:
                W(f"[son] {Path(fx['src']).stem} à {t:.2f} s ne tombe sur aucun début ou fin de mot")
    ats = sorted(fx["at"] for fx in ep["sfx"])
    for i in range(len(ats) - 3):
        if ats[i + 3] - ats[i] <= 6:
            W(f"[son] 4 bruitages en 0,2 s à {ats[i] / FPS:.1f} s : en enlever (\"sfx\": false)")
            break
    gaps = [b["s"] - a["e"] for a, b in zip(words, words[1:])]
    if sum(1 for g in gaps if g >= 0.4) < 2:
        W("[voix] moins de 2 silences ≥ 0,4 s : pas de respiration avant les révélations (delivery.json)")


def main() -> None:
    slug = sys.argv[1] if len(sys.argv) > 1 else sys.exit("usage: check_episode.py <slug>")
    ed = ep_dir(slug)
    sb = read_json(ed / "storyboard.json")
    text = norm_text(narration(sb))
    check_script(sb, ed, text)
    epj = pub_dir(slug) / "episode.json"
    if epj.exists():
        check_timing(sb, read_json(epj))
    else:
        W("episode.json absent : lancer build_timeline.py pour les contrôles de minutage")
    for w in warns:
        print("[!]", w)
    for e in errors:
        print("[x]", e)
    print(f"[{'x' if errors else 'ok'}] check_episode: {len(errors)} erreur(s), {len(warns)} avertissement(s)")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
