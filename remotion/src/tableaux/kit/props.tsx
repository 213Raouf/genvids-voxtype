// Small objects of the Nobel scenes, drawn around their grip point (0, 0) so a figure can hold them.
import React from "react";
import { INK, blob, curve, type P } from "../art";
import { dark, light } from "../rig";
import { SERIF, ENGRAVED } from "../../theme";
import type { Tint } from "./city";

const inkS = (w = 2) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });
const OLD = "'Old Standard TT', 'Libre Caslon Text', serif";

/** Small print in a column, drawn as words (dark dashes of varying length), so it still looks printed up close. */
export const Print: React.FC<{ x: number; y: number; w: number; n: number; gap?: number; o?: number; seed?: number }> = ({ x, y, w, n, gap = 9, o = 0.62, seed = 1 }) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const end = i % 7 === 6 ? w * (0.35 + ((seed * 7 + i * 13) % 10) / 20) : w;
    let xx = x + (i % 7 === 0 ? gap * 0.8 : 0);
    let k = seed * 31 + i * 17;
    while (xx < x + end - 2) {
      k = (k * 1103515245 + 12345) % 2147483648;
      const len = Math.min(x + end - xx, gap * (0.5 + (k % 100) / 45));
      d += `M${xx.toFixed(1)},${(y + i * gap).toFixed(1)} L${(xx + len).toFixed(1)},${(y + i * gap).toFixed(1)} `;
      xx += len + gap * 0.32;
    }
  }
  return <path d={d} stroke={INK} strokeWidth={gap * 0.3} opacity={o} />;
};

/** Le Figaro of Sunday 15 April 1888, as a drawn reconstruction: the masthead, columns, and the HORS PARIS column
 * with the real sentence. Origin: centre of the bottom edge (where the newsboy holds it). Size 300 x 400.
 * `mark` 0..1 draws the carmine underline under "M. Nobel"; `mark2` under the insult. */
