// Cannes, 12 April 1888, dusk: Ludvig Nobel in his bed, a doctor at his side, a candle on the night table; the sea and
// the palms through the window. On "died" the candle goes out and the doctor bows his head.
//   cues: ludvig (name tag), died
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, LOOKS, extra, merge, SIT } from "../rig";
import { Wall, Floor, Window, Painting, Candle, tintOf } from "../kit/room";
import { cueOr, plan, depthT } from "../kit";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [300, 1500, 1900, 2800];
const BED_X = 420; // head of the bed
const BED_Y = 2600;
const LS = 2.0; // Ludvig's scale
const LX = BED_X + 716; // Ludvig's figure origin (his feet), lying: his head lands on the pillow
const LY = BED_Y - 395;

const SeaView: React.FC<{ w: number; h: number; fs: number }> = ({ w, h, fs }) => (
  <g>
    <defs>
      <linearGradient id="cannesSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5A5A8A" />
        <stop offset="0.55" stopColor="#E89A6A" />
        <stop offset="1" stopColor="#F4C88A" />
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill="url(#cannesSky)" />
    <circle cx={w * 0.62} cy={h * 0.56} r={44} fill="#FFE2A8" />
    <rect y={h * 0.6} width={w} height={h * 0.4} fill="#3E5A7A" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${(i * 140 + fs * 1.5) % w},${h * 0.66 + i * 40} l60,0`} stroke="#F4C88A" strokeWidth={4} opacity={0.7} />
    ))}
    {/* the Esterel hills and two palms */}
    <path d={`M0,${h * 0.6} Q${w * 0.2},${h * 0.48} ${w * 0.45},${h * 0.58} L${w * 0.45},${h * 0.6} Z`} fill="#4A3A5A" />
    {[w * 0.15, w * 0.85].map((px, i) => (
      <g key={i}>
        <path d={`M${px},${h} Q${px + 20},${h * 0.6} ${px - 10 + i * 20},${h * 0.32}`} fill="none" stroke="#2A2030" strokeWidth={14} />
        {[-60, -25, 10, 45, 80].map((a, j) => (
          <path key={j} d={`M${px - 10 + i * 20},${h * 0.32} q${Math.cos((a * Math.PI) / 180) * 60},${-30 + j * 6} ${Math.cos((a * Math.PI) / 180) * 120},${Math.abs(a) * 0.8}`} fill="none" stroke="#2A2030" strokeWidth={12} strokeLinecap="round" />
        ))}
      </g>
    ))}
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const died = cueOr(cues, "died", 31);
  const out = ramp(fs, died, 3);
  const dim = ramp(fs, died, 14);
  const air: [string, number] = ["#3A2A40", 0.1 + 0.2 * dim];
  const T = tintOf(["#3A2A40", 0.1 + 0.18 * dim]);
  const breath = fs < died ? Math.sin(fs / 7) * 0.5 + 0.5 : 0;
  const bow = ramp(fs, died + 3, 10);
  const cover = `M${BED_X + 300},${BED_Y - 470 - 14 * breath} Q${BED_X + 560},${BED_Y - 510 - 16 * breath} ${BED_X + 820},${BED_Y - 470} Q${BED_X + 1080},${BED_Y - 450} ${BED_X + 1300},${BED_Y - 440} L${BED_X + 1330},${BED_Y - 130} Q${BED_X + 760},${BED_Y - 90} ${BED_X + 260},${BED_Y - 140} Z`;
  return (
    <g>
      <g transform={depthT(box, REF, 0.82)}>
        <Wall x0={-300} x1={2700} y0={-200} y1={2150} base="#D8B8A0" motif="#C9A288" kind="stripes" dado="#E6D2B8" dadoH={480} T={T} uid="cannes" />
        <Window x={820} y={560} w={600} h={1160} uid="cannesw" T={T} curtain="#B88A6A">
          <SeaView w={600} h={1160} fs={fs} />
        </Window>
        <Painting x={1760} y={820} w={360} h={260} kind="landscape" T={T} />
        <Painting x={140} y={900} w={300} h={380} kind="portrait" T={T} />
        <Floor x0={-300} x1={2700} y0={2150} y1={3800} c="#9A6A44" kind="tiles" T={T} />
      </g>
      {/* the doctor, behind the bed: he times the pulse with his watch, then bows his head */}
      <Figure
        x={BED_X + 1080}
        y={BED_Y - 170}
        s={1.72}
        face={-1}
        look={{ ...extra(31, "gent").look, hat: "none", glasses: true, beard: "full", mous: "full" }}
        wear={{ style: "frock", coat: "#24242C", trousers: "#24242C", vest: "#2E2E36", tie: "#1A1716" }}
        pose={{ lean: 14 + 10 * bow, head: 8 + 20 * bow, aF: [60 - 40 * bow, 80 - 40 * bow], aB: [20, 30], eyes: bow > 0.5 ? 0.15 : 1, brow: -0.5, pupil: 0.6, turn: 0.15 }}
        hold={{ el: <g><circle r={16} fill="#C8A040" stroke={INK} strokeWidth={1.6} /><circle r={11} fill="#F4EFE2" /></g>, upright: true }}
        tint={air}
      />
      {/* the bed and Ludvig */}
      <g>
        <ellipse cx={BED_X + 660} cy={BED_Y + 10} rx={760} ry={40} fill="url(#gshadow)" />
        <path d={`M${BED_X - 120},${BED_Y} L${BED_X - 120},${BED_Y - 720} Q${BED_X - 60},${BED_Y - 840} ${BED_X + 40},${BED_Y - 780} L${BED_X + 40},${BED_Y} Z`} fill={T("#5A3A28")} stroke={INK} strokeWidth={3} />
        <rect x={BED_X - 90} y={BED_Y - 660} width={100} height={380} rx={30} fill="none" stroke={T("#3A2418")} strokeWidth={6} />
        <rect x={BED_X + 30} y={BED_Y - 330} width={1300} height={200} fill={T("#4A2E20")} stroke={INK} strokeWidth={3} />
        <path d={`M${BED_X + 30},${BED_Y - 360} Q${BED_X + 20},${BED_Y - 540} ${BED_X + 330},${BED_Y - 525} Q${BED_X + 370},${BED_Y - 440} ${BED_X + 340},${BED_Y - 350} Z`} fill={T("#F6F2E8")} stroke={INK} strokeWidth={2.4} />
        <g transform={`translate(${LX},${LY}) rotate(-90)`}>
          <Figure x={0} y={0} s={LS} look={LOOKS.ludvig} wear={{ style: "shirt", coat: "#F2EEE4", shirt: "#F2EEE4", trousers: "#E9E2D0" }} pose={{ eyes: fs < died ? (blink(fs, 3) ? 0 : 0.35) : 0, mouth: 0.12, turn: 0, head: -10, aF: [0, 0], aB: [0, 0] }} tint={air} shadow={0} />
        </g>
        <path d={cover} fill={T("#E9E2D0")} stroke={INK} strokeWidth={3} />
        <path d={cover} fill="url(#shD)" opacity={0.45} />
        <path d={`M${BED_X + 302},${BED_Y - 465} Q${BED_X + 350},${BED_Y - 300} ${BED_X + 320},${BED_Y - 150}`} fill="none" stroke={T("#C9B89A")} strokeWidth={6} />
        <path d={`M${BED_X + 1330},${BED_Y} L${BED_X + 1330},${BED_Y - 480} Q${BED_X + 1380},${BED_Y - 540} ${BED_X + 1450},${BED_Y - 490} L${BED_X + 1450},${BED_Y} Z`} fill={T("#5A3A28")} stroke={INK} strokeWidth={3} />
      </g>
      {/* night table, candle, bottles, and his wife on her chair: the nearest plane */}
      <g transform={depthT(box, REF, 1.18)}>
        <rect x={20} y={2560} width={430} height={560} fill={T("#5A3A28")} stroke={INK} strokeWidth={3} />
        <rect x={0} y={2530} width={470} height={40} fill={T("#6A4430")} stroke={INK} strokeWidth={3} />
        <rect x={60} y={2640} width={350} height={160} fill="none" stroke={T("#3A2418")} strokeWidth={5} />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${300 + i * 80},2530)`}>
            <path d={`M-22,0 L-22,${-90 - i * 30} Q-22,${-110 - i * 30} -8,${-116 - i * 30} L-8,${-140 - i * 30} L8,${-140 - i * 30} L8,${-116 - i * 30} Q22,${-110 - i * 30} 22,${-90 - i * 30} L22,0 Z`} fill={T(i ? "#3F5A7A" : "#7A4A2A")} opacity={0.9} stroke={INK} strokeWidth={2} />
            <rect x={-16} y={-70} width={32} height={26} fill={T("#EFE6D2")} />
          </g>
        ))}
        <Candle x={170} y={2530} k={1.9} lit={1 - out} smoke={fs >= died ? ramp(fs, died, 40) : 0} fs={fs} T={T} />
        <Figure
          x={1780}
          y={3080}
          s={2.3}
          face={-1}
          look={{ ...extra(58, "woman").look, hat: "none" }}
          wear={{ style: "dress", coat: "#1E1A22", skirt: "#1E1A22", trim: "#3A3440" }}
          pose={merge(SIT, { lean: 8 + 14 * bow, head: 10 + 20 * bow, aF: [24, 96], aB: [28, 92], eyes: 0.4 - 0.4 * bow, turn: 0.1 })}
          tint={["#140C18", 0.25 + 0.2 * dim]}
          shadow={0}
        />
      </g>
      <rect x={-300} y={-200} width={3000} height={4000} fill="#140C18" opacity={0.06 + 0.3 * dim} />
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const ludvig = cueOr(cues, "ludvig", 15);
  const died = cueOr(cues, "died", 31);
  return plan(f, [
    [0, [400, 1450, 1500, 2450], 0],
    [Math.max(1, ludvig - 10), [BED_X - 140, BED_Y - 820, BED_X + 700, BED_Y - 160], 14],
    [died - 4, [-60, 1950, 1060, 2860], 10],
  ]);
};

const tags = (f: number, cues: Record<string, number>) => [{ name: "Ludvig Nobel", role: "Alfred's elder brother", t: ramp(f, cueOr(cues, "ludvig", 15), 8) * (1 - ramp(f, cueOr(cues, "died", 31) + 20, 8)) }];

export const cannes: TableauScene = { world: WORLD, ground: "#C8C2A8", camera, Art, tags, paper: 0.12 };
