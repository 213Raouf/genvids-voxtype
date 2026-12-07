# 002-alger-1830-le-blocus : Partie 2 — Trois ans de blocus (juin 1827 – mai 1830)

**Statut** : script à valider (seule validation humaine). Série en 3 parties de ~1 min 30 (format reel), narration **en français**,
voix ElevenLabs à l'accent maghrébin (voir `episodes/_serie-alger-1830.md`). Cible `reel` (80-100 s).

## Angle
Le blocus devait faire plier le dey en quelques semaines ; il dure trois ans et échoue. Ce qui déclenche l'invasion n'est pas Alger mais Paris : un roi impopulaire qui cherche une victoire, et un vieux plan d'espion de Napoléon.

## Go/No-Go (mouvement géographique)
- **GO** : la carte porte trois mouvements. La ligne de blocus devant Alger (et les bateaux qui la traversent la nuit), l'aller-retour de La Provence dans la baie sous les tirs, puis le basculement vers Paris et le plan de 1808 qui dessine Sidi-Ferruch, enfin la flotte qui se masse à Toulon.
- Lieux : baie d'Alger, Marseille, La Calle, Paris, Sidi-Ferruch, Toulon (≥ 5).
- Sans carte, on ne voit ni pourquoi le blocus fuit (la côte est longue) ni pourquoi Boutin choisit l'ouest (contourner les batteries du port).

## Script (voix)
1. Trois ans de blocus. Un navire sous drapeau blanc, pris pour cible. Et un roi qui a besoin d'une victoire. *(hook, drop : 0.7 s de silence)*
2. Juin 1827. Des navires de guerre français bloquent Alger, jour et nuit. *(context)*
3. Objectif : forcer le dey à s'excuser. *(setup)*
4. Mais la côte est longue : la nuit, les petits bateaux d'Alger passent quand même. *(turn)*
5. Et le blocus coûte cher, surtout aux marchands français. *(setup)*
6. Le dey réplique : il fait détruire les comptoirs français de La Calle. *(setup)*
7. Deux ans passent. Personne ne cède. *(punch)*
8. Été 1829 : Paris envoie le vaisseau La Provence négocier, sous drapeau blanc. *(turn)*
9. Le dey refuse tout. *(punch)*
10. Le 3 août, quand La Provence repart, les canons du port ouvrent le feu. *(reveal)*
11. Plus de quatre-vingts tirs. Aucun blessé. Mais pour Paris, c'est la guerre. *(punch)*
12. Car Charles X a un autre problème : il est impopulaire, et les députés libéraux lui tiennent tête. *(bridge)*
13. Son ministre, Polignac, voit dans Alger une solution : une victoire rapide, pour redorer la couronne. *(reveal)*
14. L'armée ressort un vieux dossier : en 1808, un espion de Napoléon, Boutin, avait repéré la côte. *(turn)*
15. Son conseil : ne pas attaquer le port de front, mais débarquer à l'ouest, à Sidi-Ferruch. *(setup)*
16. Au printemps 1830, la flotte se rassemble à Toulon : cent trois navires de guerre, et trente-sept mille soldats. *(figure)*
17. Le 25 mai, elle lève l'ancre. *(setup)*
18. Trois ans de blocus n'ont rien donné. Cette fois, la France n'envoie plus des navires : elle envoie une armée. *(close)*

237 mots, 1350 caractères ElevenLabs, ≈ 85-95 s selon le débit de la voix.

## Chaîne causale
Blocus pour forcer des excuses -> **mais** la côte fuit, le blocus coûte -> le dey réplique (La Calle) -> impasse -> 1829 : dernière négociation, **refus** -> La Provence visée au canon -> **donc** la guerre -> **car** Charles X, impopulaire, veut une victoire -> plan Boutin de 1808 : débarquer à Sidi-Ferruch -> flotte à Toulon -> départ.

## Chiffres dits = chiffres à l'écran
« trois ans » ; 1827, 1829, 1808, 1830 (FIG) ; 3 AOÛT (FIG) ; « plus de quatre-vingts tirs » (80+ en lettres découpées) ; « cent trois navires de guerre » (103) ; « trente-sept mille soldats » (37 000) ; 25 MAI (FIG).

## Plan de carte (prévu, calé sur la voix après génération)
- Frame 0 : la baie d'Alger, la ligne de blocus déjà posée, « 3 ANS » en lettres découpées, tampon PARTIE 2.
- Navires qui patrouillent ; petites barques qui passent de nuit (traits pointillés).
- Route Marseille -> Alger barrée ; La Calle à l'est, tampon « comptoirs détruits ».
- La Provence entre dans la baie (drapeau blanc), tampon REFUS, puis rafale de tirs à la sortie, compteur 80+.
- Vol vers Paris : Charles X (collage), note « impopulaire » ; flèche Paris -> Alger « une victoire rapide ».
- Carte de 1808 (papier jauni) : tracé de Boutin, flèche vers Sidi-Ferruch ; puis Toulon, navires qui s'accumulent, 103 et 37 000.
- Fin : la flotte lève l'ancre, retour plein cadre sur la ligne de blocus qui s'efface.

## Points sensibles (sourcés dans facts.json)
- Dates contestées données au mois près (coup d'éventail : 29 ou 30 avril 1827).
- Aucun mot juridique ; les responsabilités discutées (qui a ordonné le tir sur La Provence, montant du trésor) sont formulées sans trancher.
