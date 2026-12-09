# Script : écrire pour l'oreille, une ligne = un beat d'image

## Règles
- `narration.txt` : une phrase par ligne. Chaque ligne déclenche **une** action d'image (un vol de carte, une route, une
  ligne surlignée, un tampon, une coupure épinglée, un passant qui entre, une coupe vers un autre plan).
  Si une ligne ne fait rien bouger, la fusionner ou la couper.
- **Le paradoxe d'abord** (ligne 1, ≤ 3 s) : une conséquence absurde ou un contraste choc. Jamais une date seule ni un contexte
  lent (« In 1888... » n'est permis que si la même phrase porte le contraste). Lignes 2-3 : l'ancrage dans le monde du sujet (qui, où, quand)
  et le retournement, suivi d'un **drop** (silence franc).
- **La chaîne mais / donc** : chaque ligne répond à la micro-question que la précédente a laissée (« Pourquoi ? », « Et alors ? »,
  « Comment ? ») et en ouvre une autre. Chaque transition est une cause, un obstacle ou une réponse (« So... », « But... »,
  « The catch: ... »). Le spectateur doit se dire « attends, c'est vraiment à cause de ça ? ».
- Le fait « je ne savais pas ça » (`facts.json` → `surprise`) est dit en clair, sur un plan qui le montre (la ligne surlignée,
  la coupure épinglée), précédé d'un silence (`delivery.json`).
- Le lieu et l'époque sont **dits** : « in a Paris print shop, 1888 », pas « there ». Le spectateur doit pouvoir les pointer.
- Une idée majeure par ligne ; chiffres ronds et dits comme ils s'affichent (« 342 chests » écrit 342 dans le script).
- **La résonance** (dernières lignes) : le pont avec aujourd'hui (`facts.json` → `bridge`), qui revient à l'objet du paradoxe ;
  rien de nouveau (personne, lieu, chiffre) dans les 15 dernières secondes ; la dernière ligne boucle vers la première.
- Pas de « in this video », « let's dive in », « subscribe »... (contrôlé).

## delivery.json (jeu par ligne)
```json
{"lines": {"1": {"beat": "hook"}, "3": {"beat": "punch", "drop": {"silence": 0.6}}, "7": {"beat": "reveal"}}}
```
Rôles : hook, setup, turn, reveal, punch, breath, list, context, bridge, figure, close (vitesse, gain, pauses : `scripts/common.py`).
Le `drop` ajoute inspiration + impact + coupure de la nappe à la fin de la ligne. Un drop par vidéo courte, deux max en long.

## review.md (la seule validation humaine)
Sections : Angle (le paradoxe en une phrase), **Go/No-Go** (histoire + lignes qui ont besoin de la carte), Fait surprenant,
Pont avec aujourd'hui, Monde visuel (ambiance, lieu, lumière, sons, et le `world` composé), Script numéroté (rôles), Chaîne causale (donc / mais), Plan de plans
(une famille par ligne : bureau, diorama, mur, carte, scène), Chiffres dits = chiffres à l'écran, Sources principales.
Écrit en français, script dans la langue de la vidéo (anglais par défaut).
