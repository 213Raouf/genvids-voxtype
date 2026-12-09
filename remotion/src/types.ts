import type { World } from "./worlds";
// episode.json, written by scripts/build_timeline.py from the storyboard (references/storyboard-schema.md).
// Every frame here is ABSOLUTE (frame of the whole video): the map is one continuous world, not a list of shots.
import type { Palette } from "./theme";

export type Word = { w: string; s: number; e: number };
export type LonLat = [number, number];
// A place reference: a place id ("boston"), a region id ("colonies": its centroid), or raw [lon, lat].
export type GeoRef = string | LonLat;

export type MapSpec = {
  projection?: "mercator" | "naturalEarth" | "equirectangular" | "conic" | "orthographic";
  rotate?: [number, number] | [number, number, number]; // d3 rotate: [-centerLon, -centerLat]; for the antimeridian
  parallels?: [number, number]; // conic
  graticule?: number | false; // degrees between lines (default 10)
  borders?: ("countries" | "states")[]; // default ["countries"]
  oceanLabels?: boolean; // ATLANTIC OCEAN... (default true)
  waterlines?: number; // engraved rings along the coasts (default 4, 0 = none)
  detail?: "auto" | "10m" | "50m" | "110m"; // coast scale (auto: 110m world, 50m region, 10m close-up)
  compass?: GeoRef | false; // compass rose drawn on the sea
  lang?: "en" | "fr"; // language of the base decorations (ocean names, cartouche header); default "en"
  // old-map title box: pinned to a sea spot ("at", kept inside the safe area) or fixed on screen; t1 = frame it leaves
  cartouche?: { at?: GeoRef; title: string; sub?: string; t0?: number; t1?: number } | null;
  relief?: string[]; // engraved relief layers, coarse to fine (scripts/make_relief.py names: "med_z6", "maghreb_z8"...)
  reliefOpacity?: number; // default 1
  reliefLayers?: ReliefLayer[]; // filled by build_timeline.py from public/relief/<name>.json
};

export type ReliefLayer = { name: string; src: string; size: [number, number]; plate: [number, number, number, number] };

export type Place = { at: LonLat; label?: string };

export type RegionDef = {
  countries?: string[]; // Natural Earth names ("United Kingdom") or ISO numeric ids ("826")
  states?: string[]; // US states (us-atlas names)
  polygon?: LonLat[]; // hand-traced outline (from a sourced map), closed automatically
  geojson?: string; // public/ path to a GeoJSON file copied by build_timeline.py
  label?: string;
};

export type CameraKey = {
  at: number; // frame the move starts
  dur: number; // frames of the move (0 = cut)
  move: "fly" | "glide" | "cut";
  fit?: GeoRef[]; // frame these places / regions
  center?: GeoRef;
  span?: number; // km visible across the focus area (with center)
  pad?: number; // margin around a fit, fraction (default 0.18)
  rotate?: number; // degrees, screen rotation of the map
  drift?: number; // slow push-in after the move, fraction per second (default 0.012)
  tilt?: number; // degrees: the map leans back like a sheet on a table (2.5D), 0 = flat (default)
};

type Life = { id: string; t0: number; t1: number; scene: string }; // visible from t0, gone (after a short fade) at t1

export type RegionLayer = Life & {
  kind: "region";
  region: string;
  fill?: string; // palette name or CSS color (default "ochre")
  hatch?: boolean; // diagonal engraved hatching over the fill (default true)
  reveal?: "paint" | "fade" | "flash" | "none";
  dur?: number;
  opacity?: number;
  landClip?: boolean; // clip the fill to the drawn land (default true; false for sea areas)
};

export type RouteLayer = Life & {
  kind: "route";
  from: GeoRef;
  to: GeoRef;
  via?: GeoRef[];
  curve?: "arc" | "straight" | "great";
  bend?: number; // arc bulge, fraction of the distance (default 0.18, negative = other side)
  style?: "dashed" | "solid" | "dotted" | "marker";
  color?: string;
  width?: number;
  draw?: number; // frames to draw the line
  arrow?: boolean;
  traveler?: string; // icon riding the head of the line ("ship", "letter", "plane")
  travelerSize?: number;
  travelerAccent?: string; // colour of the traveler's accent (the train's cab...): palette name or CSS
  casing?: string; // a darker edge under the line (palette name or CSS): a light route on a pale map
  label?: string;
};

export type PinLayer = Life & {
  kind: "pin";
  at: GeoRef;
  style?: "dot" | "x" | "star" | "ring" | "none";
  label?: string;
  labelStyle?: "tag" | "caps" | "marker" | "serif";
  side?: "right" | "left" | "top" | "bottom";
  color?: string;
};

