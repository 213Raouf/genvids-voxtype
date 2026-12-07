# Données géographiques

Tout est embarqué (pas de réseau au rendu) :
| Données | Contenu | Licence |
|---|---|---|
| `world-atlas` 2.0.2 (countries-50m, countries-110m, land-10m) | pays et terres Natural Earth, 1:110m, 1:50m, 1:10m | Natural Earth : domaine public ; package ISC |
| `us-atlas` 3.0.1 (states-10m) | États américains (US Census) | domaine public ; package ISC |
Crédit facultatif suggéré par Natural Earth : « Made with Natural Earth ».
**Ne pas embarquer** `historical-basemaps` (aourednik) : licence GPL-3.0.

## Noms
- Pays : noms courts Natural Earth (« United States of America », « Dem. Rep. Congo », « Bosnia and Herz. », « Côte d'Ivoire »,
  « S. Sudan », « Czechia »...). Alias acceptés : usa, us, america, uk, britain, england, drc, car, ivory coast, uae, korea...
  Un nom inconnu fait échouer le rendu avec des exemples. Identifiant numérique ISO accepté (« 826 »).
- États US : noms complets (« Massachusetts », « New York »).

## Régions historiques
1. **Union d'États ou de pays actuels** quand c'est une approximation honnête (les 13 colonies ≈ États côtiers actuels) :
   le dire dans `facts.json` → `visual_notes`, et ne jamais affirmer de frontière précise à l'oral.
2. **Polygone tracé à la main** (`polygon`, [lon, lat]) d'après une carte d'époque sourcée (Library of Congress, David Rumsey :
   noter l'URL dans `visual_notes`). 8-30 points suffisent au style gravé.
3. **GeoJSON** (`geojson: "assets/x.geojson"`) d'une source à licence compatible (domaine public, CC BY avec crédit dans la description).
Les remplissages sont découpés sur la terre dessinée (`landClip`, défaut) : un polygone grossier qui déborde en mer reste propre.
Pour une zone maritime : `"landClip": false` sur la couche.

## Projections
- `mercator` (défaut) : familier, bon pour les routes maritimes et l'Atlantique nord ; déforme les hautes latitudes.
- `naturalEarth` : monde entier équilibré (comparaisons de tailles).
- `conic` + `parallels` : pays étendus en longitude (Russie, États-Unis, Canada).
- `orthographic` + `rotate` : globe (une seule face).
- Pacifique / antiméridien : `rotate: [-150, 0]` pour centrer le Pacifique.

## Routes réalistes
Une route maritime suit la mer : ajouter des `via` (caps, détroits) ; avant 1869 pas de Suez (cap de Bonne-Espérance),
avant 1914 pas de Panama (cap Horn). `curve: "great"` pour les avions et les câbles, `arc` pour un schéma, `straight` + `via` pour un trajet réel.
