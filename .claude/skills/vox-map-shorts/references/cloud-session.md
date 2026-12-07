# Session cloud (Linux)

- Démarrage : le hook `.claude/settings.json` lance `scripts/cloud_install.sh` (npm ci, pip, `.env` depuis `.env.example`,
  sons, textures). Sur PC, rien ne se lance : `cd remotion && npm ci`, `pip install -r requirements.txt`,
  `python scripts/sfx_library.py`, `python scripts/make_textures.py`, puis `.env` sans `REMOTION_BROWSER`, `REMOTION_GL=angle`.
- Rendu : le Chromium headless du conteneur (`REMOTION_BROWSER` dans `.env`, remotion.media est bloqué), `REMOTION_GL=swangle`.
  ~1 s par image : planches (25-30 images) ≈ 40 s ; MP4 de 37 s ≈ 8-12 min → toujours en arrière-plan.
- Hôtes utiles à autoriser dans l'environnement : Hugging Face (voix B, liste dans voice.md), `generativelanguage.googleapis.com`
  (Gemini, avec le secret réseau), `upload.wikimedia.org` (cartes d'époque du domaine public). Les registres npm/PyPI sont
  ouverts par défaut. L'environnement « genvids » a déjà ces hôtes ; l'environnement « Default » non.
- Garder dans git : `episodes/<slug>/` (sauf build/ et out/), et avec `git add -f` la voix et `build/alignment.json`
  pour qu'une autre session refasse le rendu sans refaire la voix.
