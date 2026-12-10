// Florence, Hotel Tripoli-Italia, via Panzani, room 20, Thursday 11 December 1913, afternoon (Archivio di Stato di
// Firenze, Vanity Fair 2009): Peruggia, calling himself "Leonardo", opens his white-wood trunk for the art dealer
// Alfredo Geri and the Uffizi director Giovanni Poggi. He throws out shoes, a smock, brushes, a mandolin, lifts a false
// bottom: the painting, wrapped in red silk. The next day the police come for him (arrest 12 December, ASFI).
// Variants:
//   reveal  cues: florence (wide, the dome in the window), opens (the lid, things thrown out), bottom (the false
//           bottom lifts), silk (the red silk comes up), mona (it opens: the painting)
//   knock   the next day: knocks on the door, two policemen come in; the real front page of 12 December 1913.
//           cues: knock, door
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, merge, walk, extra, type Pose } from "../rig";
import { Wall, Floor, Window, Bed, Door } from "../kit/room";
import { cueOr, plan, depthT, shakeAt, rnd } from "../kit";
import { Mona, Trunk, Silk, LOOKS_M, WEARS_M, PrintCard } from "./common";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [100, 1000, 2300, 3200];
const FY = 2500;
const TX = 1200;
const TY = 2640;
const TW = 560;
const TH = 250;

/** Florence over the roofs: tiles, and Brunelleschi's dome (window coordinates). */
const Florence: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g>
    <rect width={w} height={h} fill="#C8D4DA" />
    <path d={`M0,${h * 0.7} L${w * 0.2},${h * 0.62} L${w * 0.35},${h * 0.66} L${w * 0.6},${h * 0.58} L${w},${h * 0.64} L${w},${h} L0,${h} Z`} fill="#B86E44" />
    <g transform={`translate(${w * 0.55},${h * 0.6})`}>
      <rect x={-90} y={-60} width={180} height={60} fill="#E8DCC4" stroke={INK} strokeWidth={2} />
      <path d="M-80,-60 Q-80,-230 0,-250 Q80,-230 80,-60 Z" fill="#B0603A" stroke={INK} strokeWidth={2.4} />
      {[-50, -18, 18, 50].map((x) => (
        <path key={x} d={`M${x},-62 Q${x * 0.6},-200 0,-248`} stroke="#F2ECDD" strokeWidth={5} fill="none" />
      ))}
      <rect x={-14} y={-290} width={28} height={44} fill="#F2ECDD" stroke={INK} strokeWidth={1.6} />
      <circle cx={0} cy={-298} r={8} fill="#C8A040" />
    </g>
    <rect x={w * 0.15} y={h * 0.3} width={44} height={h * 0.32} fill="#E8DCC4" stroke={INK} strokeWidth={2} />
    <path d={`M${w * 0.15 - 6},${h * 0.3} l28,-30 l28,30 Z`} fill="#B0603A" stroke={INK} strokeWidth={2} />
  </g>
);

/** Something thrown out of the trunk: it flies in an arc and lands. */
const Thrown: React.FC<{ t: number; from: [number, number]; to: [number, number]; spin: number; children: React.ReactNode }> = ({ t, from, to, spin, children }) => {
  if (t <= 0) return null;
  const x = from[0] + (to[0] - from[0]) * t;
  const y = from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * 320;
  return <g transform={`translate(${x},${y}) rotate(${spin * t})`}>{children}</g>;
};

