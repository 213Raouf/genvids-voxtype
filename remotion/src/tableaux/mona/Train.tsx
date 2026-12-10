// A night train to Italy, late November 1913: Peruggia in a third-class compartment, his white-wood trunk on the rack
// above him, the Alps sliding past the window. He thinks Napoleon took the painting from Italy (his own explanation,
// Vanity Fair 2009): a thought shows a little Napoleon carrying her off; on "wrong" an ink cross strikes it out.
//   cues: italy (the mountains), napoleon (the thought), wrong (struck out)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, SIT, merge, anchors, type Pose } from "../rig";
import { cueOr, plan, depthT, shakeAt } from "../kit";
import { Mona, Trunk, LOOKS_M } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [200, 1100, 2200, 3100];
const SX = 820;
const SY = 2700;
const SS = 2.3;
const WIN = { x: 1250, y: 1350, w: 760, h: 620 };
const POSE: Pose = merge(SIT, { aF: [40, 60], aB: [30, 70], lean: 4 });

/** The Alps by night, sliding past (window coordinates). */
const Alps: React.FC<{ w: number; h: number; fs: number }> = ({ w, h, fs }) => {
  const far = (fs * 3) % 1200;
  const near = (fs * 22) % 600;
  return (
    <g>
      <rect width={w} height={h} fill="#1A2440" />
      <circle cx={w * 0.78} cy={h * 0.2} r={36} fill="#F4EEDC" opacity={0.9} />
      <g transform={`translate(${-far},0)`}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 1200},0)`}>
            <path d={`M0,${h * 0.75} L160,${h * 0.35} L260,${h * 0.5} L420,${h * 0.22} L600,${h * 0.55} L760,${h * 0.3} L940,${h * 0.6} L1200,${h * 0.4} L1200,${h} L0,${h} Z`} fill="#3A4668" />
            <path d={`M380,${h * 0.3} L420,${h * 0.22} L460,${h * 0.3} L440,${h * 0.33} L420,${h * 0.29} L400,${h * 0.33} Z M720,${h * 0.36} L760,${h * 0.3} L800,${h * 0.36} Z`} fill="#E8ECF4" />
          </g>
        ))}
      </g>
      <g transform={`translate(${-near},0)`}>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${i * 300},${h} L${i * 300 + 60},${h * 0.7} L${i * 300 + 120},${h} Z M${i * 300 + 150},${h} L${i * 300 + 190},${h * 0.8} L${i * 300 + 230},${h} Z`} fill="#121A2E" />
        ))}
      </g>
    </g>
  );
};

