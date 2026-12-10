// Shared pieces of the Mona Lisa episode (1911-1913, Paris and Florence; today at the Louvre).
//
// Real images (public domain, Wikimedia Commons, licences in episodes/006-mona-lisa-vanished/facts.json), served from
// remotion/public/mona/: the painting (C2RMF scan), the empty wall of the Salon Carré (August 1911), Peruggia's police
// photographs (1909, faces only: the French labels of the card are cropped out), the front page of the Victoria Daily
// Times of 12 December 1913 (English), Poggi inspecting the painting at the Uffizi (December 1913).
// The drawn people are reconstructions: Peruggia after his 1909 photographs (dark short hair, curled moustache, 29 in
// 1911), Geri, Poggi, the inspector, the policemen and the crowds are generic people of 1911-1914.
import React from "react";
import { staticFile } from "remotion";
import { INK } from "../art";
import { dark, light, type Look, type Wear } from "../rig";
import type { Tint } from "../kit/city";

export const IMG = {
  mona: staticFile("mona/mona_lisa.jpg"), // 960 x 1431
  wall: staticFile("mona/empty_wall_1911.jpg"), // 500 x 693
  mug: staticFile("mona/peruggia_1909.jpg"), // 960 x 988
  vdt: staticFile("mona/vdt_1913-12-12.jpg"), // 1280 x 1613
  uffizi: staticFile("mona/uffizi_1913.jpg"), // 960 x 1227
};
export const SIZE: Record<keyof typeof IMG, [number, number]> = {
  mona: [960, 1431],
  wall: [500, 693],
  mug: [960, 988],
  vdt: [1280, 1613],
  uffizi: [960, 1227],
};

/** A real image (or a crop of it, in pixels of the file) drawn in the box x, y, w, h (cover). */
export const Pic: React.FC<{ k: keyof typeof IMG; x: number; y: number; w: number; h: number; crop?: [number, number, number, number]; o?: number; filter?: string }> = ({
  k,
  x,
  y,
  w,
  h,
  crop,
  o = 1,
  filter,
}) => {
  const [iw, ih] = SIZE[k];
  const c = crop ?? [0, 0, iw, ih];
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={`${c[0]} ${c[1]} ${c[2]} ${c[3]}`} preserveAspectRatio="xMidYMid slice" opacity={o} style={filter ? { filter } : undefined}>
      <image href={IMG[k]} width={iw} height={ih} />
    </svg>
  );
};

/** The Mona Lisa (the real painting, the panel only), centred on x, bottom at y, width w. */
export const Mona: React.FC<{ x: number; y: number; w: number; o?: number; dim?: number }> = ({ x, y, w, o = 1, dim = 0 }) => {
  const h = w * 1.49;
  return (
    <g opacity={o}>
      <Pic k="mona" x={x - w / 2} y={y - h} w={w} h={h} crop={[18, 18, 924, 1377]} />
      {dim > 0 ? <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#0A0A10" opacity={dim} /> : null}
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill="none" stroke={INK} strokeWidth={2} />
    </g>
  );
};

/** A heavy gilt frame around a picture of w x h whose bottom centre is x, y (drawn around, not over, the picture). */
export const Gilt: React.FC<{ x: number; y: number; w: number; h: number; b?: number; T?: Tint; c?: string }> = ({ x, y, w, h, b = 40, T = (cc) => cc, c = "#B48A3A" }) => (
  <g>
    <rect x={x - w / 2 - b} y={y - h - b} width={w + 2 * b} height={h + 2 * b} fill={T(c)} stroke={INK} strokeWidth={3} />
    <rect x={x - w / 2 - b * 0.62} y={y - h - b * 0.62} width={w + 1.24 * b} height={h + 1.24 * b} fill="none" stroke={T(light(c, 0.35))} strokeWidth={b * 0.18} />
    <rect x={x - w / 2 - b * 0.25} y={y - h - b * 0.25} width={w + 0.5 * b} height={h + 0.5 * b} fill={T(dark(c, 0.35))} stroke={INK} strokeWidth={1.6} />
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={x + (i % 2 ? 1 : -1) * (w / 2 + b * 0.62)} cy={y - (i < 2 ? h + b * 0.62 : -b * 0.62)} r={b * 0.32} fill={T(light(c, 0.2))} stroke={INK} strokeWidth={1.4} />
    ))}
  </g>
);

