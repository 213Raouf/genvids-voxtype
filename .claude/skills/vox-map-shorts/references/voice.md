# Voix

**Toujours demander à l'utilisateur : A (ElevenLabs, payant) ou B (voix locale gratuite).** Choix habituel en anglais : B,
Qwen3-TTS « ryan » quand le récit doit vivre (conteur énergique, drops, annonces ; épisode Nobel), Kokoro `am_michael` pour un
aperçu rapide ou un court ; A pour une vidéo en français.
La voix se fait juste après la validation du script, avant le storyboard (audio d'abord).
Aperçu sans voix (gratuit, instantané) : `python3 scripts/tts.py <slug> --dry` (voix muette à 175 mots/min, minutage estimé) :
sert à monter et contrôler le storyboard avant d'avoir la vraie voix ; tout se recale ensuite sur la vraie.

## B : voix locale gratuite
```bash
bash scripts/setup_local_tts.sh
python3 scripts/tts_local.py <slug> --engine kokoro --voice am_michael --speed 1.1 --target 38
```
- `--target` : durée visée en secondes (accélère la parole seule, pas les silences). Court : 30-40 ; long : 70-80.
- Les modèles viennent de Hugging Face : l'environnement doit autoriser `huggingface.co`, `cdn-lfs.huggingface.co`,
  `cdn-lfs-us-1.hf.co`, `cdn-lfs.hf.co`, `cas-bridge.xethub.hf.co`, `cas-server.xethub.hf.co`, `transfer.xethub.hf.co`,
  `us.aws.cdn.hf.co` (l'environnement cloud « genvids » les a ; l'environnement « Default » non).
- Chatterbox (timbre copié d'un extrait dont l'utilisateur a les droits) : `--engine chatterbox --exaggeration 0.5 --cfg 0.4`.

### B+ : le conteur expressif, Qwen3-TTS (Apache 2.0)
```bash
bash scripts/setup_local_tts.sh --qwen      # + son propre env /opt/tts/qwen (~6 Go) et ~4 Go de poids, une fois par session
python3 scripts/tts_local.py <slug> --engine qwen --speaker ryan --target 82
```
- Modèle `Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice`, voix toute faite `ryan` (homme, énergique, rythme marqué ; autres : aiden,
  eric, dylan). Il se dirige **en mots, ligne par ligne** : `--style` (le narrateur, sur toutes les lignes ; défaut : conteur
  d'histoire charismatique et rapide), plus la direction du rôle de la ligne (`hook` urgent, `punch` = le drop, plus bas et
  plus près, `figure` = chiffres annoncés avec énergie, `close` lent et chaud), plus une note de jeu propre à la ligne dans
  `delivery.json` : `"2": {"beat": "punch", "instruct": "Deadpan and amused, a small pause after 'One problem'."}`.
- Silences, gain et tempo de `delivery.json` s'appliquent comme pour Kokoro ; les mots sont placés par alignement forcé du
  texte connu (230/230 sur Nobel). `--seed` : même graine, même prise ; une autre graine = une autre prise.
- Lent sur CPU (~4x le temps réel sur 4 cœurs : ~7 min pour 90 s) et lent à parler : il lit ~140 mots/min, `--target` le
  pousse jusqu'au tempo maximal x1,25 (hauteur conservée). **Au-delà de ~215 mots, la vidéo dépasse 85 s** (Nobel : 230 mots,
  87 s au tempo x1,25) : couper des mots dans le script plutôt qu'accélérer.
- Écouter les lignes de drop et les chiffres avant de monter : c'est là qu'une prise se joue.

## A : ElevenLabs (connecteur MCP, pas de clé API)
0. **Vérifier le compte du connecteur avant toute génération** : `account_get_usage` (quota restant) et
   `creative_list_voices` (la voix voulue y est-elle ?). Le connecteur peut être branché sur un autre compte que celui où
   l'utilisateur a créé sa voix : dans ce cas ne rien générer, le dire, attendre qu'il le rebranche.
   Coût : ~1 crédit par caractère en `eleven_multilingual_v2` (un reel de 90 s ≈ 1 300-1 450 caractères).
