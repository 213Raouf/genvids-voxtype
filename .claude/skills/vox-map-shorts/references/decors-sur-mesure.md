# Décors, époques, tableaux et têtes sur mesure (nouveau sujet)

D'abord les plans génériques (`shot` : `desk`, `diorama`, `wall`, `scenes/PeriodShot.tsx`) habillés par le monde de l'épisode
(`world`, composé dans le storyboard) : ils servent la plupart des sujets sans rien dessiner. On n'ajoute du dessin que si le
sujet a besoin d'un lieu, d'un mur, d'un costume ou d'un objet qu'ils n'ont pas : c'est normal et prévu, chaque nouveau monde
peut enrichir le moteur.

Les décors (`set`), les scènes dessinées (`tableau`) et les têtes de portrait (`who`) existants viennent de la série
Alger 1830. Un nouveau sujet réutilise ce qui convient (le décor `accounts` marche pour toute histoire d'argent qui change
de mains, `split` pour deux mondes face à face, `desk` pour une accroche « archives ») et ajoute ce qui manque. C'est l'une
des exceptions prévues à « ne pas toucher `remotion/src/` » : on ajoute, on ne change pas ce qui sert aux épisodes existants.

## Avant de dessiner
- **Un décor sert un moment que la voix attend** : une idée qui se vit dans un lieu (une salle des comptes, un port, un
  palais), l'accroche, la rime finale. Pas un plan décoratif. 3 à 6 décors ou tableaux par vidéo.
- **Documenter ce qu'on dessine** : vêtements, architecture, objets d'après des sources visuelles notées dans
  `facts.json` → `visual_notes` (portrait d'époque, gravure, photo sous licence). Un détail non sourcé est une
  reconstitution plausible, dite comme telle dans le commentaire en tête du fichier.
- **Jamais un visage réel inventé** : une tête dessinée s'inspire d'un portrait d'époque sourcé (domaine public) ; sans
  portrait connu, une silhouette ou une icône.

## Ajouter ou régler un préréglage de monde (`remotion/src/worlds.json`)
Pour un épisode, le storyboard compose son monde (`"world": {"base": ..., ...}`) sans toucher au moteur. Un préréglage s'ajoute
quand un monde reviendra (une série, un thème récurrent). Une seule source de vérité, lue par le moteur (`worlds.ts`) et par
`build_timeline.py` (qui résout le monde de l'épisode et l'écrit entier dans `episode.json`). Un préréglage = `label`, `year`,
`palette` (mêmes clés que `C` de `theme.ts`), `grade` (`filter` CSS, `tint` + `tintBlend` + `tintOpacity`, `grain`, `flicker`,
`scratches`, `dust`, `vignette`, `warm`), `light` (candle, gas, lamp, fluorescent, daylight, neon), `wall` (boiserie, wallpaper,
plaster, panel, cork, brick, concrete, screens : `WallBack` de `PeriodShot.tsx`) + `wallColor`, `desk` + `deskTexture`, `sky`,
`ground`, `props` (composant `Prop`), `fonts` (`head`, `tag`, `doc`, `display`, `hand` : polices locales de `theme.ts`,
fichiers woff2 sous licence OFL dans `public/fonts` + `LICENSES.md`), `sound` (`ambient`, `room`, `roomVolume`, `foley`), `stutter`.
`year` habille les silhouettes, le bois du bureau, les façades, les navires, les vitres et les lampadaires. Après un réglage :
planches d'un plan `desk` (le surligneur doit rester vif sous l'étalonnage), d'un `diorama` et d'une carte.
Un nouveau mur (`wall`) : une branche de `WallBack` (fond flou derrière le bureau et l'intérieur), plus l'union `WallKind` de
`worlds.ts`. Un nouveau son d'ambiance : une boucle dans `build_period` de `scripts/sfx_library.py` (sons de la Belle Époque :
`build_belle_epoque`, sabots, applaudissements, sifflet de locomotive, mèche).
Un monde qui change en cours de vidéo (l'archive sépia qui devient l'or d'une cérémonie) ne demande pas de préréglage : la clé
`grade` d'une scène du storyboard fond l'étalonnage vers un autre (`gradeAt` de `worlds.ts`).

## Ajouter un lieu de diorama, un costume, un accessoire, un objet
- **Lieu** (`place`) : une fonction dans `scenes/places.tsx` (modèles : `works`, l'usine au bord de l'eau avec son explosion ;
  `hall`, la scène de cérémonie) qui rend ses plans `back`, `mid`, `ground`, `fore` (premier plan flou) et sa lumière, à
  brancher dans `DioramaShot` (`scenes/PeriodShot.tsx`) ; ses figurants par défaut (`defaultFigures`), sa nappe par défaut
  (`shot_bed` de `build_timeline.py`), puis l'union `place` de `ShotOverlay` (`types.ts`). Ses gestes se déclenchent sur
  des mots (`cues` : `blast`, `applause`) ; commentaire de sources en tête du fichier (ce qui est sourcé, ce qui est
  reconstitué). Les lieux plus anciens (street, interior, printshop, harbor) sont encore dans `PeriodShot.tsx`.
- **Objet héros d'un bureau** (`hero`) : un composant dans `scenes/heroes.tsx` (dynamite, revolver, medal, shares ; ~600
  unités de large, centré sur 0,0), branché dans `Hero`, puis sa pose sur le document (`HERO_POSE` de `PeriodShot.tsx` :
  rotation, échelle, décalage). Un objet réel connu (une médaille, une pièce) se dessine générique, sans copier un modèle protégé.
