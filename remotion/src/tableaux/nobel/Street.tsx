// Paris, a boulevard of the 1880s-1890s, seen across the roadway: shops and Haussmann facades at the back, the far
// sidewalk (café, Morris column, plane trees), the roadway with fiacres, our sidewalk where the action is, and
// passers-by right in front of the lens.
//
// Variants:
//   news  15 April 1888, morning: a newsboy waves Le Figaro; the camera pushes into the HORS PARIS column.
//         cues: paper (he holds it out), death (the whole page), nobel (the column, the underline)
//   cafe  the same street, a café terrace on our sidewalk: a man reads the article aloud to two others.
//         cues: read (he starts), insult (push into the sentence), laugh, shrug (he folds the paper)
//   night winter 1897, night: Ragnar Sohlman walks to a fiacre with his bag; it trots off past the banks.
//         cues: sohlman (tag), go (the fiacre leaves)
//   end   the opening again (it loops onto frame 0), with Alfred, alive, who stops and smiles at us.
//         cues: alfred (he enters), smile, end (the last frame = the opening's first frame)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, talk, blink, type P } from "../art";
import { Figure, LOOKS, WEARS, extra, walk, SIT, merge, bone, WALK_V } from "../rig";
import { Facade, GasLamp, Kiosk, MorrisColumn, PlaneTree, CafeTable, BistroChair, Fiacre, Cobbles, Sidewalk, tinter, type Shop } from "../kit/city";
import { Figaro } from "../kit/props";
import { cueOr, plan, depthT, rnd, wrap } from "../kit";

const WORLD: [number, number] = [3000, 3700];
const REF: Box = [960, 1760, 1960, 2900];
const Y_FAC = 1650; // facades' base
const K_FAC = 0.6;
const Y_FAR = 1735; // far sidewalk walkers
const K_FAR = 0.62;
const Y_ROAD = 2190;
const Y_NEAR = 2700; // our sidewalk
const K_NEAR = 1.4;
const Y_FORE = 3330; // passers-by right in front of the lens
const K_FORE = 2.1;

const DAY_SHOPS: Shop[] = [
  { name: "CAFÉ DU COMMERCE", band: "#7A1F1A", awning: ["#9E2B25", "#EFE6D2"], goods: "bottles" },
  { name: "BOULANGERIE", band: "#2E4A3A", goods: "bread", awning: ["#3F6B4F", "#EFE6D2"] },
  { name: "LIBRAIRIE", band: "#22304A", goods: "books", awning: ["#2F4D73", "#EFE6D2"] },
  { name: "PHARMACIE", band: "#3F6B4F", goods: "bottles" },
  { name: "TABAC", band: "#8E2A22", goods: "papers", awning: ["#C9962E", "#EFE6D2"] },
  { name: "CHAPELLERIE", band: "#3A2A20", goods: "books", awning: ["#7A1F1A", "#EFE6D2"] },
];
const NIGHT_SHOPS: Shop[] = [
  { name: "BANQUE", band: "#1E2A3A", letters: "#E3C46E", glow: true },
  { name: "AGENT DE CHANGE", band: "#2A2020", letters: "#E3C46E", glow: true },
  { name: "BANQUE", band: "#22304A", letters: "#E3C46E", glow: true },
  { name: "CRÉDIT", band: "#1E2A3A", letters: "#E3C46E", glow: true },
  { name: "BANQUE", band: "#2A2020", letters: "#E3C46E", glow: true },
  { name: "CAFÉ", band: "#5E1915", glow: true },
];
const BAYS = [5, 6, 4, 6, 5, 4];

type Walker = { x0: number; dir: 1 | -1; y: number; k: number; speed: number; kind: "man" | "woman" | "gent" | "worker"; seed: number };
const walkers = (seed: number, n: number, y: number, k: number, spread = 30): Walker[] =>
  Array.from({ length: n }, (_, i) => {
    const r = (j: number) => rnd(seed + i * 3.1, j);
    return {
      x0: r(1) * 3200 - 100,
      dir: r(2) > 0.5 ? 1 : -1,
      y: y + (r(3) - 0.5) * spread,
      k: k * (0.94 + r(4) * 0.1),
      speed: 0.75 + r(5) * 0.4,
      kind: (["man", "woman", "gent", "worker", "woman", "gent"] as const)[Math.floor(r(6) * 6)],
      seed: seed * 10 + i,
    };
  });
