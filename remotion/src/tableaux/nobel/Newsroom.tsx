// The newsroom of Le Figaro, 1888: type cases and compositors at the back, a press turning, gas light; in front the
// editor makes up the page with two studio portraits in his hands, Ludvig's and Alfred's.
//
// Variants:
//   mix   he looks from one portrait to the other and lays ALFRED's on the page (a carmine arrow: the swap).
//         cues: mixed (the swap), up (he pastes it down)
//   swap  the same page later: a carmine cross lands on Alfred's portrait (the wrong brother).
//         cues: wrong
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, extra, anchors, type Pose } from "../rig";
import { Wall, Floor, Clock, tintOf } from "../kit/room";
import { Photo, Print } from "../kit/props";
import { cueOr, plan, depthT } from "../kit";
import { SERIF } from "../../theme";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [500, 1500, 1900, 2800];
const RED = "#B91C1C";
const EX = 980; // the editor
const EY = 2640;
const ES = 2.0;
const PAGE = { x: 1560, y: 2330, w: 520, h: 300 }; // the page proof on his desk (centre, foreshortened)
const PS = 1.9; // portraits' scale

/** A type case on its stand: rows of little compartments with lead letters. */
const TypeCase: React.FC<{ x: number; y: number; T: (c: string) => string }> = ({ x, y, T }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-160,0 L-150,-380 L150,-380 L160,0" fill="none" stroke={T("#4A3020")} strokeWidth={14} />
    <path d="M-190,-380 L190,-380 L170,-560 L-170,-560 Z" fill={T("#7A5232")} stroke={INK} strokeWidth={2.4} />
    {Array.from({ length: 4 }, (_, r) => (
      <path key={r} d={`M${-185 + r * 5},${-400 - r * 40} L${185 - r * 5},${-400 - r * 40}`} stroke={T("#3A2418")} strokeWidth={3} />
    ))}
    {Array.from({ length: 9 }, (_, c) => (
      <path key={c} d={`M${-150 + c * 38},-380 L${-140 + c * 35},-560`} stroke={T("#3A2418")} strokeWidth={2} />
    ))}
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const swap = v === "swap";
  const T = tintOf(["#5A4020", 0.1]);
  const mixed = cueOr(cues, "mixed", 14);
  const up = cueOr(cues, "up", 25);
  const wrong = cueOr(cues, "wrong", 12);
  const lay = swap ? 1 : ramp(fs, mixed, 6); // Alfred's portrait goes down onto the page
  const paste = swap ? 1 : ramp(fs, up, 4);
  const glance = swap ? 0 : Math.floor(fs / 7) % 2; // he looks from one portrait to the other
  const pose: Pose = {
    aF: [lay > 0 ? 95 - 40 * lay : 95, lay > 0 ? 30 + 40 * lay : 30],
    aB: [78, 56],
    head: 10 + 6 * lay,
    lean: 6 + 8 * lay,
    pupil: glance ? 0.9 : 0.2,
    brow: swap ? -0.6 : 0.5 * (1 - lay),
    mouth: swap ? 0 : 0.15,
    eyes: blink(fs, 5) ? 0 : 1,
    turn: 0.2,
  };
  const A = anchors(EX, EY, ES, 1, pose);
  // the portraits: Ludvig's stays in his back hand; Alfred's goes from his front hand down to the page
  const ludvigAt: [number, number] = [A.handB[0], A.handB[1] - 60 * PS];
  const alfredHand: [number, number] = [A.handF[0] + 10, A.handF[1] - 60 * PS];
  const alfredPage: [number, number] = [PAGE.x + 130, PAGE.y - 70];
  const aAt: [number, number] = [alfredHand[0] + (alfredPage[0] - alfredHand[0]) * lay, alfredHand[1] + (alfredPage[1] - alfredHand[1]) * lay];
  const pressTurn = fs * 6;
  return (
    <g>
      {/* the workshop at the back */}
      <g transform={depthT(box, REF, 0.78)}>
        <Wall x0={-300} x1={2700} y0={-200} y1={2150} base="#5E5A44" motif="#4E4A36" kind="planks" T={T} uid="news" />
        {/* posters and the clock */}
        {[260, 1700].map((x, i) => (
          <g key={i} transform={`translate(${x},${560 + i * 80}) rotate(${i ? 2 : -2})`}>
            <rect x={0} y={0} width={420} height={560} fill={T("#EFE6D2")} stroke={INK} strokeWidth={2.4} />
            <text x={210} y={92} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={66} fill={INK}>
              LE FIGARO
            </text>
            <rect x={30} y={118} width={360} height={6} fill={INK} />
            <Print x={36} y={160} w={348} n={20} gap={18} o={0.5} seed={i + 4} />
          </g>
        ))}
        <Clock x={1200} y={760} r={70} T={T} time={0.98} />
        {/* gas lamps on the wall */}
        {[700, 1200, 1700].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={1300} r={220} fill="url(#glowWarm)" opacity={0.7} />
            <path d={`M${x},1400 L${x},1330 M${x - 30},1330 L${x + 30},1330`} stroke={T("#3A3A3A")} strokeWidth={8} />
            <path d={`M${x - 26},1330 Q${x - 30},1270 ${x},1250 Q${x + 30},1270 ${x + 26},1330 Z`} fill="#FFF0C0" stroke={INK} strokeWidth={1.8} />
          </g>
        ))}
        <Floor x0={-300} x1={2700} y0={2150} y1={3800} c="#6A5440" kind="planks" T={T} />
        {/* compositors at their cases */}
        {[0, 1].map((i) => {
          const e = extra(70 + i, "worker");
          const pick = Math.floor((fs + i * 4) / 5) % 2;
          return (
            <g key={i}>
              <TypeCase x={300 + i * 520} y={2190} T={T} />
              <Figure x={300 + i * 520 - 30} y={2240} s={1.45} face={1} look={{ ...e.look, hat: "none" }} wear={{ ...e.wear, style: "apron", apron: "#E9E2D0", rolled: true }} pose={{ aF: [150 - pick * 12, 30], aB: [120, 40], head: -6, lean: 4 }} tint={["#5A4020", 0.22]} />
            </g>
          );
        })}
        {/* the press, its wheel turning */}
        <g transform="translate(2050,2200)">
          <rect x={-200} y={-520} width={300} height={520} fill={T("#2E2E30")} stroke={INK} strokeWidth={3} />
          <rect x={-240} y={-260} width={380} height={60} fill={T("#3E3E42")} stroke={INK} strokeWidth={2.4} />
          <g transform={`translate(160,-330) rotate(${pressTurn})`}>
            <circle r={200} fill="none" stroke={T("#3A3A3E")} strokeWidth={24} />
            {[0, 60, 120].map((a) => (
              <line key={a} x1={-200 * Math.cos((a * Math.PI) / 180)} y1={-200 * Math.sin((a * Math.PI) / 180)} x2={200 * Math.cos((a * Math.PI) / 180)} y2={200 * Math.sin((a * Math.PI) / 180)} stroke={T("#3A3A3E")} strokeWidth={14} />
            ))}
            <circle r={30} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
          </g>
        </g>
        <Figure x={2300} y={2260} s={1.45} face={-1} look={{ ...extra(73, "worker").look, hat: "cap" }} wear={{ ...extra(73, "worker").wear, rolled: true }} pose={{ aF: [100 + Math.sin(fs / 4) * 30, 40], aB: [90, 40], lean: 10 }} tint={["#5A4020", 0.22]} />
      </g>
      {/* the editor and his desk */}
      <Figure x={EX} y={EY} s={ES} face={1} look={{ ...extra(66, "gent").look, hat: "none", glasses: true }} wear={{ style: "shirt", coat: "#ECE5D4", shirt: "#ECE5D4", vest: "#3A2E2A", trousers: "#2E2C2B", tie: "#1A1716" }} pose={pose} />
      <g>
        <path d={`M1180,2260 L2050,2260 L2160,2440 L1100,2440 Z`} fill={T("#6A4028")} stroke={INK} strokeWidth={3} />
        <rect x={1100} y={2440} width={1060} height={1300} fill={T("#4E2C18")} stroke={INK} strokeWidth={3} />
        <rect x={1100} y={2440} width={1060} height={1300} fill="url(#shD)" opacity={0.5} />
        {/* the page proof */}
        <path d={`M${PAGE.x - PAGE.w / 2 + 30},${PAGE.y - PAGE.h / 2} L${PAGE.x + PAGE.w / 2 - 30},${PAGE.y - PAGE.h / 2} L${PAGE.x + PAGE.w / 2},${PAGE.y + PAGE.h / 2} L${PAGE.x - PAGE.w / 2},${PAGE.y + PAGE.h / 2} Z`} fill={T("#F2ECDD")} stroke={INK} strokeWidth={2} />
        <text x={PAGE.x - 40} y={PAGE.y - 100} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={40} fill={INK}>
          M. NOBEL
        </text>
        <rect x={PAGE.x - 200 * (1 - 0.1)} y={PAGE.y - 88} width={320} height={4} fill={INK} />
        <Print x={PAGE.x - 220} y={PAGE.y - 70} w={260} n={9} gap={20} o={0.5} seed={9} />
      </g>
      {/* the portraits */}
      <g transform={`translate(${ludvigAt[0]},${ludvigAt[1]}) scale(${PS}) rotate(-4)`}>
        <Photo who="ludvig" T={T} />
      </g>
      <g transform={`translate(${aAt[0]},${aAt[1]}) scale(${PS * (1 - 0.15 * lay)},${PS * (1 - 0.35 * lay)}) rotate(${4 - 4 * lay})`}>
        <Photo who="alfred" T={T} />
        {/* the paste-down: a little thump of dust */}
        {paste > 0 && paste < 1 ? <ellipse cx={0} cy={56} rx={70 * paste} ry={12 * paste} fill="none" stroke={INK} strokeWidth={2} opacity={1 - paste} /> : null}
        {swap ? (
          <g opacity={ramp(fs, wrong, 4)}>
            <path d="M-44,-52 L44,52 M44,-52 L-44,52" stroke={RED} strokeWidth={12} strokeLinecap="round" />
          </g>
        ) : null}
      </g>
      {/* the swap, in carmine: from Ludvig's portrait to Alfred's */}
      {!swap ? (
        <g opacity={ramp(fs, mixed - 2, 4) * (1 - ramp(fs, up + 10, 8))}>
          <path d={`M${ludvigAt[0] - 20},${ludvigAt[1] - 140} Q${(ludvigAt[0] + aAt[0]) / 2},${Math.min(ludvigAt[1], aAt[1]) - 330} ${aAt[0] + 10},${aAt[1] - 130}`} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeDasharray="10 22" />
          <path d={`M${aAt[0] + 10},${aAt[1] - 130} l-40,-40 M${aAt[0] + 10},${aAt[1] - 130} l-54,10`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </g>
      ) : null}
      {/* the nearest plane: paste pot, scissors and galleys at the desk's corner */}
      <g transform={depthT(box, REF, 1.2)}>
        <g transform="translate(2050,2420)">
          <path d="M-60,0 L-50,-110 L50,-110 L60,0 Z" fill={T("#D8C8A8")} stroke={INK} strokeWidth={2.4} />
          <path d="M10,-110 L60,-260" stroke={T("#8A6A3E")} strokeWidth={10} />
        </g>
        <g transform="translate(1280,2440) rotate(-20)">
          <circle cx={-30} cy={0} r={24} fill="none" stroke={T("#3A3A3A")} strokeWidth={8} />
          <circle cx={30} cy={0} r={24} fill="none" stroke={T("#3A3A3A")} strokeWidth={8} />
          <path d="M-14,-14 L80,-140 M14,-14 L-40,-150" stroke={T("#7A7A80")} strokeWidth={9} />
        </g>
      </g>
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "swap") {
    const wrong = cueOr(cues, "wrong", 12);
    return plan(f, [
      [0, [1050, 1750, 2050, 2560], 0],
      [Math.max(1, wrong - 8), [PAGE.x - 260, PAGE.y - 420, PAGE.x + 420, PAGE.y + 200], 10],
    ]);
  }
  const mixed = cueOr(cues, "mixed", 14);
  return plan(f, [
    [0, [800, 1700, 1800, 2560], 0],
    [2, [860, 1700, 1740, 2480], Math.max(6, mixed - 6)],
    [mixed + 4, [1000, 1700, 2000, 2560], 12],
  ]);
};

export const newsroom: TableauScene = { world: WORLD, ground: "#5E5A44", camera, Art, paper: 0.12 };
