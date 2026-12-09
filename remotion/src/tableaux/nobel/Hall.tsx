// A great hall seen from the back of the audience: a stage, chandeliers, rows of heads in front of us.
//
// Variants:
//   congress  a peace congress of the 1890s: bunting, an olive wreath with PAX; Bertha von Suttner speaks at the lectern,
//             the men of the bureau behind her; on "peace" she raises her hand and the hall applauds.
//             cues: thing (push onto her), peace
//   1901      Stockholm, 10 December 1901: blue drapes, four banners (physics, chemistry, medicine, literature) in gold;
//             a laureate in white tie walks to the presenter, receives his diploma on "handed" and bows; applause.
//             cues: first (he walks), handed, out
//   2026      the same hall today: spotlights, press flashes, a laureate in an evening gown receives diploma and medal on
//             "each", the medal glows on "twelve".   cues: turn, each, twelve
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink, talk } from "../art";
import { Figure, LOOKS, WEARS, SIT, Crowd, extra, walk, merge, anchors, WALK_V, type Pose } from "../rig";
import { Floor, tintOf } from "../kit/room";
import { Flashes, Motes } from "../kit/fx";
import { cueOr, plan, depthT, rnd } from "../kit";
import { SERIF } from "../../theme";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [300, 1100, 2100, 3000];
const STAGE_Y = 2330; // feet of the people on stage
const STAGE_FRONT = 2420; // the front edge of the stage
const GOLD = "#D4AF37";

type Era = "congress" | "1901" | "2026";

