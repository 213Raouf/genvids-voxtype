---
name: vox-map-shorts
description: Produire un Short / TikTok vertical (anglais) d'explication sur CARTE animée façon Vox ("vox-map") — une seule carte gravée papier et encre où la caméra voyage, routes tracées, régions surlignées, cartes FIG., chiffres en lettres découpées — à partir d'un sujet donné par l'utilisateur. Recherche web sourcée (étape clé), test Go/No-Go du mouvement géographique, script à valider, voix (ElevenLabs ou locale gratuite au choix), storyboard monté sur la voix, contrôles automatiques, MP4. Publication uniquement sur demande.
---

# Vox-map shorts

Une vidéo = **une carte continue** sur laquelle la caméra se déplace au rythme de la voix. Chaque phrase du script fait faire
quelque chose à la carte : voler vers un lieu, tracer une route, peindre une région, poser un chiffre. Le spectateur comprend
l'histoire *parce qu'il voit où les choses se passent*.

L'utilisateur parle français ; scripts et vidéos sont en anglais. **Une seule validation humaine : le script** (`review.md`).

## Déroulé (dans cet ordre)

1. **Recherche** (étape clé, `references/research-protocol.md`) : sources primaires et encyclopédiques sur le web, croisées,
   tout chiffre ou fait dans `episodes/<slug>/facts.json` avec ses URLs. Lieux avec coordonnées vérifiées. Aucun fait inventé.
2. **Angle et Go/No-Go** (`references/format-and-angle.md`) : la carte est-elle le moteur de l'histoire ? Si non, on le dit à
   l'utilisateur et on propose un autre angle ou on renvoie vers le format `outlier-shorts` (repo genvids). Choisir `target` :
   `short` (25-45 s, 65-110 mots) ou `long` (61-85 s, 160-210 mots, monétisable).
   Facultatif : `python3 scripts/gemini_review.py <slug> angle`.
3. **Script pour l'oreille** (`references/script-beats.md`) : `narration.txt`, une ligne = un beat = une action de carte.
   `delivery.json` (rôles, drop après le hook). `review.md` : angle, Go/No-Go, script numéroté, chaîne causale, chiffres.
   Facultatif : `gemini_review.py <slug> script`. **Puis faire valider `review.md` par l'utilisateur.**
4. **Voix** juste après la validation (`references/voice.md`) : demander A (ElevenLabs, payant) ou B (Kokoro `am_michael`, gratuit,
   choix habituel). Aperçu gratuit sans voix : `python3 scripts/tts.py <slug> --dry` (voix muette, minutage estimé).
5. **Carte des temps** : `python3 scripts/beats.py <slug> --words`.
6. **Storyboard sur la voix** (`references/storyboard-schema.md`, `references/visual-grammar.md`, `references/geo-data.md`) :
   `storyboard.json` = places, regions, et une scène par ligne avec `camera`, `fig`, `map`, `overlays`, calés sur les mots (`@phrase`).
7. **Contrôles** : `python3 scripts/produce.py <slug> --stills` (build_timeline + check_episode + planches). Lire les planches
   `episodes/<slug>/build/qa/sheet_*.jpg` et corriger (`references/qa-checklist.md`). Facultatif : `gemini_review.py <slug> plan`
   (avant les planches) et `stills` (après).
8. **Rendu** : `python3 scripts/produce.py <slug>` en arrière-plan (~1 s par image en cloud, ~10-20 min pour 60 s).
9. **Journal** : une entrée dans `episodes/_log.md` (ce qui a marché, ce qui a coûté, chiffres de la vidéo quand ils arrivent).
10. **Publication** seulement si l'utilisateur la demande (`references/publishing.md`).

## Règles non négociables

- **Faits** : tout nombre dit ou écrit est dans `facts.json` avec une source. Les frontières historiques approximatives sont
  dites approximatives (note dans `facts.json` → `visual_notes`). Mots juridiques (thief, fraud…) seulement si condamnation.
