// The fortune and what it is for.
//
// Variants:
//   fortune  a bank vault: a clerk spins the wheel of the round door and swings it open on "fortune": gold light, shelves
//            of coin and bonds, coins pouring onto a pile (31 million); on "five" five pedestals light up one by one
//            inside the round door: physics, chemistry, medicine, literature, peace, each with a (generic) medal.
//            cues: fortune, n31, five, prizes
//   benefit  people of every age and trade, from his century to ours, turn their faces to the gold light and smile;
//            on "humankind" the camera pulls back on the crowd.   cues: greatest, benefit, humankind
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, Crowd, extra, merge, walk, type Look, type Wear } from "../rig";
import { Floor, tintOf } from "../kit/room";
import { Coins, Motes } from "../kit/fx";
import { MoneyBag, Shares } from "../kit/props";
import { cueOr, plan, depthT, rnd } from "../kit";
import { SERIF } from "../../theme";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [300, 1000, 2100, 3000];
const GOLD = "#D4AF37";
const CX = 1200; // the round door
const CY = 1900;
const R = 600;
const PRIZES = ["PHYSICS", "CHEMISTRY", "MEDICINE", "LITERATURE", "PEACE"];
const PED_Y = CY + 330; // base of the pedestals

/** The vault's inside, seen through the round opening: shelves of gold, bags, bonds; warm light. */
const Inside: React.FC<{ fs: number; open: number; five: number; prizes: number; pour: number }> = ({ fs, open, five, prizes, pour }) => (
  <g>
    <rect x={CX - R - 100} y={CY - R - 100} width={2 * R + 200} height={2 * R + 200} fill="#3A2A1A" />
    <circle cx={CX} cy={CY - 100} r={R * 1.2} fill="url(#glowWarm)" opacity={0.9 * open} />
    {/* shelves of gold and bonds */}
    {[0, 1, 2].map((r) => (
      <g key={r}>
        <rect x={CX - R - 50} y={CY - 380 + r * 230} width={2 * R + 100} height={22} fill="#6A4A2A" stroke={INK} strokeWidth={2} />
        {Array.from({ length: 11 }, (_, i) => {
          const x = CX - R + 30 + i * 112;
          const kind = (i + r) % 4;
          return (
            <g key={i} transform={`translate(${x},${CY - 380 + r * 230})`}>
              {kind === 0 ? (
                [0, 1, 2].map((j) => <path key={j} d={`M${-40 + j * 6},${-24 - j * 22} L${40 + j * 6},${-24 - j * 22} L${30 + j * 6},${-2 - j * 22} L${-30 + j * 6},${-2 - j * 22} Z`} fill={GOLD} stroke={INK} strokeWidth={1.4} />)
              ) : kind === 1 ? (
                <g transform="translate(0,0) scale(0.75)">
                  <MoneyBag label="Kr" />
                </g>
              ) : kind === 2 ? (
                <g transform="translate(0,-40) scale(0.7)">
                  <Shares n={4} />
                </g>
              ) : (
                Array.from({ length: 5 }, (_, j) => <ellipse key={j} cx={-14 + (j % 2) * 26} cy={-10 - Math.floor(j / 2) * 16} rx={22} ry={8} fill="#E3C46E" stroke={INK} strokeWidth={1.2} />)
              )}
            </g>
          );
        })}
      </g>
    ))}
    {/* coins pour onto a heap that grows across the floor of the vault */}
    {(() => {
      const h = Math.max(0, Math.min(1, pour / 40));
      const top = CY + R - 80 - 260 * h;
      return (
        <g>
          <path d={`M${CX - R},${CY + R} L${CX - R},${CY + R - 60} Q${CX - 200},${top + 40} ${CX + 220},${top} Q${CX + R - 60},${top + 60} ${CX + R},${CY + R - 80} L${CX + R},${CY + R} Z`} fill="#C9962E" stroke={INK} strokeWidth={2.4} />
          {Array.from({ length: 44 }, (_, i) => {
            const x = CX - R + 40 + rnd(31, i) * (2 * R - 80);
            const y = CY + R - 30 - rnd(37, i) * (CY + R - 40 - top) * (1 - Math.abs(x - CX - 100) / (R * 1.6));
            return <ellipse key={i} cx={x} cy={y} rx={22} ry={9} fill="#E3C46E" stroke={INK} strokeWidth={1.2} />;
          })}
        </g>
      );
    })()}
    <Coins x={CX + 220} y0={CY - R} y1={CY + 260} t={pour} n={40} seed={8} spread={260} k={1.5} />
    {/* the five pedestals, lit one after the other */}
    {PRIZES.map((name, i) => {
      const on = ramp(fs, five + (i * (prizes + 8 - five)) / 5, 5);
      const x = CX + (i - 2) * 212;
      return (
        <g key={name} opacity={on} transform={`translate(0,${(1 - on) * 60})`}>
          {on > 0 ? <circle cx={x} cy={PED_Y - 330} r={150} fill="url(#glowWarm)" opacity={on} /> : null}
          <rect x={x - 96} y={PED_Y - 240} width={192} height={240} fill={on > 0.5 ? "#F2E8D2" : "#B8AE98"} stroke={INK} strokeWidth={2.4} />
          <rect x={x - 110} y={PED_Y - 262} width={220} height={26} fill={on > 0.5 ? "#E6D8B8" : "#A89E88"} stroke={INK} strokeWidth={2} />
          <rect x={x - 110} y={PED_Y - 10} width={220} height={20} fill={on > 0.5 ? "#E6D8B8" : "#A89E88"} stroke={INK} strokeWidth={2} />
          <text x={x} y={PED_Y - 104} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={name.length > 8 ? 27 : 31} fill="#2A2418">
            {name}
          </text>
          {/* a generic medal on a ribbon */}
          <g transform={`translate(${x},${PED_Y - 340 - 16 * on})`}>
            <path d="M-26,-70 L-8,-10 L8,-10 L26,-70 Z" fill="#22305A" stroke={INK} strokeWidth={1.4} />
            <circle r={58} fill={GOLD} stroke={INK} strokeWidth={2.4} />
            <circle r={44} fill="none" stroke="#A8862A" strokeWidth={4} />
            <path d="M-26,-30 Q-10,-44 6,-36" stroke="#FFF6D0" strokeWidth={5} fill="none" opacity={0.8} />
          </g>
        </g>
      );
    })}
    <Motes x0={CX - R} x1={CX + R} y0={CY - R} y1={CY + R} t={fs} n={30} seed={4} color="#FFE9A8" r={5} up={1} />
  </g>
);

