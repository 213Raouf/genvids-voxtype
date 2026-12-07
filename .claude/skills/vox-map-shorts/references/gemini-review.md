# Second avis Gemini

`python3 scripts/gemini_review.py <slug> angle|script|plan|stills` — au moment le moins cher de chaque étape, jamais en pilote :
Claude lit l'avis, garde ce qui est juste et vérifiable, ignore le reste, et le dit dans review.md ou le journal.
| Rôle | Quand | Gemini reçoit |
|---|---|---|
| angle | après la recherche | review.md (angle, Go/No-Go) + facts.json |
| script | avant la validation humaine, avant la voix | narration.txt, delivery.json, facts.json |
| plan | storyboard monté sur la voix, rien de rendu | le plan scène par scène (caméra, couches, collages, sons) + mots minutés |
| stills | après qa_stills.py, avant le rendu complet | les planches + ce qui est dit à chaque image |
`--dry` écrit le prompt sans rien appeler. Réponse dans `episodes/<slug>/gemini/<rôle>.md` (items BLOCKER/SHOULD/IDEA + coût).
Clé : `GEMINI_API_KEY` dans `.env` (PC) ; en cloud, secret réseau de l'environnement pour `generativelanguage.googleapis.com`
(en-tête `x-goog-api-key`). Modèle Flash le plus récent disponible, choisi automatiquement ; `--probe` liste les modèles.
