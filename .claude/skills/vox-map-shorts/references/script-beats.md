# Script : écrire pour l'oreille, une ligne = un beat de carte

## Règles
- `narration.txt` : une phrase par ligne. Chaque ligne déclenche **une** action de carte (vol, route, région, chiffre).
  Si une ligne ne fait rien bouger, la fusionner ou la couper.
- Le lieu est **dit** : « from China to London », pas « from there ». Le spectateur doit pouvoir pointer la carte.
- Le pourquoi avant le comment ; chaque ligne est une cause, un obstacle ou une réponse (« So... », « But... », « The catch: ... »).
- Une idée majeure par ligne ; chiffres ronds et dits comme ils s'affichent (« 342 chests » écrit 342 dans le script).
- Hook (ligne 1) : lieu + chiffre + tension. Lignes 2-3 : le retournement, suivi d'un **drop** (silence franc).
- Fin : la dernière ligne boucle vers la première (même lieu, même objet), sans nouveau cas dans les 15 dernières secondes.
- Pas de « in this video », « let's dive in », « subscribe »... (contrôlé).

## delivery.json (jeu par ligne)
```json
{"lines": {"1": {"beat": "hook"}, "3": {"beat": "punch", "drop": {"silence": 0.6}}, "7": {"beat": "reveal"}}}
```
Rôles : hook, setup, turn, reveal, punch, breath, list, context, bridge, figure, close (vitesse, gain, pauses : `scripts/common.py`).
Le `drop` ajoute inspiration + impact + coupure de la nappe à la fin de la ligne. Un drop par vidéo courte, deux max en long.

## review.md (la seule validation humaine)
Sections : Angle, **Go/No-Go**, Script numéroté (rôles), Chaîne causale (donc / mais), Chiffres dits = chiffres à l'écran,
Sources principales. Écrit en français, script dans la langue de la vidéo (anglais par défaut).
