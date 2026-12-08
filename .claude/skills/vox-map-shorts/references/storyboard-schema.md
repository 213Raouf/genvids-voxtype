# storyboard.json (vox-map)

Écrit par Claude **sur la voix existante** (`beats.py --words`). Compilé par `scripts/build_timeline.py` en
`remotion/public/episodes/<slug>/episode.json` (frames absolues). Modèle complet : `episodes/000-demo-boston-tea/storyboard.json`.

## Racine
```json
{
  "slug": "012-strait-of-hormuz",
  "target": "short",                     // short | long | reel (~1 min 30, épisodes d'une série) | youtube : bornes de durée contrôlées
  "format": "9:16",                      // facultatif : 9:16 (défaut, 1080x1920) | 16:9 (1920x1080, version YouTube, combine.py)
  "lang": "fr",                          // facultatif, défaut "en" : nombres en toutes lettres, formules interdites (check_episode)
  "ambient": "pizz",                     // nappe en boucle : pizz (curieux, défaut) | drone (grave) | null
  "ambient_volume": 0.09,
  "captions": {"style": "paper"},        // paper (bande déchirée, défaut) | bold | false
  "emphasis": ["342", "cheaper."],       // mots des sous-titres en rouge (avec la ponctuation telle que dite)
  "stutter": 2,                          // graphismes « on twos » (2) ; caméra toujours fluide
  "palette": {"ochre": "#D7A332"},       // facultatif : paper sea land ink inkSoft ochre marker red blue green card seaLine seaInk gold
                                         // mer sombre (carte marine) : sea #264653 + seaLine #3A6073 (lignes gravées) + seaInk clair
  "map": { ... },                        // le fond
  "places": { ... },                     // les lieux nommés
  "regions": { ... },                    // les zones à peindre
  "scenes": [ ... ]                      // une par ligne de narration.txt
}
```

## map
```json
{
  "projection": "mercator",              // mercator (défaut) | naturalEarth | equirectangular | conic | orthographic
  "rotate": [-10, 0],                    // d3 rotate ; utile pour l'antiméridien (Pacifique) ou un globe
  "parallels": [30, 60],                 // conic
  "graticule": 10,                       // pas en degrés, false = aucun
  "borders": ["countries"],              // + "states" (États-Unis)
  "oceanLabels": true,                   // ATLANTIC OCEAN, Caribbean Sea... selon le zoom
  "waterlines": 4,                       // anneaux gravés le long des côtes (0 = aucun)
  "detail": "auto",                      // auto : 110m monde, 50m région, 10m gros plan (< 4,5°)
  "compass": [-38, 25],                  // rose des vents posée sur la mer (lon, lat) ou false
  "lang": "fr",                          // noms des mers et en-tête du cartouche (« NOUVELLE CARTE DE ») ; défaut "en"
  "cartouche": {"title": "The Tea Trade", "sub": "in the year 1773", "at": [-45, 30],
                "when": "s4", "until": "s5", "sfx": false}   // encadré titre d'ancienne carte ; sans "at" : fixé à l'écran
}
```

## places et regions
```json
"places": {"boston": {"at": [-71.0524, 42.3536], "label": "Boston"}},     // [lon, lat] vérifiés (facts.json)
"regions": {
  "colonies": {"states": ["Massachusetts", "Virginia"]},                    // États US (noms complets)
  "britain": {"countries": ["United Kingdom"]},                             // pays Natural Earth (alias : uk, usa, drc...)
  "zone": {"polygon": [[10, 50], [20, 50], [20, 40]]},                      // tracé à la main d'après une carte sourcée
  "empire": {"geojson": "assets/empire_1914.geojson"}                       // fichier de l'épisode (licence notée)
}
```
Un nom de pays inconnu fait échouer le rendu avec la liste des noms : `references/geo-data.md`.
Partout où un lieu est attendu (`at`, `from`, `to`, `via`, `fit`, `center`, `near`), on met un id de place, un id de région
(= son centroïde, ou sa boîte pour `fit`) ou `[lon, lat]`. Un id inconnu fait échouer `build_timeline.py`.

## Le temps (`when`, `until`, `landAt`, `markAt`)
- `"@phrase"` : début de la phrase dans la voix (cherchée à partir des mots de la scène) ; `"@phrase|end"` : sa fin ;
  `"|+3"`, `"|-4"`, `"|end+2"` : décalage en frames ; `"@phrase#2"` : 2e occurrence dans toute la narration.
- un nombre : frames après le début de la scène ; `"s4"` : début de la scène s4 ; `"scene"` : fin de cette scène ; `"end"` : fin.
- `when` par défaut = début de la scène. `until` (ou `hold` en frames) par défaut :
  la **géographie reste** (region, route, pin, label, zone, line : jusqu'à la fin), les **annotations partent avec leur scène**
  (icon, arrow, circle et tous les overlays).
- Ce qui est prévu à la frame 0 est déjà en place à l'image 0 (l'accroche n'est pas en train d'entrer).
- **`at` désigne toujours un LIEU**, jamais un temps.

