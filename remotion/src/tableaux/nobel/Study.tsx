// Alfred Nobel's study in Paris (avenue Malakoff): bookshelves, a window over the rooftops, his desk.
//
// Variants:
//   1888  morning. He reads Le Figaro, the paper up in front of his face; it drops on "still": he is alive, eyebrows
//         up, and on "alive" he looks at us.   cues: still, alive
//   1893  night, by the oil lamp: he writes a letter (to Bertha von Suttner, illegible handwriting); on "told" he
//         looks up from it, thinking.            cues: told
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, LOOKS, WEARS, SIT, merge, anchors, type Pose } from "../rig";
import { Wall, Floor, Window, Bookshelf, Painting, Clock, tintOf } from "../kit/room";
import { Figaro, Letter, OilLamp } from "../kit/props";
import { Smoke } from "../kit/fx";
import { cueOr, plan, depthT } from "../kit";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [650, 1560, 1750, 2760];
const AX = 1200; // Alfred, seated behind his desk
const AY = 2640;
const AS = 1.9;
const TOP_FAR = 2440; // the desk top: far edge (at his chest) and front edge (near us)
const TOP_NEAR = 2580;

/** His desk seen from the front and a little from above: a leather top, the front panels down to the bottom. */
const BigDesk: React.FC<{ T: (c: string) => string; night: boolean }> = ({ T }) => (
  <g>
    <path d={`M150,${TOP_FAR} L2250,${TOP_FAR} L2700,${TOP_NEAR} L-300,${TOP_NEAR} Z`} fill={T("#6A3E24")} stroke={INK} strokeWidth={3} />
    <path d={`M330,${TOP_FAR + 16} L2070,${TOP_FAR + 16} L2380,${TOP_NEAR - 18} L20,${TOP_NEAR - 18} Z`} fill={T("#2F4A36")} stroke={INK} strokeWidth={2} />
    <path d={`M330,${TOP_FAR + 16} L2070,${TOP_FAR + 16} L2380,${TOP_NEAR - 18} L20,${TOP_NEAR - 18} Z`} fill="url(#shU)" opacity={0.35} />
    <rect x={-300} y={TOP_NEAR} width={3000} height={40} fill={T("#7A4A2C")} stroke={INK} strokeWidth={3} />
    <rect x={-300} y={TOP_NEAR + 40} width={3000} height={1300} fill={T("#4E2C18")} stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-120 + i * 680} y={TOP_NEAR + 90} width={560} height={200} fill={T("#5A3420")} stroke={INK} strokeWidth={2.4} />
        <rect x={-96 + i * 680} y={TOP_NEAR + 112} width={512} height={156} fill="none" stroke={T("#3A2010")} strokeWidth={4} />
        <circle cx={160 + i * 680} cy={TOP_NEAR + 190} r={12} fill={T("#C8A040")} stroke={INK} strokeWidth={1.6} />
      </g>
    ))}
    <rect x={-300} y={TOP_NEAR + 40} width={3000} height={1300} fill="url(#shD)" opacity={0.5} />
  </g>
);