1. `python3 scripts/tts.py <slug> --print` → texte exact **à envoyer** (noms réécrits pour la voix seule d'après
   `episodes/<slug>/pronounce.json`, ex. `{"dey": "dais", "Charles X": "Charles dix"}`) ; la ligne `[i]` donne la voix à
   prendre : `voice.voice_id` du storyboard, sinon `ELEVENLABS_VOICE_ID_<LANG>` puis `ELEVENLABS_VOICE_ID` de `.env`.
   Voix connues : français « rarabe » (`Cwm3Cx4hzTnlOvwkJaLd`, voix clonée de l'utilisateur, accent algérien, homme jeune) ;
   sinon demander laquelle.
2. `creative_create_flow` (un flow pour toute la série), puis `creative_generate_speech` avec ce texte mot pour mot,
   `model_id` = `eleven_multilingual_v2`, `generations_count: 1`, une génération par épisode (elles tournent en parallèle) ;
   attendre avec `creative_get_flow_run_status`.
3. `creative_add_flow_asset_node` (generation_id) puis `creative_transcribe_audio` (`eleven_scribe_v1`, 0 crédit,
   `connect_from` = ce nœud) sur le même flow. La réponse de statut est longue : la lire dans le fichier où l'outil la range
   et n'en garder que `words_download_url`.
4. Télécharger le mp3 (`content_url`) et les mots (`words_download_url`) dans `episodes/<slug>/build/`
   (`voice_raw.mp3`, `words_raw.json`).
5. **Jeu de voix, puis import** : ElevenLabs lit tout d'une traite, sans le drop ni les silences de `delivery.json`. Les
   ajouter après coup, sans toucher aux mots :
   `python3 scripts/voice_pauses.py <slug> episodes/<slug>/build/voice_raw.mp3 episodes/<slug>/build/words_raw.json --tempo 1.0`
   (coupe au milieu de chaque blanc entre deux lignes et le prolonge jusqu'à la pause du rôle), puis l'import avec les
   `voice.mp3` / `words.json` produits :
   `python3 scripts/tts.py <slug> --import episodes/<slug>/build/voice.mp3 --words episodes/<slug>/build/words.json`.
   Voix trop longue pour la cible : `--tempo 1.06` (jusqu'à ~1,08 la voix reste naturelle ; au-delà, couper une phrase du
   script plutôt qu'accélérer). Voix lente avec de longs blancs : `scripts/tighten_voice.py` à la place. `--target 90` ajuste le tempo dans 0,92-1,12 (hauteur conservée) : à éviter quand la
   voix est déjà au bon débit, il la ralentit (0,957 vu sur la série Alger 1830).
   ElevenLabs laisse déjà ~0,3 s entre deux phrases : les silences des rôles par défaut sont trop courts pour s'entendre avant
   une révélation. Les allonger ligne par ligne dans `delivery.json` : `"lines": {"12": {"beat": "turn", "delivery": {"pause_before": 0.6}}}` (0,45-0,65 s
   avant un tournant, `pause_after` 0,2 après la chute).
6. **Prononciation** : un mot que la voix risque de mal lire va dans `pronounce.json` (appliqué par `--print`) ;
   `narration.txt` et les sous-titres gardent la graphie normale, l'alignement interpole le mot qui diffère.

**Langue de la narration** : anglais par défaut, français (ou autre) sur demande. En français : `"lang": "fr"` dans le storyboard (et `map.lang`). Les nombres s'écrivent en toutes lettres dans
`narration.txt` (« quatorze millions de francs ») sauf les années ; les accents et les « : » isolés sont gérés par l'alignement,
les sous-titres et `check_episode.py`. Pas de voix locale gratuite convaincante en français : la voix française passe par ElevenLabs (A).

**Ne jamais relancer une génération pour « réessayer »** : chaque appel est facturé (compte gratuit ≈ 10 000 caractères/mois).
Eleven v3 accepte des balises de jeu entre crochets ([curious], [deadpan]) mais l'alignement des mots n'est pas garanti : rester en v2.

## Après la voix
`python3 scripts/beats.py <slug> --words` (temps de chaque mot), puis le storyboard.
Garder `voice.mp3`/`voice.wav` et l'alignement dans git (`git add -f episodes/<slug>/build/alignment.json` et la voix) :
une autre session refait le rendu sans refaire la voix.
