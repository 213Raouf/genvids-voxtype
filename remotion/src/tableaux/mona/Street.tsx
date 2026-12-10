// A Paris street, late August 1911: the theft is on every front page, with her face (Vanity Fair 2009, NPR 2011);
// then the police paste posters of the painting on the walls (6,500 printed, Vanity Fair 2009). The papers and the
// posters carry no readable words: only her face.
// Variants:
//   papers   a newsboy waves the paper, passers-by stop to read it; front pages spin in one after another.
//            cues: pages (the spinning front pages), world (more of them, the camera pulls back)
//   posters  a bill-sticker on a ladder pastes her face on a wall; the posters multiply.  cues: posters, face
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink, talk } from "../art";
import { Figure, extra, walk, merge } from "../rig";
import { Facade, GasLamp, Cobbles, Sidewalk, PlaneTree } from "../kit/city";
import { cueOr, plan, depthT, wrap, rnd } from "../kit";
import { FrontPage, Pic, WEARS_M } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [100, 900, 2300, 3300];
const GY = 2500;

const Backdrop: React.FC = () => (
  <g>
    <rect x={-500} y={-500} width={3400} height={1600} fill="#BFC6C8" />
    <Facade x={-420} y={GY - 60} bays={7} seed={3} />
    <Facade x={780} y={GY - 60} bays={6} seed={8} stone="#D8C9A8" />
    <Facade x={1800} y={GY - 60} bays={6} seed={11} />
  </g>
);