/** A generic old master in its frame (not a real painting): a brown-green field with a figure or a landscape. */
export const OldMaster: React.FC<{ x: number; y: number; w: number; h: number; seed: number; T?: Tint }> = ({ x, y, w, h, seed, T = (c) => c }) => {
  const kinds = ["figure", "land", "group", "saint"];
  const kind = kinds[seed % kinds.length];
  const bg = ["#3E3A26", "#4A3A28", "#2E3428", "#5A4430"][seed % 4];
  const x0 = x - w / 2;
  const y0 = y - h;
  return (
    <g>
      <Gilt x={x} y={y} w={w} h={h} b={Math.max(22, w * 0.07)} T={T} />
      <rect x={x0} y={y0} width={w} height={h} fill={T(bg)} />
      {kind === "land" ? (
        <g>
          <rect x={x0} y={y0} width={w} height={h * 0.45} fill={T("#8E8A6A")} />
          <path d={`M${x0},${y0 + h * 0.5} Q${x0 + w * 0.3},${y0 + h * 0.35} ${x0 + w * 0.6},${y0 + h * 0.48} T${x0 + w},${y0 + h * 0.42} L${x0 + w},${y0 + h} L${x0},${y0 + h} Z`} fill={T("#4A4A2E")} />
          <circle cx={x0 + w * 0.7} cy={y0 + h * 0.6} r={w * 0.12} fill={T("#2E3420")} />
        </g>
      ) : (
        <g>
          {(kind === "group" ? [0.3, 0.55, 0.78] : [0.5]).map((px, i) => (
            <g key={i}>
              <ellipse cx={x0 + w * px} cy={y0 + h * (0.72 + i * 0.03)} rx={w * (kind === "group" ? 0.13 : 0.24)} ry={h * 0.3} fill={T(["#5A2620", "#2A3048", "#8A6A40"][(seed + i) % 3])} />
              <circle cx={x0 + w * px} cy={y0 + h * (0.36 + i * 0.03)} r={w * (kind === "group" ? 0.06 : 0.1)} fill={T("#B8946E")} />
              {kind === "saint" ? <circle cx={x0 + w * px} cy={y0 + h * 0.36} r={w * 0.15} fill="none" stroke={T("#E3C46E")} strokeWidth={4} opacity={0.7} /> : null}
            </g>
          ))}
        </g>
      )}
      <rect x={x0} y={y0} width={w} height={h} fill="#3A2A10" opacity={0.32} />
      <rect x={x0} y={y0} width={w} height={h} fill="url(#shD)" opacity={0.4} />
      <rect x={x0} y={y0} width={w} height={h} fill="none" stroke={INK} strokeWidth={2} />
    </g>
  );
};

/** The glazed box Peruggia helped make (1910-1911): a wooden case with a glass front, around the frame. */
export const GlassCase: React.FC<{ x: number; y: number; w: number; h: number; T?: Tint; shine?: number }> = ({ x, y, w, h, T = (c) => c, shine = 0 }) => (
  <g>
    <rect x={x - w / 2 - 26} y={y - h - 26} width={w + 52} height={h + 52} fill="none" stroke={T("#5A3A22")} strokeWidth={16} />
    <rect x={x - w / 2 - 26} y={y - h - 26} width={w + 52} height={h + 52} fill="none" stroke={INK} strokeWidth={2} />
    <rect x={x - w / 2 - 18} y={y - h - 18} width={w + 36} height={h + 36} fill="#DDEBF0" opacity={0.1} />
    <path d={`M${x - w / 2 + w * 0.1},${y - h - 10} L${x - w / 2 + w * 0.32},${y - h - 10} L${x - w / 2 - 10},${y - h * 0.45} L${x - w / 2 - 10},${y - h * 0.7} Z`} fill="#FFFFFF" opacity={0.16 + 0.3 * shine} />
    <path d={`M${x + w / 2 - w * 0.12},${y + 10} L${x + w / 2 + 10},${y - h * 0.18} L${x + w / 2 + 10},${y - h * 0.05} L${x + w / 2 - w * 0.02},${y + 10} Z`} fill="#FFFFFF" opacity={0.12 + 0.2 * shine} />
  </g>
);

