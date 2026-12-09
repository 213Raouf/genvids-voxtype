// Drawing kit of the period shots: SVG defs (wood, paper fibre, depth-of-field blurs, real drop shadows, halftone),
// the organic camera (slow push or pan + a hand-held float) with parallax by depth, light sources, torn paper,
// highlighter, red-ink strike, rubber stamp. World units: 1920 tall, width = frame aspect x 1920 (1080 in 9:16).
import React from "react";
import { interpolate } from "remotion";
import { C, EASE, EASE_IN_OUT, F, clamp, rand } from "../theme";
import type { LightKind } from "../worlds";

export const H = 1920;

/** The text box of the frame in world units: where the important things go (safe area, above the captions). */
export type Box = { x0: number; y0: number; x1: number; y1: number; W: number };

// ------------------------------------------------------------------------------------------------ defs
export const KitDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <filter id={`${id}wood`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.003 0.06" numOctaves="3" seed="7" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.035  0 0 0 0 0.015  1.7 0 0 0 -0.6" />
    </filter>
    <filter id={`${id}fibre`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.18  0.9 0 0 0 -0.35" />
    </filter>
    <filter id={`${id}blotch`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0 0.12  1.2 0 0 0 -0.55" />
    </filter>
    {/* depth of field: the far wall and the foreground are out of focus */}
    <filter id={`${id}far`} x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="7" />
    </filter>
    <filter id={`${id}soft`} x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="2.2" />
    </filter>
    <filter id={`${id}near`} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    {/* a real cast shadow: a tight contact shadow plus a wide soft one, offset away from the light */}
    <filter id={`${id}shadow`} x="-20%" y="-20%" width="150%" height="150%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b1" />
      <feOffset in="b1" dx="4" dy="7" result="o1" />
      <feComponentTransfer in="o1" result="c1">
        <feFuncA type="linear" slope="0.55" />
      </feComponentTransfer>
      <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="b2" />
      <feOffset in="b2" dx="22" dy="34" result="o2" />
      <feComponentTransfer in="o2" result="c2">
        <feFuncA type="linear" slope="0.45" />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="c2" />
        <feMergeNode in="c1" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id={`${id}inkgrain`} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 2.25" result="holes" />
      <feComposite in="SourceGraphic" in2="holes" operator="in" result="speck" />
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="5" result="w" />
      <feDisplacementMap in="speck" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    {/* old photo: grey, contrasty, warm in the highlights */}
    <filter id={`${id}photo`} x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.1 0.5 0.92" />
        <feFuncG type="table" tableValues="0.08 0.45 0.86" />
        <feFuncB type="table" tableValues="0.06 0.38 0.74" />
      </feComponentTransfer>
    </filter>
    <pattern id={`${id}halftone`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <circle cx="4.5" cy="4.5" r="2.4" fill={C.ink} opacity="0.75" />
    </pattern>
    <pattern id={`${id}brick`} width="120" height="56" patternUnits="userSpaceOnUse">
      <rect width="120" height="56" fill="#7A3E2C" />
      <path d="M0,27 H120 M0,55 H120 M30,0 V27 M90,0 V27 M0,27 V55 M60,27 V55 M120,27 V55" stroke="#BDAF97" strokeWidth="4" />
    </pattern>
    <pattern id={`${id}damask`} width="140" height="180" patternUnits="userSpaceOnUse">
      <rect width="140" height="180" fill="#5E3B2C" />
      <path d="M70,20 Q100,60 70,90 Q40,60 70,20 Z M70,90 Q110,120 70,160 Q30,120 70,90 Z M0,90 Q20,110 0,130 M140,90 Q120,110 140,130" fill="#6E4A36" stroke="#7E5940" strokeWidth="2" />
    </pattern>
    <pattern id={`${id}cork`} width="60" height="60" patternUnits="userSpaceOnUse">
      <rect width="60" height="60" fill="#A97A4C" />
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} cx={rand(`ck${i}`) * 60} cy={rand(`cky${i}`) * 60} r={1 + rand(`ckr${i}`) * 2.4} fill={rand(`ckc${i}`) > 0.5 ? "#7E5530" : "#C49563"} />
      ))}
    </pattern>
    <pattern id={`${id}cobble`} width="70" height="34" patternUnits="userSpaceOnUse">
      <rect width="70" height="34" fill="#4A4540" />
      <rect x="3" y="3" width="30" height="13" rx="5" fill="#6A645C" />
      <rect x="37" y="3" width="30" height="13" rx="5" fill="#645E56" />
      <rect x="-15" y="19" width="30" height="13" rx="5" fill="#625C55" />
      <rect x="19" y="19" width="30" height="13" rx="5" fill="#6C665E" />
      <rect x="53" y="19" width="30" height="13" rx="5" fill="#666058" />
    </pattern>
  </defs>
);

