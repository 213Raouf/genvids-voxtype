# 001-alger-1830-dette-du-ble : Partie 1 — La dette du blé (années 1790 – juin 1827)

**Statut** : script à valider (seule validation humaine). Série en 3 parties de ~1 min 30 (format reel), narration **en français**,
voix ElevenLabs à l'accent maghrébin (voir `episodes/_serie-alger-1830.md`). Cible `reel` (80-100 s).

## Angle
La conquête de l'Algérie ne commence pas par une guerre mais par une facture : du blé vendu à crédit à la France révolutionnaire, avancé par le dey, jamais remboursé au dey. Le « coup d'éventail » n'est que l'étincelle.

## Go/No-Go (mouvement géographique)
- **GO** : l'histoire est un aller-retour à travers la Méditerranée. Le blé part d'Alger vers la France (route tracée, navires), l'argent devait revenir (route en pointillés qui s'arrête à Paris), puis la caméra revient à la Casbah pour l'insulte, et la flotte ferme le port (ligne de blocus).
- Lieux visités : Alger, Istanbul (rattachement ottoman), Marseille / France, Paris, la Casbah, la baie d'Alger (≥ 5).
- Sans carte, on perd la distance entre celui qui avance l'argent (Alger) et celui qui le garde (Paris).

## Script (voix)
1. Une dette de blé. Un coup d'éventail. Et cent trente-deux ans de colonisation. *(hook, drop : 0.7 s de silence)*
2. Tout commence à Alger, à la fin du dix-huitième siècle. *(context)*
3. C'est la capitale d'une Régence de l'Empire ottoman, qui se gouverne seule. *(context)*
4. Son chef, élu par la milice des janissaires, s'appelle le dey. *(setup)*
5. En face, la France révolutionnaire est en guerre contre l'Europe. Ses armées ont faim. *(turn)*
6. Deux familles de marchands d'Alger, les Bacri et les Busnach, vendent du blé à la France, à crédit. *(setup)*
7. Et c'est le dey lui-même qui leur avance l'argent. *(punch)*
8. La France promet de payer. Puis repousse, encore et encore. *(list)*
9. Vingt ans plus tard, la facture atteint près de quatorze millions de francs. *(figure)*
10. Paris la coupe en deux : sept millions, votés en 1820. *(figure)*
11. Mais l'argent va aux marchands, et à leurs créanciers. *(turn)*
12. Le dey, qui avait avancé les fonds, ne touche rien. *(reveal)*
13. Avril 1827. Le dey Hussein reçoit le consul de France, Pierre Deval. *(turn)*
14. Il réclame son argent, et une réponse du roi à ses lettres. *(setup)*
15. Le consul répond que le roi ne peut pas lui répondre. *(setup)*
16. Furieux, le dey le frappe avec son chasse-mouches : c'est le coup d'éventail. *(reveal)*
17. Pour Paris, c'est une insulte au roi. La France exige des excuses publiques. *(setup)*
18. Le dey refuse. *(punch)*
19. En juin 1827, la flotte française ferme le port d'Alger : c'est le blocus. *(setup)*
20. Une dette de blé. Un coup d'éventail. Il ne manque plus que la flotte. *(close)*

232 mots, 1309 caractères ElevenLabs, ≈ 85-95 s selon le débit de la voix.

## Chaîne causale
Régence autonome, le dey élu -> la France en guerre a faim -> **donc** Bacri et Busnach lui vendent du blé, avec l'argent du dey -> **mais** Paris repousse le paiement -> 1820 : 7 millions payés... aux marchands et à leurs créanciers -> **donc** le dey n'a rien -> avril 1827 : il réclame, le consul refuse -> le coup d'éventail -> Paris exige des excuses -> **refus** -> **donc** blocus.

## Chiffres dits = chiffres à l'écran
1820, 1827 (FIG) ; « cent trente-deux ans » (lettres découpées 132 ANS) ; « près de quatorze millions de francs » (≈ 14 000 000 F) ; « sept millions » (7 000 000 F) ; AVRIL 1827 et JUIN 1827 (FIG).

## Plan de carte (prévu, calé sur la voix après génération)
- Frame 0 : la Méditerranée gravée, Alger au centre, « 132 ANS » en lettres découpées, tampon PARTIE 1.
- La Régence peinte (ocre hachuré, contours de 1795, dits approximatifs), fil fin vers Istanbul.
- Route du blé Alger -> Marseille avec navires ; flèche de pièces du dey vers les marchands.
- Compteur de la dette qui grimpe (années qui défilent), coupé en deux : 14 -> 7 millions, la route de l'argent s'arrête à Paris (tampon « 0 F » sur Alger).
- Zoom Casbah : FIG « AVRIL 1827 », icône chasse-mouches, note au feutre « coup d'éventail ».
- Flèche Paris -> Alger « excuses ? », tampon REFUS, ligne de navires qui ferme la baie (FIG « JUIN 1827 »).

## Points sensibles (sourcés dans facts.json)
- Dates contestées données au mois près (coup d'éventail : 29 ou 30 avril 1827).
- Aucun mot juridique ; les responsabilités discutées (qui a ordonné le tir sur La Provence, montant du trésor) sont formulées sans trancher.
