// Two scenes that frame the film.
//
// today: the Louvre now, the Salle des États: the painting alone on a dark wall, behind thick glass, a curved wooden
// barrier, and a crowd of visitors holding up their phones (about 20,000 a day, BBC 2026, CNN 2025).
//   variants: open (the push from the phones to the painting; cue wall), now (the crowd grows; cues crowd, day)
//
// wallphoto: the real photograph of the Salon Carré wall after the theft, August 1911 (public domain): the four iron
// hooks and the empty space. Its French caption at the top is left out of frame.
//   variants: open (the painting, laid over the photograph, fades away on "vanishing"), end (the camera pushes into
//   the empty space; on "there" a faint ghost of her comes back: the loop to the opening)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp } from "../art";
import { Crowd } from "../rig";
import { Motes } from "../kit/fx";
import { cueOr, plan, depthT, rnd } from "../kit";
import { Mona, Gilt, Pic } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [0, 800, 2400, 3300];
const MX = 1200;
const MB = 1900;
const MW = 300;

/** Phones held up over the heads, their screens lit (a small picture of her on each). */
const Phones: React.FC<{ x0: number; x1: number; y: number; n: number; seed: number; k: number; fs: number; on: number }> = ({ x0, x1, y, n, seed, k, fs, on }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      if (rnd(seed, i) > on) return null;
      const x = x0 + ((x1 - x0) * (i + 0.5)) / n + (rnd(seed, i + 40) - 0.5) * 80;
      const yy = y - (60 + rnd(seed, i + 80) * 90) * k + Math.sin(fs * 0.3 + i) * 4;
      return (
        <g key={i} transform={`translate(${x},${yy}) scale(${k}) rotate(${(rnd(seed, i + 9) - 0.5) * 16})`}>
          <path d="M-8,40 L-4,110" stroke="#2A2A30" strokeWidth={14} strokeLinecap="round" />
          <rect x={-24} y={-40} width={48} height={84} rx={8} fill="#16161A" stroke={INK} strokeWidth={2} />
          <rect x={-19} y={-34} width={38} height={72} rx={4} fill="#3A3226" />
          <rect x={-10} y={-24} width={20} height={30} fill="#7A6A40" />
          <circle cx={0} cy={-16} r={5} fill="#D8B88A" />
          <rect x={-19} y={-34} width={38} height={72} rx={4} fill="#FFFFFF" opacity={0.15} />
        </g>
      );
    })}
  </g>
);

const TodayArt: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const crowd = cueOr(cues, "crowd", 0);
  const more = v === "now" ? ramp(fs, crowd, 16) : 0.6;
  return (
    <g>
      <g transform={depthT(box, REF, 0.85)}>
        <rect x={-400} y={-400} width={3200} height={4400} fill="#2E3A44" />
        <rect x={-400} y={-400} width={3200} height={700} fill="#E6E8E4" opacity={0.14} />
        {/* the wall built for her: a dark panel */}
        <rect x={MX - 520} y={1100} width={1040} height={1260} fill="#232C34" stroke={INK} strokeWidth={3} />
        <Gilt x={MX} y={MB} w={MW} h={MW * 1.49} b={40} />
        <Mona x={MX} y={MB} w={MW} />
        {/* the thick glass box */}
        <rect x={MX - MW / 2 - 90} y={MB - MW * 1.49 - 90} width={MW + 180} height={MW * 1.49 + 180} fill="#CFE2EA" opacity={0.08} stroke="#9AB0BA" strokeWidth={6} />
        <path d={`M${MX - MW / 2 - 70},${MB - MW * 1.49 - 70} l120,0 l-190,420 l0,-120 Z`} fill="#FFFFFF" opacity={0.18} />
        <circle cx={MX} cy={MB - MW * 0.75} r={700} fill="url(#glowWarm)" opacity={0.35} />
        {/* the curved wooden barrier */}
        <path d="M200,2520 Q1200,2340 2200,2520" fill="none" stroke="#7A5A3A" strokeWidth={46} />
        <path d="M200,2520 Q1200,2340 2200,2520" fill="none" stroke={INK} strokeWidth={2} />
        <rect x={-400} y={2380} width={3200} height={1600} fill="#8A8478" />
      </g>
      <Crowd x0={0} x1={2400} y={2820} s={2.2} n={12} seed={61} fs={fs} modern />
      <Phones x0={0} x1={2400} y={2700} n={12} seed={61} k={2.2} fs={fs} on={0.5 + 0.4 * more} />
      <g opacity={0.4 + 0.6 * more}>
        <g transform={depthT(box, REF, 1.08)}>
          <Crowd x0={-200} x1={2600} y={3150} s={2.8} n={10} seed={62} fs={fs} modern />
          <Phones x0={-200} x1={2600} y={3000} n={10} seed={62} k={2.8} fs={fs} on={0.3 + 0.6 * more} />
        </g>
      </g>
      <g opacity={more}>
        <g transform={depthT(box, REF, 1.16)}>
          <Crowd x0={-300} x1={2700} y={3560} s={3.6} n={8} seed={63} fs={fs} modern />
          <Phones x0={-300} x1={2700} y={3360} n={8} seed={63} k={3.6} fs={fs} on={0.7} />
        </g>
      </g>
      {/* phone flashes, now and then */}
      {Array.from({ length: 4 }, (_, i) => {
        const on = (fs + i * 7) % 23 < 2;
        return on ? <circle key={i} cx={300 + rnd(i, Math.floor(fs / 23)) * 1800} cy={2500 + rnd(i + 3, Math.floor(fs / 23)) * 500} r={70} fill="#FFFFFF" opacity={0.55} /> : null;
      })}
    </g>
  );
};