/** The round vault door: bolts, a wheel; `open` 0..1 swings it on its hinge (the left side). */
const VaultDoor: React.FC<{ spin: number; open: number; T: (c: string) => string }> = ({ spin, open, T }) => {
  const sx = Math.cos(open * Math.PI * 0.72); // its apparent width as it swings towards us, past the hinge
  const hx = CX + R; // the hinge, on the right
  const k = Math.abs(sx) < 0.06 ? 0.06 * Math.sign(sx || 1) : sx;
  return (
    <g transform={`translate(${hx},${CY}) scale(${k},1) translate(${-hx},${-CY})`}>
      {open > 0.05 ? <rect x={hx - 2 * R - 90} y={CY - R * 0.98} width={90} height={2 * R * 0.98} fill={T("#4A5058")} stroke={INK} strokeWidth={2.4} /> : null}
      <circle cx={CX} cy={CY} r={R} fill={T("#8A9098")} stroke={INK} strokeWidth={4} />
      <circle cx={CX} cy={CY} r={R - 60} fill={T("#9AA0A8")} stroke={INK} strokeWidth={2.6} />
      <circle cx={CX} cy={CY} r={R - 70} fill="url(#shR)" opacity={0.4} />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <circle key={i} cx={CX + Math.cos(a) * (R - 30)} cy={CY + Math.sin(a) * (R - 30)} r={13} fill={T("#C8CDD2")} stroke={INK} strokeWidth={1.6} />;
      })}
      <circle cx={CX} cy={CY} r={200} fill={T("#7A8088")} stroke={INK} strokeWidth={2.4} />
      <g transform={`rotate(${spin} ${CX} ${CY})`}>
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a} ${CX} ${CY})`}>
            <rect x={CX - 180} y={CY - 14} width={360} height={28} rx={8} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
            <circle cx={CX - 180} cy={CY} r={24} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
            <circle cx={CX + 180} cy={CY} r={24} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
          </g>
        ))}
        <circle cx={CX} cy={CY} r={54} fill={T("#D8B850")} stroke={INK} strokeWidth={2.4} />
      </g>
      {/* the bolts that slide back when it unlocks */}
      {[-1, 1].map((s) => (
        <rect key={s} x={CX + s * (R - 70) - 50 - s * 30 * Math.min(1, open * 8)} y={CY - 26} width={100} height={52} rx={10} fill={T("#B8BEC4")} stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
};

const Fortune: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const T = tintOf(["#3A3020", 0.06]);
  const fortune = cueOr(cues, "fortune", 24);
  const n31 = cueOr(cues, "n31", 42);
  const five = cueOr(cues, "five", 117);
  const prizes = cueOr(cues, "prizes", 127);
  const spin = Math.min(fs, fortune - 6) * 14;
  const open = ramp(fs, fortune - 4, 12);
  const pullX = ramp(fs, fortune - 4, 12);
  // the clerk: spins the wheel (arms up on it), then pulls the door and steps back, dazzled
  const turning = fs < fortune - 6;
  const ph = Math.floor(fs / 5) % 2;
  const clerk = extra(211, "man");
  const cPose = turning
    ? { aF: [150 + ph * 14, 16] as [number, number], aB: [160 - ph * 14, 10] as [number, number], lean: 4, turn: 0.2, head: -14, pupil: 0.4 }
    : merge(fs < fortune + 10 ? walk(fs, -0.6, 0) : {}, { aF: [70, 30] as [number, number], aB: [110, 20] as [number, number], lean: -6, turn: 0.75, eyes: 1.4, brow: 1, mouth: 0.4 });
  return (
    <g>
      {/* the vault's hall: stone, a marble floor */}
      <g transform={depthT(box, REF, 0.85)}>
        <rect x={-300} y={-300} width={3000} height={2950} fill={T("#6E6A62")} />
        {Array.from({ length: 12 }, (_, r) =>
          Array.from({ length: 9 }, (_, i) => <rect key={`${r}-${i}`} x={-300 + i * 360 + (r % 2) * 180} y={-300 + r * 240} width={350} height={230} fill={T(r % 3 ? "#76726A" : "#7E7A70")} stroke={T("#5A564E")} strokeWidth={4} />),
        )}
        <Floor x0={-300} x1={2700} y0={2650} y1={3700} c="#B8B0A0" kind="tiles" T={T} />
        {/* a stone arch over the door, two lamps */}
        <path d={`M${CX - R - 200},${CY + R + 60} L${CX - R - 200},${CY - 120} Q${CX - R - 200},${CY - R - 330} ${CX},${CY - R - 330} Q${CX + R + 200},${CY - R - 330} ${CX + R + 200},${CY - 120} L${CX + R + 200},${CY + R + 60}`} fill="none" stroke={T("#5A564E")} strokeWidth={70} />
        <path d={`M${CX - R - 200},${CY + R + 60} L${CX - R - 200},${CY - 120} Q${CX - R - 200},${CY - R - 330} ${CX},${CY - R - 330} Q${CX + R + 200},${CY - R - 330} ${CX + R + 200},${CY - 120} L${CX + R + 200},${CY + R + 60}`} fill="none" stroke={T("#8A857A")} strokeWidth={46} />
        <path d={`M${CX - 60},${CY - R - 370} L${CX + 60},${CY - R - 370} L${CX + 40},${CY - R - 270} L${CX - 40},${CY - R - 270} Z`} fill={T("#8A857A")} stroke={INK} strokeWidth={2.4} />
        {[CX - R - 420, CX + R + 420].map((x) => (
          <g key={x}>
            <circle cx={x} cy={CY - 520} r={260} fill="url(#glowWarm)" opacity={0.7} />
            <path d={`M${x},${CY - 380} L${x},${CY - 300} M${x - 50},${CY - 380} L${x + 50},${CY - 380}`} stroke={T("#C8A040")} strokeWidth={12} />
            <path d={`M${x - 46},${CY - 620} L${x + 46},${CY - 620} L${x + 36},${CY - 440} L${x - 36},${CY - 440} Z`} fill="#FFF0C8" stroke={INK} strokeWidth={2.4} />
            <path d={`M${x - 56},${CY - 440} L${x + 56},${CY - 440} L${x + 30},${CY - 390} L${x - 30},${CY - 390} Z`} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
            <path d={`M${x - 40},${CY - 660} L${x + 40},${CY - 660} L${x + 46},${CY - 620} L${x - 46},${CY - 620} Z`} fill={T("#C8A040")} stroke={INK} strokeWidth={2} />
          </g>
        ))}
      </g>
      {/* the door's frame and the inside */}
      <circle cx={CX} cy={CY} r={R + 70} fill={T("#4A4E54")} stroke={INK} strokeWidth={4} />
      <clipPath id="vaultIn">
        <circle cx={CX} cy={CY} r={R} />
      </clipPath>
      <g clipPath="url(#vaultIn)">
        <Inside fs={fs} open={open} five={five} prizes={prizes} pour={fs - n31 + 4} />
      </g>
      {open > 0 ? (
        <g style={{ mixBlendMode: "screen" }} opacity={0.5 * open}>
          <path d={`M${CX - R * 0.8},${CY - R * 0.4} L${CX + R * 0.8},${CY - R * 0.4} L${CX + 1500},3500 L${CX - 1500},3500 Z`} fill="#FFE29A" opacity={0.35} />
        </g>
      ) : null}
      <VaultDoor spin={spin} open={open} T={T} />
      {/* the clerk */}
      <Figure x={CX - 360 - 260 * pullX} y={2800} s={2.3} face={1} look={{ ...clerk.look, hat: "none", glasses: true }} wear={{ style: "shirt", coat: "#E8E0CC", shirt: "#E8E0CC", vest: "#3A2E2A", trousers: "#3A3631", tie: "#5A1E1A" }} pose={cPose} tint={open > 0 ? ["#FFD878", 0.12 * open] : undefined} />
      {/* the nearest plane: a brass rail and the ledger on its stand */}
      <g transform={depthT(box, REF, 1.15)}>
        <path d="M-300,3180 L2700,3180" stroke={T("#C8A040")} strokeWidth={22} />
        {[200, 900, 1600, 2300].map((x) => (
          <rect key={x} x={x - 14} y={3180} width={28} height={400} fill={T("#B8902E")} stroke={INK} strokeWidth={2} />
        ))}
        <g transform="translate(1980,3240)">
          <path d="M-20,0 L-30,-380 L30,-380 L20,0 Z" fill={T("#4A2E20")} stroke={INK} strokeWidth={2.4} />
          <path d="M-200,-380 L200,-380 L170,-470 L-170,-470 Z" fill={T("#5A3A28")} stroke={INK} strokeWidth={2.4} />
          <path d="M-170,-400 L0,-410 L170,-400 L150,-460 L0,-468 L-150,-460 Z" fill={T("#F3ECDC")} stroke={INK} strokeWidth={1.6} />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${-140 + (i % 3) * 4},${-450 + i * 8} l120,0 M${20 + (i % 3) * 4},${-452 + i * 8} l120,0`} stroke={T("#5A5A6A")} strokeWidth={2} />
          ))}
        </g>
      </g>
    </g>
  );
};

