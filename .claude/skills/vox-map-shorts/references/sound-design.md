# Son

Bibliothèque procédurale, gratuite et sans droits : `python3 scripts/sfx_library.py` → `remotion/public/sfx/*.wav`
(fait automatiquement au démarrage d'une session cloud).

## Bruitages « papier et encre » posés automatiquement
Chaque élément a son son par défaut, joué à son apparition (`build_timeline.py`, table `SOUND`) :
| Élément | Son |
|---|---|
| region, arrow, circle, note | marker (feutre) |
| route, line | pencil |
| zone | brush |
| pin, icon, figure | pop (icône `splash` : splash) |
| fig, paper | paper |
| ransom | snip (ciseaux) |
| stamp | stamp |
| caméra `fly` | whoosh doux |
| cartouche | page |
Couper un son : `"sfx": false` ; le changer : `"sfx": "thud"` ou `{"name": "thud", "vol": 0.4, "when": "@mot|end"}`.
Sons libres d'une scène : `"sfx": [{"name": "tick", "when": "@three"}]`.

## Nappe
`"ambient": "pizz"` (pizzicato curieux, 100 bpm, ton explicatif à la Vox) ou `"drone"` (grave) ou `null`.
Volume `ambient_volume` 0,08-0,1. Elle baisse automatiquement dans les silences ≥ 0,4 s et se coupe sur un drop.

## Le drop
`delivery.json` → `"drop": {"silence": 0.6}` sur la ligne du retournement : inspiration (inhale) qui monte, impact (boom + hit)
sur la fin du dernier mot, nappe coupée puis revenue lentement. Un seul dans un court.

## Contrôles (check_episode.py)
- Un impact (stamp, boom, hit, thud) tombe sur un début ou une fin de mot (± 0,12 s).
- Pas 4 bruitages en 0,2 s : au-delà, enlever les moins utiles (souvent le pop d'une épingle qui arrive avec une région).