- **Chiffres à l'écran = chiffres dits**, et un chiffre (`ransom`, compteur) atterrit au plus tard à la fin du nombre prononcé (`landAt`).
- **Une ligne = une idée = un beat de carte.** Jamais plus de ~4 s sans mouvement de caméra ni nouvel élément (contrôlé).
- **La carte est un connecteur, pas un décor permanent** : alterner les familles de plans, jamais deux fois la même de
  suite ni plus de ~9 s (contrôlé, `[montage]`) : carte (à plat / inclinée `tilt`), archive (`document` surligné, `portrait`),
  objet ou donnée (`macro`, `coins`, `calendar`), scène incarnée (`tableau`). Séquence type : carte 3 s → archive 3 s →
  scène 4 s → gros plan 2 s → carte inclinée 3 s. Un chiffre devient matière (pièces, calendrier) plutôt qu'un nombre seul.
  Transitions physiques entre lieux ou époques : `wipe` (déchirure), tampon (secousse), iris de `tableau` (`origin`).
  Tout plan bouge un peu (poussée lente, flottement) ; un document dessiné porte « RECONSTITUTION ».
- **La caméra montre ce que la voix dit, au moment où elle le dit** (`when: "@mot"`), jamais l'idée précédente.
- **Lisibilité téléphone** : une FIG à la fois, 3 collages max en plus, les vieilles annotations partent (`until`).
  Zones sûres 1080x1920 : rien d'important au-dessus de 190 px ni sous 1190 px (sous-titres à 1250), marge droite 140 px.
- **Rien de nouveau dans les 15 dernières secondes** ; la dernière ligne boucle vers la première.
- **Clarté** : qui fait quoi, où, quand, combien ; pas de pronom ambigu ; dates à l'écran (FIG).
- Ne pas modifier `remotion/src/` pour un épisode normal : tout passe par `storyboard.json`. Exceptions prévues : une icône
  manquante (`components/icons.tsx`), une région GeoJSON tracée à la main (fichier de l'épisode), un nouveau type de couche.

## Outils et fichiers

| Étape | Commande |
|---|---|
| Voix muette (aperçu) | `python3 scripts/tts.py <slug> --dry` |
| Voix locale B | `bash scripts/setup_local_tts.sh` puis `python3 scripts/tts_local.py <slug> --engine kokoro --voice am_michael --speed 1.1 --target <s>` |
| Voix A (connecteur ElevenLabs) | `python3 scripts/tts.py <slug> --print` puis import : `references/voice.md` |
| Temps des mots | `python3 scripts/beats.py <slug> --words` |
| Compiler + contrôler + planches | `python3 scripts/produce.py <slug> --stills` |
| Images précises | `python3 scripts/qa_stills.py <slug> 0 240 610` |
| Rendu final | `python3 scripts/produce.py <slug>` (arrière-plan) |
| Second avis | `python3 scripts/gemini_review.py <slug> angle|script|plan|stills` |
| Avant publication | `python3 scripts/publish_check.py <slug> --trim` |

Épisode modèle : `episodes/000-demo-boston-tea/` (court, 10 beats, toutes les briques).

## Références
- `references/format-and-angle.md` : formats, test Go/No-Go, angles qui marchent sur carte.
- `references/research-protocol.md` : recherche web, sources, `facts.json`, coordonnées.
- `references/script-beats.md` : écrire pour l'oreille, beat = action de carte, `delivery.json`.
- `references/storyboard-schema.md` : le format complet de `storyboard.json`.
- `references/visual-grammar.md` : le style « Engraved Paper & Ink », quelle brique pour quel sens.
- `references/geo-data.md` : données géographiques, noms, régions historiques, projections, licences.
- `references/voice.md`, `references/sound-design.md` : voix A/B, bruitages, nappe, drop.
- `references/qa-checklist.md` : ce que vérifient `check_episode.py` et l'œil sur les planches.
- `references/gemini-review.md`, `references/publishing.md`, `references/cloud-session.md`.