/** A paper held open (in a hand: centred on the grip). */
const Held: React.FC<{ seed: number; k?: number }> = ({ seed, k = 1 }) => (
  <g transform={`scale(${k}) translate(-70,-150)`}>
    <FrontPage w={140} h={190} seed={seed} />
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  if (v === "posters") {
    const posters = cueOr(cues, "posters", 10);
    const face = cueOr(cues, "face", 40);
    // a grid of posters on the wall, filling in: the first one pasted by hand, then many
    const slots: [number, number][] = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) slots.push([200 + c * 230 + (r % 2) * 30, 1250 + r * 300]);
    const first = ramp(fs, posters - 2, 10);
    const brush = Math.sin(fs * 0.8);
    return (
      <g>
        <g transform={depthT(box, REF, 0.88)}>
          <rect x={-500} y={-500} width={3400} height={1000} fill="#BFC6C8" />
          {/* a long blank wall (a fence of a building site) */}
          <rect x={-400} y={900} width={3200} height={GY - 900} fill="#C9BB9A" stroke={INK} strokeWidth={3} />
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={-400 + i * 240} y1={900} x2={-400 + i * 240} y2={GY} stroke="#B0A282" strokeWidth={6} />
          ))}
          {slots.map(([x, y], i) => {
            const at = i === 22 ? posters : face - 14 + (rnd(i, 3) * 26 + i * 0.6);
            const t = i === 22 ? first : ramp(fs, at, 4);
            if (t <= 0) return null;
            return (
              <g key={i} transform={`translate(${x},${y}) rotate(${(rnd(i, 1) - 0.5) * 5})`} opacity={t}>
                <rect x={-95} y={-130} width={190} height={250} fill="#EFE8D6" stroke={INK} strokeWidth={2} />
                <Pic k="mona" x={-80} y={-118} w={160} h={190} crop={[220, 90, 520, 620]} filter="grayscale(1) contrast(1.25)" />
                <rect x={-80} y={84} width={160} height={14} fill={INK} opacity={0.7} />
                <rect x={-60} y={104} width={120} height={8} fill={INK} opacity={0.35} />
              </g>
            );
          })}
        </g>
        <Sidewalk x0={-300} x1={2700} y0={GY} y1={2800} />
        <Cobbles x0={-300} x1={2700} y0={2800} y1={3400} />
        {/* the bill-sticker on his ladder, brushing paste on the first poster */}
        <g>
          <path d="M1180,2620 L1300,1650 M1440,2620 L1380,1650" stroke="#6A4A2E" strokeWidth={18} />
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={1190 + i * 15} y1={2520 - i * 115} x2={1430 - i * 6} y2={2520 - i * 115} stroke="#6A4A2E" strokeWidth={12} />
          ))}
          <rect x={1000} y={2530} width={120} height={90} fill="#8A8A86" stroke={INK} strokeWidth={2.4} />
          <Figure
            x={1300}
            y={2180}
            s={2}
            face={-1}
            look={extra(52, "worker").look}
            wear={extra(52, "worker").wear}
            pose={{ aF: [150 + 18 * brush, 30], aB: [30, 40], turn: 0.25, head: -10, pupil: 0.6, eyes: blink(fs, 2) ? 0 : 1 }}
          />
        </g>
        {/* a policeman watching, two passers-by stop */}
        <Figure x={1900} y={2640} s={2.2} face={-1} look={{ ...extra(61, "man").look, hat: "kepi", hatColor: "#1E2230" }} wear={{ style: "uniform", coat: "#1E2230", trousers: "#1E2230", trim: "#C8A040" }} pose={{ turn: 0.35, aF: [10, 20] }} />
        <Figure x={wrap(-200 + fs * 9, -300, 2800)} y={2720} s={2.3} face={1} look={extra(63, "woman").look} wear={extra(63, "woman").wear} pose={merge(walk(fs, 0.8), { turn: 0.3, pupil: -0.6 })} />
        <g transform={depthT(box, REF, 1.14)}>
          <GasLamp x={2300} y={3500} k={2.6} />
          <PlaneTree x={-150} y={3600} k={2.8} seed={5} sway={Math.sin(fs * 0.07)} />
        </g>
      </g>
    );
  }
  const pages = cueOr(cues, "pages", 16);
  const world = cueOr(cues, "world", 44);
  const boy = extra(71, "boy");
  const shout = talk(fs, pages - 24, pages + 30) * (fs < pages + 30 ? 1 : 0.5);
  // passers-by who stop and read
  const readers = [
    { seed: 81, x: 1500, k: "gent" as const, face: -1 as const },
    { seed: 82, x: 1880, k: "woman" as const, face: -1 as const },
    { seed: 83, x: 500, k: "man" as const, face: 1 as const },
  ];
  return (
    <g>
      <g transform={depthT(box, REF, 0.88)}>
        <Backdrop />
      </g>
      <Sidewalk x0={-300} x1={2700} y0={GY - 60} y1={2800} />
      <Cobbles x0={-300} x1={2700} y0={2800} y1={3400} />
      {readers.map((r, i) => {
        const e = extra(r.seed, r.k);
        return (
          <Figure
            key={i}
            x={r.x}
            y={2700 + i * 30}
            s={2.25}
            face={r.face}
            look={e.look}
            wear={e.wear}
            pose={{ aF: [55, 40], aB: [45, 45], turn: 0.4, head: 16, pupil: 0.4, eyes: blink(fs, i + 3) ? 0 : 1 }}
            hold={{ el: <g transform="translate(20,60)"><Held seed={i + 1} k={0.62} /></g>, upright: true }}
          />
        );
      })}
      {/* the newsboy, waving the paper */}
      <Figure
        x={1050}
        y={2780}
        s={1.9}
        face={1}
        look={boy.look}
        wear={boy.wear}
        pose={{ aF: [160 + 10 * Math.sin(fs * 0.9), 10], aB: [40, 70], turn: 0.7, mouth: shout, brow: 0.5, eyes: 1.2 }}
        hold={{ el: <Held seed={0} k={0.8} />, upright: true }}
      />
      <g transform={depthT(box, REF, 1.14)}>
        <GasLamp x={2250} y={3500} k={2.6} />
      </g>
      {/* the spinning front pages, one after another */}
      {[0, 1, 2, 3, 4].map((i) => {
        const at = i < 2 ? pages + i * 10 : world + (i - 2) * 6;
        const t = ramp(fs, at, 10);
        if (t <= 0) return null;
        const cx = (box[0] + box[2]) / 2 + [-0.12, 0.14, -0.2, 0.18, 0][i] * (box[2] - box[0]);
        const cy = (box[1] + box[3]) / 2 + [-0.12, 0.06, 0.18, -0.2, -0.02][i] * (box[3] - box[1]);
        const sc = ((box[2] - box[0]) / 1000) * t * (i === 4 ? 1.05 : 0.8);
        return (
          <g key={i} transform={`translate(${cx},${cy}) rotate(${(1 - t) * 540 + [-6, 5, -9, 8, -2][i]}) scale(${sc})`}>
            <rect x={-246} y={-326} width={500} height={660} fill="#000" opacity={0.3} />
            <g transform="translate(-250,-330)">
              <FrontPage w={500} h={660} seed={i + 2} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "posters") {
    const posters = cueOr(cues, "posters", 10);
    const face = cueOr(cues, "face", 40);
    return plan(f, [
      [0, [600, 1100, 1700, 2900], 0],
      [Math.max(1, posters - 8), [700, 1250, 1500, 2600], 12],
      [face - 12, [-100, 900, 2500, 3300], 26],
    ]);
  }
  const pages = cueOr(cues, "pages", 16);
  const world = cueOr(cues, "world", 44);
  return plan(f, [
    [0, [600, 1650, 1700, 3200], 0],
    [Math.max(1, pages - 10), [800, 1750, 1500, 3000], 10],
    [world - 4, [200, 1300, 2200, 3300], 18],
  ]);
};

export const street1911: TableauScene = { world: WORLD, ground: "#BFC6C8", camera, Art, paper: 0.06 };
void WEARS_M;