/** A crystal chandelier with candles (or bulbs today), hanging from the ceiling at (x, y). */
const Chandelier: React.FC<{ x: number; y: number; k?: number; T: (c: string) => string; fs: number; lit?: number }> = ({ x, y, k = 1, T, fs, lit = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <circle cx={0} cy={120} r={420} fill="url(#glowWarm)" opacity={0.55 * lit * (0.94 + 0.06 * Math.sin(Math.floor(fs / 2.5)))} />
    <line x1={0} y1={-400} x2={0} y2={40} stroke={T("#8A6A2A")} strokeWidth={8} />
    <path d="M-220,120 Q0,230 220,120" fill="none" stroke={T("#C8A040")} strokeWidth={10} />
    <path d="M-140,40 Q0,120 140,40" fill="none" stroke={T("#C8A040")} strokeWidth={8} />
    <ellipse cx={0} cy={60} rx={40} ry={60} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
    {[-220, -150, -75, 0, 75, 150, 220].map((dx, i) => {
      const dy = 120 + (Math.abs(dx) < 1 ? 20 : 0) - Math.abs(dx) * 0.0;
      const yy = i % 2 ? dy - 76 : dy;
      return (
        <g key={i}>
          <rect x={dx - 7} y={yy - 40} width={14} height={40} fill={T("#F4EFE2")} stroke={INK} strokeWidth={1.2} />
          <path d={`M${dx},${yy - 42} q-7,-14 0,${-24 - ((Math.floor(fs / 2.5) + i) % 2) * 5} q7,10 0,24 Z`} fill="#FFE7A8" stroke="#F2A03A" strokeWidth={1} opacity={lit} />
        </g>
      );
    })}
    {[-180, -100, -20, 60, 140].map((dx, i) => (
      <path key={i} d={`M${dx},${150 + (i % 2) * 20} l10,26 l-10,26 l-10,-26 Z`} fill="#EAF2F6" stroke={INK} strokeWidth={1} opacity={0.85} />
    ))}
  </g>
);

/** The back of the hall: wall or drapes, pilasters, the era's decoration (bunting and PAX, or the four banners). */
const Back: React.FC<{ era: Era; T: (c: string) => string; fs: number }> = ({ era, T, fs }) => {
  const modern = era === "2026";
  const wall = era === "congress" ? "#E6D8BC" : modern ? "#121A30" : "#1E2B48";
  const pil = era === "congress" ? "#F2E8D2" : modern ? "#1C2540" : "#2A3A5E";
  return (
    <g>
      <rect x={-300} y={-300} width={3000} height={2500} fill={T(wall)} />
      {/* drapes: vertical folds */}
      {era !== "congress"
        ? Array.from({ length: 30 }, (_, i) => <rect key={i} x={-300 + i * 100} y={-300} width={46} height={2500} fill={T(modern ? "#0C1224" : "#18233C")} opacity={0.6} />)
        : null}
      {/* pilasters with capitals */}
      {[160, 700, 1700, 2240].map((x) => (
        <g key={x}>
          <rect x={x - 70} y={200} width={140} height={2000} fill={T(pil)} stroke={INK} strokeWidth={2.4} />
          <rect x={x - 90} y={170} width={180} height={50} fill={T(era === "congress" ? "#E0CFA8" : GOLD)} stroke={INK} strokeWidth={2} />
          <rect x={x - 46} y={260} width={92} height={1900} fill="none" stroke={T(era === "congress" ? "#D6C49C" : "#8A7A3A")} strokeWidth={4} />
        </g>
      ))}
      {/* the cornice */}
      <rect x={-300} y={110} width={3000} height={70} fill={T(era === "congress" ? "#E0CFA8" : "#2A3A5E")} stroke={INK} strokeWidth={2.4} />
      <rect x={-300} y={110} width={3000} height={16} fill={T(era === "congress" ? "#CDBB92" : GOLD)} />
      {era === "congress" ? (
        <g>
          {/* bunting across the hall */}
          {[0, 1].map((row) => (
            <g key={row}>
              <path d={`M-300,${360 + row * 160} Q1200,${520 + row * 160} 2700,${360 + row * 160}`} fill="none" stroke={T("#5A4A3A")} strokeWidth={4} />
              {Array.from({ length: 26 }, (_, i) => {
                const x = -260 + i * 116;
                const t = (x + 300) / 3000;
                const y = 360 + row * 160 + 4 * 160 * t * (1 - t);
                const c = ["#2F5E9E", "#E8C23A", "#C8323A", "#FFFFFF", "#3F7A4F"][(i + row * 2) % 5];
                return <path key={i} d={`M${x - 40},${y} L${x + 40},${y} L${x},${y + 90 + Math.sin(fs / 6 + i) * 6} Z`} fill={T(c)} stroke={INK} strokeWidth={1.4} />;
              })}
            </g>
          ))}
          {/* the olive wreath and PAX */}
          <g transform="translate(1200,1050)">
            <circle r={300} fill={T("#F4EBD6")} stroke={INK} strokeWidth={3} />
            {[-1, 1].map((s) => (
              <g key={s} transform={`scale(${s},1)`}>
                <path d="M0,250 Q-250,200 -250,0 Q-250,-180 -110,-240" fill="none" stroke={T("#4E6A3A")} strokeWidth={10} />
                {Array.from({ length: 9 }, (_, i) => {
                  const a = Math.PI * (0.5 + i * 0.1);
                  const x = Math.cos(a) * 240;
                  const y = Math.sin(a) * 240;
                  return <ellipse key={i} cx={x} cy={y} rx={34} ry={13} fill={T("#6E8A50")} stroke={INK} strokeWidth={1.4} transform={`rotate(${(a * 180) / Math.PI + 60} ${x} ${y})`} />;
                })}
              </g>
            ))}
            <text x={0} y={52} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={170} fill={T("#2C3A4E")}>
              PAX
            </text>
          </g>
        </g>
      ) : (
        <g>
          {/* the four prizes of Stockholm on four banners */}
          {["PHYSICS", "CHEMISTRY", "MEDICINE", "LITERATURE"].map((name, i) => {
            const x = 470 + i * 487;
            const sway = Math.sin(fs / 20 + i) * 4;
            return (
              <g key={name} transform={`translate(${x},620) skewX(${sway * 0.2})`}>
                <path d="M-170,0 L170,0 L170,940 L0,1010 L-170,940 Z" fill={T(modern ? "#1A2650" : "#22305A")} stroke={INK} strokeWidth={2.6} />
                <path d="M-146,24 L146,24 L146,920 L0,982 L-146,920 Z" fill="none" stroke={T(GOLD)} strokeWidth={6} />
                <rect x={-190} y={-22} width={380} height={30} rx={12} fill={T(GOLD)} stroke={INK} strokeWidth={2} />
                {/* a laurel and a disc, then the name */}
                <circle cx={0} cy={330} r={96} fill={T(GOLD)} stroke={INK} strokeWidth={2.4} />
                <circle cx={0} cy={330} r={74} fill="none" stroke={T("#A8862A")} strokeWidth={4} />
                {[-1, 1].map((s) => (
                  <path key={s} d={`M${s * 20},470 Q${s * 150},430 ${s * 140},300`} fill="none" stroke={T(GOLD)} strokeWidth={8} />
                ))}
                <text x={0} y={640} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={name.length > 8 ? 46 : 52} letterSpacing={3} fill={T(GOLD)}>
                  {name}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** The stage: boards, the front face with panels, footlights; palms and flowers in 1901 and today. */
const Stage: React.FC<{ era: Era; T: (c: string) => string; fs: number }> = ({ era, T, fs }) => (
  <g>
    <Floor x0={-300} x1={2700} y0={2180} y1={STAGE_FRONT} c={era === "2026" ? "#4A3A30" : "#8A6A48"} kind="planks" T={T} />
    <rect x={-300} y={STAGE_FRONT} width={3000} height={180} fill={T(era === "congress" ? "#5A3A28" : "#2A2030")} stroke={INK} strokeWidth={3} />
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x={-260 + i * 300} y={STAGE_FRONT + 30} width={240} height={120} fill="none" stroke={T(era === "congress" ? "#3A2418" : GOLD)} strokeWidth={4} opacity={0.8} />
    ))}
    {era !== "congress"
      ? [180, 2220].map((x, i) => (
          <g key={x} transform={`translate(${x},${STAGE_Y})`}>
            <path d="M-80,0 L-100,-160 L100,-160 L80,0 Z" fill={T("#6A4A30")} stroke={INK} strokeWidth={2.4} />
            {[-70, -40, -10, 20, 50, 80].map((a, j) => (
              <path key={j} d={`M0,-160 Q${Math.sin((a * Math.PI) / 180) * 220},${-560 - (j % 2) * 60} ${Math.sin((a * Math.PI) / 180) * 420 + Math.sin(fs / 10 + j + i) * 8},${-420 + Math.abs(a) * 3}`} fill="none" stroke={T(j % 2 ? "#3E6A3A" : "#4E7A44")} strokeWidth={22} strokeLinecap="round" />
            ))}
          </g>
        ))
      : null}
  </g>
);

const walker = (fs: number, from: number, x0: number, x1: number, s: number) => {
  const v = WALK_V * s * 0.95;
  const dur = Math.abs(x1 - x0) / v;
  const t = Math.max(0, Math.min(dur, fs - from));
  return { x: x0 + Math.sign(x1 - x0) * v * t, walking: fs >= from && fs < from + dur };
};

/** The diploma (a leather folder) and the medal case. */
const Folder: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <g>
    <rect x={-46} y={-34} width={92} height={68} rx={4} fill="#7A1F2A" stroke={INK} strokeWidth={1.6} />
    <rect x={-38} y={-26} width={76} height={52} fill="none" stroke={GOLD} strokeWidth={2.4} />
    {open > 0 ? <rect x={-40} y={-30} width={80 * open} height={60} fill="#F6F0E0" stroke={INK} strokeWidth={1} /> : null}
  </g>
);
const MedalCase: React.FC<{ open: number; glow: number }> = ({ open, glow }) => (
  <g>
    {glow > 0 ? <circle cx={0} cy={-10} r={120} fill="url(#glowWarm)" opacity={glow} /> : null}
    <rect x={-34} y={-20} width={68} height={40} rx={6} fill="#22304A" stroke={INK} strokeWidth={1.6} />
    <path d={`M-34,-20 L34,-20 L34,${-20 - 40 * open} L-34,${-20 - 40 * open} Z`} fill="#2A3A5A" stroke={INK} strokeWidth={1.4} />
    {open > 0.3 ? (
      <g>
        <circle cx={0} cy={-4} r={20} fill={GOLD} stroke={INK} strokeWidth={1.4} />
        <circle cx={0} cy={-4} r={14} fill="none" stroke="#A8862A" strokeWidth={2} />
        <path d="M-8,-14 L-2,-14" stroke="#FFF6D0" strokeWidth={3} />
      </g>
    ) : null}
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const era: Era = v === "1901" || v === "2026" ? v : "congress";
  const modern = era === "2026";
  const T = tintOf(era === "congress" ? ["#E8C9A0", 0.04] : modern ? ["#1A2244", 0.08] : ["#2A2440", 0.05]);
  const air: [string, number] | undefined = modern ? ["#1A2244", 0.12] : undefined;
  // cues
  const peace = cueOr(cues, "peace", 31);
  const first = cueOr(cues, "first", 79);
  const handed = cueOr(cues, "handed", 114);
  const out = cueOr(cues, "out", 125);
  const turn = cueOr(cues, "turn", 32);
  const each = cueOr(cues, "each", 127);
  const twelve = cueOr(cues, "twelve", 167);
  const clapAt = era === "congress" ? peace : era === "1901" ? handed + 2 : 0;

  // ---- the people on stage ----
  let stage: React.ReactNode = null;
  if (era === "congress") {
    const up = ramp(fs, peace - 2, 5);
    const beat = Math.floor(fs / 9) % 3;
    const bPose: Pose = merge(
      { turn: 0.75, mouth: talk(fs, 0, peace + 10, 5), eyes: blink(fs, 2) ? 0 : 1.1, brow: 0.4 + 0.4 * up, smile: 0.2 + 0.5 * up, aB: [20, 40] as [number, number] },
      up > 0 ? { aF: [100 + 70 * up, 10] as [number, number], handF: "fist" as const, head: -6 } : { aF: ([[70, 40], [95, 20], [60, 60]] as [number, number][])[beat], handF: beat === 1 ? ("point" as const) : ("open" as const) },
    );
    stage = (
      <g>
        {/* the bureau of the congress behind its table */}
        <g>
          {[560, 820, 1600, 1860].map((x, i) => {
            const e = extra(40 + i, "gent");
            return <Figure key={x} x={x} y={2210} s={1.45} face={i < 2 ? 1 : -1} look={{ ...e.look, hat: "none" }} wear={e.wear} pose={merge(SIT, { turn: 0.85, head: Math.sin(fs / 7 + i) > 0.7 ? 8 : 0, smile: fs >= peace ? 0.6 : 0.1, eyes: blink(fs, i * 3) ? 0 : 1, aF: [40, 60], aB: [30, 60] })} shadow={0} />;
          })}
          <rect x={380} y={2050} width={1640} height={150} fill={T("#3F5A45")} stroke={INK} strokeWidth={2.4} />
          <path d="M380,2050 L2020,2050" stroke={T("#C9B98A")} strokeWidth={8} />
          {[700, 1700].map((x) => (
            <g key={x}>
              <rect x={x - 30} y={2010} width={60} height={40} rx={6} fill={T("#2A3440")} stroke={INK} strokeWidth={1.4} />
              <path d={`M${x + 50},2050 l70,-14 l2,6 Z`} fill={T("#EFE6D2")} stroke={INK} strokeWidth={1} />
            </g>
          ))}
        </g>
        {/* Bertha at the lectern */}
        <Figure x={1170} y={STAGE_Y} s={1.85} look={LOOKS.bertha} wear={WEARS.bertha} pose={bPose} shadow={0.6} />
        <g transform={`translate(1290,${STAGE_Y})`}>
          <path d="M-90,0 L-70,-260 L70,-260 L90,0 Z" fill={T("#6A4430")} stroke={INK} strokeWidth={2.6} />
          <path d="M-60,-40 L-48,-230 L48,-230 L60,-40 Z" fill="none" stroke={T("#4A2E20")} strokeWidth={5} />
          <path d="M-110,-260 L110,-260 L96,-300 L-96,-300 Z" fill={T("#7A5038")} stroke={INK} strokeWidth={2.4} />
          <g transform="translate(-10,-300) rotate(-4)">
            <rect x={-60} y={-18} width={120} height={18} fill={T("#6A2A30")} stroke={INK} strokeWidth={1.4} />
            <rect x={-56} y={-26} width={112} height={10} fill={T("#EFE6D2")} stroke={INK} strokeWidth={1} />
          </g>
        </g>
      </g>
    );
  } else {
    // the presenter on the right, the laureate walking in from the left
    const handT = modern ? each : handed;
    const lS = 1.85;
    const W = walker(fs, modern ? turn : first - 4, 560, 1110, lS);
    const take = ramp(fs, handT, 4); // the folder passes from his hand to hers/his
    const bow = ramp(fs, modern ? twelve + 18 : out, 6) * (1 - ramp(fs, (modern ? twelve + 18 : out) + 22, 6));
    const lPose: Pose = merge(
      W.walking ? walk(fs, 0.95, 0) : { aB: [10, 10] as [number, number] },
      !W.walking ? { aF: take > 0 ? ([60 + 10 * take - 50 * ramp(fs, handT + 8, 6), 40 + 50 * ramp(fs, handT + 8, 6)] as [number, number]) : ([8, 10] as [number, number]) } : {},
      { turn: W.walking ? 0.2 : 0.35, smile: 0.4 + 0.4 * take, eyes: blink(fs, 5) ? 0 : 1, lean: 22 * bow, head: 14 * bow },
    );
    const pPose: Pose = { aF: take < 1 ? [40 + 40 * ramp(fs, handT - 8, 6), 20] : [20, 30], aB: [10, 20], turn: 0.3, smile: 0.5, eyes: blink(fs, 8) ? 0 : 1, lean: 6 * ramp(fs, handT - 8, 6) };
    const lLook = modern ? extra(212, "modernW").look : { ...extra(19, "gent").look, hat: "none" as const, beard: "full" as const, mous: "full" as const, style: "receding" as const };
    const lWear = modern ? { style: "gown" as const, coat: "#7A1F3A", trim: "#EDE6D6" } : { style: "tails" as const, coat: "#16161A", trousers: "#16161A", shirt: "#F6F3EA", tie: "#F6F3EA", vest: "#F6F3EA" };
    const presLook = { ...extra(modern ? 77 : 73, "gent").look, hat: "none" as const, beard: modern ? ("none" as const) : ("chin" as const), mous: "full" as const, glasses: modern };
    const presWear = modern
      ? { style: "tails" as const, coat: "#16161A", trousers: "#16161A", shirt: "#F6F3EA", tie: "#F6F3EA", sash: "#6EA8D8" }
      : { style: "uniform" as const, coat: "#22304A", trousers: "#22304A", trim: GOLD, sash: "#6EA8D8" };
    const folderInHis = take < 0.5;
    const caseOpen = modern ? ramp(fs, twelve - 2, 6) : 0;
    const caseGlow = modern ? ramp(fs, twelve, 6) : 0;
    const gift = modern ? (
      <g transform="translate(6,-4) scale(0.95)">
        <MedalCase open={caseOpen} glow={caseGlow} />
      </g>
    ) : (
      <g transform="translate(4,6) scale(0.62)">
        <Folder />
      </g>
    );
    stage = (
      <g>
        {/* the laureates' chairs on the left (the others wait their turn) */}
        {[220, 400].map((x, i) => {
          const e = modern ? extra(300 + i, i ? "modernW" : "modern") : extra(60 + i, "gent");
          return <Figure key={x} x={x} y={STAGE_Y - 30} s={1.6} look={{ ...e.look, hat: "none" }} wear={modern ? e.wear : { style: "tails", coat: "#16161A", trousers: "#16161A", shirt: "#F6F3EA", tie: "#F6F3EA", vest: "#F6F3EA" }} pose={merge(SIT, { turn: 0.6, smile: 0.3, eyes: blink(fs, i * 4 + 2) ? 0 : 1, aF: [40, 50], aB: [30, 60], head: fs >= handT ? -4 : 2 })} shadow={0} tint={air} />;
        })}
        {/* the table with the diplomas and the medal cases */}
        <g transform={`translate(1880,${STAGE_Y})`}>
          <rect x={-300} y={-230} width={600} height={230} fill={T(modern ? "#2A3460" : "#2F4A36")} stroke={INK} strokeWidth={2.4} />
          <path d="M-300,-230 L300,-230" stroke={T(GOLD)} strokeWidth={8} />
          {[-200, -80, 40, 160].map((x, i) => (
            <g key={x} transform={`translate(${x},-250)`}>
              <g transform="scale(0.62)">
                <Folder />
              </g>
              <g transform="translate(60,4) scale(0.8)">
                <MedalCase open={0} glow={0} />
              </g>
              {void i}
            </g>
          ))}
        </g>
        {/* the presenter */}
        <Figure x={1420} y={STAGE_Y} s={1.9} face={-1} look={presLook} wear={presWear} pose={pPose} hold={folderInHis ? { el: gift, upright: true } : undefined} shadow={0.6} tint={air} />
        {/* the laureate */}
        <Figure x={W.x} y={STAGE_Y} s={lS} look={lLook} wear={lWear} pose={lPose} hold={!folderInHis ? { el: gift, upright: true } : undefined} shadow={0.6} tint={air} />
      </g>
    );
  }

  return (
    <g>
      {/* the hall: the farthest plane */}
      <g transform={depthT(box, REF, 0.78)}>
        <Back era={era} T={T} fs={fs} />
        <Chandelier x={620} y={330} k={1.1} T={T} fs={fs} lit={modern ? 0.6 : 1} />
        <Chandelier x={1780} y={330} k={1.1} T={T} fs={fs} lit={modern ? 0.6 : 1} />
      </g>
      <g transform={depthT(box, REF, 0.92)}>
        <Stage era={era} T={T} fs={fs} />
      </g>
      {/* sweeping spotlights today: in the air behind the people */}
      {modern ? (
        <g style={{ mixBlendMode: "screen" }}>
          {[0, 1].map((i) => {
            const a = Math.sin(fs / 40 + i * 2) * 8;
            const x = i ? 2500 : -100;
            return <path key={i} d={`M${x},-100 L${1150 - 380 + a * 20},${STAGE_Y + 40} L${1150 + 380 + a * 20},${STAGE_Y + 40} Z`} fill={i ? "#F6E3A0" : "#BFD0FF"} opacity={0.1} />;
          })}
          <ellipse cx={1150} cy={STAGE_Y + 10} rx={460} ry={60} fill="#FFF6D8" opacity={0.18} />
        </g>
      ) : null}
      {stage}
      {/* light: gold dust in the old hall, sweeping spotlights today */}
      {era === "1901" ? <Motes x0={300} x1={2100} y0={600} y1={2300} t={fs} n={36} seed={21} color="#F6E3A0" r={5} /> : null}
      {/* the audience: rows of heads, nearer and bigger */}
      <g transform={depthT(box, REF, 1.0)}>
        <rect x={-300} y={STAGE_FRONT + 180} width={3000} height={1400} fill={T(era === "congress" ? "#4A2E24" : modern ? "#14101C" : "#3A1E24")} />
        <Crowd x0={-100} x1={2500} y={2720} s={1.7} n={16} seed={era === "congress" ? 3 : modern ? 31 : 13} fs={fs} clap={modern ? each + 5 : clapAt} tint={air} modern={modern} />
      </g>
      {[
        [1.06, 2950, 2.05, 13, 5],
        [1.13, 3190, 2.45, 11, 7],
        [1.2, 3450, 2.9, 9, 9],
      ].map(([d, y, s, n, sd], i) => (
        <g key={i} transform={depthT(box, REF, d)}>
          <Crowd x0={-250 - i * 60} x1={2650 + i * 60} y={y} s={s} n={n} seed={(era === "congress" ? 0 : modern ? 30 : 10) + sd} fs={fs} clap={modern ? each + 3 + i * 2 : clapAt + 1 + i} tint={air} modern={modern} />
        </g>
      ))}
      {modern ? <Flashes x0={0} x1={2400} y0={2500} y1={3200} t={fs} rate={0.28} seed={41} r={70} /> : null}
      {void rnd}
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "1901") {
    const first = cueOr(cues, "first", 79);
    const handed = cueOr(cues, "handed", 114);
    const hands = anchors(1420, STAGE_Y, 1.9, -1, { aF: [80, 20] }).handF;
    return plan(f, [
      [0, [200, 700, 2200, 2900], 0],
      [Math.max(2, first - 16), [560, 1500, 1840, 2780], 18],
      [handed - 8, [hands[0] - 420, hands[1] - 360, hands[0] + 380, hands[1] + 300], 10],
    ]);
  }
  if (v === "2026") {
    const turn = cueOr(cues, "turn", 32);
    const each = cueOr(cues, "each", 127);
    const twelve = cueOr(cues, "twelve", 167);
    const lh = anchors(1110, STAGE_Y, 1.85, 1, { aF: [20, 90] });
    return plan(f, [
      [0, [200, 700, 2200, 2900], 0],
      [Math.max(2, turn), [480, 1500, 1860, 2800], 30],
      [each - 8, [800, 1700, 1700, 2500], 10],
      [twelve - 4, [lh.handF[0] - 330, lh.head[1] - 170, lh.handF[0] + 330, lh.handF[1] + 280], 8],
      [twelve + 24, [600, 1500, 1900, 2700], 20],
    ]);
  }
  const thing = cueOr(cues, "thing", 17);
  const head = anchors(1170, STAGE_Y, 1.85, 1, {}).head;
  return plan(f, [
    [0, [300, 1200, 2100, 3000], 0],
    [Math.max(2, thing - 8), [head[0] - 420, head[1] - 300, head[0] + 460, head[1] + 560], 12],
  ]);
};

export const hall: TableauScene = { world: WORLD, ground: "#1E2B48", camera, Art, paper: 0.06 };
