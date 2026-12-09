# Protocole de recherche (étape clé)

La recherche web est le fondement : une carte fausse se voit, un costume d'une autre époque aussi, et un chiffre faux tue la
crédibilité de la chaîne. Avant d'écrire la première ligne, la recherche doit avoir trouvé **le fait « je ne savais pas ça »**
et **le pont avec aujourd'hui** (verrous 5 et 6) : ce sont eux qui font la vidéo.
Chercher large d'abord (Firecrawl search, WebSearch), puis **lire les pages** (firecrawl_scrape) : un extrait de moteur
ne suffit jamais pour un chiffre.

## Où chercher (du plus fiable au moins fiable)
1. **Primaires** : textes officiels (lois, traités, archives nationales, Hansard, Congress.gov), statistiques officielles
   (World Bank, UN Comtrade, FAO, CIA World Factbook, offices nationaux), cartes d'époque numérisées (Library of Congress,
   David Rumsey Map Collection, BnF Gallica, British Library) pour les frontières historiques.
2. **Encyclopédies et références** : Britannica, encyclopédies nationales, ouvrages universitaires, musées.
3. **Presse établie** : Reuters, AP, BBC, FT, Economist, NYT, Guardian, Le Monde.
4. **Secondaire** : Wikipedia pour trouver les sources citées (et les coordonnées), jamais comme unique source d'un chiffre clé.
5. **Jamais seul** : Reddit, TikTok, YouTube, sites « facts », cartes virales (beaucoup sont fausses).

## Les 6 verrous (avant d'écrire)
1. **Officiel** : au moins une source primaire ou de référence, ou deux médias établis indépendants.
2. **Recoupement** : chiffres et dates clés identiques dans 2 sources ; sinon `contested` et le script attribue ou arrondit.
3. **Géographie vérifiée** : chaque lieu a des coordonnées (Wikipedia/GeoHack, Natural Earth, GeoNames) ; une route historique
   suit le vrai trajet (ex. la route du thé contourne le cap de Bonne-Espérance, elle ne traverse pas l'Asie).
   Une frontière d'époque différente d'aujourd'hui est tracée d'après une carte sourcée, ou présentée comme approximative.
4. **Matière à image** : de quoi remplir les familles de plans. Des documents (lettre, télégramme, une de journal, registre),
   des lieux d'époque (rue, intérieur, atelier, port) avec leurs sources visuelles (costumes, architecture, éclairage), des
   personnes nommées. La carte seulement si des lieux ou mouvements distincts (routes, zones, distances) expliquent l'histoire.
5. **Le « je ne savais pas ça »** : UN fait contre-intuitif, sourcé comme les autres (le détail humain, l'erreur bête, la
   coïncidence ironique, la conséquence absurde). C'est souvent le paradoxe du hook. Un fait surprenant non vérifiable (une
   anecdote répétée partout sans source d'époque) va dans `contested` et le script le dit (« selon la légende... ») ou l'abandonne.
6. **Le pont** : pourquoi on en parle maintenant. Une date anniversaire (« il y a 140 ans cette semaine »), une cérémonie, une
   actualité de la semaine, une loi encore en vigueur, un lieu qui existe toujours. Daté, sourcé (presse de la semaine, site
   officiel). Sans pont : le dire à l'utilisateur ; la vidéo peut sortir, mais la résonance finale sera plus faible.
Sans paradoxe, sans fait surprenant ou sans chaîne causale : Go/No-Go = NO (`references/format-and-angle.md`).

## Les pourquoi (chaîne causale)
Pour chaque pivot : ce qui le provoque, ce qu'il change, et la source qui fait ce lien. Un lien de cause que la source n'écrit
pas est une interprétation : on l'attribue ou on ne l'affirme pas.

## L'époque (choisir le pack)
Noter dans `visual_notes` ce que montrent les sources visuelles : vêtements (chapeaux, manteaux, uniformes), architecture
(façades, toits, éclairage au gaz ou électrique), objets (plume, machine à écrire, téléscripteur, téléphone), documents (forme d'un
télégramme, une de journal). Puis choisir le pack d'époque du storyboard (`references/visual-grammar.md`) : `1860s-parchment`,
`1900s-newsprint`, `1940s-wartime`, `1960s-space-age`, `modern-dossier`. Un écart (une histoire de 1830 dans le pack 1860) se
note et ne se cache pas.

## facts.json
```json
{
  "topic": "...",
  "convicted": false,
  "surprise": {"claim": "le fait contre-intuitif, en une phrase", "sources": ["https://..."]},
  "bridge": {"claim": "pourquoi maintenant : 10 décembre 2026, remise des prix à Stockholm", "date": "2026-12-10", "sources": ["https://..."]},
  "facts": [{"claim": "...", "value": "342 chests; December 16, 1773", "sources": ["https://..."], "note": "écart entre sources"}],
  "contested": ["version A vs B, et ce que fait le script"],
  "dropped": ["ce qui circule sans source"],
  "visual_notes": ["frontières approximatives, routes simplifiées : ce qui est dessiné et pourquoi"]
}
```
- `value` contient les nombres **tels qu'écrits dans le script et à l'écran** (le contrôle compare).
- `convicted` : `true` seulement si une condamnation est documentée.
- `surprise` et `bridge` sont **obligatoires** (contrôlé par `check_episode.py`, bloquant dès que le storyboard a une `era`).

## Langage juridique
| Situation | Écrire |
|---|---|
| Condamné | "was convicted of / pleaded guilty to" |
| Poursuivi, pas jugé | "prosecutors alleged", "was charged with" |
| Thèse contestée | "historians disagree", "according to ..." |

## Idées de sujets (si l'utilisateur demande des pistes)
Partir du calendrier : les anniversaires de la semaine (naissances, traités, catastrophes, inventions) donnent le pont tout
de suite. Puis chercher dans l'histoire le détail qui la retourne (la nécrologie de Nobel, la faute de frappe, le télégramme
perdu). Ce qui marche aussi sur carte : routes commerciales (thé, épices, sel, opium, cocaïne), frontières absurdes (enclaves, lignes droites
coloniales), détroits et goulets (Ormuz, Malacca, Suez), pourquoi une ville est là, échanges de territoires, distances qui
changent tout (colonisation, guerres de ravitaillement), câbles sous-marins, pipelines. Vérifier la saturation : sujet + "map" sur
YouTube/TikTok ; s'il existe déjà 5 vidéos virales identiques, trouver un angle neuf.
