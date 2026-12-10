// Peruggia's room in Paris, 5 rue de l'Hôpital-Saint-Louis, 1911-1913: one small room, an iron-and-wood bed, a table,
// a stove, and the white-wood trunk he made, with the painting inside (Vanity Fair 2009, Wikipedia). The police came
// to question him there (his fingerprints were on the glass, but filed by the right hand) and did not find her.
// Variants:
//   trunk    the lid lifts: she is inside; the camera pulls back to the tiny room.     cues: trunk, room
//   police   two inspectors question him; the trunk in the foreground turns see-through on "never": she is there.
//            cues: question, never
//   stuck    at night, alone, he sits on the bed with a paper bearing her face.         cues: famous
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink, talk } from "../art";
import { Figure, SIT, merge, extra, anchors, type Pose } from "../rig";
import { Wall, Floor, Window, Bed, Desk } from "../kit/room";
import { OilLamp, Letter } from "../kit/props";
import { cueOr, plan, depthT } from "../kit";
import { Mona, Trunk, FrontPage, LOOKS_M, WEARS_M } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [100, 1100, 2300, 3200];
const FY = 2460; // floor line (feet)
const PS = 2.3;
const TX = 1700; // the trunk
const TY = 2700;

/** The painting standing in the open trunk (its top above the rim). */
const InTrunk: React.FC<{ show: number }> = ({ show }) => (
  <g opacity={show}>
    <Mona x={0} y={-60} w={200} />
  </g>
);