const todayCamera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "now") {
    const day = cueOr(cues, "day", 50);
    return plan(f, [
      [0, [MX - 420, 1250, MX + 420, 2300], 0],
      [6, [0, 1000, 2400, 3400], Math.max(14, day - 6)],
    ]);
  }
  const wall = cueOr(cues, "wall", 60);
  return plan(f, [
    [0, [MX - 430, 1350, MX + 430, 2550], 0],
    [6, [MX - 380, 1300, MX + 380, 2400], Math.max(20, wall - 6)],
    [wall, [MX - 300, 1250, MX + 300, 2050], 14],
  ]);
};

export const today: TableauScene = { world: WORLD, ground: "#2E3A44", camera: todayCamera, Art: TodayArt, paper: 0.03 };

// ---- the photograph of the empty wall ------------------------------------------------------------------------------
const PX = 0; // the world is the photograph: 4 world units a pixel; crop from y 115 (below the French caption)
const PY = 0;
const K = 4;
const CROP: [number, number, number, number] = [0, 115, 500, 578];
const w = (x: number, y: number): [number, number] => [PX + K * x, PY + K * (y - CROP[1])];

const WallArt: React.FC<ArtProps> = ({ fs, cues, v }) => {
  const ghost = v === "open" ? 1 - ramp(fs, cueOr(cues, "vanishing", 30), 14) : 0.45 * ramp(fs, cueOr(cues, "there", 60), 18);
  const [gx, gy] = w(229, 355);
  return (
    <g>
      <rect x={-400} y={-400} width={2800} height={3200} fill="#1C1A16" />
      <Pic k="wall" x={PX} y={PY} w={CROP[2] * K} h={CROP[3] * K} crop={CROP} filter="sepia(0.35) contrast(1.05)" />
      {ghost > 0 ? (
        <g opacity={ghost}>
          <Pic k="mona" x={gx - 260} y={gy - 760} w={520} h={760} crop={[18, 18, 924, 1377]} filter="grayscale(1) sepia(0.4) contrast(0.95)" />
          <rect x={gx - 290} y={gy - 790} width={580} height={820} fill="none" stroke="#3A342A" strokeWidth={28} />
        </g>
      ) : null}
      <rect x={PX} y={PY} width={CROP[2] * K} height={CROP[3] * K} fill="none" stroke={INK} strokeWidth={6} />
      <Motes x0={PX} x1={PX + 2000} y0={PY} y1={PY + 2300} t={fs} n={22} seed={11} color="#FFF4DC" r={4} up={0.3} />
    </g>
  );
};

const wallCamera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  const [hx, hy] = w(229, 290);
  if (v === "end") {
    return plan(f, [
      [0, [hx - 700, hy - 560, hx + 700, hy + 700], 0],
      [4, [hx - 360, hy - 300, hx + 360, hy + 320], 64],
    ]);
  }
  const van = cueOr(cues, "vanishing", 30);
  return plan(f, [
    [0, [0, 0, 2000, 2312], 0],
    [Math.max(1, van - 6), [hx - 480, hy - 420, hx + 480, hy + 520], 30],
  ]);
};

export const wallphoto: TableauScene = { world: [2000, 2312], ground: "#1C1A16", camera: wallCamera, Art: WallArt, paper: 0.25 };
void INK;