// ------------------------------------------------------------------------------------------------ camera
export type Cam = { z: number; px: number; py: number; rot: number };

/** Organic camera of a shot: one slow move over its life plus a hand-held float (never frozen). */
export const camAt = (f: number, len: number, move: string, seed: string): Cam => {
  const t = interpolate(f, [0, len], [0, 1], clamp);
  const e = EASE_IN_OUT(t);
  const fl = { x: Math.sin(f / 47 + rand(seed) * 6) * 5, y: Math.cos(f / 61 + rand(`${seed}y`) * 6) * 4 };
  const rot = Math.sin(f / 90 + rand(`${seed}r`) * 6) * 0.35;
  const settle = interpolate(f, [0, 10], [1.035, 1], { ...clamp, easing: EASE }); // lands into the shot on the cut
  if (move === "pull") return { z: (1.1 - 0.08 * e) * settle, px: fl.x, py: fl.y, rot };
  if (move === "pan-left") return { z: 1.06 * settle, px: 90 - 180 * e + fl.x, py: fl.y, rot };
  if (move === "pan-right") return { z: 1.06 * settle, px: -90 + 180 * e + fl.x, py: fl.y, rot };
  if (move === "rise") return { z: 1.05 * settle, px: fl.x, py: 70 - 140 * e + fl.y, rot };
  if (move === "drift") return { z: 1.03 * settle, px: fl.x * 2, py: fl.y * 2, rot };
  return { z: (1 + 0.075 * e) * settle, px: fl.x, py: fl.y, rot }; // push (default)
};

/** A plane of the shot at depth d (0 = far, 1 = the subject, > 1 = foreground): far planes move less (parallax). */
export const Plane: React.FC<{ d: number; cam: Cam; cx: number; cy: number; children: React.ReactNode; filter?: string; opacity?: number }> = ({ d, cam, cx, cy, children, filter, opacity }) => {
  const s = 1 + (cam.z - 1) * d;
  const r = cam.rot * d;
  return (
    <g filter={filter} opacity={opacity} transform={`translate(${cx} ${cy}) rotate(${r}) scale(${s}) translate(${-cx - cam.px * d} ${-cy - cam.py * d})`}>
      {children}
    </g>
  );
};

/** Short decaying jolt after an impact (a stamp slammed on the desk). */
export const jolt = (f: number, at: number | undefined, amp = 9): [number, number] => {
  if (at === undefined) return [0, 0];
  const t = f - at;
  if (t < 0 || t > 12) return [0, 0];
  const a = amp * Math.exp(-t / 3);
  return [Math.sin(t * 2.3) * a, Math.cos(t * 2.9) * a * 0.7];
};