const Room: React.FC<{ night: number }> = ({ night }) => (
  <g>
    <Wall x0={-300} x1={2700} y0={300} y1={FY} base="#B7A98A" motif="#A49674" kind="stripes" uid="garret" />
    {/* the sloping ceiling under the roof */}
    <path d="M-300,300 L2700,300 L2700,900 L-300,1250 Z" fill="#8E826A" stroke={INK} strokeWidth={3} />
    <path d="M-300,1250 L2700,900" stroke={INK} strokeWidth={3} />
    <Window x={1500} y={1150} w={340} h={480} curtain="#8A7A5A" uid="garretW" night={night > 0.5} shaft={night > 0.5 ? 0 : 0.5}>
      {/* the roofs of Paris */}
      <rect x={0} y={300} width={340} height={200} fill={night > 0.5 ? "#2A3048" : "#8E9AA6"} />
      <path d="M0,300 L60,250 L140,250 L180,290 L260,230 L340,260 L340,480 L0,480 Z" fill={night > 0.5 ? "#1E2438" : "#6E7A86"} />
      <rect x={90} y={200} width={26} height={60} fill={night > 0.5 ? "#1E2438" : "#7A6A5A"} />
    </Window>
    {/* a crucifix-free bare wall: a calendar, a coat on a nail */}
    <rect x={600} y={1300} width={140} height={190} fill="#E8E0CC" stroke={INK} strokeWidth={2} />
    <rect x={620} y={1320} width={100} height={30} fill="#8A2A22" opacity={0.7} />
    <path d="M1080,1250 L1080,1270 M1040,1280 Q1080,1250 1120,1280 L1140,1700 L1020,1700 Z" fill="#3A3430" stroke={INK} strokeWidth={2} />
    {/* the little stove and its pipe */}
    <rect x={2120} y={2080} width={200} height={380} rx={20} fill="#2A2826" stroke={INK} strokeWidth={3} />
    <rect x={2190} y={600} width={60} height={1480} fill="#2A2826" stroke={INK} strokeWidth={2} />
    <Floor x0={-300} x1={2700} y0={FY} y1={3800} c="#7A5A3A" kind="planks" />
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const night = v === "stuck" ? 1 : 0;
  // Peruggia: on the bed (trunk, stuck) or standing by the table (police)
  let peruggia: React.ReactNode;
  if (v === "police") {
    const q = cueOr(cues, "question", 6);
    const pose: Pose = { turn: 0.55, aF: [20, 30], aB: [10, 20], mouth: talk(fs, q + 14, q + 34) * 0.6, brow: 0.3, smile: 0.1, pupil: -0.8, eyes: blink(fs, 2) ? 0 : 1 };
    peruggia = <Figure x={1150} y={FY + 20} s={PS} face={1} look={LOOKS_M.peruggia} wear={WEARS_M.shirt} pose={pose} />;
  } else {
    const famous = cueOr(cues, "famous", 20);
    const pose: Pose = merge(SIT, {
      aF: v === "stuck" ? [40, 75] : [25, 60],
      aB: v === "stuck" ? [35, 80] : [20, 70],
      lean: 10,
      head: v === "stuck" ? 18 : 6,
      turn: v === "stuck" ? 0.55 + 0.2 * ramp(fs, famous, 8) : 0.4,
      brow: v === "stuck" ? -0.6 : 0,
      smile: v === "stuck" ? -0.5 : 0.2,
      pupil: v === "stuck" ? 0.6 : 0.9,
      eyes: blink(fs, 1) ? 0 : 1,
    });
    peruggia = (
      <Figure
        x={560}
        y={FY}
        s={PS}
        face={1}
        look={LOOKS_M.peruggia}
        wear={WEARS_M.shirt}
        pose={pose}
        hold={v === "stuck" ? { el: <g transform="translate(-50,-40) rotate(-10)"><FrontPage w={130} h={170} seed={3} /></g>, upright: true } : undefined}
      />
    );
  }
  const trunkCue = cueOr(cues, "trunk", 4);
  const lid = v === "trunk" ? ramp(fs, trunkCue, 8) * (1 - ramp(fs, cueOr(cues, "room", 40) + 10, 8)) : 0;
  const never = v === "police" ? ramp(fs, cueOr(cues, "never", 40) - 4, 8) : 0;
  return (
    <g>
      <g transform={depthT(box, REF, 0.88)}>
        <Room night={night} />
      </g>
      <Bed x={300} y={FY} k={1} cover="#D8CDB4" />
      <Desk x={1050} y={FY - 10} w={420} h={260} c="#6A4A30" drawers={false} />
      <g transform={`translate(${1180},${FY - 280})`}>
        <OilLamp on={night ? 1 : 0} k={1.4} />
      </g>
      <g transform={`translate(${1340},${FY - 280}) rotate(-8)`}>
        <Letter w={120} h={90} lines={6} />
      </g>
      {peruggia}
      {v === "police" ? (
        <>
          {/* two inspectors in bowler hats; one asks, one writes */}
          <Figure
            x={1880}
            y={FY + 40}
            s={2.35}
            face={-1}
            look={LOOKS_M.inspector}
            wear={WEARS_M.inspector}
            pose={{ turn: 0.4, aF: [40 + 20 * Math.sin(fs * 0.5) * (fs < cueOr(cues, "question", 6) + 14 ? 1 : 0), 50], mouth: talk(fs, cueOr(cues, "question", 6), cueOr(cues, "question", 6) + 14), brow: -0.4, eyes: blink(fs, 3) ? 0 : 1 }}
          />
          <Figure
            x={2250}
            y={FY + 10}
            s={2.25}
            face={-1}
            look={{ ...extra(91, "man").look, hat: "bowler", hatColor: "#2A2624" }}
            wear={{ style: "overcoat", coat: "#4A4640", trousers: "#2E2C2B", tie: "#1A1716" }}
            pose={{ turn: 0.3, aF: [40, 80], aB: [30, 80], head: 18, pupil: 0.3 }}
            hold={{ el: <g transform="translate(-30,10)"><Letter w={80} h={100} lines={7} written={Math.min(1, fs / 60)} /></g>, upright: true }}
          />
        </>
      ) : null}
      {/* the trunk, nearer to us: the painting inside */}
      <g transform={depthT(box, REF, 1.06)}>
        <Trunk x={TX} y={TY} lid={lid} inside={<InTrunk show={lid} />} />
        {never > 0 ? (
          <g opacity={never}>
            {/* the see-through trunk: she lies inside, the police a step away */}
            <rect x={TX - 250} y={TY - 230} width={500} height={220} fill="#14120E" opacity={0.75} />
            <g transform={`translate(${TX},${TY - 120}) rotate(-90)`}>
              <Mona x={0} y={90} w={130} />
            </g>
            <rect x={TX - 260} y={TY - 240} width={520} height={240} fill="none" stroke="#F3E0A0" strokeWidth={6} strokeDasharray="18 12" />
          </g>
        ) : null}
      </g>
      {night ? <rect x={-500} y={-500} width={3400} height={4400} fill="#0B1230" opacity={0.45} /> : null}
      {night ? <circle cx={1180} cy={FY - 400} r={900} fill="url(#glowWarm)" opacity={0.5} /> : null}
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "police") {
    const never = cueOr(cues, "never", 40);
    return plan(f, [
      [0, [700, 1350, 2500, 3000], 0],
      [never - 8, [TX - 460, 2200, TX + 460, 2900], 12],
    ]);
  }
  if (v === "stuck") {
    const famous = cueOr(cues, "famous", 20);
    const a = anchors(560, FY, PS, 1, SIT);
    return plan(f, [
      [0, [100, 1250, 1500, 2950], 0],
      [famous - 6, [a.head[0] - 380, a.head[1] - 360, a.head[0] + 520, a.head[1] + 560], 16],
    ]);
  }
  const room = cueOr(cues, "room", 40);
  return plan(f, [
    [0, [TX - 460, 2200, TX + 460, 2900], 0],
    [room - 6, [0, 1100, 2300, 3200], 18],
  ]);
};

export const garret: TableauScene = { world: WORLD, ground: "#8E826A", camera, Art, paper: 0.06 };
