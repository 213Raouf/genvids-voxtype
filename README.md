# genvids-voxtype : Vox-map Shorts

Pipeline de vidéos verticales (Shorts / TikTok / Reels) et de séries avec version YouTube 16:9, qui racontent une histoire
vraie façon Vox / Johnny Harris, en **archive vivante dans le monde du sujet** : un monde visuel composé pour chaque vidéo (lieu, époque,
climat, lumière, étalonnage, grain, polices, sons), un bureau d'archives où les documents se surlignent et se tamponnent sur la voix, des dioramas en 2.5D avec
passants habillés pour l'année, des murs de coupures, et la carte gravée animée (vols, routes, régions) quand l'espace explique
l'histoire ; plus cartes FIG., chiffres en lettres découpées, décors sur mesure et scènes dessinées. Narration en anglais ou en français. Voix d'abord, une seule validation
humaine (le script), rendu Remotion.

```
episodes/<slug>/            facts.json, review.md, narration.txt, delivery.json, pronounce.json, storyboard.json  (la source)
scripts/                    produce, build_timeline, check_episode, qa_stills, render, tts*, voice_pauses, beats, combine,
                            doctor, pack_skill, sfx_library, gemini_review, publish_check, schedule...
remotion/src/map/           geo (Natural Earth embarqué), camera (plaque + vols + inclinaison), BaseMap (gravure), Annotations
remotion/src/worlds.json    préréglages de mondes visuels (palette, étalonnage, lumière, murs, polices, sons), composables par épisode
remotion/src/scenes/        plans hors carte : bureau, diorama, mur de coupures (PeriodShot), silhouettes, kit 2.5D
remotion/src/overlays/      FIG, ransom, note, stamp, paper, archives (document, portrait, pièces, calendrier), décors (Sets)
remotion/src/tableaux/      scènes dessinées avec personnages
.claude/skills/vox-map-shorts/   le skill complet et ses références
docs/vox-map-shorts-writer/      le skill portable (claude.ai, autres dossiers) : python3 scripts/pack_skill.py
```

**Installation et usage (cloud, PC Windows, claude.ai) : `SETUP.md`.** Règles de travail : `CLAUDE.md` et le skill.

Épisodes : `000-demo-plans-epoque` (démo du moteur : monde 1940, les quatre familles de plans) ; `000-demo-boston-tea` (démo courte, anglais) ; série « Alger 1830 » (`001` à `004`, français, voix ElevenLabs).

Données : Natural Earth (domaine public), US Census (domaine public). Polices OFL / Apache. Sons générés.
