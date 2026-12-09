// The room of the will: dark panelling, a fire, a window over grey Paris roofs, a long table with a green cloth.
//
// Variants:
//   club     Paris, 27 November 1895, at the Swedish-Norwegian Club: Alfred, 62, reads his will over, four witnesses
//            stand behind him; on "signed" the camera goes down to the page and his hand signs; on "will" the page
//            glows gold (the gold of the story starts here).     cues: paris, signed, will
//   dispute  after his death: relatives in mourning around the same table. "fight": one slams the table; "money": he
//            grabs the bag of kronor; "France": a French official with a tricolour cockade comes in; "block": he chains
//            and padlocks the strongbox.                         cues: fight, family, money, france, block
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink, talk } from "../art";
import { Figure, LOOKS, WEARS, SIT, extra, walk, merge, anchors, WALK_V, type Pose } from "../rig";
import { Wall, Floor, Window, Door, Painting, tintOf } from "../kit/room";
import { Letter, MoneyBag, Padlock } from "../kit/props";
import { Smoke } from "../kit/fx";
import { cueOr, plan, depthT, rnd, shakeAt } from "../kit";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [300, 1300, 2100, 3100];
const AX = 1200; // Alfred, seated behind the table
const AY = 2600;
const AS = 1.9;
const TOP_FAR = 2400;
const TOP_NEAR = 2540;
const DOC: [number, number] = [AX + 40, TOP_FAR + 66]; // the will on the table
const GOLD = "#D4AF37";
const BOX: [number, number] = [1800, TOP_FAR + 70]; // the strongbox, on the right end of the table (dispute)
const BACK_Y = 2530; // feet of the people standing behind the table (hidden by it)