- **Véhicule** : `Carriage` (`heroes.tsx`, le fiacre de `who: "carriage"`) sert de modèle à un nouveau figurant roulant.
- **Costume** (`who`) : `Person` dans `scenes/people.tsx` choisit chapeau, silhouette et objet selon `look.year` ; un nouveau
  rôle s'ajoute à `PersonKind` (`types.ts`). Documenter la tenue d'après une source visuelle (`visual_notes`).
- **Accessoire de bureau** : une branche de `Prop` (`PeriodShot.tsx`), puis la liste `props` du pack ou du storyboard.
- Outils communs (`scenes/kit.tsx`) : `Plane` (parallaxe), `camAt` (caméra organique), `LightPool`, `Candle`, `BankerLamp`,
  `Sheet` (papier déchiré à ombre portée), `FitText`, `Highlight`, `Strike`, `StampMark`, `Signature`, `Fixing`, `KitDefs`
  (bois, fibres, trame, flous de profondeur, ombres).

## Ajouter un décor (`set`)
1. `remotion/src/overlays/Sets.tsx` : un composant `const MonDecor: React.FC<ArtProps> = ({ f, q, o, len }) => ...` qui
   dessine en SVG dans un cadre de 1080x1920 unités. `f` = frame locale ; `q("cue")` = frame locale d'un mot de la voix
   (défaut -1 = absent) ; `o` = l'overlay du storyboard (champs libres : `text`, `labels`, `lines`, `steps`...).
2. L'enregistrer dans `ARTS` et `FOCUS` (point où converge la poussée lente), et ajouter son nom à l'union `art` de
   `SetOverlay` dans `remotion/src/types.ts`. Les cues du storyboard (`"cues": {"port": "@port"}`) sont convertis en frames
   par `build_timeline.py` sans rien y changer ; `steps[].at/landAt` et `lines[].at/strikeAt` aussi.
3. Les règles du style : matières d'époque (bois, parchemin, laiton, cire, encre typographique) avec les filtres de
   `SetDefs` ; rien ne fige (lumière qui vit, mer qui bouge, poussée lente fournie par `SetScene`) ; **chaque élément change
   sur un mot** (au moins deux changements par décor) ; texte important entre y 190 et y 1190, à gauche de x 940 ; un tampon
   en coin ou en bandeau haut, jamais sur un visage ni un titre ; chiffres posés au plus tard à la fin du nombre dit.
4. Le 16:9 (version YouTube) affiche le décor en entier au centre (`meet`) : vérifier qu'il tient aussi en horizontal.
5. Documenter la ligne du décor dans `references/storyboard-schema.md` (tableau « Décors sur mesure »).

## Ajouter une scène animée (`scene`, moteur `tableaux`)
Le plan par défaut pour raconter : un lieu, des personnages qui jouent l'événement, une caméra qui cadre ce que dit la voix.
Modèles complets : `remotion/src/tableaux/nobel/*.tsx` (rue de Paris, bureau, chambre, salle de rédaction, carrière,
explosion, laboratoire, salon, salle de congrès et de cérémonie, cercle, salle des coffres, villa la nuit, intérieur de
fiacre, gare).
1. Un fichier `remotion/src/tableaux/<sujet>/<Lieu>.tsx` qui exporte un `TableauScene` (`registry.ts`) : `world` (taille du
   dessin), `ground`, `Art({f, fs, cues, v, box})` (le dessin ; `fs` = la frame sur deux, pour le jeu et les effets à 12 i/s ;
   `v` = la variante), `camera(f, cues, aspect, v)` → la boîte à cadrer, facultatifs `shake`, `tags` (cartouches nom /
   rôle), `Fore` (amorce), `paper` (texture, 0.05 pour une scène en couleur). En tête du fichier : le lieu, la date, ce qui
   se passe, les variantes et leurs cues.
