// About 1516: Leonardo da Vinci, an old man, crosses the Alps to France at the invitation of Francis I, and brings the
// portrait with him (Louvre, Wikipedia "Mona Lisa"). A reconstruction: he walks beside a mule loaded with his chests,
// holding the panel; snowy peaks, a mountain path, warm late light.
//   cues: france (the camera follows him over the pass)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, walk, merge } from "../rig";
import { Horse } from "../kit/city";
import { Clouds } from "../kit/fx";
import { cueOr, plan, depthT } from "../kit";
import { Mona, LOOKS_M, WEARS_M } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [0, 1000, 2400, 3300];
const GY = 2620;

const Art: React.FC<ArtProps> = ({ fs, box }) => {
  const x = 700 + fs * 7.6 * 2.2 * 0.6;
  const mule = x - 620;
  return (
    <g>
      <g transform={depthT(box, REF, 0.7)}>
        <rect x={-800} y={-800} width={4000} height={3800} fill="#E8C9A0" />
        <rect x={-800} y={-800} width={4000} height={1600} fill="#B8C8D8" opacity={0.6} />
        <Clouds x0={-600} x1={3000} y0={300} y1={1000} t={fs} n={4} seed={3} color="#F6EEE0" birds={2} />
        <path d="M-800,2100 L-200,1100 L300,1600 L900,700 L1500,1500 L2000,1000 L2700,1700 L3200,1200 L3200,2600 L-800,2600 Z" fill="#8A93A8" stroke={INK} strokeWidth={3} />
        <path d="M-380,1400 L-200,1100 L-40,1360 L-120,1320 L-200,1400 Z M720,1000 L900,700 L1080,980 L980,940 L900,1020 L820,960 Z M1860,1240 L2000,1000 L2140,1220 L2040,1200 Z" fill="#F4F4F0" />
      </g>
      <g transform={depthT(box, REF, 0.86)}>
        <path d="M-800,2400 Q400,1900 1400,2200 T3200,2100 L3200,3000 L-800,3000 Z" fill="#6E7A5A" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${-600 + i * 420},${2350 - (i % 3) * 60} l50,-220 l50,220 Z`} fill="#3E5A3E" stroke={INK} strokeWidth={2} />
        ))}
      </g>
      {/* the path */}
      <path d={`M-800,${GY} Q1200,${GY - 60} 3200,${GY} L3200,3800 L-800,3800 Z`} fill="#B09A74" stroke={INK} strokeWidth={3} />
      {Array.from({ length: 30 }, (_, i) => (
        <ellipse key={i} cx={-600 + i * 130} cy={GY + 120 + (i % 4) * 90} rx={30} ry={12} fill="#8E7A5A" />
      ))}
      <g transform={`translate(${mule},${GY + 40})`}>
        <Horse x={0} y={0} k={1.6} face={1} p={fs * 0.25} gait="walk" coat="#7A6650" harness={false} />
        {/* his chests on the mule's back */}
        <rect x={-150} y={-420} width={300} height={150} fill="#6A4A30" stroke={INK} strokeWidth={3} />
        <rect x={-120} y={-520} width={240} height={110} fill="#8A6A48" stroke={INK} strokeWidth={3} />
      </g>
      <Figure
        x={x}
        y={GY + 60}
        s={2.3}
        face={1}
        look={LOOKS_M.leonardo}
        wear={WEARS_M.leonardo}
        pose={merge(walk(fs, 0.6), { aF: [70, 60], aB: [60, 70], turn: 0.4, head: 10, pupil: 0.2, eyes: blink(fs, 2) ? 0 : 1, smile: 0.3 })}
        hold={{ el: <g transform="translate(0,90)"><Mona x={0} y={0} w={110} /></g>, upright: true }}
      />
      <g transform={depthT(box, REF, 1.15)}>
        {[-300, 900, 2300].map((x0, i) => (
          <path key={i} d={`M${x0},3600 l120,-360 l60,80 l90,-200 l140,480 Z`} fill="#5A5446" stroke={INK} strokeWidth={3} />
        ))}
      </g>
      <rect x={-800} y={-800} width={4000} height={5000} fill="#FFB860" opacity={0.08} />
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const fs = Math.floor(f / 2) * 2;
  const x = 700 + fs * 7.6 * 2.2 * 0.6;
  const fr = cueOr(cues, "france", 20);
  return plan(f, [
    [0, [x - 760, 1750, x + 460, 2800], 0],
    [Math.max(1, fr - 6), [x - 420, 1850, x + 420, 2760], 30],
  ]);
};

export const leonardo1516: TableauScene = { world: WORLD, ground: "#E8C9A0", camera, Art, paper: 0.08 };
void ramp;
