# Session cloud (Linux)

- Démarrage : le hook `.claude/settings.json` lance `scripts/cloud_install.sh` (npm ci, pip, `.env` depuis `.env.example`,
  sons, textures). Sur PC, rien ne se lance : `SETUP.md`.
- Rendu : le Chromium headless du conteneur, trouvé tout seul (`scripts/common.py`, `resolve_browser` : le dossier
  `/opt/pw-browsers/chromium_headless_shell-<version>` change avec l'image ; remotion.media est bloqué), `swangle`.
  ~1 s par image : planches (60-70 images) ≈ 2 min ; MP4 de 90 s ≈ 20-25 min → toujours en arrière-plan, plusieurs
  épisodes à la suite dans une seule commande.
- La session peut s'ouvrir dans un dossier parent (`/home/user`) avec plusieurs repos : se placer dans `genvids-voxtype`
  avant les commandes. Le hook de démarrage ne tourne que pour le repo principal de la session : si `remotion/node_modules`
  manque, lancer `CLAUDE_CODE_REMOTE=true CLAUDE_PROJECT_DIR=$PWD bash scripts/cloud_install.sh`.
- ElevenLabs passe par le connecteur MCP (pas de clé dans la session) : vérifier sur quel compte il est branché.
- Hôtes utiles à autoriser dans l'environnement : Hugging Face (voix B, liste dans voice.md), `generativelanguage.googleapis.com`
  (Gemini, avec le secret réseau), `upload.wikimedia.org` (cartes d'époque du domaine public). Les registres npm/PyPI sont
  ouverts par défaut. L'environnement « genvids » a déjà ces hôtes ; l'environnement « Default » non.
- Garder dans git : `episodes/<slug>/` (sauf build/ et out/), et avec `git add -f` la voix et `build/alignment.json`
  pour qu'une autre session refasse le rendu sans refaire la voix.