const FAR_W = walkers(11, 10, Y_FAR, K_FAR);
const NEAR_W: Walker[] = [
  { x0: 2350, dir: -1, y: Y_NEAR - 95, k: K_NEAR * 0.95, speed: 0.9, kind: "gent", seed: 501 },
  { x0: 520, dir: 1, y: Y_NEAR - 70, k: K_NEAR * 0.96, speed: 0.8, kind: "woman", seed: 502 },
  { x0: 2950, dir: -1, y: Y_NEAR - 50, k: K_NEAR * 0.97, speed: 1.05, kind: "man", seed: 503 },
];
const FORE_W: Walker[] = [
  { x0: 1900, dir: -1, y: Y_FORE, k: K_FORE, speed: 0.7, kind: "woman", seed: 601 },
  { x0: 560, dir: 1, y: Y_FORE + 40, k: K_FORE * 1.04, speed: 0.8, kind: "gent", seed: 602 },
];

const WalkerFig: React.FC<{ w: Walker; t: number; tint?: [string, number] }> = ({ w, t, tint }) => {
  const e = extra(w.seed, w.kind);
  const x = wrap(w.x0 + w.dir * WALK_V * w.k * w.speed * t, -400, 3400);
  return <Figure x={x} y={w.y} s={w.k} face={w.dir} look={e.look} wear={e.wear} pose={walk(t, w.speed, w.seed)} tint={tint} />;
};

// the newsboy: where his hand is, and the paper in it
const NB_X = 1330;
const NB_S = 1.42;
const handAt = (arm: [number, number]): P => {
  const sh: P = [NB_X + 11 * NB_S, Y_NEAR - 221 * NB_S];
  return bone(bone(sh, 58 * NB_S, arm[0]), 52 * NB_S, arm[0] + arm[1]);
};
const PAPER_S = 0.8 * K_NEAR;
const paperAt = (t: number, cueP: number) => {
  const down = ramp(t, cueP - 9, 9);
  const wave = Math.sin(Math.floor(t / 2.5) * 1.3) * 9 * (1 - down);
  const arm: [number, number] = [165 + wave + (72 - 165 - wave) * down, 4 + 20 * down];
  const h = handAt(arm);
  // overhead the hand holds the bottom of the page; held out, its lower left corner
  const x = h[0] + 128 * PAPER_S * down;
  const y = h[1] + (14 + 40 * down) * PAPER_S;
  return { x, y, s: PAPER_S, arm, armB: [10 + 62 * down, 30 + 20 * down] as [number, number], rot: -4 * (1 - down) + wave * 0.15 };
};

