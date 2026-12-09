// Two explosions.
//   quarry      a rock cutting of the 1870s-80s: a quarryman lights the fuse, the gang runs, the face blows (orange fire).
//               cues: crime (the match), boom
//   heleneborg  Stockholm, 3 September 1864: the Nobel family's nitroglycerine shed by the water, Emil at work inside;
//               the shed blows up (carmine: the 1864 blast), smoke over the ruins, then Emil's portrait in mourning.
//               cues: explosion, killed, little (the portrait), emil (the name tag)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, LOOKS, WEARS, extra, run, merge, anchors, HEAD_S } from "../rig";
import { Crate, Flask } from "../kit/props";
import { Blast, Smoke, Clouds } from "../kit/fx";
import { cueOr, plan, depthT, rnd, shakeAt } from "../kit";

const WORLD: [number, number] = [2400, 3000];
const Q_WORLD: [number, number] = [2400, 3400]; // the quarry: a deeper foreground, the gang sits higher in the frame

// ---- quarry ----------------------------------------------------------------------------------------------------------
const Q_REF: Box = [400, 1300, 2200, 2800];
const HOLE: [number, number] = [1640, 1760];
const FUSE_START: [number, number] = [1080, 2440];
const fusePt = (t: number): [number, number] => {
  // a slack fuse from the kneeling quarryman to the drill hole
  const [x0, y0] = FUSE_START;
  const [x1, y1] = HOLE;
  const x = x0 + (x1 - x0) * t;
  const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 140;
  return [x, y];
};

