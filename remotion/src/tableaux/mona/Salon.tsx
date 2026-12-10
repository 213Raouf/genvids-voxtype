// The Salon Carré of the Louvre, 1911-1914: a skylit room, dark walls hung in two tiers of old masters in gilt frames,
// the Mona Lisa in her glazed case between a Correggio and a Titian (Wikipedia), held by four iron hooks (Vanity Fair,
// the 1911 photograph of the empty wall), a low brass rail in front (the same photograph). The neighbouring paintings
// are generic old masters, not copies of the real ones.
//
// Variants:
//   theft   Monday 21 August 1911, grey morning, the museum closed: Peruggia in a white workers' smock walks in, puts his
//           hand on the glass case he helped build, lifts the painting off its hooks and carries it off to the right.
//           cues: inside (he walks in), glass (hand on the glass), lifts (off the hooks)
//   empty   the wall with its four bare hooks; a guard walks past without looking; the light goes from day to night to
//           day (28 hours).   cues: nobody, hours
//   crowd   September 1911: visitors queue to stare at the empty space; flowers at the foot of the wall.
//           cues: crowds, stare, hooks
//   back    4 January 1914: the painting is back on its wall, a packed room, photographers' flashes.
//           cues: back, famous
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { Figure, extra, walk, merge, Crowd, WALK_V, LOOKS as _L, type Pose } from "../rig";
import { Wall, Floor } from "../kit/room";
import { Flashes, Motes } from "../kit/fx";
import { cueOr, plan, depthT, wrap } from "../kit";
import { Mona, Gilt, OldMaster, GlassCase, Hook, LOOKS_M, WEARS_M } from "./common";

void _L;
const WORLD: [number, number] = [2400, 3400];
const REF: Box = [600, 1420, 1800, 2700];
const FLOOR_Y = 2330;
const MX = 1200; // the Mona Lisa: centre x, bottom y, size
const MB = 1880;
const MW = 240;
const MH = MW * 1.49;
const PY = 2470; // Peruggia's feet
const PS = 2.3;
const STAND = MX - 250; // where he stops, facing the painting (right)
const HOOKS: [number, number][] = [
  [MX - 96, MB - MH - 18],
  [MX + 96, MB - MH - 18],
  [MX - 96, MB - 40],
  [MX + 96, MB - 40],
];

/** The wall, the skylight, the two tiers of paintings (without the Mona Lisa). */
const Room: React.FC<{ fs: number; dimNight?: number }> = ({ fs }) => (
  <g>
    <Wall x0={-300} x1={2700} y0={-200} y1={FLOOR_Y} base="#4A4232" motif="#3E3628" kind="damask" dado="#3A2A1E" dadoH={330} uid="salon" />
    {/* the skylight band at the top */}
    <rect x={-300} y={-200} width={3000} height={420} fill="#C9CFCB" />
    {Array.from({ length: 16 }, (_, i) => (
      <line key={i} x1={-300 + i * 200} y1={-200} x2={-300 + i * 200} y2={220} stroke="#6A6E6A" strokeWidth={8} />
    ))}
    <rect x={-300} y={190} width={3000} height={60} fill="#8A7A5A" stroke={INK} strokeWidth={2} />
    <rect x={-300} y={250} width={3000} height={24} fill="#5A4A34" />
    {/* upper tier */}
    <OldMaster x={430} y={1240} w={560} h={620} seed={2} />
    <OldMaster x={1200} y={1180} w={760} h={600} seed={1} />
    <OldMaster x={1960} y={1240} w={520} h={640} seed={3} />
    {/* lower tier: a Correggio-like and a Titian-like on each side of the Mona Lisa, generic */}
    <OldMaster x={620} y={1900} w={400} h={430} seed={0} />
    <OldMaster x={1790} y={1890} w={430} h={380} seed={4} />
    <OldMaster x={60} y={1960} w={260} h={330} seed={5} />
    <OldMaster x={2330} y={1960} w={260} h={330} seed={6} />
    {/* the cartouche plate under the upper painting */}
    <rect x={1080} y={1205} width={240} height={34} fill="#D8C8A0" stroke={INK} strokeWidth={1.6} />
    {/* dust in the light from above */}
    <Motes x0={200} x1={2200} y0={300} y1={2200} t={fs} n={26} seed={4} color="#FFF8E6" r={3} up={0.4} />
  </g>
);

/** The low brass rail in front of the paintings (as in the 1911 photograph). */
const Rail: React.FC = () => (
  <g>
    {[-100, 500, 1100, 1700, 2300].map((x) => (
      <g key={x}>
        <rect x={x - 12} y={2720} width={24} height={230} fill="#8A6A2E" stroke={INK} strokeWidth={2} />
        <ellipse cx={x} cy={2950} rx={40} ry={12} fill="#6A5226" stroke={INK} strokeWidth={1.6} />
        <circle cx={x} cy={2716} r={18} fill="#C8A040" stroke={INK} strokeWidth={1.6} />
      </g>
    ))}
    <rect x={-300} y={2736} width={3000} height={16} fill="#C8A040" stroke={INK} strokeWidth={2} />
  </g>
);

