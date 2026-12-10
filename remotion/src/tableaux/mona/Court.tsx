// Florence, June 1914: the trial. Peruggia in the dock says he did it for Italy; the public cheers him as a patriot;
// the court gives him a year and fifteen days, cut on appeal to seven months, already served (Vanity Fair 2009,
// Wikipedia). A reconstruction: a high bench, a judge in a black gown, the dock with its rail, the packed benches.
//   cues: patriot (the public cheers), months (the gavel)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink, talk } from "../art";
import { Figure, Crowd } from "../rig";
import { Wall, Floor } from "../kit/room";
import { cueOr, plan, depthT, shakeAt } from "../kit";
import { LOOKS_M, WEARS_M } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [0, 900, 2400, 3300];
const FY = 2440;

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const patriot = cueOr(cues, "patriot", 20);
  const months = cueOr(cues, "months", 70);
  const gavel = ramp(fs, months - 3, 3) * (1 - ramp(fs, months, 3));
  return (
    <g>
      <g transform={depthT(box, REF, 0.86)}>
        <Wall x0={-300} x1={2700} y0={-200} y1={FY} base="#6A5038" motif="#5E4632" kind="planks" uid="court" />
        <rect x={1050} y={300} width={300} height={600} rx={150} fill="#DDE4E6" stroke={INK} strokeWidth={4} />
        <Floor x0={-300} x1={2700} y0={FY} y1={3800} c="#7A5A3A" kind="parquet" />
      </g>
      {/* the judge behind the bench */}
      <g transform={depthT(box, REF, 0.86)}>
        <Figure x={1200} y={1830} s={1.95} face={1} look={LOOKS_M.judge} wear={WEARS_M.judge} pose={{ turn: 0.85, aF: [120 - 60 * gavel, 30], mouth: talk(fs, months - 14, months - 2) * 0.6, brow: -0.3, eyes: blink(fs, 3) ? 0 : 1 }} />
        {/* the judges' bench, high */}
        <rect x={500} y={1500} width={1400} height={500} fill="#4A3020" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={560 + i * 340} y={1560} width={280} height={380} fill="none" stroke="#3A2416" strokeWidth={8} />
        ))}
        <rect x={480} y={1490} width={1440} height={40} fill="#5A3A26" stroke={INK} strokeWidth={3} />
      </g>
      {/* the dock: Peruggia, standing, a rail in front of him */}
      <Figure
        x={1850}
        y={FY + 80}
        s={2.3}
        face={-1}
        look={LOOKS_M.peruggia}
        wear={WEARS_M.peruggia}
        pose={{ turn: 0.55, smile: 0.3 + 0.4 * ramp(fs, patriot, 8), brow: 0.3, head: -6, aF: [30, 20], eyes: blink(fs, 1) ? 0 : 1 }}
      />
      <rect x={1550} y={FY - 260} width={700} height={40} fill="#5A3A26" stroke={INK} strokeWidth={3} />
      <rect x={1550} y={FY - 220} width={700} height={300} fill="#4A3020" stroke={INK} strokeWidth={3} />
      {/* the public on its benches, seen from behind: they rise and cheer on "patriot" */}
      <Crowd x0={-200} x1={1500} y={2780} s={2.3} n={8} seed={51} fs={fs} clap={patriot} />
      <g transform={depthT(box, REF, 1.1)}>
        <Crowd x0={-300} x1={2700} y={3180} s={3} n={9} seed={52} fs={fs} clap={patriot + 4} />
      </g>
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const patriot = cueOr(cues, "patriot", 20);
  const months = cueOr(cues, "months", 70);
  return plan(f, [
    [0, [1250, 1500, 2400, 3150], 0],
    [patriot - 2, [100, 1100, 2400, 3300], 14],
    [months - 10, [700, 1200, 1700, 2300], 12],
  ]);
};

const shake = (f: number, cues: Record<string, number>): [number, number] => shakeAt(f, cueOr(cues, "months", 70), 12, 10);

export const court1914: TableauScene = { world: WORLD, ground: "#6A5038", camera, Art, shake, paper: 0.06 };
