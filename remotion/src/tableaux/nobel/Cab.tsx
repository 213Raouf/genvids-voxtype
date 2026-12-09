// Inside the fiacre, Paris, 1897, night: Ragnar Sohlman, 26, on the bench with bundles of share certificates beside
// him and a revolver on his lap; gas lamps slide past the window and sweep their light over him; the cab jolts.
//   cues: shares (he checks them), pistol (the camera goes down to his lap), said (he glances out of the window)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, LOOKS, WEARS, SIT, merge, anchors, type Pose } from "../rig";
import { Revolver, Shares } from "../kit/props";
import { GasLamp, Facade } from "../kit/city";
import { cueOr, plan, depthT, rnd } from "../kit";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [300, 1200, 2100, 3100];
const SX = 980; // Sohlman, seated
const SY = 2760;
const SS = 2.3;
const WIN = { x: 1300, y: 1500, w: 600, h: 620 };
const LAP_POSE: Pose = merge(SIT, { aF: [8, 72] });

/** The street seen through the cab's window, sliding past (window coordinates). */
const Passing: React.FC<{ w: number; h: number; fs: number }> = ({ w, h, fs }) => {
  const shift = (fs * 26) % 1400;
  return (
    <g>
      <rect width={w} height={h} fill="#141A30" />
      <g transform={`translate(${-shift},0)`}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i * 700 - 100},${h * 0.95}) scale(0.5)`}>
            <Facade x={0} y={0} bays={3} seed={i + 5} lit={0.8} stone="#3A3A52" />
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <GasLamp key={`l${i}`} x={i * 700 + 260} y={h * 0.98} k={1.1} on={1} flick={fs + i} />
        ))}
      </g>
      <rect width={w} height={h} fill="#0A0F22" opacity={0.25} />
    </g>
  );
};

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const shares = cueOr(cues, "shares", 15);
  const said = cueOr(cues, "said", 64);
  const jolt = Math.sin(fs * 0.9) * 4 + (Math.floor(fs / 10) % 3 === 0 ? 6 : 0);
  // the light of a passing lamp sweeps across the cab every ~1.8 s
  const sweep = ((fs * 26) % 1400) / 1400;
  const lightX = 2500 - sweep * 3200;
  const glance = ramp(fs, said - 4, 6);
  const check = ramp(fs, shares - 2, 6) * (1 - ramp(fs, shares + 22, 6));
  const pose: Pose = merge(LAP_POSE, {
    aB: [-14 - 26 * check, 24 + 10 * check],
    head: 14 * check + 6 - 10 * glance,
    turn: 0.45 + 0.4 * glance - 0.25 * check,
    pupil: check > 0.5 ? -0.8 : glance > 0.5 ? 1 : 0,
    brow: -0.3 + 0.5 * glance,
    eyes: blink(fs, 4) ? 0 : 1,
    smile: -0.1,
    mouth: 0,
  });
  return (
    <g transform={`translate(0,${jolt})`}>
      {/* the cab: padded walls, the window on the street, the ceiling */}
      <g transform={depthT(box, REF, 0.85)}>
        <rect x={-300} y={-300} width={3000} height={4000} fill="#1E2A24" />
        {Array.from({ length: 10 }, (_, r) =>
          Array.from({ length: 12 }, (_, i) => (
            <g key={`${r}-${i}`}>
              <path d={`M${-200 + i * 250 + (r % 2) * 125},${200 + r * 220} l125,110 l-125,110 l-125,-110 Z`} fill="#26342C" stroke="#18221C" strokeWidth={4} />
              <circle cx={-200 + i * 250 + (r % 2) * 125} cy={310 + r * 220} r={9} fill="#C8A040" />
            </g>
          )),
        )}
        <path d="M-300,-300 L2700,-300 L2700,500 Q1200,250 -300,500 Z" fill="#2A2018" stroke={INK} strokeWidth={3} />
        <rect x={WIN.x - 50} y={WIN.y - 50} width={WIN.w + 100} height={WIN.h + 100} rx={30} fill="#4A3424" stroke={INK} strokeWidth={3} />
        <clipPath id="cabWin">
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={16} />
        </clipPath>
        <g clipPath="url(#cabWin)">
          <g transform={`translate(${WIN.x},${WIN.y})`}>
            <Passing w={WIN.w} h={WIN.h} fs={fs} />
          </g>
        </g>
        <path d={`M${WIN.x + 40},${WIN.y + 30} L${WIN.x + 260},${WIN.y + 30} L${WIN.x + 60},${WIN.y + 500} Z`} fill="#FFFFFF" opacity={0.08} />
        {/* the strap and the blind rolled up */}
        <rect x={WIN.x - 20} y={WIN.y - 90} width={WIN.w + 40} height={60} rx={26} fill="#5A4A3A" stroke={INK} strokeWidth={2} />
        <path d={`M${WIN.x - 90},${WIN.y + 100} Q${WIN.x - 120},${WIN.y + 400} ${WIN.x - 80},${WIN.y + 640}`} fill="none" stroke="#8A6A3E" strokeWidth={18} />
      </g>
      {/* the bench he sits on */}
      <g>
        <path d={`M-300,${SY - 560} L1180,${SY - 560} Q1250,${SY - 550} 1250,${SY - 480} L1250,${SY - 170} L-300,${SY - 170} Z`} fill="#3A4E40" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 2 }, (_, r) =>
          Array.from({ length: 6 }, (_, i) => <circle key={`${r}${i}`} cx={-60 + i * 230 + (r % 2) * 115} cy={SY - 470 + r * 170} r={10} fill="#C8A040" stroke={INK} strokeWidth={1.2} />),
        )}
        <path d={`M-300,${SY - 210} L1290,${SY - 210} L1330,${SY - 130} L-300,${SY - 130} Z`} fill="#46604E" stroke={INK} strokeWidth={3} />
        <rect x={-300} y={SY - 130} width={1650} height={130} fill="#2A2018" stroke={INK} strokeWidth={3} />
        <rect x={-260} y={SY - 110} width={1570} height={90} rx={10} fill="none" stroke="#3A2C22" strokeWidth={6} />
        {/* the floor: a worn carpet */}
        <rect x={-300} y={SY} width={3000} height={1000} fill="#4A2A24" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 12 }, (_, i) => (
            <path key={`${r}-${i}`} d={`M${-240 + i * 240 + (r % 2) * 120},${SY + 70 + r * 140} l70,50 l-70,50 l-70,-50 Z`} fill="#5E3A2E" stroke="#3A221C" strokeWidth={3} />
          )),
        )}
      </g>
      {/* the bundles of shares beside him */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${620 + (i % 2) * 36 - (i > 2 ? 230 : 0)},${SY - 230 - (i > 2 ? 0 : i * 64)}) scale(2.1) rotate(${(rnd(4, i) - 0.5) * 8})`}>
          <Shares n={4} />
        </g>
      ))}
      <Figure
        x={SX}
        y={SY}
        s={SS}
        look={{ ...LOOKS.sohlman, hat: "bowler" }}
        wear={WEARS.sohlman}
        pose={pose}
        shadow={0}
        hold={{ el: <g transform="translate(-8,10) scale(0.95)"><Revolver /></g>, upright: true, behind: true }}
      />
      {/* his bag on the floor, the door with its handle: the nearest plane */}
      <g transform={depthT(box, REF, 1.15)}>
        <rect x={1560} y={2300} width={900} height={1400} fill="#3A2A1E" stroke={INK} strokeWidth={3} />
        <rect x={1620} y={2380} width={780} height={600} rx={20} fill="none" stroke="#2A1E14" strokeWidth={8} />
        <path d="M1640,2700 l120,0" stroke="#C8A040" strokeWidth={22} strokeLinecap="round" />
        <g transform="translate(520,3420)">
          <path d="M-260,0 L-240,-260 Q0,-300 240,-260 L260,0 Z" fill="#4A2E1C" stroke={INK} strokeWidth={3} />
          <path d="M-120,-280 Q0,-400 120,-280" fill="none" stroke="#2A1E14" strokeWidth={20} />
          <rect x={-30} y={-250} width={60} height={40} rx={6} fill="#C8A040" stroke={INK} strokeWidth={2} />
        </g>
      </g>
      {/* the sweeping light of the street lamps */}
      <defs>
        <linearGradient id="cabSweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFD98A" stopOpacity={0} />
          <stop offset="0.5" stopColor="#FFD98A" stopOpacity={0.14} />
          <stop offset="1" stopColor="#FFD98A" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M${lightX},-300 L${lightX + 700},-300 L${lightX + 400},3700 L${lightX - 300},3700 Z`} fill="url(#cabSweep)" />
      <rect x={-300} y={-300} width={3000} height={4000} fill="#0A0F22" opacity={0.22} />
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const pistol = cueOr(cues, "pistol", 28);
  const said = cueOr(cues, "said", 64);
  const a = anchors(SX, SY, SS, 1, LAP_POSE);
  const head = a.head;
  const lap = a.handF;
  return plan(f, [
    [0, [520, 1960, 1400, 2720], 0],
    [2, [head[0] - 400, head[1] - 260, head[0] + 400, head[1] + 440], Math.max(8, pistol - 8)],
    [pistol - 4, [lap[0] - 360, lap[1] - 260, lap[0] + 360, lap[1] + 200], 8],
    [said - 8, [head[0] - 200, head[1] - 420, head[0] + 640, head[1] + 420], 12],
  ]);
};

export const cab: TableauScene = {
  world: WORLD,
  ground: "#1E2A24",
  camera,
  Art,
  paper: 0.05,
};