// ---- for the greatest benefit to humankind -------------------------------------------------------------------------
type Person = { x: number; y: number; s: number; face: 1 | -1; look: Look; wear: Wear; seed: number };
const PEOPLE: Person[] = (() => {
  const kinds: [Parameters<typeof extra>[1], number][] = [["woman", 4], ["worker", 7], ["boy", 9], ["modernW", 12], ["gent", 15], ["modern", 18], ["woman", 22], ["worker", 25], ["modernW", 28]];
  return kinds.map(([k, seed], i) => {
    const e = extra(seed * 7 + 3, k);
    const row = i % 2;
    return { x: 260 + i * 240, y: 2700 + row * 160, s: (k === "boy" ? 1.45 : 1.9) + row * 0.15, face: (i % 3 === 0 ? -1 : 1) as 1 | -1, look: { ...e.look, hat: e.look.hat === "top" ? "none" : e.look.hat }, wear: e.wear, seed };
  });
})();

const Benefit: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const greatest = cueOr(cues, "greatest", 10);
  const benefit = cueOr(cues, "benefit", 24);
  const turnUp = (i: number) => ramp(fs, greatest + i * 2, 8);
  return (
    <g>
      {/* a sky of gold at dawn over roofs and chimneys of every age */}
      <g transform={depthT(box, REF, 0.7)}>
        <defs>
          <linearGradient id="dawnGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F6E3A0" />
            <stop offset="0.5" stopColor="#F2C46A" />
            <stop offset="1" stopColor="#E89A5A" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={3000} height={2600} fill="url(#dawnGold)" />
        <circle cx={1200} cy={900} r={260} fill="#FFF6D8" />
        <circle cx={1200} cy={900} r={1100} fill="url(#glowWarm)" opacity={0.9} />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2 + fs / 400;
          return <path key={i} d={`M1200,900 L${1200 + Math.cos(a) * 2600},${900 + Math.sin(a) * 2600} L${1200 + Math.cos(a + 0.09) * 2600},${900 + Math.sin(a + 0.09) * 2600} Z`} fill="#FFF6D8" opacity={0.22} />;
        })}
        {/* a skyline: a dome, a chimney, a tower, a modern block */}
        <path d="M-300,2050 L-300,1700 L0,1700 L0,1560 L160,1560 L160,1700 L420,1700 Q520,1440 620,1700 L760,1700 L760,1300 L860,1300 L860,1700 L1100,1700 L1100,1620 L1300,1620 L1300,1700 L1560,1700 L1560,1200 L1760,1200 L1760,1700 L1960,1700 L1960,1500 L2160,1500 L2160,1700 L2700,1700 L2700,2050 Z" fill="#B8784A" opacity={0.55} />
      </g>
      <g transform={depthT(box, REF, 0.85)}>
        <Crowd x0={-200} x1={2600} y={2350} s={1.6} n={18} seed={61} fs={fs} front />
        <Crowd x0={-250} x1={2650} y={2520} s={1.9} n={15} seed={67} fs={fs} front modern />
      </g>
      {/* the people in front: they turn to the light, raise their faces and smile */}
      {PEOPLE.map((p, i) => {
        const u = turnUp(i);
        return (
          <Figure
            key={i}
            x={p.x}
            y={p.y}
            s={p.s}
            face={p.face}
            look={p.look}
            wear={p.wear}
            pose={{ turn: 0.35 + 0.5 * u, head: -12 * u, smile: 0.2 + 0.7 * u, eyes: blink(fs, i * 3) ? 0 : 1 + 0.15 * u, brow: 0.5 * u, aF: i % 3 === 1 ? [20 + 140 * ramp(fs, benefit + i, 6), 20] : [10, 14], aB: [8, 10], pupil: 0 }}
            tint={["#FFD878", 0.14]}
            lightFrom={p.face === 1 ? 1 : -1}
          />
        );
      })}
      <Motes x0={0} x1={2400} y0={1200} y1={3000} t={fs} n={50} seed={12} color="#FFF1C8" r={6} up={1.2} />
      <g transform={depthT(box, REF, 1.15)}>
        <rect x={-300} y={3080} width={3000} height={600} fill="#8A5A3A" />
        <Crowd x0={-300} x1={2700} y={3420} s={2.8} n={8} seed={73} fs={fs} />
      </g>
      {void rnd}
    </g>
  );
};

const Art: React.FC<ArtProps> = (p) => (p.v === "benefit" ? <Benefit {...p} /> : <Fortune {...p} />);

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "benefit") {
    const humankind = cueOr(cues, "humankind", 43);
    return plan(f, [
      [0, [700, 1900, 1700, 2800], 0],
      [Math.max(2, humankind - 14), [100, 1000, 2300, 3100], 22],
    ]);
  }
  const fortune = cueOr(cues, "fortune", 24);
  const n31 = cueOr(cues, "n31", 42);
  const five = cueOr(cues, "five", 117);
  return plan(f, [
    [0, [620, 1650, 1580, 2500], 0],
    [Math.max(2, fortune - 6), [600, 1400, 1800, 2500], 12],
    [n31 - 6, [CX - 200, CY - 600, CX + 760, CY + 360], 12],
    [five - 8, [CX - 600, PED_Y - 640, CX + 600, PED_Y + 60], 10],
  ]);
};

export const vault: TableauScene = { world: WORLD, ground: "#6E6A62", camera, Art, paper: 0.06 };
