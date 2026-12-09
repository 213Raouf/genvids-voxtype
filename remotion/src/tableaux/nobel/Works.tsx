// Dynamite and the empire it built.
//   lab     Krümmel (near Hamburg), 1867: Alfred, 34, kneads nitroglycerine into kieselguhr at his bench; the patent
//           lands with its seal; he drops a stick and nothing happens (safer); he holds up a bundle: dynamite.
//           cues: alfred (tag), patented, safer, dynamite
//   empire  his office in the 1880s: behind him a panoramic window where factories rise one after the other, each with
//           its country's flag; then a clerk piles up his patents on the desk.
//           cues: rich, companies (the factories start rising), twenty, patents355 (the pile), patents
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink, talk } from "../art";
import { Figure, LOOKS, WEARS, extra, walk, merge, anchors } from "../rig";
import { Wall, Floor, Window, LabBench, Bookshelf, tintOf } from "../kit/room";
import { Dynamite, Letter, Crate, TestTube } from "../kit/props";
import { Smoke, Clouds } from "../kit/fx";
import { cueOr, plan, depthT, rnd } from "../kit";
import { SERIF } from "../../theme";

const WORLD: [number, number] = [2400, 3400];

// ---- the lab, 1867 -----------------------------------------------------------------------------------------------------
const L_REF: Box = [500, 1400, 1900, 2700];
const AX = 1120;
const AY = 2420;
const AS = 1.9;
const BENCH_Y = 2470;
const BENCH_TOP = BENCH_Y - 250 - 24;

const RiverView: React.FC<{ w: number; h: number; fs: number }> = ({ w, h, fs }) => (
  <g>
    <rect width={w} height={h} fill="#C6DCE6" />
    <Clouds x0={0} x1={w} y0={60} y1={h * 0.3} t={fs} n={3} seed={3} k={0.5} birds={2} />
    <path d={`M0,${h * 0.55} Q${w * 0.3},${h * 0.45} ${w * 0.6},${h * 0.52} T${w},${h * 0.5} L${w},${h} L0,${h} Z`} fill="#7E9A6A" />
    <path d={`M0,${h * 0.7} Q${w * 0.5},${h * 0.62} ${w},${h * 0.72} L${w},${h * 0.82} Q${w * 0.5},${h * 0.74} 0,${h * 0.82} Z`} fill="#6E8EA2" />
    <path d={`M${(fs * 3) % w},${h * 0.75} l40,0 M${(fs * 3 + 200) % w},${h * 0.78} l30,0`} stroke="#E4EEF2" strokeWidth={3} />
  </g>
);

