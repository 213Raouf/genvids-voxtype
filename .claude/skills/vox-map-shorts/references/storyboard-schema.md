# storyboard.json (vox-map)

Écrit par Claude **sur la voix existante** (`beats.py --words`). Compilé par `scripts/build_timeline.py` en
`remotion/public/episodes/<slug>/episode.json` (frames absolues). Modèles : `episodes/000-demo-plans-epoque/storyboard.json`
(les quatre familles de plans, un monde visuel) et `episodes/000-demo-boston-tea/storyboard.json` (la carte en détail).
**La carte est une famille de plans parmi quatre, pas le fond permanent** : chaque scène déclare son plan (`shot`) ; `map`,
`places`, `regions` et `camera` ne servent qu'aux scènes de carte. Un épisode peut n'avoir aucune scène de carte.

## Racine
```json
{
  "slug": "012-strait-of-hormuz",
  "target": "short",                     // short | long | reel (~1 min 30, épisodes d'une série) | youtube : bornes de durée contrôlées
  "format": "9:16",                      // facultatif : 9:16 (défaut, 1080x1920) | 16:9 (1920x1080, version YouTube, combine.py)
  "lang": "fr",                          // facultatif, défaut "en" : nombres en toutes lettres, formules interdites (check_episode)
  "world": "ops-room",                   // le monde visuel du sujet (references/visual-grammar.md) : un préréglage de remotion/src/worlds.json
                                         // (1860s-parchment, 1900s-newsprint, 1940s-wartime, 1960s-space-age, cold-war-files, modern-dossier,
                                         // ops-room, sun-bleached) ou un monde composé dessus : {"base": "sun-bleached", "year": 1973,
                                         // "grade": {...}, "props": [...], "sky": {...}, "sound": {...}}. Fixe palette, étalonnage, grain,
                                         // polices, lumière, mur, bureau, ciel, sol, costumes (year), nappe, ambiance, bruitages, stutter.
                                         // "era" est un ancien nom accepté.
  "room": "hum",                         // facultatif : ambiance de pièce en boucle sous tout l'épisode (défaut : celle du monde ; null = aucune)
  "room_volume": 0.035,
  "ambient": "pizz",                     // nappe en boucle : pizz (curieux) | drone (grave) | null ; défaut : celle du monde
  "ambient_volume": 0.09,
  "captions": {"style": "paper"},        // paper (bande déchirée, défaut) | bold | false
  "emphasis": ["342", "cheaper."],       // mots des sous-titres en rouge (avec la ponctuation telle que dite)
  "stutter": 2.5,                        // graphismes par à-coups : 2.5 = 12 i/s (défaut de la plupart des mondes), 2 = 15 i/s ; caméra toujours fluide
  "palette": {"ochre": "#D7A332"},       // facultatif, par-dessus celle du monde : paper sea land ink inkSoft ochre marker red blue green card seaLine seaInk gold
                                         // mer sombre (carte marine) : sea #264653 + seaLine #3A6073 (lignes gravées) + seaInk clair
  "map": { ... },                        // la carte (seulement s'il y a des scènes de carte)
  "places": { ... },                     // les lieux nommés (carte)
  "regions": { ... },                    // les zones à peindre (carte)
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
Chaque scène est un plan : une **scène animée** `"shot": {"type": "scene", "art": ...}` (personnages et événements
dessinés, le plan par défaut pour raconter), un plan d'une des familles d'archive `"shot": {"type": "desk" | "diorama" |
"wall"}` (plan plein cadre, la carte n'est pas dessinée dessous) ou une scène de carte (pas de `shot`, ou `{"type": "map"}`,
avec `camera`).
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
`grade` (facultatif) : l'étalonnage du monde change à partir de cette scène, en fondu sur `dur` frames (défaut 18). Clés de
`grade` du monde : `{"when": "@1901", "dur": 20, "filter": "sepia(0.08) saturate(1.02) contrast(1.08) brightness(1.05)",
"tint": "#D4AF37", "tintOpacity": 0.16, "grain": 0.28, "dust": 0.12, "vignette": 0.34, "warm": 0.22}` (l'archive sépia qui
s'éclaire dans l'or d'une cérémonie) ; `{"reset": true, "dur": 10}` revient à l'étalonnage du monde (la boucle de fin).

### shot : les plans hors carte (`scenes/PeriodShot.tsx`), habillés par le monde
Trois plans en profondeur (fond flou en parallaxe, plan éclairé, premier plan actif + objet flou devant), caméra organique
(`move`), graphismes à 12 i/s. Tous les temps (`markAt`, `items[].at`, `figures[].at`, `cues`) sont des mots de la voix.
Clés communes : `type`, `move` (push, pull, pan-left, pan-right, rise, drift ; défaut push, pan-right pour un diorama),
`light` (candle, gas, lamp, fluorescent, daylight, neon ; défaut celle du monde), `year` (habille ce plan pour une autre année
que celle du monde : la cérémonie de 1901, le bureau de 2026), `when` / `until` (défaut : toute la scène),
`sfx`, `ambience` (nappe en boucle sous ce plan : un nom de `sfx_library` ou `{"name", "vol"}`, `null` pour aucune ;
défaut : pluie → `rain`, neige → `wind`, imprimerie → `press`, port → `waves`).

**`scene` : la scène animée (personnages, événements).** Un lieu dessiné de `remotion/src/tableaux` où des personnages
jouent l'action (à 12 i/s) sous une caméra fluide qui cadre ce que dit la voix (large, gros plan, champ-contrechamp). Plein
cadre, coupe franche à l'entrée et à la sortie. C'est le plan par défaut pour un événement, une personne, un geste ; les
plans d'archive (`desk`, `wall`) ne servent qu'au document précis qu'il faut lire.
```json
"shot": {"type": "scene", "art": "station", "v": "",
  "cues": {"crates": "@crates", "sent": "@sent", "sweden": "@Sweden", "train": "@train", "luggage": "@luggage"},
  "ambience": {"name": "hooves", "vol": 0.1},
  "sfx": [{"name": "hit", "when": "@crates|-6", "vol": 0.35}, {"name": "whistle", "when": "@train", "vol": 0.4}]}