/** The thought: a small Napoleon (bicorne, grey coat) walking off with the painting. */
const Napoleon: React.FC<{ fs: number }> = ({ fs }) => {
  const step = Math.sin(fs * 0.6) * 8;
  return (
    <g>
      <path d="M-40,60 L-30,-60 L30,-60 L40,60 Z" fill="#6A6E74" stroke={INK} strokeWidth={3} />
      <path d={`M-20,60 L${-26 + step},140 M20,60 L${26 - step},140`} stroke="#E8E2D4" strokeWidth={16} strokeLinecap="round" />
      <circle cx={0} cy={-90} r={30} fill="#E2B48E" stroke={INK} strokeWidth={3} />
      <path d="M-96,-98 Q-50,-176 0,-152 Q50,-176 96,-98 Q0,-122 -96,-98 Z" fill="#16161A" stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={-132} r={9} fill="#2F3A55" stroke="#EDE6D6" strokeWidth={3} />
      <path d="M-14,-58 L0,40 L14,-58 Z" fill="#EDE6D6" stroke={INK} strokeWidth={1.6} />
      <g transform="translate(70,-10) rotate(8)">
        <rect x={-6} y={-6} width={92} height={128} fill="#B48A3A" stroke={INK} strokeWidth={2} />
        <Mona x={40} y={116} w={80} />
      </g>
    </g>
  );
};

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const nap = cueOr(cues, "napoleon", 40);
  const wrong = cueOr(cues, "wrong", 70);
  const jolt = Math.sin(fs * 1.1) * 3 + (Math.floor(fs / 9) % 4 === 0 ? 5 : 0);
  const think = ramp(fs, nap - 4, 8);
  const cross = ramp(fs, wrong - 2, 5);
  const a = anchors(SX, SY, SS, 1, POSE);
  const bx = a.head[0] + 420;
  const by = a.head[1] - 420;
  const pose: Pose = merge(POSE, { turn: 0.45 + 0.2 * think, head: -6 * think, pupil: 1, brow: 0.4 * think - 0.2 * cross, smile: 0.3 * think - 0.4 * cross, eyes: blink(fs, 2) ? 0 : 1 });
  return (
    <g transform={`translate(0,${jolt})`}>
      <g transform={depthT(box, REF, 0.88)}>
        <rect x={-400} y={-400} width={3200} height={4400} fill="#4A3426" />
        {Array.from({ length: 22 }, (_, i) => (
          <line key={i} x1={-400 + i * 150} y1={-400} x2={-400 + i * 150} y2={3600} stroke="#3E2A1E" strokeWidth={6} />
        ))}
        <rect x={WIN.x - 50} y={WIN.y - 50} width={WIN.w + 100} height={WIN.h + 100} rx={24} fill="#6A4A30" stroke={INK} strokeWidth={3} />
        <clipPath id="trainWin">
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={12} />
        </clipPath>
        <g clipPath="url(#trainWin)">
          <g transform={`translate(${WIN.x},${WIN.y})`}>
            <Alps w={WIN.w} h={WIN.h} fs={fs} />
          </g>
        </g>
        <path d={`M${WIN.x + 40},${WIN.y + 30} L${WIN.x + 220},${WIN.y + 30} L${WIN.x + 60},${WIN.y + 520} Z`} fill="#FFFFFF" opacity={0.06} />
        {/* the luggage rack and the trunk on it */}
        <rect x={-300} y={1020} width={1900} height={24} fill="#C8A040" stroke={INK} strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={-260 + i * 160} y1={1044} x2={-260 + i * 160} y2={1120} stroke="#C8A040" strokeWidth={6} />
        ))}
        <rect x={-300} y={1110} width={1900} height={16} fill="#C8A040" stroke={INK} strokeWidth={2} />
        <Trunk x={700} y={1020} w={560} h={240} />
      </g>
      {/* the wooden bench */}
      <path d={`M-300,${SY - 640} L1300,${SY - 640} L1300,${SY - 170} L-300,${SY - 170} Z`} fill="#8A6040" stroke={INK} strokeWidth={3} />
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1={-300} y1={SY - 600 + i * 80} x2={1300} y2={SY - 600 + i * 80} stroke="#6A4A30" strokeWidth={6} />
      ))}
      <path d={`M-300,${SY - 210} L1340,${SY - 210} L1360,${SY - 140} L-300,${SY - 140} Z`} fill="#9A7050" stroke={INK} strokeWidth={3} />
      <rect x={-300} y={SY - 140} width={1700} height={140} fill="#5A3E28" stroke={INK} strokeWidth={3} />
      <rect x={-300} y={SY} width={3000} height={1000} fill="#3A2A20" />
      <Figure x={SX} y={SY} s={SS} face={1} look={LOOKS_M.peruggiaHat} wear={{ style: "overcoat", coat: "#3A3430", trousers: "#2E2A28", tie: "#2A2624" }} pose={pose} shadow={0} />
      {/* the thought */}
      {think > 0 ? (
        <g opacity={think}>
          {[0, 1].map((i) => (
            <circle key={i} cx={a.head[0] + 120 + i * 90} cy={a.head[1] - 110 - i * 90} r={16 + i * 10} fill="#F2ECDD" stroke={INK} strokeWidth={2.4} />
          ))}
          <ellipse cx={bx} cy={by} rx={340 * think} ry={300 * think} fill="#F2ECDD" stroke={INK} strokeWidth={3} />
          <g transform={`translate(${bx - 70},${by + 20}) scale(${1.45 * think})`}>
            <Napoleon fs={fs} />
          </g>
          {cross > 0 ? (
            <g stroke="#16161A" strokeWidth={30} strokeLinecap="round">
              <line x1={bx - 220} y1={by - 170} x2={bx - 220 + 440 * cross} y2={by - 170 + 340 * cross} />
              <line x1={bx + 220} y1={by - 170} x2={bx + 220 - 440 * Math.max(0, cross * 2 - 1)} y2={by - 170 + 340 * Math.max(0, cross * 2 - 1)} />
            </g>
          ) : null}
        </g>
      ) : null}
      <g transform={depthT(box, REF, 1.12)}>
        <rect x={1700} y={2000} width={900} height={1800} fill="#5A3E28" stroke={INK} strokeWidth={3} />
        <rect x={1760} y={2080} width={780} height={500} rx={16} fill="none" stroke="#3E2A1E" strokeWidth={8} />
      </g>
      <rect x={-400} y={-400} width={3200} height={4400} fill="#0A1030" opacity={0.25} />
      
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const nap = cueOr(cues, "napoleon", 40);
  const a = anchors(SX, SY, SS, 1, POSE);
  return plan(f, [
    [0, [250, 1500, 1550, 2650], 0],
    [8, [380, 1650, 1450, 2600], Math.max(10, nap - 14)],
    [nap - 6, [a.head[0] - 260, a.head[1] - 760, a.head[0] + 800, a.head[1] + 260], 12],
  ]);
};

const shake = (f: number, cues: Record<string, number>): [number, number] => shakeAt(f, cueOr(cues, "wrong", 70), 12, 10);

export const train1913: TableauScene = { world: WORLD, ground: "#4A3426", camera, Art, shake, paper: 0.06 };