const Lab: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const T = tintOf(["#6B4A2A", 0.06]);
  const patented = cueOr(cues, "patented", 44);
  const safer = cueOr(cues, "safer", 59);
  const dyn = cueOr(cues, "dynamite", 95);
  const kneading = fs < safer - 8;
  const knead = Math.floor(fs / 5) % 2;
  const holdUp = fs >= safer - 8 && fs < safer; // he lifts a stick to drop it
  const dropped = fs >= safer;
  const raise = ramp(fs, dyn - 6, 8);
  const flinch = dropped && fs < safer + 10;
  const pose = merge(
    kneading ? { aF: [44 + knead * 10, 30 - knead * 14] as [number, number], aB: [40 - knead * 8, 34], head: 18, pupil: 0.9 } : {},
    holdUp ? { aF: [100, 30] as [number, number], aB: [30, 30], head: 4, pupil: 0.6, brow: 0.6 } : {},
    dropped && raise === 0 ? { aF: [40, 40] as [number, number], aB: [30, 30], eyes: flinch ? 0.05 : 1, smile: flinch ? -0.4 : 0.6, brow: flinch ? -0.6 : 0.4, turn: 0.4, head: 4 } : {},
    raise > 0 ? { aF: [70 + 45 * raise, 5] as [number, number], aB: [30, 30], smile: 0.8, eyes: 1.15, brow: 0.6, turn: 0.55, head: -4 } : {},
    { eyes: blink(fs, 4) && !flinch ? 0 : undefined },
  );
  const A = anchors(AX, AY, AS, 1, pose);
  // the dropped stick: falls from his hand onto the bench and bounces once
  const dropT = fs - safer;
  const fall = dropT < 0 ? 0 : dropT < 6 ? (dropT / 6) ** 2 : 1;
  const bounce = dropT >= 6 && dropT < 12 ? Math.sin(((dropT - 6) / 6) * Math.PI) * 30 : 0;
  const dropFrom = anchors(AX, AY, AS, 1, { aF: [100, 30] }).handF;
  const stick: [number, number] = [dropFrom[0] + 60 * fall, dropFrom[1] + (BENCH_TOP - 20 - dropFrom[1]) * fall - bounce];
  const doc = ramp(fs, patented - 6, 6);
  const seal = ramp(fs, patented, 3);
  return (
    <g>
      <g transform={depthT(box, L_REF, 0.8)}>
        <Wall x0={-300} x1={2700} y0={-200} y1={2250} base="#C8B08A" motif="#A88E68" kind="planks" T={T} uid="lab67" />
        <Window x={1520} y={560} w={520} h={900} uid="lab67w" T={T} shaft={1} curtain="#7A6A4A">
          <RiverView w={520} h={900} fs={fs} />
        </Window>
        {/* shelves of jars */}
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <rect x={160} y={760 + r * 300} width={760} height={22} fill={T("#6A4A30")} stroke={INK} strokeWidth={2} />
            {Array.from({ length: 7 }, (_, i) => (
              <g key={i} transform={`translate(${210 + i * 100},${760 + r * 300})`}>
                <path d={`M-30,0 L-30,${-110 - (i % 3) * 20} Q-30,${-130 - (i % 3) * 20} -12,${-134 - (i % 3) * 20} L12,${-134 - (i % 3) * 20} Q30,${-130 - (i % 3) * 20} 30,${-110 - (i % 3) * 20} L30,0 Z`} fill={T(["#C9962E", "#3F6B4F", "#2F4D73", "#8A6A3E", "#E3C46E", "#6E5A8A", "#B9623A"][(i + r) % 7])} opacity={0.85} stroke={INK} strokeWidth={1.8} />
                <rect x={-20} y={-60} width={40} height={24} fill={T("#EFE6D2")} />
              </g>
            ))}
          </g>
        ))}
        <Floor x0={-300} x1={2700} y0={2250} y1={3800} c="#8A6A48" kind="planks" T={T} />
      </g>
      {/* Alfred at his bench */}
      <Figure x={AX} y={AY} s={AS} look={LOOKS.alfred34} wear={WEARS.alfredLab} pose={pose} hold={holdUp ? { el: <g transform="rotate(90) scale(1.2)"><Dynamite /></g> } : raise > 0 ? { el: <g transform="scale(1.4)"><Dynamite w={1} /><g transform="translate(-26,6)"><Dynamite /></g><g transform="translate(26,6)"><Dynamite /></g><rect x={-46} y={-8} width={92} height={14} fill="#5A3A28" /></g>, upright: true } : undefined} />
      <LabBench x={AX + 100} y={BENCH_Y} w={1200} T={T} fs={fs} set="powder" />
      {/* the bowl he kneads in */}
      <g transform={`translate(${AX + 180},${BENCH_TOP})`}>
        <path d="M-120,-60 Q-120,30 0,30 Q120,30 120,-60 Z" fill={T("#8A7A66")} stroke={INK} strokeWidth={2.6} />
        <ellipse cx={0} cy={-60} rx={120} ry={22} fill={T("#C9BFA6")} stroke={INK} strokeWidth={2.4} />
        <ellipse cx={0} cy={-62} rx={96} ry={14} fill={T("#B9AC8E")} />
      </g>
      {/* hands in the bowl while he kneads */}
      {kneading ? (
        <g>
          {[-50, 50].map((dx, i) => (
            <ellipse key={i} cx={AX + 180 + dx + (knead ? 10 : -10) * (i ? 1 : -1)} cy={BENCH_TOP - 70 + (knead === i ? 6 : 0)} rx={30} ry={24} fill={T("#E2B48E")} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      ) : null}
      {/* the dropped stick, and the little puff of nothing */}
      {dropped && raise === 0 ? (
        <g>
          <g transform={`translate(${stick[0]},${stick[1]}) rotate(${80 + 40 * fall}) scale(1.2)`}>
            <Dynamite />
          </g>
          <Smoke x={stick[0]} y={BENCH_TOP - 20} t={dropT - 6} n={4} seed={13} color="#E8E0CC" rise={1} spread={120} life={20} o={0.6} k={0.4} />
        </g>
      ) : null}
      {/* the patent, with its seal */}
      {doc > 0 ? (
        <g transform={`translate(${AX + 560 + 300 * (1 - doc)},${BENCH_TOP - 30}) scale(1.5,0.8) rotate(-3)`}>
          <Letter w={260} h={180} lines={9} written={1} T={T} ink="#2A2A3A" />
          <text x={0} y={-62} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={30} fill={INK}>
            PATENT
          </text>
          {seal > 0 ? (
            <g transform={`translate(84,52) scale(${1.6 - 0.6 * seal})`} opacity={seal}>
              <circle r={30} fill="#3E2A1E" stroke={INK} strokeWidth={2} />
              <circle r={20} fill="none" stroke="#6A4A3A" strokeWidth={3} />
            </g>
          ) : null}
        </g>
      ) : null}
      {/* the nearest plane: a crate of cartridges and a rack of test tubes */}
      <g transform={depthT(box, L_REF, 1.22)}>
        {/* sacks of kieselguhr and crates of cartridges on the floor, in front of the bench */}
        {[[620, 2930], [820, 3000]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x},${y}) scale(${1.5 + i * 0.2})`}>
            <path d="M-80,0 L-90,-110 Q-60,-180 0,-176 Q60,-180 90,-110 L80,0 Z" fill={T("#D2C6AA")} stroke={INK} strokeWidth={2.4} />
            <path d="M-40,-168 Q0,-196 40,-168" fill="none" stroke={T("#8A7A60")} strokeWidth={6} />
            <text x={0} y={-60} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={20} fill={T("#5A4A3A")}>
              KIESELGUHR
            </text>
          </g>
        ))}
        <g transform="translate(1320,3010) scale(1.9) rotate(-3)">
          <Crate w={220} h={140} label="DYNAMITE" lid={1} />
        </g>
        <g transform="translate(1720,2980) scale(1.7) rotate(4)">
          <Crate w={200} h={120} label="DYNAMITE" />
        </g>
        <g transform="translate(2120,2900)">
          <rect x={-170} y={-40} width={340} height={40} fill={T("#6A4A30")} stroke={INK} strokeWidth={2.4} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${-120 + i * 80},-90) scale(1.6)`}>
              <TestTube liquid={["#E3C46E", "#C9BFA6", "#E3C46E", "#9E8A6A"][i]} level={0.5} T={T} />
            </g>
          ))}
        </g>
      </g>
      {void talk}
      {void A}
    </g>
  );
};