/** One of the four iron hooks that held the painting. */
export const Hook: React.FC<{ x: number; y: number; k?: number; glint?: number }> = ({ x, y, k = 1, glint = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <rect x={-6} y={-6} width={12} height={12} fill="#3A3634" stroke={INK} strokeWidth={1.4} />
    <path d="M0,0 L0,22 Q0,34 12,32" fill="none" stroke="#2A2624" strokeWidth={7} strokeLinecap="round" />
    <path d="M0,0 L0,22 Q0,34 12,32" fill="none" stroke="#7A746E" strokeWidth={2} strokeLinecap="round" />
    {glint > 0 ? <circle cx={4} cy={16} r={10} fill="#FFF6D8" opacity={glint * 0.8} /> : null}
  </g>
);

/** A wooden trunk of white wood (Peruggia made it, with a false bottom). lid 0 shut .. 1 open (seen from the front,
 * the lid swings back behind). */
export const Trunk: React.FC<{ x: number; y: number; w?: number; h?: number; lid?: number; T?: Tint; inside?: React.ReactNode }> = ({ x, y, w = 520, h = 240, lid = 0, T = (c) => c, inside }) => {
  const wood = T("#D9C29A");
  const lidH = 70 + (1 - lid) * 0;
  return (
    <g transform={`translate(${x},${y})`}>
      {lid > 0 ? (
        <g>
          {/* the open lid, standing behind */}
          <rect x={-w / 2} y={-h - lidH - 160 * lid} width={w} height={160 * lid + 10} fill={T("#C8AE84")} stroke={INK} strokeWidth={2.4} />
          <rect x={-w / 2 + 14} y={-h - lidH - 160 * lid + 14} width={w - 28} height={Math.max(0, 160 * lid - 18)} fill={T("#B89C70")} opacity={0.8} />
          {/* the inside of the box */}
          <rect x={-w / 2 + 12} y={-h - 4} width={w - 24} height={40} fill={T("#6A5236")} stroke={INK} strokeWidth={1.6} />
          {inside}
        </g>
      ) : null}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={wood} stroke={INK} strokeWidth={2.6} />
      {[0.33, 0.66].map((p, i) => (
        <line key={i} x1={-w / 2} y1={-h + h * p} x2={w / 2} y2={-h + h * p} stroke={T("#B89C70")} strokeWidth={3} />
      ))}
      {[-1, 1].map((s) => (
        <rect key={s} x={s * (w / 2 - 30) - 10} y={-h} width={20} height={h} fill={T("#8A6E48")} stroke={INK} strokeWidth={1.4} />
      ))}
      <rect x={-22} y={-h + 18} width={44} height={36} rx={5} fill={T("#5A5450")} stroke={INK} strokeWidth={1.6} />
      {lid === 0 ? <rect x={-w / 2 - 6} y={-h - lidH + 10} width={w + 12} height={lidH} fill={T("#CFB68C")} stroke={INK} strokeWidth={2.6} /> : null}
      <rect x={-w / 2} y={-h} width={w} height={h} fill="url(#shD)" opacity={0.3} />
    </g>
  );
};

/** Red silk (the only crimson of the film): a draped cloth of w x h around x, y; `open` 0..1 lifts its top flap. */
export const Silk: React.FC<{ x: number; y: number; w: number; h: number; open?: number; fs?: number }> = ({ x, y, w, h, open = 0, fs = 0 }) => {
  const wave = Math.sin(fs * 0.4) * 6;
  const top = y - h + open * h * 0.95;
  return (
    <g>
      <path
        d={`M${x - w / 2 - 20},${top} Q${x - w / 4},${top - 20 + wave} ${x},${top + 6} Q${x + w / 4},${top + 24 - wave} ${x + w / 2 + 20},${top} L${x + w / 2 + 30},${y + 20} Q${x},${y + 40} ${x - w / 2 - 30},${y + 20} Z`}
        fill="#A3122A"
        stroke={INK}
        strokeWidth={2.4}
      />
      {[0.2, 0.45, 0.7].map((p, i) => (
        <path key={i} d={`M${x - w / 2 + w * p},${top + 20} Q${x - w / 2 + w * p + 30},${(top + y) / 2} ${x - w / 2 + w * p - 10},${y + 10}`} stroke="#D0405A" strokeWidth={10} opacity={0.5} fill="none" />
      ))}
      <path d={`M${x - w / 2 - 30},${y + 20} Q${x},${y + 40} ${x + w / 2 + 30},${y + 20}`} stroke="#5E0716" strokeWidth={14} opacity={0.6} fill="none" />
    </g>
  );
};

const SKIN = "#DDAE8A";
export const LOOKS_M = {
  peruggia: { skin: "#D9A882", hair: "#241A14", style: "short", mous: "full", beard: "none", brows: "#241A14", beardColor: "#241A14" } as Look,
  peruggiaHat: { skin: "#D9A882", hair: "#241A14", style: "short", mous: "full", beard: "none", brows: "#241A14", beardColor: "#241A14", hat: "bowler", hatColor: "#2A2624" } as Look,
  geri: { skin: SKIN, hair: "#4A3B30", style: "receding", mous: "walrus", beardColor: "#4A3B30", hat: "bowler", hatColor: "#2A2624", lines: 0.4 } as Look,
  poggi: { skin: "#E2B48E", hair: "#2E2420", style: "swept", mous: "full", beard: "chin", beardColor: "#2E2420", glasses: true, lines: 0.2 } as Look,
  inspector: { skin: "#E0B08A", hair: "#3A2E26", style: "short", mous: "walrus", beardColor: "#3A2E26", hat: "bowler", hatColor: "#1E1A17", lines: 0.5 } as Look,
  leonardo: { skin: "#E2B48E", hair: "#D8D2C8", style: "long", beard: "long", beardColor: "#E4DED4", mous: "walrus", lines: 1, brows: "#BDB6AC" } as Look,
  judge: { skin: "#DEB08C", hair: "#8C8378", style: "bald", beard: "full", beardColor: "#8C8378", mous: "full", glasses: true, lines: 0.8 } as Look,
};
export const WEARS_M = {
  smock: { style: "smock", coat: "#ECE8DC", trousers: "#3A3631", shirt: "#E8E2D4", shoes: "#2A2420" } as Wear,
  peruggia: { style: "sack", coat: "#3A3430", trousers: "#2E2A28", vest: "#4A3E34", tie: "#2A2624" } as Wear,
  shirt: { style: "shirt", coat: "#E6DFCE", shirt: "#E6DFCE", vest: "#3E3630", trousers: "#3A3631", rolled: false } as Wear,
  geri: { style: "overcoat", coat: "#2E2C2E", trousers: "#2A2828", tie: "#5A1E1A" } as Wear,
  poggi: { style: "overcoat", coat: "#3C3834", trousers: "#2E2C2B", tie: "#1A1716" } as Wear,
  inspector: { style: "overcoat", coat: "#3A3E44", trousers: "#2E2C2B", tie: "#1A1716" } as Wear,
  leonardo: { style: "gown", coat: "#5A2E2A", trim: "#C8A26A" } as Wear,
  judge: { style: "gown", coat: "#16161A", trim: "#EDE6D6" } as Wear,
  guard: { style: "uniform", coat: "#2A2E3A", trousers: "#2A2E3A", trim: "#B48A3A" } as Wear,
};

/** A real photograph laid on screen (screen space, for a scene's Fore): a print with a white border and a caption,
 * sliding in at t (0..1). x, y = top-left in px, w = width; the crop sets the shape. */
export const PrintCard: React.FC<{ k: keyof typeof IMG; crop: [number, number, number, number]; x: number; y: number; w: number; t: number; rot?: number; caption?: string; sw: number; sh: number }> = ({
  k,
  crop,
  x,
  y,
  w,
  t,
  rot = -3,
  caption,
  sw,
  sh,
}) => {
  if (t <= 0) return null;
  const h = (w * crop[3]) / crop[2];
  const pad = w * 0.045;
  const capH = caption ? w * 0.11 : 0;
  const dy = (1 - t) * 60;
  return (
    <svg width={sw} height={sh} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x},${y + dy}) rotate(${rot * t}, ${w / 2}, ${h / 2})`} opacity={Math.min(1, t * 1.6)}>
        <rect x={-pad + 10} y={-pad + 14} width={w + 2 * pad} height={h + 2 * pad + capH} fill="#000" opacity={0.35} />
        <rect x={-pad} y={-pad} width={w + 2 * pad} height={h + 2 * pad + capH} fill="#F3EEE2" stroke="#1F1B16" strokeWidth={2} />
        <Pic k={k} x={0} y={0} w={w} h={h} crop={crop} filter="grayscale(1) contrast(1.05)" />
        {caption ? (
          <text x={w / 2} y={h + pad + capH * 0.62} textAnchor="middle" fontFamily="'Special Elite', 'Courier Prime', monospace" fontSize={capH * 0.62} fill="#1F1B16">
            {caption}
          </text>
        ) : null}
      </g>
    </svg>
  );
};

/** A front page of 1911 with her face printed on it, mastheads and columns as grey blocks (no words: the papers were in
 * every language). Top-left at 0, 0, size w x h; `seed` varies the layout. */
export const FrontPage: React.FC<{ w: number; h: number; seed?: number; T?: Tint }> = ({ w, h, seed = 0, T = (c) => c }) => {
  const paper = T(["#EFE8D6", "#E9E0C8", "#F2ECDE", "#E6DCC2"][seed % 4]);
  const pw = w * (seed % 2 ? 0.46 : 0.52);
  const px = seed % 3 === 0 ? (w - pw) / 2 : seed % 3 === 1 ? w * 0.06 : w - pw - w * 0.06;
  const py = h * 0.2;
  const ph = pw * 1.25;
  const cols = 4;
  return (
    <g>
      <rect width={w} height={h} fill={paper} stroke={INK} strokeWidth={2} />
      <rect x={w * 0.08} y={h * 0.035} width={w * 0.84} height={h * 0.07} fill={T(INK)} opacity={0.85} />
      <line x1={w * 0.05} y1={h * 0.125} x2={w * 0.95} y2={h * 0.125} stroke={T(INK)} strokeWidth={3} />
      <rect x={w * 0.12} y={h * 0.14} width={w * 0.76} height={h * 0.035} fill={T(INK)} opacity={0.7} />
      <rect x={px - 4} y={py - 4} width={pw + 8} height={ph + 8} fill={T(INK)} />
      <Pic k="mona" x={px} y={py} w={pw} h={ph} crop={[220, 90, 520, 650]} filter="grayscale(1) contrast(1.2)" />
      {Array.from({ length: cols }, (_, c) => {
        const cx = w * 0.05 + (c * w * 0.9) / cols;
        const cw = (w * 0.9) / cols - w * 0.02;
        return Array.from({ length: 22 }, (_, l) => {
          const y = h * 0.2 + l * h * 0.036;
          if (cx + cw > px - 8 && cx < px + pw + 8 && y > py - 8 && y < py + ph + 8) return null;
          return <rect key={`${c}-${l}`} x={cx} y={y} width={cw * (l % 7 === 6 ? 0.6 : 1)} height={h * 0.012} fill={T(INK)} opacity={0.32} />;
        });
      })}
    </g>
  );
};
