// The Louvre seen from the quay, Monday 21 August 1911, early: the museum is closed to the public (Mondays); a guard
// shuts the iron gate; workmen go in by a small service door; among them a man in a white workers' smock,
// Vincenzo Peruggia, who slips inside (LA Times 2011, Wikipedia). The facade is a simplified Renaissance front, not a
// survey of the real one.
//   cues: closed (the gate shuts), smock (the camera finds him), name (his name plate and police photo), inside
//   (he slips in)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp } from "../art";
import { Figure, extra, walk, merge } from "../rig";
import { GasLamp, PlaneTree, Cobbles, Sidewalk } from "../kit/city";
import { Motes } from "../kit/fx";
import { cueOr, plan, depthT } from "../kit";
import { LOOKS_M, WEARS_M, PrintCard } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [100, 900, 2300, 3300];
const GY = 2420; // foot of the facade
const PY = 2560; // people's feet
const DOOR = 1560; // the service door (centre x)
const GATE = 620; // the main gate (centre x)
const PS = 2.1;
const STONE = "#D9CCAE";

/** A stretch of the long gallery: rusticated ground floor, tall windows above, slate roof, a pavilion on the left. */
const Front: React.FC<{ shut: number }> = ({ shut }) => (
  <g>
    {/* roof and pavilion */}
    <path d="M-300,760 L2700,760 L2700,560 L-300,560 Z" fill="#6E747A" stroke={INK} strokeWidth={3} />
    {Array.from({ length: 15 }, (_, i) => (
      <g key={i} transform={`translate(${-200 + i * 200},560)`}>
        <path d="M-40,0 L-40,-90 Q0,-140 40,-90 L40,0 Z" fill="#C9BFA6" stroke={INK} strokeWidth={2} />
        <rect x={-22} y={-80} width={44} height={70} fill="#3A3E44" />
      </g>
    ))}
    <path d="M-300,560 L-300,120 Q100,-40 500,120 L500,560 Z" fill="#62686E" stroke={INK} strokeWidth={3} />
    <path d="M200,90 l0,-110 M170,-20 l60,0" stroke={INK} strokeWidth={8} />
    {/* upper floor */}
    <rect x={-300} y={760} width={3000} height={820} fill={STONE} stroke={INK} strokeWidth={3} />
    <rect x={-300} y={760} width={3000} height={40} fill="#C8BA98" stroke={INK} strokeWidth={2} />
    {Array.from({ length: 9 }, (_, i) => {
      const x = -150 + i * 340;
      return (
        <g key={i}>
          <rect x={x - 26} y={800} width={52} height={780} fill="#CDBF9F" stroke={INK} strokeWidth={1.6} />
          <rect x={x + 70} y={940} width={200} height={480} fill="#3C4048" stroke={INK} strokeWidth={3} />
          <path d={`M${x + 70},940 L${x + 170},860 L${x + 270},940 Z`} fill="#CDBF9F" stroke={INK} strokeWidth={2.4} />
          <line x1={x + 170} y1={940} x2={x + 170} y2={1420} stroke="#8A8E94" strokeWidth={6} />
          {[1, 2, 3].map((r) => (
            <line key={r} x1={x + 70} y1={940 + r * 120} x2={x + 270} y2={940 + r * 120} stroke="#8A8E94" strokeWidth={5} />
          ))}
          <rect x={x + 60} y={1420} width={220} height={30} fill="#C8BA98" stroke={INK} strokeWidth={2} />
        </g>
      );
    })}
    <rect x={-300} y={1570} width={3000} height={50} fill="#C8BA98" stroke={INK} strokeWidth={2.4} />
    {/* rusticated ground floor */}
    <rect x={-300} y={1620} width={3000} height={GY - 1620} fill="#D2C4A4" stroke={INK} strokeWidth={3} />
    {Array.from({ length: 8 }, (_, r) => (
      <line key={r} x1={-300} y1={1620 + r * 100} x2={2700} y2={1620 + r * 100} stroke="#A89A7C" strokeWidth={5} />
    ))}
    {[GATE - 760, GATE + 520, DOOR + 420, DOOR + 760].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 110},${GY - 140} L${x - 110},1820 Q${x},1700 ${x + 110},1820 L${x + 110},${GY - 140} Z`} fill="#2E3238" stroke={INK} strokeWidth={3} />
        {[-60, -20, 20, 60].map((b) => (
          <line key={b} x1={x + b} y1={1760} x2={x + b} y2={GY - 140} stroke="#16181C" strokeWidth={8} />
        ))}
      </g>
    ))}
    {/* the main gate, an arch with iron doors: open = 1 - shut */}
    <path d={`M${GATE - 240},${GY} L${GATE - 240},1840 Q${GATE},1600 ${GATE + 240},1840 L${GATE + 240},${GY} Z`} fill="#1E2024" stroke={INK} strokeWidth={4} />
    {[-1, 1].map((side) => {
      const w = 230 * (0.25 + 0.75 * shut);
      const x0 = side < 0 ? GATE - 236 : GATE + 236 - w;
      return (
        <g key={side}>
          <rect x={x0} y={1860} width={w} height={GY - 1860} fill="none" stroke="#14161A" strokeWidth={10} />
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={x0 + ((i + 0.5) * w) / 6} y1={1860} x2={x0 + ((i + 0.5) * w) / 6} y2={GY} stroke="#14161A" strokeWidth={9} />
          ))}
          <line x1={x0} y1={2120} x2={x0 + w} y2={2120} stroke="#14161A" strokeWidth={9} />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${x0 + ((i + 0.5) * w) / 6 - 10},1866 l10,-34 l10,34 Z`} fill="#C8A040" stroke={INK} strokeWidth={1.4} />
          ))}
        </g>
      );
    })}
    {shut > 0.95 ? <path d={`M${GATE - 30},2130 q30,40 60,0`} fill="none" stroke="#8A8E94" strokeWidth={10} /> : null}
    {/* the service door, small, open on the dark inside */}
    <rect x={DOOR - 120} y={GY - 430} width={240} height={430} fill="#121416" stroke={INK} strokeWidth={4} />
    <path d={`M${DOOR - 140},${GY - 440} L${DOOR + 140},${GY - 440} L${DOOR + 140},${GY - 470} L${DOOR - 140},${GY - 470} Z`} fill="#C8BA98" stroke={INK} strokeWidth={2.4} />
    <path d={`M${DOOR + 120},${GY - 430} L${DOOR + 200},${GY - 400} L${DOOR + 200},${GY + 20} L${DOOR + 120},${GY} Z`} fill="#4A3A2A" stroke={INK} strokeWidth={3} />
    <circle cx={DOOR + 180} cy={GY - 200} r={9} fill="#C8A040" stroke={INK} strokeWidth={1.4} />
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const closed = cueOr(cues, "closed", 20);
  const smock = cueOr(cues, "smock", 60);
  const inside = cueOr(cues, "inside", 110);
  const shut = ramp(fs, closed - 6, 8);
  // Peruggia walks from the right to the door, arrives on "inside", and slips in
  const t0 = smock - 34;
  const arrive = ramp(fs, t0, Math.max(10, inside - t0));
  const px = 2500 + (DOOR + 30 - 2500) * arrive;
  const goIn = ramp(fs, inside, 8);
  const walking = arrive > 0 && arrive < 1;
  // two workmen ahead of him, already at the door
  const w1 = 2100 + (DOOR - 2100) * ramp(fs, 0, Math.max(12, smock - 20));
  const w2 = 2400 + (DOOR - 2400) * ramp(fs, 8, Math.max(14, smock - 4));
  const a = extra(41, "worker");
  const b = extra(43, "worker");
  const guard = { look: { ...extra(77, "man").look, hat: "kepi" as const, hatColor: "#2A2E3A" }, wear: WEARS_M.guard };
  return (
    <g>
      <g transform={depthT(box, REF, 0.88)}>
        <rect x={-500} y={-500} width={3400} height={1300} fill="#C9CDD0" />
        <Front shut={shut} />
      </g>
      <Sidewalk x0={-300} x1={2700} y0={GY} y1={2700} c="#BDB39C" />
      <Cobbles x0={-300} x1={2700} y0={2700} y1={3400} c="#8C8272" wet={0.3} />
      {/* the guard at the gate */}
      <Figure x={GATE + 300} y={PY} s={2} face={-1} look={guard.look} wear={guard.wear} pose={{ aF: [70 * (1 - shut) + 20, 30], turn: 0.3, head: 4 }} />
      {/* workmen going in (they vanish in the doorway) */}
      <g opacity={Math.min(1, Math.max(0, (w1 - DOOR) / 60))}>
        <Figure x={w1} y={PY - 30} s={1.95} face={-1} look={a.look} wear={a.wear} pose={w1 > DOOR + 2 ? merge(walk(fs, 0.9, 1), { turn: 0.1 }) : { turn: 0 }} />
      </g>
      <g opacity={1 - ramp(fs, smock - 2, 10)}>
        <Figure x={w2} y={PY - 20} s={2} face={-1} look={b.look} wear={b.wear} pose={w2 > DOOR + 2 ? merge(walk(fs, 0.9, 2), { turn: 0.1 }) : { turn: 0 }} />
      </g>
      <g opacity={1 - goIn} transform={`translate(${-60 * goIn},${-30 * goIn})`}>
        <Figure
          x={px}
          y={PY}
          s={PS * (1 - 0.08 * goIn)}
          face={-1}
          look={LOOKS_M.peruggia}
          wear={WEARS_M.smock}
          pose={walking ? merge(walk(fs, 0.9), { turn: 0.35, pupil: -0.4, head: 4 }) : arrive >= 1 ? { turn: 0.15, pupil: 0.9, head: -2 } : { turn: 0.2 }}
        />
      </g>
      <g transform={depthT(box, REF, 1.14)}>
        <GasLamp x={2250} y={3300} k={2.4} />
        <PlaneTree x={-80} y={3500} k={2.6} seed={3} sway={Math.sin(fs * 0.08)} />
      </g>
      <Motes x0={0} x1={2400} y0={900} y1={2600} t={fs} n={14} seed={2} color="#FFFFFF" r={3} up={0.2} />
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const closed = cueOr(cues, "closed", 20);
  const smock = cueOr(cues, "smock", 60);
  const inside = cueOr(cues, "inside", 110);
  const fs = Math.floor(f / 2) * 2;
  const t0 = smock - 34;
  const arrive = ramp(fs, t0, Math.max(10, inside - t0));
  const px = 2500 + (DOOR + 30 - 2500) * arrive;
  const follow: Box = [px - 520, 1650, px + 420, 2800];
  const base = plan(f, [
    [0, [-100, 500, 2300, 3300], 0],
    [4, [0, 900, 2300, 3100], 40],
    [cueOr(cues, "year", 60), [300, 1300, 2300, 2900], Math.max(12, closed - 16 - cueOr(cues, "year", 60))],
    [closed - 10, [GATE - 380, 1500, GATE + 520, 2700], 14],
    [smock - 6, follow, 12],
  ]);
  return f >= smock + 6 ? follow : base;
};

/** His real face (police photograph, 1909) beside his name. */
const Fore: TableauScene["Fore"] = ({ f, w, h, cues }) => {
  const t = ramp(f, cueOr(cues, "name", 70), 8);
  return <PrintCard k="mug" crop={[470, 195, 410, 400]} x={w - 120 - 300} y={330} w={300} t={t} rot={3} caption="PERUGGIA, 1909" sw={w} sh={h} />;
};

export const louvre1911: TableauScene = { world: WORLD, ground: "#C9CDD0", camera, Art, Fore, paper: 0.06 };