export const Figaro: React.FC<{ mark?: number; mark2?: number; T?: Tint; fold?: number }> = ({ mark = 0, mark2 = 0, T = (c) => c, fold = 0 }) => {
  const paper = T("#F1EADB");
  const W0 = 300;
  const H0 = 400;
  const x0 = -W0 / 2;
  const y0 = -H0;
  const col = (i: number) => x0 + 14 + i * 46;
  return (
    <g>
      <path d={`M${x0},${y0} L${x0 + W0},${y0 + 4} L${x0 + W0 - 3},${0} L${x0 + 2},${-2} Z`} fill={paper} {...inkS(2)} />
      <path d={`M${x0},${y0} L${x0 + W0},${y0 + 4} L${x0 + W0 - 3},${0} L${x0 + 2},${-2} Z`} fill="url(#shR)" opacity={0.5} />
      {fold > 0 ? <path d={`M${x0 + 2},${-H0 / 2} L${x0 + W0 - 2},${-H0 / 2 + 2}`} stroke={dark(paper, 0.2)} strokeWidth={2} /> : null}
      <text x={0} y={y0 + 50} textAnchor="middle" fontFamily="'Abril Fatface', serif" fontSize={44} letterSpacing={2} fill={INK}>
        LE FIGARO
      </text>
      <line x1={x0 + 12} y1={y0 + 60} x2={x0 + W0 - 12} y2={y0 + 60} stroke={INK} strokeWidth={1.4} />
      <text x={0} y={y0 + 70} textAnchor="middle" fontFamily={OLD} fontSize={8} fill={INK}>
        Dimanche 15 Avril 1888
      </text>
      <line x1={x0 + 12} y1={y0 + 75} x2={x0 + W0 - 12} y2={y0 + 75} stroke={INK} strokeWidth={2.4} />
      {/* HORS PARIS (columns 1-2, next to the hand that holds the page): the real words, legible up close */}
      <g>
        <text x={col(0) + 43} y={y0 + 96} textAnchor="middle" fontFamily={OLD} fontWeight={700} fontSize={11} letterSpacing={0.8} fill={INK}>
          HORS PARIS
        </text>
        <line x1={col(0) + 12} y1={y0 + 101} x2={col(0) + 74} y2={y0 + 101} stroke={INK} strokeWidth={0.8} />
        <Print x={col(0)} y={y0 + 112} w={86} n={4} gap={8} seed={4} />
        <g fontFamily={OLD} fontSize={10.6} fill={INK}>
          {["M. Nobel, l'inven-", "teur de la dynami-", "te, … hier à", "Cannes. …"].map((t, i) => (
            <text key={i} x={col(0)} y={y0 + 156 + i * 13} fontWeight={i < 1 ? 700 : 400}>
              {t}
            </text>
          ))}
          {["… un homme qu'on", "ne pourra que très", "difficilement faire", "passer pour un bien-", "faiteur de l'huma-", "nité. …"].map((t, i) => (
            <text key={`b${i}`} x={col(0)} y={y0 + 222 + i * 13}>
              {t}
            </text>
          ))}
        </g>
        {mark > 0 ? <path d={`M${col(0) - 1},${y0 + 159} L${col(0) - 1 + 42 * mark},${y0 + 159.4}`} stroke="#B91C1C" strokeWidth={2} strokeLinecap="round" /> : null}
        {mark2 > 0
          ? [80, 84, 84, 86, 84, 26].map((wl, i) => {
              const t = Math.max(0, Math.min(1, mark2 * 6 - i));
              return t > 0 ? <path key={i} d={`M${col(0) - 1},${y0 + 225 + i * 13} L${col(0) - 1 + wl * t},${y0 + 225.4 + i * 13}`} stroke="#B91C1C" strokeWidth={1.8} strokeLinecap="round" /> : null;
            })
          : null}
        <Print x={col(0)} y={y0 + 310} w={86} n={9} gap={8} seed={6} />
      </g>
      {/* the other columns */}
      {[2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={col(i)} y={y0 + 82} width={40} height={4} fill={INK} opacity={0.75} />
          <Print x={col(i)} y={y0 + 94} w={40} n={i === 3 ? 14 : 31} gap={9.5} seed={i + 2} />
          {i === 3 ? (
            <g>
              <rect x={col(i)} y={y0 + 230} width={40} height={4} fill={INK} opacity={0.75} />
              <Print x={col(i)} y={y0 + 242} w={40} n={15} gap={9.5} seed={9} />
            </g>
          ) : null}
        </g>
      ))}
      <text x={x0 + W0 - 10} y={-6} textAnchor="end" fontFamily={SERIF} fontSize={7} fill={INK} opacity={0.55}>
        reconstitution
      </text>
    </g>
  );
};

/** A glass test tube with a coloured liquid, held at its middle (+y towards the bottom of the tube). */
export const TestTube: React.FC<{ liquid?: string; level?: number; T?: Tint; glow?: number }> = ({ liquid = "#E3C46E", level = 0.45, T = (c) => c, glow = 0 }) => (
  <g>
    {glow > 0 ? <circle cx={0} cy={20} r={40} fill="url(#glowWarm)" opacity={glow} /> : null}
    <path d={`M-8,-50 L-8,${44 - 0} Q0,56 8,44 L8,-50 Z`} fill={T("#DDE8EA")} opacity={0.55} {...inkS(1.6)} />
    <path d={`M-7,${44 - 90 * level} L-7,44 Q0,55 7,44 L7,${44 - 90 * level} Z`} fill={T(liquid)} opacity={0.9} />
    <path d="M-10,-52 L10,-52" {...inkS(2.4)} />
    <path d="M-4,-40 L-4,30" stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
  </g>
);

