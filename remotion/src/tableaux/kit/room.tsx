// Interiors of the 1860s-1890s, seen from the front like a stage: walls with paper and panelling, a floor in light
// perspective, windows with a view, doors, furniture, glassware, lamps. Pieces take a tint and a scale `k`.
import React from "react";
import { INK, blob, curve, type P } from "../art";
import { dark, light, mix } from "../rig";
import type { Tint } from "./city";
import { SERIF } from "../../theme";

const inkS = (w = 2) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });
const id0 = (T: Tint) => (T("#808080") === "#808080" ? "" : "t");

/** Back wall: paper (stripes, damask or plain), a dado of panels, skirting and a cornice. */
export const Wall: React.FC<{ x0: number; x1: number; y0: number; y1: number; base: string; motif?: string; kind?: "stripes" | "damask" | "plain" | "planks" | "tiles"; dado?: string; dadoH?: number; T?: Tint; uid: string }> = ({
  x0,
  x1,
  y0,
  y1,
  base,
  motif,
  kind = "stripes",
  dado,
  dadoH = 380,
  T = (c) => c,
  uid,
}) => {
  const b = T(base);
  const m = T(motif ?? dark(base, 0.12));
  const pid = `wp-${uid}${id0(T)}`;
  return (
    <g>
      <defs>
        {kind === "stripes" ? (
          <pattern id={pid} width={60} height={60} patternUnits="userSpaceOnUse">
            <rect width={60} height={60} fill={b} />
            <rect x={0} width={22} height={60} fill={m} opacity={0.55} />
            <rect x={30} width={4} height={60} fill={m} opacity={0.5} />
          </pattern>
        ) : kind === "damask" ? (
          <pattern id={pid} width={90} height={120} patternUnits="userSpaceOnUse">
            <rect width={90} height={120} fill={b} />
            <path d="M45,10 Q60,30 45,50 Q30,30 45,10 Z M45,50 Q70,60 60,80 Q50,70 45,80 Q40,70 30,80 Q20,60 45,50 Z M0,70 Q12,85 0,100 M90,70 Q78,85 90,100" fill={m} opacity={0.5} />
          </pattern>
        ) : kind === "planks" ? (
          <pattern id={pid} width={70} height={400} patternUnits="userSpaceOnUse">
            <rect width={70} height={400} fill={b} />
            <line x1={0} y1={0} x2={0} y2={400} stroke={m} strokeWidth={4} />
            <circle cx={30} cy={120} r={4} fill={m} opacity={0.6} />
            <path d="M14,200 q10,40 0,90" stroke={m} strokeWidth={1.5} fill="none" opacity={0.5} />
          </pattern>
        ) : kind === "tiles" ? (
          <pattern id={pid} width={80} height={40} patternUnits="userSpaceOnUse">
            <rect width={80} height={40} fill={b} />
            <path d="M0,0 L80,0 M0,20 L80,20 M20,0 L20,20 M60,20 L60,40" stroke={m} strokeWidth={2} opacity={0.6} />
          </pattern>
        ) : (
          <pattern id={pid} width={10} height={10} patternUnits="userSpaceOnUse">
            <rect width={10} height={10} fill={b} />
          </pattern>
        )}
      </defs>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${pid})`} />
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#shD)" opacity={0.35} />
      {/* cornice */}
      <rect x={x0} y={y0} width={x1 - x0} height={40} fill={T(light(base, 0.35))} {...inkS(2)} />
      <rect x={x0} y={y0 + 40} width={x1 - x0} height={12} fill={T(dark(base, 0.3))} opacity={0.7} />
      {dado ? (
        <g>
          <rect x={x0} y={y1 - dadoH} width={x1 - x0} height={dadoH} fill={T(dado)} {...inkS(2)} />
          {Array.from({ length: Math.ceil((x1 - x0) / 220) }, (_, i) => (
            <rect key={i} x={x0 + 24 + i * 220} y={y1 - dadoH + 40} width={172} height={dadoH - 100} fill="none" stroke={T(dark(dado, 0.3))} strokeWidth={4} />
          ))}
          <rect x={x0} y={y1 - dadoH - 14} width={x1 - x0} height={18} fill={T(dark(dado, 0.12))} {...inkS(1.6)} />
        </g>
      ) : null}
      <rect x={x0} y={y1 - 30} width={x1 - x0} height={30} fill={T(dark(dado ?? base, 0.35))} {...inkS(1.6)} />
    </g>
  );
};

/** Floor from the wall line (y0) to the front (y1): parquet boards converging a little, or a carpet. */
export const Floor: React.FC<{ x0: number; x1: number; y0: number; y1: number; c?: string; kind?: "parquet" | "planks" | "tiles" | "stone"; T?: Tint; rug?: { c: string; x0: number; x1: number; y0: number; y1: number } }> = ({
  x0,
  x1,
  y0,
  y1,
  c = "#8A5A36",
  kind = "parquet",
  T = (cc) => cc,
  rug,
}) => {
  const col = T(c);
  const cx = (x0 + x1) / 2;
  let d = "";
  if (kind === "tiles" || kind === "stone") {
    for (let i = 1; i < 8; i++) {
      const y = y0 + (y1 - y0) * Math.pow(i / 8, 1.3);
      d += `M${x0},${y} L${x1},${y} `;
    }
    for (let i = -14; i <= 14; i++) d += `M${cx + i * 90},${y0} L${cx + i * 160},${y1} `;
  } else {
    for (let i = -24; i <= 24; i++) d += `M${cx + i * 70},${y0} L${cx + i * 120},${y1} `;
    for (let i = 1; i < 10; i++) {
      const y = y0 + (y1 - y0) * Math.pow(i / 10, 1.2);
      for (let j = -12; j <= 12; j += 2) d += `M${cx + (j + (i % 2)) * 140},${y} l90,0 `;
    }
  }
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={col} />
      <path d={d} stroke={dark(col, 0.3)} strokeWidth={2} opacity={0.55} />
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#shU)" opacity={0.5} />
      {rug ? (
        <g>
          <path d={`M${rug.x0 + 40},${rug.y0} L${rug.x1 - 40},${rug.y0} L${rug.x1},${rug.y1} L${rug.x0},${rug.y1} Z`} fill={T(rug.c)} {...inkS(2)} />
          <path d={`M${rug.x0 + 70},${rug.y0 + 20} L${rug.x1 - 70},${rug.y0 + 20} L${rug.x1 - 36},${rug.y1 - 24} L${rug.x0 + 36},${rug.y1 - 24} Z`} fill="none" stroke={T(light(rug.c, 0.35))} strokeWidth={8} />
        </g>
      ) : null}
    </g>
  );
};

/** A tall window with its view (children, in window coordinates 0..w, 0..h), curtains and a light shaft. */
export const Window: React.FC<{ x: number; y: number; w: number; h: number; curtain?: string; T?: Tint; shaft?: number; uid: string; children?: React.ReactNode; night?: boolean }> = ({
  x,
  y,
  w,
  h,
  curtain = "#7A1F1A",
  T = (c) => c,
  shaft = 0,
  uid,
  children,
  night = false,
}) => {
  const frame = T("#EDE6D6");
  const cur = T(curtain);
  return (
    <g>
      {shaft > 0 ? <path d={`M${x},${y} L${x + w},${y} L${x + w + 700},${y + h + 900} L${x + 300},${y + h + 900} Z`} fill={night ? "#9DB8E0" : "#FFF1C8"} opacity={0.18 * shaft} style={{ mixBlendMode: "screen" }} /> : null}
      <rect x={x - 26} y={y - 26} width={w + 52} height={h + 52} fill={frame} {...inkS(2.2)} />
      <clipPath id={`win-${uid}`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#win-${uid})`}>
        <rect x={x} y={y} width={w} height={h} fill={night ? "#16203A" : "#BFD7E2"} />
        <g transform={`translate(${x},${y})`}>{children}</g>
        <rect x={x} y={y} width={w} height={h} fill="#FFFFFF" opacity={night ? 0.03 : 0.12} />
      </g>
      <path d={`M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h * 0.33} L${x + w},${y + h * 0.33} M${x},${y + h * 0.66} L${x + w},${y + h * 0.66}`} stroke={frame} strokeWidth={10} />
      <rect x={x} y={y} width={w} height={h} fill="none" {...inkS(2.4)} />
      {/* curtains */}
      <path d={`M${x - 70},${y - 50} L${x + 40},${y - 50} Q${x + 10},${y + h * 0.5} ${x + 50},${y + h + 40} L${x - 80},${y + h + 40} Z`} fill={cur} {...inkS(2)} />
      <path d={`M${x + w + 70},${y - 50} L${x + w - 40},${y - 50} Q${x + w - 10},${y + h * 0.5} ${x + w - 50},${y + h + 40} L${x + w + 80},${y + h + 40} Z`} fill={cur} {...inkS(2)} />
      {[0, 1].map((i) => (
        <path key={i} d={i ? `M${x + w + 40},${y - 40} Q${x + w + 30},${y + h * 0.5} ${x + w + 20},${y + h + 30}` : `M${x - 40},${y - 40} Q${x - 30},${y + h * 0.5} ${x - 20},${y + h + 30}`} fill="none" stroke={dark(cur, 0.35)} strokeWidth={4} />
      ))}
      <rect x={x - 100} y={y - 70} width={w + 200} height={30} rx={10} fill={T("#C8A040")} {...inkS(2)} />
    </g>
  );
};

