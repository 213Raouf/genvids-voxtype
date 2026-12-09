// Drawing kit for the tableaux (hand-coloured engravings, 1820s-1830s lithographs): ink lines, washes that bleed a
// little past the line, hatching for shadows, keyframes. Everything is SVG in "world" units of the tableau.
import React from "react";
import { interpolate } from "remotion";
import { EASE, EASE_IN_OUT, clamp } from "../theme";

export const INK = "#1F1B16";
export const W = {
  // muted washes of the period (hand-coloured prints): never pure, always a little grey or brown
  lime: "#EEE6D2", // lime-washed wall
  limeShade: "#D9CCAF",
  stone: "#CFC3A8",
  marble: "#E9E3D4",
  wood: "#7A4A2A",
  woodLight: "#A06A3E",
  red: "#9E2B25", // madder
  redDark: "#6E1C18",
  green: "#3F6B4F",
  greenDark: "#2B4A37",
  blue: "#2F4D73",
  blueDark: "#1F3350",
  navy: "#22304A",
  ochre: "#C9962E",
  gold: "#C8A040",
  goldLight: "#E3C46E",
  skin: "#D9A57E",
  skinShade: "#B98060",
  skinOld: "#D8A88A",
  white: "#F4EFE2",
  whiteShade: "#D8D0BC",
  sky: "#BFD0D6",
  sea: "#6F93A0",
  seaDark: "#4E717E",
  sand: "#E2D2AE",
  carpet: "#8E2A22",
  carpetDark: "#5E1915",
  tileGreen: "#4B7A5C",
  tileBlue: "#3E6488",
  tileOchre: "#C79A3A",
};

/** Filters and patterns shared by every tableau (put once at the top of the SVG). */
export const Defs: React.FC<{ seed?: number }> = ({ seed = 3 }) => (
  <defs>
    {/* wash: the colour bleeds and wobbles a little, like watercolour laid by hand over the print */}
    <filter id="wash" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d" />
      {/* paper grain: darkens the colour a little here and there, the wash stays opaque */}
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={seed + 1} result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0.14 0.86  0 0 0 0.14 0.86  0 0 0 0.14 0.86  0 0 0 0 1" result="gg" />
      <feComposite in="gg" in2="d" operator="in" result="gi" />
      <feBlend in="d" in2="gi" mode="multiply" />
    </filter>
    {/* ink: a slightly shaky line */}
    <filter id="ink" x="-2%" y="-2%" width="104%" height="104%">
      <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="1" seed={seed + 2} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    {/* soft shadow under figures */}
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    {/* light on the figures and the sets: one shared gradient per side (cheap, no filter) */}
    <linearGradient id="shR" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0.38" stopColor="#140C06" stopOpacity="0" />
      <stop offset="1" stopColor="#140C06" stopOpacity="0.42" />
    </linearGradient>
    <linearGradient id="shL" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0.38" stopColor="#140C06" stopOpacity="0" />
      <stop offset="1" stopColor="#140C06" stopOpacity="0.42" />
    </linearGradient>
    <linearGradient id="shD" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.35" stopColor="#140C06" stopOpacity="0" />
      <stop offset="1" stopColor="#140C06" stopOpacity="0.32" />
    </linearGradient>
    <linearGradient id="shU" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0.5" stopColor="#FFF6DC" stopOpacity="0" />
      <stop offset="1" stopColor="#FFF6DC" stopOpacity="0.22" />
    </linearGradient>
    <radialGradient id="gshadow">
      <stop offset="0" stopColor="#140C06" stopOpacity="0.42" />
      <stop offset="1" stopColor="#140C06" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glowWarm">
      <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.95" />
      <stop offset="0.25" stopColor="#FFC566" stopOpacity="0.5" />
      <stop offset="1" stopColor="#FF9A2E" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glowFire">
      <stop offset="0" stopColor="#FFFBE8" stopOpacity="1" />
      <stop offset="0.3" stopColor="#FFD25A" stopOpacity="0.9" />
      <stop offset="0.65" stopColor="#F26B1D" stopOpacity="0.6" />
      <stop offset="1" stopColor="#B3260F" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glowCool">
      <stop offset="0" stopColor="#E8F2FF" stopOpacity="0.8" />
      <stop offset="1" stopColor="#9DB8E0" stopOpacity="0" />
    </radialGradient>
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeWidth="1.1" strokeOpacity="0.55" />
    </pattern>
    <pattern id="hatchFine" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="4.5" stroke={INK} strokeWidth="0.8" strokeOpacity="0.5" />
    </pattern>
    <pattern id="cross" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeWidth="1" strokeOpacity="0.55" />
      <line x1="0" y1="0" x2="7" y2="0" stroke={INK} strokeWidth="1" strokeOpacity="0.4" />
    </pattern>
    <pattern id="hatchV" width="6" height="6" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="6" stroke={INK} strokeWidth="1" strokeOpacity="0.45" />
    </pattern>
  </defs>
);