/** A stick of dynamite (kieselguhr paste in paper), 1867 style: a brown-paper cartridge. Centre at the grip. */
export const Dynamite: React.FC<{ T?: Tint; fuse?: number; spark?: number; w?: number }> = ({ T = (c) => c, fuse = 0, spark = 0, w = 1 }) => (
  <g transform={`scale(${w})`}>
    <rect x={-12} y={-60} width={24} height={120} rx={8} fill={T("#B9623A")} {...inkS(2)} />
    <rect x={-12} y={-60} width={24} height={120} rx={8} fill="url(#shR)" />
    <path d="M-12,-30 L12,-30 M-12,30 L12,30" stroke={dark(T("#B9623A"), 0.3)} strokeWidth={2} />
    {fuse > 0 ? <path d={curve([[0, -60], [4, -76], [-4, -90], [6, -104]])} fill="none" stroke={T("#3A2A20")} strokeWidth={3} /> : null}
    {spark > 0 ? (
      <g transform="translate(6,-104)">
        <circle r={16 * spark} fill="url(#glowFire)" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos(i * 1.05 + spark * 3) * 14 * spark} y2={Math.sin(i * 1.05 + spark * 3) * 14 * spark} stroke="#FFE7A8" strokeWidth={2} />
        ))}
      </g>
    ) : null}
  </g>
);

/** A round-bottomed flask with a liquid (held at its neck). */
export const Flask: React.FC<{ liquid?: string; T?: Tint; level?: number }> = ({ liquid = "#E9D9A0", T = (c) => c, level = 0.5 }) => (
  <g>
    <path d="M-8,-10 L-8,20 Q-40,32 -40,62 Q-40,96 0,96 Q40,96 40,62 Q40,32 8,20 L8,-10 Z" fill={T("#DDE8EA")} opacity={0.55} {...inkS(1.8)} />
    <path d={`M-38,${96 - 60 * level} Q0,${90 - 60 * level} 38,${96 - 60 * level} Q42,96 0,95 Q-42,96 -38,${96 - 60 * level} Z`} fill={T(liquid)} opacity={0.85} />
    <path d="M-10,-12 L10,-12" {...inkS(2.4)} />
    <path d="M-26,50 Q-28,70 -18,84" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
  </g>
);

/** Oil lamp with its glow (base at 0, 0). */
export const OilLamp: React.FC<{ on?: number; T?: Tint; k?: number }> = ({ on = 1, T = (c) => c, k = 1 }) => (
  <g transform={`scale(${k})`}>
    {on > 0 ? <circle cx={0} cy={-120} r={260} fill="url(#glowWarm)" opacity={0.9 * on} /> : null}
    <path d="M-34,0 L34,0 L24,-18 L-24,-18 Z" fill={T("#8A6A3E")} {...inkS(1.8)} />
    <path d="M-10,-18 L10,-18 L8,-60 L-8,-60 Z" fill={T("#C8A040")} {...inkS(1.6)} />
    <ellipse cx={0} cy={-78} rx={30} ry={22} fill={T("#C8A040")} {...inkS(1.8)} />
    <path d="M-14,-96 Q-22,-130 -12,-170 L12,-170 Q22,-130 14,-96 Z" fill={on > 0 ? "#FFF0C0" : T("#E8EEF0")} opacity={0.85} {...inkS(1.6)} />
    {on > 0 ? <ellipse cx={0} cy={-118} rx={5} ry={10} fill="#FFFBE8" /> : null}
    <ellipse cx={0} cy={-120} rx={44} ry={8} fill={T("#2F5A3A")} opacity={0.0} />
  </g>
);

