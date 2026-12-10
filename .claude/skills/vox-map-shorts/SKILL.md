---
name: vox-map-shorts
description: Produire une vidéo verticale (Short / TikTok / Reel) ou une série de reels avec version YouTube 16:9, qui raconte une histoire vraie façon Vox / Johnny Harris — chaque vidéo est une création neuve avec sa propre émotion, son énergie et son identité visuelle composées pour son thème, son époque et son ambiance ; des scènes animées où les personnages jouent les événements, plus (quand ils servent) des documents, dioramas, murs et la carte quand l'espace explique (routes, régions, frontières) — à partir d'un sujet donné par l'utilisateur. Narration en anglais par défaut, en français (ou autre langue) sur demande. Recherche web sourcée (étape clé : fait surprenant et pont avec aujourd'hui), structure paradoxe d'abord, script à valider, voix (ElevenLabs ou locale gratuite au choix), storyboard monté sur la voix, contrôles automatiques, MP4. Publication uniquement sur demande.
---

# Vox-map shorts

Une vidéo = **une archive vivante, dans le monde de son sujet** : un monde visuel composé pour cette histoire (lieu,
époque, climat, milieu, lumière, émotion, sons, typographie ; jamais un « vieux papier » par défaut) et quatre familles de plans qui alternent au rythme de la voix : le **bureau d'archives** (le document posé, surligné, raturé, tamponné
sur les mots), le **diorama** (une rue, un intérieur, une imprimerie, un port du monde, en profondeur, avec ses passants), le
**mur de coupures** (coupures et photos épinglées, fil rouge) et la **carte** (seulement quand l'espace explique : une route,
une frontière, une distance). Chaque phrase du script fait faire quelque chose à l'image. Zéro fond vide, trois plans de
profondeur, graphismes à 12 i/s sur une caméra fluide. Le spectateur reste *parce qu'il ne comprend pas encore* (le paradoxe)
et *parce qu'il est plongé dans ce monde-là*.

L'utilisateur parle français. **Langue de la vidéo** : anglais par défaut, celle que l'utilisateur demande sinon (français
déjà rodé : `"lang": "fr"`, `references/voice.md`). **Une seule validation humaine : le script** (`review.md`).

## Chaque vidéo est une création neuve
Rien ne se recopie d'une vidéo à l'autre, sauf le moteur et les règles. Pour chaque sujet, on compose **son identité** à
partir de son thème, de son époque, de ses lieux et de ce qu'il doit faire ressentir, et on la note dans `review.md`
(section « Identité de la vidéo ») avant le storyboard :
- **Émotion** dominante et sa courbe (ex. stupeur → deuil → audace → triomphe → ironie), une par acte.
- **Énergie** : rythme des coupes, vitesse de la caméra, jeu de la voix (`delivery.json` : calme grave, casse nerveuse,
  enquête, épopée…), silences, ambiance sonore et nappes propres au sujet.
