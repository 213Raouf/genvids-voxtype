# Série « Alger 1830 » : de la dette du blé à la prise d'Alger

Narration en français, voix ElevenLabs à l'accent maghrébin, carte gravée papier et encre (format vox-map).
Trois reels verticaux d'environ 1 min 30, puis une version YouTube intégrale qui les enchaîne.

## Découpage

- **Partie 1 — La dette du blé** (années 1790 → juin 1827) : `001-alger-1830-dette-du-ble`, 232 mots, 1309 caractères.
- **Partie 2 — Trois ans de blocus** (juin 1827 → 25 mai 1830) : `002-alger-1830-le-blocus`, 237 mots, 1350 caractères.
- **Partie 3 — Vingt et un jours** (25 mai → 5 juillet 1830, puis la chute de Charles X) : `003-alger-1830-vingt-et-un-jours`, 251 mots, 1419 caractères.

Chaque partie s'ouvre sur un triplet (« Une dette de blé. Un coup d'éventail. Et cent trente-deux ans de colonisation. »)
et se termine en bouclant dessus ; la partie 3 referme la série sur la même date : 5 juillet 1830, 5 juillet 1962.

## Voix proposée
- **Abu Muneeb** (`jpofSqItAIlT4TLP5CrK`) : homme, d'âge mûr, accent algérien, voix de narration calme (bibliothèque ElevenLabs,
  langues déclarées dont le français). Écoute : https://storage.googleapis.com/eleven-public-prod/database/user/E1FEAdV90xcgZ51ok2DC0mrzBBX2/voices/jpofSqItAIlT4TLP5CrK/1469b7fc-8587-4094-8551-830e1e8ccf5d.mp3
- Autre candidat : **Achraf** (`NVRXBDmA6I8ZAldiUWuB`), algérien, orienté darija.
- Aucune voix de la bibliothèque n'est étiquetée « français, accent maghrébin » : l'accent viendra d'une voix algérienne lisant
  du français (modèle `eleven_multilingual_v2`). Les extraits d'écoute sont probablement en arabe.

## Quota ElevenLabs (compte gratuit)
- Parties 1 et 2 générées le 7 décembre 2026. Restant ce mois-ci : ≈ 381 caractères. Réinitialisation : 18 décembre 2026.
- La partie 3 demande 1 419 caractères : elle attend le 18 décembre, ou passe tout de suite avec une offre payante.
  Envoyer « Charles dix » dans le texte de la génération (« Charles X » reste dans `narration.txt`).
- La version YouTube réutilise les trois voix : aucun caractère en plus.

## Version YouTube intégrale
- Les trois voix et leurs alignements bout à bout (≈ 4 min 40), une seule carte continue au format 16:9 (1920x1080),
  chapitres « La dette du blé / Trois ans de blocus / Vingt et un jours ». Carton « PARTIE II / III » dans un blanc de
  2,4 s, puis le triplet d'ouverture de la partie.
- Assemblage : `python3 scripts/combine.py 004-alger-1830-integrale 001-alger-1830-dette-du-ble 002-alger-1830-le-blocus
  003-alger-1830-vingt-et-un-jours --chapters "La dette du blé|Trois ans de blocus|Vingt et un jours"`, retouches 16:9 dans
  `episodes/004-alger-1830-integrale/patch.json` (déjà faites pour les parties 1 et 2), horodatages dans `chapters.txt`.
- Aperçu avec les parties 1 et 2 (3 min 05) en attendant la voix de la partie 3.
- Rendu ≈ 1 s par image dans le cloud : ≈ 45 min par reel, ≈ 2 h 15 pour l'intégrale (en arrière-plan).

## Pipeline adapté au français
- `check_episode.py` : cible `reel` (75-100 s), nombres en toutes lettres français (« quatre-vingts » = 80, « cent trois » = 103),
  formules interdites et mots juridiques en français (`"lang": "fr"`).
- Alignement et sous-titres : accents et « : » isolés gérés ; `map.lang = "fr"` pour les noms des mers et le cartouche.
- `scripts/voice_pauses.py` : ajoute après coup le drop et les silences de `delivery.json` à une voix ElevenLabs.

## Partie 1 — La dette du blé