export type LabelLayer = Life & {
  kind: "label";
  at: GeoRef;
  text: string;
  style?: "ocean" | "country" | "caps" | "tag" | "marker" | "serif";
  size?: number;
  rot?: number;
  color?: string;
};

export type IconLayer = Life & {
  kind: "icon";
  at: GeoRef;
  icon: string; // components/icons.tsx (ship, chest, crown, king...)
  size?: number;
  count?: number; // scatter several (chests in the harbour)
  spread?: number; // px radius of the scatter
  anim?: "pop" | "drop" | "splash" | "bob" | "shake" | "none";
  style?: "cutout" | "ink";
  rot?: number;
  flip?: boolean;
  dx?: number;
  dy?: number;
  label?: string;
};

export type ArrowLayer = Life & {
  kind: "arrow";
  from: GeoRef;
  to: GeoRef;
  color?: string;
  bend?: number;
  width?: number;
  draw?: number;
};

export type CircleLayer = Life & {
  kind: "circle";
  at: GeoRef;
  r?: number; // px
  color?: string;
  draw?: number;
};

export type ZoneLayer = Life & {
  kind: "zone";
  at: GeoRef;
  km: number; // radius on the ground
  color?: string;
};

export type LineLayer = Life & {
  kind: "line";
  points: GeoRef[];
  style?: "dashed" | "solid" | "front";
  color?: string;
  width?: number;
  draw?: number;
  label?: string;
};

export type MapLayer = RegionLayer | RouteLayer | PinLayer | LabelLayer | IconLayer | ArrowLayer | CircleLayer | ZoneLayer | LineLayer;

// Screen-space overlays (collage elements on top of the map).
export type FigOverlay = Life & { kind: "fig"; n: number; text: string; sub?: string; mark?: string[]; markAt?: number; tag?: string };
export type NoteOverlay = Life & {
  kind: "note";
  text: string;
  pos?: [number, number] | string; // px or a named slot (see overlays/slots.ts)
  near?: GeoRef; // write next to a place on the map
  dx?: number;
  dy?: number;
  size?: number;
  rot?: number;
  color?: string;
  underline?: boolean;
};
export type RansomOverlay = Life & {
  kind: "ransom";
  text: string;
  pos?: [number, number] | string;
  near?: GeoRef;
  size?: number;
  landAt?: number; // the last letter is down at this frame (numbers: at the end of the spoken number)
  sub?: string; // small caption under it ("CHESTS OF TEA")
  count?: boolean; // digits roll up to the value before landing
  tones?: "mixed" | "ink" | "gold"; // colours of the cut-out letters (default mixed; ink: black and paper only; gold: + gold)
};
export type StampOverlay = Life & { kind: "stamp"; text: string; pos?: [number, number] | string; rot?: number; color?: string; size?: number; impact?: boolean };
export type PaperOverlay = Life & {
  kind: "paper";
  title: string;
  lines?: string[];
  sign?: string;
  pos?: [number, number] | string;
  rot?: number;
  width?: number;
  stamp?: string;
};
export type FigureOverlay = Life & { kind: "figure"; icon: string; pos?: [number, number] | string; size?: number; label?: string; rot?: number; flip?: boolean };
// a drawn historical scene (remotion/src/tableaux): full frame, own camera, characters keyed on cues (absolute frames)
export type TableauOverlay = Life & {
  kind: "tableau";
  art: string;
  cues?: Record<string, number>;
  origin?: GeoRef; // match cut: the scene opens from this place on the map
  v?: string; // variant of the scene (the same set for another moment: "night", "1867", "end"...), read by the scene
  enter?: "print" | "cut"; // print (default): laid on the map, then the camera pushes in; cut: full frame at once
  exit?: "print" | "cut"; // print (default): shrinks back to a print and slides away; cut: hard cut to the next shot
};