export const Door: React.FC<{ x: number; y: number; w?: number; h?: number; c?: string; T?: Tint; open?: number }> = ({ x, y, w = 220, h = 480, c = "#5A3A28", T = (cc) => cc, open = 0 }) => (
  <g>
    <rect x={x - 20} y={y - h - 20} width={w + 40} height={h + 20} fill={T(light(c, 0.3))} {...inkS(2)} />
    <rect x={x} y={y - h} width={w} height={h} fill={T("#1A1410")} />
    <path d={`M${x},${y - h} L${x + w * (1 - open * 0.75)},${y - h + open * 20} L${x + w * (1 - open * 0.75)},${y - open * 20} L${x},${y} Z`} fill={T(c)} {...inkS(2)} />
    {[0, 1].map((i) => (
      <rect key={i} x={x + 26} y={y - h + 30 + i * (h / 2)} width={(w - 52) * (1 - open * 0.75)} height={h / 2 - 60} fill="none" stroke={T(dark(c, 0.35))} strokeWidth={4} />
    ))}
    <circle cx={x + w * (1 - open * 0.75) - 26} cy={y - h / 2} r={8} fill={T("#C8A040")} {...inkS(1.4)} />
  </g>
);

/** A gilt-framed painting: landscape, sea or a dark portrait (no face: a silhouette). */
export const Painting: React.FC<{ x: number; y: number; w: number; h: number; kind?: "landscape" | "sea" | "portrait" | "ship"; T?: Tint }> = ({ x, y, w, h, kind = "landscape", T = (c) => c }) => (
  <g>
    <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} fill={T("#B8902E")} {...inkS(2)} />
    <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} fill="none" stroke={T("#7A5A1E")} strokeWidth={4} />
    <rect x={x} y={y} width={w} height={h} fill={T(kind === "portrait" ? "#3A2E24" : "#9EB8C0")} />
    {kind === "landscape" ? (
      <g>
        <path d={`M${x},${y + h * 0.6} Q${x + w * 0.3},${y + h * 0.4} ${x + w * 0.6},${y + h * 0.55} T${x + w},${y + h * 0.5} L${x + w},${y + h} L${x},${y + h} Z`} fill={T("#6A8A4A")} />
        <circle cx={x + w * 0.75} cy={y + h * 0.25} r={h * 0.08} fill={T("#F3E0A0")} />
      </g>
    ) : kind === "sea" || kind === "ship" ? (
      <g>
        <rect x={x} y={y + h * 0.6} width={w} height={h * 0.4} fill={T("#4E717E")} />
        {kind === "ship" ? <path d={`M${x + w * 0.3},${y + h * 0.6} l${w * 0.3},0 l${-w * 0.05},${h * 0.08} l${-w * 0.2},0 Z M${x + w * 0.45},${y + h * 0.6} l0,${-h * 0.4} l${w * 0.12},${h * 0.35} Z`} fill={T("#EDE6D6")} /> : null}
      </g>
    ) : (
      <g>
        <ellipse cx={x + w / 2} cy={y + h * 0.38} rx={w * 0.18} ry={h * 0.16} fill={T("#5A4636")} />
        <path d={`M${x + w * 0.15},${y + h} Q${x + w / 2},${y + h * 0.45} ${x + w * 0.85},${y + h} Z`} fill={T("#1E1A17")} />
      </g>
    )}
  </g>
);

