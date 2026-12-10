# Vox-map Shorts (projet)

Deuxième chaîne de l'atelier genvids : des Shorts / TikTok / Reels verticaux qui racontent une histoire vraie façon Vox /
Johnny Harris, en **archive vivante dans le monde du sujet** : un monde visuel (`world`) composé pour chaque vidéo (lieu, époque,
climat, milieu, lumière, émotion, sons ; le vieux papier n'est qu'un exemple) et quatre familles de plans qui alternent sur la
voix : bureau d'archives (documents surlignés, raturés, tamponnés), diorama (rue, intérieur, imprimerie, port, passants
habillés pour l'année, 2.5D), mur de coupures, et **la carte animée seulement quand l'espace explique** (routes, régions, frontières). Plus
cartes FIG., chiffres en lettres découpées, décors sur mesure et scènes dessinées. Formats :
court (25-45 s), long monétisable (61-85 s), série de reels (75-100 s) avec version YouTube 16:9.

## Comment travailler
- Tout nouvel épisode (« fais une vidéo carte sur ... ») passe par le skill `vox-map-shorts`
  (`.claude/skills/vox-map-shorts/SKILL.md`) : règles, déroulé, références.
- **La recherche web est l'étape clé** : sources lues (pas des extraits), recoupées, dans `episodes/<slug>/facts.json` ;
  lieux avec coordonnées vérifiées ; aucun chiffre ni fait inventé. Avant d'écrire : **1 fait contre-intuitif** (`surprise`)
  et **1 pont avec l'actualité ou un anniversaire** (`bridge`), sourcés ; le monde visuel du sujet noté (`visual_notes`).
- **Test Go/No-Go** avant d'écrire : (A) l'histoire : un paradoxe pour l'accroche, le fait surprenant, une chaîne mais / donc,
  le pont ; sinon le dire et proposer un autre angle (ou le format outlier-shorts du repo genvids). (B) la carte, ligne par
  ligne : seulement pour un mouvement, une route, une frontière, une distance (0 plan de carte possible, ~60 % au plus).
- L'utilisateur parle français. Vidéos en anglais par défaut, en français (ou autre) sur demande (`"lang": "fr"`).
- Une seule validation humaine : le script (`review.md`). Publication uniquement sur demande explicite.
- Audio d'abord : `narration.txt` (une ligne = un beat = une action d'image), voix juste après la validation,
  `python3 scripts/beats.py <slug> --words`, puis `storyboard.json` calé sur les mots (`"when": "@phrase"`).
- Contrôles : `python3 scripts/produce.py <slug> --stills` (compile, `check_episode.py`, planches à lire), puis
  `python3 scripts/produce.py <slug>` pour le MP4 (en arrière-plan).
- Ne pas modifier `remotion/src/` pour un épisode normal : tout passe par `storyboard.json`. Exceptions prévues : une icône
  (`components/icons.tsx`), une tête de portrait, un décor (`set`), une scène dessinée (`tableau`), un lieu de diorama, un
  costume, un mur ou un préréglage de monde (`remotion/src/worlds.json`) pour un nouveau sujet
  (`references/decors-sur-mesure.md`), un nouveau type de couche ou d'overlay, un réglage du moteur décidé avec l'utilisateur.
- Environnement : Windows en local (`python`), session cloud Claude Code (Linux, `python3`), ou claude.ai sans shell (partie
  éditoriale seulement, skill portable `docs/vox-map-shorts-writer/SKILL.md`). Installation : `SETUP.md`.

## Ce que l'utilisateur exige
- **Le paradoxe avant la chronologie** : paradoxe (0-3 s) → ancrage dans le monde (3-15 s) → chaîne mais / donc (15-55 s) →
  résonance avec aujourd'hui (55-75 s).
- **Des scènes animées de personnages et d'événements** (`"shot": {"type": "scene"}`, moteur `remotion/src/tableaux`) :
  le récit se joue dans des lieux dessinés en couleur où les gens agissent ; jamais de plans basiques de papier sur fond blanc
  à la place.
- **Pas de piège du tout-carte** : la carte est une famille de plans parmi quatre ; zéro fond vide, trois plans de
  profondeur, graphismes à 12 i/s sur caméra fluide.
