// The visual world of an episode: what the subject looks, feels and sounds like. Not only a period: a mood, a place,
// a climate, a milieu (a 1940s war ministry, a 1962 spy file, a scorched desert town, a 2024 crisis room...).
// Presets live in worlds.json; the storyboard picks one ("world": "1940s-wartime") or composes its own on top of one
// ("world": {"base": "ops-room", "year": 2019, "grade": {...}, "props": [...], "sky": {...}}). scripts/build_timeline.py
// resolves it (deep merge) and writes the full world into episode.json; the engine only applies it.
// Without a world the engine keeps the plain "engraved paper & ink" look of the first episodes.
import WORLDS_JSON from "./worlds.json";
import { applyFonts, applyPalette, type FontRoles, type Palette } from "./theme";

export type LightKind = "candle" | "gas" | "lamp" | "fluorescent" | "daylight" | "neon";
export type WallKind = "boiserie" | "wallpaper" | "plaster" | "panel" | "cork" | "brick" | "screens" | "concrete";
export type Grade = {
  filter: string; // CSS filter on the whole picture (not the captions)
  tint: string; // colour laid over it
  tintBlend: "soft-light" | "multiply" | "overlay" | "color";
  tintOpacity: number;
  grain: number; // film grain opacity
  flicker: number; // exposure flicker amplitude (projected film)
  scratches: number; // 0-1: vertical scratches of a worn print
  dust: number; // 0-1: specks
  vignette: number; // 0-1
  warm: number; // 0-1: warm glow of the light sources
};
export type Sky = Partial<Record<"day" | "dusk" | "night", [string, string]>>;
export type World = {
  id: string;
  label: string;
  year: number; // dresses the people, the desk, the buildings, the ships, the lamps
  palette: Partial<Palette>;
  grade: Grade;
  light: LightKind;
  wall: WallKind;
  wallColor?: string; // tint of a plaster / concrete / screens wall
  desk?: string; // colour of the desk surface (default: the wood of the year)
  deskTexture?: "wood" | "plain";
  sky?: Sky; // diorama sky [top, horizon] by time of day: a scorched noon, a polar dusk...
  ground?: string; // diorama street ground (default: cobbles before 1950, asphalt after)
  props: string[];
  fonts: FontRoles;
  stutter: number;
};

const TABLE = WORLDS_JSON as unknown as Record<string, Omit<World, "id"> & { sound: unknown }>;
export const WORLD_IDS = Object.keys(TABLE).filter((k) => !k.startsWith("_"));

// The world of the shots when the episode has none: the 19th-century archive desk, without any grade.
const P = TABLE["1860s-parchment"];
const NEUTRAL: World = { ...P, id: "none", wall: "boiserie", grade: { ...P.grade, tintOpacity: 0, scratches: 0, dust: 0, flicker: 0, grain: 0, filter: "none" } };

let current: World = NEUTRAL;
export const world = (): World => current;
export const worldYear = (): number => current.year;

/** Applies the resolved world (palette, fonts) then the episode's own palette on top. Called once per frame (cheap). */
export const applyWorld = (w: World | null | undefined, palette?: Partial<Palette> | null) => {
  current = w ? { ...NEUTRAL, ...w } : NEUTRAL;
  applyPalette({ ...(w ? current.palette : {}), ...(palette ?? {}) });
  applyFonts(w ? current.fonts : null);
};
