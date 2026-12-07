# Grammaire visuelle : « Engraved Paper & Ink »

Une vieille carte gravée posée sur un bureau, sur laquelle un monteur colle, surligne et tamponne pendant que la voix parle.
Référence de style : les explications cartographiques de Vox (Johnny Harris, « Borders ») : papier texturé, mouvements
de caméra continus, graphismes animés « on twos » (12 i/s) sur une caméra fluide (30 i/s), collage, surligneur jaune.

## Ce qui est déjà dans le moteur (ne pas refaire)
- Papier `#EFE8D6`, mer `#E3DAC4` hachurée horizontalement, terre `#F5F0E3` pointillée, encre `#1F1B16`.
- Côtes encrées avec **lignes d'eau** (anneaux) qui s'estompent vers le large ; pas d'anneaux autour des îlots trop petits à l'échelle.
- Graticule en pointillés, frontières en tirets, noms d'océans en capitales espacées selon le zoom, rose des vents, cartouche.
- Texture papier (fibres, taches, pliures) en multiply, grain qui « bout » toutes les 2 images, vignette.
- Les épaisseurs de trait sont en pixels écran : le style est le même du globe au port.

## Palette et sens
| Couleur | Sens |
|---|---|
| ochre `#D7A332` (hachuré) | le sujet, la zone dont on parle |
| red `#C4372C` | le pouvoir, l'adversaire, la menace, la taxe |
| blue `#2E4D73` | l'autre camp, l'eau, la contrebande, le froid |
| green `#4F7A4A` | ressources, agriculture, gain |
| marker `#F5D033` | surligneur : les mots clés d'une FIG, les étiquettes `tag` |
Pas plus de 3 couleurs de région à la fois.

## Quelle brique pour quel sens
| La voix dit... | La carte fait... |
|---|---|
| un lieu (« in Boston ») | `camera` vers ce lieu + `pin` (+ `fig` si c'est un nouveau chapitre) |
| un trajet (« shipped to London ») | `route` avec `traveler` (ship, plane, train, letter), tracée sur la durée de la phrase |
| un territoire (« the colonies », « China ») | `region` peinte depuis son centre sur le mot |
| une cause / une pression (« London taxed ») | `arrow` rouge au feutre de A vers B |
| un chiffre | `ransom` (lettres découpées, `count` pour défiler) qui atterrit sur le nombre dit |
| une date, un titre de chapitre | `fig` (FIG. 0N) avec 1-2 mots surlignés |
| une réaction, un aparté | `note` au feutre près du lieu, ou `stamp` |
| un objet de l'histoire | `icon` (chest, coin, crown, ship...) posé sur le lieu |
| une zone de danger / portée | `zone` (rayon en km) ; un front / une frontière : `line` style front |
| un document (loi, traité) | `paper` qui glisse avec titre, lignes, signature, tampon |
| une personne | `figure` (buste générique) ou icône (king, general, merchant) ; jamais un visage réel inventé |

## Rythme
- Un beat = une action de caméra ou de carte. Jamais plus de ~4 s sans changement (contrôlé), viser un changement toutes les 1,5-2,5 s.
- Alterner les échelles : port (30-60 km) → région (300-800 km) → océan (3 000 km +) → retour. Le gros plan final rend la boucle.
- Le `fly` dézoome puis rezoome tout seul quand la distance est grande : c'est le geste signature, à garder pour les grands sauts.
- `glide` pour les petits recadrages, `cut` pour l'ouverture ou un contraste brutal.
- Les annotations partent quand leur idée est finie (`until`) : la carte ne doit jamais devenir un fouillis.

## Mise en page (1080x1920)
- FIG en haut à gauche (y ≈ 210), une à la fois. Sous-titres sur bande de papier à y = 1250 (au-dessus de l'UI des plateformes).
- Zone de lecture de la carte : x 90-940, y 520-1160 (c'est là que `fit` cadre et que les `pos` nommés tombent).
- Zone sûre : rien d'important au-dessus de 190 px, sous 1190 px, à droite de 940 px (boutons TikTok/Shorts).
- Étiquettes : `tag` (jaune) pour les lieux clés, `caps`/`country` pour les régions, `marker` pour les apartés.
