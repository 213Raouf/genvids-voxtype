import { Easing, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

// "Engraved paper & ink": the palette of the vox-map format. An episode can override any key (storyboard "palette").
export const C = {
  paper: "#EFE8D6", // the sheet (cards, captions strip)
  sea: "#E3DAC4", // ocean ground, under the engraved hatching
  land: "#F5F0E3", // land not highlighted
  ink: "#1F1B16", // lines, text
  inkSoft: "#5B5246", // secondary lines
  ochre: "#D7A332", // highlighted territory (the yellow of the format)
  marker: "#F5D033", // highlighter / FIG tag yellow
  red: "#C4372C", // alert, conflict, stamps
  blue: "#2E4D73", // second side of a two-pole story
  green: "#4F7A4A", // third side, rarely
  card: "#FAF6EC", // paper cards
  seaLine: "#1F1B16", // engraved lines on the sea (graticule, water lines, wave hatching)
  seaInk: "#1F1B16", // lettering laid on the sea (ocean names)
  gold: "#C9A04A", // gilding: medallion rims, seals, coins
};
export type Palette = typeof C;
export type Tone = keyof Palette;

const DEFAULT_C = { ...C };
export const applyPalette = (override?: Partial<Palette> | null) => {
  Object.assign(C, DEFAULT_C, override ?? {});
};

// A color name of the palette ("ochre", "red") or any CSS color ("#123456").
export const tone = (t: string | undefined, fallback: Tone = "ink"): string => {
  if (!t) return C[fallback];
  return (C as Record<string, string>)[t] ?? t;
};

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Fonts bundled in public/fonts (SIL OFL / Apache 2.0, see public/fonts/LICENSES.md): renders work offline.
const FONTS: [string, string, string, string?][] = [
  ["Libre Caslon Text", "libre-caslon-text-latin-400-normal.woff2", "400"],
  ["Libre Caslon Text", "libre-caslon-text-latin-400-italic.woff2", "400", "italic"],
  ["Libre Caslon Text", "libre-caslon-text-latin-700-normal.woff2", "700"],
  ["IM Fell English", "im-fell-english-latin-400-normal.woff2", "400"],
  ["IM Fell English", "im-fell-english-latin-400-italic.woff2", "400", "italic"],
  ["Permanent Marker", "permanent-marker-latin-400-normal.woff2", "400"],
  ["Anton", "anton-latin-400-normal.woff2", "400"],
  ["Abril Fatface", "abril-fatface-latin-400-normal.woff2", "400"],
  ["Bebas Neue", "bebas-neue-latin-400-normal.woff2", "400"],
  ["Special Elite", "special-elite-latin-400-normal.woff2", "400"],
  ["Inter", "inter-latin-500-normal.woff2", "500"],
  ["Inter", "inter-latin-700-normal.woff2", "700"],
  ["Inter", "inter-latin-900-normal.woff2", "900"],
  ["Courier Prime", "courier-prime-latin-400-normal.woff2", "400"],
  ["Courier Prime", "courier-prime-latin-700-normal.woff2", "700"],
  ["Saira Stencil One", "saira-stencil-one-latin-400-normal.woff2", "400"], // 1940s military stencil
  ["Old Standard TT", "old-standard-tt-latin-400-normal.woff2", "400"], // 1900s newsprint
  ["Old Standard TT", "old-standard-tt-latin-700-normal.woff2", "700"],
  ["Jost", "jost-latin-400-normal.woff2", "400"], // 1960s geometric (Futura-like)
  ["Jost", "jost-latin-700-normal.woff2", "700"],
];
FONTS.forEach(([family, file, weight, style]) => {
  loadFont({ family, url: staticFile(`fonts/${file}`), weight, style: style ?? "normal" }).catch(() => undefined);
});

export const SERIF = "'Libre Caslon Text', 'Times New Roman', serif"; // cards, captions, map names
export const ENGRAVED = "'IM Fell English', 'Libre Caslon Text', serif"; // oceans, cartouches, old-map titles
export const MARKER = "'Permanent Marker', 'Comic Sans MS', cursive"; // handwritten notes
export const TYPE = "'Courier Prime', 'Courier New', monospace"; // FIG tags, dates on tape
export const ELITE = "'Special Elite', 'Courier Prime', monospace"; // typewritten documents
export const SANS = "Inter, Helvetica, Arial, sans-serif";

// Typographic roles, set by the era pack of the episode (eras.ts, applyEra): FIG headlines, tags and dates,
// documents, letterpress / headlines, handwriting. Without an era: the default "engraved paper & ink" faces.
const DEFAULT_F = { head: SERIF, tag: TYPE, doc: ELITE, display: "Anton, Impact, sans-serif", hand: MARKER };
export const F = { ...DEFAULT_F };
export type FontRoles = typeof F;
export const applyFonts = (override?: Partial<FontRoles> | null) => {
  Object.assign(F, DEFAULT_F, override ?? {});
};
export const RANSOM_FONTS = [
  "Anton, Impact, sans-serif",
  "'Abril Fatface', Georgia, serif",
  "'Libre Caslon Text', serif",
  "'Courier Prime', monospace",
  "'Bebas Neue', Impact, sans-serif",
  "'Permanent Marker', cursive",
  "Inter, sans-serif",
];

// Safe zones. Vertical 1080x1920: the bottom ~25 % and the right edge are covered by the Shorts/TikTok/Reels UI.
// "focus" = where the camera centres what the beat is about (below the FIG card, above the captions).
export type Layout = {
  w: number;
  h: number;
  left: number;
  right: number;
  top: number;
  visualBottom: number;
  captionsTop: number;
  focus: { x0: number; y0: number; x1: number; y1: number };
  card: { x: number; y: number; maxW: number };
};

export const layoutFor = (w: number, h: number): Layout => {
  if (h > w) {
    // 9:16
    const s = w / 1080;
    return {
      w,
      h,
      left: 70 * s,
      right: w - 150 * s,
      top: 200 * s,
      visualBottom: 1180 * s,
      captionsTop: 1250 * s,
      focus: { x0: 90 * s, y0: 520 * s, x1: w - 140 * s, y1: 1160 * s },
      card: { x: 70 * s, y: 210 * s, maxW: 640 * s },
    };
  }
  // 16:9 or square
  const s = h / 1080;
  return {
    w,
    h,
    left: 90 * s,
    right: w - 90 * s,
    top: 70 * s,
    visualBottom: h - 170 * s,
    captionsTop: h - 210 * s,
    focus: { x0: w * 0.3, y0: 120 * s, x1: w - 120 * s, y1: h - 230 * s },
    card: { x: 80 * s, y: 70 * s, maxW: 620 * s },
  };
};

// Deterministic pseudo-random (same seed = same value on every frame and every render).
export const rand = (seed: number | string): number => {
  let h = 2166136261;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
};

// Collage feel: graphics move on twos (15 images/s) while the camera stays smooth at 30 fps.
export const stepped = (frame: number, step: number) => (step > 1 ? Math.floor(frame / step) * step : frame);
