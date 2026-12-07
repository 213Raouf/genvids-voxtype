# Recherche préalable (décembre 2026)

## Le format visé
- **Article joint par l'utilisateur** (PDF, « map story animation », masterclass de trey) : le skill associé
  (`map-story-animation.zip` sur [trey-masterclass.netlify.app](https://trey-masterclass.netlify.app)) n'a pas pu être
  téléchargé depuis la session (proxy 403, et le site demande un « follow » sur X). Le moteur a été construit sans lui.
- **Style Vox** : [PremiumBeat, Replicating Vox motion graphics](https://www.premiumbeat.com/blog/replicating-vox-motion-graphic/) :
  graphismes à 12 i/s (« on twos ») sur caméra fluide, révélations par masques, textures papier en mouvement, cercles et
  soulignés, mode multiply. [No Film School, Vox-style map animations](https://nofilmschool.com/how-create-vox-style-map-animations-after-effects) :
  cartes texturées, routes qui se dessinent, caméra qui pousse.
- **Rendu vintage** : [Mapbox, Designing the vintage style](https://blog.mapbox.com/designing-the-vintage-style-in-mapbox-studio-9da4aa2a627f) :
  lignes d'eau en traçant la côte plusieurs fois, texture d'impression, bathymétrie, bruns doux.

## Moteur
- [Remotion Maps](https://www.remotion.dev/docs/maps) : MapLibre / Mapbox / MapTiler (tuiles, clés, réseau au rendu).
  Écarté : on veut un rendu déterministe, hors-ligne, au style gravé, donc **d3-geo** sur canvas.
- [d3-geo](https://d3js.org/d3-geo) pour les projections, [d3.interpolateZoom](https://d3js.org/d3-interpolate/zoom)
  (van Wijk & Nuij, *Smooth and efficient zooming and panning*) pour les vols avec dézoom intermédiaire.
- Idée « plaque » : projeter une fois toute la carte dans un grand repère fixe et déplacer une caméra dessus (comme les
  éléments map-flyover de Remotion), plutôt que reprojeter à chaque image.

## Données
- [Natural Earth](https://www.naturalearthdata.com/about/) : domaine public, aucune attribution requise (« Made with Natural Earth » suggéré).
  Empaqueté par [topojson/world-atlas](https://github.com/topojson/world-atlas) (ISC) et
  [topojson/us-atlas](https://github.com/topojson/us-atlas) (ISC, frontières US Census).
- [aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps) : frontières historiques, mais **GPL-3.0**
  → non embarqué ; régions historiques par unions d'États, polygones tracés d'après des cartes sourcées, ou GeoJSON sous licence libre.

## Polices (licences vérifiées)
OFL 1.1 : Libre Caslon Text, IM FELL English, Anton, Abril Fatface, Bebas Neue, Inter, Courier Prime.
Apache 2.0 : Permanent Marker, Special Elite. Détail : `remotion/public/fonts/LICENSES.md`.

## Plateformes
- Zones sûres (sources divergentes) : Shorts ≈ 288 px en haut, 300-672 px en bas, 96-192 px à droite ; TikTok ≈ 108-240 px en
  haut, 320-660 px en bas, 120 px à droite. Choix : zone visuelle 190-1190 px, sous-titres à 1250 px, marge droite 140 px
  (mêmes valeurs que genvids, éprouvées).
- TikTok Creator Rewards (2026) : 10 000 abonnés, 100 000 vues sur 30 jours, vidéos d'au moins 1 minute → format `long` 61-85 s.
- ElevenLabs v3 accepte des balises de jeu ([curious], [deadpan]) mais l'alignement par mot n'est pas garanti : v2 reste la voie A.

## Épisode pilote (faits)
[Britannica, Boston Tea Party](https://www.britannica.com/event/Boston-Tea-Party) et
[Wikipedia, Boston Tea Party](https://en.wikipedia.org/wiki/Boston_Tea_Party) (sources citées) : 342 chests, 16 décembre 1773,
Tea Act du 10 mai 1773, prix légal 2 s contre 2 s 1 d pour la contrebande, droit Townshend de 3 pence par livre maintenu.
