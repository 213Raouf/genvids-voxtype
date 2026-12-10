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

## 005-nobel-wrong-obituary (long, anglais, 87,7 s, voix locale Qwen3-TTS « ryan »)
- Angle : le 15 avril 1888, Le Figaro annonce la mort d'Alfred Nobel et le juge (« bienfaiteur de l'humanité » douteux) ; il
  s'est trompé de frère. Puis Emil tué en 1864, la dynamite, Bertha von Suttner, le testament de Paris (1895), la fortune
  sortie de France en bagages par Ragnar Sohlman, les premiers prix (1901) et leurs 125 ans (10 décembre 2026).
- Go/No-Go : GO. Carte sur 3 scènes sur 22 (Sanremo loin de Paris, la France qui peut bloquer, la route Paris → Stockholm) ;
  le reste en bureau, mur et diorama.
- Monde composé : plomb et poudre (sépia, bec de gaz, papier peint) de 1864 à 1896, puis l'or institutionnel qui s'allume
  sur la cérémonie de 1901 (clé `grade` d'une scène, nouvelle) et le retour au sépia pour la boucle. Carmin réservé à
  l'explosion, au tampon sur Ludvig et au soulignement du Figaro ; or seulement à partir du testament.
- Voix : Qwen3-TTS 1.7B CustomVoice « ryan » (Apache 2.0), dirigée ligne par ligne (`instruct` dans `delivery.json`),
  deuxième prise gardée. Il lit ~140 mots/min : tempo x1,25 (maximum) et 87,0 s pour 230 mots.
- Archives réelles (domaine public, `facts.json`) : portraits d'Alfred, Ludvig, Bertha (1906), Sohlman (plus âgé, d'où
  « years later ») et la vraie page du testament, avec la date et la signature. Wikimedia renvoyait 429 sur les originaux :
  les vignettes de largeur standard (500 px, 1280 px) passent.
- Moteur ajouté : documents `column` (page de quotidien) et `certificate` (titre gravé), document réel (`src`, `crop`,
  `box`), `markStyle: underline` + `markColor`, `stampColor` / `stampPos`, objets héros (`hero` + `heroAt` : dynamite,
  revolver, médaille générique, titres), lieux `works` (explosion) et `hall` (cérémonie), fiacre (`carriage`), bureau propre
  à un plan (`year`, `desk`, `wall`), murs : `pin`, `accent`, `stampAt` ; route `casing`, `travelerAccent` ; ransom `tones` ;
  icône `moneybag_kr` ; sons hooves, applause, whistle, fuse.
- Leçons : un objet héros posé hors cadre se voyait avant son mot (caché avant `heroAt`) ; un tampon calé sur le coin
  débordait d'une feuille étroite (borné à la feuille, `stampPos` pour le poser sur les lignes qu'il dément) ; les
  sous-titres couvraient les lignes d'une colonne (en-tête resserré) ; épingles rouges sur un monde au carmin réservé
  (`pin`) ; une caisse en X se lit comme une enveloppe ; une route dorée sur carte pâle a besoin d'une mer plus sombre et
  d'un liseré ; un mur s'ouvre déjà garni (pièces sans `at`) ; un poteau net en premier plan coupe l'image (flou, au bord) ;
  un contour de barbe faisait lire le buste comme un casque.
- Avertissements acceptés : 87,7 s (cible 61-85), 230 mots (155-215), 10 s de bureau d'affilée à 21 s et à 74 s.
- **Refonte en scènes animées** (refus de l'utilisateur : « trop de truc papier sur fond blanc », il veut des scènes de
  personnages et d'événements) : 26 plans `{"type": "scene"}` dans 17 lieux dessinés (`remotion/src/tableaux/nobel/`), 0 carte,
  0 document en fond blanc ; même script, même voix. Moteur : personnage articulé (`rig.tsx`), décors et accessoires
  (`kit/`), caméra en suite de cadres sur les mots (`plan`), parallaxe (`depthT`), cartouches de noms ; `build_timeline.py`
  traduit le plan `scene` en overlay plein cadre, `check_episode.py` compte les scènes comme une famille (pas de limite de
  9 s quand le lieu change).
- Leçons (cadrage vertical) : une boîte de plus de ~1100 de large donne une vue de toute la hauteur du dessin, et l'action
  dessinée vers y 2200-2400 tombait à 65-70 % de l'image, sous les sous-titres (bande ≈ 1250-1350 px) : visages cachés sur
  une douzaine de plans. Correctif : dessins de 2400 x 3400 (sols et premiers plans prolongés), cadres de 700-1100 de large,
  visages à ≤ 55 % de la hauteur ; les plans larges seulement si l'action est haute dans le dessin.
- Leçons (scènes) : une porte coulissante s'ouvre en glissant hors de l'ouverture ; un panneau proche du bord se coupe (le
  poser sur le mur du fond) ; un objet tenu en main se lit mieux posé (revolver à plat sur les genoux) ; pas de figurant
  inventé quand la source ne le dit pas (pas d'infirmière à Sanremo) ; la variante de fin d'une boucle arrive sur la
  première image de l'ouverture (même cadre, même instant).
- Pas encore publié (vues, rétention : à remplir).

## 006-mona-lisa-vanished (long, anglais, 78,4 s, voix locale Qwen3-TTS « ryan », tempo x1,19)
- Angle : la Joconde n'est pas devenue célèbre accrochée à un mur mais en disparaissant (vol de Vincenzo Peruggia, lundi
  21 août 1911 ; 28 h avant l'alerte ; les foules viennent voir les quatre crochets ; retrouvée à Florence le 11 décembre
  1913, 113 ans le 11 décembre 2026 ; ~20 000 visiteurs par jour aujourd'hui).
- Go/No-Go : GO, 0 plan de carte (aucune ligne n'est un mouvement qu'une carte expliquerait mieux qu'une scène).
- Monde composé : zénithal gris du Louvre et ardoise de Paris (1911), ocre et lumière d'hiver de Florence (1913), LED froide
  d'aujourd'hui ; cramoisi réservé à la soie rouge. Images uniquement en anglais ou sans mots (demande de l'utilisateur) :
  une du Victoria Daily Times du 12 décembre 1913, fiche de police de 1909 recadrée sur le visage, légende française de la
  photo du mur vide hors cadre ; journaux et affiches dessinés sans titres inventés (seulement son visage).
- 20 plans `scene` dans 12 lieux dessinés (`remotion/src/tableaux/mona/`) : Louvre d'aujourd'hui, photo réelle du mur vide
  (ouverture et boucle : le fantôme revient sur la dernière image), quai du Louvre, Salon Carré (vol, mur vide de nuit,
  foules, retour 1914), escalier de service, rue de Paris (unes qui tournent, affiches), chambre de Peruggia (malle, police,
  coincé), train de nuit (pensée « Napoléon » barrée), Léonard dans les Alpes (vers 1516), hôtel de Florence (révélation,
  arrestation), procès de 1914.
- Leçons : la boîte de caméra se loge dans la « scène » (sous la FIG, au-dessus des sous-titres, ≈ 1,2:1) : une boîte haute
  dézoome tout le dessin ; une photo plein cadre se donne son propre `world` (le cadrage ne sort jamais du dessin) ; les
  halos en cercles plats se voient (utiliser `url(#glowWarm)`) ; un objet tenu à hauteur de visage le cache ; le cartouche de
  nom passe sous la FIG (supprimé, la photo de police porte le nom) ; un écu rouge à croix blanche se lit comme la Suisse.
- Pas encore publié.
