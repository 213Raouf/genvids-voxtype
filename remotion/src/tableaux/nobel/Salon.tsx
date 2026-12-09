// Bertha von Suttner's salon in Vienna, 1890s: pale striped paper, lace at the window over the roofs and a baroque dome,
// a green settee, tea.
//
// Variants:
//   talk    Bertha talks, her hand cutting the air; Alfred listens in the armchair with his cup, nods.
//           cues: bertha (name tag and the push onto her)
//   letter  the armchair is empty: she reads his letter (illegible hand), lowers it and smiles on "peace".
//           cues: fund, peace
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink, talk } from "../art";
import { Figure, LOOKS, WEARS, SIT, merge, anchors, type Pose } from "../rig";
import { Wall, Floor, Window, Bookshelf, Painting, Clock, tintOf } from "../kit/room";
import { Letter } from "../kit/props";
import { Smoke, Clouds } from "../kit/fx";
import { cueOr, plan, depthT } from "../kit";
import { SERIF } from "../../theme";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [380, 1500, 2020, 2860];
const BX = 820; // Bertha on the settee
const BY = 2640;
const BS = 1.95;
const AX = 1640; // Alfred in the armchair
const AY = 2640;
const AS = 1.95;
const TX = 1230; // the tea table

/** Vienna through the window: roofs, a green baroque dome, chimneys, a sky that moves. */
const ViennaView: React.FC<{ w: number; h: number; fs: number }> = ({ w, h, fs }) => (
  <g>
    <rect width={w} height={h} fill="#CFE2EA" />
    <Clouds x0={0} x1={w} y0={80} y1={h * 0.3} t={fs} n={3} seed={11} k={0.55} birds={2} />
    {/* the dome: copper green, a drum, a lantern */}
    <g transform={`translate(${w * 0.58},${h * 0.56})`}>
      <rect x={-90} y={-60} width={180} height={70} fill="#E6DCC8" stroke={INK} strokeWidth={1.6} />
      {[-60, -20, 20, 60].map((x) => (
        <rect key={x} x={x - 8} y={-48} width={16} height={36} fill="#9AA6AA" />
      ))}
      <path d="M-100,-60 Q-100,-190 0,-210 Q100,-190 100,-60 Z" fill="#7FA898" stroke={INK} strokeWidth={1.8} />
      <path d="M-50,-80 Q-46,-170 0,-198 M50,-80 Q46,-170 0,-198" fill="none" stroke="#5E8A78" strokeWidth={4} />
      <rect x={-14} y={-260} width={28} height={50} fill="#7FA898" stroke={INK} strokeWidth={1.4} />
      <path d="M0,-260 L0,-300" stroke={INK} strokeWidth={3} />
    </g>
    {/* roofs */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-30 + i * w * 0.27} y={h * (0.62 + (i % 2) * 0.05)} width={w * 0.3} height={h} fill={["#E8D6B8", "#DCC6A2", "#EAD9BE", "#D8C09C"][i]} stroke={INK} strokeWidth={1.2} />
        <path d={`M${-40 + i * w * 0.27},${h * (0.62 + (i % 2) * 0.05)} L${-10 + i * w * 0.27},${h * (0.54 + (i % 2) * 0.05)} L${w * 0.27 + i * w * 0.27},${h * (0.54 + (i % 2) * 0.05)} L${w * 0.3 + i * w * 0.27},${h * (0.62 + (i % 2) * 0.05)} Z`} fill={["#B0604A", "#8E9CA8", "#A8583E", "#7E8C98"][i]} stroke={INK} strokeWidth={1.2} />
        <rect x={i * w * 0.27 + 30} y={h * (0.47 + (i % 2) * 0.05)} width={18} height={h * 0.07} fill="#A0503A" stroke={INK} strokeWidth={1} />
        {[0, 1, 2].map((j) => (
          <rect key={j} x={i * w * 0.27 + 20 + j * 46} y={h * (0.7 + (i % 2) * 0.05)} width={22} height={40} fill="#5A6E7E" stroke={INK} strokeWidth={0.8} />
        ))}
      </g>
    ))}
    {/* a chimney's smoke */}
    <Smoke x={w * 0.27 + 39} y={h * 0.47} t={fs + 30} n={5} seed={5} color="#F2F2F2" rise={2.4} spread={40} life={60} o={0.6} k={0.3} wind={1.2} />
  </g>
);