/** A shape coloured with a wash, then inked. `shade` adds hatching over part of it (a second path). */
export const Shape: React.FC<{
  d: string;
  fill?: string;
  stroke?: number;
  hatch?: "hatch" | "hatchFine" | "cross" | "hatchV";
  shade?: string;
  opacity?: number;
  noInk?: boolean;
}> = ({ d, fill, stroke = 2.2, hatch, shade, opacity = 1, noInk }) => (
  <g opacity={opacity}>
    {fill ? <path d={d} fill={fill} filter="url(#wash)" /> : null}
    {shade ? <path d={shade} fill={`url(#${hatch ?? "hatch"})`} /> : hatch ? <path d={d} fill={`url(#${hatch})`} /> : null}
    {noInk ? null : <path d={d} fill="none" stroke={INK} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" filter="url(#ink)" />}
  </g>
);

/** Ink-only lines (folds, details). */
export const Lines: React.FC<{ d: string; w?: number; o?: number; color?: string }> = ({ d, w = 1.6, o = 0.85, color = INK }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeOpacity={o} strokeLinecap="round" strokeLinejoin="round" />
);

// ---- keyframes -------------------------------------------------------------------------------------------
export type Key = [number, number]; // [frame, value]

/** Value at frame f from [frame, value] keys (eased in-out between keys). */
export const kf = (f: number, keys: Key[], ease = EASE_IN_OUT): number => {
  if (keys.length === 1) return keys[0][1];
  const xs = keys.map((k) => k[0]);
  const ys = keys.map((k) => k[1]);
  for (let i = 1; i < xs.length; i++) if (xs[i] <= xs[i - 1]) xs[i] = xs[i - 1] + 0.001;
  return interpolate(f, xs, ys, { ...clamp, easing: ease });
};

/** 0 -> 1 between frames a and a + d. */
export const ramp = (f: number, a: number, d: number, ease = EASE) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });

/** Blink: eyes closed for 3 frames every ~3 s (deterministic). */
export const blink = (f: number, offset = 0) => {
  const p = (f + offset) % 97;
  return p < 3 ? 1 : 0;
};

/** Talking mouth: 0 closed .. 1 open, on twos, while speaking between frames a and b. */
export const talk = (f: number, a: number, b: number, seed = 1) => {
  if (f < a || f > b) return 0;
  const t = Math.floor(f / 2);
  const v = Math.abs(Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 0.63 + seed * 2) * 0.4);
  return Math.min(1, v * 1.1);
};

// ---- organic shapes -----------------------------------------------------------------------------------------
export type P = [number, number];

/** Smooth path through points (Catmull-Rom), as "C" segments continuing from the first point. */
const through = (pts: P[]): string => {
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

/** A closed smooth blob through points. */
export const blob = (pts: P[]): string => {
  const n = pts.length;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d + " Z";
};

/** A smooth open line through points. */
export const curve = (pts: P[]): string => `M${pts[0][0]},${pts[0][1]}${through(pts)}`;

/** A tube along a polyline (an arm, a leg, a sleeve) with a width at each point, round ends. */
export const limb = (pts: P[], ws: number[]): string => {
  const n = pts.length;
  const L: P[] = [];
  const R: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const h = ws[i] / 2;
    L.push([pts[i][0] - dy * h, pts[i][1] + dx * h]);
    R.push([pts[i][0] + dy * h, pts[i][1] - dx * h]);
  }
  const he = ws[n - 1] / 2;
  const hs = ws[0] / 2;
  const Rr = [...R].reverse();
  return `M${L[0][0].toFixed(1)},${L[0][1].toFixed(1)}${through(L)} A${he},${he} 0 0 0 ${Rr[0][0].toFixed(1)},${Rr[0][1].toFixed(1)}${through(Rr)} A${hs},${hs} 0 0 0 ${L[0][0].toFixed(1)},${L[0][1].toFixed(1)} Z`;
};

/** Joint chain: from a start point, segments of given lengths at absolute angles (deg, 0 = straight down,
 * positive = towards the viewer's left). Returns every joint. */
export const chain = (start: P, lens: number[], angles: number[]): P[] => {
  const out: P[] = [start];
  let [x, y] = start;
  lens.forEach((l, i) => {
    const a = (angles[i] * Math.PI) / 180;
    x += -Math.sin(a) * l;
    y += Math.cos(a) * l;
    out.push([x, y]);
  });
  return out;
};

export const mid = (a: P, b: P, t = 0.5): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
