// Model sheet of the characters (a check of the rig, not used in an episode). Variants "a", "b", "c".
import React from "react";
import type { ArtProps, TableauScene } from "../registry";
import { Figure, LOOKS, WEARS, extra, walk, run, SIT, merge, Crowd, type Look, type Wear, type Pose } from "../rig";

type C = { look: Look; wear: Wear; pose?: Pose; face?: 1 | -1 };
const Art: React.FC<ArtProps> = ({ fs, v }) => {
  const A: C[] = [
    { look: LOOKS.alfred34, wear: WEARS.alfredLab, pose: { aF: [70, 50], mouth: 0.4 } },
    { look: LOOKS.alfred55, wear: WEARS.alfred, pose: { brow: 1, eyes: 1.4, turn: 0.7 } },
    { look: LOOKS.alfred62, wear: WEARS.alfred, pose: merge(SIT, { aF: [60, 50] }) },
    { look: LOOKS.ludvig, wear: WEARS.ludvig, pose: { smile: 0.6 } },
    { look: LOOKS.emil, wear: WEARS.emil, pose: walk(fs, 1, 0) },
    { look: LOOKS.bertha, wear: WEARS.bertha, pose: { mouth: 0.5, aF: [40, 60] } },
  ];
  const kinds = ["boy", "worker", "gent", "woman", "man", "modern"] as const;
  const B: C[] = [
    { look: { ...LOOKS.sohlman, hat: "bowler" }, wear: WEARS.sohlman, pose: { turn: 0.3 } },
    ...kinds.slice(0, 5).map((k, i) => ({ ...extra(i + 3, k), pose: i === 0 ? { aF: [160, 10] as [number, number], mouth: 0.9 } : i === 1 ? run(fs, 1, 0) : {} })),
  ];
  const list = v === "b" ? B : A;
  return (
    <g>
      <rect x={0} y={0} width={1200} height={2133} fill="#CDBE9E" />
      {list.map((c, i) => (
        <Figure key={i} x={230 + (i % 2) * 640} y={640 + Math.floor(i / 2) * 640} s={1.75} face={c.face ?? 1} look={c.look} wear={c.wear} pose={c.pose} />
      ))}
      {v === "c" ? <Crowd x0={0} x1={1200} y={2100} s={2.2} n={7} seed={4} fs={fs} clap={0} front /> : null}
    </g>
  );
};

export const lineup: TableauScene = {
  world: [1200, 2133],
  ground: "#CDBE9E",
  camera: () => [0, 0, 1200, 2133],
  Art,
  paper: 0.15,
};
