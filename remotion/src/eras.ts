// Era packs (eras.json): the period an episode is set in dictates its palette, colour grade, film grain, light,
// typefaces, desk props and wall. The storyboard picks one ("era": "1940s-wartime"); its own "palette" keys still win.
// Without an era the engine keeps the plain "engraved paper & ink" look of the first episodes.
import ERAS_JSON from "./eras.json";
import { applyFonts, applyPalette, type FontRoles, type Palette } from "./theme";

export type LightKind = "candle" | "gas" | "lamp" | "fluorescent" | "daylight" | "neon";
export type WallKind = "boiserie" | "wallpaper" | "plaster" | "panel" | "cork" | "brick";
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
export type EraPack = {
  id: string;
  label: string;
  palette: Partial<Palette>;
  grade: Grade;
  light: LightKind;
  wall: WallKind;
  props: string[];
  fonts: FontRoles;
  stutter: number;
};

const TABLE = ERAS_JSON as unknown as Record<string, Omit<EraPack, "id"> & { sound: unknown }>;
export const ERA_IDS = Object.keys(TABLE).filter((k) => !k.startsWith("_"));

// The default era of the shots when the episode has none: the 19th-century archive desk, without any grade.
const NEUTRAL: EraPack = { ...(TABLE["1860s-parchment"] as Omit<EraPack, "id">), id: "none", grade: { ...TABLE["1860s-parchment"].grade, tintOpacity: 0, scratches: 0, dust: 0, flicker: 0, grain: 0, filter: "none" } };

let current: EraPack = NEUTRAL;
export const era = (): EraPack => current;
export const eraYear = (): number => (current.id === "none" ? 1860 : parseInt(current.id.slice(0, 4), 10) || 2020);

/** Applies the era (palette, fonts) then the episode's own palette on top. Called once per frame (cheap). */
export const applyEra = (id: string | null | undefined, palette?: Partial<Palette> | null) => {
  if (id && !TABLE[id]) throw new Error(`era "${id}" unknown (${ERA_IDS.join(", ")})`);
  current = id ? { ...(TABLE[id] as Omit<EraPack, "id">), id } : NEUTRAL;
  applyPalette({ ...(id ? current.palette : {}), ...(palette ?? {}) });
  applyFonts(id ? current.fonts : null);
};
