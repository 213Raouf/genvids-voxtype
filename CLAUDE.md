# Vox-map Shorts (projet)

Deuxième chaîne de l'atelier genvids : des Shorts / TikTok verticaux en anglais qui expliquent une histoire **sur une carte
animée** façon Vox. Une seule carte gravée « papier et encre » où la caméra voyage au rythme de la voix ; routes tracées,
régions peintes, cartes FIG., chiffres en lettres découpées, notes au feutre, tampons. Deux formats : court (25-45 s) et long
monétisable (61-85 s).

## Comment travailler
- Tout nouvel épisode (« fais une vidéo carte sur ... ») passe par le skill `vox-map-shorts`
  (`.claude/skills/vox-map-shorts/SKILL.md`) : règles, déroulé, références.
- **La recherche web est l'étape clé** : sources lues (pas des extraits), recoupées, dans `episodes/<slug>/facts.json` ;
  lieux avec coordonnées vérifiées ; aucun chiffre ni fait inventé.
- **Test Go/No-Go** avant d'écrire : la carte doit être le moteur de l'histoire (un mouvement, une route, une frontière, une
  distance). Sinon le dire et proposer un autre angle (ou le format outlier-shorts du repo genvids).
- L'utilisateur parle français ; scripts et vidéos sont en anglais.
- Une seule validation humaine : le script (`review.md`). Publication uniquement sur demande explicite.
- Audio d'abord : `narration.txt` (une ligne = un beat = une action de carte), voix juste après la validation,
  `python3 scripts/beats.py <slug> --words`, puis `storyboard.json` calé sur les mots (`"when": "@phrase"`).
- Contrôles : `python3 scripts/produce.py <slug> --stills` (compile, `check_episode.py`, planches à lire), puis
  `python3 scripts/produce.py <slug>` pour le MP4 (en arrière-plan).
- Ne pas modifier `remotion/src/` pour un épisode normal : tout passe par `storyboard.json`. Exceptions prévues : une icône
  (`components/icons.tsx`), un nouveau type de couche ou d'overlay, un réglage du moteur décidé avec l'utilisateur.
- Environnement : Windows en local (`python`) ou session cloud Claude Code (Linux, `python3`).

## Ce que l'utilisateur exige
- **Clarté** : chaque ligne se comprend du premier coup (qui, quoi, où, quand, combien) ; le lieu est dit et montré.
- **Une chaîne, pas une frise** : chaque transition est une cause, un obstacle ou une réponse ; dates à l'écran (FIG).
- **La caméra montre ce que dit la voix au moment où elle le dit.** Jamais plus de ~4 s sans mouvement ni nouvel élément.
- **Chiffres à l'écran = chiffres dits**, posés au plus tard à la fin du nombre prononcé (`landAt`).
- **Une voix vivante** : drop après le hook, silences avant les révélations (`delivery.json`).
- **Lisible sur téléphone** : une FIG à la fois, 3 collages max, zones sûres 1080x1920, les vieilles annotations partent.
- **Rien de nouveau dans les 15 dernières secondes**, la fin boucle sur le début.

## Outils
- **Voix : demander A (ElevenLabs via le connecteur, payant) ou B (Kokoro `am_michael`, gratuit, choix habituel).**
  Aperçu sans voix : `python3 scripts/tts.py <slug> --dry`. Détails : `references/voice.md`.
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
- Installation par le hook de démarrage (`scripts/cloud_install.sh`). Rendu avec le Chromium headless du conteneur
  (`REMOTION_BROWSER` dans `.env`), `REMOTION_GL=swangle`. ~1 s par image.
- Voix B : Hugging Face doit être autorisé dans l'environnement (l'environnement « genvids » l'est, « Default » non).
- Garder la voix dans git : `git add -f remotion/public/episodes/<slug>/voice.* episodes/<slug>/build/alignment.json`.
- `references/cloud-session.md`.

## Noms de branches
- Une seule branche par travail, avec un nom clair dès le départ : `<type>/<sujet>` en minuscules et tirets.
  `episode/<slug>`, `feat/<sujet>`, `fix/<sujet>`, `docs/<sujet>`. Si la session impose un nom générique, ne pas le pousser :
  créer la branche bien nommée et ne pousser qu'elle. Une branche fusionnée dans `main` se supprime.
