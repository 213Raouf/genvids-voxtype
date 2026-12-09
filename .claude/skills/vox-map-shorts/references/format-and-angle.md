# Format, structure, angle et test Go/No-Go

## Deux formats (`"target"` du storyboard)
| | short | long |
|---|---|---|
| Durée | 25-45 s (idéal 30-40) | 61-85 s (monétisable : TikTok Creator Rewards exige ≥ 1 min) |
| Mots | 65-110 | 160-210 |
| Beats | 8-12 | 18-26 |
| Usage | une idée surprenante, un seul mouvement | une chaîne de 3-4 causes, deux ou trois mouvements |
`check_episode.py` bloque hors bornes (short ≤ 50 s ; long 61-92 s).

### Séries : reels et version YouTube intégrale
- **reel** (75-100 s, idéal 80-95) : un épisode d'une série, chacun se comprend seul (hook, drop, boucle finale).
- **youtube** (16:9, 1920x1080) : les reels d'une série mis bout à bout, sans nouvelle voix :
  `python3 scripts/combine.py <slug-integrale> <slug1> <slug2> ... --chapters "Titre 1|Titre 2|..."`.
  Le script joint les voix (blanc de 2,4 s entre deux parties), décale les temps, préfixe les scènes (`p1_`, `p2_`...),
  met un carton « PARTIE II » en lettres découpées dans chaque blanc, arrête les couches durables d'une partie au chapitre
  suivant et écrit `chapters.txt` (horodatages pour la description YouTube).
  Le 16:9 place les choses autrement : relire les planches (`produce.py <slug> --stills`), puis corriger dans
  `episodes/<slug-integrale>/patch.json` (jamais dans le storyboard généré, réécrit à chaque `combine.py`) :
  `{"p1_s18": {"overlays.0": {"dy": 200}}}` (fusion dans le N-ième élément) ou `{"p2_s7": {"camera": {...}}}` (remplace).
  Pièges vus : notes au-dessus d'un lieu (`dy` -300) coupées en haut du cadre 16:9 ; tampons en `pos` qui tombent sur
  l'étiquette du lieu central.

## La structure : le paradoxe avant la chronologie
Les formats qui retiennent (Vox, Johnny Harris, Cleo Abram, Fern / Lemmino en court) n'ouvrent jamais sur une date
et du contexte : ils ouvrent sur une conséquence absurde ou un contraste choc, puis remontent la chaîne. Quatre temps :
| Temps | short (25-45 s) | long / reel (61-100 s) | Ce qu'il fait | Plan typique |
|---|---|---|---|---|
| **Le paradoxe** | 0-3 s | 0-3 s | une conséquence absurde ou un contraste choc, en une phrase (« En 1888, un homme lit sa propre nécrologie... et ça crée le prix le plus célèbre du monde »). Jamais une date seule ni un contexte lent. | le plan le plus fort : le document sur le bureau, le titre de journal, le diorama |
| **L'ancrage dans le monde** | 3-8 s | 3-15 s | on plonge dans le monde du sujet : qui, où, quand, dits et montrés, avec le son d'ambiance sous la voix (presse, pluie, serveurs, cigales...) | diorama, bureau d'archives |
| **La chaîne mais / donc** | 8-35 s | 15-55 s (reel : 15-75 s) | chaque ligne répond à la micro-question que la précédente a posée ; le spectateur se dit « attends, c'est vraiment à cause de ça ? ». Le fait « je ne savais pas ça » est ici (ou dans le paradoxe) | alternance bureau / mur / carte (si l'espace explique) / diorama |
| **La résonance** | 35-45 s | 55-85 s | le pont avec aujourd'hui : pourquoi on en parle cette semaine (date anniversaire, actualité), qui **revient à l'objet du paradoxe** | le plan du début, aujourd'hui (rime, boucle) |
La résonance n'est pas un nouveau cas : elle ramène l'objet, le lieu ou le chiffre du paradoxe au présent (règle « rien de nouveau
dans les 15 dernières secondes » : pas de nouveau personnage, lieu ni chiffre à la fin ; la date du pont peut être annoncée dès le
paradoxe ou l'ancrage).

## Le test Go/No-Go (écrit dans review.md, section « Go/No-Go »)
Deux tests, avant d'écrire le script. **La carte n'est plus une condition de l'épisode : c'est une famille de plans parmi d'autres.**

### A. L'histoire (bloquant)
1. **Le paradoxe** : en une phrase, la conséquence absurde ou le contraste qui ouvre la vidéo. Vrai selon `facts.json`.
2. **Le « je ne savais pas ça »** : un fait contre-intuitif sourcé (le détail humain, l'erreur bête, la coïncidence ironique),
   dans `facts.json` → `surprise`.
3. **La chaîne** : au moins trois maillons mais / donc, chacun sourcé (`references/research-protocol.md`, « les pourquoi »).
4. **Le pont** : pourquoi maintenant (date anniversaire, actualité de la semaine), daté et sourcé, dans `facts.json` → `bridge`.
Sans paradoxe, sans fait surprenant ou sans chaîne : **NO-GO**, dit à l'utilisateur avec un autre angle (ou le format
`outlier-shorts` du repo genvids pour une faille, une arnaque, un effondrement).

### B. La carte, ligne par ligne (pas pour l'épisode entier)
Pour chaque ligne : **l'espace explique-t-il ce que dit la voix ?** (un mouvement de troupes, une route commerciale, une frontière,
une distance, un siège, une diffusion). Oui → plan carte (`references/visual-grammar.md`). Non (une personne, une décision, une
loi, une émotion, un journal) → bureau d'archives, diorama, mur de coupures, scène dessinée.
- Un épisode peut n'avoir **aucun** plan de carte (Alfred Nobel, un amendement signé par Lincoln).
- Une histoire très géographique garde des plans bureau / diorama / mur pour l'humain : la carte ne dépasse pas ~60 % de la durée (contrôlé).
- Quand la carte sert, elle doit montrer quelque chose que les mots seuls ne rendent pas (une distance absurde, un détour, deux
  zones qui se touchent), avec au moins une route, région, flèche, ligne ou zone (bloquant).

## Angles qui marchent
- **La conséquence absurde** : un détail minuscule qui produit un effet énorme (une nécrologie prématurée → le prix Nobel).
- **L'erreur bête** : la faute de frappe, le mauvais télégramme, la porte laissée ouverte.
- **La coïncidence ironique** : le même jour, le même lieu, deux destins qui se croisent.
- **Le détail humain** : ce que la personne a vu, entendu, écrit ce jour-là (une lettre, un carnet, un geste).
- **Le contre-pied** : ce que tout le monde croit, puis ce que les sources montrent (le thé de Boston est devenu *moins cher*).
- Sur carte : **le détour** (pourquoi le chemin évident n'est pas pris), **la ligne absurde** (frontière droite, enclave),
  **le goulet** (tout passe par un point minuscule), **l'échelle** (deux tailles ou deux distances superposées).
Le hook (ligne 1) pose le paradoxe ; la ligne 2-3 ancre l'époque et retourne l'attente (drop).