/** Lace over the window glass (a net with a scalloped hem), swaying a little. */
const Lace: React.FC<{ x: number; y: number; w: number; h: number; fs: number }> = ({ x, y, w, h, fs }) => {
  const sway = Math.sin(fs / 14) * 10;
  return (
    <g opacity={0.5}>
      <defs>
        <pattern id="lace" width={26} height={26} patternUnits="userSpaceOnUse">
          <circle cx={13} cy={13} r={6} fill="none" stroke="#FFFFFF" strokeWidth={2} />
          <path d="M0,0 L26,26 M26,0 L0,26" stroke="#FFFFFF" strokeWidth={0.8} />
        </pattern>
      </defs>
      {[0, 1].map((i) => {
        const x0 = i ? x + w * 0.62 : x;
        const x1 = i ? x + w : x + w * 0.38;
        const bend = i ? -sway : sway;
        return <path key={i} d={`M${x0},${y} L${x1},${y} Q${x1 + bend},${y + h * 0.5} ${x1 + bend * 1.5},${y + h} Q${(x0 + x1) / 2},${y + h + 18} ${x0 + bend},${y + h} Z`} fill="url(#lace)" />;
      })}
    </g>
  );
};

/** A green settee seen from the front, the seat at y - 92 (a seated figure's pelvis). */
const Settee: React.FC<{ x: number; y: number; T: (c: string) => string }> = ({ x, y, T }) => (
  <g>
    <ellipse cx={x} cy={y + 6} rx={420} ry={24} fill="url(#gshadow)" />
    <path d={`M${x - 400},${y - 170} Q${x - 420},${y - 470} ${x - 200},${y - 480} Q${x},${y - 560} ${x + 200},${y - 480} Q${x + 420},${y - 470} ${x + 400},${y - 170} Z`} fill={T("#5E7A5A")} stroke={INK} strokeWidth={3} />
    <path d={`M${x - 330},${y - 200} Q${x - 340},${y - 420} ${x - 180},${y - 420} Q${x},${y - 490} ${x + 180},${y - 420} Q${x + 340},${y - 420} ${x + 330},${y - 200} Z`} fill={T("#6E8C68")} stroke={INK} strokeWidth={2} />
    {[-200, 0, 200].map((dx) => (
      <circle key={dx} cx={x + dx} cy={y - 330} r={7} fill={T("#C8A040")} stroke={INK} strokeWidth={1.2} />
    ))}
    <path d={`M${x - 430},${y - 200} L${x + 430},${y - 200} L${x + 420},${y - 120} L${x - 420},${y - 120} Z`} fill={T("#56704F")} stroke={INK} strokeWidth={2.6} />
    <rect x={x - 430} y={y - 128} width={860} height={40} fill={T("#5A3A28")} stroke={INK} strokeWidth={2.4} />
    {[-400, 400].map((dx) => (
      <path key={dx} d={`M${x + dx - 14},${y - 90} L${x + dx - 8},${y} L${x + dx + 8},${y} L${x + dx + 14},${y - 90} Z`} fill={T("#5A3A28")} stroke={INK} strokeWidth={2} />
    ))}
    {/* the rolled arms */}
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M${x + s * 400},${y - 120} L${x + s * 400},${y - 300} Q${x + s * 470},${y - 330} ${x + s * 460},${y - 250} L${x + s * 440},${y - 120} Z`} fill={T("#5E7A5A")} stroke={INK} strokeWidth={2.6} />
        <circle cx={x + s * 428} cy={y - 292} r={26} fill={T("#6E8C68")} stroke={INK} strokeWidth={2} />
      </g>
    ))}
  </g>
);

/** A round tea table with a pot, cups and a plate of cakes; the pot steams. */
const TeaTable: React.FC<{ x: number; y: number; T: (c: string) => string; fs: number; cups: number }> = ({ x, y, T, fs, cups }) => (
  <g>
    <ellipse cx={x} cy={y + 4} rx={200} ry={16} fill="url(#gshadow)" />
    <path d={`M${x - 20},${y - 230} L${x - 30},${y - 30} Q${x - 120},${y - 10} ${x - 130},${y} L${x + 130},${y} Q${x + 120},${y - 10} ${x + 30},${y - 30} L${x + 20},${y - 230} Z`} fill={T("#5A3A28")} stroke={INK} strokeWidth={2.4} />
    <ellipse cx={x} cy={y - 240} rx={230} ry={36} fill={T("#6A4430")} stroke={INK} strokeWidth={2.6} />
    <path d={`M${x - 220},${y - 236} Q${x},${y - 180} ${x + 220},${y - 236} L${x + 200},${y - 200} Q${x},${y - 150} ${x - 200},${y - 200} Z`} fill={T("#F4EFE2")} stroke={INK} strokeWidth={1.6} />
    {/* teapot */}
    <g transform={`translate(${x - 70},${y - 250})`}>
      <path d="M-50,0 Q-62,-70 0,-76 Q62,-70 50,0 Z" fill={T("#F2EEE6")} stroke={INK} strokeWidth={2} />
      <path d="M-10,-60 L-6,-80 L6,-80 L10,-60" fill={T("#F2EEE6")} stroke={INK} strokeWidth={1.6} />
      <path d="M48,-30 Q80,-40 86,-70" fill="none" stroke={T("#F2EEE6")} strokeWidth={10} />
      <path d="M48,-30 Q80,-40 86,-70" fill="none" stroke={INK} strokeWidth={1.4} />
      <path d="M-50,-50 Q-80,-40 -50,-14" fill="none" stroke={INK} strokeWidth={6} />
      <path d="M-40,-40 Q0,-30 40,-40" fill="none" stroke={T("#5E7AA8")} strokeWidth={5} />
      <Smoke x={86} y={-76} t={fs + 40} n={5} seed={17} color="#FFFFFF" rise={2.6} spread={30} life={44} o={0.55} k={0.32} wind={0.4} />
    </g>
    {Array.from({ length: cups }, (_, i) => (
      <g key={i} transform={`translate(${x + 40 + i * 80},${y - 246})`}>
        <ellipse cx={0} cy={0} rx={34} ry={8} fill={T("#F2EEE6")} stroke={INK} strokeWidth={1.4} />
        <path d="M-20,-4 L-18,-30 L18,-30 L20,-4 Z" fill={T("#F2EEE6")} stroke={INK} strokeWidth={1.4} />
        <path d="M-18,-20 L18,-20" stroke={T("#5E7AA8")} strokeWidth={3} />
      </g>
    ))}
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const letter = v === "letter";
  const T = tintOf(["#E8C9A0", 0.05]);
  // talk: she speaks with her hand, he nods
  const bertha = cueOr(cues, "bertha", 27);
  const peace = cueOr(cues, "peace", 21);
  const fund = cueOr(cues, "fund", 14);
  const beat = Math.floor(fs / 10) % 3; // her hand on twos, a new gesture every 10 frames
  const bPose: Pose = letter
    ? (() => {
        const up = ramp(fs, peace - 2, 6);
        return merge(SIT, {
          aF: [64 - 20 * up, 70 - 10 * up] as [number, number],
          aB: [40, 60] as [number, number],
          head: 14 * (1 - up) - 6 * up,
          turn: 0.35 + 0.45 * up,
          pupil: up > 0 ? 0 : 0.8,
          brow: 0.2 + 0.7 * ramp(fs, fund, 6) * (1 - up) + 0.5 * up,
          eyes: blink(fs, 2) ? 0 : 1 + 0.2 * up,
          smile: 0.15 + 0.85 * up,
          mouth: up > 0 && up < 1 ? 0.2 : 0,
        });
      })()
    : merge(SIT, {
        aF: ([[70, 50], [95, 30], [60, 70]] as [number, number][])[beat],
        aB: [30, 70] as [number, number],
        lean: 6 + beat * 2,
        head: -2,
        turn: 0.3,
        mouth: talk(fs, 0, 200, 3),
        brow: beat === 1 ? 0.6 : 0.2,
        smile: 0.25,
        eyes: blink(fs, 3) ? 0 : 1.1,
        handF: beat === 1 ? "point" : "open",
      });
  const nod = Math.sin(fs / 6) > 0.6 ? 8 : 0;
  const sip = !letter && fs >= bertha + 4 && fs < bertha + 20; // he sips while she goes on
  const aPose: Pose = merge(SIT, {
    aF: sip ? [118, 64] : [34, 92],
    aB: [24, 70] as [number, number],
    head: 4 + nod,
    turn: 0.25,
    smile: 0.35,
    brow: 0.3,
    pupil: 0.6,
    eyes: blink(fs, 7) ? 0 : 1,
  });
  return (
    <g>
      {/* the room: farthest plane */}
      <g transform={depthT(box, REF, 0.8)}>
        <Wall x0={-300} x1={2700} y0={-200} y1={2250} base="#EAD8C4" motif="#D6B8A0" kind="stripes" dado="#F2E8D8" dadoH={330} T={T} uid="salon" />
        <Window x={960} y={1000} w={560} h={880} uid="salonw" T={T} shaft={1} curtain="#8A4A50">
          <ViennaView w={560} h={880} fs={fs} />
        </Window>
        <Lace x={960} y={1000} w={560} h={880} fs={fs} />
        <Bookshelf x={60} y={2250} w={640} h={1320} T={T} seed={9} />
        <Painting x={1760} y={1180} w={440} h={320} kind="landscape" T={T} />
        <Clock x={1240} y={760} r={56} T={T} time={0.62} />
        {/* a console with a vase of roses under the painting */}
        <g transform="translate(1990,2250)">
          <rect x={-200} y={-300} width={400} height={30} fill={T("#6A4430")} stroke={INK} strokeWidth={2.4} />
          <path d="M-180,-270 L-170,0 M180,-270 L170,0" stroke={T("#5A3A28")} strokeWidth={12} />
          <path d="M-40,-300 Q-60,-360 -30,-420 L30,-420 Q60,-360 40,-300 Z" fill={T("#E8E2D6")} stroke={INK} strokeWidth={2} />
          {[[-60, -470], [-10, -500], [40, -480], [-30, -440], [20, -450], [70, -440]].map(([x, y], i) => (
            <g key={i}>
              <path d={`M0,-420 L${x},${y}`} stroke={T("#4A6A3A")} strokeWidth={4} />
              <circle cx={x} cy={y} r={22} fill={T(i % 2 ? "#C8505A" : "#E8A0A0")} stroke={INK} strokeWidth={1.6} />
            </g>
          ))}
        </g>
        <Floor x0={-300} x1={2700} y0={2250} y1={3700} c="#9A6A44" kind="parquet" T={T} rug={{ c: "#6A2A30", x0: 180, x1: 2220, y0: 2330, y1: 3150 }} />
      </g>
      {/* the settee, Bertha, the tea table, the armchair and Alfred */}
      <Settee x={BX - 40} y={BY} T={T} />
      <Figure x={BX} y={BY} s={BS} look={LOOKS.bertha} wear={WEARS.bertha} pose={bPose} shadow={0} hold={letter ? { el: <g transform="translate(18,-70) rotate(-6)"><Letter w={120} h={160} lines={12} written={1} T={T} ink="#2A2A4A" sign={1} /></g>, upright: true } : undefined} />
      <TeaTable x={TX} y={AY + 60} T={T} fs={fs} cups={letter ? 1 : 2} />
      <g transform={`translate(${AX + 30},${AY}) scale(2.3)`}>
        <ellipse cx={0} cy={4} rx={120} ry={10} fill="url(#gshadow)" />
        <path d="M-70,-110 Q-96,-260 -10,-280 Q60,-286 74,-240 L64,-110 Z" fill={T("#8A4A50")} stroke={INK} strokeWidth={2.2} />
        <path d="M-90,-120 L80,-120 L76,-80 L-86,-80 Z" fill={T("#7A3E44")} stroke={INK} strokeWidth={2} />
        <path d="M-84,-80 L-78,0 M72,-80 L66,0" stroke={T("#5A3A28")} strokeWidth={9} strokeLinecap="round" />
        <path d="M-96,-150 Q-110,-180 -80,-184 L-70,-120 Z M90,-150 Q104,-180 76,-184 L66,-120 Z" fill={T("#7A3E44")} stroke={INK} strokeWidth={2} />
      </g>
      {letter ? null : (
        <Figure
          x={AX}
          y={AY}
          s={AS}
          face={-1}
          look={LOOKS.alfred62}
          wear={WEARS.alfred}
          pose={aPose}
          shadow={0}
          hold={{ el: <g transform="translate(0,-6)"><ellipse cx={0} cy={0} rx={22} ry={6} fill="#F2EEE6" stroke={INK} strokeWidth={1.4} /><path d="M-14,-4 L-12,-24 L12,-24 L14,-4 Z" fill="#F2EEE6" stroke={INK} strokeWidth={1.4} /></g>, upright: true }}
        />
      )}
      {/* a pouf with her embroidery basket, between us and them */}
      <g transform={depthT(box, REF, 1.08)}>
        <g transform="translate(1180,3150)">
          <ellipse cx={0} cy={6} rx={190} ry={18} fill="url(#gshadow)" />
          <path d="M-170,0 Q-190,-120 -150,-150 Q0,-190 150,-150 Q190,-120 170,0 Z" fill={T("#C9A04A")} stroke={INK} strokeWidth={2.4} />
          <path d="M-150,-150 Q0,-110 150,-150" fill="none" stroke={T("#8A6A2A")} strokeWidth={4} />
          {[-110, -40, 40, 110].map((x) => (
            <path key={x} d={`M${x},-140 Q${x * 1.1},-70 ${x * 1.05},-4`} fill="none" stroke={T("#A8823A")} strokeWidth={3} />
          ))}
          <g transform="translate(30,-160)">
            <path d="M-90,0 Q-96,-70 -80,-80 L80,-80 Q96,-70 90,0 Z" fill={T("#B88A56")} stroke={INK} strokeWidth={2} />
            <path d="M-80,-80 Q0,-190 80,-80" fill="none" stroke={T("#8A6A3E")} strokeWidth={8} />
            {[[-40, -90, "#5E7AA8"], [10, -96, "#C8505A"], [52, -86, "#E3C46E"]].map(([x, y, c], i) => (
              <circle key={i} cx={x as number} cy={y as number} r={24} fill={T(c as string)} stroke={INK} strokeWidth={1.6} />
            ))}
            <path d="M-50,-96 Q-120,-40 -160,40" fill="none" stroke={T("#5E7AA8")} strokeWidth={3} />
          </g>
        </g>
      </g>
      {/* the nearest plane: a fern on its stand, her book on a stool */}
      <g transform={depthT(box, REF, 1.18)}>
        <g transform="translate(470,3440) scale(1.25)">
          <path d="M-60,0 L-80,-200 L80,-200 L60,0 Z" fill={T("#6A4430")} stroke={INK} strokeWidth={2.6} />
          <path d="M-90,-200 L90,-200 L80,-240 L-80,-240 Z" fill={T("#B88A56")} stroke={INK} strokeWidth={2.4} />
          {[-80, -50, -20, 10, 40, 70, 100].map((a, i) => (
            <path key={i} d={`M0,-240 Q${Math.sin((a * Math.PI) / 180) * 160},${-420 - (i % 2) * 40} ${Math.sin((a * Math.PI) / 180) * 300},${-300 + Math.abs(a) * 1.6}`} fill="none" stroke={T(i % 2 ? "#4E7A44" : "#5E8A50")} strokeWidth={16} strokeLinecap="round" />
          ))}
        </g>
        <g transform="translate(1960,3440) scale(1.25)">
          <rect x={-150} y={-190} width={300} height={36} fill={T("#6A4430")} stroke={INK} strokeWidth={2.4} />
          <path d="M-130,-154 L-120,0 M130,-154 L120,0" stroke={T("#5A3A28")} strokeWidth={14} strokeLinecap="round" />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i * 14 - 10},${-190 - i * 46}) rotate(${i ? -4 : 3})`}>
              <rect x={-110} y={-46} width={220} height={46} fill={T(i ? "#22304A" : "#6A2A30")} stroke={INK} strokeWidth={2} />
              <rect x={-110} y={-46} width={220} height={8} fill={T("#EFE6D2")} opacity={0.6} />
              {i ? (
                <text x={0} y={-14} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontStyle="italic" fontSize={22} fill={T("#E3C46E")}>
                  Die Waffen nieder!
                </text>
              ) : null}
            </g>
          ))}
        </g>
      </g>
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  const bHead = anchors(BX, BY, BS, 1, SIT).head;
  if (v === "letter") {
    const peace = cueOr(cues, "peace", 21);
    return plan(f, [
      [0, [BX - 440, BY - 840, BX + 580, BY + 60], 0],
      [peace - 4, [bHead[0] - 300, bHead[1] - 240, bHead[0] + 360, bHead[1] + 380], 10],
    ]);
  }
  const bertha = cueOr(cues, "bertha", 27);
  return plan(f, [
    [0, [700, 1800, 1760, 2650], 0],
    [Math.max(2, bertha - 6), [bHead[0] - 380, bHead[1] - 280, bHead[0] + 420, bHead[1] + 470], 12],
  ]);
};

const tags = (f: number, cues: Record<string, number>, v: string) =>
  v === "letter" ? [] : [{ name: "Bertha von Suttner", role: "writer, peace campaigner", t: ramp(f, cueOr(cues, "bertha", 27), 8) }];

export const salon: TableauScene = { world: WORLD, ground: "#EAD8C4", camera, Art, tags, paper: 0.08 };