// ------------------------------------------------------------------------------------------------ light
/** The light of the shot: its source drawn (candle, lamp...) is elsewhere; this is the pool and the dark corners. */
export const LightPool: React.FC<{ kind: LightKind; x: number; y: number; W: number; f: number; id: string; warm: number; strength?: number }> = ({ kind, x, y, W, f, id, warm, strength = 1 }) => {
  const flick =
    kind === "candle" ? 1 + Math.sin(f / 2.3) * 0.05 + Math.sin(f / 5.7) * 0.04 + (rand(`cf${Math.floor(f / 2)}`) - 0.5) * 0.06
    : kind === "gas" ? 1 + Math.sin(f / 6.1) * 0.025
    : kind === "fluorescent" ? 1 + (rand(`fl${Math.floor(f / 2)}`) > 0.97 ? -0.15 : 0)
    : 1;
  const col = kind === "candle" ? "#FFC46B" : kind === "gas" ? "#FFD48A" : kind === "lamp" ? "#FFE2A6" : kind === "fluorescent" ? "#E6F4EE" : kind === "neon" ? "#8FD3FF" : "#FFF4DC";
  const dark = kind === "daylight" || kind === "fluorescent" ? 0.32 : kind === "candle" ? 0.72 : 0.6;
  const r = kind === "candle" ? 900 : kind === "daylight" ? 1700 : 1200;
  return (
    <g style={{ mixBlendMode: "normal" }}>
      <defs>
        <radialGradient id={`${id}pool`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r * flick}>
          <stop offset="0" stopColor={col} stopOpacity={(0.2 + warm) * strength * flick} />
          <stop offset="0.4" stopColor={col} stopOpacity={0.04 * strength} />
          <stop offset="0.7" stopColor="#000" stopOpacity={dark * 0.55 * strength} />
          <stop offset="1" stopColor="#000" stopOpacity={dark * strength} />
        </radialGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id}pool)`} />
    </g>
  );
};

/** A candle in its brass holder; the flame flickers on its own (never stepped: fire is alive). */
export const Candle: React.FC<{ x: number; y: number; s?: number; f: number; id: string }> = ({ x, y, s = 1, f, id }) => {
  const sway = Math.sin(f / 3.1) * 3 + Math.sin(f / 1.7) * 1.5;
  const tall = 1 + Math.sin(f / 2.2) * 0.08;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}halo`}>
          <stop offset="0" stopColor="#FFD27A" stopOpacity="0.75" />
          <stop offset="0.3" stopColor="#FFB347" stopOpacity="0.25" />
          <stop offset="1" stopColor="#FFB347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={90} ry={22} fill="#000" opacity={0.35} />
      <path d="M-80,-6 Q0,26 80,-6 L70,-20 Q0,6 -70,-20 Z" fill="#B58A3A" stroke={C.ink} strokeWidth={2} />
      <path d="M-16,-20 L-14,-150 Q0,-158 14,-150 L16,-20 Z" fill="#F1E8D2" stroke={C.ink} strokeWidth={2} />
      <path d="M-14,-150 Q-4,-140 -2,-120 Q2,-136 14,-150" fill="#E3D6B8" />
      <line x1={0} y1={-152} x2={sway * 0.2} y2={-166} stroke={C.ink} strokeWidth={2.5} />
      <circle cx={0} cy={-200} r={260} fill={`url(#${id}halo)`} />
      <path d={`M0,-160 Q${-12 + sway * 0.3},${-180} ${sway},${-160 - 52 * tall} Q${12 + sway * 0.3},${-180} 0,-160 Z`} fill="#FFE7A0" />
      <path d={`M0,-162 Q${-5 + sway * 0.2},${-176} ${sway * 0.6},${-160 - 30 * tall} Q${5 + sway * 0.2},${-176} 0,-162 Z`} fill="#FFFFFF" opacity={0.85} />
    </g>
  );
};

/** Banker's lamp (green glass shade, brass stem): 1900s-1960s desks. */
export const BankerLamp: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={120} ry={26} fill="#000" opacity={0.35} />
    <ellipse cx={0} cy={-8} rx={90} ry={20} fill="#8C6A2A" stroke={C.ink} strokeWidth={2} />
    <rect x={-8} y={-190} width={16} height={180} fill="#B08A3A" stroke={C.ink} strokeWidth={2} />
    <path d="M-150,-170 Q0,-250 150,-170 L130,-150 Q0,-170 -130,-150 Z" fill="#2E5E3E" stroke={C.ink} strokeWidth={2.5} />
    <path d="M-120,-186 Q0,-232 120,-186" stroke="#7FB08A" strokeWidth={4} fill="none" opacity={0.6} />
    <path d="M-130,-150 Q0,-168 130,-150" stroke="#FFF2C4" strokeWidth={6} opacity={0.9} />
  </g>
);