// ---- archive layer (overlays/Archive.tsx) ----
// a reconstructed document (letter, ledger, gazette): lines typed or handwritten, a highlighter sweeps one line at markAt
export type DocumentOverlay = Life & {
  desk?: boolean; // full-frame merchant desk behind the sheet (abacus, inkwell, quill): a hard cut from the map
  signAt?: number; // highlighter on the signature
  kind: "document";
  look?: "letter" | "ledger" | "gazette";
  title: string;
  head?: string; // small line above the title (place, date)
  lines: string[];
  mark?: number; // index of the line to highlight
  markAt?: number;
  sign?: string;
  seal?: boolean; // red wax seal
  pos?: [number, number] | string;
  rot?: number;
  width?: number;
  label?: string; // default "RECONSTITUTION"
};
// an identity card / medallion for a character as soon as they are named
export type PortraitOverlay = Life & {
  kind: "portrait";
  who?: string; // a drawn head ("hussein", "deval"), else `icon`
  icon?: string;
  name: string;
  role?: string;
  dates?: string;
  pos?: [number, number] | string;
  rot?: number;
  stamp?: string; // stamped across the card at stampAt
  stampAt?: number;
};
// close-up on an object, full frame (the map dims behind it)
export type MacroOverlay = Life & { kind: "macro"; icon: string; label?: string; sub?: string; rot?: number };
// coins piled up: one coin per unit, piles change at each step (coins fly from the piles that lose to those that gain)
export type CoinStep = { at: number; landAt?: number; v: number[]; labels?: string[] };
export type CoinsOverlay = Life & {
  kind: "coins";
  steps: CoinStep[];
  unit?: string; // value under each pile: "14 MILLIONS" (none: no number shown)
  pos?: [number, number] | string;
  coin?: number; // coin diameter, px
  gold?: boolean;
};
// a wall calendar flipping its years (or months) from `from` to `to`, landing at landAt
export type CalendarOverlay = Life & { kind: "calendar"; from: number; to: number; landAt?: number; label?: string; pos?: [number, number] | string; full?: boolean }; // full: close-up on the desk, the map hidden
// physical transition: a torn sheet sweeps across the frame (the cut happens under it)
export type WipeOverlay = Life & { kind: "wipe"; style?: "tear"; dir?: "left" | "right" | "up" };

// a full-frame drawn set (hard cut from the map): its animation beats are words of the narration (cues)
export type SetLine = { text: string; amount?: string; at?: number; strikeAt?: number };
export type SetStep = { at: number; landAt?: number; v: number[] }; // accounts: units on [row, left pan, right pan]
export type SetOverlay = Life & {
  kind: "set";
  art: "desk" | "casbah" | "split" | "accounts" | "blockade";
  cues?: Record<string, number>;
  // casbah: the medallion
  who?: string;
  icon?: string;
  name?: string;
  role?: string;
  dates?: string;
  stamp?: string;
  // desk: letterpress line(s); split / accounts: plates
  text?: string;
  sub?: string;
  labels?: string[];
  lines?: SetLine[];
  steps?: SetStep[];
  unit?: string;
};
// ---- period shots (scenes/PeriodShot.tsx): the families of shots that are not the map, built in depth
// (background with parallax, a lit middle ground, an active foreground). One per storyboard scene ("shot").
export type ShotDoc = {
  // column: a 19th-century newspaper page set in small type (masthead, date rule, section, body), no photo;
  // certificate: an engraved share or bond (guilloche border, rosettes, seal)
  look?: "letter" | "telegram" | "newspaper" | "ledger" | "report" | "file" | "column" | "certificate";
  paper?: string; // newspaper, column: the masthead (default "LATE EDITION"; a real title only if the source is that paper)
  section?: string; // column: the section heading under the date rule ("HORS PARIS")
  title?: string;
  head?: string; // small line above the title (place, date)
  lines?: string[];
  mark?: number | number[]; // line(s) swept by the highlighter at markAt
  markAt?: number;
  markStyle?: "highlight" | "underline"; // the highlighter (default) or a hand-drawn ink underline
  markColor?: string; // underline colour: palette name or CSS (default "red")
  strike?: number | number[]; // line(s) struck out in red ink at strikeAt
  strikeAt?: number;
  sign?: string;
  signAt?: number;
  stamp?: string;
  stampAt?: number;
  torn?: boolean; // torn edge at the bottom (default true)
  label?: string | false; // default "RECONSTITUTION" (a scan: default "ARCHIVE")
  rot?: number;
  stampColor?: string; // palette name or CSS (default "red")
  stampPos?: [number, number]; // where the stamp falls: x, y as fractions of the sheet (default: its lower right corner)
  src?: string; // a photograph or scan of the real document (episode image, licence in facts.json), shown instead of a drawn one
  crop?: [number, number, number, number]; // part of the scan shown: x, y, w, h as fractions of the image (default all of it)
  ratio?: number; // height / width of the part shown (default 1.3)
  box?: [number, number, number, number]; // scan: x, y, w, h (fractions of the part shown) swept at markAt
  scribble?: number; // lines of illegible handwriting: a letter shown without quoting its words
};
export type PersonKind = "man" | "woman" | "worker" | "soldier" | "official" | "child" | "crowd";
export type ShotFigure = {
  who: PersonKind | "carriage"; // carriage: a closed horse-drawn cab (fiacre) with its driver, lamps lit at night
  x?: number; // 0-1 across the frame
  depth?: number; // 0 far (small, hazy) - 1 near (big, sharp)
  walk?: number; // -1 walks left, 1 right, 0 stands
  at?: number; // enters (walks in or appears) on this frame
  act?: "stand" | "read" | "point" | "wait" | "work";
  flip?: boolean;
  label?: string; // name tag under the figure
};
export type WallItem = {
  kind: "clipping" | "photo" | "note" | "headline" | "telegram" | "card";
  text?: string;
  sub?: string;
  src?: string; // photo: an image of the episode (licence in facts.json), else a drawn reconstruction
  who?: PersonKind; // photo without src: period silhouette(s) of the era, in halftone
  icon?: string; // ... or a drawn object (components/icons.tsx)
  at?: number; // lands on this frame (a word of the voice)
  x?: number; // 0-1 of the wall (default: laid out automatically)
  y?: number;
  rot?: number;
  w?: number; // px width
  stamp?: string;
  stampAt?: number; // the stamp falls on this frame (default: 10 frames after the piece lands)
  stampColor?: string; // palette name or CSS (default "red")
  accent?: string; // card: colour of the top band (palette name or CSS, default "red")
  mark?: string[]; // words highlighted in a clipping
};
export type ShotOverlay = Life & {
  kind: "shot";
  type: "desk" | "diorama" | "wall";
  move?: "push" | "pull" | "pan-left" | "pan-right" | "rise" | "drift";
  light?: "candle" | "gas" | "lamp" | "fluorescent" | "daylight" | "neon";
  cues?: Record<string, number>;
  year?: number; // dresses this shot for another year than the world's (a flashback, a ceremony years later)
  // desk
  doc?: ShotDoc;
  props?: string[];
  hero?: string; // a big object laid on the document, or alone on the desk: dynamite, revolver, medal, shares
  heroAt?: number; // the hero lands on this frame (default: there from the start)
  desk?: string; // this shot's desk surface (CSS colour; default the world's)
  deskTexture?: "wood" | "plain";
  wall?: "boiserie" | "wallpaper" | "plaster" | "panel" | "cork" | "brick" | "screens" | "concrete";
  // diorama
  // works: a 19th-century works by the water (wooden sheds, barrels, smoke), cue "blast" = the explosion;
  // hall: a ceremony stage (drapes, a white bust on a pedestal under a laurel wreath, obelisks, plants, audience), cue "applause"
  place?: "street" | "interior" | "printshop" | "harbor" | "works" | "hall";
  labels?: string[]; // hall: the words carved on the obelisks
  time?: "day" | "dusk" | "night";
  weather?: "clear" | "rain" | "fog" | "snow";
  figures?: ShotFigure[];
  sign?: string; // shop sign / poster text painted in the set
  // wall
  surface?: "cork" | "brick" | "plaster" | "wood";
  items?: WallItem[];
  thread?: boolean; // red thread linking the items in order
  pin?: string; // colour of the pin heads on cork or wood: palette name or CSS (default red)
};
export type Overlay =
  | ShotOverlay
  | SetOverlay
  | FigOverlay
  | NoteOverlay
  | RansomOverlay
  | StampOverlay
  | PaperOverlay
  | FigureOverlay
  | TableauOverlay
  | DocumentOverlay
  | PortraitOverlay
  | MacroOverlay
  | CoinsOverlay
  | CalendarOverlay
  | WipeOverlay;