/** A small studio photograph (carte de visite) of a bearded man: drawn, origin at its centre, 70 x 100. */
export const Photo: React.FC<{ who: "ludvig" | "alfred"; T?: Tint; ribbon?: number }> = ({ who, T = (c) => c, ribbon = 0 }) => {
  const beard = who === "ludvig" ? "#A8A096" : "#5E5046";
  const long = who === "ludvig";
  return (
    <g>
      <rect x={-40} y={-56} width={80} height={112} rx={4} fill={T("#E9E0C8")} {...inkS(1.8)} />
      <rect x={-32} y={-48} width={64} height={84} fill={T("#B9A585")} />
      <ellipse cx={0} cy={-14} rx={17} ry={21} fill={T("#D8B898")} stroke={INK} strokeWidth={1.2} />
      <path d={long ? "M-16,-6 Q-20,30 0,40 Q20,30 16,-6 Q0,6 -16,-6 Z" : "M-17,-8 Q-17,16 0,20 Q17,16 17,-8 Q0,2 -17,-8 Z"} fill={T(beard)} stroke={INK} strokeWidth={1} />
      <path d="M-17,-22 Q-16,-38 0,-36 Q16,-38 17,-22 Q10,-30 0,-30 Q-10,-30 -17,-22 Z" fill={T(long ? "#8C8378" : "#4A3B30")} />
      <circle cx={-6} cy={-16} r={1.6} fill={INK} />
      <circle cx={6} cy={-16} r={1.6} fill={INK} />
      <path d="M-30,36 Q0,20 30,36 L32,36 L-32,36 Z" fill={T("#2A2B30")} />
      <text x={0} y={50} textAnchor="middle" fontFamily={SERIF} fontSize={9} fontWeight={700} fill={INK}>
        {who === "ludvig" ? "LUDVIG" : "ALFRED"}
      </text>
      {ribbon > 0 ? (
        <g opacity={ribbon}>
          <path d="M-40,-30 L-14,-56 L0,-56 L-40,-16 Z" fill={INK} />
          <path d="M40,-30 L14,-56 L0,-56 L40,-16 Z" fill={INK} />
        </g>
      ) : null}
    </g>
  );
};

/** A sheet of paper with handwriting (a letter, the will), origin at its centre. */
export const Letter: React.FC<{ w?: number; h?: number; lines?: number; written?: number; T?: Tint; ink?: string; sign?: number }> = ({ w = 120, h = 160, lines = 12, written = 1, T = (c) => c, ink = "#2A2A4A", sign = 0 }) => {
  const n = Math.floor(lines * written);
  let d = "";
  for (let i = 0; i < n; i++) {
    const y = -h / 2 + 22 + i * ((h - 44) / lines);
    const len = (w - 30) * (i === lines - 1 ? 0.5 : 0.85 + ((i * 37) % 10) / 70);
    let x = -w / 2 + 14;
    d += `M${x},${y} `;
    while (x < -w / 2 + 14 + len) {
      const step = 5 + ((x * 13 + i * 7) % 4);
      d += `q${step / 2},${-3 - ((x + i) % 3)} ${step},0 `;
      x += step;
    }
  }
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={T("#F3ECDC")} {...inkS(1.6)} />
      <path d={d} fill="none" stroke={T(ink)} strokeWidth={1.3} opacity={0.85} />
      {sign > 0 ? (
        <path
          d={curve([[-10, h / 2 - 22], [0, h / 2 - 34], [6, h / 2 - 20], [16, h / 2 - 32], [24, h / 2 - 20], [40, h / 2 - 26]].slice(0, Math.max(2, Math.ceil(6 * sign))) as P[])}
          fill="none"
          stroke={T(ink)}
          strokeWidth={2}
        />
      ) : null}
    </g>
  );
};

/** Quill / steel pen (nib at 0, 0, pointing down-left). */
export const Pen: React.FC<{ T?: Tint }> = ({ T = (c) => c }) => (
  <g>
    <path d="M0,0 L6,-10 L54,-70 L58,-66 L10,-6 Z" fill={T("#2A2420")} {...inkS(1.2)} />
    <path d="M54,-70 Q80,-110 96,-128 Q76,-90 58,-66 Z" fill={T("#EDE6D6")} {...inkS(1.2)} />
  </g>
);

