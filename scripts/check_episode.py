"""Quality gate of a vox-map episode, before any render. Exit code 1 on any ERROR.

Usage: python3 scripts/check_episode.py <slug>      (after build_timeline.py)
Rules: .claude/skills/vox-map-shorts/references/qa-checklist.md
"""
from __future__ import annotations

import math
import re
import sys
from pathlib import Path

from common import FPS, ep_dir, narration, norm_text, pub_dir, read_json

TARGETS = {  # seconds (hard bounds / ideal) and words
    "short": {"sec": (25, 50), "ideal": (30, 45), "words": (65, 115)},
    "long": {"sec": (61, 92), "ideal": (61, 85), "words": (155, 215)},
    "reel": {"sec": (75, 100), "ideal": (80, 95), "words": (195, 265)},  # ~1 min 30, episodes of a series
    "youtube": {"sec": (150, 1200), "ideal": (240, 720), "words": (380, 3000)},  # 16:9, a series combined (combine.py)
}
BANNED = ["in this video", "link in", "subscribe", "part 2", "part two", "comment below", "have you ever wondered",
          "let's dive", "you won't believe", "crazy", "insane", "smash that", "stay tuned", "full video"]
LEGAL_WORDS = ["scammer", "thief", "fraudster", "criminal", "con man", "conman", "stole", "crook"]
BANNED_FR = ["dans cette vidéo", "lien en bio", "abonne-toi", "abonnez-vous", "partie 2", "partie deux", "en commentaire",
             "vous n'allez pas croire", "tu ne vas pas croire", "incroyable", "dingue", "restez connectés", "vidéo complète"]
LEGAL_WORDS_FR = ["escroc", "voleur", "voleurs", "fraudeur", "criminel", "criminels", "malfaiteur", "a volé", "ont volé"]
STATIC_ERR, STATIC_WARN = 4.0, 3.2  # seconds without any camera move or new element
SAFE_ZONES = {  # visuals; captions sit below (vertical: 1250, 16:9: 870)
    (1080, 1920): {"left": 60, "right": 1080 - 140, "top": 190, "bottom": 1190},
    (1920, 1080): {"left": 70, "right": 1920 - 70, "top": 60, "bottom": 860},
}
UNITS = r"(?:pence|penny|pennies|pounds?|dollars?|shillings?|cents?|euros?|percent|%|thousand|million|billion|trillion)[.,!?]?"
NUM_WORDS_FR = (r"(?:zéro|zero|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|"
                r"vingts|vingt|trente|quarante|cinquante|soixante|cents|cent|mille|millions|million|milliards|milliard|et|demi|virgule|-)")
UNITS_FR = r"(?:francs?|euros?|dollars?|livres?|piastres?|pour|cent|%|mille|millions?|milliards?)[.,!?:;]?"
NUM_WORDS = r"(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|and|a|half|point|-)"

errors: list[str] = []
warns: list[str] = []
E, W = errors.append, warns.append


def digits(s: str) -> list[str]:
    return [n.replace(",", "").rstrip(".") for n in re.findall(r"\d[\d,.]*", s)]


LANG = "en"  # set by main() from storyboard "lang" (or map.lang): picks the number words, units and phrase lists


def _unit_after(words: list[dict], j: int, units: str) -> int:
    """Index of the last unit word glued to a number ending at j ("quatorze millions de francs", "three pence")."""
    while True:
        nxt = words[j + 1]["w"].lower() if j + 1 < len(words) else ""
        if re.fullmatch(units, nxt):
            j += 1
        elif LANG == "fr" and nxt in ("de", "d'") and j + 2 < len(words) and re.fullmatch(units, words[j + 2]["w"].lower()):
            j += 2
        else:
            return j


_VAL = {"zero": 0, "zéro": 0, "one": 1, "un": 1, "une": 1, "two": 2, "deux": 2, "three": 3, "trois": 3, "four": 4, "quatre": 4,
        "five": 5, "cinq": 5, "six": 6, "seven": 7, "sept": 7, "eight": 8, "huit": 8, "nine": 9, "neuf": 9, "ten": 10, "dix": 10,
        "eleven": 11, "onze": 11, "twelve": 12, "douze": 12, "thirteen": 13, "treize": 13, "fourteen": 14, "quatorze": 14,
        "fifteen": 15, "quinze": 15, "sixteen": 16, "seize": 16, "seventeen": 17, "eighteen": 18, "nineteen": 19,
        "twenty": 20, "vingt": 20, "vingts": 20, "thirty": 30, "trente": 30, "forty": 40, "quarante": 40, "fifty": 50,
        "cinquante": 50, "sixty": 60, "soixante": 60, "seventy": 70, "eighty": 80, "ninety": 90}
