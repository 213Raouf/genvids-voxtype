# 003-alger-1830-vingt-et-un-jours : Partie 3 — Vingt et un jours (25 mai – 5 juillet 1830)

**Statut** : script à valider (seule validation humaine). Série en 3 parties de ~1 min 30 (format reel), narration **en français**,
voix ElevenLabs à l'accent maghrébin (voir `episodes/_serie-alger-1830.md`). Cible `reel` (80-100 s).

## Angle
La prise d'Alger tient en 21 jours et suit à la lettre un plan d'espion vieux de 22 ans. Et la victoire qui devait sauver Charles X précipite sa chute, pendant que la France reste 132 ans.

## Go/No-Go (mouvement géographique)
- **GO** : c'est une campagne militaire, donc une route : Toulon -> Palma -> Sidi-Ferruch, puis la marche terrestre en arc par Staouéli et Sidi Khalef jusqu'au Fort l'Empereur, qui domine la ville. La caméra suit la flèche d'armée jour par jour.
- Lieux : Toulon, Palma, Sidi-Ferruch, Staouéli, Sidi Khalef, Fort l'Empereur, Casbah, Naples, Paris (≥ 6).
- Sans carte, on ne comprend pas pourquoi les Français débarquent à 20 km et prennent la ville par les hauteurs plutôt que par la mer.

## Script (voix)
1. Vingt et un jours. C'est le temps qu'il faut à la France pour prendre Alger, en 1830. *(hook, drop : 0.7 s de silence)*
2. Et à Paris, le roi Charles X compte sur cette victoire pour sauver son trône. *(bridge)*
3. Le 25 mai, la flotte quitte Toulon. Après une tempête, elle se regroupe à Palma, aux Baléares. *(context)*
4. Le 14 juin, l'armée débarque à Sidi-Ferruch, à une vingtaine de kilomètres d'Alger. *(setup)*
5. Exactement là où l'espion de Napoléon l'avait conseillé. *(punch)*
6. Le dey Hussein rassemble janissaires et contingents des provinces sur le plateau de Staouéli. *(setup)*
7. Le 19 juin, ils attaquent. En quelques heures, ils sont repoussés, et perdent leur camp. *(setup)*
8. Le 24 juin, à Sidi Khalef : nouvelle attaque, nouvelle retraite. *(list)*
9. Les Français marchent alors sur le Fort l'Empereur, qui garde Alger par le sud. *(turn)*
10. Le 4 juillet, avant l'aube, leurs canons ouvrent le feu. *(setup)*
11. Vers dix heures, le fort se tait. Ses défenseurs le font sauter, et se replient. *(reveal)*
12. Alger est à portée de canon. *(punch)*
13. Le 5 juillet 1830, le dey Hussein capitule, et part en exil à Naples. *(setup)*
14. Trois siècles de Régence s'arrêtent là. *(punch)*
15. Dans la Casbah, la France saisit le trésor du dey : au moins quarante-huit millions de francs. *(figure)*
16. Presque sept fois la dette de blé dont le dey n'a jamais touché un franc. *(reveal)*
17. À Paris, la victoire rassure Charles X. Il durcit le ton. *(turn)*
18. Fin juillet, Paris se soulève. En trois jours, le roi perd son trône. *(reveal)*
19. Alger devait le sauver. C'est lui qui tombe. La France, elle, restera cent trente-deux ans : jusqu'au 5 juillet 1962. *(close)*

251 mots, 1419 caractères ElevenLabs, ≈ 85-95 s selon le débit de la voix.

## Chaîne causale
Charles X compte sur la victoire -> départ, tempête, Palma -> débarquement à l'ouest (plan Boutin) -> **mais** le dey attaque à Staouéli -> repoussé, puis à Sidi Khalef -> **donc** marche sur le Fort l'Empereur -> le fort tombe -> **donc** Alger est à portée -> capitulation, exil -> trésor saisi (≈ 7 fois la dette) -> la victoire enhardit le roi -> **mais** Paris se soulève -> le roi tombe ; la France reste 132 ans.

## Chiffres dits = chiffres à l'écran
« vingt et un jours » (21 JOURS) ; 1830 ; 25 MAI, 14 JUIN, 19 JUIN, 24 JUIN, 4 JUILLET, 5 JUILLET 1830 (FIG) ; « une vingtaine de kilomètres » (≈ 20 km) ; « au moins quarante-huit millions de francs » (48 000 000 F) ; « presque sept fois » (×7) ; « cent trente-deux ans » (132 ANS) ; 5 JUILLET 1962 (FIG).

## Plan de carte (prévu, calé sur la voix après génération)
- Frame 0 : la côte d'Alger, « 21 JOURS » en lettres découpées, tampon PARTIE 3 ; un médaillon Charles X à Paris.
- Route Toulon -> Palma (icône tempête) -> Sidi-Ferruch, navires sur la route.
- Zoom sur la presqu'île : la flèche d'armée débarque, rappel du tracé Boutin en pointillés.
- Camp du dey peint sur le plateau de Staouéli ; flèches d'attaque repoussées (19 juin), puis Sidi Khalef (24 juin).
- Flèche d'armée qui grimpe vers le Fort l'Empereur ; cercle de portée de canon sur la Casbah après l'explosion.
- Tampon CAPITULATION 5 JUILLET 1830 ; route d'exil vers Naples ; la Régence s'efface.
- Casbah : compteur 48 000 000 F, puis ×7 à côté du 7 000 000 de la partie 1.
- Vol vers Paris : FIG 27-29 JUILLET 1830, tampon « le roi tombe » ; retour sur Alger, 132 ANS, FIG 5 JUILLET 1962.

## Points sensibles (sourcés dans facts.json)
- Dates contestées données au mois près (coup d'éventail : 29 ou 30 avril 1827).
- Aucun mot juridique ; les responsabilités discutées (qui a ordonné le tir sur La Provence, montant du trésor) sont formulées sans trancher.
