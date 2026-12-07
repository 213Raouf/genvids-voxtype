# Voix

**Toujours demander à l'utilisateur : A (ElevenLabs, payant) ou B (voix locale gratuite).** Choix habituel : B, Kokoro `am_michael`.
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

## A : ElevenLabs (connecteur MCP, pas de clé API)
1. `python3 scripts/tts.py <slug> --print` → texte exact.
2. `creative_generate_speech` avec ce texte mot pour mot, `voice_id` = `ELEVENLABS_VOICE_ID` de `.env`,
   `model_id` = `eleven_multilingual_v2`, `generations_count: 1` ; attendre avec `creative_get_flow_run_status`.
3. `creative_add_flow_asset_node` (generation_id) puis `creative_transcribe_audio` (`eleven_scribe_v1`) sur le même flow.
4. Télécharger le mp3 et les mots dans `episodes/<slug>/build/` (`voice_raw.mp3`, `words_raw.json`). Voix trop lente :
   `python3 scripts/tighten_voice.py <slug> build/voice_raw.mp3 build/words_raw.json --target 38`. Puis
   `python3 scripts/tts.py <slug> --import episodes/<slug>/build/voice.mp3 --words episodes/<slug>/build/words.json`.
5. **Jeu de voix** : ElevenLabs lit tout d'une traite, sans le drop ni les silences de `delivery.json`. Les ajouter après coup,
   sans toucher aux mots, avant l'import :
   `python3 scripts/voice_pauses.py <slug> episodes/<slug>/build/voice_raw.mp3 episodes/<slug>/build/words_raw.json --tempo 1.0`
   (coupe au milieu de chaque blanc entre deux lignes et le prolonge jusqu'à la pause du rôle), puis l'import avec les
   `voice.mp3` / `words.json` produits. `--target 90` ajuste le tempo dans 0,92-1,12 (hauteur conservée) : à éviter quand la
   voix est déjà au bon débit, il la ralentit (0,957 vu sur la série Alger 1830).
   ElevenLabs laisse déjà ~0,3 s entre deux phrases : les silences des rôles par défaut sont trop courts pour s'entendre avant
   une révélation. Les allonger ligne par ligne dans `delivery.json` : `"lines": {"12": {"beat": "turn", "delivery": {"pause_before": 0.6}}}` (0,45-0,65 s
   avant un tournant, `pause_after` 0,2 après la chute).
6. **Prononciation** : un mot que la voix risque de mal lire s'envoie réécrit dans le texte de la génération (« Charles dix »
   pour « Charles X ») ; `narration.txt` et les sous-titres gardent la graphie normale, l'alignement interpole le mot qui
   diffère.

**Narration en français** : `"lang": "fr"` dans le storyboard (et `map.lang`). Les nombres s'écrivent en toutes lettres dans
`narration.txt` (« quatorze millions de francs ») sauf les années ; les accents et les « : » isolés sont gérés par l'alignement,
les sous-titres et `check_episode.py`. Pas de voix locale gratuite à l'accent voulu : la voix française passe par ElevenLabs.

**Ne jamais relancer une génération pour « réessayer »** : chaque appel est facturé (compte gratuit ≈ 10 000 caractères/mois).
Eleven v3 accepte des balises de jeu entre crochets ([curious], [deadpan]) mais l'alignement des mots n'est pas garanti : rester en v2.

## Après la voix
`python3 scripts/beats.py <slug> --words` (temps de chaque mot), puis le storyboard.
Garder `voice.mp3`/`voice.wav` et l'alignement dans git (`git add -f episodes/<slug>/build/alignment.json` et la voix) :
une autre session refait le rendu sans refaire la voix.
