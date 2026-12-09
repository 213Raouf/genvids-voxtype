// Sanremo, 10 December 1896, night: his villa above the sea, palms and cypresses in the moonlight. Through the lit
// window of his room we see him in bed by an oil lamp; on "died" the lamp goes out and the moon fills the room. On
// "Italy" the camera pulls back on the villa and the bay.   cues: died, italy
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp } from "../art";
import { mix } from "../rig";
import { Clouds } from "../kit/fx";
import { cueOr, plan, depthT, rnd } from "../kit";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [200, 1000, 2200, 3200];
const ROOM: [number, number] = [1200, 1900]; // the lit window of his room (centre)

const Palm: React.FC<{ x: number; y: number; h: number; fs: number; seed: number }> = ({ x, y, h, fs, seed }) => {
  const sway = Math.sin(fs / 12 + seed) * 18;
  const top: [number, number] = [x + 40 + sway, y - h];
  return (
    <g>
      <path d={`M${x - 26},${y} Q${x + 10},${y - h * 0.5} ${top[0] - 12},${top[1]} L${top[0] + 12},${top[1]} Q${x + 40},${y - h * 0.5} ${x + 26},${y} Z`} fill="#3A3448" stroke={INK} strokeWidth={2} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={x - 22 + (i * h) / 900} y1={y - (i * h) / 12} x2={x + 22 + (i * h) / 900} y2={y - (i * h) / 12 - 14} stroke="#4E4860" strokeWidth={5} />
      ))}
      {Array.from({ length: 9 }, (_, i) => {
        const a = -170 + i * 40 + Math.sin(fs / 9 + i + seed) * 6;
        const r = 300 + (i % 2) * 60;
        const ex = top[0] + Math.cos((a * Math.PI) / 180) * r;
        const ey = top[1] + Math.sin((a * Math.PI) / 180) * r * 0.5 + r * 0.35;
        const mx = (top[0] + ex) / 2;
        const my = top[1] - 80;
        return (
          <g key={i}>
            <path d={`M${top[0]},${top[1]} Q${mx},${my} ${ex},${ey}`} fill="none" stroke="#24403A" strokeWidth={30} strokeLinecap="round" />
            <path d={`M${top[0]},${top[1] - 6} Q${mx},${my - 8} ${ex},${ey - 8}`} fill="none" stroke="#5E8A80" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

const Cypress: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <g>
    <path d={`M${x},${y - h} Q${x + h * 0.16},${y - h * 0.55} ${x + h * 0.1},${y} L${x - h * 0.1},${y} Q${x - h * 0.16},${y - h * 0.55} ${x},${y - h} Z`} fill="#1A2C26" stroke={INK} strokeWidth={2} />
    <path d={`M${x + 4},${y - h + 30} Q${x + h * 0.13},${y - h * 0.55} ${x + h * 0.08},${y - 20}`} fill="none" stroke="#3E6058" strokeWidth={8} opacity={0.7} />
  </g>
);

/** His room, seen through the window: the bed, the old man asleep, the lamp. `dark` 0..1: the lamp goes out. */
const Bedroom: React.FC<{ fs: number; dark: number; w: number; h: number }> = ({ fs, dark: out, w, h }) => {
  const fl = 1 + Math.sin(fs * 1.3) * 0.08;
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} fill={mix("#C88A4A", "#141A33", out)} />
      <rect x={0} y={h * 0.62} width={w} height={h * 0.38} fill={mix("#8A5A34", "#10142A", out)} />
      <rect x={0} y={h * 0.18} width={w * 0.5} height={h * 0.22} fill={mix("#B07A44", "#161C36", out)} stroke={INK} strokeWidth={1.4} opacity={0.8} />
      {/* the bed and the old man */}
      <g transform={`translate(${w * 0.06},${h * 0.86})`}>
        <path d={`M0,0 L0,${-h * 0.42} Q10,${-h * 0.48} 26,${-h * 0.45} L26,0 Z`} fill={mix("#5A3A28", "#0E1226", out)} stroke={INK} strokeWidth={1.6} />
        <path d={`M20,${-h * 0.22} L${w * 0.86},${-h * 0.22} L${w * 0.88},${-h * 0.06} Q${w * 0.5},${-h * 0.02} 20,${-h * 0.06} Z`} fill={mix("#EDE6D6", "#2A3050", out)} stroke={INK} strokeWidth={1.6} />
        <path d={`M24,${-h * 0.23} Q30,${-h * 0.33} ${w * 0.3},${-h * 0.31} Q${w * 0.32},${-h * 0.26} ${w * 0.3},${-h * 0.22} Z`} fill={mix("#F6F2E8", "#30365A", out)} stroke={INK} strokeWidth={1.4} />
        {/* his head on the pillow, face up: grey hair, white beard */}
        <g transform={`translate(${w * 0.17},${-h * 0.3})`}>
          <ellipse cx={0} cy={0} rx={26} ry={20} fill={mix("#DBAB88", "#262C4C", out)} stroke={INK} strokeWidth={1.4} />
          <path d="M-26,2 Q-30,-18 -8,-20 L-14,4 Z" fill={mix("#8A8279", "#1E2440", out)} />
          <path d="M8,-4 Q30,-6 36,10 Q24,24 6,16 Z" fill={mix("#C9C2B8", "#2A3050", out)} stroke={INK} strokeWidth={1.2} />
          <path d="M2,-19 L6,-28 L12,-18" fill={mix("#DBAB88", "#262C4C", out)} stroke={INK} strokeWidth={1.2} />
          <path d="M-6,-12 Q0,-9 4,-12" fill="none" stroke={INK} strokeWidth={1.6} />
        </g>
        {/* the blanket over him */}
        <path d={`M${w * 0.26},${-h * 0.24} Q${w * 0.5},${-h * 0.3} ${w * 0.84},${-h * 0.24} L${w * 0.86},${-h * 0.12} L${w * 0.26},${-h * 0.12} Z`} fill={mix("#7A4A5A", "#1E2240", out)} stroke={INK} strokeWidth={1.4} />
      </g>
      {/* the bedside table and the lamp */}
      <g transform={`translate(${w * 0.9},${h * 0.86})`}>
        <rect x={-30} y={-h * 0.2} width={60} height={h * 0.2} fill={mix("#5A3A28", "#0E1226", out)} stroke={INK} strokeWidth={1.4} />
        <circle cx={0} cy={-h * 0.33} r={110 * (1 - out)} fill="url(#glowWarm)" opacity={0.9 * (1 - out)} />
        <rect x={-8} y={-h * 0.3} width={16} height={h * 0.1} fill="#B8963E" stroke={INK} strokeWidth={1.2} />
        <path d={`M-14,${-h * 0.3} Q0,${-h * 0.42} 14,${-h * 0.3} Z`} fill={mix("#F6E2B0", "#2A3050", out)} stroke={INK} strokeWidth={1.2} opacity={0.9} />
        {out < 1 ? <path d={`M0,${-h * 0.36 - 18 * fl * (1 - out)} Q6,${-h * 0.36} 0,${-h * 0.34} Q-6,${-h * 0.36} 0,${-h * 0.36 - 18 * fl * (1 - out)} Z`} fill="#FFE08A" /> : null}
      </g>
      {/* when it goes out: moonlight falls in */}
      <path d={`M${w * 0.55},0 L${w},0 L${w},${h} L${w * 0.2},${h} Z`} fill="#8A9AD8" opacity={0.18 * out} />
    </g>
  );
};

const RW = 300; // the window of his room
const RH = 400;

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const died = cueOr(cues, "died", 28);
  const out = ramp(fs, died - 1, 5);
  const tw = (i: number) => 0.5 + 0.5 * Math.sin(fs / 3 + i * 1.7);
  const curtain = Math.sin(fs / 7) * 10;
  return (
    <g>
      {/* sky, moon, the sea */}
      <g transform={depthT(box, REF, 0.6)}>
        <defs>
          <linearGradient id="srSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0C1230" />
            <stop offset="1" stopColor="#2A3466" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={3000} height={2000} fill="url(#srSky)" />
        {Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={-200 + rnd(3, i) * 2800} cy={-200 + rnd(5, i) * 1500} r={2 + rnd(7, i) * 4} fill="#F4F0DC" opacity={0.4 + 0.6 * (Math.floor(fs / 5 + i) % 3 === 0 ? tw(i) : 1)} />
        ))}
        <circle cx={1750} cy={520} r={110} fill="#F4EBC8" />
        <circle cx={1750} cy={520} r={330} fill="url(#glowCool)" opacity={0.6} />
        <g opacity={0.5}>
          <Clouds x0={-200} x1={2600} y0={300} y1={900} t={fs} n={4} seed={9} color="#3A4478" birds={0} k={1.2} />
        </g>
        <rect x={-300} y={1450} width={3000} height={700} fill="#18224A" />
        {/* the moon's road on the water */}
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={1750 - 120 + rnd(11, i + Math.floor(fs / 5)) * 240 - (i * 6) / 2} y={1470 + i * 34} width={60 + i * 10} height={6} fill="#F4EBC8" opacity={0.75 - i * 0.04} />
        ))}
        {/* the cape across the bay, a lighthouse */}
        <path d="M-300,1460 Q200,1380 600,1430 L900,1460 Z" fill="#141A36" />
        <rect x={420} y={1340} width={22} height={90} fill="#E8E2D0" />
        {Math.floor(fs / 10) % 2 ? <circle cx={431} cy={1336} r={40} fill="url(#glowWarm)" /> : null}
      </g>
      {/* the hillside, cypresses */}
      <g transform={depthT(box, REF, 0.85)}>
        <path d="M-300,2150 Q600,2000 1200,2080 T2700,2040 L2700,3700 L-300,3700 Z" fill="#1E2A2A" />
        {[[-120, 2200, 520], [80, 2230, 600], [2240, 2180, 560], [2420, 2220, 480]].map(([x, y, h], i) => (
          <Cypress key={i} x={x} y={y} h={h} />
        ))}
      </g>
      <g>
        {/* the villa: two floors and a tower, cream walls, tiles, arched windows with shutters */}
        <path d="M560,2500 L560,1720 L1840,1720 L1840,2500 Z" fill="#D9CDB0" stroke={INK} strokeWidth={3} />
        <path d="M520,1730 L1200,1560 L1880,1730 Z" fill="#8A4A36" stroke={INK} strokeWidth={3} />
        <path d="M1540,1730 L1540,1300 L1860,1300 L1860,1730 Z" fill="#D2C4A4" stroke={INK} strokeWidth={3} />
        <path d="M1510,1310 L1700,1200 L1890,1310 Z" fill="#8A4A36" stroke={INK} strokeWidth={3} />
        <path d="M560,2140 L1840,2140" stroke="#B8A888" strokeWidth={14} />
        <rect x={560} y={1720} width={1280} height={780} fill="#0C1230" opacity={0.42} />
        {/* windows: dark, a few lit */}
        {[
          [720, 1900, 0], [1690, 1900, 1], [1690, 1490, 1], [720, 2330, 1], [960, 2330, 0], [1440, 2330, 0], [1690, 2330, 1],
        ].map(([x, y, lit], i) => (
          <g key={i}>
            {lit ? <circle cx={x} cy={y} r={120} fill="url(#glowWarm)" opacity={0.45} /> : null}
            <path d={`M${x - 60},${y + 90} L${x - 60},${y - 50} Q${x},${y - 120} ${x + 60},${y - 50} L${x + 60},${y + 90} Z`} fill={lit ? "#F3C470" : "#1A2038"} stroke={INK} strokeWidth={2} />
            <rect x={x - 100} y={y - 70} width={38} height={160} fill="#2E4A3A" stroke={INK} strokeWidth={1.6} />
            <rect x={x + 62} y={y - 70} width={38} height={160} fill="#2E4A3A" stroke={INK} strokeWidth={1.6} />
          </g>
        ))}
        {/* his room */}
        <g>
          <circle cx={ROOM[0]} cy={ROOM[1]} r={340} fill="url(#glowWarm)" opacity={0.7 * (1 - out)} />
          <clipPath id="srRoom">
            <path d={`M${ROOM[0] - RW / 2},${ROOM[1] + RH / 2} L${ROOM[0] - RW / 2},${ROOM[1] - RH / 2 + 90} Q${ROOM[0]},${ROOM[1] - RH / 2 - 40} ${ROOM[0] + RW / 2},${ROOM[1] - RH / 2 + 90} L${ROOM[0] + RW / 2},${ROOM[1] + RH / 2} Z`} />
          </clipPath>
          <g clipPath="url(#srRoom)">
            <g transform={`translate(${ROOM[0] - RW / 2},${ROOM[1] - RH / 2})`}>
              <Bedroom fs={fs} dark={out} w={RW} h={RH} />
            </g>
            {/* the lace curtain, stirring */}
            <path d={`M${ROOM[0] - RW / 2},${ROOM[1] - RH / 2} Q${ROOM[0] - RW / 2 + 70 + curtain},${ROOM[1]} ${ROOM[0] - RW / 2 + 30 + curtain},${ROOM[1] + RH / 2} L${ROOM[0] - RW / 2},${ROOM[1] + RH / 2} Z`} fill="#F4EEDC" opacity={0.5 - 0.25 * out} />
          </g>
          <path d={`M${ROOM[0] - RW / 2},${ROOM[1] + RH / 2} L${ROOM[0] - RW / 2},${ROOM[1] - RH / 2 + 90} Q${ROOM[0]},${ROOM[1] - RH / 2 - 40} ${ROOM[0] + RW / 2},${ROOM[1] - RH / 2 + 90} L${ROOM[0] + RW / 2},${ROOM[1] + RH / 2} Z`} fill="none" stroke={INK} strokeWidth={4} />
          <rect x={ROOM[0] - RW / 2 - 52} y={ROOM[1] - RH / 2 + 30} width={46} height={RH - 30} fill="#2E4A3A" stroke={INK} strokeWidth={1.6} />
          <rect x={ROOM[0] + RW / 2 + 6} y={ROOM[1] - RH / 2 + 30} width={46} height={RH - 30} fill="#2E4A3A" stroke={INK} strokeWidth={1.6} />
          {/* the balcony */}
          <rect x={ROOM[0] - 220} y={ROOM[1] + RH / 2} width={440} height={22} fill="#C8BC9C" stroke={INK} strokeWidth={2} />
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M${ROOM[0] - 206 + i * 40},${ROOM[1] + RH / 2 + 22} q-8,20 0,36 q8,16 0,34 L${ROOM[0] - 194 + i * 40},${ROOM[1] + RH / 2 + 92} q-8,-18 0,-34 q8,-16 0,-36 Z`} fill="#C8BC9C" stroke={INK} strokeWidth={1.4} />
          ))}
          <rect x={ROOM[0] - 220} y={ROOM[1] + RH / 2 + 90} width={440} height={20} fill="#C8BC9C" stroke={INK} strokeWidth={2} />
        </g>
        <path d="M1040,2500 L1040,2330 Q1120,2250 1200,2250 Q1280,2250 1360,2330 L1360,2500 Z" fill="#2A2018" stroke={INK} strokeWidth={2.4} />
        {/* the garden: a gravel path, lanterns, bushes */}
        <path d="M1040,2500 L1360,2500 L1700,3000 L700,3000 Z" fill="#6A6478" opacity={0.7} />
        {[640, 1760].map((x) => (
          <g key={x}>
            <rect x={x - 8} y={2380} width={16} height={180} fill="#2A2E2C" />
            <circle cx={x} cy={2370} r={70} fill="url(#glowWarm)" opacity={0.6} />
            <rect x={x - 20} y={2340} width={40} height={50} rx={6} fill="#F3C470" stroke={INK} strokeWidth={2} />
          </g>
        ))}
        {[[420, 2620], [760, 2680], [1640, 2690], [1980, 2630]].map(([x, y], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={170} ry={90} fill="#22342E" stroke={INK} strokeWidth={2} />
            <path d={`M${x - 130},${y - 40} Q${x},${y - 110} ${x + 130},${y - 40}`} fill="none" stroke="#4E7468" strokeWidth={10} opacity={0.7} />
            {Array.from({ length: 5 }, (_, k) => (
              <circle key={k} cx={x - 100 + k * 50} cy={y - 50 + (k % 2) * 30} r={9} fill="#C86A7A" opacity={0.8} />
            ))}
          </g>
        ))}
        <Palm x={360} y={2620} h={1150} fs={fs} seed={1} />
        <Palm x={2090} y={2640} h={1000} fs={fs} seed={4} />
        <Palm x={2280} y={2700} h={1300} fs={fs} seed={7} />
      </g>
      {/* the nearest plane: the terrace's balustrade, an urn, agaves */}
      <g transform={depthT(box, REF, 1.18)}>
        <rect x={-300} y={2960} width={3000} height={50} fill="#6A6478" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 26 }, (_, i) => (
          <path key={i} d={`M${-280 + i * 120},3010 q-26,40 0,90 q34,60 0,120 q-20,40 0,80 L${-220 + i * 120},3300 q20,-40 0,-80 q-34,-60 0,-120 q26,-50 0,-90 Z`} fill="#5E586C" stroke={INK} strokeWidth={2} />
        ))}
        <rect x={-300} y={3300} width={3000} height={500} fill="#4A4658" stroke={INK} strokeWidth={3} />
        <g transform="translate(300,2960)">
          <path d="M-90,0 Q-130,-150 -60,-220 L60,-220 Q130,-150 90,0 Z" fill="#7A7488" stroke={INK} strokeWidth={2.4} />
          {[-60, -20, 20, 60, -40, 40].map((a, i) => (
            <path key={i} d={`M0,-220 L${a * 4},${-520 + Math.abs(a) * 2 + (i > 3 ? 80 : 0)} L${a * 4 + 18},${-500 + Math.abs(a) * 2 + (i > 3 ? 80 : 0)} Z`} fill="#3E6A58" stroke={INK} strokeWidth={1.6} />
          ))}
        </g>
        <g transform="translate(2120,2960)">
          <path d="M-70,0 Q-100,-120 -50,-170 L50,-170 Q100,-120 70,0 Z" fill="#7A7488" stroke={INK} strokeWidth={2.4} />
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} cx={-60 + i * 20} cy={-190 - (i % 3) * 30} r={26} fill="#2E4A40" stroke={INK} strokeWidth={1.4} />
          ))}
        </g>
      </g>
      <rect x={-300} y={-300} width={3000} height={4000} fill="#05081A" opacity={0.1 + 0.12 * out} />
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const died = cueOr(cues, "died", 28);
  const italy = cueOr(cues, "italy", 47);
  return plan(f, [
    [0, [400, 1300, 2000, 2900], 0],
    [2, [ROOM[0] - 280, ROOM[1] - 260, ROOM[0] + 280, ROOM[1] + 300], Math.max(10, died - 8)],
    [italy - 6, [0, 700, 2400, 3200], 16],
  ]);
};

export const sanremo: TableauScene = { world: WORLD, ground: "#0C1230", camera, Art, paper: 0.05 };