const Art: React.FC<ArtProps> = ({ fs, cues, v, box }) => {
  const night = v === "night";
  const end = v === "end";
  const cafe = v === "cafe";
  const L = cueOr(cues, "end", 180);
  const t = end ? fs - L + 15 : fs; // the end variant arrives exactly on the opening's first frame (the hook starts 15 frames in)
  const tint: [string, number] | undefined = night ? ["#1B2440", 0.5] : undefined;
  const farTint: [string, number] = night ? ["#1B2440", 0.58] : ["#BFD0D6", 0.08];
  const T = tinter(tint);
  const TF = tinter(farTint);
  const shops = night ? NIGHT_SHOPS : DAY_SHOPS;
  const fac: React.ReactNode[] = [];
  let fx = -160;
  BAYS.forEach((b, i) => {
    fac.push(<Facade key={i} x={fx} y={Y_FAC} k={K_FAC} bays={b} seed={i * 17 + 3} shop={shops[i]} lit={night ? 1 : 0} T={TF} door={i % 2 ? 0 : b - 1} stone={i % 2 ? "#D8C29A" : "#CDB68C"} />);
    fx += b * 170 * K_FAC;
  });
  const cP = cueOr(cues, "paper", 47);
  const Pp = paperAt(t, cP);
  const shout = talk(t, -999, 9999, 3);
  const fiacreX = wrap(2900 - 21 * t, -800, 3700);
  const fiacre2X = wrap(-300 + 15 * t, -800, 3700);
  return (
    <g>
      {/* sky, facades and the far sidewalk: the farthest plane */}
      <g transform={depthT(box, REF, 0.72)}>
        <rect x={-500} y={-300} width={4000} height={Y_FAC + 360} fill={night ? "#0E1428" : "#C6D6DC"} />
        {fac}
        <Sidewalk x0={-500} x1={3500} y0={Y_FAC} y1={Y_FAR + 40} c={night ? "#6A6A70" : "#B9AC90"} T={TF} />
        {!night ? (
          <g>
            {[120, 330].map((cx, i) => (
              <g key={i}>
                <CafeTable x={cx} y={Y_FAR - 4} k={K_FAR} T={TF} />
                <Figure x={cx - 50} y={Y_FAR - 4} s={K_FAR} look={extra(40 + i, "gent").look} wear={extra(40 + i, "gent").wear} pose={merge(SIT, { aF: [70, 50], mouth: talk(t, 0, 999, i) * 0.6 })} tint={farTint} />
                <Figure x={cx + 50} y={Y_FAR - 4} s={K_FAR} face={-1} look={extra(50 + i, "woman").look} wear={extra(50 + i, "woman").wear} pose={merge(SIT, { aF: [60, 70] })} tint={farTint} />
              </g>
            ))}
          </g>
        ) : null}
        <MorrisColumn x={1960} y={Y_FAR + 10} k={K_FAR * 1.05} T={TF} />
        {FAR_W.map((w, i) => (
          <WalkerFig key={i} w={w} t={t} tint={farTint} />
        ))}
        {[260, 1250, 2300].map((tx, i) => (
          <PlaneTree key={i} x={tx} y={Y_FAR + 30} k={K_FAR * 1.2} T={TF} bare={night} seed={i + 2} sway={Math.sin(t / 25 + i) * 0.6} />
        ))}
        {[760, 1760, 2760].map((lx, i) => (
          <GasLamp key={i} x={lx} y={Y_FAR + 30} k={K_FAR * 1.15} T={TF} on={night ? 1 : 0} />
        ))}
      </g>
      {/* the roadway */}
      <g transform={depthT(box, REF, 0.88)}>
        <Cobbles x0={-500} x1={3500} y0={Y_FAR + 40} y1={2330} c={night ? "#3E424C" : "#7E7262"} T={T} wet={night ? 0.8 : 0} />
        {night ? [760, 1760, 2760].map((lx, i) => <ellipse key={i} cx={lx} cy={2050} rx={60} ry={260} fill="#F3C470" opacity={0.18} />) : null}
        {!night ? <Fiacre x={fiacre2X} y={1975} k={0.78} dist={15 * t} T={TF} tint={farTint} body="#2E4A3A" coachman={extra(77, "man")} /> : null}
        {!night ? <Fiacre x={fiacreX} y={Y_ROAD} k={0.95} face={-1} dist={21 * t} T={T} tint={tint} body="#5E1915" coachman={extra(78, "man")} /> : null}
      </g>
      {/* our sidewalk */}
      <g>
        <Sidewalk x0={-500} x1={3500} y0={2300} y1={3800} c={night ? "#5A5A62" : "#A39478"} T={T} />
        <rect x={-500} y={2300} width={4000} height={1500} fill="url(#shD)" opacity={0.7} />
        {!night ? <Pigeons t={t} fly={cueOr(cues, "paper", 47)} /> : null}
        {!night && !cafe ? <Kiosk x={620} y={Y_NEAR - 40} k={K_NEAR * 0.95} T={T} /> : null}
        <GasLamp x={2420} y={Y_NEAR - 40} k={K_NEAR * 1.05} T={T} on={night ? 1 : 0} />
        {NEAR_W.filter((w) => w.y < Y_NEAR).map((w, i) => (
          <WalkerFig key={i} w={w} t={t} tint={tint} />
        ))}
        {v === "news" || end ? (
          <g>
            {/* the newsboy: the paper waved overhead, then held out to us */}
            <Figure
              x={NB_X}
              y={Y_NEAR}
              s={NB_S}
              look={{ ...extra(7, "boy").look, cheek: 0.9 }}
              wear={{ style: "sack", coat: "#6A4A30", trousers: "#4A433A", tie: "#9E2B25", shirt: "#E8E0CC" }}
              pose={{ aF: Pp.arm, aB: Pp.armB, mouth: 0.3 + shout * 0.7, eyes: 1.25, brow: 0.8, turn: 0.45 + 0.25 * ramp(t, cP, 10), handF: "fist", lB: [-4, 2], lF: [8, 4] }}
            />
            <g transform={`translate(${Pp.x},${Pp.y}) scale(${Pp.s}) rotate(${Pp.rot})`}>
              <Figaro mark={ramp(t, cueOr(cues, "nobel", 95), 10)} />
            </g>
          </g>
        ) : null}
        {cafe ? <Terrace t={t} cues={cues} /> : null}
        {night ? <NightAction fs={fs} cues={cues} /> : null}
        {end ? <AlfredPasses t={fs} cues={cues} /> : null}
        {NEAR_W.filter((w) => w.y >= Y_NEAR).map((w, i) => (
          <WalkerFig key={i} w={w} t={t} tint={tint} />
        ))}
      </g>
      {/* morning light: long warm beams from the upper left */}
      {!night ? (
        <g style={{ mixBlendMode: "screen" }}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${-300 + i * 760},${-300} L${120 + i * 760},${-300} L${2300 + i * 520},${3800} L${1600 + i * 520},${3800} Z`} fill="#FFE6A8" opacity={0.08} />
          ))}
        </g>
      ) : (
        <rect x={-500} y={-300} width={4000} height={4300} fill="#0A0F22" opacity={0.16} />
      )}
      {/* the nearest plane: passers-by brushing past the lens */}
      <g transform={depthT(box, REF, 1.35)}>
        {FORE_W.map((w, i) => (
          <WalkerFig key={i} w={w} t={t} tint={night ? ["#0A0F22", 0.62] : ["#2A2018", 0.18]} />
        ))}
      </g>
    </g>
  );
};

// ---- café terrace (variant cafe) -------------------------------------------------------------------------------------
const READER_X = 1180;
const R_PAPER = { x: READER_X + 130 * K_NEAR, y: Y_NEAR - 10 - 118 * K_NEAR, s: 0.6 * K_NEAR };
const Terrace: React.FC<{ t: number; cues: Record<string, number> }> = ({ t, cues }) => {
  const read = cueOr(cues, "read", 6);
  const laugh = cueOr(cues, "laugh", 60);
  const shrug = cueOr(cues, "shrug", 9999);
  const reading = talk(t, read, read + 120, 2);
  const fold = ramp(t, shrug, 10);
  const y = Y_NEAR - 10;
  const k = K_NEAR;
  const laughing = t > laugh && t < laugh + 70;
  const lbob = laughing ? Math.abs(Math.sin(Math.floor(t / 2.5) * 1.4)) * 6 : 0;
  const shake = t > laugh + 6 ? Math.sin(Math.floor(t / 2.5) * 1.6) * 9 : 0;
  const waiterX = wrap(2700 - 8 * t, -400, 3400);
  const reader = { look: { ...extra(61, "gent").look, hat: "top" as const, glasses: true }, wear: extra(61, "gent").wear };
  return (
    <g>
      <BistroChair x={READER_X - 40} y={y} k={k} face={1} />
      <CafeTable x={READER_X + 170} y={y + 30} k={k} cups={2} glass />
      <Figure x={READER_X - 50} y={y} s={k} look={reader.look} wear={reader.wear} pose={merge(SIT, { aF: [80, 36], aB: [72, 44], mouth: fold > 0 ? 0 : reading, brow: 0.6 * (1 - fold), lean: 4 })} />
      <g transform={`translate(${R_PAPER.x},${R_PAPER.y}) scale(${R_PAPER.s * (1 - fold * 0.5)},${R_PAPER.s})`}>
        <Figaro mark2={ramp(t, cueOr(cues, "insult", 70), 26)} />
      </g>
      <BistroChair x={READER_X + 400} y={y + 20} k={k} face={-1} />
      <Figure x={READER_X + 410} y={y + 20} s={k} face={-1} look={extra(62, "gent").look} wear={extra(62, "gent").wear} pose={merge(SIT, { aF: [laughing ? 120 : 60, laughing ? 60 : 70], bob: lbob, mouth: laughing ? 0.9 : 0, eyes: laughing ? 0.1 : 1, smile: laughing ? 1 : 0.2, head: laughing ? -10 : 0 })} />
      <BistroChair x={READER_X + 260} y={y + 160} k={k * 1.08} face={-1} />
      <Figure x={READER_X + 280} y={y + 160} s={k * 1.08} face={-1} look={{ ...extra(63, "man").look, hat: "bowler" }} wear={extra(63, "man").wear} pose={merge(SIT, { aF: [40, 60], head: shake * 0.3, turn: 0.2 + shake * 0.02, brow: -0.8, smile: -0.6 })} />
      <Figure
        x={waiterX}
        y={y + 100}
        s={k}
        face={-1}
        look={{ ...extra(64, "man").look, hat: "none", mous: "full" }}
        wear={{ style: "apron", coat: "#1E1A17", vest: "#1E1A17", shirt: "#F2EEE4", apron: "#F4F0E6", trousers: "#1E1A17" }}
        pose={merge(walk(t, 0.9, 1), { aF: [95, 80] })}
        hold={{
          el: (
            <g>
              <ellipse cx={0} cy={-6} rx={46} ry={8} fill="#B8BCC0" stroke={INK} strokeWidth={1.6} />
              <path d="M-18,-10 L-10,-10 L-11,-36 L-17,-36 Z M10,-10 L18,-10 L17,-30 L11,-30 Z" fill="#C9962E" stroke={INK} strokeWidth={1.2} />
            </g>
          ),
          upright: true,
        }}
      />
    </g>
  );
};

// ---- night: Sohlman and the fiacre (variant night) ------------------------------------------------------------------
const NIGHT_TINT: [string, number] = ["#1B2440", 0.42];
const FIACRE_X = 1260;
const NightAction: React.FC<{ fs: number; cues: Record<string, number> }> = ({ fs, cues }) => {
  const go = cueOr(cues, "go", 70);
  const out = cueOr(cues, "sohlman", 0);
  const sx = 430 + Math.max(0, Math.min(go - 4, fs) - out) * WALK_V * K_NEAR * 0.85;
  const walking = fs > out && fs < go - 4;
  const inCab = fs >= go - 4;
  const moved = Math.max(0, fs - go) * 22 * ramp(fs, go, 12);
  const sohl = { look: { ...LOOKS.sohlman, hat: "bowler" as const }, wear: WEARS.sohlman };
  return (
    <g>
      <Fiacre
        x={FIACRE_X + moved}
        y={Y_NEAR - 120}
        k={1.12}
        face={1}
        dist={moved}
        lamps={1}
        T={tinter(NIGHT_TINT)}
        tint={NIGHT_TINT}
        coachman={{ look: { ...extra(91, "man").look, hat: "top" }, wear: { style: "overcoat", coat: "#2A2B30" } }}
        gait={fs > go ? "trot" : "stand"}
        inside={
          inCab ? (
            <g transform="translate(-36,-140) scale(0.9)">
              <Figure x={0} y={0} s={1} look={sohl.look} wear={sohl.wear} pose={{ hipY: 120, aF: [60, 70], turn: 0.3 }} tint={NIGHT_TINT} shadow={0} />
            </g>
          ) : null
        }
      />
      {!inCab ? (
        <Figure
          x={sx}
          y={Y_NEAR + 40}
          s={K_NEAR}
          look={sohl.look}
          wear={sohl.wear}
          tint={NIGHT_TINT}
          pose={merge(walking ? walk(fs, 0.85, 0) : {}, { aB: [walking ? 10 : 6, 30], turn: fs < out + 30 ? 0.35 : 0, brow: -0.3 })}
          holdB={{ el: <BankBag />, upright: true }}
        />
      ) : null}
    </g>
  );
};

const BankBag: React.FC = () => (
  <g>
    <path d="M-34,4 L34,4 L40,58 L-40,58 Z" fill="#3A2418" stroke={INK} strokeWidth={2} />
    <path d="M-20,4 Q0,-22 20,4" fill="none" stroke="#3A2418" strokeWidth={6} />
    <rect x={-6} y={16} width={12} height={10} fill="#C8A040" />
  </g>
);

// ---- the end: Alfred alive in the street (variant end) ---------------------------------------------------------------
const AlfredPasses: React.FC<{ t: number; cues: Record<string, number> }> = ({ t, cues }) => {
  const enter = cueOr(cues, "alfred", 0);
  const smile = cueOr(cues, "smile", 30);
  const L = cueOr(cues, "end", 180);
  const stopAt = smile - 6;
  const walking = t < stopAt;
  const x = 2350 - Math.max(0, Math.min(t, stopAt) - enter) * WALK_V * K_NEAR * 0.8;
  const leave = ramp(t, L - 12, 10);
  return (
    <g opacity={1 - leave}>
      <Figure
        x={x}
        y={Y_NEAR + 120}
        s={K_NEAR * 1.05}
        face={-1}
        look={{ ...LOOKS.alfred55, hat: "top" }}
        wear={WEARS.alfred}
        pose={merge(walking ? walk(t, 0.8, 0.5) : { aF: [ramp(t, smile, 8) * 150, 20] }, {
          turn: walking ? 0.1 : 0.85 * ramp(t, smile - 4, 6),
          smile: walking ? 0 : 0.9 * ramp(t, smile, 6),
          eyes: blink(t, 11) ? 0 : 1,
          brow: walking ? 0 : 0.5,
        })}
      />
    </g>
  );
};

// ---- camera ----------------------------------------------------------------------------------------------------------
const OPEN: Box = [960, 1760, 1960, 2900];
const camera = (f: number, cues: Record<string, number>, _aspect: number, v: string): Box => {
  if (v === "news" || v === "") {
    const cP = cueOr(cues, "paper", 47);
    const Pp = paperAt(cP + 12, cP);
    const ps = Pp.s;
    const page: Box = [Pp.x - 190 * ps, Pp.y - 430 * ps, Pp.x + 190 * ps, Pp.y + 20 * ps];
    // the article and, at its left, the boy's shouting face
    const column: Box = [NB_X - 70 * NB_S, Pp.y + (-400 + 140) * ps, Pp.x + (-136 + 96) * ps, Pp.y + (-400 + 304) * ps];
    return plan(f, [
      [0, OPEN, 0],
      [cP - 6, [NB_X - 300, Y_NEAR - 700, Pp.x + 320, Y_NEAR + 60], 16],
      [cueOr(cues, "death", 73) - 4, page, 14],
      [cueOr(cues, "nobel", 95) - 16, column, 16],
    ]);
  }
  if (v === "cafe") {
    const ps = R_PAPER.s;
    const sentence: Box = [R_PAPER.x + (-136 - 120) * ps, R_PAPER.y + (-400 + 196) * ps, R_PAPER.x + (-136 + 100) * ps, R_PAPER.y + (-400 + 312) * ps];
    return plan(f, [
      [0, [READER_X - 420, Y_NEAR - 760, READER_X + 700, Y_NEAR + 200], 0],
      [cueOr(cues, "insult", 70) - 14, sentence, 14],
      [cueOr(cues, "laugh", 9999) - 4, [READER_X - 220, Y_NEAR - 680, READER_X + 640, Y_NEAR + 140], 10],
      [cueOr(cues, "shrug", 9999) - 4, [READER_X - 460, Y_NEAR - 780, READER_X + 740, Y_NEAR + 220], 12],
    ]);
  }
  if (v === "night") {
    const go = cueOr(cues, "go", 70);
    const box = plan(f, [
      [0, [150, Y_NEAR - 800, 1300, Y_NEAR + 180], 0],
      [cueOr(cues, "sohlman", 0) + 10, [260, Y_NEAR - 600, 1060, Y_NEAR + 140], 30],
      [go - 12, [FIACRE_X - 640, Y_NEAR - 900, FIACRE_X + 760, Y_NEAR + 160], 12],
    ]);
    const dx = Math.max(0, f - go) * 22 * ramp(f, go, 12) * 0.92;
    return [box[0] + dx, box[1], box[2] + dx, box[3]];
  }
  // end: from Alfred's smile back to the opening frame
  const smile = cueOr(cues, "smile", 30);
  const L = cueOr(cues, "end", 180);
  return plan(
    f,
    [
      [0, [1250, 1750, 2550, 2950], 0],
      [smile - 8, [1500, 2100, 2350, 2950], 12],
      [L - 14, plan(15, [[0, OPEN, 0]]), 12], // = the opening's camera on its first frame
    ],
    f > L - 14 ? 0 : 0.018,
  );
};

const tags = (f: number, cues: Record<string, number>, v: string) =>
  v === "night" ? [{ name: "Ragnar Sohlman", role: "Nobel's assistant", t: ramp(f, cueOr(cues, "sohlman", 0) + 4, 8) * (1 - ramp(f, cueOr(cues, "go", 70) - 8, 6)) }] : [];

/** Pigeons pecking on the sidewalk; they fly off when the paper comes down. */
const Pigeons: React.FC<{ t: number; fly: number }> = ({ t, fly }) => (
  <g>
    {[
      [980, Y_NEAR + 190, 1],
      [1080, Y_NEAR + 230, -1],
      [1900, Y_NEAR + 210, -1],
    ].map(([x, y, d], i) => {
      const up = Math.max(0, t - fly + 4 - i * 2);
      const peck = up > 0 ? 0 : Math.floor((t + i * 7) / 2.5) % 6 === 0 ? 10 : 0;
      const flap = up > 0 ? Math.sin(Math.floor(up / 2) * 2.2) * 18 : 0;
      return (
        <g key={i} transform={`translate(${x + up * 14 * d},${y - up * 22}) scale(${1.5 * d},1.5)`}>
          <ellipse cx={0} cy={-14} rx={20} ry={11} fill="#7C8088" stroke={INK} strokeWidth={1.6} />
          <path d={`M-4,-18 L-26,${-26 - flap} L-14,-10 Z`} fill="#5E626A" stroke={INK} strokeWidth={1.4} />
          <g transform={`rotate(${peck * 3} 14 -20)`}>
            <circle cx={16} cy={-26 + peck} r={7} fill="#6A6E78" stroke={INK} strokeWidth={1.4} />
            <path d={`M22,${-26 + peck} l6,2 l-6,2 Z`} fill="#C9962E" />
            <circle cx={18} cy={-28 + peck} r={1.4} fill="#C9962E" />
          </g>
          <path d="M-18,-12 L-30,-8 L-18,-6 Z" fill="#5E626A" />
          {up === 0 ? <path d="M-2,-4 l-2,8 M4,-4 l2,8" stroke="#B8604A" strokeWidth={2} /> : null}
        </g>
      );
    })}
  </g>
);

export const street: TableauScene = { world: WORLD, ground: "#C6D6DC", camera, Art, tags, paper: 0.1 };
