# Publication (uniquement sur demande explicite de l'utilisateur)

Même outillage que genvids : `publish_check.py` (contrôle), `schedule.py` (calendrier, `publishing/config.json`),
`youtube_upload.py` (envoi). Jamais à la fin d'un rendu sans demande.

## Avant tout envoi : `python3 scripts/publish_check.py <slug> --trim`
1. La voix démarre à 0,0 s ; la frame 0 montre déjà le lieu + une FIG ou un chiffre (`--frame0` pour la regarder).
2. Fin de boucle : au plus 0,1 s de silence après le dernier mot (`--trim` coupe, garde une copie).
3. Titre ≤ 55 caractères, concret : lieu ou nom propre + enjeu (« Boston Dumped Tea Because It Got Cheaper »). Pas de hashtag.
4. Description : 1re ligne = l'enjeu en phrase complète ; sources ; crédits (« Map data: Natural Earth ») ;
   **dernière ligne = 3-4 hashtags** : `#shorts`, la marque de la chaîne (`BRAND` de publish_check.py, à fixer quand le nom
   de la chaîne est choisi ; défaut `#MapStories`), 1-2 sur le sujet. `"synthetic_media": true` si voix IA.
Jamais supprimer un Short qui stagne : l'algorithme teste par vagues.

## Plateformes
- YouTube Shorts : `python3 scripts/schedule.py upload <slug>` (prochain créneau libre, heure de Montréal) ou
  `python3 scripts/youtube_upload.py <slug> --privacy private`. Jeton du compte dans les variables d'environnement Claude
  (`YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`), jamais dans GitHub. Test : `--whoami`.
- TikTok : envoi manuel. Creator Rewards (2026) : 10 000 abonnés, 100 000 vues sur 30 jours, vidéos ≥ 1 min → format `long`.
