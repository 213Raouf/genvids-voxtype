# Grammaire visuelle : l'archive vivante

Un documentaire historique court, façon Vox / Johnny Harris : un monteur qui pose sur un bureau d'époque des documents, des
coupures et des photos, les surligne et les tamponne pendant que la voix parle, plonge dans des décors d'époque en profondeur,
et ne sort la carte que quand l'espace explique l'histoire. Graphismes animés à 12 i/s (« on twos ») sur une caméra fluide,
papier texturé, grain, surligneur jaune.

## Quatre principes (non négociables)
1. **Zéro fond vide** (« break the digital feel ») : jamais un objet posé sur un aplat noir ou blanc. Chaque plan a une matière
   (bois veiné, mur, papier, pavés, mer) et une lumière (bougie, bec de gaz, lampe de bureau, néon, jour). Contrôlé : sans carte,
   chaque image doit être couverte par un plan plein cadre (`[fond vide]`).
2. **Trois plans de profondeur** (Z-depth) dans chaque plan d'époque, déjà construits par le moteur :
   arrière-plan texturé et flou (mur, boiserie, rue brumeuse) qui bouge peu (parallaxe) → plan intermédiaire éclairé (bureau,
   presse, quai, bougie avec halo) → premier plan actif (document déchiré, surligneur, tampon, coupure épinglée) + un objet flou
   au tout premier plan (stylo, bollard, lampadaire).
3. **Rythme hybride** : les éléments graphiques bougent par à-coups à 12 i/s (`stutter` 2,5 des packs d'époque ; 2 = 15 i/s),
   la caméra reste fluide à 30 i/s (lente poussée, panoramique, micro-flottement « à la main »). Aspect fait main, jamais PowerPoint.
4. **L'immersion par l'époque** : chaque épisode charge un pack d'époque (`"era"`), pas une palette générique.

## Les packs d'époque (`"era"` du storyboard, `remotion/src/eras.json`)
| era | Matière et couleur | Lumière | Typo (titres / documents) | Ambiance sonore | Grain |
|---|---|---|---|---|---|
| `1860s-parchment` | parchemin, encre sépia, gravure | bougie, halo chaud | IM Fell English / Old Standard | âtre qui crépite (`hearth`) | papier, poussière |
| `1900s-newsprint` | papier journal jauni, encre charbon, trame | bec de gaz | Old Standard TT / Abril Fatface | presse d'imprimerie (`press`) | rayures légères |
| `1940s-wartime` | bleu acier, gris béton, papier pelure | lampe de bureau, projecteur | pochoir Saira Stencil / Special Elite | téléscripteur (`teletype`), machine à écrire | 16 mm, flicker, rayures |
| `1960s-space-age` | Kodachrome chaud, moutarde, sarcelle, teck | néon, fluorescent | Jost (Futura) / Courier | radio (`radio`) | léger |
| `modern-dossier` | dossier d'enquête, papier blanc, liège | jour | Inter / Courier | aucune | très léger |
Le pack fixe : palette (la clé `palette` du storyboard la complète), étalonnage (filtre, teinte, grain, flicker, rayures, poussière,
vignette), lumière des bureaux, mur, accessoires du bureau (plume et encrier, machine à écrire, téléphone à cadran...), costumes des
personnages, polices des FIG et des documents, nappe, ambiance de pièce, bruitages (`fig` = machine à écrire en 1940), stutter.
Le surligneur jaune et le rouge restent lisibles dans tous les packs (contrôler sur les planches).
Sans `era` : l'ancien style « papier et encre » (épisodes Alger 1830), avec un avertissement. Une palette faite main reste possible
(« carte marine » d'Alger 1830 : `sea #264653`, `seaLine #3A6073`, `seaInk #B9CFD6`, `ochre #9E2A2B`).

## Les quatre familles de plans (la carte en est une, pas le socle)
Chaque scène du storyboard déclare sa famille avec `"shot"` (`references/storyboard-schema.md`).
| Famille | `shot.type` | Ce qu'on voit | Quand |
|---|---|---|---|
| **Bureau d'archives** (gros plan tactile) | `desk` | bureau en bois de l'époque, bougie ou lampe, accessoires ; le document posé (lettre, télégramme, une de journal, registre, rapport, dossier), bord déchiré, vraie ombre portée ; surligneur sur la phrase clé, rature à l'encre rouge, tampon, signature, **sur les mots** | une loi, une lettre, un télégramme, un chiffre écrit, une décision, le fait « je ne savais pas ça » |
| **Diorama d'époque** (plan large immersif) | `diorama` | une rue, un intérieur avec fenêtre, une imprimerie, un port de l'époque ; passants habillés pour la période (haut-de-forme, chapeau melon, fedora, casque, tailleur...), météo (pluie, brume, neige), jour / crépuscule / nuit ; caméra 2.5D, parallaxe | l'ancrage d'époque (3-15 s), un moment vécu dans un lieu, une foule, une ville qui réagit |
| **Mur de coupures** (montage) | `wall` | mur de liège, de briques ou de plâtre ; coupures de presse, photos d'archives à bords blancs ou déchirés, télégrammes, fiches, notes qui s'épinglent **sur les impacts de la voix** ; fil rouge ; la caméra suit la dernière pièce | une série de faits, de réactions, de personnes, une enquête qui s'assemble, la presse du lendemain |
| **Carte géo / tactique** | (pas de `shot`, ou `"map"`) | la carte gravée, la caméra qui vole, routes, régions, flèches, fronts, zones | **seulement** quand l'espace explique : mouvement de troupes, route commerciale, frontière, distance, siège |
Briques complémentaires, à l'intérieur de cette grammaire : `tableau` (scène dessinée avec personnages et gestes, pour LE
moment-clé), `set` (décor sur mesure d'un sujet), `macro` (gros plan d'objet), `coins` / `calendar` (un chiffre qui devient
matière), `portrait` (fiche d'une personne nommée), `document`, `ransom`, `stamp`, `note`, `wipe` (déchirure entre deux époques).

### Règles de montage (contrôlées par `check_episode.py`)
- Jamais deux plans de la même famille de suite ni plus de ~9 s dans une famille (`[montage]`).
- La carte : au plus ~60 % de la durée (`[carte]` : le piège du tout-carte), et jamais décorative (au moins une route, région,
  flèche, ligne ou zone, bloquant).
- Au moins deux familles d'époque dans un `long` ou un `reel`.
- Un changement (mouvement de caméra, nouvel élément, geste d'un plan) toutes les 2-4 s ; jamais plus de ~4 s figé (bloquant).
- Les 3 premières secondes : le plan le plus fort, déjà en place à la frame 0, avec son ambiance.
- Un document dessiné porte « RECONSTITUTION » (par défaut) ; une photo dessinée aussi. Une vraie photo d'archive (`src`) a sa
  licence dans `facts.json`.

## Quelle famille pour quel sens
| La voix dit... | Le plan fait... |
|---|---|
| une conséquence absurde (le paradoxe) | bureau : le document qui la porte, la phrase surlignée sur le mot ; ou le mur : le titre de journal qui s'épingle |
| une époque, un lieu de vie (« Paris, 1888 ») | diorama (`street`, `interior`, `printshop`, `harbor`) avec météo, heure, passants, enseigne (`sign`) |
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
| aujourd'hui (la résonance) | le plan du paradoxe repris au présent (même document, même lieu), ou le pack `modern-dossier` pour un plan |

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