```
- `art` : une scène de `SCENES` (`remotion/src/tableaux/registry.ts`) ; `v` : sa variante (le même lieu à un autre moment :
  `street` → `news`, `cafe`, `night`, `end`). La liste des scènes, de leurs variantes et de leurs cues est en tête de chaque
  fichier (`tableaux/nobel/*.tsx`). Une scène manque : on la dessine (`references/decors-sur-mesure.md`).
- `cues` : les mots qui déclenchent les gestes ET les mouvements de caméra (`"@mot"`, `"@mot|end"`, `"@mot|+4"`, un nombre de
  frames, `"end"` = fin de la vidéo). Chaque cue tombe sur le mot qui dit l'action ; un cue peut viser un mot d'avant la scène
  (un personnage déjà en mouvement quand on coupe sur lui : avertissement `[!]` sans gravité).
- Le `say` d'une scène peut couvrir plusieurs lignes de narration (une scène longue de 5 s qui enchaîne trois gestes vaut
  mieux que trois plans de 1,5 s) ; il peut aussi couper une ligne en deux scènes (« But his friend Bertha von Suttner » /
  « fought for one thing: peace. »).
- Les `fig`, `overlays` (chiffres `ransom` avec `landAt`), `sfx` et `grade` de la scène marchent comme ailleurs ; les
  chiffres en lettres découpées se posent en haut (y 330-520) pour ne pas masquer l'action.
- Première scène : elle est déjà en place à la frame 0 (le moteur la démarre 15 frames avant) ; la variante de fin d'une
  vidéo en boucle retombe exactement sur cette image (`street` / `end`).

**`desk` : bureau d'archives.** Le bureau du monde (plateau, mur flou derrière, lumière, accessoires du monde, ou `props`) et un document.
```json
"shot": {"type": "desk", "doc": {"look": "telegram", "head": "LONDON 14 JUNE 1940", "title": "MOST URGENT",
  "lines": ["PARIS DECLARED OPEN CITY", "GERMAN TROOPS ENTER THIS MORNING"],
  "mark": 1, "markAt": "@key line", "strike": 0, "strikeAt": "@struck", "stamp": "DECODED", "stampAt": "@stamp|end"}}
```
| clé de `doc` | sens |
|---|---|
| `look` | letter (lettre à la plume), telegram (bandes collées ; TELEGRAPH avant 1920), newspaper (une de journal : manchette, titre, colonnes, photo tramée), column (page de quotidien du XIXe en petits caractères : manchette, filet de date, rubrique, texte courant, sans photo), certificate (action ou obligation gravée : guillochis, rosaces, sceau), ledger (registre à colonnes), report (rapport tapé), file (dossier cartonné) |
| `paper` | journal, column : le titre de la manchette (défaut « LATE EDITION » ; un vrai titre de journal seulement si la source est ce journal) ; `section` : column, la rubrique sous le filet de date (« HORS PARIS ») |
| `title`, `head` (lieu · date), `lines[]` | le texte ; une ligne = une phrase courte et lisible |
| `mark` + `markAt` | n° de ligne (ou liste) balayée au surligneur jaune sur le mot dit ; `markStyle: "underline"` : soulignée à l'encre, couleur `markColor` (nom de palette ou CSS, défaut red) |
| `strike` + `strikeAt` | ligne(s) rayée(s) à l'encre rouge (l'erreur, la promesse trahie) |
| `stamp` + `stampAt` | tampon qui tombe (secousse) ; `stampColor` (défaut red) ; `stampPos` [x, y] en fractions de la feuille (défaut coin bas droit), tampon toujours gardé dans la feuille : le poser sur les lignes qu'il dément ; `sign` + `signAt` : signature tracée à l'encre |
| `src`, `crop`, `ratio`, `box` | le VRAI document (photo ou scan de l'épisode, licence dans facts.json) à la place d'un document dessiné : `crop` [x, y, w, h] partie montrée (fractions de l'image), `ratio` hauteur / largeur de cette partie (défaut 1,3), `box` [x, y, w, h] zone surlignée ou soulignée à `markAt` ; mention par défaut ARCHIVE |
| `scribble` | n lignes d'écriture illisible : une lettre montrée sans inventer ses mots |
| `torn`, `rot`, `label` | bord déchiré (défaut oui), inclinaison, mention (défaut RECONSTITUTION) |
`props` : accessoires du bureau (inkwell, quill, pen, watch, spectacles, telegram, typewriter, cigarette, phone, reel, coffee,
folder, phone_modern) ; défaut : ceux du monde. `[]` : bureau nu.
`hero` + `heroAt` : un gros objet posé sur le document ou seul sur le bureau (dynamite, revolver, medal, shares) ; absent
avant son mot, il tombe dessus avec un choc sourd (`thud`). Un nouvel objet s'ajoute dans `remotion/src/scenes/heroes.tsx`.
`desk` (couleur CSS du plateau), `deskTexture` (wood, plain), `wall` (boiserie, wallpaper, plaster, panel, cork, brick,
screens, concrete) : ce bureau-ci, autrement que celui du monde (le bureau clair de 2026 dans un monde de 1888).

**`diorama` : le lieu vécu.** En 2.5D, habillé par le monde : costumes, façades et navires de son `year`, ciel (`sky`), sol (`ground`).
```json
"shot": {"type": "diorama", "place": "street", "time": "night", "weather": "rain", "sign": "TOBACCONIST",
  "figures": [{"who": "man", "x": 0.12, "depth": 0.9, "walk": 1},
              {"who": "woman", "x": 0.8, "depth": 0.55, "walk": -1, "at": "@people"}]}
```
| clé | sens |
|---|---|
| `place` | street (façades, lampadaires, pavés), interior (fenêtre sur le temps qu'il fait, lampe, table), printshop (presse, feuilles qui sèchent), harbor (quai, grues, navire de l'époque), works (usine du XIXe au bord de l'eau : hangars, tonneaux, caisses, bonbonnes ; cue `blast` = l'explosion : éclair, boule de feu dentelée, onde, planches qui volent, fumée), hall (cérémonie : tentures, buste blanc sans visage sous une couronne de laurier, obélisques gravés des mots `labels`, public de dos ; cue `applause` = les mains applaudissent) |
| `time` | day, dusk, night ; `weather` : clear, rain, fog, snow |
| `sign` | texte peint dans le décor : enseigne, affiche sur le fil de l'imprimerie, nom du navire |
| `figures[]` | `who` (man, woman, worker, soldier, official, child, crowd, carriage : fiacre fermé avec son cocher, lanternes allumées la nuit), `x` (0-1), `depth` (0 loin et brumeux, 1 près et net), `walk` (-1, 0, 1), `at` (entre sur ce mot), `act` (stand, read, point, wait, work), `flip`, `label` (nom sous la silhouette) |
| `cues` | `{"blast": "@explosion"}`, `{"applause": "@handed out"}` : les gestes du lieu sur les mots de la voix |
Les silhouettes sont habillées par l'année (haut-de-forme, melon, fedora, casque, crinoline, tailleur...) : jamais un visage réel.

**`wall` : mur de coupures.** Une pièce s'épingle par mot ; la caméra suit la dernière ; fil rouge en option.
```json
"shot": {"type": "wall", "surface": "cork", "thread": true, "items": [
  {"kind": "headline", "sub": "Late Edition", "text": "Paris falls", "at": "@montage"},
  {"kind": "photo", "who": "soldier", "text": "June 1940", "at": "@photos"},
  {"kind": "card", "text": "P. Reynaud", "sub": "Prime Minister", "at": "@thread", "stamp": "RESIGNS"}]}
```
| clé | sens |
|---|---|
| `surface` | cork (défaut), brick, plaster, wood ; épingles sur liège et bois, ruban adhésif ailleurs |
| `items[]` | `kind` : clipping (coupure de presse), photo (`src` = image de l'épisode avec licence dans facts.json, sinon silhouettes tramées `who` ou objet `icon`), note (fiche manuscrite), headline (gros titre sur sa propre rangée), telegram, card (fiche d'une personne : nom, rôle ; `accent` = couleur du bandeau, défaut red) ; `text`, `sub`, `at` (mot), `stamp` + `stampAt` (le tampon tombe sur son propre mot ; défaut 10 frames après la pièce) + `stampColor` (défaut red), `mark` (surligné), `x` / `y` (0-1, sinon placées automatiquement), `rot`, `w` |
| `thread` | fil rouge d'épingle en épingle, dans l'ordre d'arrivée |
| `pin` | couleur des têtes d'épingle sur liège et bois (défaut red ; `"ochre"` quand le rouge est réservé à autre chose) |
4 à 6 pièces par mur au plus ; une pièce par impact de la voix. Une pièce sans `at` s'épingle dès l'ouverture du plan
(6 frames après la coupe, 20 de plus par rang dans la liste) : pas de mur vide à l'entrée (le portrait du héros, le document
de la scène d'avant).

### camera (objet ou liste) : scènes de carte seulement
| clé | sens |
|---|---|
| `move` | `fly` (vol avec dézoom intermédiaire, van Wijk), `glide` (panoramique doux), `cut` (coupe sèche) |
| `fit` | liste de lieux / régions à cadrer ; `pad` marge (défaut 0.18) |
| `center` + `span` | centre et largeur visible en km (40 km = un port, 300 km = une région, 3000 km = un océan) |
| `when` | début du mouvement (défaut : début de scène) ; `dur` : frames ou `"auto"` (0,7-2,4 s selon la distance) |
| `rotate` | rotation écran en degrés (léger, -3 à 3, pour la vie) ; `drift` : poussée lente après le mouvement (défaut 0,012/s) |
| `tilt` | 2,5D : la carte se couche comme une feuille sur un bureau (degrés, 25-45 ; 0 = à plat). Interpolé pendant le mouvement. Pour un blocus, une campagne, un trajet ; jamais deux plans inclinés de suite |
Chaque scène de carte commence par une clé de caméra (souvent `cut` quand on revient d'un plan bureau, diorama ou mur). Sans aucune scène de
carte, pas de caméra du tout. Un `fly` a un whoosh doux par défaut (`"sfx": false` pour l'enlever).

### map (couches dessinées SUR la carte, suivent le zoom)
| kind | champs | son par défaut |
|---|---|---|
| `region` | `region`, `fill` (ochre, red, blue, green ou CSS), `hatch`, `reveal` (paint, fade, flash, none), `dur`, `opacity`, `landClip` | marker |
| `route` | `from`, `to`, `via[]`, `curve` (arc, straight, great), `bend`, `style` (dashed, solid, dotted, marker), `color`, `width`, `draw` (frames), `arrow`, `traveler` (icône qui roule sur la tête), `travelerSize`, `travelerAccent` (couleur d'accent de l'icône : la cabine du train), `casing` (liseré sombre sous chaque tiret : une route claire, dorée, reste lisible sur une carte pâle), `label` | pencil |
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
| `ransom` | `text` (lettres découpées), `pos`/`near`, `size`, `sub` (bande dessous), `count` (les chiffres défilent), `landAt` (**obligatoire pour un chiffre**), `tones` (mixed par défaut ; ink : noir et papier seulement ; gold : + or, pour un monde aux couleurs réservées) | snip |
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

### Décors sur mesure (`overlays/Sets.tsx`) : un lieu propre à un sujet
`{"kind": "set", "art": "<décor>", "cues": {...}}` : un lieu dessiné (matières d'époque : acajou, parchemin, laiton, cire,
encre typographique, zellige) où la caméra coupe depuis la carte. Il ne fige jamais (poussée lente, lumière qui vit).
| art | champs et cues | usage |
|---|---|---|
| `desk` | `text` + `sub` (ligne typographique imprimée lettre à lettre), cues `fan`, `years`, `yearsLand`, `colon`, `fleet` | accroche et rime finale : registre avec épi gravé, bourse, carte marine roulée |
| `casbah` | `who` ou `icon`, `name`, `role`, `dates`, `stamp` + cue `stamp` | portrait en médaillon doré sous un arc mauresque, baie floue derrière, cartouche SOUS le portrait, tampon en bandeau haut |
| `split` | `labels` [haut, bas], cue `alger` (le bas entre en diagonale) | deux mondes face à face (le manque / l'abondance) |
| `accounts` | `steps[]` `{at, landAt, v: [rangée, plateau gauche, plateau droit]}` (une pile = une unité), `lines[]` `{text, amount, at, strikeAt}` (registre, rayé à la plume rouge), `labels` [rangée, gauche, droite], `unit`, cue `zero` | argent qui change de mains : balance en laiton, compteur qui atterrit avec le nombre dit |
| `blockade` | `text`, cues `fleet`, `close`, `port`, `blocus` | la baie d'Alger vue de la mer à 45° : flotte en croissant, ligne de blocus, caisses bloquées, sceau de cire qui se brise |
Règle : pas plus de ~4 s sans élément nouveau ; dès qu'une idée se vit dans un lieu, couper vers un plan `shot` ou
un décor. Les plans de carte restent pour ce qui est géographique (distances, routes, frontières, qui fait face à qui).
`pos` : `center`, `top`, `bottom`, `left`, `right`, `top-left`, `top-right`, `bottom-left`, `bottom-right` (dans la zone de
lecture), ou `[x, y]` en px (zone sûre contrôlée). `near` : un lieu de la carte (l'élément suit la caméra au moment de son entrée).

## Icônes disponibles
ship steamer chest crate container crown king queen soldier general president worker sailor merchant person crowd fish letter
scroll cannon swords barrel derrick factory train plane tank castle capitol moneybag coin goldbar wheat anchor flag teapot bomb
wall fire burst splash compass pin house mountain lock dey janissary consul fan moneybag_f coin_f whiteflag moneybag_kr
(`moneybag_f` / `coin_f` : francs, pour toute histoire avant l'euro hors monde anglophone ; `moneybag_kr` : couronnes
suédoises ; `crate` : caisse en planches avec une écharpe en diagonale, une croix se lisait comme une enveloppe).
Une icône manquante s'ajoute dans `remotion/src/components/icons.tsx` (viewBox 100 de large, `ratio`, `accent`, `tags`).