export const Bookshelf: React.FC<{ x: number; y: number; w: number; h: number; T?: Tint; seed?: number }> = ({ x, y, w, h, T = (c) => c, seed = 1 }) => {
  const wood = T("#5A3A28");
  const cols = ["#7A1F1A", "#22304A", "#3F6B4F", "#6A4A2E", "#C9962E", "#4A3A5A", "#2E4A3A"];
  const rows = Math.floor(h / 120);
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={wood} {...inkS(2.2)} />
      {Array.from({ length: rows }, (_, r) => {
        const sy = y - h + 20 + r * 120;
        const books = [];
        let bx = x + 16;
        let k = seed * 7 + r * 13;
        while (bx < x + w - 30) {
          k = (k * 1103515245 + 12345) % 2147483648;
          const bw = 18 + (k % 14);
          const bh = 70 + (k % 30);
          books.push(<rect key={bx} x={bx} y={sy + 96 - bh} width={bw} height={bh} fill={T(cols[k % cols.length])} stroke={INK} strokeWidth={1.2} />);
          bx += bw + 2;
        }
        return (
          <g key={r}>
            <rect x={x + 10} y={sy} width={w - 20} height={100} fill={T("#2A1C14")} />
            {books}
            <rect x={x + 6} y={sy + 96} width={w - 12} height={14} fill={light(wood, 0.15)} {...inkS(1.4)} />
          </g>
        );
      })}
    </g>
  );
};