_MUL = {"hundred": 100, "cent": 100, "cents": 100, "thousand": 1000, "mille": 1000, "million": 10**6, "millions": 10**6,
        "billion": 10**9, "milliard": 10**9, "milliards": 10**9}


def spelled_value(toks: list[str]) -> int | None:
    """Value of a run of number words: "quatre-vingts" 80, "cent trois" 103, "quatorze millions" 14000000."""
    parts = [p for tk in toks for p in re.split(r"-", re.sub(r"[.,!?:;\s\u202f]", "", tk.lower())) if p]
    total, cur = 0, 0
    for p in parts:
        if p in ("et", "and", "a"):
            continue
        if p in _VAL:
            v = _VAL[p]
            cur = cur * v if v == 20 and cur == 4 else cur + v  # quatre-vingt(s) = 4 x 20
        elif p in _MUL:
            m = _MUL[p]
            if m == 100:
                cur = max(cur, 1) * 100
            else:
                total += max(cur, 1) * m
                cur = 0
        else:
            return None
    return total + cur


def spoken_number_end(words: list[dict], value: str, t_from: float) -> float | None:
    """End time of the spoken number matching `value`, written with digits ("342", "$1.2") or in words
    ("three hundred forty-two", "quatorze millions de francs"), searched from t_from. Spelled numbers: end of the run
    of number words."""
    num, units = (NUM_WORDS_FR, UNITS_FR) if LANG == "fr" else (NUM_WORDS, UNITS)
    starters_no = ("a", "and", "-") if LANG != "fr" else ("un", "une", "et", "-")  # articles are not figures
    for i, w in enumerate(words):
        if w["e"] < t_from - 0.05:
            continue
        tok = re.sub(r"[^\d.]", "", w["w"].replace(",", ""))
        if tok and tok.rstrip(".") == value:
            return words[_unit_after(words, i, units)]["e"]
    # spelled out: the first run of number words after t_from whose value matches (else the first run at all)
    first = None
    for i, w in enumerate(words):
        if w["s"] < t_from - 0.05:
            continue
        tok = lambda k: re.sub(r"[\s\u202f]", "", words[k]["w"].lower().replace("-", ""))
        if re.fullmatch(rf"{num}+[.,!?:;]?", tok(i)) and w["w"].lower().strip(".,!?:; \u202f") not in starters_no:
            j = i
            while j + 1 < len(words) and re.fullmatch(rf"{num}+[.,!?:;]?", tok(j + 1)):
                j += 1
            end = words[_unit_after(words, j, units)]["e"]  # "three pence": the unit is part of the figure
            v = spelled_value([words[k]["w"] for k in range(i, j + 1)])
            if v is None or str(v).startswith(value.replace(".", "")):  # "quatorze millions" matches "14"
                return end
            first = first if first is not None else end
    return first


def check_script(sb: dict, ed: Path, text: str) -> None:
    low = text.lower()
    for b in (BANNED_FR if LANG == "fr" else BANNED):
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
            on_screen += [o.get(k, "") for k in ("text", "sub", "label", "title") if isinstance(o.get(k), str)] + [ln if isinstance(ln, str) else f"{ln.get('text', '')} {ln.get('amount', '')}" for ln in o.get("lines", [])]
    for n in set(digits(text) + digits(" ".join(on_screen))):
        if n and n not in blob:
            W(f"[faits] chiffre '{n}' (voix ou écran) absent de facts.json")
    for w in (LEGAL_WORDS_FR if LANG == "fr" else LEGAL_WORDS):
        if re.search(rf"\b{w}\b", low) and not facts.get("convicted", False):
            E(f"[faits] '{w}' alors que facts.json ne dit pas « condamné » : écrire 'prosecutors alleged' / 'according to court filings'")
    rv = ed / "review.md"
    if rv.exists() and "go/no-go" not in rv.read_text(encoding="utf-8").lower():
        W("[angle] review.md sans section Go/No-Go (references/format-and-angle.md)")
    # the "I didn't know that" fact and the bridge to today: found BEFORE the script (research-protocol.md)
    has_world = bool(sb.get("world") or sb.get("era"))
    strict = has_world  # the "living archive" grammar (worlds) came with these rules; older episodes only warn
    for key, what in (("surprise", "fait contre-intuitif (le détail humain, l'erreur bête, la coïncidence ironique)"),
                      ("bridge", "pont avec le spectateur d'aujourd'hui (anniversaire, actualité, ce que ça change pour lui)")):
        v = facts.get(key)
        if not v or not (v.get("claim") if isinstance(v, dict) else v) or (isinstance(v, dict) and not v.get("sources")):
            (E if strict else W)(f"[angle] facts.json sans « {key} » sourcé : {what}")


