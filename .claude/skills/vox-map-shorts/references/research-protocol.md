# Protocole de recherche (étape clé)

La recherche web est le fondement : une carte fausse se voit, et un chiffre faux tue la crédibilité de la chaîne.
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

## Les 4 verrous (avant d'écrire)
1. **Officiel** : au moins une source primaire ou de référence, ou deux médias établis indépendants.
2. **Recoupement** : chiffres et dates clés identiques dans 2 sources ; sinon `contested` et le script attribue ou arrondit.
3. **Géographie vérifiée** : chaque lieu a des coordonnées (Wikipedia/GeoHack, Natural Earth, GeoNames) ; une route historique
   suit le vrai trajet (ex. la route du thé contourne le cap de Bonne-Espérance, elle ne traverse pas l'Asie).
   Une frontière d'époque différente d'aujourd'hui est tracée d'après une carte sourcée, ou présentée comme approximative.
4. **Matière à carte** : au moins 4-6 lieux ou mouvements distincts (routes, zones, distances). Sinon, Go/No-Go = NO.

## Les pourquoi (chaîne causale)
Pour chaque pivot : ce qui le provoque, ce qu'il change, et la source qui fait ce lien. Un lien de cause que la source n'écrit
pas est une interprétation : on l'attribue ou on ne l'affirme pas.

## facts.json
```json
{
  "topic": "...",
  "convicted": false,
  "facts": [{"claim": "...", "value": "342 chests; December 16, 1773", "sources": ["https://..."], "note": "écart entre sources"}],
  "contested": ["version A vs B, et ce que fait le script"],
  "dropped": ["ce qui circule sans source"],
  "visual_notes": ["frontières approximatives, routes simplifiées : ce qui est dessiné et pourquoi"]
}
```
- `value` contient les nombres **tels qu'écrits dans le script et à l'écran** (le contrôle compare).
- `convicted` : `true` seulement si une condamnation est documentée.

## Langage juridique
| Situation | Écrire |
|---|---|
| Condamné | "was convicted of / pleaded guilty to" |
| Poursuivi, pas jugé | "prosecutors alleged", "was charged with" |
| Thèse contestée | "historians disagree", "according to ..." |

## Idées de sujets (si l'utilisateur demande des pistes)
Ce qui marche sur carte : routes commerciales (thé, épices, sel, opium, cocaïne), frontières absurdes (enclaves, lignes droites
coloniales), détroits et goulets (Ormuz, Malacca, Suez), pourquoi une ville est là, échanges de territoires, distances qui
changent tout (colonisation, guerres de ravitaillement), câbles sous-marins, pipelines. Vérifier la saturation : sujet + "map" sur
YouTube/TikTok ; s'il existe déjà 5 vidéos virales identiques, trouver un angle neuf.