const lCamera = (f: number, cues: Record<string, number>): Box => {
  const patented = cueOr(cues, "patented", 44);
  const safer = cueOr(cues, "safer", 59);
  const dyn = cueOr(cues, "dynamite", 95);
  const head = anchors(AX, AY, AS, 1, {}).head;
  return plan(f, [
    [0, [600, 1500, 1700, 2500], 0],
    [2, [760, 1650, 1760, 2560], Math.max(8, patented - 10)],
    [patented - 6, [AX + 300, BENCH_TOP - 380, AX + 900, BENCH_TOP + 160], 8],
    [safer - 8, [AX - 420, 1620, AX + 640, 2520], 8],
    [dyn - 8, [head[0] - 420, head[1] - 380, head[0] + 420, head[1] + 520], 10],
  ]);
};

// ---- the empire, 1880s -------------------------------------------------------------------------------------------------
const E_REF: Box = [500, 900, 2200, 2700];
const WIN = { x: 260, y: 300, w: 1900, h: 1560 };
type Works = { x: number; y: number; k: number; flag: string };
// the countries where he had companies or factories (11 of them, simplified period flags)
const WORKS: Works[] = [
  { x: 230, y: 980, k: 0.9, flag: "SE" },
  { x: 560, y: 900, k: 0.7, flag: "NO" },
  { x: 900, y: 1010, k: 1.0, flag: "DE" },
  { x: 1240, y: 880, k: 0.65, flag: "AT" },
  { x: 1540, y: 960, k: 0.85, flag: "CH" },
  { x: 1780, y: 870, k: 0.6, flag: "IT" },
  { x: 380, y: 1260, k: 1.15, flag: "FR" },
  { x: 760, y: 1200, k: 0.95, flag: "ES" },
  { x: 1120, y: 1300, k: 1.2, flag: "GB" },
  { x: 1450, y: 1200, k: 0.9, flag: "PT" },
  { x: 1750, y: 1290, k: 1.1, flag: "US" },
];
const Flag: React.FC<{ c: string }> = ({ c }) => {
  const W2 = 90;
  const H2 = 60;
  const r = (x: number, y: number, w: number, h: number, f: string, k?: number) => <rect key={k ?? `${x}${y}${f}`} x={x} y={y} width={w} height={h} fill={f} />;
  const body: Record<string, React.ReactNode> = {
    SE: [r(0, 0, W2, H2, "#2F5E9E"), r(26, 0, 14, H2, "#E8C23A"), r(0, 23, W2, 14, "#E8C23A")],
    NO: [r(0, 0, W2, H2, "#B5303A"), r(22, 0, 22, H2, "#FFFFFF"), r(0, 19, W2, 22, "#FFFFFF"), r(28, 0, 10, H2, "#24387A"), r(0, 25, W2, 10, "#24387A")],
    DE: [r(0, 0, W2, 20, "#1A1A1A"), r(0, 20, W2, 20, "#FFFFFF"), r(0, 40, W2, 20, "#C8323A")],
    AT: [r(0, 0, W2, 20, "#C8323A"), r(0, 20, W2, 20, "#FFFFFF"), r(0, 40, W2, 20, "#C8323A")],
    CH: [r(0, 0, W2, H2, "#C8323A"), r(39, 14, 12, 32, "#FFFFFF"), r(29, 24, 32, 12, "#FFFFFF")],
    IT: [r(0, 0, 30, H2, "#2E8A4A"), r(30, 0, 30, H2, "#FFFFFF"), r(60, 0, 30, H2, "#C8323A")],
    FR: [r(0, 0, 30, H2, "#2A4A9A"), r(30, 0, 30, H2, "#FFFFFF"), r(60, 0, 30, H2, "#C8323A")],
    ES: [r(0, 0, W2, 15, "#C8323A"), r(0, 15, W2, 30, "#E8C23A"), r(0, 45, W2, 15, "#C8323A")],
    PT: [r(0, 0, 45, H2, "#2A4A9A"), r(45, 0, 45, H2, "#FFFFFF")],
    GB: [r(0, 0, W2, H2, "#24387A"), <path key="x" d="M0,0 L90,60 M90,0 L0,60" stroke="#FFFFFF" strokeWidth={12} />, r(38, 0, 14, H2, "#FFFFFF"), r(0, 23, W2, 14, "#FFFFFF"), r(41, 0, 8, H2, "#C8323A"), r(0, 26, W2, 8, "#C8323A")],
    US: [...Array.from({ length: 7 }, (_, i) => r(0, i * 8.6, W2, 4.3, "#C8323A", i)), r(0, 0, 40, 30, "#24387A")],
  };
  return (
    <g>
      <rect x={0} y={0} width={W2} height={H2} fill="#FFFFFF" />
      {body[c]}
      <rect x={0} y={0} width={W2} height={H2} fill="none" stroke={INK} strokeWidth={2.4} />
    </g>
  );
};
const Factory: React.FC<{ w: Works; t: number; fs: number }> = ({ w, t, fs }) => {
  // t: 0..1 as it rises (with a little overshoot)
  const s = t <= 0 ? 0 : t < 1 ? Math.sin(t * Math.PI * 0.6) / Math.sin(Math.PI * 0.6) : 1;
  if (s <= 0) return null;
  const wave = Math.sin(fs / 4 + w.x) * 6;
  return (
    <g transform={`translate(${w.x},${w.y}) scale(${w.k * s})`}>
      <ellipse cx={0} cy={4} rx={190} ry={14} fill="#3E5A3A" opacity={0.4} />
      <rect x={-170} y={-150} width={340} height={150} fill="#A8543A" stroke={INK} strokeWidth={3} />
      <path d="M-170,-150 L-120,-210 L-120,-150 L-60,-210 L-60,-150 L0,-210 L0,-150 L60,-210 L60,-150 L120,-210 L120,-150 L170,-150 Z" fill="#7A3A28" stroke={INK} strokeWidth={3} />
      {[-120, -40, 40, 120].map((x) => (
        <rect key={x} x={x - 20} y={-110} width={40} height={50} fill="#F3D88A" stroke={INK} strokeWidth={2} />
      ))}
      <rect x={130} y={-420} width={44} height={270} fill="#8A4A32" stroke={INK} strokeWidth={3} />
      <Smoke x={152} y={-430} t={fs + w.x / 10} n={5} seed={w.x} color="#D8D0C8" rise={3} spread={60} life={60} o={0.7} k={0.5} wind={1.5} />
      <line x1={-150} y1={-150} x2={-150} y2={-330} stroke={INK} strokeWidth={5} />
      <g transform={`translate(-150,-330) skewY(${wave * 0.5})`}>
        <Flag c={w.flag} />
      </g>
    </g>
  );
};