def check_timing(sb: dict, ep: dict) -> None:
    has_world = bool(sb.get("world") or sb.get("era"))
    total = ep["durationInFrames"]
    dur = total / FPS
    words = ep["words"]
    target = sb.get("target", "short")
    if target not in TARGETS:
        E(f"[durée] target '{target}' inconnu ({' | '.join(TARGETS)})")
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
    hook = next((sc for sc in ep["scenes"] if sc.get("say")), None)
    if hook:
        hw = [w for w in words if hook["from"] / FPS - 0.05 <= w["s"] < (hook["from"] + hook["dur"]) / FPS]
        if hw and hw[-1]["e"] - hw[0]["s"] > 4.2:
            W(f"[accroche] la première ligne dure {hw[-1]['e'] - hw[0]['s']:.1f} s : le paradoxe doit tenir dans les 3 premières secondes")

    # motion: a beat = one camera move or one new element; never a still frame longer than ~4 s
    moving = [(k["at"], k["at"] + (k["dur"] if k["dur"] >= 0 else 40)) for k in ep["camera"] if k["move"] != "cut"]
    events = sorted({k["at"] for k in ep["camera"]} | {l["t0"] for l in ep["layers"]} | {o["t0"] for o in ep["overlays"]}
                    | {o["landAt"] for o in ep["overlays"] if "landAt" in o}
                    | {v for o in ep["overlays"] if o["kind"] in ("set", "tableau", "shot") for v in o.get("cues", {}).values()}
                    | {it[k] for o in ep["overlays"] if o["kind"] == "shot" for it in o.get("items", []) for k in ("at", "stampAt") if k in it}
                    | {p["at"] for o in ep["overlays"] if o["kind"] == "shot" for p in o.get("figures", []) if "at" in p}
                    | {v for o in ep["overlays"] if o["kind"] == "shot" for k, v in (o.get("doc") or {}).items() if k.endswith("At")}
                    | {o["heroAt"] for o in ep["overlays"] if o["kind"] == "shot" and "heroAt" in o})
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
    # the map is one family of shots (the geography), not the permanent background
    covering = [(o["t0"], o["t1"]) for o in ep["overlays"] if o["kind"] in ("shot", "set")]
    map_frames = [f for f in range(0, total, 5) if not any(a <= f < b for a, b in covering)] if ep["camera"] else []
    map_s = len(map_frames) * 5 / FPS
    if not ep["camera"]:
        bare = [f for f in range(0, total, 5) if not any(a <= f < b for a, b in covering)
                and not any(o["kind"] in ("tableau", "macro") and o["t0"] <= f < o["t1"] for o in ep["overlays"])]
        if bare:
            E(f"[fond vide] pas de carte et rien de plein cadre à {bare[0] / FPS:.1f} s : chaque plan est un bureau, un diorama, un mur, un décor ou une scène")
    elif map_s > 0:
        moves = sum(1 for k in ep["camera"] if k["move"] != "cut")
        if moves < map_s / 9:
            W(f"[mouvement] {moves} mouvements de caméra pour {map_s:.0f} s de carte : sur la carte, la caméra voyage (≈ 1 tous les 5-8 s)")
        places = {v for k in ep["camera"] for v in k.get("fit", []) + ([k["center"]] if "center" in k else []) if isinstance(v, str)}
        if len(places) < 2:
            W(f"[carte] la caméra ne visite que {len(places)} lieu(x) : la carte explique-t-elle vraiment quelque chose ici ?")
        if not any(l["kind"] in ("route", "region", "arrow", "line", "zone") for l in ep["layers"]):
            E("[carte] des plans de carte sans route, région, flèche, ligne ni zone : une carte décorative. Y tracer le mouvement, ou la remplacer par un plan bureau, diorama ou mur")
        if has_world and map_s / dur > 0.6:
            W(f"[carte] {100 * map_s / dur:.0f} % de la vidéo sur la carte : le piège du tout-carte. La carte pour les mouvements, routes, frontières ; bureau, diorama ou mur pour l'humain et le politique")
    first = min((x["t0"] for x in ep["layers"] + ep["overlays"]), default=total)
    if first > 3 and not (ep["map"].get("cartouche") or {}).get("t0", 99) <= 3:
        W(f"[accroche] rien n'apparaît à l'image avant {first / FPS:.1f} s : la frame 0 doit déjà dire quelque chose")
    if not has_world:
        W("[monde] pas de « world » dans le storyboard : composer le monde visuel du sujet (ambiance, lieu, époque, lumière, sons), "
          "d'après un préréglage de remotion/src/worlds.json (references/visual-grammar.md)")
    elif dur > 50:
        fams = {o.get("type") for o in ep["overlays"] if o["kind"] == "shot"}
        sets = {o.get("art") for o in ep["overlays"] if o["kind"] == "tableau" and o.get("enter") == "cut"}
        if sets:  # drawn, animated scenes: a family of their own, varied by their sets (street, lab, hall...)
            fams.add("scène")
        if len(fams) < 2 and len(sets) < 4:
            W(f"[montage] une seule famille de plan hors carte ({', '.join(sorted(f for f in fams if f)) or 'aucune'}) : alterner bureau d'archives, diorama, mur de coupures (et la carte quand l'espace explique)")
    # nothing new in the last 15 s: a place counts as new only if it is far (300 km+) from every place already shown
    last15 = total - 15 * FPS
    pl = ep.get("places", {})

    def lonlat(v):
        """A place id or a [lon, lat] pair -> (lon, lat), or None (region id)."""
        if isinstance(v, (list, tuple)) and len(v) == 2:
            return float(v[0]), float(v[1])
        return tuple(pl[v]["at"]) if v in pl else None

    def far_from(v, seen) -> bool:
        p = lonlat(v)
        if p is None:
            return v not in seen
        lo, la = p
        for u in seen:
            q = lonlat(u)
            if q is not None:
                lo2, la2 = q
                if math.hypot((lo - lo2) * math.cos(math.radians((la + la2) / 2)), la - la2) * 111 < 300:
                    return False
        return True

    seen: set = set()
    for k in sorted(ep["camera"], key=lambda k: k["at"]):
        for v in k.get("fit", []) + ([k["center"]] if "center" in k else []):
            v = tuple(v) if isinstance(v, list) else v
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

    for o in ep["overlays"]:
        if o["kind"] == "coins" and o.get("unit"):
            for n, st in enumerate(o.get("steps", [])):
                prev = o["steps"][n - 1]["v"] if n else []
                if sum(st["v"]) > sum(prev) and "landAt" not in st:
                    W(f"[chiffres] {o['id']} étape {n} : des pièces arrivent sans landAt (« @le nombre|end »)")

    # editing grammar: never the same family of shot for long (map / archive card / close-up or drawn scene)
    def family(f: int) -> str:
        live = [o for o in ep["overlays"] if o["t0"] <= f < o["t1"]]
        shot = next((o for o in live if o["kind"] == "shot"), None)
        if shot:
            return {"desk": "bureau d'archives", "diorama": "diorama", "wall": "mur de coupures"}[shot["type"]]
        if any(o["kind"] in ("tableau", "macro", "set") or (o["kind"] == "calendar" and o.get("full")) for o in live):
            return "scène"
        if any(o["kind"] in ("document", "portrait", "coins", "calendar", "paper") for o in live):
            return "archive"
        return "carte"
    run_f, run_s = family(0), 0
    for f in range(0, total, 15):
        fam = family(f)
        if fam != run_f:
            run_f, run_s = fam, f
        elif (f - run_s) / FPS > 9 and fam != "scène":
            W(f"[montage] {(f - run_s) / FPS:.0f} s de suite en plan « {fam} » à {run_s / FPS:.1f} s : alterner (bureau, diorama, mur, scène)")
            run_s = f

    # layout: one FIG at a time, safe area, clutter
    figs = sorted((o for o in ep["overlays"] if o["kind"] == "fig"), key=lambda o: o["t0"])
    for a, b in zip(figs, figs[1:]):
        if b["t0"] < a["t1"]:
            E(f"[mise en page] FIG {a['n']} et FIG {b['n']} se chevauchent ({b['t0'] / FPS:.1f} s)")
    SAFE = SAFE_ZONES[(ep["width"], ep["height"])]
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
    global LANG
    LANG = sb.get("lang") or (sb.get("map") or {}).get("lang") or "en"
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