1. Une dette de blé. Un coup d'éventail. Et cent trente-deux ans de colonisation.
2. Tout commence à Alger, à la fin du dix-huitième siècle.
3. C'est la capitale d'une Régence de l'Empire ottoman, qui se gouverne seule.
4. Son chef, élu par la milice des janissaires, s'appelle le dey.
5. En face, la France révolutionnaire est en guerre contre l'Europe. Ses armées ont faim.
6. Deux familles de marchands d'Alger, les Bacri et les Busnach, vendent du blé à la France, à crédit.
7. Et c'est le dey lui-même qui leur avance l'argent.
8. La France promet de payer. Puis repousse, encore et encore.
9. Vingt ans plus tard, la facture atteint près de quatorze millions de francs.
10. Paris la coupe en deux : sept millions, votés en 1820.
11. Mais l'argent va aux marchands, et à leurs créanciers.
12. Le dey, qui avait avancé les fonds, ne touche rien.
13. Avril 1827. Le dey Hussein reçoit le consul de France, Pierre Deval.
14. Il réclame son argent, et une réponse du roi à ses lettres.
15. Le consul répond que le roi ne peut pas lui répondre.
16. Furieux, le dey le frappe avec son chasse-mouches : c'est le coup d'éventail.
17. Pour Paris, c'est une insulte au roi. La France exige des excuses publiques.
18. Le dey refuse.
19. En juin 1827, la flotte française ferme le port d'Alger : c'est le blocus.
20. Une dette de blé. Un coup d'éventail. Il ne manque plus que la flotte.

## Partie 2 — Trois ans de blocus

1. Trois ans de blocus. Un navire sous drapeau blanc, pris pour cible. Et un roi qui a besoin d'une victoire.
2. Juin 1827. Des navires de guerre français bloquent Alger, jour et nuit.
3. Objectif : forcer le dey à s'excuser.
4. Mais la côte est longue : la nuit, les petits bateaux d'Alger passent quand même.
5. Et le blocus coûte cher, surtout aux marchands français.
6. Le dey réplique : il fait détruire les comptoirs français de La Calle.
7. Deux ans passent. Personne ne cède.
8. Été 1829 : Paris envoie le vaisseau La Provence négocier, sous drapeau blanc.
9. Le dey refuse tout.
10. Le 3 août, quand La Provence repart, les canons du port ouvrent le feu.
11. Plus de quatre-vingts tirs. Aucun blessé. Mais pour Paris, c'est la guerre.
12. Car Charles X a un autre problème : il est impopulaire, et les députés libéraux lui tiennent tête.
13. Son ministre, Polignac, voit dans Alger une solution : une victoire rapide, pour redorer la couronne.
14. L'armée ressort un vieux dossier : en 1808, un espion de Napoléon, Boutin, avait repéré la côte.
15. Son conseil : ne pas attaquer le port de front, mais débarquer à l'ouest, à Sidi-Ferruch.
16. Au printemps 1830, la flotte se rassemble à Toulon : cent trois navires de guerre, et trente-sept mille soldats.
17. Le 25 mai, elle lève l'ancre.
18. Trois ans de blocus n'ont rien donné. Cette fois, la France n'envoie plus des navires : elle envoie une armée.

## Partie 3 — Vingt et un jours

1. Vingt et un jours. C'est le temps qu'il faut à la France pour prendre Alger, en 1830.
2. Et à Paris, le roi Charles X compte sur cette victoire pour sauver son trône.
3. Le 25 mai, la flotte quitte Toulon. Après une tempête, elle se regroupe à Palma, aux Baléares.
4. Le 14 juin, l'armée débarque à Sidi-Ferruch, à une vingtaine de kilomètres d'Alger.
5. Exactement là où l'espion de Napoléon l'avait conseillé.
6. Le dey Hussein rassemble janissaires et contingents des provinces sur le plateau de Staouéli.
7. Le 19 juin, ils attaquent. En quelques heures, ils sont repoussés, et perdent leur camp.
8. Le 24 juin, à Sidi Khalef : nouvelle attaque, nouvelle retraite.
9. Les Français marchent alors sur le Fort l'Empereur, qui garde Alger par le sud.
10. Le 4 juillet, avant l'aube, leurs canons ouvrent le feu.
11. Vers dix heures, le fort se tait. Ses défenseurs le font sauter, et se replient.
12. Alger est à portée de canon.
13. Le 5 juillet 1830, le dey Hussein capitule, et part en exil à Naples.
14. Trois siècles de Régence s'arrêtent là.
15. Dans la Casbah, la France saisit le trésor du dey : au moins quarante-huit millions de francs.
16. Presque sept fois la dette de blé dont le dey n'a jamais touché un franc.
17. À Paris, la victoire rassure Charles X. Il durcit le ton.
18. Fin juillet, Paris se soulève. En trois jours, le roi perd son trône.
19. Alger devait le sauver. C'est lui qui tombe. La France, elle, restera cent trente-deux ans : jusqu'au 5 juillet 1962.

Faits, sources et points contestés : `facts.json` de chaque épisode (23 faits, 21 sources). Détail par partie : `review.md`.