/** Grey November roofs of Paris. */
const Roofs: React.FC<{ w: number; h: number; fs: number }> = ({ w, h, fs }) => (
  <g>
    <rect width={w} height={h} fill="#C9CED2" />
    <rect width={w} height={h * 0.4} fill="#B8C0C8" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${((fs * 0.8 + i * 170) % (w + 200)) - 100},${80 + i * 60} q60,-40 120,0 q50,-30 100,0 Z`} fill="#E4E6E8" opacity={0.8} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-20 + i * w * 0.28} y={h * (0.55 - (i % 2) * 0.05)} width={w * 0.32} height={h} fill={["#D8CCB4", "#CBBEA4", "#D2C4A8", "#C8B898"][i]} stroke={INK} strokeWidth={1.2} />
        <path d={`M${-30 + i * w * 0.28},${h * (0.55 - (i % 2) * 0.05)} L${-6 + i * w * 0.28},${h * (0.46 - (i % 2) * 0.05)} L${w * 0.28 + i * w * 0.28},${h * (0.46 - (i % 2) * 0.05)} L${w * 0.31 + i * w * 0.28},${h * (0.55 - (i % 2) * 0.05)} Z`} fill="#7E8A96" stroke={INK} strokeWidth={1.2} />
        <rect x={i * w * 0.28 + 24} y={h * (0.39 - (i % 2) * 0.05)} width={18} height={h * 0.07} fill="#A0604A" stroke={INK} strokeWidth={1} />
        <Smoke x={i * w * 0.28 + 33} y={h * (0.39 - (i % 2) * 0.05)} t={fs + i * 20} n={4} seed={i + 3} color="#EEEEEE" rise={2} spread={30} life={50} o={0.5} k={0.25} wind={1} />
        {[0, 1].map((j) => (
          <rect key={j} x={i * w * 0.28 + 20 + j * 56} y={h * (0.62 - (i % 2) * 0.05)} width={24} height={42} fill="#5A6470" stroke={INK} strokeWidth={0.8} />
        ))}
      </g>
    ))}
  </g>
);

/** Fireplace with its fire (flames on twos), a mirror above. */
const Fireplace: React.FC<{ x: number; y: number; T: (c: string) => string; fs: number; lit: number }> = ({ x, y, T, fs, lit }) => {
  const ph = Math.floor(fs / 2.5);
  return (
    <g>
      {lit > 0 ? <circle cx={x} cy={y - 140} r={520} fill="url(#glowFire)" opacity={0.35 * lit} /> : null}
      <rect x={x - 300} y={y - 520} width={600} height={520} fill={T("#E6DCC8")} stroke={INK} strokeWidth={2.6} />
      <rect x={x - 340} y={y - 560} width={680} height={50} fill={T("#D8CCB4")} stroke={INK} strokeWidth={2.4} />
      <path d={`M${x - 190},${y} L${x - 190},${y - 300} Q${x},${y - 400} ${x + 190},${y - 300} L${x + 190},${y} Z`} fill={T("#1A1410")} stroke={INK} strokeWidth={2.4} />
      {lit > 0 ? (
        <g>
          {[-90, -30, 30, 90].map((dx, i) => {
            const hgt = 110 + ((ph + i * 3) % 3) * 30;
            return <path key={i} d={`M${x + dx - 40},${y - 30} Q${x + dx - 30},${y - 30 - hgt * 0.6} ${x + dx + ((ph + i) % 2 ? 8 : -8)},${y - 30 - hgt} Q${x + dx + 30},${y - 30 - hgt * 0.5} ${x + dx + 40},${y - 30} Z`} fill={i % 2 ? "#F6B13A" : "#E0662A"} opacity={lit} />;
          })}
          {[-50, 10, 60].map((dx, i) => (
            <path key={i} d={`M${x + dx - 20},${y - 30} Q${x + dx},${y - 100 - ((ph + i) % 2) * 20} ${x + dx + 20},${y - 30} Z`} fill="#FFF0B0" opacity={lit} />
          ))}
        </g>
      ) : null}
      <rect x={x - 160} y={y - 40} width={320} height={30} rx={10} fill={T("#3A2A20")} stroke={INK} strokeWidth={2} />
      {/* the mirror over it */}
      <rect x={x - 220} y={y - 1180} width={440} height={580} rx={30} fill={T("#B8902E")} stroke={INK} strokeWidth={2.4} />
      <rect x={x - 196} y={y - 1156} width={392} height={532} rx={22} fill={T("#8A9AA4")} />
      <path d={`M${x - 150},${y - 1100} L${x - 40},${y - 1100} L${x - 170},${y - 700} Z`} fill="#FFFFFF" opacity={0.18} />
      {/* candlesticks on the mantel */}
      {[-240, 240].map((dx) => (
        <g key={dx} transform={`translate(${x + dx},${y - 560})`}>
          <rect x={-10} y={-120} width={20} height={120} fill={T(GOLD)} stroke={INK} strokeWidth={1.4} />
          <rect x={-7} y={-170} width={14} height={50} fill={T("#F4EFE2")} stroke={INK} strokeWidth={1.2} />
          <path d={`M0,-172 q-8,-16 0,${-28 - (ph % 2) * 6} q8,12 0,28 Z`} fill="#FFE7A8" stroke="#F2A03A" strokeWidth={1} />
        </g>
      ))}
    </g>
  );
};

/** The long table: green cloth top seen a little from above, the cloth falling to the floor in folds. */
const Table: React.FC<{ T: (c: string) => string }> = ({ T }) => (
  <g>
    <path d={`M300,${TOP_FAR} L2100,${TOP_FAR} L2500,${TOP_NEAR} L-100,${TOP_NEAR} Z`} fill={T("#3F5A45")} stroke={INK} strokeWidth={3} />
    <path d={`M300,${TOP_FAR} L2100,${TOP_FAR} L2500,${TOP_NEAR} L-100,${TOP_NEAR} Z`} fill="url(#shU)" opacity={0.3} />
    <path d={`M-100,${TOP_NEAR} L2500,${TOP_NEAR} L2540,3080 Q1200,3130 -140,3080 Z`} fill={T("#36503C")} stroke={INK} strokeWidth={3} />
    {Array.from({ length: 16 }, (_, i) => (
      <path key={i} d={`M${-60 + i * 170},${TOP_NEAR + 10} Q${-40 + i * 170},${TOP_NEAR + 260} ${-70 + i * 170},3090`} fill="none" stroke={T("#2A4030")} strokeWidth={5} />
    ))}
    <path d={`M-100,${TOP_NEAR} L2500,${TOP_NEAR} L2540,3080 Q1200,3130 -140,3080 Z`} fill="url(#shD)" opacity={0.45} />
    <path d={`M-100,${TOP_NEAR + 2} L2500,${TOP_NEAR + 2}`} stroke={T("#C9B98A")} strokeWidth={8} />
    {/* a fringe of gold tassels along the edge */}
    {Array.from({ length: 44 }, (_, i) => (
      <path key={i} d={`M${-80 + i * 60},${TOP_NEAR + 6} l-8,46 l16,0 Z`} fill={T("#B8902E")} stroke={INK} strokeWidth={1} />
    ))}
  </g>
);

/** The carved back of a club chair seen from behind (the nearest plane), its base at (x, y). */
const ChairBack: React.FC<{ x: number; y: number; k?: number; T: (c: string) => string }> = ({ x, y, k = 1, T }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <path d="M-170,0 L-180,-560 Q-170,-660 0,-680 Q170,-660 180,-560 L170,0 Z" fill={T("#4A2E20")} stroke={INK} strokeWidth={3} />
    <path d="M-130,-40 L-140,-540 Q-120,-610 0,-622 Q120,-610 140,-540 L130,-40 Z" fill={T("#6A1F1C")} stroke={INK} strokeWidth={2.4} />
    {[-80, 0, 80].map((dx) => [-460, -300, -140].map((dy) => <circle key={`${dx}${dy}`} cx={dx} cy={dy} r={7} fill={T("#C8A040")} stroke={INK} strokeWidth={1} />))}
    <path d="M-130,-40 L-140,-540 Q-120,-610 0,-622 Q120,-610 140,-540 L130,-40 Z" fill="url(#shR)" opacity={0.6} />
  </g>
);

/** A brass lamp hanging over the table, its glass globe lit. */
const HangingLamp: React.FC<{ x: number; y: number; T: (c: string) => string; fs: number; on: number }> = ({ x, y, T, fs, on }) => (
  <g>
    {on > 0 ? <circle cx={x} cy={y + 40} r={620} fill="url(#glowWarm)" opacity={0.5 * on * (0.95 + 0.05 * Math.sin(Math.floor(fs / 2.5)))} /> : null}
    <line x1={x} y1={-300} x2={x} y2={y - 120} stroke={T("#6A5020")} strokeWidth={8} />
    <path d={`M${x - 200},${y - 40} Q${x},${y - 160} ${x + 200},${y - 40} L${x + 170},${y - 20} Q${x},${y - 120} ${x - 170},${y - 20} Z`} fill={T("#C8A040")} stroke={INK} strokeWidth={2.4} />
    <ellipse cx={x} cy={y + 30} rx={90} ry={70} fill={on > 0 ? "#FFF0C8" : T("#E8E2D0")} stroke={INK} strokeWidth={2.4} opacity={0.95} />
    <path d={`M${x - 60},${y + 90} L${x + 60},${y + 90} L${x + 40},${y + 130} L${x - 40},${y + 130} Z`} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
    <path d={`M${x - 40},${y + 10} Q${x - 20},${y - 10} ${x},${y + 4}`} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
  </g>
);

/** The strongbox (iron, gold lettering-free), on its side table; a chain and the padlock when blocked. */
const Strongbox: React.FC<{ T: (c: string) => string; chain: number; shut: number }> = ({ T, chain, shut }) => (
  <g transform={`translate(${BOX[0]},${BOX[1]})`}>
    <ellipse cx={0} cy={4} rx={200} ry={16} fill="url(#gshadow)" />
    <rect x={-170} y={-260} width={340} height={260} rx={10} fill={T("#3A4048")} stroke={INK} strokeWidth={2.6} />
    <rect x={-150} y={-240} width={300} height={220} rx={6} fill="none" stroke={T("#5A626C")} strokeWidth={6} />
    <circle cx={0} cy={-130} r={38} fill={T("#5A626C")} stroke={INK} strokeWidth={2} />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <line key={a} x1={0} y1={-130} x2={Math.cos((a * Math.PI) / 180) * 34} y2={-130 + Math.sin((a * Math.PI) / 180) * 34} stroke={INK} strokeWidth={3} />
    ))}
    {chain > 0 ? (
      <g opacity={Math.min(1, chain * 2)}>
        {Array.from({ length: Math.round(12 * chain) }, (_, i) => (
          <ellipse key={i} cx={-180 + i * 32} cy={-120 + Math.sin(i * 0.9) * 6} rx={18} ry={10} fill="none" stroke={T("#9AA0A6")} strokeWidth={7} />
        ))}
        {chain >= 1 ? (
          <g transform="translate(0,-60)">
            <Padlock T={T} shut={shut} k={1.4} />
          </g>
        ) : null}
      </g>
    ) : null}
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const dispute = v === "dispute";
  const T = tintOf(dispute ? ["#2A2430", 0.12] : ["#6B4A2A", 0.04]);
  // club cues
  const signed = cueOr(cues, "signed", 94);
  const will = cueOr(cues, "will", 117);
  // dispute cues
  const fight = cueOr(cues, "fight", 8);
  const family = cueOr(cues, "family", 53);
  const money = cueOr(cues, "money", 80);
  const france = cueOr(cues, "france", 98);
  const block = cueOr(cues, "block", 118);

  const sign = dispute ? 1 : ramp(fs, signed - 4, 22);
  const glow = dispute ? 0.5 : ramp(fs, will - 2, 10);
  const room = (
    <g transform={depthT(box, REF, 0.8)}>
      <Wall x0={-300} x1={2700} y0={-200} y1={2250} base="#5E2A26" motif="#4A1E1C" kind="damask" dado="#4A2E20" dadoH={560} T={T} uid={`office${dispute ? "d" : "c"}`} />
      <Fireplace x={360} y={2250} T={T} fs={fs} lit={dispute ? 0.35 : 1} />
      <Window x={1740} y={820} w={460} h={820} uid={`officew${dispute ? "d" : "c"}`} T={T} curtain="#2F3A55">
        <Roofs w={460} h={820} fs={fs} />
      </Window>
      <Painting x={960} y={1060} w={480} h={360} kind={dispute ? "portrait" : "ship"} T={T} />
      {dispute ? <Door x={2080} y={2250} w={260} h={620} T={T} open={ramp(fs, france - 10, 8)} /> : null}
      <Floor x0={-300} x1={2700} y0={2250} y1={3700} c="#5A3A26" kind="parquet" T={T} />
    </g>
  );
  const lamp = (
    <g transform={depthT(box, REF, 0.9)}>
      <HangingLamp x={1200} y={760} T={T} fs={fs} on={dispute ? 0.6 : 1} />
    </g>
  );
  const near = (
    <g transform={depthT(box, REF, 1.16)}>
      <ChairBack x={420} y={3560} k={1.15} T={T} />
      <ChairBack x={1980} y={3560} k={1.15} T={T} />
      {dispute ? null : (
        <g transform="translate(1990,2900) rotate(-8)">
          <path d="M-90,0 L-70,-150 Q0,-170 70,-150 L90,0 Z" fill={T("#16161A")} stroke={INK} strokeWidth={2.4} />
          <ellipse cx={0} cy={0} rx={150} ry={26} fill={T("#16161A")} stroke={INK} strokeWidth={2.4} />
          <path d="M-74,-40 L74,-40" stroke={T("#3A3A40")} strokeWidth={14} />
        </g>
      )}
    </g>
  );

  if (!dispute) {
    // ---- 1895: the signature ----
    const lean = ramp(fs, signed - 12, 8); // the witnesses lean in to watch him sign
    const aPose: Pose = merge(SIT, { aF: [24, 0], aB: [14, 10], head: 18, turn: 0.55, pupil: 0.8, eyes: blink(fs, 5) ? 0 : 1, lean: 10 + 6 * lean, smile: 0.25 * glow });
    const witnesses = [640, 900, 1520, 1780].map((x, i) => {
      const e = extra(90 + i * 7, "gent");
      const facing: 1 | -1 = x < AX ? 1 : -1;
      const talking = i === 1 && fs < signed - 14;
      return (
        <Figure
          key={x}
          x={x}
          y={BACK_Y}
          s={1.72}
          face={facing}
          look={{ ...e.look, hat: "none" }}
          wear={{ ...e.wear, style: "frock" }}
          pose={{ lean: 6 + 16 * lean, head: 10 * lean + (i === 2 ? 4 : 0), turn: 0.35, mouth: talking ? talk(fs, 0, signed - 14, i + 2) * 0.6 : 0, smile: glow > 0 ? 0.5 : 0.1, brow: 0.3 * lean, eyes: blink(fs, i * 4 + 1) ? 0 : 1, aF: i === 0 ? [30, 90] : [10, 20], aB: [10, 30], pupil: 0.4 }}
          shadow={0}
        />
      );
    });
    return (
      <g>
        {room}
        {lamp}
        {witnesses}
        <Figure x={AX} y={AY} s={AS} look={LOOKS.alfred62} wear={WEARS.alfred} pose={aPose} shadow={0} />
        <Table T={T} />
        {/* the will, the inkwell, his signing hand */}
        {glow > 0 ? <circle cx={DOC[0]} cy={DOC[1]} r={260} fill="url(#glowWarm)" opacity={0.7 * glow} /> : null}
        <g transform={`translate(${DOC[0]},${DOC[1]}) scale(2.3,0.82)`}>
          <Letter w={240} h={170} lines={11} written={1} T={T} ink={glow > 0.5 ? "#5A4A1A" : "#2A2A3A"} sign={sign} />
          {glow > 0 ? <rect x={-122} y={-87} width={244} height={174} fill="none" stroke={GOLD} strokeWidth={4 * glow} /> : null}
        </g>
        <g transform={`translate(${AX - 420},${TOP_FAR + 80})`}>
          <rect x={-46} y={-56} width={92} height={56} rx={8} fill={T("#2A3440")} stroke={INK} strokeWidth={2} />
          <rect x={-30} y={-70} width={60} height={16} rx={4} fill={T(GOLD)} stroke={INK} strokeWidth={1.4} />
          <path d="M14,-66 L60,-160" stroke={T("#EDE6D6")} strokeWidth={5} />
        </g>
        {(() => {
          // his forearm comes over the table edge from his body; the hand follows the signature
          const sx = DOC[0] - 24 + 118 * sign;
          const sy = DOC[1] + 46 + (sign > 0 && sign < 1 ? Math.sin(fs * 1.3) * 5 : 0);
          const e: [number, number] = [AX + 40, TOP_FAR - 30];
          const w: [number, number] = [sx + 26, sy - 34];
          const ang = Math.atan2(w[1] - e[1], w[0] - e[0]);
          const nx = -Math.sin(ang) * 24;
          const ny = Math.cos(ang) * 24;
          return (
            <g>
              <path d={`M${e[0] + nx},${e[1] + ny} L${w[0] + nx * 0.8},${w[1] + ny * 0.8} L${w[0] - nx * 0.8},${w[1] - ny * 0.8} L${e[0] - nx},${e[1] - ny} Z`} fill={T("#2A2B30")} stroke={INK} strokeWidth={2.4} />
              <path d={`M${w[0] + nx * 0.85},${w[1] + ny * 0.85} L${w[0] - nx * 0.85},${w[1] - ny * 0.85}`} stroke={T("#F2EEE4")} strokeWidth={12} />
              <ellipse cx={sx + 10} cy={sy - 14} rx={26} ry={20} fill={T("#DBAB88")} stroke={INK} strokeWidth={2} />
              <path d={`M${sx},${sy} L${sx + 34},${sy - 64}`} stroke={T("#2A2420")} strokeWidth={7} strokeLinecap="round" />
              <path d={`M${sx},${sy} l-4,6`} stroke={INK} strokeWidth={3} />
            </g>
          );
        })()}
        {near}
      </g>
    );
  }

  // ---- the dispute ----
  const slam = fs >= fight && fs < fight + 8;
  const grab = ramp(fs, money - 3, 5);
  // the official comes in by the door at the back and walks behind the table to the strongbox, then locks it
  const offS = 1.8;
  const enter = france - 6;
  const v0 = WALK_V * offS * 0.9;
  const stopX = BOX[0] + 230;
  const ox = Math.max(stopX, 2230 - Math.max(0, fs - enter) * v0);
  const oWalking = fs >= enter && ox > stopX;
  const chain = ramp(fs, block - 10, 8);
  const shut = ramp(fs, block, 3);
  const oPose: Pose = merge(oWalking ? walk(fs, 0.9, 1) : { aF: [70 + 20 * chain, 20] as [number, number], aB: [50 + 20 * chain, 30] as [number, number] }, {
    turn: 0.3,
    brow: -0.2,
    smile: shut > 0 ? 0.25 : 0,
    eyes: blink(fs, 9) ? 0 : 1,
    lean: oWalking ? 3 : 12,
  });
  const gPose: Pose = merge(
    slam ? { aF: [40, 0] as [number, number], lean: 18, handF: "fist" as const } : { aF: [60 + 70 * grab, 20 - 30 * grab] as [number, number] },
    { turn: 0.25, brow: -1, smile: -0.6, mouth: slam ? 0.7 : talk(fs, money, money + 20, 8) * 0.6, eyes: 1.2, aB: [10, 20] },
  );
  const bagHand = anchors(1000, BACK_Y, 1.8, 1, { aF: [130, -10] }).handF;
  const air: [string, number] = ["#140C18", 0.15];
  return (
    <g>
      {room}
      {lamp}
      {/* a widow's veil, a nephew, a cousin: the heirs, in black */}
      <Figure x={560} y={BACK_Y} s={1.75} look={{ ...extra(120, "woman").look, hat: "ladies", hatColor: "#141014" }} wear={{ style: "dress", coat: "#1A161C", skirt: "#1A161C", trim: "#2A2430" }} pose={{ turn: 0.4, brow: -0.6, smile: -0.4, eyes: blink(fs, 2) ? 0 : 1, aF: [60, 70], aB: [20, 40], mouth: fs >= family && fs < money ? talk(fs, family, money, 4) * 0.7 : 0 }} tint={air} shadow={0} />
      <Figure x={780} y={BACK_Y} s={1.8} look={{ ...extra(131, "gent").look, hat: "none" }} wear={{ style: "frock", coat: "#141418", trousers: "#141418", vest: "#1E1E24", tie: "#0A0A0C" }} pose={{ turn: 0.3, brow: -0.8, smile: -0.5, mouth: talk(fs, fight, family + 10, 6) * 0.8, aF: fs >= fight && fs < family ? [100 + Math.sin(fs / 2) * 20, 20] : [30, 40], aB: [20, 30], handF: "point", eyes: blink(fs, 6) ? 0 : 1.2 }} tint={air} shadow={0} />
      <Figure x={1000} y={BACK_Y} s={1.8} look={{ ...extra(147, "gent").look, hat: "none", beard: "full" }} wear={{ style: "frock", coat: "#18161A", trousers: "#18161A", vest: "#222024", tie: "#0A0A0C" }} pose={gPose} hold={grab >= 1 ? { el: <g transform="translate(0,40) scale(0.55)"><MoneyBag T={T} label="Kr" /></g>, upright: true } : undefined} tint={air} shadow={0} />
      {/* the French official: frock coat, bowler, a tricolour cockade */}
      {fs >= enter ? <Figure x={ox} y={BACK_Y} s={offS} face={-1} look={{ ...extra(160, "gent").look, hat: "bowler", hatColor: "#1A1716", mous: "walrus", beard: "none" }} wear={{ style: "frock", coat: "#22242A", trousers: "#2A2A2E", vest: "#2E2E34", tie: "#1A1716" }} pose={oPose} shadow={0} /> : null}
      {fs >= enter
        ? (() => {
            const c = anchors(ox, BACK_Y, offS, -1, oPose).shF;
            return (
              <g transform={`translate(${c[0] - 6},${c[1] + 34})`}>
                <circle r={22} fill="#2A4A9A" stroke={INK} strokeWidth={1.6} />
                <circle r={14} fill="#FFFFFF" />
                <circle r={7} fill="#C8323A" />
              </g>
            );
          })()
        : null}
      <Table T={T} />
      {/* on the table: the will, the bag of money (until he grabs it), the papers that fly at the slam, the strongbox */}
      <g transform={`translate(${DOC[0]},${DOC[1]}) scale(2.3,0.82)`}>
        <Letter w={240} h={170} lines={11} written={1} T={T} ink="#5A4A1A" sign={1} />
        <rect x={-122} y={-87} width={244} height={174} fill="none" stroke={GOLD} strokeWidth={2} opacity={0.7} />
      </g>
      {grab < 1 ? (
        <g transform={`translate(${1330 + (bagHand[0] - 1330) * grab},${TOP_FAR + 90 + (bagHand[1] + 60 - TOP_FAR - 90) * grab})`}>
          <MoneyBag T={T} k={1.3} label="Kr" />
        </g>
      ) : null}
      {fs >= fight
        ? [0, 1, 2, 3].map((i) => {
            const t = Math.min(12, fs - fight);
            const x = 700 + i * 120 + t * (rnd(3, i) - 0.5) * 20;
            const y = TOP_FAR + 60 - Math.sin((t / 12) * Math.PI) * (60 + i * 20) + t * 2;
            return <rect key={i} x={x - 50} y={y - 30} width={100} height={60} fill={T("#EFE6D2")} stroke={INK} strokeWidth={1.4} transform={`rotate(${(rnd(5, i) - 0.5) * 40 + t * 3} ${x} ${y})`} />;
          })
        : null}
      <Strongbox T={T} chain={chain} shut={shut} />
      {near}
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "dispute") {
    const family = cueOr(cues, "family", 53);
    const money = cueOr(cues, "money", 80);
    const france = cueOr(cues, "france", 98);
    const block = cueOr(cues, "block", 118);
    return plan(f, [
      [0, [300, 1600, 1400, 2600], 0],
      [Math.max(2, family - 8), [340, 1700, 1400, 2700], 10],
      [money - 6, [600, 1800, 1500, 2700], 8],
      [france - 8, [1150, 1600, 2250, 2600], 10],
      [block - 10, [BOX[0] - 360, BOX[1] - 560, BOX[0] + 420, BOX[1] + 160], 8],
    ]);
  }
  const paris = cueOr(cues, "paris", 64);
  const signed = cueOr(cues, "signed", 94);
  const will = cueOr(cues, "will", 117);
  return plan(f, [
    [0, [650, 1600, 1750, 2600], 0],
    [Math.max(2, paris - 10), [640, 1650, 1760, 2750], 16],
    [signed - 8, [DOC[0] - 360, DOC[1] - 560, DOC[0] + 380, DOC[1] + 140], 8],
    [will - 2, [700, 1700, 1700, 2750], 14],
  ]);
};

export const office: TableauScene = {
  world: WORLD,
  ground: "#4A1E1C",
  camera,
  Art,
  shake: (f, cues, v) => (v === "dispute" ? shakeAt(f, cueOr(cues, "fight", 8), 16, 10) : [0, 0]),
  tags: (f, cues, v) => (v === "dispute" ? [] : [{ name: "Alfred Nobel", role: "62, signs his will", t: ramp(f, cueOr(cues, "paris", 64) - 8, 8) * (1 - ramp(f, cueOr(cues, "signed", 94) - 10, 6)) }]),
  paper: 0.08,
};
