# Grammaire visuelle : l'archive vivante, dans le monde du sujet

Un documentaire court façon Vox / Johnny Harris : un monteur qui pose sur un bureau des documents, des coupures et des photos,
les surligne et les tamponne pendant que la voix parle, plonge dans des décors en profondeur, et ne sort la carte que quand
l'espace explique l'histoire. Graphismes animés à 12 i/s (« on twos ») sur une caméra fluide, matière, grain, surligneur.
**Le monde (l'ambiance, l'environnement, la lumière, les sons) est composé pour chaque sujet** : une histoire de 1888 sent le
bec de gaz et la presse, une crise du détroit d'Ormuz en 2024 la salle de crise dans la pénombre, une sécheresse au Sahel la
chaleur blanche et les cigales. Le vieux papier n'est pas un style par défaut, c'est un monde parmi d'autres.

## Quatre principes (non négociables)
1. **Zéro fond vide** (« break the digital feel ») : jamais un objet posé sur un aplat noir ou blanc. Chaque plan a une matière
   (bois, béton, mur d'écrans, papier, pavés, sable, mer) et une lumière (bougie, bec de gaz, lampe, néon, soleil). Contrôlé :
   sans carte, chaque image doit être couverte par un plan plein cadre (`[fond vide]`).
2. **Trois plans de profondeur** (Z-depth) dans chaque plan hors carte, déjà construits par le moteur :
   arrière-plan texturé et flou (mur, écrans, rue brumeuse) qui bouge peu (parallaxe) → plan intermédiaire éclairé (bureau,
   presse, quai, lampe avec halo) → premier plan actif (document déchiré, surligneur, tampon, coupure épinglée) + un objet flou
   au tout premier plan (stylo, bollard, lampadaire).
3. **Rythme hybride** : les éléments graphiques bougent par à-coups (`stutter` 2,5 = 12 i/s, 2 = 15 i/s : plus fluide pour un
   monde moderne), la caméra reste fluide à 30 i/s (lente poussée, panoramique, micro-flottement « à la main »). Jamais PowerPoint.
4. **L'immersion dans le monde du sujet** : chaque épisode déclare son monde (`"world"`), composé d'après la recherche.

## Le monde visuel (`"world"` du storyboard, préréglages dans `remotion/src/worlds.json`)
### Le composer (avant le plan de plans, d'après `visual_notes`)
Se poser six questions sur le sujet, pas sur un genre :
| Question | Ce que ça règle | Exemples |
|---|---|---|
| **Où et quand** vit l'histoire ? | `year` (costumes, bureau, façades, navires, lampadaires), lieux des dioramas | 1888 Paris ; 1962 Washington ; 2024 golfe Persique |
| **Quel milieu** ? (qui manipule les documents) | `wall`, `desk`, `props`, regard des documents (`look`) | rédaction, ministère, salle de marché, labo, port, ferme, salle de crise |
| **Quelle lumière, quel climat** ? | `light`, `sky`, `ground`, météo des dioramas, `grade` (`filter`, `tint`) | bougie ; néon froid ; soleil écrasant ; nuit polaire ; brouillard de port |
| **Quelle émotion domine** ? | teinte et contraste de `grade`, `ambient` (pizz curieux / drone grave), vignette | ironie, tension, tragédie, émerveillement, absurde |
| **Que fait le son** de ce monde ? | `sound.room` (sous tout), `ambience` des plans, `foley` | âtre, presse, téléscripteur, radio, serveurs (`hum`), cigales, pluie, vagues |
| **Comment écrit ce monde** ? | `fonts` (titres, dates, documents, manchettes, écriture) | plume, journal, machine à écrire, pochoir militaire, Futura, sans-serif d'écran |
Puis partir du préréglage le plus proche et changer ce qui ne colle pas. Si deux mondes se rencontrent (aujourd'hui et 1945), le
monde est celui de l'histoire racontée ; la résonance peut passer un plan dans le monde d'aujourd'hui (`wipe`, ou un plan
`modern-dossier` dessiné en `set`).

### Les préréglages (points de départ, pas des cases)
| world | Monde | Matière et couleur | Lumière | Typo | Son de la pièce |
|---|---|---|---|---|---|
| `1860s-parchment` | XIXe | parchemin, encre sépia, acajou | bougie | IM Fell English / Old Standard | âtre (`hearth`) |
| `1900s-newsprint` | Belle Époque, presse | papier journal jauni, trame, papier peint | bec de gaz | Old Standard TT / Abril Fatface | presse (`press`) |
| `1940s-wartime` | guerre, ministère | bleu acier, gris, papier pelure, 16 mm | lampe de bureau | pochoir / Special Elite | téléscripteur (`teletype`) |
| `1960s-space-age` | années 60 pop | Kodachrome chaud, moutarde, sarcelle, teck | fluorescent | Jost (Futura) / Courier | radio (`radio`) |
| `cold-war-files` | guerre froide, espionnage, tension | vert-de-gris, béton, dossier classifié | néon de bureau | Anton / Courier | radio |
| `modern-dossier` | enquête d'aujourd'hui | papier blanc, liège, surligneur | jour | Inter / Courier | aucune |
| `ops-room` | crise d'aujourd'hui, géopolitique, finance | mur d'écrans dans la pénombre, bleu nuit et ambre | néon froid | Inter / Anton | serveurs (`hum`) |
| `sun-bleached` | chaleur : désert, tropiques, été (régler `year`) | lumière blanche, couleurs délavées, sable, poussière | soleil | Anton / Courier | cigales (`cicadas`) |
Un même siècle peut avoir deux mondes (1962 : `1960s-space-age` pour l'euphorie, `cold-war-files` pour la peur) ; un même
monde peut servir plusieurs époques (`sun-bleached` en 1930 ou en 2024 : c'est `year` qui habille les gens et les rues).

### L'écrire dans le storyboard
```json
"world": "ops-room"
"world": {"base": "sun-bleached", "year": 1973, "label": "Choc pétrolier, Riyad",
          "grade": {"tint": "#E8A050", "tintOpacity": 0.34}, "props": ["phone", "folder", "watch", "coffee"],
          "sky": {"day": ["#86B8D0", "#F4DDB0"]}, "sound": {"room": "hum", "roomVolume": 0.02}}
```
Clés : `base`, `label`, `year`, `palette`, `grade` (filter, tint, tintBlend, tintOpacity, grain, flicker, scratches, dust,
vignette, warm), `light` (candle, gas, lamp, fluorescent, daylight, neon), `wall` (boiserie, wallpaper, plaster, panel, cork,
brick, concrete, screens), `wallColor`, `desk` (couleur du plateau), `deskTexture` (wood, plain), `sky` ({day|dusk|night:
[haut, horizon]}), `ground` (sol de la rue), `props`, `fonts` (head, tag, doc, display, hand), `sound` (ambient, room,
roomVolume, foley), `stutter`. Fusion profonde sur le préréglage (`build_timeline.py`) ; une clé inconnue fait échouer la
compilation. La clé `palette` du storyboard passe encore par-dessus.
Un monde qui reviendra (une série, un thème récurrent) mérite son préréglage dans `worlds.json` ; un élément qui manque au
dessin (un lieu, un costume, un accessoire, un mur) s'ajoute au moteur (`references/decors-sur-mesure.md`).
Contrôler sur les planches : le surligneur et le rouge restent lisibles sous l'étalonnage.
**Un monde aux couleurs réservées** (Nobel : le carmin seulement pour l'explosion de 1864, le tampon d'erreur et le
soulignement du Figaro ; l'or seulement à partir du testament de 1895) : régler tout ce qui met du rouge par défaut, épingles
des murs (`pin`), bandeaux des fiches (`accent`), tampons (`stampColor`), soulignements (`markColor`), lettres découpées
(`tones`). **Un monde qui change avec l'histoire** (l'archive sépia de 1864-1896 qui s'éclaire dans l'or de 1901) : clé
`grade` de la scène du tournant, puis `{"reset": true}` pour que la fin retrouve le début (boucle).
Sans `world` : l'ancien style « papier et encre » (épisodes Alger 1830), avec un avertissement `[monde]`. Une palette faite
main reste possible (« carte marine » d'Alger 1830 : `sea #264653`, `seaLine #3A6073`, `seaInk #B9CFD6`, `ochre #9E2A2B`).

## Les quatre familles de plans (la carte en est une, pas le socle)
Chaque scène du storyboard déclare sa famille avec `"shot"` (`references/storyboard-schema.md`).
| Famille | `shot.type` | Ce qu'on voit | Quand |
|---|---|---|---|
| **Scène animée** (le récit joué) | `scene` | un lieu dessiné en couleur, à sa lumière (rue, salon, bureau, gare, laboratoire, villa la nuit) ; des personnages qui jouent l'événement à 12 i/s (marcher, signer, lire, crier, applaudir, charger des caisses), une explosion, un train qui part ; caméra fluide qui va du plan large au visage ou à la main sur le mot dit | **par défaut** : chaque événement, chaque personne, chaque geste du récit. L'utilisateur veut des scènes de personnages et d'événements, pas des plans basiques de papier sur fond blanc |
| **Bureau d'archives** (gros plan tactile) | `desk` | le bureau du monde (acajou à la bougie, bois et lampe de banquier, plateau gris sous le néon, bureau sombre devant un mur d'écrans), accessoires ; le document posé (lettre, télégramme, une de journal, registre, rapport, dossier), bord déchiré, vraie ombre portée ; surligneur sur la phrase clé, rature à l'encre rouge, tampon, signature, **sur les mots** | une loi, une lettre, un télégramme, un chiffre écrit, une décision, le fait « je ne savais pas ça » |
| **Diorama** (plan large immersif, dans le monde du sujet) | `diorama` | une rue, un intérieur avec fenêtre, une imprimerie, un port, habillés par l'année et le climat du monde (façades, sol, ciel) ; passants habillés pour l'année (haut-de-forme, melon, fedora, casque, tailleur, tenue d'aujourd'hui...), météo (pluie, brume, neige), jour / crépuscule / nuit ; caméra 2.5D, parallaxe | l'ancrage dans le monde (3-15 s), un moment vécu dans un lieu, une foule, une ville qui réagit |
| **Mur de coupures** (montage) | `wall` | mur de liège, de briques ou de plâtre ; coupures de presse, photos d'archives à bords blancs ou déchirés, télégrammes, fiches, notes qui s'épinglent **sur les impacts de la voix** ; fil rouge ; la caméra suit la dernière pièce | une série de faits, de réactions, de personnes, une enquête qui s'assemble, la presse du lendemain |
| **Carte géo / tactique** | (pas de `shot`, ou `"map"`) | la carte gravée, la caméra qui vole, routes, régions, flèches, fronts, zones | **seulement** quand l'espace explique : mouvement de troupes, route commerciale, frontière, distance, siège |
Les familles d'archive (bureau, mur) servent au document qu'il faut lire, pas à remplacer une scène. Briques
complémentaires, à l'intérieur de cette grammaire : `tableau` (ancienne scène dessinée en overlay, ouverte en iris depuis la carte), `set` (décor sur mesure d'un sujet), `macro` (gros plan d'objet), `coins` / `calendar` (un chiffre qui devient
matière), `portrait` (fiche d'une personne nommée), `document`, `ransom`, `stamp`, `note`, `wipe` (déchirure entre deux époques ou deux mondes).

### Règles de montage (contrôlées par `check_episode.py`)
- Jamais deux plans de la même famille d'archive ou de carte de suite ni plus de ~9 s dans une famille (`[montage]`) ; les scènes animées s'enchaînent librement tant que le lieu ou le moment change (au moins 4 lieux dans une vidéo).
- La carte : au plus ~60 % de la durée (`[carte]` : le piège du tout-carte), et jamais décorative (au moins une route, région,
  flèche, ligne ou zone, bloquant).
- Au moins deux familles hors carte dans un `long` ou un `reel`.
- Un changement (mouvement de caméra, nouvel élément, geste d'un plan) toutes les 2-4 s ; jamais plus de ~4 s figé (bloquant).
- Les 3 premières secondes : le plan le plus fort, déjà en place à la frame 0, avec son ambiance.
- Un document dessiné porte « RECONSTITUTION » (par défaut) ; une photo dessinée aussi. Une vraie photo d'archive (`src`) a sa
  licence dans `facts.json`.

## Quelle famille pour quel sens
| La voix dit... | Le plan fait... |
|---|---|
| une conséquence absurde (le paradoxe) | bureau : le document qui la porte, la phrase surlignée sur le mot ; ou le mur : le titre de journal qui s'épingle |
| un lieu de vie, une époque (« Paris, 1888 », « Bandar Abbas, ce matin ») | diorama (`street`, `interior`, `printshop`, `harbor`) avec météo, heure, passants, enseigne (`sign`) |
| un document (loi, lettre, télégramme, une) | bureau `doc` (`look` letter, telegram, newspaper, ledger, report, file), `markAt` sur la phrase clé |
| une erreur, une correction | bureau : rature rouge `strikeAt` sur la ligne fausse |
| une décision officielle | bureau : tampon `stampAt` ; mur : fiche avec tampon |
| une série de réactions, de faits | mur : une pièce par mot (`items[].at`), fil rouge (`thread`) |
| une personne nommée | mur : `card` (nom, rôle), ou `portrait` ; dans un diorama, une silhouette avec `label` ; jamais un visage réel inventé |
| un lieu (« in Boston ») sur une route | carte : `camera` vers ce lieu + `pin` |
| un trajet (« shipped to London ») | carte : `route` avec `traveler` (ship, plane, train, letter), tracée sur la durée de la phrase |
| un territoire, une frontière | carte : `region` peinte sur le mot, `line` style front |
| une cause / une pression | carte : `arrow` rouge de A vers B ; ailleurs : la ligne surlignée |
| un chiffre | `ransom` (lettres découpées, `count`) qui atterrit sur le nombre dit ; ou dans le document, surligné |
| une date, un titre de chapitre | `fig` (FIG. 0N) avec 1-2 mots surlignés |
| de l'argent qui change de mains | `coins`, ou le décor `accounts` |
| une durée | `calendar` (plein cadre `full` pour une attente interminable) |
| aujourd'hui (la résonance) | le plan du paradoxe repris au présent (même document, même lieu), éventuellement un plan dans le monde d'aujourd'hui |

## Couleurs et sens
| Couleur | Sens |
|---|---|
| ochre (hachuré) | le sujet, la zone dont on parle |
| red | le pouvoir, l'adversaire, la menace, la taxe ; la rature, le tampon |
| blue | l'autre camp, l'eau, la contrebande, le froid ; l'encre de la signature |
| green | ressources, agriculture, gain |
| marker | surligneur : les mots clés d'une FIG, la phrase clé d'un document, les étiquettes `tag` |
Pas plus de 3 couleurs de région à la fois.

## La carte (quand elle sert)
- Côtes encrées avec lignes d'eau, graticule, frontières, noms d'océans, rose des vents, cartouche, relief gravé : déjà dans le moteur.
- Alterner les échelles : port (30-60 km) → région (300-800 km) → océan (3 000 km +) → retour.
- Le `fly` dézoome puis rezoome tout seul quand la distance est grande : le geste signature, pour les grands sauts.
- `tilt` (2,5D, la carte couchée sur un bureau) pour un blocus, une campagne, un trajet ; jamais deux plans inclinés de suite.
- Les annotations partent quand leur idée est finie (`until`) : la carte ne doit jamais devenir un fouillis.

## Mise en page (1080x1920)
- FIG en haut à gauche (y ≈ 210), une à la fois. Sous-titres sur bande de papier à y = 1250 (au-dessus de l'UI des plateformes).
- Zone de lecture : x 90-940, y 520-1160 (le document du bureau, les pièces du mur, les pieds des passants proches y tombent).
- Zone sûre : rien d'important au-dessus de 190 px, sous 1190 px, à droite de 940 px (boutons TikTok/Shorts).
- Le 16:9 (version YouTube) agrandit documents et pièces du mur tout seul ; relire les planches quand même.