/** Paris rooftops through the window (window coordinates: 0..w, 0..h). */
const Roofs: React.FC<{ w: number; h: number; night: boolean }> = ({ w, h, night }) => {
  const zinc = night ? "#2A3350" : "#8E9CA8";
  const stone = night ? "#3A3A52" : "#D8C8A8";
  return (
    <g>
      <rect width={w} height={h} fill={night ? "#121A33" : "#CFE0EA"} />
      {night ? <circle cx={w * 0.7} cy={h * 0.2} r={46} fill="#F4EBC8" /> : <circle cx={w * 0.25} cy={h * 0.18} r={70} fill="#FFF6D8" opacity={0.8} />}
      {/* a far dome and the roofs */}
      <path d={`M${w * 0.55},${h * 0.52} Q${w * 0.62},${h * 0.36} ${w * 0.69},${h * 0.52} Z`} fill={night ? "#2E3656" : "#B8C0C4"} />
      <rect x={w * 0.615} y={h * 0.32} width={8} height={h * 0.06} fill={night ? "#2E3656" : "#B8C0C4"} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-20 + i * w * 0.3} y={h * (0.6 - (i % 2) * 0.06)} width={w * 0.34} height={h} fill={stone} stroke={INK} strokeWidth={1.4} />
          <path d={`M${-30 + i * w * 0.3},${h * (0.6 - (i % 2) * 0.06)} L${-10 + i * w * 0.3},${h * (0.5 - (i % 2) * 0.06)} L${w * 0.3 + i * w * 0.3},${h * (0.5 - (i % 2) * 0.06)} L${w * 0.33 + i * w * 0.3},${h * (0.6 - (i % 2) * 0.06)} Z`} fill={zinc} stroke={INK} strokeWidth={1.4} />
          {[0, 1].map((j) => (
            <g key={j}>
              <rect x={i * w * 0.3 + 20 + j * 60} y={h * (0.44 - (i % 2) * 0.06)} width={20} height={h * 0.07} fill={night ? "#3A2E3A" : "#B0604A"} stroke={INK} strokeWidth={1.2} />
              <rect x={i * w * 0.3 + 30 + j * 90} y={h * (0.66 - (i % 2) * 0.06)} width={26} height={44} fill={night ? (j + i) % 2 ? "#F3C470" : "#1A2038" : "#5A6E7E"} stroke={INK} strokeWidth={1} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
};

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const night = v === "1893";
  const T = tintOf(night ? ["#1B2440", 0.38] : undefined);
  const still = cueOr(cues, "still", 34);
  const alive = cueOr(cues, "alive", 43);
  const told = cueOr(cues, "told", 37);
  const drop = night ? 0 : ramp(fs, still - 2, 5);
  const look = night ? ramp(fs, told - 2, 6) : 0;
  const arms: Pose = { aF: [4, 8], aB: [8, 8] }; // down, hidden behind the paper and the desk
  const pose: Pose = night
    ? merge(SIT, arms, { head: 16 * (1 - look) - 4 * look, turn: 0.55 + 0.35 * look, pupil: look > 0 ? -0.2 : 0.7, brow: 0.35 * look, smile: 0.3 * look, eyes: blink(fs, 9) ? 0 : 1 })
    : merge(SIT, arms, {
        turn: 0.95,
        brow: drop > 0 ? 1 : 0,
        eyes: drop > 0 ? 1.4 : 1,
        mouth: drop > 0 ? 0.35 * (1 - ramp(fs, alive, 6)) : 0,
        smile: 0.45 * ramp(fs, alive, 6),
        pupil: fs >= alive ? 0 : 0.4,
        head: -4 * drop,
      });
  // the paper: up in front of his face, then laid flat on the desk on "still"
  const shake = drop === 0 ? Math.sin(Math.floor(fs / 2.5) * 1.7) * 2 : 0;
  const pBottom = TOP_FAR + 30 + 100 * drop;
  const pS = 0.98;
  const lamp = night ? 0.85 + 0.15 * Math.sin(Math.floor(fs / 2.5) * 2.3) : 0;
  // the pen on the letter (night): writes along the lines
  const line = Math.floor(fs / 10) % 5;
  const penX = AX - 150 + ((fs * 9) % 260);
  return (
    <g>
      {/* the room: farthest plane */}
      <g transform={depthT(box, REF, 0.8)}>
        <Wall x0={-300} x1={2700} y0={-200} y1={2330} base={night ? "#2C3A35" : "#4E6B52"} motif={night ? "#22302B" : "#3E5843"} kind="damask" dado="#5A3A28" dadoH={600} T={T} uid={`study${night ? "n" : "d"}`} />
        <Window x={1560} y={640} w={440} h={1000} uid={`studyw${night ? "n" : "d"}`} night={night} T={T} shaft={night ? 0 : 1} curtain="#6E1F1A">
          <Roofs w={440} h={1000} night={night} />
        </Window>
        <Bookshelf x={110} y={2330} w={720} h={1800} T={T} seed={4} />
        <Painting x={960} y={760} w={420} h={300} kind="sea" T={T} />
        <Clock x={1170} y={1300} r={54} T={T} time={night ? 0.95 : 0.36} />
        <Floor x0={-300} x1={2700} y0={2330} y1={3800} c="#7A4E30" T={T} />
      </g>
      {/* Alfred */}
      <Figure x={AX} y={AY} s={AS} look={night ? LOOKS.alfred62 : LOOKS.alfred55} wear={WEARS.alfred} pose={pose} tint={night ? ["#1B2440", 0.3] : undefined} shadow={0} />
      {/* the desk and what is on it: the nearest plane */}
      <g transform={depthT(box, REF, 1.08)}>
        <BigDesk T={T} night={night} />
        {night ? (
          <g>
            <g transform={`translate(${AX + 10},${TOP_FAR + 80}) scale(2.1,0.7)`}>
              <Letter w={240} h={150} lines={10} written={Math.min(1, 0.3 + fs / 160)} T={T} />
            </g>
            {/* his hand and the pen, writing */}
            <g transform={`translate(${penX},${TOP_FAR + 40 + line * 14})`}>
              <path d="M0,0 L40,-100" stroke="#2A2018" strokeWidth={6} strokeLinecap="round" />
              <path d="M36,-92 Q60,-136 48,-170 Q36,-122 31,-95 Z" fill="#EDE6D6" stroke={INK} strokeWidth={1.4} />
              {/* the sleeve, from the wrist up to his shoulder */}
              <path d={`M40,-40 Q${150 - (penX - AX) * 0.4},-40 ${AX + 30 - penX},${-120 - line * 14}`} fill="none" stroke={INK} strokeWidth={58} strokeLinecap="round" />
              <path d={`M40,-40 Q${150 - (penX - AX) * 0.4},-40 ${AX + 30 - penX},${-120 - line * 14}`} fill="none" stroke={T("#2A2B30")} strokeWidth={52} strokeLinecap="round" />
              <path d="M30,-56 L52,-20" stroke={T("#EDE6D6")} strokeWidth={10} />
              <ellipse cx={24} cy={-34} rx={26} ry={21} fill={T("#DBAB88")} stroke={INK} strokeWidth={1.8} />
            </g>
            <g transform={`translate(${AX - 560},${TOP_FAR + 60})`}>
              <OilLamp on={lamp} T={T} k={1.9} />
            </g>
          </g>
        ) : (
          <g>
            <g transform={`translate(${AX + 4},${pBottom}) rotate(${shake * 0.5}) scale(${pS},${pS * (1 - 0.72 * drop)})`}>
              <Figaro />
              {[-150, 150].map((hx, i) => (
                <ellipse key={i} cx={hx} cy={drop > 0.5 ? -30 : -250} rx={14} ry={18 / (1 - 0.72 * drop)} fill="#DDAE8A" stroke={INK} strokeWidth={1.6} />
              ))}
            </g>
            {/* coffee, steaming */}
            <g transform={`translate(${AX + 560},${TOP_FAR + 70})`}>
              <ellipse cx={0} cy={0} rx={70} ry={16} fill={T("#F4EFE2")} stroke={INK} strokeWidth={1.8} />
              <path d="M-40,-4 L-34,-70 L34,-70 L40,-4 Z" fill={T("#F4EFE2")} stroke={INK} strokeWidth={1.8} />
              <path d="M38,-54 Q70,-52 66,-30 Q62,-14 36,-18" fill="none" stroke={INK} strokeWidth={4} />
              <ellipse cx={0} cy={-70} rx={34} ry={8} fill="#4A2A18" stroke={INK} strokeWidth={1.4} />
              <Smoke x={0} y={-80} t={fs + 40} n={6} seed={7} color="#FFFFFF" rise={3} spread={30} life={50} o={0.55} k={0.4} />
            </g>
            <g transform={`translate(${AX - 560},${TOP_FAR + 50})`}>
              <OilLamp on={0} T={T} k={1.8} />
            </g>
          </g>
        )}
        {/* the inkwell and a pile of letters */}
        <g transform={`translate(${AX - 330},${TOP_FAR + 90})`}>
          <rect x={-40} y={-50} width={80} height={50} rx={7} fill={T("#2A3440")} stroke={INK} strokeWidth={1.8} />
          <path d="M10,-50 L70,-170" stroke={T("#EDE6D6")} strokeWidth={6} />
        </g>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={AX + 300 - i * 6} y={TOP_FAR + 100 - i * 14} width={170} height={14} fill={T(i % 2 ? "#EFE6D2" : "#E3D7BC")} stroke={INK} strokeWidth={1.2} />
        ))}
      </g>
      {night ? <rect x={-300} y={-200} width={3000} height={4000} fill="#0A0F22" opacity={0.18} /> : null}
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  const head = anchors(AX, AY, AS, 1, SIT).head;
  if (v === "1893") {
    const told = cueOr(cues, "told", 37);
    return plan(f, [
      [0, [740, 1760, 1660, 2700], 0],
      [4, [850, 2050, 1550, 2620], 22],
      [told - 6, [head[0] - 330, head[1] - 260, head[0] + 330, head[1] + 400], 12],
    ]);
  }
  const still = cueOr(cues, "still", 34);
  const alive = cueOr(cues, "alive", 43);
  return plan(f, [
    [0, [740, 1760, 1660, 2700], 0],
    [2, [800, 1820, 1600, 2700], Math.max(10, still - 4)],
    [still - 2, [head[0] - 340, head[1] - 260, head[0] + 340, head[1] + 420], 8],
    [alive, [head[0] - 240, head[1] - 200, head[0] + 240, head[1] + 300], 14],
  ]);
};

const tags = (f: number, cues: Record<string, number>, v: string) =>
  v === "1893" ? [] : [{ name: "Alfred Nobel", role: "alive, 15 April 1888", t: ramp(f, cueOr(cues, "alive", 43) + 4, 8) }];

export const study: TableauScene = { world: WORLD, ground: "#3E5843", camera, Art, tags, paper: 0.1 };
