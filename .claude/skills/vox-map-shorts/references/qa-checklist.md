# Contrôles qualité

## Automatiques : `python3 scripts/check_episode.py <slug>` (lancé par produce.py)
Erreurs (bloquent le rendu) :
- `facts.json` manquant, fait sans source, mot juridique sans condamnation, formule interdite.
- Durée hors bornes de la cible (short 25-50 s, long 61-92 s).
- Plus de 4 s sans mouvement de caméra ni nouvel élément.
- Aucune route / région / flèche / ligne / zone (NO-GO cartographique).
- Chiffre `ransom` sans `landAt`, ou qui atterrit après la fin du nombre dit (l'unité monétaire compte : « three pence »).
- Deux FIG en même temps ; un `pos` en px hors de la zone sûre.
- (build_timeline) `say` ≠ narration.txt mot pour mot, lieu ou région inconnus, phrase `@...` introuvable, pas de caméra à la frame 0.
Avertissements : chiffre absent de facts.json, durée hors idéal, voix qui ne commence pas à 0 s, statique > 3,2 s, moins d'un
mouvement de caméra toutes les ~9 s, moins de 3 lieux, rien à la frame 0, nouveau lieu (> 300 km des autres) dans les 15 dernières
secondes, trop d'éléments à l'écran, impacts hors mots, grappes de bruitages, voix sans silences, Go/No-Go absent de review.md.

## À l'œil : planches `episodes/<slug>/build/qa/sheet_*.jpg` (qa_stills.py)
Pour chaque image, comparer avec les mots dits à ce moment (heure sous l'étiquette) :
- [ ] La caméra montre le lieu dont parle la voix.
- [ ] Aucun texte coupé, aucune étiquette sous une icône ou sous la FIG, rien sous les sous-titres.
- [ ] Le chiffre affiché est celui qui est dit (et il est déjà posé).
- [ ] Les régions ont la bonne forme (pas de mer remplie, pas de pays manquant).
- [ ] La route suit un trajet plausible (pas à travers les continents pour un navire).
- [ ] Pas plus de 3 collages + la FIG ; les anciennes annotations sont parties.
- [ ] Frame 0 : on comprend déjà le sujet (lieu + FIG ou chiffre).
- [ ] Dernière image : rime avec la première (boucle).
Corriger dans `storyboard.json`, relancer `produce.py <slug> --stills`, ou `qa_stills.py <slug> <frames>` pour quelques images.