// ------------------------------------------------------------------------------------------------ paper
/** A sheet with a torn edge (bottom or all around), fibres and stains. */
export const Sheet: React.FC<{ w: number; h: number; fill: string; id: string; seed: string; tear?: "bottom" | "all" | "none"; children?: React.ReactNode }> = ({ w, h, fill, id, seed, tear = "bottom", children }) => {
  const jag = (x0: number, y0: number, x1: number, y1: number, amp: number) => {
    const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 16));
    let d = "";
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const nx = -(y1 - y0);
      const ny = x1 - x0;
      const len = Math.hypot(nx, ny) || 1;
      const k = (rand(`${seed}${x0}${y0}${i}`) - 0.5) * amp;
      d += ` L${x0 + (x1 - x0) * t + (nx / len) * k},${y0 + (y1 - y0) * t + (ny / len) * k}`;
    }
    return d;
  };
  const all = tear === "all";
  const d =
    `M0,0` +
    (all ? jag(0, 0, w, 0, 12) : ` L${w},0`) +
    (all ? jag(w, 0, w, h, 12) : ` L${w},${h}`) +
    (tear !== "none" ? jag(w, h, 0, h, 18) : ` L0,${h}`) +
    (all ? jag(0, h, 0, 0, 12) : " Z");
  const clip = `${id}${seed}clip`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${clip})`}>
        <rect width={w} height={h} filter={`url(#${id}fibre)`} opacity={0.5} />
        <rect width={w} height={h} filter={`url(#${id}blotch)`} opacity={0.35} />
        {children}
      </g>
      {tear !== "none" ? <path d={jag(w, h, 0, h, 18).replace(/^ L/, "M")} stroke="#FFFFFF" strokeWidth={3} opacity={0.6} fill="none" /> : null}
    </g>
  );
};

/** Text that never overflows: squeezed to `max` when the estimate is wider. */
export const FitText: React.FC<{ x: number; y: number; text: string; size: number; max: number; font: string; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number; italic?: boolean; spacing?: number; ratio?: number; opacity?: number }> = ({
  x,
  y,
  text,
  size,
  max,
  font,
  fill = C.ink,
  anchor = "start",
  weight,
  italic,
  spacing = 0,
  ratio = 0.52,
  opacity,
}) => {
  const est = text.length * size * ratio + text.length * spacing;
  return (
    <text
      x={x}
      y={y}
      fontFamily={font}
      fontSize={size}
      fill={fill}
      textAnchor={anchor}
      fontWeight={weight}
      fontStyle={italic ? "italic" : undefined}
      letterSpacing={spacing}
      opacity={opacity}
      {...(est > max ? { textLength: max, lengthAdjust: "spacingAndGlyphs" } : {})}
    >
      {text}
    </text>
  );
};

/** Yellow highlighter swept over [x, x + w] at frame `at` (rough edges, multiply). */
export const Highlight: React.FC<{ x: number; y: number; w: number; h: number; f: number; at: number; seed: string }> = ({ x, y, w, h, f, at, seed }) => {
  if (f < at) return null;
  const p = interpolate(f - at, [0, 9], [0, 1], { ...clamp, easing: EASE });
  const ww = w * p;
  const j = (k: string) => (rand(`${seed}${k}`) - 0.5) * 6;
  return (
    <path
      d={`M${x - 6},${y + j("a")} L${x + ww},${y + j("b")} L${x + ww + 4},${y + h + j("c")} L${x - 8},${y + h + j("d")} Z`}
      fill={C.marker}
      opacity={0.78}
      style={{ mixBlendMode: "multiply" }}
    />
  );
};

/** Red ink stroke striking a line out, drawn left to right from `at`. */
export const Strike: React.FC<{ x: number; y: number; w: number; f: number; at: number; seed: string }> = ({ x, y, w, f, at, seed }) => {
  if (f < at) return null;
  const p = interpolate(f - at, [0, 7], [0, 1], { ...clamp, easing: EASE });
  const k = (n: string) => (rand(`${seed}${n}`) - 0.5) * 10;
  return (
    <path
      d={`M${x - 10},${y + k("a")} Q${x + w * 0.5},${y + k("b") - 6} ${x + w + 10},${y + k("c")}`}
      stroke={C.red}
      strokeWidth={7}
      strokeLinecap="round"
      fill="none"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
    />
  );
};