/** The painting in its frame and glazed case, bottom centre at x, y. */
const Framed: React.FC<{ x: number; y: number; shine?: number; dim?: number }> = ({ x, y, shine = 0, dim = 0 }) => (
  <g>
    <Gilt x={x} y={y} w={MW} h={MH} b={30} />
    <Mona x={x} y={y} w={MW} dim={dim} />
    <GlassCase x={x} y={y} w={MW + 60} h={MH + 60} shine={shine} />
  </g>
);

const Hooks: React.FC<{ glint?: number }> = ({ glint = 0 }) => (
  <g>
    {/* the darker, unfaded patch of wall where the case hung */}
    <rect x={MX - MW / 2 - 70} y={MB - MH - 70} width={MW + 140} height={MH + 110} fill="#2E281E" opacity={0.28} />
    {HOOKS.map(([x, y], i) => (
      <Hook key={i} x={x} y={y} k={2.2} glint={glint} />
    ))}
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const day = (n: number) => n; // keep the call sites readable
  void day;
  if (v === "theft") {
    const inside = cueOr(cues, "inside", 6);
    const glass = cueOr(cues, "glass", 60);
    const lifts = cueOr(cues, "lifts", 110);
    const sp = 0.85;
    const walkIn = Math.max(0, Math.min(fs - inside, (STAND - 150) / (WALK_V * PS * sp)));
    const arrived = fs - inside >= (STAND - 150) / (WALK_V * PS * sp);
    let x = 150 + WALK_V * PS * sp * walkIn;
    const touch = ramp(fs, glass - 4, 6);
    const lift = ramp(fs, lifts - 3, 8);
    const leaveAt = lifts + 16;
    const out = Math.max(0, fs - leaveAt);
    x += WALK_V * PS * 0.75 * out;
    let pose: Pose;
    if (fs < inside || !arrived) pose = fs < inside ? { turn: 0.1 } : merge(walk(fs, sp), { turn: 0.15, pupil: 0.6 });
    else if (fs < lifts - 3) pose = { turn: 0.25 + 0.2 * touch, aF: [20 + 115 * touch, 10], aB: [8, 10], pupil: 0.8, head: -8 * touch, eyes: blink(fs, 5) ? 0 : 1 };
    else if (out <= 0) pose = { turn: 0.2, aF: [135 - 50 * lift, 20 + 30 * lift], aB: [120 - 50 * lift, 24 + 30 * lift], head: -6, lean: -4 * lift };
    else pose = merge(walk(fs, 0.75), { aF: [85, 50], aB: [75, 50], turn: 0.15, lean: -2 });
    const carried = fs >= lifts - 3;
    // the painting: on its hooks, then lifted (up 30), then carried in front of him
    const hx = carried ? (out > 0 ? x + 170 : MX + (x + 170 - MX) * lift) : MX;
    const hy = carried ? MB - 30 * Math.min(1, lift * 2) + (out > 0 || lift >= 1 ? Math.min(260, 260 * ramp(fs, lifts + 4, 10)) : 0) : MB;
    return (
      <g>
        <g transform={depthT(box, REF, 0.85)}>
          <Room fs={fs} />
          <Hooks glint={carried ? ramp(fs, lifts + 4, 6) : 0} />
          {!carried ? <Framed x={MX} y={MB} shine={touch} /> : null}
          <Floor x0={-300} x1={2700} y0={FLOOR_Y} y1={3800} c="#8A5E36" />
          {/* the grey morning light from the skylight */}
          <path d="M300,250 L2100,250 L2500,3400 L-100,3400 Z" fill="#E8EEF0" opacity={0.08} />
        </g>
        <Figure x={x} y={PY} s={PS} face={1} look={LOOKS_M.peruggia} wear={WEARS_M.smock} pose={pose} />
        {carried ? <Framed x={hx} y={hy} /> : null}
        <g transform={depthT(box, REF, 1.12)}>
          <Rail />
        </g>
      </g>
    );
  }
  if (v === "empty") {
    const nobody = cueOr(cues, "nobody", 4);
    const hours = cueOr(cues, "hours", 40);
    const g1 = wrap(-300 + 11 * Math.max(0, fs - nobody + 10), -400, 2900);
    // the light: day, the night (the room goes blue-dark), and the next day, on "hours"
    const night = ramp(fs, nobody + 6, 14) * (1 - ramp(fs, hours, 14));
    return (
      <g>
        <g transform={depthT(box, REF, 0.85)}>
          <Room fs={fs} />
          <Hooks glint={0.4 + 0.3 * Math.sin(fs * 0.2)} />
          <Floor x0={-300} x1={2700} y0={FLOOR_Y} y1={3800} c="#8A5E36" />
        </g>
        {/* a guard in uniform walks past and does not look */}
        <Figure x={g1} y={2520} s={2.2} face={1} look={{ ...extra(77, "man").look, hat: "kepi", hatColor: "#2A2E3A" }} wear={WEARS_M.guard} pose={merge(walk(fs, 0.8), { turn: 0.1, pupil: 0.9 })} />
        <g transform={depthT(box, REF, 1.12)}>
          <Rail />
        </g>
        <rect x={-500} y={-500} width={3400} height={4400} fill="#0B1230" opacity={0.62 * night} />
        {night > 0.3 ? (
          // a night watchman's lantern crossing the dark
          <circle cx={wrap(2600 - 18 * fs, -300, 2900)} cy={2150} r={120} fill="#FFD98A" opacity={0.25 * night} />
        ) : null}
      </g>
    );
  }
  // crowd / back: visitors seen from behind, packed in front of the wall
  const backV = v === "back";
  const crowds = cueOr(cues, "crowds", backV ? 0 : 4);
  const ppl = (k: number) => ramp(fs, crowds + k * 5, 10);
  const famous = cueOr(cues, "famous", 40);
  return (
    <g>
      <g transform={depthT(box, REF, 0.85)}>
        <Room fs={fs} />
        {backV ? <Framed x={MX} y={MB} shine={0.4 + 0.3 * Math.sin(fs * 0.15)} /> : <Hooks glint={0.3} />}
        {/* flowers left at the foot of the empty wall */}
        {!backV ? (
          <g transform={`translate(${MX - 60},${FLOOR_Y + 30})`}>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${i * 70},${i * 8}) rotate(${-20 + i * 18})`}>
                <path d="M0,0 L-6,-110" stroke="#3F5A2E" strokeWidth={6} />
                {[0, 1, 2, 3].map((j) => (
                  <circle key={j} cx={-6 + (j % 2) * 16 - 8} cy={-110 - Math.floor(j / 2) * 16} r={13} fill={["#E8E0F0", "#F0D060", "#E8A0B0", "#F4F0E8"][(i + j) % 4]} stroke={INK} strokeWidth={1.4} />
                ))}
              </g>
            ))}
          </g>
        ) : null}
        <Floor x0={-300} x1={2700} y0={FLOOR_Y} y1={3800} c="#8A5E36" />
      </g>
      <g opacity={ppl(0)}>
        <Crowd x0={-100} x1={2500} y={2560} s={2.2} n={11} seed={backV ? 31 : 21} fs={fs} />
      </g>
      <g transform={depthT(box, REF, 1.06)} opacity={ppl(1)}>
        <Crowd x0={-200} x1={2600} y={2860} s={2.7} n={9} seed={backV ? 32 : 22} fs={fs} clap={backV ? famous : undefined} />
      </g>
      <g transform={depthT(box, REF, 1.14)} opacity={ppl(2)}>
        <Crowd x0={-300} x1={2700} y={3260} s={3.4} n={7} seed={backV ? 33 : 23} fs={fs} />
      </g>
      {backV ? <Flashes x0={300} x1={2100} y0={2300} y1={2900} t={fs} rate={0.25} seed={6} r={90} /> : null}
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>, _a: number, v: string): Box => {
  if (v === "theft") {
    const inside = cueOr(cues, "inside", 6);
    const glass = cueOr(cues, "glass", 60);
    const lifts = cueOr(cues, "lifts", 110);
    return plan(f, [
      [0, [500, 1500, 1500, 2600], 0],
      [inside + 4, [550, 1450, 1450, 2550], 30],
      [glass - 6, [MX - 470, 1430, MX + 230, 2120], 10],
      [lifts - 2, [MX - 520, 1400, MX + 460, 2560], 10],
      [lifts + 18, [MX + 100, 1450, MX + 1100, 2600], 24],
    ]);
  }
  if (v === "empty") {
    const hours = cueOr(cues, "hours", 40);
    return plan(f, [
      [0, [520, 1380, 1880, 2700], 0],
      [hours - 8, [MX - 300, 1180, MX + 300, 2000], 14],
    ]);
  }
  if (v === "back") {
    const famous = cueOr(cues, "famous", 40);
    return plan(f, [
      [0, [MX - 520, 1380, MX + 520, 2600], 0],
      [famous - 6, [MX - 330, 1400, MX + 330, 2120], 16],
    ]);
  }
  const stare = cueOr(cues, "stare", 24);
  const hooks = cueOr(cues, "hooks", 44);
  return plan(f, [
    [0, [380, 1700, 2020, 3300], 0],
    [stare - 4, [600, 1500, 1800, 2900], 18],
    [hooks - 4, [MX - 300, 1360, MX + 300, 1960], 12],
  ]);
};

export const salon1911: TableauScene = { world: WORLD, ground: "#3E3628", camera, Art, paper: 0.06 };
