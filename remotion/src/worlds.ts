// The visual world of an episode: what the subject looks, feels and sounds like. Not only a period: a mood, a place,
// a climate, a milieu (a 1940s war ministry, a 1962 spy file, a scorched desert town, a 2024 crisis room...).
// Presets live in worlds.json; the storyboard picks one ("world": "1940s-wartime") or composes its own on top of one
// ("world": {"base": "ops-room", "year": 2019, "grade": {...}, "props": [...], "sky": {...}}). scripts/build_timeline.py
// resolves it (deep merge) and writes the full world into episode.json; the engine only applies it.
// Without a world the engine keeps the plain "engraved paper & ink" look of the first episodes.
import WORLDS_JSON from "./worlds.json";
import { EASE_IN_OUT, applyFonts, applyPalette, type FontRoles, type Palette } from "./theme";
import type { GradeKey } from "./types";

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

// ---- the grade over time: a storyboard scene's "grade" blends the look to another one (a sepia archive brightening into
// the gold of a ceremony, a flashback going cold). Numbers, the tint colour and the CSS filter all blend.
const IDENTITY: Record<string, [number, string]> = {
  sepia: [0, ""], grayscale: [0, ""], invert: [0, ""], saturate: [1, ""], contrast: [1, ""], brightness: [1, ""], opacity: [1, ""], "hue-rotate": [0, "deg"], blur: [0, "px"],
};
const parseFilter = (css: string): Map<string, [number, string]> => {
  const m = new Map<string, [number, string]>();
  for (const x of (css || "").matchAll(/([a-z-]+)\(\s*(-?[\d.]+)\s*([a-z%]*)\s*\)/g)) {
    const pct = x[3] === "%";
    m.set(x[1], [parseFloat(x[2]) / (pct ? 100 : 1), pct ? "" : x[3]]);
  }
  return m;
};
const blendFilter = (a: string, b: string, t: number): string => {
  const A = parseFilter(a);
  const B = parseFilter(b);
  const names = [...new Set([...A.keys(), ...B.keys()])];
  if (!names.length) return "none";
  return names
    .map((n) => {
      const id = IDENTITY[n] ?? [0, ""];
      const [va, ua] = A.get(n) ?? id;
      const [vb, ub] = B.get(n) ?? id;
      return `${n}(${+(va + (vb - va) * t).toFixed(4)}${ub || ua})`;
    })
    .join(" ");
};
const blendHex = (a: string, b: string, t: number): string => {
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return t < 0.5 ? a : b;
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
const blendGrade = (a: Grade, b: Grade, t: number): Grade => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const n = (x: number, y: number) => x + (y - x) * t;
  return {
    filter: blendFilter(a.filter, b.filter, t),
    tint: blendHex(a.tint, b.tint, t),
    tintBlend: t < 0.5 ? a.tintBlend : b.tintBlend,
    tintOpacity: n(a.tintOpacity, b.tintOpacity),
    grain: n(a.grain, b.grain),
    flicker: n(a.flicker, b.flicker),
    scratches: n(a.scratches, b.scratches),
    dust: n(a.dust, b.dust),
    vignette: n(a.vignette, b.vignette),
    warm: n(a.warm, b.warm),
  };
};
/** The grade at `frame`: the world's, then each change of the storyboard blended in over its duration. */
export const gradeAt = (base: Grade, keys: GradeKey[] | undefined, frame: number): Grade => {
  let g = base;
  for (const k of keys ?? []) {
    if (frame < k.at) break;
    g = blendGrade(g, k.grade, k.dur > 0 ? EASE_IN_OUT(Math.min(1, (frame - k.at) / k.dur)) : 1);
  }
  return g;
};
