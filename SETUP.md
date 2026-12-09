# Installer et utiliser genvids-voxtype partout

Trois façons de s'en servir, du plus complet au plus léger. Dans les trois cas, on parle à Claude en français :
> Fais une vidéo carte sur [sujet]. (en français / en anglais ; short, long ou série)

| Où | Ce que Claude fait | Comment |
|---|---|---|
| **Session cloud Claude Code** (claude.ai/code, app mobile) | tout : recherche → MP4 | section 1 |
| **PC Windows** (Claude Code dans le terminal) | tout, rendu plus rapide avec le GPU | section 2 |
| **claude.ai / app sans code** | recherche, angle, script, plan de plans ; la production se fait ensuite en 1 ou 2 | section 3 |

Vérifier une installation à tout moment : `python3 scripts/doctor.py` (Windows : `python scripts\doctor.py`).

## 1. Session cloud Claude Code
1. Sur claude.ai/code, choisir le repo `213Raouf/genvids-voxtype` (branche `main`) et l'environnement **« Atelier genvids »**
   (il a déjà les hôtes utiles : voix ElevenLabs téléchargées depuis `elevenlabsusercontent.com`, Hugging Face pour la voix
   gratuite, Wikimedia pour les cartes d'époque).
2. Rien à installer : au démarrage, le hook `.claude/settings.json` lance `scripts/cloud_install.sh` (dépendances, `.env`,
   sons, textures). Le navigateur de rendu du conteneur est trouvé tout seul.
3. Voix ElevenLabs : le **connecteur ElevenLabs** de claude.ai doit être branché sur le compte où se trouve ta voix
   (« rarabe » pour le français). Claude vérifie le compte avant de générer.
4. Second avis Gemini (facultatif) : ajouter l'hôte `generativelanguage.googleapis.com` et un secret réseau pour cet hôte
   (en-tête `x-goog-api-key`, ta clé AI Studio) dans l'environnement.
5. Publication YouTube (sur demande seulement) : `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN` dans
   les variables de l'environnement, jamais dans GitHub (`.claude/skills/vox-map-shorts/references/publishing.md`).
6. Récupérer les vidéos : Claude les envoie dans la conversation ; la voix et l'alignement sont gardés dans git pour qu'une
   autre session refasse le rendu sans refaire la voix.

## 2. PC Windows
Prérequis : Node.js 20+, Python 3.10+, Git, ffmpeg (`winget install Gyan.FFmpeg`, puis rouvrir le terminal),
Claude Code (`npm install -g @anthropic-ai/claude-code`).
```powershell
git clone https://github.com/213Raouf/genvids-voxtype.git
cd genvids-voxtype\remotion
npm ci
cd ..
pip install -r requirements.txt
copy .env.example .env
python scripts\sfx_library.py
python scripts\make_textures.py
python scripts\doctor.py
```
Test sans voix ni crédits :
```powershell
python scripts\tts.py 000-demo-boston-tea --dry
python scripts\produce.py 000-demo-boston-tea --stills
```
Puis `claude` dans le dossier. Le premier rendu télécharge le navigateur de Remotion (une fois) ; le rendu passe par le
GPU (`REMOTION_GL=angle`, par défaut sur PC). Voix ElevenLabs : le connecteur ElevenLabs de ton compte claude.ai
(Claude Code le reprend quand tu es connecté avec ce compte ; `/mcp` pour le vérifier), voix par langue dans `.env`. La voix gratuite
anglaise (Kokoro, ou Qwen3-TTS avec `--qwen`) s'installe en session cloud Linux (`scripts/setup_local_tts.sh`), pas sur
Windows : sur PC, voix ElevenLabs ou aperçu muet (`--dry`).
Prévisualisation interactive : `cd remotion`, `npx remotion studio`, composition « Episode », props `{"slug": "<slug>"}`.

## 3. claude.ai ou app mobile, sans code
1. Construire le skill portable : `python3 scripts/pack_skill.py` → `dist/vox-map-shorts-writer.zip`
   (il reprend les références du repo : le reconstruire après les avoir changées).
2. claude.ai → Paramètres → Capacités → Skills → importer le zip.
3. Dans une conversation : « Prépare une vidéo carte sur [sujet] ». Claude livre `facts.json`, `review.md`,
   `narration.txt`, `delivery.json` ; une fois le script validé, ouvrir une session cloud (section 1) : « Reprends
   l'épisode <slug> avec ces fichiers ».

Le même skill se copie aussi dans `~/.claude/skills/vox-map-shorts-writer/` pour l'avoir dans Claude Code depuis
n'importe quel dossier : s'il a un shell, il clone ce repo et passe la main au skill complet.
