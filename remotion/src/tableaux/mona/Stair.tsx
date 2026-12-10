// A service staircase of the Louvre, a few minutes later: Peruggia has taken the panel out of its frame and glass
// case, which he leaves on the steps (they were found there, Wikipedia, LA Times 2011); the panel wrapped in his white
// smock under his arm, he goes down and out through a door into the daylight.
//   cues: frame (the frame drops on the steps), walks (he goes down and out)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, walk, merge, type Pose } from "../rig";
import { Motes } from "../kit/fx";
import { cueOr, plan, depthT, shakeAt } from "../kit";
import { Gilt, GlassCase, LOOKS_M, WEARS_M } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [200, 1100, 2200, 3000];
const X0 = 300; // top of the flight
const Y0 = 1900;
const X1 = 1800; // bottom landing
const Y1 = 2700;
const STEP = 100;
const RISE = (STEP * (Y1 - Y0)) / (X1 - X0);
const stairY = (x: number) => (x <= X0 ? Y0 : x >= X1 ? Y1 : Y0 + Math.floor((x - X0) / STEP + 0.5) * RISE);
const PS = 2.2;
const DOOR = 2120;

/** The panel wrapped in white cloth (carried flat under his arm). */
const Bundle: React.FC = () => (
  <g transform="rotate(-6)">
    <rect x={-40} y={-120} width={150} height={220} rx={10} fill="#ECE8DC" stroke={INK} strokeWidth={2.4} />
    <path d="M-40,-40 Q30,-20 110,-60 M-40,40 Q40,60 110,30" stroke="#C8C2B0" strokeWidth={5} fill="none" />
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const frame = cueOr(cues, "frame", 12);
  const walks = cueOr(cues, "walks", 50);
  const drop = ramp(fs, frame - 6, 6);
  // he steps down the flight from the frame to the door
  const go = ramp(fs, frame + 2, Math.max(16, walks + 26 - frame), (t) => t);
  const px = 760 + (DOOR - 760) * go;
  const py = stairY(px) + 10;
  const out = ramp(fs, walks + 22, 8);
  const doorOpen = ramp(fs, walks + 10, 8);
  const pose: Pose =
    go > 0 && go < 1 ? merge(walk(fs, 1.1), { aF: [30, 70], turn: 0.25, lean: 6, pupil: 0.8, eyes: blink(fs, 3) ? 0 : 1 }) : { aF: [30, 70], turn: 0.3, head: 10, pupil: -0.6 };
  return (
    <g>
      <g transform={depthT(box, REF, 0.86)}>
        {/* stone walls, a high narrow window */}
        <rect x={-400} y={-400} width={3200} height={4200} fill="#6E6656" />
        {Array.from({ length: 30 }, (_, r) => (
          <line key={r} x1={-400} y1={r * 130} x2={2800} y2={r * 130} stroke="#5E5646" strokeWidth={5} />
        ))}
        {Array.from({ length: 30 }, (_, r) =>
          Array.from({ length: 9 }, (_, i) => <line key={`${r}-${i}`} x1={(r % 2) * 180 + i * 360 - 300} y1={r * 130} x2={(r % 2) * 180 + i * 360 - 300} y2={r * 130 + 130} stroke="#5E5646" strokeWidth={4} />),
        )}
        <rect x={1100} y={600} width={220} height={620} rx={110} fill="#D8DEE0" stroke={INK} strokeWidth={4} />
        <line x1={1210} y1={600} x2={1210} y2={1220} stroke="#5E5646" strokeWidth={8} />
        <path d="M1100,700 L1320,700 L1900,2900 L700,2900 Z" fill="#F4F2EA" opacity={0.08} />
      </g>
      {/* the flight of steps, the iron banister, the landing and the door to the outside */}
      <path
        d={`M-300,${Y0} L${X0},${Y0} ${Array.from({ length: Math.ceil((X1 - X0) / STEP) }, (_, i) => `L${X0 + i * STEP + STEP / 2},${Y0 + i * RISE} L${X0 + i * STEP + STEP / 2},${Y0 + (i + 1) * RISE}`).join(" ")} L${X1},${Y1} L2800,${Y1} L2800,3800 L-300,3800 Z`}
        fill="#A89C84"
        stroke={INK}
        strokeWidth={3}
      />
      <path d={`M-300,${Y0 + 40} L${X0},${Y0 + 40} L${X1},${Y1 + 40} L2800,${Y1 + 40} L2800,3800 L-300,3800 Z`} fill="#8A7E68" opacity={0.6} />
      <rect x={DOOR - 150} y={Y1 - 520} width={300} height={520} fill="#2A241E" stroke={INK} strokeWidth={4} />
      <rect x={DOOR - 150} y={Y1 - 520} width={300 * doorOpen} height={520} fill="#FFF6DC" />
      <path d={`M${DOOR - 150},${Y1} L${DOOR - 150 - 500 * doorOpen},${Y1 + 700} L${DOOR + 150 + 300 * doorOpen},${Y1 + 700} L${DOOR + 150},${Y1} Z`} fill="#FFF6DC" opacity={0.35 * doorOpen} />
      <rect x={DOOR + 150 - 300 * (1 - doorOpen) * 0 - 40 * doorOpen} y={Y1 - 520} width={40 + 0} height={520} fill="#5A4430" stroke={INK} strokeWidth={2} opacity={doorOpen} />
      {/* the frame and the case, left on the steps */}
      <g transform={`translate(${560},${stairY(560) - 30 * (1 - drop) * 0}) rotate(${-28 + 6 * (1 - drop)})`} opacity={Math.min(1, drop * 3)}>
        <Gilt x={0} y={0} w={240} h={358} b={30} />
        <rect x={-120} y={-358} width={240} height={358} fill="#3A3028" />
        <rect x={-120} y={-358} width={240} height={358} fill="#2A241E" opacity={0.5} />
      </g>
      <g transform={`translate(${380},${Y0 + 10}) rotate(-12)`}>
        <GlassCase x={0} y={0} w={300} h={418} />
        <rect x={-150} y={-418} width={300} height={418} fill="#20201E" opacity={0.25} />
      </g>
      <g opacity={1 - out}>
        <Figure x={px} y={py} s={PS} face={1} look={LOOKS_M.peruggia} wear={WEARS_M.smock} pose={pose} hold={{ el: <Bundle />, upright: true }} />
      </g>
      <g transform={depthT(box, REF, 1.12)}>
        {/* the iron banister in the foreground */}
        <path d={`M-300,${Y0 + 400} L${X0 + 200},${Y0 + 400} L${X1 + 200},${Y1 + 400} L2800,${Y1 + 400}`} stroke="#22201E" strokeWidth={22} fill="none" />
        {Array.from({ length: 16 }, (_, i) => {
          const x = -200 + i * 190;
          const yt = x < X0 + 200 ? Y0 + 400 : x > X1 + 200 ? Y1 + 400 : Y0 + 400 + ((x - X0 - 200) * (Y1 - Y0)) / (X1 - X0);
          return <line key={i} x1={x} y1={yt} x2={x} y2={yt + 900} stroke="#22201E" strokeWidth={12} />;
        })}
      </g>
      <Motes x0={800} x1={1800} y0={800} y1={2600} t={fs} n={18} seed={7} color="#FFFFFF" r={3} up={0.3} />
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const frame = cueOr(cues, "frame", 12);
  const walks = cueOr(cues, "walks", 50);
  return plan(f, [
    [0, [200, 1150, 1300, 2700], 0],
    [frame + 4, [500, 1200, 1700, 2800], Math.max(12, walks - frame)],
    [walks, [1200, 1550, 2500, 3200], 24],
  ]);
};

const shake = (f: number, cues: Record<string, number>): [number, number] => shakeAt(f, cueOr(cues, "frame", 12), 14, 12);

export const stair1911: TableauScene = { world: WORLD, ground: "#6E6656", camera, Art, shake, paper: 0.06 };