- **Identité visuelle** : palette (2-3 couleurs de fond, 1-2 accents réservés à des moments précis), lumière (heure,
  saison, source : gaz, néon, soleil d'hiver, écran), matières, étalonnage (`world`, `grade`), typographie, costumes et
  décors de l'époque, sons.
- **Époque et lieux** : ce qu'on voit, porte, entend dans ce monde-là (sources dans `visual_notes`) ; un monde ou un lieu
  qui manque se dessine pour ce sujet (`references/decors-sur-mesure.md`).
Les scènes d'un épisode passé (`remotion/src/tableaux/nobel/`) sont des **modèles de technique**, pas un style à réemployer :
deux vidéos ne doivent pas se ressembler (une histoire de guerre froide, une ruée vers l'or, une start-up des années 2000 ou
une épidémie au Moyen Âge n'ont ni la même lumière, ni la même énergie, ni le même son). Jamais de « vieux papier » par
défaut.

## Où travailler
Dans le repo `genvids-voxtype` (GitHub `213Raouf/genvids-voxtype`, branche `main`). Si la session n'y est pas : le cloner
(`gh repo clone 213Raouf/genvids-voxtype` ou `add_repo` en session cloud) et travailler dedans. Sans shell (claude.ai) :
seulement la partie éditoriale, avec le skill portable `docs/vox-map-shorts-writer/SKILL.md`.
Une branche par travail (`episode/<slug>`, `feat/<sujet>`), jamais le nom générique imposé par la session ; on ne fusionne
sur `main` que quand l'utilisateur le demande.

## Déroulé (dans cet ordre)

1. **Recherche** (étape clé, `references/research-protocol.md`, les 6 verrous) : sources primaires et encyclopédiques sur le
   web, croisées, tout chiffre ou fait dans `episodes/<slug>/facts.json` avec ses URLs. **Avant d'écrire : 1 fait
   contre-intuitif (`surprise`, « je ne savais pas ça ») et 1 pont avec l'actualité ou un anniversaire (`bridge`)**, sourcés.
   Lieux avec coordonnées vérifiées. Sources visuelles (costumes, rues, objets, journaux) dans `visual_notes`. Aucun fait
   inventé. Noter le monde du sujet (lieu, climat, milieu, lumière, gens, sons, écriture, émotion) : c'est la matière de
   l'identité de la vidéo.
2. **Angle et Go/No-Go** (`references/format-and-angle.md`) : (A) l'histoire : un paradoxe pour les 3 premières secondes, le
   fait surprenant, une chaîne « mais / donc » d'au moins 3 maillons, le pont ; sans cela, NO-GO, on le dit et on propose un
   autre angle (ou le format `outlier-shorts` du repo genvids). (B) la carte ligne par ligne : elle n'entre que là où
   l'espace explique (0 plan de carte est possible). Choisir `target` :
   `short` (25-45 s), `long` (61-85 s, monétisable) ou, pour une histoire trop riche pour un seul Short, une **série** de
   `reel` (75-100 s chacun, plan dans `episodes/_serie-<sujet>.md`) puis la version `youtube` 16:9.
   Facultatif : `python3 scripts/gemini_review.py <slug> angle`.
3. **Script pour l'oreille** (`references/script-beats.md`) : structure **paradoxe (0-3 s) → ancrage dans le monde (3-15 s, lieu
   et moment dits, ambiance) → chaîne mais / donc (15-55 s) → résonance avec aujourd'hui (55-75 s, qui revient à l'objet du
   début)**. `narration.txt`, une ligne = un beat = une action d'image. `delivery.json` (rôles, drop après le hook, silences
   avant les révélations), joués avec l'énergie choisie pour CE sujet. `review.md` : angle, Go/No-Go, fait surprenant, pont,
   **identité de la vidéo** (émotion, énergie, palette, lumière, époque, sons), plan de plans, script numéroté,
   chaîne causale, chiffres. Facultatif : `gemini_review.py <slug> script`.
   **Puis faire valider `review.md` par l'utilisateur.**
4. **Voix** juste après la validation (`references/voice.md`) : demander A (ElevenLabs, payant) ou B (locale, gratuite, anglais :
   Qwen3-TTS `ryan`, le conteur expressif dirigé ligne par ligne par `delivery.json`, ou Kokoro, rapide).
   A : vérifier d'abord le compte du connecteur et la voix ; noms difficiles dans `pronounce.json` ; une prise, jamais de
   « réessai ». Aperçu gratuit sans voix : `python3 scripts/tts.py <slug> --dry` (minutage estimé).
5. **Carte des temps** : `python3 scripts/beats.py <slug> --words`.
6. **Storyboard sur la voix** (`references/storyboard-schema.md`, `references/visual-grammar.md`, `references/geo-data.md`) :
   `storyboard.json` = `world` (l'identité de la vidéo traduite en réglages : étalonnage, teinte, grain, sons ; pas un
   préréglage recopié, `references/visual-grammar.md`), des scènes animées dessinées pour ce sujet (`"shot": {"type": "scene"}`),
   et une scène par ligne : un plan hors carte (`shot` desk / diorama / wall avec ses documents,
   figurants, pièces) ou une scène de carte (`camera`, `map`, avec `places` et `regions`), plus `fig` et `overlays`, tout calé
   sur les mots (`@phrase`). Plan de plans d'abord : quelle famille pour chaque ligne, jamais deux fois la même de suite, la
   carte sous ~60 % de la durée. Lieu, costume ou décor qui manque : `references/decors-sur-mesure.md`.