export type SceneInfo = { id: string; from: number; dur: number; say: string };
export type SfxCue = { src: string; at: number; vol?: number };
// The world's grade changes over the video (a scene's "grade" in the storyboard): from `at` it blends in `dur` frames.
export type GradeKey = { at: number; dur: number; grade: World["grade"] };
export type Bed = { src: string; from: number; to: number; vol: number }; // looped ambience under one shot (rain, press...)

export type EpisodeData = {
  slug: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  voice: string;
  ambient?: string | null;
  ambientVolume?: number;
  ambientGain?: [number, number][] | null;
  words: Word[];
  emphasis: string[];
  captions: { style: "paper" | "bold" } | null;
  world?: World | null; // the episode's visual world, resolved by build_timeline (worlds.json preset + storyboard overrides)
  room?: string | null; // room tone of the world, looped under the whole video (hearth, press, teletype, hum, cicadas...)
  roomVolume?: number;
  beds?: Bed[];
  grades?: GradeKey[]; // grade changes (sepia archive -> a bright gold era...), absolute frames
  stutter?: number; // graphics on twos (default 2)
  palette?: Partial<Palette> | null;
  map: MapSpec;
  places: Record<string, Place>;
  regions: Record<string, RegionDef>;
  camera: CameraKey[]; // empty: no map in this episode (every scene is a full-frame shot)
  layers: MapLayer[];
  overlays: Overlay[];
  scenes: SceneInfo[];
  sfx: SfxCue[];
};

export type EpisodeProps = { slug: string; data?: EpisodeData };