- **Chaque vidéo est une création neuve** : son émotion, son énergie et son identité visuelle (palette, lumière, matières,
  sons, typo, costumes, décors) se composent pour SON thème, SON époque, SON ambiance (section « Identité de la vidéo » de
  `review.md`, puis `world` et des scènes dessinées pour elle) ; jamais un style « vieux » par défaut ni le style d'un
  épisode précédent ; un monde ou un lieu qui manque s'ajoute au moteur.
- **Clarté** : chaque ligne se comprend du premier coup (qui, quoi, où, quand, combien) ; le lieu est dit et montré.
- **Une chaîne, pas une frise** : chaque transition est une cause, un obstacle ou une réponse ; dates à l'écran (FIG).
- **La caméra montre ce que dit la voix au moment où elle le dit.** Jamais plus de ~4 s sans mouvement ni nouvel élément.
- **Chiffres à l'écran = chiffres dits**, posés au plus tard à la fin du nombre prononcé (`landAt`).
- **Une voix vivante** : drop après le hook, silences avant les révélations (`delivery.json`).
- **Lisible sur téléphone** : une FIG à la fois, 3 collages max, zones sûres 1080x1920, les vieilles annotations partent.
- **Rien de nouveau dans les 15 dernières secondes**, la fin boucle sur le début.

## Outils
- **Voix : demander A (ElevenLabs via le connecteur, payant) ou B (locale, gratuite, anglais seulement : Qwen3-TTS `ryan`,
  conteur expressif dirigé ligne par ligne, ou Kokoro `am_michael`, rapide).**
  A : vérifier d'abord le compte du connecteur et la voix (`account_get_usage`, `creative_list_voices`) ; voix par langue dans
  `.env` (`ELEVENLABS_VOICE_ID_FR` = « rarabe », la voix clonée de l'utilisateur) ; noms difficiles dans
  `episodes/<slug>/pronounce.json` ; `tts.py --print` donne le texte à envoyer et la voix ; silences ajoutés par
  `voice_pauses.py`. Aperçu sans voix : `python3 scripts/tts.py <slug> --dry`. Détails : `references/voice.md`.
  Jamais relancer une génération ElevenLabs pour « réessayer » (chaque appel est facturé).
- **Second avis Gemini** : `python3 scripts/gemini_review.py <slug> angle|script|plan|stills`, au moment le moins cher,
  jamais en pilote. Clé : secret réseau (cloud) ou `GEMINI_API_KEY` dans `.env` (PC).
- **Version YouTube d'une série** : `python3 scripts/combine.py <slug> <reel1> <reel2> ... --chapters "A|B|C"` (16:9,
  voix réutilisées, chapitres) ; retouches du 16:9 dans `episodes/<slug>/patch.json`. Le rendu sort à -14 LUFS
  (`scripts/loudnorm.py`, enchaîné par `produce.py`).
- **Sons** : `python3 scripts/sfx_library.py` (procédural, gratuit, sans droits). **Textures papier** : `scripts/make_textures.py`.
- **Données géo** embarquées : Natural Earth (domaine public) via world-atlas, US Census via us-atlas. Pas de GPL
  (historical-basemaps exclu). `references/geo-data.md`.
- **Publication** (sur demande) : `python3 scripts/publish_check.py <slug> --trim` puis `python3 scripts/schedule.py upload <slug>`.
  Le jeton YouTube est dans les variables d'environnement Claude, jamais dans GitHub. `references/publishing.md`.

## Session cloud (Linux)
- Installation par le hook de démarrage (`scripts/cloud_install.sh`). Rendu avec le Chromium headless du conteneur, trouvé tout
  seul quelle que soit sa version (`REMOTION_BROWSER` seulement pour forcer un autre navigateur), `swangle`. ~1 s par image.
- Voix B : Hugging Face doit être autorisé dans l'environnement (l'environnement « genvids » l'est, « Default » non).
- Garder la voix dans git : `git add -f remotion/public/episodes/<slug>/voice.* episodes/<slug>/build/alignment.json`
  (et `episodes/<slug>/build/voice*.mp3`, `words*.json`).
- `references/cloud-session.md`.

## Branches
- Par défaut, une branche par travail avec un nom clair : `<type>/<sujet>` en minuscules et tirets (`episode/<slug>`,
  `feat/<sujet>`, `fix/<sujet>`, `docs/<sujet>`). Si la session impose un nom générique, ne pas le pousser : créer la branche
  bien nommée et ne pousser qu'elle.
- **Ne rien mettre sur `main` sans que l'utilisateur le demande** : attendre sa demande pour fusionner. Une branche fusionnée
  dans `main` se supprime.