/** A writing desk / table seen from the front, its top at height h above y, width w. */
export const Desk: React.FC<{ x: number; y: number; w?: number; h?: number; c?: string; T?: Tint; cloth?: string; drawers?: boolean }> = ({ x, y, w = 560, h = 230, c = "#6A4028", T = (cc) => cc, cloth, drawers = true }) => {
  const wood = T(c);
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={w * 0.6} ry={16} fill="url(#gshadow)" />
      {cloth ? (
        <path d={`M${x - w / 2 - 10},${y - h} L${x + w / 2 + 10},${y - h} L${x + w / 2 + 20},${y - 40} Q${x},${y - 20} ${x - w / 2 - 20},${y - 40} Z`} fill={T(cloth)} {...inkS(2)} />
      ) : (
        <g>
          <rect x={x - w / 2 + 20} y={y - h} width={30} height={h} fill={dark(wood, 0.15)} {...inkS(1.8)} />
          <rect x={x + w / 2 - 50} y={y - h} width={30} height={h} fill={dark(wood, 0.15)} {...inkS(1.8)} />
          {drawers ? <rect x={x - w / 2 + 20} y={y - h + 20} width={w - 40} height={70} fill={wood} {...inkS(1.8)} /> : null}
          {drawers ? <circle cx={x} cy={y - h + 55} r={7} fill={T("#C8A040")} /> : null}
        </g>
      )}
      <path d={`M${x - w / 2 - 20},${y - h} L${x + w / 2 + 20},${y - h} L${x + w / 2},${y - h - 40} L${x - w / 2},${y - h - 40} Z`} fill={light(wood, 0.12)} {...inkS(2)} />
      <rect x={x - w / 2 - 20} y={y - h} width={w + 40} height={18} fill={wood} {...inkS(1.8)} />
    </g>
  );
};

export const Chair: React.FC<{ x: number; y: number; k?: number; face?: 1 | -1; c?: string; seat?: string; T?: Tint; arm?: boolean }> = ({ x, y, k = 1, face = 1, c = "#5A3A28", seat = "#7A1F1A", T = (cc) => cc, arm = false }) => {
  const wood = T(c);
  return (
    <g transform={`translate(${x},${y}) scale(${k * face},${k})`}>
      <path d="M-46,0 L-40,-92 M44,0 L40,-92" stroke={wood} strokeWidth={10} strokeLinecap="round" />
      <path d="M-56,-100 L52,-100 L46,-82 L-50,-82 Z" fill={T(seat)} {...inkS(2)} />
      <path d="M-52,-100 L-60,-250 Q-50,-266 -30,-262 L-34,-100 Z" fill={T(seat)} {...inkS(2)} />
      <path d="M-60,-250 L-52,-100" stroke={wood} strokeWidth={9} strokeLinecap="round" />
      {arm ? <path d="M-50,-160 Q0,-176 44,-150 L44,-96" fill="none" stroke={wood} strokeWidth={10} strokeLinecap="round" /> : null}
    </g>
  );
};

