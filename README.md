# genvids-voxtype : Vox-map Shorts

Pipeline de Shorts / TikTok verticaux qui racontent une histoire vraie **sur une carte animée** façon Vox :
une carte gravée papier et encre, une caméra qui vole entre les lieux, des routes qui se tracent, des régions qui se peignent,
des cartes FIG., des chiffres en lettres découpées. Voix d'abord, une seule validation humaine (le script), rendu Remotion.

```
episodes/<slug>/            facts.json, review.md, narration.txt, delivery.json, storyboard.json  (la source)
scripts/                    build_timeline, check_episode, qa_stills, produce, render, tts*, beats, sfx_library, gemini_review...
remotion/src/map/           geo (Natural Earth embarqué), camera (plaque + vols), BaseMap (canvas gravé), Annotations (couches)
remotion/src/overlays/      FIG, ransom, note, stamp, paper, figure        remotion/src/components/  icônes, sous-titres, texture
.claude/skills/vox-map-shorts/   le skill et ses références (format, recherche, script, schéma, grammaire, QA...)
```

## Démarrer
Cloud (Claude Code) : tout s'installe au démarrage (`scripts/cloud_install.sh`). PC :
```bash
cd remotion && npm ci && cd ..
pip install -r requirements.txt
python scripts/sfx_library.py && python scripts/make_textures.py
```
Épisode de démonstration, sans voix (gratuit) :
```bash
python3 scripts/tts.py 000-demo-boston-tea --dry
python3 scripts/produce.py 000-demo-boston-tea --stills
```
Puis `python3 scripts/produce.py 000-demo-boston-tea` pour le MP4. Le reste : `CLAUDE.md` et le skill.

Données : Natural Earth (domaine public), US Census (domaine public). Polices OFL / Apache. Sons générés.