2. **Cadrage vertical** : `fit()` agrandit la boîte jusqu'au format 9:16 (son centre va vers y ≈ 795 px, au-dessus des
   sous-titres) et garde la vue dans le dessin ; la vue fait ≈ 1,26 fois la largeur de la boîte, et 1,78 fois cette largeur en
   hauteur. Une boîte de plus de ~1100 de large donne donc une vue de **toute la hauteur du dessin** : l'action dessinée vers
   y 2200-2400 tombe alors à 65-70 % de l'image, sous les sous-titres (bande ≈ 1250-1350 px), et les visages disparaissent.
   D'où : dessin de 2400 x 3400 (pas 3000), action vers y 1800-2450, sol et premier plan (rambarde, dossiers de chaises,
   meubles, bagages) prolongés jusqu'en bas (y 3000-3400, profondeur 1.1-1.2), mur ou ciel rempli jusqu'en haut ; cadres de
   700-1100 de large, visages à ≤ 55 % de la hauteur de l'image (≈ 1050 px), objets clés (journal, portrait, mèche, page)
   hors de la bande des sous-titres. Un plan large d'établissement seulement si l'action est haute dans le dessin (≤ 55 %
   de sa hauteur) ; le premier cadre de chaque scène compte autant que les autres.
3. **Trois plans de profondeur** avec `depthT(box, REF, d)` (fond 0.6-0.86, action 1, premier plan 1.1-1.2) ; zéro fond vide :
   chaque mur a ses tableaux, fenêtres, lampes, chaque sol ses objets.
4. Les outils :
   - `tableaux/rig.tsx` : `Figure` (personnage articulé : `look` tête, `wear` costume, `pose` bras / jambes / visage, `hold`
     objet en main, `face`, `tint` couleur de l'air), `walk`, `run`, `SIT`, `merge`, `anchors` (tête, mains, épaules pour
     cadrer ou poser un objet), `extra(seed, kind)` (passant, ouvrier, dame, enfant, tenue d'aujourd'hui), `Crowd` (public
     qui applaudit), `LOOKS` / `WEARS` (les personnages d'un sujet, reconstitués d'après photos du domaine public).
   - `tableaux/kit.tsx` : `plan` (suite de cadres sur les cues), `lerpBox`, `depthT`, `cueOr`, `rnd`, `shakeAt`.
   - `tableaux/kit/room.tsx` (murs, sols, fenêtres avec vue, portes, tableaux, bibliothèques, bureaux, chaises, lit,
     paillasse, bougie, horloge), `kit/city.tsx` (façades, réverbères, kiosque, colonne Morris, platanes, terrasse, cheval,
     fiacre, pavés), `kit/props.tsx` (journal, lettre, plume, revolver, caisse, actions, pièces, sac, cadenas, dynamite),
     `kit/fx.tsx` (fumée, vapeur, explosion, pièces qui tombent, flashs, poussière lumineuse, nuages).
   - `tableaux/art.tsx` : `ramp`, `blink`, `talk`, `kf`, `INK`.
5. Chaque geste sur un mot (`cueOr(cues, "mot", défaut)`), au moins un nouvel élément ou un mouvement toutes les 2-4 s ;
   la caméra va où regarde la voix (le visage qui parle, la main qui signe, l'étiquette lue).
6. L'enregistrer dans `SCENES` (`registry.ts`), puis `cd remotion && npx tsc --noEmit -p .`.
7. Tester seule, avant le storyboard : un épisode jetable qui montre la scène avec ses cues et en tire des images
   (`qa_stills.py`), à relire en planche ; corriger ce qui se lit mal sur téléphone (visage trop petit, objet flottant,
   membre détaché, fond vide, texte coupé).
8. Honnêteté : un visage réel reste une reconstitution d'après photo ; un détail incertain dans les sources (un geste, un
   témoin) n'est pas montré ; un texte affiché (étiquette, enseigne) ne dit que ce que disent les sources.

L'ancienne brique `tableau` (overlay `{"kind": "tableau", "art": ..., "origin": ...}`, ouverture en iris depuis la carte)
marche toujours ; `Audience1827.tsx` en est le modèle.

## Ajouter une tête de portrait (`who`)
`Bust` dans `remotion/src/overlays/Archive.tsx` : une branche `if (who === "<nom>")` qui dessine la tête en SVG (même
taille que `hussein`, clignement fourni). Utilisée par `portrait` et par le décor `casbah` (`"who": "<nom>"`).

## Ajouter une icône
`remotion/src/components/icons.tsx` (viewBox 100 de large, `ratio`, `accent`, `tags`), puis la liste des icônes de
`references/storyboard-schema.md`.

## Contrôler
`cd remotion && npx tsc --noEmit -p .`, puis `python3 scripts/qa_stills.py <slug> <frames>` sur les images où chaque cue
tombe : le geste arrive sur le mot, rien n'est coupé, rien n'est sous les sous-titres.