7. **Contrôles** : `python3 scripts/produce.py <slug> --stills` (build_timeline + check_episode + planches). Lire les planches
   `episodes/<slug>/build/qa/sheet_*.jpg` et corriger (`references/qa-checklist.md`). Images précises (coupes, impacts) :
   `qa_stills.py <slug> <frames>`. Facultatif : `gemini_review.py <slug> plan` (avant) et `stills` (après).
8. **Rendu** : `python3 scripts/produce.py <slug>` en arrière-plan (~1 s par image en cloud : ~20-25 min pour 90 s).
   Le son sort à -14 LUFS. Envoyer le MP4 à l'utilisateur. Plusieurs épisodes : à la suite dans une seule commande.
   Série : `combine.py` pour la version YouTube 16:9 (`references/format-and-angle.md`).
9. **Journal et git** : une entrée dans `episodes/_log.md` (ce qui a marché, ce qui a coûté). Commit sur la branche du travail et push (fusion sur `main` seulement sur demande) ; la voix
   et l'alignement avec `git add -f` (une autre session refait le rendu sans refaire la voix).
10. **Publication** seulement si l'utilisateur la demande (`references/publishing.md`).

## Règles non négociables

- **Faits** : tout nombre dit ou écrit est dans `facts.json` avec une source. Les frontières historiques approximatives sont
  dites approximatives (`visual_notes`). Mots juridiques (thief, fraud, voleur…) seulement si condamnation.
- **Chiffres à l'écran = chiffres dits**, et un chiffre (`ransom`, compteur, pièces) atterrit au plus tard à la fin du nombre
  prononcé (`landAt`).
- **Une ligne = une idée = un beat d'image.** Jamais plus de ~4 s sans mouvement de caméra ni nouvel élément (contrôlé).
- **Le paradoxe avant la chronologie** : les 3 premières secondes posent une conséquence absurde ou une contradiction, pas
  une date. La fin revient au plan du début, au présent.
- **Des scènes animées, pas des plans basiques** : chaque événement et chaque personne du récit se joue dans une scène
  dessinée (`"shot": {"type": "scene"}` : un lieu en couleur, des personnages qui agissent à 12 i/s, une caméra qui va au
  visage ou à la main sur le mot dit). Pas de papier sur fond blanc ni de carte pâle à la place d'une scène ; une scène
  qui manque se dessine (`references/decors-sur-mesure.md`, modèles dans `remotion/src/tableaux/nobel/`).
- **La carte est une famille de plans, pas le socle** : elle n'entre que pour un mouvement, une route, une frontière, une
  distance (au plus ~60 % de la durée, contrôlé). Alterner les quatre familles, jamais deux fois la même de suite ni plus de
  ~9 s (contrôlé, `[montage]`).
- **Zéro fond vide** : chaque image a une matière, une lumière et trois plans de profondeur (contrôlé, `[fond vide]`).
- **Le monde du sujet se voit et s'entend** : un `world` par épisode, composé pour CE sujet (vibe, environnement, ambiance) ;
  ambiance de pièce, nappes de plan (pluie, presse, port, serveurs, cigales). Le vieux papier n'est qu'un monde parmi d'autres. Un chiffre devient matière (pièces, balance, calendrier) plutôt qu'un nombre
  seul. Transitions physiques (déchirure `wipe`, tampon, iris de `tableau`, coupe franche vers un `set`). Tout plan bouge un
  peu ; un document dessiné porte « RECONSTITUTION » ; jamais un vrai titre de journal inventé.
- **La caméra montre ce que la voix dit, au moment où elle le dit** (`when: "@mot"`), jamais l'idée précédente.
- **Lisibilité téléphone** : une FIG à la fois, 3 collages max en plus, les vieilles annotations partent (`until`).
  Zones sûres 1080x1920 : rien d'important au-dessus de 190 px ni sous 1190 px (sous-titres à 1250), marge droite 140 px.
  Un tampon se pose en coin ou en bandeau haut, jamais sur un visage ni un titre.