const Quarry: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const crime = cueOr(cues, "crime", 7);
  const boom = cueOr(cues, "boom", 37);
  const burn = Math.min(1, Math.max(0, (fs - crime - 3) / Math.max(4, boom - crime - 3))); // the spark runs up the fuse
  const blown = fs >= boom;
  const runAt = (k: number) => Math.max(0, fs - crime - k);
  const fuse = Array.from({ length: 21 }, (_, i) => fusePt(i / 20));
  const sp = fusePt(burn);
  const dust = ["#C8B89A", 0] as [string, number];
  return (
    <g>
      <g transform={depthT(box, Q_REF, 0.6)}>
        <rect x={-400} y={-400} width={3200} height={1800} fill="#B9D2DE" />
        <Clouds x0={-400} x1={2800} y0={100} y1={700} t={fs} seed={4} k={1.3} />
        <path d="M-400,1250 L100,900 L500,1150 L900,820 L1400,1180 L1900,860 L2400,1100 L2800,950 L2800,1500 L-400,1500 Z" fill="#8FA2AE" stroke={INK} strokeWidth={2} />
        <path d="M-400,1350 L300,1120 L800,1300 L1300,1100 L1800,1320 L2800,1150 L2800,1600 L-400,1600 Z" fill="#7E8E78" />
      </g>
      <g transform={depthT(box, Q_REF, 0.86)}>
        {/* the rock face, layered */}
        <path d="M820,2320 L900,1500 L1000,1000 L1250,640 L1700,560 L2150,700 L2500,600 L2800,700 L2800,2320 Z" fill="#B0926A" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 26 }, (_, i) => (
          <ellipse key={`r${i}`} cx={1000 + rnd(21, i) * 1800} cy={800 + rnd(22, i) * 1400} rx={60 + rnd(23, i) * 140} ry={30 + rnd(24, i) * 60} fill={i % 2 ? "#A08462" : "#C2A884"} opacity={0.8} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${900 + i * 10},${1000 + i * 200} Q${1500},${940 + i * 210} ${2800},${980 + i * 190}`} fill="none" stroke="#8E7656" strokeWidth={6} opacity={0.7} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={`c${i}`} d={`M${1100 + i * 380},${700 + i * 60} l40,200 l-30,160 l50,220`} fill="none" stroke="#6E5A40" strokeWidth={4} />
        ))}
        <path d="M820,2320 L900,1500 L1000,1000 L1250,640" fill="none" stroke="#6E5A40" strokeWidth={10} opacity={0.5} />
        {!blown ? (
          [HOLE, [1820, 1640], [1500, 1900]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={16} ry={12} fill="#2A2018" />)
        ) : (
          <g>
            <path d="M1380,1520 L1500,1400 L1640,1460 L1760,1380 L1900,1540 L1860,1700 L1950,1880 L1820,2080 L1600,2150 L1420,2060 L1330,1860 L1400,1700 Z" fill="#4A3A2A" stroke={INK} strokeWidth={3} />
            <path d="M1250,2330 Q1400,2080 1650,2120 Q1900,2100 2050,2330 Z" fill="#8E7656" stroke={INK} strokeWidth={3} />
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${1300 + i * 80},2330 l30,-${50 + (i * 37) % 60} l50,10 l20,${40 + (i * 23) % 40} Z`} fill={i % 2 ? "#7A6448" : "#9A8466"} stroke={INK} strokeWidth={2} />
            ))}
          </g>
        )}
        {/* the ground, rails and a tip cart */}
        <rect x={-400} y={2280} width={3200} height={1600} fill="#C9B48E" />
        <path d="M-400,2700 L1200,2380 M-400,2800 L1250,2420" stroke="#5A4A3A" strokeWidth={10} />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${-300 + i * 130},${2690 - i * 26} l20,90`} stroke="#6E5A40" strokeWidth={14} />
        ))}
        <g transform="translate(560,2520)">
          <path d="M-140,-180 L140,-180 L110,-20 L-110,-20 Z" fill="#5A4A3A" stroke={INK} strokeWidth={3} />
          <path d="M-130,-178 Q-40,-230 60,-200 Q120,-210 132,-178 Z" fill="#9A8466" stroke={INK} strokeWidth={2} />
          {[-80, 80].map((x) => (
            <circle key={x} cx={x} cy={-10} r={34} fill="#3A3A3A" stroke={INK} strokeWidth={3} />
          ))}
        </g>
        {/* the fuse and its spark */}
        {!blown ? <path d={`M${fuse.filter((_, i) => i / 20 >= burn - 0.001).map((p) => p.join(",")).join(" L")}`} fill="none" stroke="#3A2A20" strokeWidth={6} /> : null}
        {fs >= crime + 3 && !blown ? (
          <g transform={`translate(${sp[0]},${sp[1]})`}>
            <circle r={60} fill="url(#glowFire)" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <line key={i} x1={0} y1={0} x2={Math.cos(i + fs) * 34} y2={Math.sin(i + fs) * 34} stroke="#FFE7A8" strokeWidth={4} />
            ))}
          </g>
        ) : null}
        {/* the gang: the one who lights it kneels, then all run */}
        {[0, 1, 2].map((i) => {
          const e = extra(210 + i, "worker");
          const t = runAt(i === 0 ? 4 : 6 + i * 2);
          const kneel = i === 0 && t === 0;
          const x0 = [1060, 760, 1300][i];
          const y0 = [2470, 2560, 2520][i];
          const x = x0 - t * 22 * (1 + i * 0.1);
          return (
            <Figure
              key={i}
              x={x}
              y={y0}
              s={1.6}
              face={kneel ? 1 : -1}
              look={{ ...e.look, hat: i === 1 ? "bowler" : "cap" }}
              wear={{ ...e.wear, rolled: true }}
              pose={
                kneel
                  ? { lean: 42, lB: [-10, 24], lF: [22, 30], bob: 14, aF: [18, 14], aB: [40, 30], head: 14, pupil: 0.9 }
                  : t > 0
                    ? merge(run(fs, 1.2, i), { mouth: 0.6, eyes: 1.3, brow: 0.8, turn: 0.3 })
                    : { aF: [10, 20], turn: 0.4, pupil: 0.6 }
              }
              hold={kneel ? { el: <g><rect x={-3} y={-30} width={6} height={30} fill="#E8D8B0" /><circle cx={0} cy={-34} r={8} fill="#F6B13A" /></g>, upright: true } : undefined}
              tint={blown ? ["#8A7A66", 0.2] : undefined}
            />
          );
        })}
        <Blast x={HOLE[0] - 40} y={HOLE[1]} t={fs - boom} k={1.5} seed={3} smoke="#7E6E5C" debris="#6E5A40" />
      </g>
      {/* dust over everything after the blast */}
      {blown ? <rect x={-400} y={-400} width={3200} height={4400} fill="#D8C8A8" opacity={0.14 * ramp(fs, boom + 4, 14)} /> : null}
      {/* the nearest plane: boulders and a crate of dynamite */}
      <g transform={depthT(box, Q_REF, 1.25)}>
        <path d="M-300,3600 L-280,2780 Q-120,2620 120,2700 Q260,2760 300,3600 Z" fill="#9A8466" stroke={INK} strokeWidth={3} />
        <path d="M1900,3600 Q1920,2860 2100,2800 Q2350,2760 2500,2900 L2560,3600 Z" fill="#8E7656" stroke={INK} strokeWidth={3} />
        <g transform="translate(860,2980) scale(1.6) rotate(-4)">
          <Crate w={200} h={130} label="DYNAMITE" />
        </g>
      </g>
      {void dust}
    </g>
  );
};

const qCamera = (f: number, cues: Record<string, number>): Box => {
  const crime = cueOr(cues, "crime", 7);
  const boom = cueOr(cues, "boom", 37);
  return plan(f, [
    [0, [700, 1700, 1700, 2750], 0],
    [Math.max(1, crime - 4), [860, 2050, 1400, 2620], 8],
    [crime + 8, [1100, 1550, 1900, 2450], Math.max(8, boom - crime - 14)],
    [boom - 2, [200, 900, 2400, 2950], 6],
  ]);
};

// ---- Heleneborg, 1864 ------------------------------------------------------------------------------------------------
const H_REF: Box = [500, 1300, 2300, 2700];
const SHED = { x0: 880, x1: 1920, base: 2140, eave: 1560, ridge: 1180 };
const EMIL = { x: 1420, y: 2120, s: 1.3 };

const Heleneborg: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const ex = cueOr(cues, "explosion", 28);
  const little = cueOr(cues, "little", 79);
  const blown = fs >= ex;
  const memo = ramp(fs, little - 2, 10);
  const burnT = fs - ex;
  return (
    <g>
      <g transform={depthT(box, H_REF, 0.6)}>
        <defs>
          <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9EB6C8" />
            <stop offset="1" stopColor="#F2E2C0" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-400} width={3200} height={1900} fill="url(#hSky)" />
        <Clouds x0={-400} x1={2800} y0={150} y1={900} t={fs} seed={9} k={1.3} n={6} birds={4} />
        {/* Stockholm across the water: roofs and spires */}
        <path d="M-400,1290 L-200,1290 L-200,1200 L-100,1200 L-60,1080 L-20,1200 L200,1200 L200,1240 L520,1240 L560,1150 L600,1240 L900,1240 L940,1000 L980,1240 L1300,1240 L1300,1190 L1600,1190 L1640,1060 L1680,1190 L2000,1190 L2000,1250 L2400,1250 L2440,1120 L2480,1250 L2800,1250 L2800,1320 L-400,1320 Z" fill="#7E8A98" stroke={INK} strokeWidth={2} />
        <rect x={-400} y={1300} width={3200} height={260} fill="#5E7E92" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${-200 + i * 700 + ((fs * 2) % 120)},${1360 + i * 40} l140,0`} stroke="#D8E4EA" strokeWidth={4} opacity={0.6} />
        ))}
      </g>
      <g transform={depthT(box, H_REF, 0.88)}>
        <rect x={-400} y={1540} width={3200} height={1700} fill="#8A9A62" />
        <path d="M-400,1540 Q600,1600 1400,1560 T2800,1580 L2800,1700 L-400,1700 Z" fill="#7A8A56" />
        <path d="M1330,2140 Q1250,2500 1050,3300 L1650,3300 Q1480,2500 1430,2140 Z" fill="#B9A27A" opacity={0.9} />
        {Array.from({ length: 40 }, (_, i) => (
          <path key={`g${i}`} d={`M${-300 + rnd(31, i) * 3000},${2250 + rnd(32, i) * 700} q${(rnd(33, i) - 0.5) * 30},-60 ${(rnd(34, i) - 0.5) * 50},-${90 + rnd(35, i) * 80}`} stroke="#6E7E46" strokeWidth={8} fill="none" strokeLinecap="round" />
        ))}
        <g transform="translate(560,2560)">
          <path d="M-160,-120 L120,-120 L90,0 L-120,0 Z" fill="#6A5A46" stroke={INK} strokeWidth={3} />
          <circle cx={110} cy={10} r={40} fill="#3A3A3A" stroke={INK} strokeWidth={3} />
          <path d="M-160,-110 L-300,-40 M-140,-10 L-280,60" stroke="#5A4A3A" strokeWidth={12} strokeLinecap="round" />
          <path d="M-90,-120 L-96,-240 Q-30,-256 36,-240 L30,-120 Z" fill="#7A5A3A" stroke={INK} strokeWidth={2.4} />
        </g>
        {/* a neighbour's house and barrels */}
        <g>
          <rect x={60} y={1760} width={560} height={420} fill="#D8C8A0" stroke={INK} strokeWidth={3} />
          <path d="M20,1770 L340,1520 L660,1770 Z" fill="#6A5A4A" stroke={INK} strokeWidth={3} />
          <rect x={150} y={1880} width={110} height={130} fill="#3A4A5A" stroke={INK} strokeWidth={2} />
          <rect x={420} y={1980} width={120} height={200} fill="#5A3A28" stroke={INK} strokeWidth={2} />
        </g>
        {[2050, 2160, 2105].map((x, i) => (
          <g key={i} transform={`translate(${x},${i === 2 ? 2130 : 2240})`}>
            <path d="M-50,0 L-56,-130 Q0,-146 56,-130 L50,0 Q0,12 -50,0 Z" fill="#7A5A3A" stroke={INK} strokeWidth={2.4} />
            <path d="M-54,-40 Q0,-28 54,-40 M-55,-95 Q0,-83 55,-95" stroke="#3A2A20" strokeWidth={5} fill="none" />
          </g>
        ))}
        {!blown ? (
          <g>
            {/* the wooden shed; through its door, Emil at the bench with a flask */}
            <rect x={SHED.x0} y={SHED.eave} width={SHED.x1 - SHED.x0} height={SHED.base - SHED.eave} fill="#8C7A62" stroke={INK} strokeWidth={3} />
            {Array.from({ length: 13 }, (_, i) => (
              <line key={i} x1={SHED.x0 + i * 80} y1={SHED.eave} x2={SHED.x0 + i * 80} y2={SHED.base} stroke="#6A5A46" strokeWidth={4} />
            ))}
            <path d={`M${SHED.x0 - 60},${SHED.eave + 10} L${(SHED.x0 + SHED.x1) / 2},${SHED.ridge} L${SHED.x1 + 60},${SHED.eave + 10} Z`} fill="#5A4A3E" stroke={INK} strokeWidth={3} />
            <rect x={1640} y={SHED.ridge + 40} width={60} height={200} fill="#6A5A4A" stroke={INK} strokeWidth={2} />
            <Smoke x={1670} y={SHED.ridge + 30} t={fs + 60} n={6} seed={5} color="#D8D0C4" rise={3} spread={40} life={70} o={0.6} k={0.6} />
            <rect x={1250} y={1700} width={360} height={440} fill="#2E2418" stroke={INK} strokeWidth={3} />
            <rect x={1250} y={1700} width={360} height={440} fill="url(#glowWarm)" opacity={0.6} />
            <rect x={1270} y={1960} width={320} height={26} fill="#6A4A30" />
            <Figure x={EMIL.x} y={EMIL.y} s={EMIL.s} look={LOOKS.emil} wear={WEARS.emil} pose={{ aF: [80, 40], aB: [60, 50], head: 12, pupil: 0.7, eyes: blink(fs, 7) ? 0 : 1, lean: 6 }} hold={{ el: <g transform="scale(0.9)"><Flask /></g>, upright: true }} shadow={0} />
            <path d="M1250,1700 L1110,1740 L1110,2180 L1250,2140 Z" fill="#7A6A52" stroke={INK} strokeWidth={2.4} />
            <rect x={1700} y={1740} width={160} height={150} fill="#3A4A5A" stroke={INK} strokeWidth={2} />
          </g>
        ) : (
          <g>
            {/* the ruins: charred posts and beams, small fires */}
            {[960, 1120, 1300, 1520, 1700, 1860].map((x, i) => (
              <path key={i} d={`M${x},${SHED.base} L${x + (i % 2 ? 20 : -10)},${SHED.base - 160 - (i * 47) % 200}`} stroke="#2A2018" strokeWidth={26} strokeLinecap="round" />
            ))}
            <path d={`M900,${SHED.base} L1180,${SHED.base - 220} L1220,${SHED.base - 190} L960,${SHED.base} Z`} fill="#2A2018" />
            <path d={`M1500,${SHED.base} L1760,${SHED.base - 260} L1800,${SHED.base - 220} L1560,${SHED.base} Z`} fill="#2A2018" />
            {[1000, 1250, 1450, 1650, 1820].map((x, i) => {
              const fl = Math.floor((fs + i * 3) / 2.5) % 2;
              const h = (90 + (i * 37) % 70) * (1 - ramp(fs, ex + 60, 40) * 0.6);
              return <path key={i} d={`M${x - 40},${SHED.base} Q${x - 30 + fl * 10},${SHED.base - h * 0.6} ${x},${SHED.base - h} Q${x + 30 - fl * 10},${SHED.base - h * 0.6} ${x + 40},${SHED.base} Z`} fill={i % 2 ? "#F6B13A" : "#E0662A"} opacity={0.9} />;
            })}
            <Smoke x={1400} y={SHED.base - 120} t={burnT} n={14} seed={11} color="#5E5650" rise={5} spread={700} life={110} o={0.85} />
            {/* neighbours run in */}
            {[0, 1].map((i) => {
              const e = extra(230 + i, i ? "woman" : "worker");
              const t = Math.max(0, fs - ex - 18 - i * 6);
              return <Figure key={i} x={-200 + t * 16} y={2400 + i * 80} s={1.5} look={e.look} wear={e.wear} pose={merge(run(fs, 1.1, i), { mouth: 0.6, eyes: 1.3, brow: 0.9, turn: 0.2 })} tint={["#5E5650", 0.15]} />;
            })}
          </g>
        )}
        <Blast x={1430} y={1880} t={fs - ex} k={1.8} seed={8} fire={["#B91C1C", "#E0662A", "#FFF4C8"]} debris="#5A4A3A" smoke="#4E4642" n={24} />
      </g>
      {/* the memorial vignette: Emil's portrait with a mourning band, over the smoke */}
      {memo > 0 ? (
        <g opacity={memo} transform={`translate(1400,1640) scale(${0.9 + 0.1 * memo})`}>
          <ellipse cx={0} cy={0} rx={250} ry={320} fill="#C8A040" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={0} rx={220} ry={290} fill="#2E2A26" />
          <ellipse cx={0} cy={0} rx={210} ry={280} fill="#B9A585" />
          <clipPath id="emilOval">
            <ellipse cx={0} cy={0} rx={210} ry={280} />
          </clipPath>
          <g clipPath="url(#emilOval)">
            <Figure x={0} y={1060} s={4.1} look={LOOKS.emil} wear={{ style: "sack", coat: "#2A2B30", trousers: "#2A2B30", tie: "#1A1716" }} pose={{ turn: 0.8, smile: 0.15, eyes: 1 }} shadow={0} />
          </g>
          <path d="M-250,-120 L-120,-320 L-60,-300 L-230,-40 Z" fill="#141210" />
          <path d="M-230,250 Q0,330 230,250" fill="none" stroke="#C8A040" strokeWidth={8} />
        </g>
      ) : null}
      {/* the nearest plane: tall grass and a fence */}
      <g transform={depthT(box, H_REF, 1.25)}>
        {Array.from({ length: 30 }, (_, i) => (
          <path key={i} d={`M${-300 + i * 100},3100 q${(rnd(4, i) - 0.5) * 60},-200 ${(rnd(5, i) - 0.5) * 120},${-300 - rnd(6, i) * 220}`} stroke={i % 3 ? "#5E6E3A" : "#7A8A46"} strokeWidth={14} fill="none" strokeLinecap="round" />
        ))}
        {[200, 600, 2100].map((x, i) => (
          <rect key={i} x={x} y={2650} width={50} height={500} fill="#6A5A46" stroke={INK} strokeWidth={3} />
        ))}
        <path d="M150,2720 L700,2700 M150,2850 L700,2830" stroke="#6A5A46" strokeWidth={22} />
      </g>
      {void HEAD_S}
      {void anchors}
    </g>
  );
};