/** A revolver (grip at 0, 0; barrel along +x). */
export const Revolver: React.FC<{ T?: Tint }> = ({ T = (c) => c }) => (
  <g>
    <path d="M-6,-4 L-16,30 Q-14,38 -4,36 L6,6 Z" fill={T("#5A3A28")} {...inkS(1.6)} />
    <path d="M-10,-14 L70,-14 L70,-4 L14,-4 L10,6 L-6,6 Z" fill={T("#3A3D42")} {...inkS(1.6)} />
    <rect x={8} y={-20} width={22} height={18} rx={5} fill={T("#4A4E54")} {...inkS(1.4)} />
    <path d="M6,6 Q14,16 22,6" fill="none" stroke={INK} strokeWidth={2} />
    <path d="M0,-12 L64,-12" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.35} />
  </g>
);

/** A wooden crate, its base at (0, 0), w x h. `label` stencilled on it. */
export const Crate: React.FC<{ w?: number; h?: number; label?: string; T?: Tint; lid?: number; tag?: string }> = ({ w = 160, h = 110, label, T = (c) => c, lid = 0, tag }) => {
  const wood = T("#B88A56");
  return (
    <g>
      <ellipse cx={0} cy={3} rx={w * 0.6} ry={8} fill="url(#gshadow)" />
      <rect x={-w / 2} y={-h} width={w} height={h} fill={wood} {...inkS(2)} />
      {[0.33, 0.66].map((p) => (
        <line key={p} x1={-w / 2} y1={-h * p} x2={w / 2} y2={-h * p} stroke={dark(wood, 0.3)} strokeWidth={2} />
      ))}
      <path d={`M${-w / 2},${-h} L${w / 2},0 M${w / 2},${-h} L${-w / 2},0`} stroke={dark(wood, 0.25)} strokeWidth={5} opacity={0.0} />
      <rect x={-w / 2} y={-h} width={14} height={h} fill={dark(wood, 0.15)} {...inkS(1.2)} />
      <rect x={w / 2 - 14} y={-h} width={14} height={h} fill={dark(wood, 0.15)} {...inkS(1.2)} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill="url(#shR)" />
      {label ? (
        <text x={0} y={-h * 0.42} textAnchor="middle" fontFamily="'Saira Stencil One', 'Anton', sans-serif" fontSize={Math.min(28, (w / label.length) * 1.5)} fill={T("#2A2A2A")} opacity={0.8}>
          {label}
        </text>
      ) : null}
      {lid > 0 ? <rect x={-w / 2 - 4} y={-h - 14 - lid * 40} width={w + 8} height={14} fill={light(wood, 0.1)} {...inkS(1.6)} transform={`rotate(${-lid * 18} ${-w / 2} ${-h})`} /> : <rect x={-w / 2 - 4} y={-h - 12} width={w + 8} height={14} fill={light(wood, 0.1)} {...inkS(1.6)} />}
      {tag ? (
        <g transform={`translate(${w / 2 - 30},${-h * 0.75}) rotate(8)`}>
          <rect x={-26} y={-14} width={52} height={28} rx={3} fill={T("#F3ECDC")} {...inkS(1.4)} />
          <text x={0} y={5} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={9} fill={INK}>
            {tag}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** A bundle of share certificates tied with a ribbon (centre at 0, 0). */
export const Shares: React.FC<{ T?: Tint; n?: number }> = ({ T = (c) => c, n = 4 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 2) * 4 - 2},${-i * 5}) rotate(${(i % 3) - 1})`}>
        <rect x={-60} y={-40} width={120} height={80} fill={T(i % 2 ? "#EFE6CE" : "#E6DCC0")} {...inkS(1.4)} />
        <rect x={-50} y={-30} width={100} height={60} fill="none" stroke={T("#5A7A5A")} strokeWidth={2} />
        <rect x={-30} y={-22} width={60} height={8} fill={T("#5A7A5A")} opacity={0.6} />
      </g>
    ))}
    <path d={`M-62,${-n * 2.5} L62,${-n * 2.5}`} stroke={T("#9E2B25")} strokeWidth={5} />
    <path d={`M0,${-n * 5 - 40} L0,40`} stroke={T("#9E2B25")} strokeWidth={5} />
  </g>
);

/** A gold coin (centre), seen at an angle `a` (0 = face on, 1 = on edge). */
export const Coin: React.FC<{ r?: number; a?: number; T?: Tint }> = ({ r = 14, a = 0, T = (c) => c }) => (
  <g>
    <ellipse cx={0} cy={0} rx={r * Math.max(0.12, 1 - a)} ry={r} fill={T("#D4AF37")} {...inkS(1.2)} />
    <ellipse cx={0} cy={0} rx={r * Math.max(0.08, 1 - a) * 0.7} ry={r * 0.7} fill="none" stroke={T("#A8862A")} strokeWidth={1.4} />
    <path d={`M${-r * 0.3 * (1 - a)},${-r * 0.5} L${-r * 0.1 * (1 - a)},${-r * 0.5}`} stroke="#FFF6D0" strokeWidth={2} opacity={0.8} />
  </g>
);

/** A money bag with "Kr" (base at 0, 0). */
export const MoneyBag: React.FC<{ T?: Tint; k?: number; label?: string }> = ({ T = (c) => c, k = 1, label = "Kr" }) => (
  <g transform={`scale(${k})`}>
    <ellipse cx={0} cy={3} rx={70} ry={10} fill="url(#gshadow)" />
    <path d={blob([[-60, 0], [-70, -60], [-40, -110], [-16, -126], [16, -126], [40, -110], [70, -60], [60, 0]])} fill={T("#B39A6E")} {...inkS(2)} />
    <path d={blob([[-60, 0], [-70, -60], [-40, -110], [-16, -126], [16, -126], [40, -110], [70, -60], [60, 0]])} fill="url(#shR)" />
    <path d="M-22,-130 Q0,-170 22,-130 Q0,-140 -22,-130 Z" fill={T("#B39A6E")} {...inkS(1.6)} />
    <path d="M-24,-128 L24,-128" stroke={T("#5A3A28")} strokeWidth={6} />
    <text x={0} y={-40} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={44} fill={T("#5A3A28")}>
      {label}
    </text>
  </g>
);

/** A padlock (shackle on top; base at 0, 0). `shut` 0..1 lowers the shackle. */
export const Padlock: React.FC<{ T?: Tint; shut?: number; k?: number }> = ({ T = (c) => c, shut = 1, k = 1 }) => (
  <g transform={`scale(${k})`}>
    <path d={`M-22,${-60 + (1 - shut) * -24} L-22,${-86 + (1 - shut) * -24} Q-22,${-112 + (1 - shut) * -24} 0,${-112 + (1 - shut) * -24} Q22,${-112 + (1 - shut) * -24} 22,${-86 + (1 - shut) * -24} L22,-60`} fill="none" stroke={T("#8A8E94")} strokeWidth={10} />
    <rect x={-36} y={-64} width={72} height={64} rx={8} fill={T("#C8A040")} {...inkS(2)} />
    <rect x={-36} y={-64} width={72} height={64} rx={8} fill="url(#shR)" />
    <circle cx={0} cy={-36} r={7} fill={INK} />
    <path d="M-3,-34 L-5,-18 L5,-18 L3,-34 Z" fill={INK} />
  </g>
);

/** Engraved name plate on a frame or a door. */
export const Plate: React.FC<{ text: string; w?: number; T?: Tint }> = ({ text, w = 140, T = (c) => c }) => (
  <g>
    <rect x={-w / 2} y={-14} width={w} height={28} rx={3} fill={T("#C8A040")} {...inkS(1.4)} />
    <text x={0} y={6} textAnchor="middle" fontFamily={ENGRAVED} fontSize={16} fill={INK}>
      {text}
    </text>
  </g>
);
