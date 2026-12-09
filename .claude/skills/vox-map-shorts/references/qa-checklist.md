# Contrôles qualité

## Automatiques : `python3 scripts/check_episode.py <slug>` (lancé par produce.py)
Erreurs (bloquent le rendu) :
- `facts.json` manquant, fait sans source, mot juridique sans condamnation, formule interdite.
- Épisode avec `world` : `surprise` (le fait « je ne savais pas ça ») ou `bridge` (le pont avec aujourd'hui) absent de facts.json.
- `[fond vide]` : une image sans carte ni plan plein cadre (épisode sans scène de carte).
- Durée hors bornes de la cible (short 25-50 s, long 61-92 s).
- Plus de 4 s sans mouvement de caméra ni nouvel élément.
- Des scènes de carte sans aucune route / région / flèche / ligne / zone (carte décorative).
- Chiffre `ransom` sans `landAt`, ou qui atterrit après la fin du nombre dit (l'unité monétaire compte : « three pence »).
- Deux FIG en même temps ; un `pos` en px hors de la zone sûre.
- (build_timeline) `say` ≠ narration.txt mot pour mot, lieu ou région inconnus, phrase `@...` introuvable, scène de carte sans
  clé de caméra, `world` (base ou clé) ou `shot.type` inconnus.
Avertissements : pas de monde visuel (`[monde]`), carte au-delà de ~60 % de la durée avec un monde (`[carte]`),
moins de deux familles de plans dans un long ou un reel, accroche (première ligne) de plus de ~4 s, deux plans de même famille
de suite ou plus de ~9 s dans une famille (`[montage]`), chiffre absent de facts.json, durée hors idéal, voix qui ne commence pas à 0 s, statique > 3,2 s, moins d'un
mouvement de caméra toutes les ~9 s, moins de 3 lieux, rien à la frame 0, nouveau lieu (> 300 km des autres) dans les 15 dernières
secondes, trop d'éléments à l'écran, impacts hors mots, grappes de bruitages, voix sans silences, Go/No-Go absent de review.md.

## À l'œil : planches `episodes/<slug>/build/qa/sheet_*.jpg` (qa_stills.py)
Pour chaque image, comparer avec les mots dits à ce moment (heure sous l'étiquette) :
- [ ] Le plan montre ce que dit la voix (le document, le lieu, la pièce du mur, ou la carte quand c'est l'espace).
- [ ] Zéro fond vide : chaque image a une matière, une lumière et trois plans (fond flou, plan éclairé, premier plan).
- [ ] Le monde du sujet se voit et s'entend : lumière, matières, costumes, accessoires, polices, grain ; ambiance de pièce ou de
  plan. Il colle à CE sujet (pas un vieux papier par défaut).
- [ ] Le surligneur et le rouge restent lisibles malgré l'étalonnage du monde.
- [ ] Documents et photos dessinés marqués RECONSTITUTION ; aucun vrai nom de journal inventé (`paper`), aucun visage réel.
- [ ] Aucun texte coupé, aucune étiquette sous une icône ou sous la FIG, rien sous les sous-titres.
- [ ] Scènes animées : visages et objets clés au-dessus de la bande des sous-titres (≈ 1250-1350 px) sur chaque image,
  premier cadre de chaque scène compris (sinon resserrer la boîte ou agrandir le dessin vers le bas).
- [ ] Le chiffre affiché est celui qui est dit (et il est déjà posé).
- [ ] Les régions ont la bonne forme (pas de mer remplie, pas de pays manquant).
- [ ] La route suit un trajet plausible (pas à travers les continents pour un navire).
- [ ] Pas plus de 3 collages + la FIG ; les anciennes annotations sont parties.
- [ ] Frame 0 : le paradoxe est déjà à l'écran (document, chiffre, titre ou lieu + FIG).
- [ ] Dernière image : rime avec la première (boucle).
Corriger dans `storyboard.json`, relancer `produce.py <slug> --stills`, ou `qa_stills.py <slug> <frames>` pour quelques images.