## scenes
```json
{
  "id": "s4",
  "say": "That tea came from China, shipped to London by the East India Company.",   // mot pour mot = ligne de narration.txt
  "camera": {"move": "fly", "fit": ["canton", "london", "cape"], "pad": 0.08},
  "fig": {"text": "Tea: China to London.", "mark": ["China"]},
  "map": [ ...couches... ],
  "overlays": [ ...collages... ],
  "sfx": [{"name": "thud", "when": "@London", "vol": 0.4}]
}
```

### camera (objet ou liste)
| clé | sens |
|---|---|
| `move` | `fly` (vol avec dézoom intermédiaire, van Wijk), `glide` (panoramique doux), `cut` (coupe sèche) |
| `fit` | liste de lieux / régions à cadrer ; `pad` marge (défaut 0.18) |
| `center` + `span` | centre et largeur visible en km (40 km = un port, 300 km = une région, 3000 km = un océan) |
| `when` | début du mouvement (défaut : début de scène) ; `dur` : frames ou `"auto"` (0,7-2,4 s selon la distance) |
| `rotate` | rotation écran en degrés (léger, -3 à 3, pour la vie) ; `drift` : poussée lente après le mouvement (défaut 0,012/s) |
| `tilt` | 2,5D : la carte se couche comme une feuille sur un bureau (degrés, 25-45 ; 0 = à plat). Interpolé pendant le mouvement. Pour un blocus, une campagne, un trajet ; jamais deux plans inclinés de suite |
La première scène commence par une clé à frame 0 (souvent `cut`). Un `fly` a un whoosh doux par défaut (`"sfx": false` pour l'enlever).

### map (couches dessinées SUR la carte, suivent le zoom)
| kind | champs | son par défaut |
|---|---|---|
| `region` | `region`, `fill` (ochre, red, blue, green ou CSS), `hatch`, `reveal` (paint, fade, flash, none), `dur`, `opacity`, `landClip` | marker |
| `route` | `from`, `to`, `via[]`, `curve` (arc, straight, great), `bend`, `style` (dashed, solid, dotted, marker), `color`, `width`, `draw` (frames), `arrow`, `traveler` (icône qui roule sur la tête), `travelerSize`, `label` | pencil |
| `pin` | `at`, `style` (dot, x, star, ring, none), `label`, `labelStyle` (tag, caps, marker, serif), `side` (right, left, top, bottom), `color` | pop |
| `label` | `at`, `text`, `style` (ocean, country, caps, tag, marker, serif), `size`, `rot`, `color` | — |
| `icon` | `at`, `icon`, `size`, `count` + `spread` (dispersion en tournesol), `anim` (pop, drop, splash, bob, shake, none), `style` (cutout, ink), `dx`, `dy`, `rot`, `flip`, `label` | pop (splash : splash) |
| `arrow` | `from`, `to`, `color`, `bend`, `width`, `draw` — flèche au feutre | marker |
| `circle` | `at`, `r` (px), `color`, `draw` — entouré au feutre | marker |
| `zone` | `at`, `km` (rayon au sol), `color` — disque hachuré | brush |
| `line` | `points[]`, `style` (dashed, solid, front), `color`, `width`, `draw`, `label` — front, frontière, câble | pencil |
Toutes : `when`, `until`/`hold`, `id` (facultatif), `sfx` (`false`, un nom, ou `{"name", "vol", "when"}`).

### fig et overlays (collages en espace ÉCRAN, ne zooment pas)
| kind | champs | son |
|---|---|---|
| `fig` (clé `fig` de la scène) | `text`, `mark[]` (mots surlignés au jaune), `markAt`, `sub`, `tag` ; numérotée FIG. 01, 02... | paper |
| `ransom` | `text` (lettres découpées), `pos`/`near`, `size`, `sub` (bande dessous), `count` (les chiffres défilent), `landAt` (**obligatoire pour un chiffre**) | snip |
| `note` | `text` (feutre écrit de gauche à droite), `pos`/`near`, `dx`, `dy`, `size`, `rot`, `color`, `underline` | marker |
| `stamp` | `text`, `pos`, `rot`, `color`, `size` — tampon encreur | stamp |
| `paper` | `title`, `lines[]`, `sign`, `stamp`, `pos`, `rot`, `width` — document qui glisse | paper |
| `figure` | `icon`, `pos`, `size`, `label`, `rot`, `flip` — personnage découpé | pop |
| `tableau` | `art` (scène dessinée de `remotion/src/tableaux`), `cues{}` (mots qui déclenchent les gestes), `origin` (lieu : la scène s'ouvre en iris depuis ce point de la carte, raccord par le zoom) | paper |

### Couche archives (`overlays/Archive.tsx`) : le bureau du chercheur
| kind | champs | son |
|---|---|---|
| `document` | `look` (letter, ledger, gazette), `title`, `head` (lieu · date), `lines[]` (« gauche \| droite » = deux colonnes), `mark` (n° de ligne surlignée) + `markAt`, `sign`, `seal`, `pos`, `rot`, `width`, `label` (défaut RECONSTITUTION : un document dessiné n'est jamais présenté comme un original) | paper |
| `portrait` | `who` (tête dessinée : hussein, deval) ou `icon`, `name`, `role`, `dates`, `pos`, `rot`, `stamp` + `stampAt` (tampon en travers, avec secousse) — fiche d'identité dès qu'un acteur est nommé | paper (+ stamp) |
| `macro` | `icon`, `label`, `sub`, `rot` — gros plan d'objet plein cadre, la carte disparaît (coupe franche) | thud |
| `coins` | `steps[]` : `{"at": "@mot", "landAt": "@nombre\|end", "v": [14, 0, 0], "labels": ["LA FACTURE", "", ""]}` ; `unit` (« MILLIONS » : valeur sous chaque pile, comptée pièce par pièce), `pos` (base des piles), `coin` (diamètre). Une pièce = une unité ; d'une étape à l'autre les pièces volent des piles qui perdent vers celles qui gagnent, les autres s'effacent ou tombent du haut | tick (à chaque étape) |
| `document` + `desk: true` | le document posé sur un bureau de marchand plein cadre (acajou, boulier, encrier, plume) : coupe franche, plus de carte vide derrière ; `signAt` surligne la signature | paper |
| `calendar` | `from`, `to` (années), `landAt`, `label`, `pos`, `full` (plein cadre : les pages s'envolent en rafale) — calendrier qui s'effeuille. Raccord : `"when": "@mot du tampon\|+5"` = coupe à l'impact | page |
| `wipe` | `dir` — feuille déchirée qui balaie l'écran ; elle couvre tout à `when` : y placer la coupe (changement de lieu, d'époque) | page |
Un `stamp` secoue l'écran en tombant (`"impact": false` pour l'éviter). **Un tampon se pose dans un coin libre ou un bandeau
supérieur, jamais sur un visage ni sur un titre.**

### Décors pleins cadres (`overlays/Sets.tsx`) : la carte n'est pas un fond d'écran par défaut
`{"kind": "set", "art": "<décor>", "cues": {...}}` : un lieu dessiné (matières d'époque : acajou, parchemin, laiton, cire,
encre typographique, zellige) où la caméra coupe depuis la carte. Il ne fige jamais (poussée lente, lumière qui vit).
| art | champs et cues | usage |
|---|---|---|
| `desk` | `text` + `sub` (ligne typographique imprimée lettre à lettre), cues `fan`, `years`, `yearsLand`, `colon`, `fleet` | accroche et rime finale : registre avec épi gravé, bourse, carte marine roulée |
| `casbah` | `who` ou `icon`, `name`, `role`, `dates`, `stamp` + cue `stamp` | portrait en médaillon doré sous un arc mauresque, baie floue derrière, cartouche SOUS le portrait, tampon en bandeau haut |
| `split` | `labels` [haut, bas], cue `alger` (le bas entre en diagonale) | deux mondes face à face (le manque / l'abondance) |
| `accounts` | `steps[]` `{at, landAt, v: [rangée, plateau gauche, plateau droit]}` (une pile = une unité), `lines[]` `{text, amount, at, strikeAt}` (registre, rayé à la plume rouge), `labels` [rangée, gauche, droite], `unit`, cue `zero` | argent qui change de mains : balance en laiton, compteur qui atterrit avec le nombre dit |
| `blockade` | `text`, cues `fleet`, `close`, `port`, `blocus` | la baie d'Alger vue de la mer à 45° : flotte en croissant, ligne de blocus, caisses bloquées, sceau de cire qui se brise |
Règle : pas plus de ~6 s de carte sans élément nouveau ; dès qu'une idée se vit dans un lieu (comptes, port, palais), couper
vers un décor. Les plans de carte restent pour ce qui est géographique (distances, routes, qui fait face à qui).
`pos` : `center`, `top`, `bottom`, `left`, `right`, `top-left`, `top-right`, `bottom-left`, `bottom-right` (dans la zone de
lecture), ou `[x, y]` en px (zone sûre contrôlée). `near` : un lieu de la carte (l'élément suit la caméra au moment de son entrée).

## Icônes disponibles
ship steamer chest crate container crown king queen soldier general president worker sailor merchant person crowd fish letter
scroll cannon swords barrel derrick factory train plane tank castle capitol moneybag coin goldbar wheat anchor flag teapot bomb
wall fire burst splash compass pin house mountain lock dey janissary consul fan moneybag_f coin_f whiteflag
(`moneybag_f` / `coin_f` : francs, pour toute histoire avant l'euro hors monde anglophone).
Une icône manquante s'ajoute dans `remotion/src/components/icons.tsx` (viewBox 100 de large, `ratio`, `accent`, `tags`).