const hCamera = (f: number, cues: Record<string, number>): Box => {
  const ex = cueOr(cues, "explosion", 28);
  const killed = cueOr(cues, "killed", 68);
  const little = cueOr(cues, "little", 79);
  return plan(f, [
    [0, H_REF, 0],
    [2, [1080, 1560, 1780, 2260], Math.max(8, ex - 6)],
    [ex, [200, 900, 2400, 2950], 0],
    [ex + 4, [500, 1100, 2300, 2700], Math.max(10, killed - ex - 4)],
    [little - 4, [1060, 1240, 1740, 2080], 12],
  ]);
};

const BLAST_SHAKE = (f: number, at: number) => shakeAt(f, at, 34, 22);

export const quarry: TableauScene = {
  world: Q_WORLD,
  ground: "#B9D2DE",
  camera: qCamera,
  Art: Quarry,
  shake: (f, cues) => BLAST_SHAKE(f, cueOr(cues, "boom", 37)),
  paper: 0.1,
};
export const heleneborg: TableauScene = {
  world: WORLD,
  ground: "#9EB6C8",
  camera: hCamera,
  Art: Heleneborg,
  shake: (f, cues) => BLAST_SHAKE(f, cueOr(cues, "explosion", 28)),
  tags: (f, cues) => [{ name: "Emil Nobel", role: "1843 – 1864", t: ramp(f, cueOr(cues, "emil", 94) - 6, 8) }],
  paper: 0.1,
};
