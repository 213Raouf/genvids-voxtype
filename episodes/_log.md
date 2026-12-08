# Journal des épisodes

Une entrée par épisode : sujet, format, ce qui a marché, ce qui a coûté du temps, et les chiffres de la vidéo quand ils arrivent
(vues à J+1, J+7, rétention, taux de revisionnage). Sert à ajuster les règles du skill.

## 000-demo-boston-tea (pilote du pipeline, court, 36,6 s, voix muette de test)
- Angle : le Tea Act a rendu le thé moins cher ; la révolte vise la taxe cachée de 3 pence.
- Go/No-Go : GO (Chine → Londres → Boston, contrebande Pays-Bas → New York, route directe du Tea Act).
- Moteur : 10 beats, 10 clés de caméra, 17 couches, 12 collages ; check_episode : 0 erreur.
- Leçons : le découpage `clipExtent` de d3 ajoutait un rectangle plein en gros plan 10m (mer remplie de terre) → sélection
  des polygones par boîte lon/lat ; les icônes dispersées au hasard s'empilaient → dispersion en tournesol ; une région ocre
  en plein cadre écrase les plans de port → la faire partir avant (`until`).
- À faire : la vraie voix (Kokoro, environnement avec Hugging Face), puis valider le rythme à l'oreille.

## Série Alger 1830 (français, reels ≈ 90 s)
- Voix finale : « rarabe » `Cwm3Cx4hzTnlOvwkJaLd` (voix clonée de l'utilisateur), une prise par épisode, ≈ 4 100 crédits
  pour les trois ; 001 : 90,1 s ; 002 : 90,9 s ; 003 : 99,6 s (tempo 1,06). Première voix d'essai : « Ilyass ».
- Première série en français : `lang: fr`, nombres en lettres dans la narration, « Charles dix » envoyé à la voix.
- Carte historique : `borders: []` (pas de frontières modernes), Régence d'Alger et France métropolitaine en polygones
  dessinés à la main (la « France » de Natural Earth inclut la Guyane).
- Leçons : ElevenLabs laisse déjà des blancs ≈ 0,3 s → silences allongés ligne par ligne dans `delivery.json` ; `voice_pauses
  --target` ralentissait la voix → `--tempo 1.0` ; tailles des tampons en px (pas un facteur) ; `landAt` vise le mot du
  nombre (« @Deux|end ») ; les icônes à `spread` gardent leur écart en px quand la caméra dézoome (recouvrent les étiquettes) ;
  un pin dont le lieu est dit doit être là au moment du mot. Le rendu sort à ≈ -23,6 LUFS → `scripts/loudnorm.py` (-14).
- Icônes ajoutées : dey, janissary, consul, fan, moneybag_f, coin_f, whiteflag.
- Grammaire visuelle v3 (ép. 1) : palette « carte marine », décors pleins cadres (bureau, Casbah, split, comptes à la
  balance, baie bloquée), document sur bureau, calendrier plein cadre en rafale, tableau de l'audience avec gros plans.
  Ép. 2 et 3 encore en grammaire « carte seule » (avertissements `[montage]`) : à remonter sur le modèle de l'ép. 1.
- Leçons (voix) : vérifier le compte du connecteur ElevenLabs avant de générer (il était branché sur un compte gratuit
  sans la voix) ; `pronounce.json` rend les réécritures reproductibles ; transcription Scribe gratuite.
- Leçons (montage) : une annotation qui finit sur une coupe plein cadre part avec la coupe (plus de fondu par-dessus) ; un
  fond plein cadre est opaque dès sa première image (sinon un éclair de carte).