/** A bed seen from its side: the head on the left (x), the foot at x + 520. */
export const Bed: React.FC<{ x: number; y: number; k?: number; T?: Tint; cover?: string }> = ({ x, y, k = 1, T = (c) => c, cover = "#E9E2D0" }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <ellipse cx={260} cy={4} rx={340} ry={20} fill="url(#gshadow)" />
    <path d="M-30,0 L-30,-380 Q-10,-420 40,-410 L40,0 Z" fill={T("#5A3A28")} {...inkS(2.2)} />
    <path d="M520,0 L520,-220 Q540,-240 570,-230 L570,0 Z" fill={T("#5A3A28")} {...inkS(2.2)} />
    <rect x={30} y={-200} width={500} height={110} fill={T("#4A2E20")} {...inkS(2)} />
    <path d={`M30,-210 L540,-210 L548,-90 Q300,-70 30,-90 Z`} fill={T(cover)} {...inkS(2)} />
    <path d="M40,-212 Q50,-268 140,-262 Q160,-236 150,-210 Z" fill={T("#F4EFE2")} {...inkS(1.8)} />
  </g>
);

/** Lab bench (front view) with glassware: flasks, a retort, bottles, a rack of test tubes, a burner. */
export const LabBench: React.FC<{ x: number; y: number; w?: number; T?: Tint; fs?: number; flame?: number; set?: "chem" | "powder" }> = ({ x, y, w = 900, T = (c) => c, fs = 0, flame = 1, set = "chem" }) => {
  const wood = T("#6A4A30");
  const h = 250;
  const top = y - h;
  const glass = T("#DDE8EA");
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={w * 0.58} ry={18} fill="url(#gshadow)" />
      <rect x={x - w / 2} y={top} width={w} height={h} fill={wood} {...inkS(2.2)} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x - w / 2 + 30 + i * ((w - 60) / 3)} y={top + 50} width={(w - 60) / 3 - 20} height={h - 80} fill="none" stroke={dark(wood, 0.35)} strokeWidth={4} />
      ))}
      <rect x={x - w / 2 - 20} y={top - 24} width={w + 40} height={30} fill={T("#3A3A3A")} {...inkS(2)} />
      {set === "chem" ? (
        <g>
          {/* retort on a stand with a flame */}
          <g transform={`translate(${x - w * 0.32},${top - 24})`}>
            <path d="M0,0 L0,-200 M-40,0 L40,0" stroke={T("#3A3A3A")} strokeWidth={6} />
            {flame > 0 ? (
              <g>
                <circle cx={30} cy={-40} r={46} fill="url(#glowFire)" opacity={0.6 * flame} />
                <path d={`M30,-20 Q${20 + Math.sin(fs) * 4},-46 30,${-70 - (Math.floor(fs / 2.5) % 2) * 8} Q${40 - Math.sin(fs) * 4},-46 30,-20 Z`} fill="#5A8AE8" opacity={0.85 * flame} />
              </g>
            ) : null}
            <rect x={22} y={-20} width={16} height={20} fill={T("#8A6A3E")} {...inkS(1.4)} />
            <path d="M-6,-150 Q-40,-150 -40,-110 Q-40,-70 0,-70 Q40,-70 40,-110 Q40,-130 70,-160 L150,-230 L156,-224 L78,-152 Q60,-130 60,-110" fill={glass} opacity={0.6} {...inkS(1.8)} />
            <path d="M-36,-100 Q0,-80 36,-100 Q34,-74 0,-74 Q-34,-74 -36,-100 Z" fill={T("#C9962E")} opacity={0.85} />
          </g>
          {/* bottles and jars */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${x - 60 + i * 56},${top - 24})`}>
              <path d={`M-18,0 L-18,${-70 - (i % 2) * 30} Q-18,${-86 - (i % 2) * 30} -8,${-90 - (i % 2) * 30} L-8,${-110 - (i % 2) * 30} L8,${-110 - (i % 2) * 30} L8,${-90 - (i % 2) * 30} Q18,${-86 - (i % 2) * 30} 18,${-70 - (i % 2) * 30} L18,0 Z`} fill={T(["#6E1C18", "#3F6B4F", "#C9962E", "#2F4D73"][i])} opacity={0.9} {...inkS(1.6)} />
              <rect x={-12} y={-50} width={24} height={20} fill={T("#EFE6D2")} />
            </g>
          ))}
          {/* rack of test tubes */}
          <g transform={`translate(${x + w * 0.3},${top - 24})`}>
            <rect x={-80} y={-30} width={160} height={30} fill={T("#8A6A3E")} {...inkS(1.6)} />
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <path d={`M${-64 + i * 32},-90 L${-64 + i * 32},-20 Q${-56 + i * 32},-10 ${-48 + i * 32},-20 L${-48 + i * 32},-90 Z`} fill={glass} opacity={0.6} {...inkS(1.2)} />
                <path d={`M${-63 + i * 32},-50 L${-63 + i * 32},-20 Q${-56 + i * 32},-12 ${-49 + i * 32},-20 L${-49 + i * 32},-50 Z`} fill={T(["#E3C46E", "#9E2B25", "#5A8A5A", "#E3C46E", "#2F4D73"][i])} />
              </g>
            ))}
          </g>
        </g>
      ) : (
        <g>
          {/* the dynamite bench: a sack of kieselguhr, a jug of oil, a bowl, paper cartridges */}
          <g transform={`translate(${x - w * 0.33},${top - 24})`}>
            <path d={blob([[-70, 0], [-80, -90], [-40, -150], [40, -150], [80, -90], [70, 0]])} fill={T("#C9BFA6")} {...inkS(2)} />
            <text x={0} y={-60} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={22} fill={T("#5A4A3A")}>
              KIESELGUHR
            </text>
          </g>
          <g transform={`translate(${x + w * 0.32},${top - 24})`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={-70 + i * 30} y={-28} width={26} height={28} rx={8} fill={T("#B9623A")} {...inkS(1.4)} />
            ))}
            <path d="M-40,-40 L40,-40 L50,-110 L-50,-110 Z" fill={T("#7A5A3E")} {...inkS(1.6)} />
            <path d="M-36,-106 L36,-106" stroke={T("#E3C46E")} strokeWidth={6} />
          </g>
        </g>
      )}
    </g>
  );
};

/** Candle in a holder (base at 0, 0). `lit` 0..1; a wisp of smoke when it has just gone out (`smoke` 0..1). */
export const Candle: React.FC<{ x: number; y: number; k?: number; lit?: number; smoke?: number; fs?: number; T?: Tint }> = ({ x, y, k = 1, lit = 1, smoke = 0, fs = 0, T = (c) => c }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    {lit > 0 ? <circle cx={0} cy={-150} r={200} fill="url(#glowWarm)" opacity={0.7 * lit} /> : null}
    <ellipse cx={0} cy={-6} rx={40} ry={10} fill={T("#C8A040")} {...inkS(1.6)} />
    <rect x={-8} y={-30} width={16} height={26} fill={T("#C8A040")} {...inkS(1.4)} />
    <rect x={-14} y={-130} width={28} height={102} fill={T("#F2EAD6")} {...inkS(1.6)} />
    <path d="M0,-130 L0,-142" stroke={INK} strokeWidth={2} />
    {lit > 0 ? <path d={`M0,-140 Q-10,-160 0,${-184 - (Math.floor(fs / 2.5) % 2) * 6} Q10,-160 0,-140 Z`} fill="#FFE7A8" opacity={lit} stroke="#F2A03A" strokeWidth={1.5} /> : null}
    {smoke > 0 ? <path d={curve([[0, -142], [-10, -180], [12, -220], [-6, -270], [8, -320]] as P[])} fill="none" stroke="#C8C0B4" strokeWidth={5} opacity={0.6 * (1 - smoke)} /> : null}
  </g>
);

/** A wall clock / mantel clock face (centre). */
export const Clock: React.FC<{ x: number; y: number; r?: number; T?: Tint; time?: number }> = ({ x, y, r = 44, T = (c) => c, time = 0.3 }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r + 10} fill={T("#B8902E")} {...inkS(2)} />
    <circle r={r} fill={T("#F4EFE2")} {...inkS(1.6)} />
    <line x1={0} y1={0} x2={Math.sin(time * Math.PI * 2) * r * 0.55} y2={-Math.cos(time * Math.PI * 2) * r * 0.55} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(time * 24 * Math.PI) * r * 0.8} y2={-Math.cos(time * 24 * Math.PI) * r * 0.8} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
  </g>
);

export const tintOf = (tint?: [string, number]): Tint => (c: string) => (tint ? mix(c, tint[0], tint[1]) : c);