/** Hand-drawn underline in `color` (a pen or brush stroke under a line of text), drawn left to right from `at`. */
export const Underline: React.FC<{ x: number; y: number; w: number; f: number; at: number; seed: string; color: string; width?: number }> = ({ x, y, w, f, at, seed, color, width = 6 }) => {
  if (f < at) return null;
  const p = interpolate(f - at, [0, 8], [0, 1], { ...clamp, easing: EASE });
  const k = (n: string) => (rand(`${seed}${n}`) - 0.5) * 7;
  return (
    <g>
      <path
        d={`M${x - 6},${y + k("a")} Q${x + w * 0.35},${y + 5 + k("b")} ${x + w * 0.6},${y + k("c")} T${x + w + 8},${y - 3 + k("d")}`}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        fill="none"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
      <path
        d={`M${x + w * 0.1},${y + 11 + k("e")} Q${x + w * 0.5},${y + 15 + k("f")} ${x + w * 0.92},${y + 9 + k("g")}`}
        stroke={color}
        strokeWidth={width * 0.55}
        strokeLinecap="round"
        fill="none"
        opacity={0.8}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - Math.max(0, p * 1.4 - 0.4)}
      />
    </g>
  );
};
/** Rubber stamp slammed at `at` (squash, ink grain). */
export const StampMark: React.FC<{ text: string; x: number; y: number; f: number; at: number; id: string; rot?: number; size?: number; color?: string }> = ({ text, x, y, f, at, id, rot = -9, size = 70, color }) => {
  if (f < at) return null;
  const s = interpolate(f - at, [0, 4, 6], [2.3, 0.94, 1], clamp);
  const w = text.length * size * 0.56 + 56;
  const h = size * 1.3;
  const col = color ?? C.red;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter={`url(#${id}inkgrain)`} opacity={0.9} style={{ mixBlendMode: "multiply" }}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={col} strokeWidth={7} />
      <rect x={-w / 2 + 9} y={-h / 2 + 9} width={w - 18} height={h - 18} fill="none" stroke={col} strokeWidth={2.5} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={F.display} fontSize={size} letterSpacing={3} fill={col}>
        {text}
      </text>
    </g>
  );
};

/** A handwritten signature written from `at`. */
export const Signature: React.FC<{ text: string; x: number; y: number; f: number; at: number; size?: number }> = ({ text, x, y, f, at, size = 54 }) => {
  if (f < at) return null;
  const p = interpolate(f - at, [0, 14], [0, 1], clamp);
  const w = text.length * size * 0.5 + 40;
  return (
    <g>
      <defs>
        <clipPath id={`sig${x}${y}`}>
          <rect x={x - 20} y={y - size * 1.2} width={w * p} height={size * 1.8} />
        </clipPath>
      </defs>
      <text x={x} y={y} fontFamily={F.hand} fontStyle="italic" fontSize={size} fill={C.blue} clipPath={`url(#sig${x}${y})`}>
        {text}
      </text>
    </g>
  );
};

/** Red pushpin (cork, wood) or a strip of yellowed tape (brick, plaster). */
export const Fixing: React.FC<{ x: number; y: number; kind: "pin" | "tape"; seed: string; color?: string }> = ({ x, y, kind, seed, color }) =>
  kind === "pin" ? (
    <g>
      <ellipse cx={x + 8} cy={y + 10} rx={14} ry={6} fill="#000" opacity={0.35} />
      <circle cx={x} cy={y} r={14} fill={color ?? "#B3261E"} stroke={C.ink} strokeWidth={2} />
      <circle cx={x - 4} cy={y - 4} r={4} fill="#FFFFFF" opacity={0.6} />
    </g>
  ) : (
    <rect x={x - 50} y={y - 16} width={100} height={32} fill="#E9DCB0" opacity={0.7} transform={`rotate(${(rand(seed) - 0.5) * 20} ${x} ${y})`} />
  );