- **Rien de nouveau dans les 15 dernières secondes** ; la dernière ligne boucle vers la première.
- **Clarté** : qui fait quoi, où, quand, combien ; pas de pronom ambigu ; dates à l'écran (FIG).
- **Honnêteté des images** : jamais un visage réel inventé ; un geste ou un détail incertain dans les sources est montré
  comme le disent les sources (pas « pour l'effet »).
- Ne pas modifier `remotion/src/` pour un épisode normal : tout passe par `storyboard.json`. Exceptions prévues : une icône,
  une tête de portrait, un décor, un tableau, un lieu de diorama, un mur, un costume ou un préréglage de monde pour un nouveau sujet
  (`references/decors-sur-mesure.md`), un nouveau type de couche, un réglage du moteur décidé avec l'utilisateur.

## Outils et fichiers

| Étape | Commande |
|---|---|
| Voix muette (aperçu) | `python3 scripts/tts.py <slug> --dry` |
| Voix locale B (anglais) | `bash scripts/setup_local_tts.sh` puis `python3 scripts/tts_local.py <slug> --engine kokoro --voice am_michael --speed 1.1 --target <s>` |
| Voix locale B, conteur expressif | `bash scripts/setup_local_tts.sh --qwen` puis `python3 scripts/tts_local.py <slug> --engine qwen --speaker ryan --target <s>` |
| Voix A (connecteur ElevenLabs) | `python3 scripts/tts.py <slug> --print` (texte à envoyer + voix), puis `voice_pauses.py` et `tts.py --import` : `references/voice.md` |
| Temps des mots | `python3 scripts/beats.py <slug> --words` |
| Compiler + contrôler + planches | `python3 scripts/produce.py <slug> --stills` |
| Images précises | `python3 scripts/qa_stills.py <slug> 0 240 610` |
| Rendu final | `python3 scripts/produce.py <slug>` (arrière-plan) |
| Version YouTube d'une série | `python3 scripts/combine.py <slug> <reel1> <reel2> ... --chapters "A\|B\|C"` |
| Second avis | `python3 scripts/gemini_review.py <slug> angle\|script\|plan\|stills` |
| Avant publication | `python3 scripts/publish_check.py <slug> --trim` |
Sur Windows : `python` au lieu de `python3` ; le navigateur de rendu est trouvé tout seul (cloud comme PC).

Épisodes modèles : `episodes/000-demo-plans-epoque/` (démo du moteur : monde 1940, les quatre familles de plans, sans voix :
`tts.py --dry`) ; `episodes/000-demo-boston-tea/` (court, anglais, toutes les briques de carte) ;
`episodes/001-alger-1830-dette-du-ble/` (reel en français : palette « carte marine », décors, tableau, archives, pièces).

## Références
- `references/format-and-angle.md` : formats, structure paradoxe → époque → mais/donc → résonance, test Go/No-Go, angles.
- `references/research-protocol.md` : recherche web, les 6 verrous (fait surprenant, pont), `facts.json`, monde visuel, coordonnées.
- `references/script-beats.md` : écrire pour l'oreille, beat = action d'image, micro-questions, `delivery.json`.
- `references/storyboard-schema.md` : le format complet de `storyboard.json`.
- `references/visual-grammar.md` : l'archive vivante, composer le monde du sujet (préréglages et réglages), les quatre
  familles de plans, quelle brique pour quel sens.
- `references/decors-sur-mesure.md` : ajouter un préréglage de monde, un mur, un lieu de diorama, un costume, un décor, une scène dessinée,
  une tête, une icône.
- `references/geo-data.md` : données géographiques, noms, régions historiques, projections, licences.
- `references/voice.md`, `references/sound-design.md` : voix A/B, langue, prononciation, bruitages, sons d'époque, nappes, drop.
- `references/qa-checklist.md` : ce que vérifient `check_episode.py` et l'œil sur les planches.
- `references/gemini-review.md`, `references/publishing.md`, `references/cloud-session.md`.
