# Format, angle et test Go/No-Go

## Deux formats (`"target"` du storyboard)
| | short | long |
|---|---|---|
| Durée | 25-45 s (idéal 30-40) | 61-85 s (monétisable : TikTok Creator Rewards exige ≥ 1 min) |
| Mots | 65-110 | 160-210 |
| Beats | 8-12 | 18-26 |
| Usage | une idée surprenante, un seul mouvement | une chaîne de 3-4 causes, deux ou trois mouvements |
`check_episode.py` bloque hors bornes (short ≤ 50 s ; long 61-92 s).

## Le test Go/No-Go (écrit dans review.md, section « Go/No-Go »)
Répondre honnêtement, avant d'écrire le script :
1. **Mouvement** : quelle chose se déplace, s'étend, se coupe ou se compare dans l'espace ? (une route, une frontière, une zone,
   une distance, une diffusion). S'il n'y en a pas : **NO-GO**.
2. **Nécessité** : sans la carte, le spectateur comprendrait-il aussi bien ? Si oui : **NO-GO** (proposer le format outlier-shorts).
3. **Lieux** : au moins 3 lieux distincts visités par la caméra (contrôlé), au moins une route / région / flèche (bloquant).
4. **Révélation spatiale** : un moment où la carte montre quelque chose que les mots seuls ne rendent pas (une distance absurde,
   un détour, deux zones qui se touchent).
Un NO-GO se dit à l'utilisateur avec une alternative d'angle.

## Angles qui marchent
- **Le contre-pied** : ce que tout le monde croit, puis ce que la carte montre (le thé de Boston est devenu *moins cher*).
- **Le détour** : pourquoi le chemin évident n'est pas pris (la route du Cap au lieu de la mer Rouge avant Suez).
- **La ligne absurde** : une frontière droite, une enclave, un territoire coupé en deux, et sa cause.
- **Le goulet** : tout passe par un point minuscule ; ce qui se passe quand il se ferme.
- **L'échelle** : comparer deux tailles ou deux distances en superposant.
Le hook (ligne 1) pose une tension concrète avec un chiffre ou un lieu ; la ligne 2-3 retourne l'attente (drop).