const Empire: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const T = tintOf(["#6B4A2A", 0.04]);
  const comp = cueOr(cues, "companies", 40);
  const twenty = cueOr(cues, "twenty", 66);
  const p355 = cueOr(cues, "patents355", 100);
  const rich = cueOr(cues, "rich", 22);
  const turn = ramp(fs, rich - 4, 8); // he turns from the window to us
  const pile = Math.max(0, Math.min(30, Math.floor((fs - p355) / 1.6)));
  const clerkT = fs - p355 + 30;
  const clerkX = 2700 - Math.min(Math.max(0, clerkT), 30) * 18;
  return (
    <g>
      <g transform={depthT(box, E_REF, 0.7)}>
        {/* the panorama through the great window */}
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="#C9DDE8" />
        <g transform={`translate(${WIN.x},${WIN.y})`}>
          <Clouds x0={0} x1={WIN.w} y0={80} y1={380} t={fs} n={4} seed={6} k={1} birds={3} />
          <path d={`M0,560 Q300,460 700,540 T1400,500 T${WIN.w},520 L${WIN.w},${WIN.h} L0,${WIN.h} Z`} fill="#93B07A" />
          <path d={`M0,780 Q500,700 1000,800 T${WIN.w},760 L${WIN.w},${WIN.h} L0,${WIN.h} Z`} fill="#7E9E66" />
          <path d={`M0,1100 Q600,1020 1200,1120 T${WIN.w},1060 L${WIN.w},1180 Q1200,1150 0,1200 Z`} fill="#6E92AA" />
          {WORKS.map((w, i) => (
            <Factory key={w.flag} w={w} t={(fs - comp - i * ((twenty + 8 - comp) / WORKS.length)) / 8} fs={fs} />
          ))}
        </g>
      </g>
      <g transform={depthT(box, E_REF, 0.85)}>
        {/* the room around the window: dark panelling, curtains */}
        <path d={`M-300,-200 L2700,-200 L2700,2250 L-300,2250 Z M${WIN.x},${WIN.y} L${WIN.x},${WIN.y + WIN.h} L${WIN.x + WIN.w},${WIN.y + WIN.h} L${WIN.x + WIN.w},${WIN.y} Z`} fill={T("#4A2E20")} fillRule="evenodd" />
        <rect x={WIN.x - 20} y={WIN.y - 20} width={WIN.w + 40} height={WIN.h + 40} fill="none" stroke={T("#C8A040")} strokeWidth={16} />
        {[1, 2, 3].map((i) => (
          <line key={i} x1={WIN.x + (WIN.w * i) / 4} y1={WIN.y} x2={WIN.x + (WIN.w * i) / 4} y2={WIN.y + WIN.h} stroke={T("#3A2418")} strokeWidth={14} />
        ))}
        <line x1={WIN.x} y1={WIN.y + 520} x2={WIN.x + WIN.w} y2={WIN.y + 520} stroke={T("#3A2418")} strokeWidth={14} />
        <path d={`M-300,-200 L360,-200 Q260,1000 380,2250 L-300,2250 Z`} fill={T("#5E1915")} stroke={INK} strokeWidth={3} />
        <path d={`M2700,-200 L2060,-200 Q2160,1000 2040,2250 L2700,2250 Z`} fill={T("#5E1915")} stroke={INK} strokeWidth={3} />
        <Floor x0={-300} x1={2700} y0={2250} y1={3800} c="#6A4028" T={T} rug={{ c: "#22304A", x0: 0, x1: 2400, y0: 2300, y1: 3150 }} />
      </g>
      {/* Alfred at the window, turning to us */}
      <Figure x={1250} y={2440} s={1.95} face={turn > 0.5 ? 1 : -1} look={{ ...LOOKS.alfred55 }} wear={WEARS.alfred} pose={{ turn: 0.1 + 0.7 * turn, aB: [20, 60], aF: [20, 60], smile: 0.35 * turn, brow: 0.2, eyes: blink(fs, 6) ? 0 : 1 }} />
      {/* the clerk brings the patents */}
      {clerkT > 0 ? (
        <Figure x={clerkX} y={2560} s={1.9} face={-1} look={{ ...extra(81, "man").look, hat: "none", glasses: true }} wear={{ style: "sack", coat: "#3A3631", trousers: "#2E2C2B", vest: "#4A3B2C", tie: "#1A1716" }} pose={merge(clerkT < 30 ? walk(fs, 1, 0) : {}, { aF: [70, 60], aB: [60, 60], lean: 4, mouth: clerkT > 30 ? talk(fs, p355, p355 + 40, 5) * 0.5 : 0 })} hold={{ el: <g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-60} y={-14 - i * 12} width={120} height={12} fill={i % 2 ? "#EFE6D2" : "#E3D7BC"} stroke={INK} strokeWidth={1.2} />)}</g>, upright: true }} />
      ) : null}
      {/* the desk and the growing pile of patents: the nearest plane */}
      <g transform={depthT(box, E_REF, 1.15)}>
        <path d="M1280,2600 L2500,2600 L2600,2720 L1180,2720 Z" fill={T("#6A3E24")} stroke={INK} strokeWidth={3} />
        <rect x={1180} y={2720} width={1420} height={1100} fill={T("#4E2C18")} stroke={INK} strokeWidth={3} />
        <rect x={1180} y={2720} width={1420} height={1100} fill="url(#shD)" opacity={0.5} />
        {Array.from({ length: pile }, (_, i) => (
          <rect key={i} x={1900 + rnd(7, i) * 20 - 10} y={2650 - i * 16} width={300} height={16} fill={i % 2 ? "#EFE6D2" : "#E3D7BC"} stroke={INK} strokeWidth={1.4} />
        ))}
        {/* a globe on its stand */}
        <g transform="translate(560,2900)">
          <path d="M-90,0 L90,0 L40,-40 L-40,-40 Z" fill={T("#5A3A28")} stroke={INK} strokeWidth={2.4} />
          <rect x={-10} y={-200} width={20} height={160} fill={T("#5A3A28")} />
          <circle cx={0} cy={-340} r={170} fill={T("#C9D8C0")} stroke={INK} strokeWidth={3} />
          <path d="M-120,-420 Q-60,-470 0,-430 Q40,-400 20,-360 Q-40,-330 -100,-360 Z M40,-300 Q100,-320 130,-260 Q90,-220 50,-250 Z" fill={T("#8AA070")} stroke={INK} strokeWidth={1.6} />
          <path d="M-175,-340 Q0,-300 175,-340" fill="none" stroke={T("#C8A040")} strokeWidth={8} />
          <circle cx={0} cy={-340} r={186} fill="none" stroke={T("#C8A040")} strokeWidth={10} strokeDasharray="300 900" />
        </g>
      </g>
    </g>
  );
};

const eCamera = (f: number, cues: Record<string, number>): Box => {
  const comp = cueOr(cues, "companies", 40);
  const p355 = cueOr(cues, "patents355", 100);
  return plan(f, [
    [0, [880, 1600, 1640, 2480], 0],
    [Math.max(1, comp - 8), [180, 260, 2240, 1950], 14],
    [p355 - 10, [1300, 1900, 2450, 2900], 12],
  ]);
};

export const lab: TableauScene = { world: WORLD, ground: "#C8B08A", camera: lCamera, Art: Lab, tags: (f, cues) => [{ name: "Alfred Nobel", role: "34, chemist", t: ramp(f, cueOr(cues, "alfred", 34), 8) * (1 - ramp(f, cueOr(cues, "patented", 44) + 10, 8)) }], paper: 0.1 };
export const empire: TableauScene = { world: WORLD, ground: "#4A2E20", camera: eCamera, Art: Empire, paper: 0.08 };
void Bookshelf;
