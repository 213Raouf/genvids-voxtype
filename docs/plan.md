# Plan d'attaque « Vox-map » et décisions

Plan donné par l'utilisateur (résumé) et ce qui a été fait.

| Phase | Demande | Réalisation |
|---|---|---|
| 1. Contrat de données | storyboard en beats cartographiques pilotés par les données | `storyboard.json` (places, regions, scènes : camera / fig / map / overlays, repères `@phrase`) → `episode.json` en frames absolues (`scripts/build_timeline.py`, `remotion/src/types.ts`) |
| 2. Moteur | d3-geo + TopoJSON local, caméra déterministe, @remotion/paths, papier, côtes multiples, grain, FIG, surligneur, ransom, icônes | `remotion/src/map/` (plaque projetée, caméra fly/glide/cut, canvas gravé, détail 110m/50m/10m), `overlays/`, `components/` (≈ 45 icônes SVG, sous-titres papier, texture) |
| 3. Skill et références | règles, Go/No-Go, beats, zones sûres, sons | `.claude/skills/vox-map-shorts/` (SKILL.md + 13 références), `scripts/check_episode.py` |
| 4. Pilotes | court ~30-40 s, long ~65 s | `episodes/000-demo-boston-tea` (court, 36,6 s). Le pilote long reste à faire sur un vrai sujet. |
| 5. Boucle de données | `_log.md` | `episodes/_log.md` |

## Décisions
- **Une carte continue** (pas une suite de plans) : la caméra ne coupe que si on le demande ; toutes les couches vivent en frames absolues.
- **Canvas pour le fond** (rapide, redessiné à chaque image), **SVG/HTML en espace écran** pour les annotations (taille constante
  au zoom), collages par-dessus, texture en multiply, sous-titres en dernier.
- **Graphismes « on twos »** (`stutter: 2`) et caméra fluide : le look Vox.
- **Des scènes animées pour raconter** (décembre 2026, épisode Nobel) : le récit se joue dans des lieux dessinés en couleur
  où des personnages agissent (plan `scene`, moteur `remotion/src/tableaux`) ; les documents et la carte ne servent que
  quand ils expliquent. Jamais de plans de papier sur fond blanc à la place d'une scène.
- **Hors-ligne et déterministe** : aucune tuile, aucune clé, données embarquées ; deux rendus donnent la même vidéo.
- **Rôles** : Claude fait la recherche, le script et le storyboard ; Gemini challenge (angle, script, plan, planches) ; l'utilisateur valide le script.
- **Pas de GPL** dans les données ; polices OFL/Apache ; sons procéduraux maison.
