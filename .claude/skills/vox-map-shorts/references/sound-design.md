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
| plan `desk` (coupe) | paper ; surligneur (`markAt`) marker, rature (`strikeAt`) marker, signature pencil, tampon stamp |
| pièce d'un mur `wall` | pin (épingle sur liège ou bois), paper (ruban sur brique ou plâtre) ; son tampon : stamp |
Le pack d'époque peut remplacer des sons (`sound.foley` dans `eras.json`) : en 1940, `fig` et `paper` deviennent `typewriter`.
Couper un son : `"sfx": false` ; le changer : `"sfx": "thud"` ou `{"name": "thud", "vol": 0.4, "when": "@mot|end"}`.
Sons libres d'une scène : `"sfx": [{"name": "tick", "when": "@three"}]`.

## Les trois couches d'ambiance (l'époque s'entend)
1. **Ambiance de pièce** (`room`, sous tout l'épisode, très bas : 0,03-0,05) : donnée par le pack d'époque. `hearth` (âtre qui
   crépite, 1860), `press` (presse d'imprimerie, 1900), `teletype` (téléscripteur, 1940), `radio` (souffle de poste, 1960), aucune
   (moderne). Changer : `"room": "rain"`, couper : `"room": null`, volume : `room_volume`.
2. **Nappe de plan** (`ambience` d'un `shot`, en boucle sur la durée du plan, fondu d'entrée et de sortie) : pluie sur la rue
   (`rain`), vent sous la neige (`wind`), presse de l'imprimerie (`press`), vagues du port (`waves`) posées toutes seules ; à la
   main : `"ambience": "hearth"` ou `{"name": "radio", "vol": 0.06}`, `null` pour aucune.
3. **Nappe musicale** (`ambient`, ci-dessous) : défaut du pack (`drone` en 1940, `pizz` ailleurs).
L'ancrage d'époque (3-15 s) doit s'entendre : un diorama avec sa nappe, ou un bureau avec la pièce qui vit.
Sons d'époque de la bibliothèque : pin, typewriter, teletype, press, rain, wind, waves, hearth, radio.

## Nappe musicale
`"ambient": "pizz"` (pizzicato curieux, 100 bpm, ton explicatif à la Vox) ou `"drone"` (grave) ou `null`.
Volume `ambient_volume` 0,08-0,1. Elle baisse automatiquement dans les silences ≥ 0,4 s et se coupe sur un drop.

## Le drop
`delivery.json` → `"drop": {"silence": 0.6}` sur la ligne du retournement : inspiration (inhale) qui monte, impact (boom + hit)
sur la fin du dernier mot, nappe coupée puis revenue lentement. Un seul dans un court.

## Contrôles (check_episode.py)
- Un impact (stamp, boom, hit, thud) tombe sur un début ou une fin de mot (± 0,12 s).
- Pas 4 bruitages en 0,2 s : au-delà, enlever les moins utiles (souvent le pop d'une épingle qui arrive avec une région).