const Room: React.FC = () => (
  <g>
    <Wall x0={-300} x1={2700} y0={-200} y1={FY} base="#D9B77E" motif="#CDA86E" kind="stripes" dado="#8A5A36" dadoH={260} uid="hotel" />
    <Window x={1600} y={950} w={520} h={760} curtain="#6E7A4A" uid="hotelW" shaft={0.6}>
      <Florence w={520} h={760} />
    </Window>
    <rect x={500} y={1100} width={260} height={360} fill="#E8DCC4" stroke={INK} strokeWidth={2} />
    <rect x={520} y={1120} width={220} height={320} fill="#9EA8A0" />
    <path d="M520,1440 L630,1250 L740,1440 Z" fill="#6E7A5A" />
    <Floor x0={-300} x1={2700} y0={FY} y1={3800} c="#B85A3A" kind="tiles" />
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  if (v === "knock") {
    const knock = cueOr(cues, "knock", 30);
    const door = cueOr(cues, "door", 50);
    const open = ramp(fs, door - 4, 8);
    const rap = fs >= knock - 4 && fs < door - 4 ? Math.sin(fs * 3) * 6 : 0;
    const enter = ramp(fs, door + 2, 22, (t) => t);
    const turn = ramp(fs, knock - 2, 6);
    const pol = { look: { ...extra(95, "man").look, skin: "#D9A882", hat: "kepi" as const, hatColor: "#16182A" }, wear: { style: "uniform" as const, coat: "#16182A", trousers: "#16182A", trim: "#C8A040" } };
    const pol2 = { look: { ...extra(96, "man").look, skin: "#E2B48E", hat: "kepi" as const, hatColor: "#16182A" }, wear: pol.wear };
    return (
      <g>
        <g transform={depthT(box, REF, 0.88)}>
          <Room />
        </g>
        <g transform={`translate(${rap},0)`}>
          <Door x={180} y={FY} w={320} h={720} c="#6A4428" open={open} />
        </g>
        <Bed x={-260} y={FY + 60} k={1.2} cover="#E8E0CC" />
        <Trunk x={TX + 200} y={TY} w={TW} h={TH} />
        {open > 0.3 ? (
          <>
            <Figure x={200 + 200 * enter} y={FY + 20} s={2.25} face={1} look={pol2.look} wear={pol2.wear} pose={enter < 1 ? merge(walk(fs, 0.8, 2), { turn: 0.4 }) : { turn: 0.4 }} />
            <Figure x={340 + 380 * enter} y={FY + 60} s={2.3} face={1} look={pol.look} wear={pol.wear} pose={enter < 1 ? merge(walk(fs, 0.8), { turn: 0.5 }) : { turn: 0.5, aF: [70, 20], handF: "point", brow: -0.5 }} />
          </>
        ) : null}
        <Figure
          x={1500}
          y={FY + 120}
          s={2.35}
          face={turn > 0.5 ? -1 : 1}
          look={LOOKS_M.peruggia}
          wear={WEARS_M.shirt}
          pose={{ turn: 0.3 + 0.3 * turn, eyes: turn > 0.5 ? 1.3 : blink(fs, 2) ? 0 : 1, brow: 0.6 * turn, mouth: 0.3 * ramp(fs, door, 6), aF: [20 + 30 * turn, 30] }}
        />
        <g transform={depthT(box, REF, 1.12)}>
          <rect x={2050} y={1900} width={700} height={1900} fill="#7A4A2E" stroke={INK} strokeWidth={3} />
          <rect x={2120} y={2000} width={560} height={300} fill="#5A3420" stroke={INK} strokeWidth={2} />
        </g>
      </g>
    );
  }
  const opens = cueOr(cues, "opens", 40);
  const bottom = cueOr(cues, "bottom", 90);
  const silk = cueOr(cues, "silk", 120);
  const mona = cueOr(cues, "mona", 150);
  const lid = ramp(fs, opens - 4, 6);
  const board = ramp(fs, bottom - 2, 8);
  const silkUp = ramp(fs, silk - 6, 10);
  const silkOpen = ramp(fs, mona - 4, 10);
  const top: [number, number] = [TX, TY - TH - 20];
  const items: { at: number; to: [number, number]; spin: number; el: React.ReactNode }[] = [
    { at: opens + 4, to: [520, FY + 260], spin: 300, el: <path d="M-50,0 Q-50,-40 0,-40 L60,-30 L60,0 Z" fill="#2A2420" stroke={INK} strokeWidth={2} /> },
    { at: opens + 10, to: [1900, FY + 330], spin: -220, el: <path d="M-90,-50 L90,-50 L110,60 L-110,60 Z" fill="#ECE8DC" stroke={INK} strokeWidth={2} /> },
    { at: opens + 16, to: [700, FY + 380], spin: 400, el: <g><rect x={-80} y={-8} width={160} height={16} fill="#8A6A48" stroke={INK} strokeWidth={1.6} /><rect x={70} y={-14} width={34} height={28} fill="#D8D2C8" stroke={INK} strokeWidth={1.4} /></g> },
    { at: opens + 22, to: [1750, FY + 160], spin: -160, el: <g><ellipse cx={0} cy={20} rx={60} ry={50} fill="#B07A3A" stroke={INK} strokeWidth={2} /><rect x={-10} y={-120} width={20} height={110} fill="#6A4A30" stroke={INK} strokeWidth={1.6} /><circle cx={0} cy={20} r={14} fill="#2A2018" /></g> },
  ];
  const amazed = ramp(fs, mona, 6);
  const pPose: Pose = { turn: 0.35, lean: 18 - 14 * silkUp, aF: [60 + 70 * silkUp, 40 - 20 * silkUp], aB: [50 + 70 * silkUp, 40], head: 14 - 10 * silkUp, pupil: 0.8, smile: 0.4 * amazed, eyes: blink(fs, 1) ? 0 : 1 };
  const look = (seed: number): Pose => ({ turn: 0.45, lean: 6 + 8 * amazed, head: 10 - 6 * amazed, eyes: amazed > 0.5 ? 1.4 : blink(fs, seed) ? 0 : 1, brow: 0.8 * amazed, mouth: 0.5 * amazed, pupil: -0.4, aF: [20 + 40 * amazed, 40] });
  return (
    <g>
      <g transform={depthT(box, REF, 0.88)}>
        <Room />
      </g>
      <Bed x={-260} y={FY + 60} k={1.2} cover="#E8E0CC" />
      <Figure x={1900} y={FY + 40} s={2.25} face={-1} look={LOOKS_M.poggi} wear={WEARS_M.poggi} pose={look(4)} />
      <Figure x={1620} y={FY + 130} s={2.3} face={-1} look={LOOKS_M.geri} wear={WEARS_M.geri} pose={look(2)} />
      <Figure x={820} y={FY + 120} s={2.35} face={1} look={LOOKS_M.peruggia} wear={WEARS_M.peruggia} pose={pPose} />
      <Trunk
        x={TX}
        y={TY}
        w={TW}
        h={TH}
        lid={lid}
        inside={
          <g>
            {/* the false bottom, lifted on its edge */}
            {board > 0 ? <rect x={-TW / 2 + 20} y={-TH - 10 - 160 * board} width={TW - 40} height={30 + 120 * board} fill="#C8AE84" stroke={INK} strokeWidth={2} transform={`rotate(${-12 * board})`} /> : null}
          </g>
        }
      />
      {silkUp > 0 ? (
        <g transform={`translate(0,${-320 * silkUp})`} opacity={Math.min(1, silkUp * 2)}>
          <Mona x={top[0]} y={top[1] + 40} w={260} />
          {silkOpen < 1 ? <Silk x={top[0]} y={top[1] + 60} w={300} h={420} open={silkOpen} fs={fs} /> : <Silk x={top[0]} y={top[1] + 60} w={300} h={420} open={1} fs={fs} />}
        </g>
      ) : null}
      {amazed > 0 ? <circle cx={top[0]} cy={top[1] - 300} r={620} fill="url(#glowWarm)" opacity={0.55 * amazed} /> : null}
      {items.map((it, i) => (
        <Thrown key={i} t={ramp(fs, it.at, 8, (t) => t)} from={top} to={it.to} spin={it.spin}>
          {it.el}
        </Thrown>
      ))}
      <g transform={depthT(box, REF, 1.12)}>
        <rect x={-300} y={3100} width={3000} height={700} fill="#8A3E26" opacity={0.4} />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={300 + i * 380} cy={3200 + rnd(i, 1) * 80} r={6} fill="#5A2A1A" />
        ))}
      </g>
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "knock") {
    const knock = cueOr(cues, "knock", 30);
    const door = cueOr(cues, "door", 50);
    return plan(f, [
      [0, [800, 1800, 2000, 2800], 0],
      [knock - 6, [80, 1700, 1300, 2800], 10],
      [door + 4, [150, 1700, 1800, 2800], 16],
    ]);
  }
  const opens = cueOr(cues, "opens", 40);
  const bottom = cueOr(cues, "bottom", 90);
  const mona = cueOr(cues, "mona", 150);
  return plan(f, [
    [0, [1300, 900, 2300, 2000], 0],
    [cueOr(cues, "florence", 30) - 2, [450, 1700, 2150, 2800], 14],
    [opens - 12, [700, 1800, 1900, 2750], 12],
    [bottom - 6, [TX - 560, 1850, TX + 560, 2750], 12],
    [mona - 4, [TX - 420, 1700, TX + 420, 2450], 14],
  ]);
};

const shake = (f: number, cues: Record<string, number>, v: string): [number, number] =>
  v === "knock" ? shakeAt(f, cueOr(cues, "knock", 30), 10, 10) : [0, 0];

const Fore: TableauScene["Fore"] = ({ f, w, h, v, cues }) => {
  if (v !== "knock") return null;
  const t = ramp(f, cueOr(cues, "door", 50) + 12, 10);
  return <PrintCard k="vdt" crop={[88, 850, 168, 330]} x={w - 110 - 290} y={300} w={290} t={t} rot={-3} caption="DEC. 12, 1913" sw={w} sh={h} />;
};

export const hotel1913: TableauScene = { world: WORLD, ground: "#D9B77E", camera, Art, shake, Fore, paper: 0.06 };
