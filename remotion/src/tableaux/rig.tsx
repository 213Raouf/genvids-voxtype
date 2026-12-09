// Characters for the tableaux: a jointed figure (bones with absolute angles), costumes from the 1860s to today, heads
// that talk, blink, frown and turn towards the camera. Flat colours, an ink line and one shared shading gradient per
// shape (no SVG filter): a crowd of them stays cheap to render.
//
// Coordinates: a figure stands with its feet at (0, 0), facing +x, about 290 units tall at s = 1 (1 unit ~ 6 mm).
// Angles of the limbs are absolute, in degrees: 0 = hanging straight down, 90 = pointing forward (where the figure
// faces), 180 = straight up, -90 = backwards. An elbow bends forward (+), a knee bends backward (+).
import React from "react";
import { INK, blob, curve, limb, type P } from "./art";

const rad = (d: number) => (d * Math.PI) / 180;
export const bone = (p: P, len: number, ang: number): P => [p[0] + Math.sin(rad(ang)) * len, p[1] + Math.cos(rad(ang)) * len];
const rot = (p: P, c: P, deg: number): P => {
  const a = rad(deg);
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPts = (a: P[], b: P[], t: number): P[] => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)]);
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];

// ---- colours ---------------------------------------------------------------------------------------------------
const hex = (c: string) => {
  const n = parseInt(c.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Mix two #rrggbb colours. */
export const mix = (a: string, b: string, t: number): string => {
  if (t <= 0 || !a.startsWith("#") || !b.startsWith("#")) return a;
  const A = hex(a);
  const B = hex(b);
  const m = A.map((v, i) => Math.round(v + (B[i] - v) * Math.min(1, t)));
  return `#${((1 << 24) + (m[0] << 16) + (m[1] << 8) + m[2]).toString(16).slice(1)}`;
};
export const dark = (c: string, t = 0.25) => mix(c, "#000000", t);
export const light = (c: string, t = 0.25) => mix(c, "#FFFFFF", t);

// ---- looks and costumes ------------------------------------------------------------------------------------------
export type Hair = "short" | "receding" | "swept" | "bald" | "updo" | "bun" | "long" | "crop";
export type Beard = "none" | "full" | "long" | "chin" | "chops" | "stubble";
export type Mous = "none" | "full" | "thin" | "walrus";
export type Hat = "none" | "top" | "bowler" | "cap" | "kepi" | "ladies" | "bonnet" | "boater";
export type Look = {
  skin: string;
  hair: string;
  style: Hair;
  beard?: Beard;
  beardColor?: string;
  mous?: Mous;
  hat?: Hat;
  hatColor?: string;
  brows?: string;
  glasses?: boolean;
  lines?: number; // age lines 0..1
  cheek?: number; // blush 0..1
};
export type Style = "frock" | "sack" | "tails" | "uniform" | "smock" | "shirt" | "apron" | "dress" | "overcoat" | "gown" | "lab";
export type Wear = {
  style: Style;
  coat: string;
  trousers?: string;
  vest?: string;
  shirt?: string;
  tie?: string;
  shoes?: string;
  trim?: string; // gold of a uniform, ribbon of a hat
  sash?: string;
  skirt?: string; // dress
  apron?: string;
  gloves?: string;
  rolled?: boolean; // shirt sleeves rolled up
};

export type Pose = {
  lean?: number; // torso, + forward
  head?: number; // head tilt, + chin down
  turn?: number; // 0 three-quarter .. 1 facing the camera
  aB?: [number, number]; // back arm: shoulder angle, elbow bend
  aF?: [number, number]; // front arm
  lB?: [number, number]; // back leg: hip angle, knee bend
  lF?: [number, number];
  hipY?: number; // height of the pelvis above the feet (148 standing, ~95 on a chair)
  bob?: number; // the body drops by this (walk, laugh)
  mouth?: number; // 0..1 open
  smile?: number; // -1 (down) .. 1 (smile)
  brow?: number; // -1 frown .. 1 raised
  eyes?: number; // 0 closed, 1 open, 1.4 wide
  pupil?: number; // -1..1 look back/forward
  handF?: "open" | "fist" | "point";
  handB?: "open" | "fist" | "point";
};

/** Something held: drawn at the hand. `upright` keeps it level (a paper, a glass); otherwise it follows the forearm
 * (+y along the fingers). */
export type Hold = { el: React.ReactNode; upright?: boolean; behind?: boolean };

// ---- head ----------------------------------------------------------------------------------------------------------
// three-quarter (facing right) and front outlines, interpolated by `turn`
const HEAD0: P[] = [[0, -27], [13, -23], [20, -12], [22, 0], [20, 12], [12, 23], [2, 26], [-9, 20], [-16, 10], [-20, -2], [-19, -14], [-11, -24]];
const HEAD1: P[] = [[0, -27], [13, -23], [19, -12], [20, 1], [17, 13], [9, 23], [0, 26], [-9, 23], [-17, 13], [-20, 1], [-19, -12], [-13, -23]];
const BEARD: Record<string, [P[], P[]]> = {
  full: [
    [[-7, -2], [-6, 10], [0, 24], [10, 32], [19, 26], [23, 13], [21, 5], [14, 8], [6, 6], [0, -1]],
    [[-20, -2], [-19, 12], [-10, 27], [0, 32], [10, 27], [19, 12], [20, -2], [10, 8], [0, 6], [-10, 8]],
  ],
  long: [
    [[-8, -3], [-7, 16], [-1, 42], [9, 60], [19, 46], [24, 22], [21, 5], [14, 8], [6, 6], [0, -1]],
    [[-21, -3], [-20, 18], [-12, 44], [0, 60], [12, 44], [20, 18], [21, -3], [10, 8], [0, 6], [-10, 8]],
  ],
  chin: [
    [[2, 14], [3, 22], [9, 33], [16, 30], [19, 20], [17, 16], [12, 18], [8, 18], [5, 16], [3, 14]],
    [[-8, 16], [-7, 24], [-3, 33], [0, 35], [3, 33], [7, 24], [8, 16], [3, 19], [0, 19], [-3, 19]],
  ],
  chops: [
    [[-7, -4], [-7, 8], [-2, 18], [6, 22], [10, 18], [6, 12], [2, 4], [0, -4], [-3, -8], [-6, -8]],
    [[-21, -4], [-20, 10], [-15, 20], [-9, 21], [-9, 12], [9, 12], [9, 21], [15, 20], [20, 10], [21, -4]],
  ],
};

const Head: React.FC<{ look: Look; pose: Pose; T: (c: string) => string; shade: string; fs?: number }> = ({ look, pose, T, shade }) => {
  const t = Math.max(0, Math.min(1, pose.turn ?? 0));
  const out = lerpPts(HEAD0, HEAD1, t);
  const skin = T(look.skin);
  const hairC = T(look.hair);
  const beardC = T(look.beardColor ?? look.hair);
  const browC = T(look.brows ?? look.beardColor ?? look.hair);
  const eyes = pose.eyes ?? 1;
  const brow = pose.brow ?? 0;
  const mouth = pose.mouth ?? 0;
  const smile = pose.smile ?? 0;
  const pupil = pose.pupil ?? 0;
  const eN: P = [lerp(11, 8, t) + pupil * 1.2, -3];
  const eF: P = [lerp(-3, -8, t) + pupil * 1.2, -3];
  const mC: P = [lerp(13, 0, t), 14];
  const mw = lerp(7, 10, t);
  const style = look.style;
  const big = style === "updo" || style === "bun" || style === "long";
  // hair behind the head (the back and the sides; facing the camera it shows on both sides)
  const back: P[] = lerpPts(
    big
      ? [[-24, -16], [-25, 2], [-20, 16], [-10, 12], [-4, -6], [4, -22], [-6, -32], [-18, -28]]
      : [[-22, -14], [-23, 0], [-19, 12], [-12, 10], [-8, -4], [-2, -22], [-8, -30], [-17, -26]],
    big
      ? [[-25, -14], [-25, 6], [-18, 12], [0, -6], [18, 12], [25, 6], [25, -14], [0, -33]]
      : [[-23, -12], [-23, 4], [-19, 8], [0, -8], [19, 8], [23, 4], [23, -12], [0, -32]],
    t,
  );
  // hair over the skull (the cap down to the hairline)
  const capFull: P[] = lerpPts(
    [[-20, -6], [-18, -21], [-6, -30], [9, -29], [19, -19], [13, -18], [3, -19], [-5, -13], [-10, -3], [-15, 1]],
    [[-21, -4], [-19, -20], [-8, -30], [8, -30], [19, -20], [21, -4], [14, -15], [4, -18], [-4, -18], [-14, -15]],
    t,
  );
  const capSwept: P[] = lerpPts(
    [[-20, -6], [-19, -22], [-8, -31], [6, -31], [15, -25], [8, -24], [0, -22], [-7, -16], [-11, -6], [-15, 0]],
    [[-21, -6], [-19, -22], [-8, -32], [8, -32], [19, -22], [21, -6], [12, -22], [4, -25], [-4, -25], [-12, -22]],
    t,
  );
  const capRecede: P[] = lerpPts(
    [[-20, -6], [-19, -18], [-13, -26], [-6, -28], [-2, -27], [-7, -22], [-11, -14], [-13, -6], [-14, 0], [-17, 1]],
    [[-21, -4], [-20, -14], [-17, -20], [-14, -22], [-12, -20], [12, -20], [14, -22], [17, -20], [20, -14], [21, -4]],
    t,
  );
  const capUp: P[] = lerpPts(
    [[-21, -4], [-20, -22], [-8, -33], [8, -32], [19, -20], [12, -20], [2, -22], [-6, -18], [-11, -6], [-15, 2]],
    [[-22, -2], [-21, -21], [-10, -33], [10, -33], [21, -21], [22, -2], [14, -17], [2, -24], [-2, -24], [-14, -17]],
    t,
  );
  const cap =
    style === "short" || style === "crop" ? capFull : style === "swept" ? capSwept : style === "receding" ? (t < 0.45 ? capRecede : null) : style === "bald" ? null : capUp;
  const bun: P = [lerp(-16, 0, t), lerp(-26, -34, t)];
  const beard = look.beard && look.beard !== "none" && look.beard !== "stubble" ? lerpPts(BEARD[look.beard][0], BEARD[look.beard][1], t) : null;
  const ink = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const eyeRy = 2.9 * Math.min(1.2, eyes);
  const wide = eyes > 1.15;
  const earsFront = t > 0.55;
  const ear: P = [lerp(-5, -12, Math.min(1, t / 0.55)), 1];
  const mous = look.mous ?? "none";
  return (
    <g>
      {/* hair behind */}
      {style !== "bald" ? <path d={blob(back)} fill={hairC} {...ink} /> : null}
      {earsFront ? (
        <>
          <ellipse cx={-20} cy={1} rx={4.5} ry={6.5} fill={skin} {...ink} />
          <ellipse cx={20} cy={1} rx={4.5} ry={6.5} fill={skin} {...ink} />
        </>
      ) : null}
      {/* skull and face */}
      <path d={blob(out)} fill={skin} />
      <path d={blob(out)} fill={`url(#${shade})`} />
      {look.cheek ? <ellipse cx={mC[0] - 2} cy={7} rx={6} ry={4} fill="#D9614A" opacity={0.18 * look.cheek} /> : null}
      {look.beard === "stubble" ? <path d={blob(lerpPts(BEARD.full[0], BEARD.full[1], t))} fill={T("#5A4A3E")} opacity={0.2} /> : null}
      <path d={blob(out)} fill="none" {...ink} strokeWidth={1.8} />
      {!earsFront ? (
        <g>
          <ellipse cx={ear[0]} cy={ear[1]} rx={4.2} ry={6.2} fill={skin} {...ink} />
          <path d={`M${ear[0] - 1},${ear[1] - 3} q2,2 0,5`} fill="none" stroke={INK} strokeWidth={1} opacity={0.6} />
        </g>
      ) : null}
      {/* hair over */}
      {cap ? <path d={blob(cap)} fill={hairC} {...ink} /> : null}
      {style === "updo" || style === "bun" ? <circle cx={bun[0]} cy={bun[1]} r={9} fill={hairC} {...ink} /> : null}
      {cap && (style === "short" || style === "swept" || style === "updo") ? (
        <path d={curve([[lerp(-12, -8, t), -24], [lerp(0, 2, t), -27], [lerp(10, 10, t), -24]])} fill="none" stroke={light(hairC, 0.25)} strokeWidth={1.4} opacity={0.7} />
      ) : null}
      {/* age lines */}
      {look.lines ? (
        <g opacity={0.45 * look.lines} fill="none" stroke={INK} strokeWidth={1}>
          <path d={`M${lerp(4, -6, t)},-17 q6,-2 12,0`} />
          <path d={`M${eN[0] + 4},2 q2,2 1,5`} />
        </g>
      ) : null}
      {/* beard and moustache */}
      {beard ? <path d={blob(beard)} fill={beardC} {...ink} strokeWidth={1.4} /> : null}
      {/* eyes */}
      {[eF, eN].map((e, i) => {
        const far = i === 0;
        const rx = far ? lerp(1.7, 2.5, t) : 2.5;
        return (
          <g key={i}>
            {wide ? <ellipse cx={e[0]} cy={e[1]} rx={rx + 2.2} ry={eyeRy + 1.8} fill="#FBF6EA" stroke={INK} strokeWidth={1} /> : null}
            {eyes < 0.2 ? (
              <path d={`M${e[0] - rx - 1},${e[1] + 0.5} q${rx + 1},2 ${2 * rx + 2},0`} fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
            ) : (
              <ellipse cx={e[0]} cy={e[1]} rx={rx} ry={eyeRy} fill={INK} />
            )}
          </g>
        );
      })}
      {look.glasses ? (
        <g fill="none" stroke={INK} strokeWidth={1.1}>
          <circle cx={eN[0]} cy={eN[1]} r={5} />
          <circle cx={eF[0]} cy={eF[1]} r={lerp(3.4, 5, t)} />
          <path d={`M${eF[0] + 4},${eN[1] - 1} L${eN[0] - 5},${eN[1] - 1}`} />
        </g>
      ) : null}
      {/* brows: raised (surprise) or pulled down at the inner end (anger, worry) */}
      {[
        [lerp(-7, -13, t), lerp(1, -3, t), true],
        [lerp(6, 3, t), lerp(16, 13, t), false],
      ].map(([a, b, far], i) => {
        const y = -10 - brow * 3.5;
        const inner = brow < 0 ? -brow * 3 : 0;
        const ya = far ? y : y + inner;
        const yb = far ? y + inner : y;
        return <path key={i} d={`M${a},${ya} L${b},${yb}`} stroke={browC} strokeWidth={far ? 2.4 : 2.8} strokeLinecap="round" />;
      })}
      {/* nose */}
      <path
        d={`M${lerp(16, 2, t)},-5 L${lerp(24, 1.5, t)},6 Q${lerp(22, 0, t)},9 ${lerp(17, -3, t)},8`}
        fill={dark(skin, 0.06)}
        {...ink}
        strokeWidth={1.4}
      />
      {/* mouth */}
      {mouth > 0.08 ? (
        <ellipse cx={mC[0]} cy={mC[1] + 1} rx={mw * 0.5 + mouth} ry={1 + mouth * 4.2} fill="#4A1D17" stroke={INK} strokeWidth={1.2} />
      ) : (
        <path d={`M${mC[0] - mw / 2},${mC[1] - smile * 1.6} Q${mC[0]},${mC[1] + smile * 3.2} ${mC[0] + mw / 2},${mC[1] - smile * 2.2}`} fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      )}
      {mous !== "none" ? (
        <path
          d={blob(
            mous === "walrus"
              ? [[mC[0] - mw * 0.9, mC[1] + 3], [mC[0] - mw * 0.4, mC[1] - 5], [mC[0] + mw * 0.6, mC[1] - 5], [mC[0] + mw * 1.1, mC[1] + 3], [mC[0], mC[1]]]
              : mous === "thin"
                ? [[mC[0] - mw * 0.6, mC[1] - 1], [mC[0], mC[1] - 4], [mC[0] + mw * 0.7, mC[1] - 1.5], [mC[0], mC[1] - 2]]
                : [[mC[0] - mw * 0.8, mC[1] + 1], [mC[0] - mw * 0.3, mC[1] - 5], [mC[0] + mw * 0.5, mC[1] - 5], [mC[0] + mw * 0.95, mC[1] + 1], [mC[0], mC[1] - 1.5]],
          )}
          fill={beardC}
          stroke={INK}
          strokeWidth={1.1}
        />
      ) : null}
      <HatOn look={look} t={t} T={T} />
    </g>
  );
};

const HatOn: React.FC<{ look: Look; t: number; T: (c: string) => string }> = ({ look, t, T }) => {
  const h = look.hat ?? "none";
  if (h === "none") return null;
  const c = T(look.hatColor ?? (h === "boater" ? "#E2C98E" : h === "cap" ? "#5B5246" : "#1E1B19"));
  const ink = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: "round" as const };
  const dx = lerp(-2, 0, t);
  if (h === "top")
    return (
      <g transform={`translate(${dx},0)`}>
        <path d="M-17,-24 L-19,-70 Q0,-74 19,-70 L17,-24 Z" fill={c} {...ink} />
        <path d="M-17,-34 L17,-34 L17,-28 L-17,-28 Z" fill={dark(c, 0.3)} />
        <path d="M-19,-70 Q0,-74 19,-70" fill="none" stroke={light(c, 0.25)} strokeWidth={2} />
        <path d="M-28,-22 Q-24,-29 -17,-26 L17,-26 Q24,-29 28,-22 Q0,-16 -28,-22 Z" fill={c} {...ink} />
      </g>
    );
  if (h === "bowler")
    return (
      <g transform={`translate(${dx},0)`}>
        <path d="M-18,-24 Q-20,-52 0,-53 Q20,-52 18,-24 Z" fill={c} {...ink} />
        <path d="M-18,-30 L18,-30 L18,-25 L-18,-25 Z" fill={dark(c, 0.35)} />
        <path d="M-27,-21 Q-25,-27 -18,-25 L18,-25 Q25,-27 27,-21 Q0,-15 -27,-21 Z" fill={c} {...ink} />
      </g>
    );
  if (h === "cap")
    return (
      <g transform={`translate(${dx},0)`}>
        <path d={blob([[-23, -16], [-20, -30], [-4, -38], [14, -34], [22, -24], [16, -18], [0, -19]])} fill={c} {...ink} />
        <path d={`M${lerp(12, -6, t)},-21 Q${lerp(26, 0, t)},-22 ${lerp(31, 14, t)},-15 Q${lerp(20, 4, t)},-13 ${lerp(10, -12, t)},-17 Z`} fill={dark(c, 0.25)} {...ink} />
        <circle cx={-2} cy={-36} r={2} fill={dark(c, 0.3)} />
      </g>
    );
  if (h === "kepi")
    return (
      <g transform={`translate(${dx},0)`}>
        <path d="M-17,-20 L-14,-48 L15,-46 L17,-20 Z" fill={c} {...ink} />
        <path d="M-17,-26 L17,-26 L17,-20 L-17,-20 Z" fill={T("#9E2B25")} />
        <path d={`M${lerp(8, -10, t)},-21 Q${lerp(22, 0, t)},-20 ${lerp(27, 12, t)},-14 L${lerp(10, -12, t)},-17 Z`} fill={INK} />
      </g>
    );
  if (h === "boater")
    return (
      <g transform={`translate(${dx},0)`}>
        <path d="M-15,-25 L-14,-40 L15,-40 L15,-25 Z" fill={c} {...ink} />
        <path d="M-15,-31 L15,-31 L15,-26 L-15,-26 Z" fill={T("#22304A")} />
        <ellipse cx={0} cy={-25} rx={27} ry={5} fill={c} {...ink} />
      </g>
    );
  if (h === "ladies")
    return (
      <g transform={`translate(${lerp(-4, 0, t)},0)`}>
        <ellipse cx={0} cy={-31} rx={24} ry={6} fill={c} {...ink} />
        <path d="M-13,-32 Q-12,-48 0,-48 Q12,-48 13,-32 Z" fill={c} {...ink} />
        <path d="M-13,-36 L13,-36" stroke={T(look.hatColor ? "#9E2B25" : "#7A4A6A")} strokeWidth={4} />
        <path d="M-8,-46 Q-24,-66 -30,-52 Q-20,-56 -8,-44 Z" fill={T("#E9E0C8")} {...ink} strokeWidth={1.1} />
      </g>
    );
  if (h === "bonnet")
    return <path d={blob([[-22, 4], [-25, -18], [-10, -34], [12, -32], [24, -16], [18, -14], [0, -26], [-14, -10]])} fill={c} {...ink} />;
  return null;
};

// ---- the figure ----------------------------------------------------------------------------------------------------
const SH_F: P = [11, -73]; // shoulders and hips in the torso frame (origin: pelvis)
const SH_B: P = [-11, -75];
const HEAD_C: P = [3, -125];
export const HEAD_S = 1.24; // heads a little larger than life: faces read on a phone

/** Torso outlines (three-quarter, facing right), origin at the pelvis. */
const TORSO_M: P[] = [[-8, -88], [-21, -82], [-26, -64], [-24, -36], [-19, -10], [-20, 6], [19, 6], [19, -10], [23, -36], [26, -62], [21, -82], [7, -89]];
const TORSO_W: P[] = [[-6, -87], [-18, -80], [-22, -62], [-16, -36], [-11, -12], [-12, 2], [12, 2], [11, -12], [18, -34], [23, -56], [18, -80], [6, -88]];
const TORSO_LOOSE: P[] = [[-8, -88], [-22, -82], [-28, -62], [-28, -30], [-25, -4], [-26, 8], [25, 8], [25, -4], [27, -30], [28, -58], [22, -82], [7, -89]];

export const Figure: React.FC<{
  x: number;
  y: number;
  s?: number;
  face?: 1 | -1;
  look: Look;
  wear: Wear;
  pose?: Pose;
  hold?: Hold; // front hand
  holdB?: Hold; // back hand
  tint?: [string, number]; // colour of the air (night, distance, smoke) and how much of it
  lightFrom?: -1 | 1; // light from the left (-1) or the right (1) of the frame
  shadow?: number; // ground shadow opacity
  opacity?: number;
}> = ({ x, y, s = 1, face = 1, look, wear, pose = {}, hold, holdB, tint, lightFrom = -1, shadow = 1, opacity = 1 }) => {
  const T = (c: string) => (tint ? mix(c, tint[0], tint[1]) : c);
  const shade = (lightFrom === -1) === (face === 1) ? "shR" : "shL";
  const lean = pose.lean ?? 0;
  const hipH = pose.hipY ?? 148;
  const Pv: P = [0, -hipH + (pose.bob ?? 0)];
  const R = (p: P): P => rot(add(Pv, p), Pv, lean); // torso frame -> figure frame
  const style = wear.style;
  const dress = style === "dress" || style === "gown";
  const ink = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  // legs
  const leg = (hip: P, a: [number, number]) => {
    const K = bone(hip, 72, a[0]);
    const A = bone(K, 68, a[0] - a[1]);
    return { hip, K, A, shin: a[0] - a[1] };
  };
  const LB = leg(add(Pv, [-5, 2]), pose.lB ?? [-3, 3]);
  const LF = leg(add(Pv, [5, 2]), pose.lF ?? [4, 3]);
  // arms
  const arm = (sh: P, a: [number, number]) => {
    const E = bone(sh, 58, a[0]);
    const H = bone(E, 52, a[0] + a[1]);
    return { sh, E, H, fore: a[0] + a[1] };
  };
  const AB = arm(R(SH_B), pose.aB ?? [6, 10]);
  const AF = arm(R(SH_F), pose.aF ?? [-4, 12]);

  const trou = T(wear.trousers ?? "#3A3631");
  const shoes = T(wear.shoes ?? "#1E1A17");
  const coat = T(wear.coat);
  const sleeve = T(style === "shirt" || style === "apron" ? (wear.shirt ?? "#EDE6D6") : wear.coat);
  const skin = T(look.skin);

  const Leg: React.FC<{ L: ReturnType<typeof leg>; back: boolean }> = ({ L, back }) => {
    const c = back ? dark(trou, 0.18) : trou;
    const fa = 90 + Math.min(0, L.shin) * 0.55 + Math.max(0, L.shin - 30) * 0.4; // the foot follows a trailing shin a little
    return (
      <g>
        <path d={limb([L.hip, L.K, L.A], [31, 24, 18])} fill={c} {...ink} />
        <path d={limb([L.hip, L.K, L.A], [31, 24, 18])} fill={`url(#${shade})`} />
        <g transform={`translate(${L.A[0]},${L.A[1]}) rotate(${90 - fa})`}>
          <path d="M-9,-6 L-10,7 L23,8 Q31,7 29,0 Q23,-6 10,-7 Z" fill={back ? dark(shoes, 0.2) : shoes} {...ink} strokeWidth={1.6} />
        </g>
      </g>
    );
  };

  const Arm: React.FC<{ A: ReturnType<typeof arm>; back: boolean; hand?: Pose["handF"]; h?: Hold }> = ({ A, back, hand = "open", h }) => {
    const c = back ? dark(sleeve, 0.2) : sleeve;
    const rolled = wear.rolled || style === "lab";
    const handC = T(wear.gloves ?? look.skin);
    const fore = rolled ? skin : c;
    const wrist = bone(A.E, 44, A.fore);
    const hr = hand === "fist" ? 9 : 9.5;
    return (
      <g>
        {h && h.behind ? <HoldAt A={A} h={h} face={face} /> : null}
        <path d={limb([A.sh, A.E], [26, 21])} fill={c} {...ink} />
        <path d={limb([A.E, wrist], [21, 16])} fill={back ? dark(fore, 0.15) : fore} {...ink} />
        {!rolled && style !== "dress" && style !== "gown" && style !== "smock" ? (
          <path d={limb([bone(A.E, 40, A.fore), wrist], [14, 14])} fill={T(wear.shirt ?? "#EDE6D6")} stroke={INK} strokeWidth={1.2} />
        ) : null}
        <path d={limb([A.sh, A.E, wrist], [26, 21, 16])} fill={`url(#${shade})`} />
        <g transform={`translate(${A.H[0]},${A.H[1]}) rotate(${-A.fore})`}>
          {hand === "point" ? (
            <path d="M-6,-6 Q-8,4 -3,8 L-2,20 Q0,23 2,20 L3,8 Q8,4 6,-6 Z" fill={back ? dark(handC, 0.12) : handC} {...ink} strokeWidth={1.5} />
          ) : (
            <>
              <ellipse cx={0} cy={1} rx={hr * 0.85} ry={hr * (hand === "fist" ? 0.95 : 1.15)} fill={back ? dark(handC, 0.12) : handC} {...ink} strokeWidth={1.5} />
              <ellipse cx={7} cy={-2} rx={3.2} ry={6} transform="rotate(-25 7 -2)" fill={back ? dark(handC, 0.12) : handC} {...ink} strokeWidth={1.3} />
            </>
          )}
        </g>
        {h && !h.behind ? <HoldAt A={A} h={h} face={face} /> : null}
      </g>
    );
  };

  // the coat's skirt (frock coat, overcoat, smock): from the waist to the knees, following the legs
  const waistF = R([18, -6]);
  const waistB = R([-18, -6]);
  const skirtLen = style === "frock" ? 0.95 : style === "overcoat" ? 1.18 : style === "smock" ? 0.55 : style === "lab" ? 1.0 : style === "sack" ? 0.42 : style === "tails" ? 0.9 : style === "uniform" ? 0.36 : 0;
  const hemAt = (L: ReturnType<typeof leg>, t: number): P => (t <= 1 ? [lerp(L.hip[0], L.K[0], t), lerp(L.hip[1], L.K[1], t)] : [lerp(L.K[0], L.A[0], t - 1), lerp(L.K[1], L.A[1], t - 1)]);
  const hemF = add(hemAt(LF, skirtLen), [style === "tails" ? -6 : 15, 0]);
  const hemB = add(hemAt(LB, skirtLen), [-18, 2]);
  const skirt =
    skirtLen > 0 ? (
      style === "tails" ? (
        // tailcoat: cut away in front, two tails behind
        blob([R([-17, -12]), R([2, -14]), add(hemAt(LB, 0.6), [-2, 0]), add(hemB, [4, 0]), add(hemB, [-6, -2]), R([-21, -4])])
      ) : (
        blob([waistB, R([0, -10]), waistF, add(waistF, [3, 14]), hemF, [lerp(hemF[0], hemB[0], 0.5), Math.max(hemF[1], hemB[1]) + 3], hemB, add(waistB, [-4, 14])])
      )
    ) : null;

  // a dress: bodice + a long skirt to the floor, the bustle at the back
  const swayF = (LF.A[0] - 4) * 0.35;
  const swayB = (LB.A[0] + 4) * 0.35;
  const sitting = hipH < 125;
  const dressSkirt = dress
    ? sitting
      ? blob([R([-14, -6]), R([12, -8]), add(LF.K, [16, -8]), add(LF.K, [24, 14]), [LF.A[0] + 40, -2], [lerp(LF.A[0], LB.A[0], 0.5) - 4, 4], [LB.A[0] - 44, -2], add(LB.K, [-22, 34]), R([-30, 4])])
      : blob([
          R([-13, -8]),
          R([12, -10]),
          R([20, 20]),
          [32 + swayF, -60],
          [38 + swayF, -2],
          [0, 3],
          [-44 + swayB, -2],
          [-42 + swayB, -50],
          ...(style === "dress" ? ([R([-44, 10]), R([-30, -8])] as P[]) : ([R([-26, 16])] as P[])),
        ])
    : null;

  const torsoPts = style === "smock" || style === "overcoat" ? TORSO_LOOSE : dress ? TORSO_W : TORSO_M;
  const torso = blob(torsoPts.map(R));
  const hc = R(HEAD_C);
  const headTilt = lean + (pose.head ?? 0);
  const shirtC = T(wear.shirt ?? "#EFE9DA");
  const tie = T(wear.tie ?? "#1E1A17");
  const vest = T(wear.vest ?? dark(wear.coat, 0.15));
  const trim = T(wear.trim ?? "#C8A040");

  const torsoDetails = (() => {
    if (style === "uniform")
      return (
        <g>
          <path d={blob([R([-8, -88]), R([10, -89]), R([11, -80]), R([-7, -80])])} fill={coat} {...ink} strokeWidth={1.4} />
          <path d={`M${R([-8, -84]).join(",")} L${R([10, -85]).join(",")}`} stroke={trim} strokeWidth={2.4} />
          {[-66, -52, -38, -24, -12].map((yy) => (
            <circle key={yy} cx={R([15, yy])[0]} cy={R([15, yy])[1]} r={2.2} fill={trim} stroke={INK} strokeWidth={0.8} />
          ))}
          {wear.sash ? <path d={`M${R([14, -78]).join(",")} L${R([-18, 2]).join(",")}`} stroke={T(wear.sash)} strokeWidth={9} strokeLinecap="butt" opacity={0.95} /> : null}
          <path d={`M${R([-17, -8]).join(",")} L${R([17, -8]).join(",")}`} stroke={trim} strokeWidth={3} />
        </g>
      );
    if (style === "dress" || style === "gown")
      return (
        <g>
          {style === "dress" ? <path d={blob([R([-6, -86]), R([7, -87]), R([8, -96]), R([-5, -95])])} fill={T(wear.trim ?? "#EDE6D6")} {...ink} strokeWidth={1.2} /> : null}
          {style === "dress" ? (
            <path d={`M${R([10, -82]).join(",")} L${R([12, -20]).join(",")}`} stroke={dark(coat, 0.3)} strokeWidth={1.4} strokeDasharray="1 6" strokeLinecap="round" />
          ) : null}
          {style === "gown" ? <path d={`M${R([-8, -84]).join(",")} Q${R([4, -74]).join(",")} ${R([16, -82]).join(",")}`} fill="none" stroke={dark(coat, 0.25)} strokeWidth={1.6} /> : null}
        </g>
      );
    if (style === "smock")
      return (
        <g>
          <path d={`M${R([-14, -70]).join(",")} Q${R([0, -64]).join(",")} ${R([18, -70]).join(",")}`} fill="none" stroke={dark(coat, 0.3)} strokeWidth={1.4} />
          {[-10, -2, 6, 14].map((xx) => (
            <path key={xx} d={`M${R([xx, -68]).join(",")} L${R([xx * 1.3, -30]).join(",")}`} stroke={dark(coat, 0.22)} strokeWidth={1.2} />
          ))}
          <path d={blob([R([-5, -86]), R([8, -87]), R([10, -80]), R([-4, -79])])} fill={shirtC} {...ink} strokeWidth={1.2} />
        </g>
      );
    // jackets: the shirt front and the tie or bow, the waistcoat, the lapels
    const showVest = style === "frock" || style === "sack" || style === "tails" || style === "overcoat";
    return (
      <g>
        {showVest || style === "shirt" || style === "apron" || style === "lab" ? (
          <path d={blob([R([0, -86]), R([12, -87]), R([16, -60]), R([16, style === "tails" ? -22 : -40]), R([8, style === "tails" ? -18 : -36]), R([2, -60])])} fill={style === "tails" ? shirtC : vest} {...ink} strokeWidth={1.4} />
        ) : null}
        <path d={blob([R([1, -86]), R([11, -87]), R([12, -66]), R([5, -62])])} fill={shirtC} stroke={INK} strokeWidth={1.2} />
        {style === "tails" || wear.tie === "bow" ? (
          <path d={blob([R([1, -84]), R([6, -80]), R([12, -85]), R([12, -78]), R([6, -81]), R([1, -77])])} fill={style === "tails" ? T("#F6F3EA") : tie} stroke={INK} strokeWidth={1.2} />
        ) : (
          <path d={blob([R([3, -84]), R([10, -85]), R([9, -76]), R([6, -70]), R([4, -77])])} fill={tie} stroke={INK} strokeWidth={1} />
        )}
        {showVest ? (
          <g fill="none" stroke={INK} strokeWidth={1.6}>
            <path d={`M${R([12, -87]).join(",")} L${R([18, -62]).join(",")} L${R([15, -44]).join(",")}`} />
            <path d={`M${R([-1, -86]).join(",")} L${R([3, -64]).join(",")}`} opacity={0.6} />
          </g>
        ) : null}
        {style === "shirt" && !wear.vest ? (
          <path d={`M${R([-6, -84]).join(",")} L${R([-12, 4]).join(",")} M${R([10, -84]).join(",")} L${R([12, 4]).join(",")}`} stroke={T("#3A2A20")} strokeWidth={3} />
        ) : null}
        {style === "frock" || style === "overcoat" || style === "sack" ? (
          <g>
            {[-50, -36, -22].map((yy) => (
              <circle key={yy} cx={R([16, yy])[0]} cy={R([16, yy])[1]} r={1.8} fill={dark(coat, 0.45)} />
            ))}
          </g>
        ) : null}
      </g>
    );
  })();

  // an apron (waiter, workman): over the trousers, from the waist to the shins
  const apronEl =
    style === "apron" || (wear.apron && style !== "lab") ? (
      <path
        d={blob([R([-12, -10]), R([18, -12]), [Math.max(LF.K[0], LB.K[0]) + 14, Math.max(LF.K[1], LB.K[1]) + 30], [Math.min(LF.K[0], LB.K[0]) - 4, Math.max(LF.K[1], LB.K[1]) + 34]])}
        fill={T(wear.apron ?? "#F2EEE4")}
        {...ink}
      />
    ) : null;

  return (
    <g transform={`translate(${x},${y}) scale(${s * face},${s})`} opacity={opacity}>
      {shadow > 0 ? <ellipse cx={4} cy={2} rx={62} ry={11} fill="url(#gshadow)" opacity={shadow} /> : null}
      {/* far side: back arm and back leg (darker) */}
      <Arm A={AB} back hand={pose.handB} h={holdB} />
      {!dress ? <Leg L={LB} back /> : null}
      {!dress ? <Leg L={LF} back={false} /> : null}
      {dress ? (
        <>
          <path d={dressSkirt!} fill={T(wear.skirt ?? wear.coat)} {...ink} />
          <path d={dressSkirt!} fill={`url(#${shade})`} />
          <path d={dressSkirt!} fill="url(#shD)" opacity={0.6} />
        </>
      ) : null}
      {/* the body */}
      <path d={torso} fill={style === "shirt" || style === "apron" ? (wear.vest ? vest : sleeve) : coat} {...ink} />
      {skirt && !dress ? (
        <>
          <path d={skirt} fill={coat} {...ink} />
          <path d={skirt} fill={`url(#${shade})`} />
        </>
      ) : null}
      <path d={torso} fill={`url(#${shade})`} />
      {torsoDetails}
      {apronEl}
      {/* neck, collar and head */}
      <path d={limb([R([2, -84]), R([3, -100])], [15, 14])} fill={skin} stroke={INK} strokeWidth={1.4} />
      {style !== "dress" && style !== "gown" && style !== "uniform" && style !== "smock" ? (
        <path d={blob([R([-5, -86]), R([9, -88]), R([10, -95]), R([-4, -94])])} fill={shirtC} stroke={INK} strokeWidth={1.2} />
      ) : null}
      <g transform={`translate(${hc[0]},${hc[1]}) rotate(${headTilt}) scale(${HEAD_S})`}>
        <Head look={look} pose={pose} T={T} shade={shade} />
      </g>
      {/* near side: the front arm, over everything */}
      <Arm A={AF} back={false} hand={pose.handF} h={hold} />
    </g>
  );
};

const HoldAt: React.FC<{ A: { H: P; fore: number }; h: Hold; face: 1 | -1 }> = ({ A, h, face }) =>
  h.upright ? (
    <g transform={`translate(${A.H[0]},${A.H[1]}) scale(${face},1)`}>{h.el}</g>
  ) : (
    <g transform={`translate(${A.H[0]},${A.H[1]}) rotate(${-A.fore})`}>{h.el}</g>
  );

// ---- motion ---------------------------------------------------------------------------------------------------------
/** A walk cycle (one stride every ~15 frames at speed 1). Returns the limbs and the bob; the figure moves forward
 * about 7.6 units per frame per unit of scale at speed 1 (WALK_V). */
export const WALK_V = 7.6;
export const walk = (fs: number, speed = 1, phase = 0, stride = 1): Pose => {
  const t = fs * 0.21 * speed + phase;
  const sw = Math.sin(t);
  const c = Math.cos(t);
  return {
    lF: [24 * sw * stride, 6 + 30 * Math.max(0, c) * stride],
    lB: [-24 * sw * stride, 6 + 30 * Math.max(0, -c) * stride],
    aF: [-18 * sw * stride, 14],
    aB: [18 * sw * stride, 14],
    bob: 4 * Math.abs(sw) * stride,
    lean: 3,
  };
};
/** A trot / run (arms bent, longer strides, more bounce). */
export const run = (fs: number, speed = 1, phase = 0): Pose => {
  const t = fs * 0.32 * speed + phase;
  const sw = Math.sin(t);
  const c = Math.cos(t);
  return {
    lF: [40 * sw, 20 + 60 * Math.max(0, c)],
    lB: [-40 * sw, 20 + 60 * Math.max(0, -c)],
    aF: [-40 * sw + 10, 80],
    aB: [40 * sw + 10, 80],
    bob: 10 * Math.abs(c) - 4,
    lean: 14,
  };
};
/** Sitting on a chair (pelvis at the seat), knees forward. */
export const SIT: Pose = { hipY: 92, lB: [84, 84], lF: [88, 90] };
export const merge = (...ps: (Pose | undefined | false)[]): Pose => Object.assign({}, ...ps.filter(Boolean));

// ---- characters of the Nobel story (drawn after public-domain photographs; reconstructions, not portraits) ----------
const SKIN = "#E2B48E";
export const LOOKS = {
  alfred34: { skin: SKIN, hair: "#3B2A1E", style: "swept", beard: "full", beardColor: "#3B2A1E", mous: "full", lines: 0 } as Look,
  alfred55: { skin: "#DDAE8A", hair: "#4A3B30", style: "receding", beard: "full", beardColor: "#5E5046", mous: "full", lines: 0.6, brows: "#3B2E25" } as Look,
  alfred62: { skin: "#DBAB88", hair: "#6E655C", style: "receding", beard: "full", beardColor: "#8A8279", mous: "full", lines: 1, brows: "#4A4038" } as Look,
  ludvig: { skin: "#DEB08C", hair: "#8C8378", style: "swept", beard: "long", beardColor: "#A8A096", mous: "walrus", lines: 0.8, brows: "#5C534A" } as Look,
  emil: { skin: "#E6BC98", hair: "#5A3E28", style: "short", beard: "none", mous: "none", cheek: 0.6 } as Look,
  bertha: { skin: "#EBC4A4", hair: "#2E2420", style: "updo", cheek: 0.5, lines: 0.2 } as Look,
  sohlman: { skin: "#E4B792", hair: "#6B4A2E", style: "short", beard: "none", mous: "full", beardColor: "#6B4A2E" } as Look,
};
export const WEARS = {
  alfred: { style: "frock", coat: "#2A2B30", trousers: "#2E2C2B", vest: "#3A3330", tie: "#1A1716" } as Wear,
  alfredLab: { style: "lab", coat: "#5A4E40", trousers: "#3A3631", shirt: "#ECE5D4", vest: "#3E3630", rolled: true, apron: "#8C7B62" } as Wear,
  ludvig: { style: "frock", coat: "#262A33", trousers: "#2B2B2D", vest: "#4A3A2E" } as Wear,
  emil: { style: "shirt", coat: "#ECE5D4", shirt: "#ECE5D4", vest: "#4A3B2C", trousers: "#4A433A", rolled: true } as Wear,
  bertha: { style: "dress", coat: "#2C2430", skirt: "#2C2430", trim: "#EDE6D6" } as Wear,
  sohlman: { style: "overcoat", coat: "#3C3A38", trousers: "#2E2C2B", tie: "#5A1E1A" } as Wear,
};

/** A passer-by, a worker, a guest: varied but stable for a given seed. */
export const extra = (seed: number, kind: "man" | "woman" | "worker" | "gent" | "boy" | "modern" | "modernW" = "man"): { look: Look; wear: Wear } => {
  const r = (k: number) => {
    const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const pick = <T,>(a: T[], k: number) => a[Math.floor(r(k) * a.length) % a.length];
  const skins = ["#E6BC98", "#DDAE8A", "#E8C2A0", "#D8A57E", "#C98F68", "#EBC6A8", "#B97E58", "#8E5A3C"];
  const hairs = ["#2A2018", "#4A3424", "#6B4A2E", "#8C8378", "#3B2A1E", "#A07A4E", "#1E1A17"];
  const coats = ["#2A2B30", "#3C3A38", "#4A3B2C", "#33402F", "#2F3A4A", "#5A4A3A", "#3A2E2A", "#4E4A44"];
  const dresses = ["#5E2A30", "#2F3A55", "#3F5A45", "#6A4A2E", "#7A5A6E", "#4A3A5A", "#8A6A3E", "#2C2430"];
  const skin = pick(skins, 1);
  const hair = pick(hairs, 2);
  if (kind === "woman" || kind === "modernW") {
    const modern = kind === "modernW";
    return {
      look: { skin, hair, style: modern ? (r(3) > 0.5 ? "long" : "bun") : "updo", hat: modern ? "none" : r(4) > 0.45 ? "ladies" : "none", hatColor: pick(["#3A2E2A", "#5E2A30", "#2F3A55", "#E2C98E"], 5), cheek: 0.5 },
      wear: { style: modern ? "gown" : "dress", coat: pick(dresses, 6), skirt: undefined, trim: "#EDE6D6" },
    };
  }
  if (kind === "worker")
    return {
      look: { skin, hair, style: "short", beard: pick(["none", "full", "chops", "none"] as Beard[], 7), mous: pick(["full", "walrus", "none"] as Mous[], 8), hat: pick(["cap", "cap", "none"] as Hat[], 9), hatColor: pick(["#5B5246", "#3A3631", "#6B5A44"], 10) },
      wear: { style: r(11) > 0.5 ? "shirt" : "smock", coat: pick(["#3E5A7A", "#4A6A8A", "#5A6A7A"], 12), shirt: pick(["#E8E0CC", "#C9C2B0", "#D8CDB4"], 13), vest: r(14) > 0.4 ? pick(["#3A2E2A", "#4A3B2C"], 15) : undefined, trousers: pick(["#4A433A", "#3A3631", "#56504A"], 16), rolled: r(17) > 0.4 },
    };
  if (kind === "boy")
    return { look: { skin, hair, style: "crop", hat: "cap", hatColor: "#5B5246", cheek: 0.8 }, wear: { style: "sack", coat: pick(["#5A4A3A", "#4A3B2C", "#3C4A3A"], 18), trousers: "#4A433A", tie: "#7A2A22" } };
  if (kind === "modern")
    return { look: { skin, hair, style: pick(["short", "crop", "swept", "receding"] as Hair[], 19), beard: pick(["none", "none", "stubble", "full"] as Beard[], 20), mous: "none", glasses: r(21) > 0.7 }, wear: { style: "tails", coat: "#16161A", trousers: "#16161A", shirt: "#F6F3EA" } };
  const gent = kind === "gent";
  return {
    look: {
      skin,
      hair,
      style: pick(["short", "receding", "swept", "bald"] as Hair[], 22),
      beard: pick(["none", "full", "chops", "chin", "none"] as Beard[], 23),
      mous: pick(["full", "walrus", "thin", "none"] as Mous[], 24),
      beardColor: hair,
      hat: gent ? pick(["top", "top", "bowler"] as Hat[], 25) : pick(["bowler", "top", "none", "bowler", "cap"] as Hat[], 26),
      lines: r(27),
    },
    wear: { style: gent ? "frock" : pick(["frock", "sack", "overcoat", "sack"] as Style[], 28), coat: pick(coats, 29), trousers: pick(["#2E2C2B", "#4A433A", "#56504A", "#3A3631"], 30), vest: pick(["#4A3A2E", "#5A4A3A", "#3A2E2A", "#6A5A40"], 31), tie: pick(["#1A1716", "#5A1E1A", "#2F3A55"], 32) },
  };
};

// ---- crowds ---------------------------------------------------------------------------------------------------------
/** A row of seated or standing people seen from behind or the front (head and shoulders only): an audience. They
 * clap from frame `clap` on (if given), each on its own rhythm, on twos. */
export const Crowd: React.FC<{
  x0: number;
  x1: number;
  y: number;
  s: number;
  n: number;
  seed: number;
  fs: number;
  clap?: number;
  tint?: [string, number];
  front?: boolean; // faces towards us
  modern?: boolean;
}> = ({ x0, x1, y, s, n, seed, fs, clap, tint, front = false, modern = false }) => {
  const T = (c: string) => (tint ? mix(c, tint[0], tint[1]) : c);
  const items = [];
  for (let i = 0; i < n; i++) {
    const r = (k: number) => {
      const v = Math.sin((seed + i * 7.31) * 12.9898 + k * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const woman = r(1) > 0.55;
    const { look, wear } = extra(seed * 100 + i, woman ? (modern ? "modernW" : "woman") : modern ? "modern" : "gent");
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n + (r(2) - 0.5) * ((x1 - x0) / n) * 0.5;
    const yy = y + (r(3) - 0.5) * 8 * s;
    const ss = s * (0.92 + r(4) * 0.14);
    const clapping = clap !== undefined && fs >= clap;
    const ph = Math.floor((fs + r(5) * 10) / 2.5) % 2;
    const coatC = T(wear.coat);
    const skin = T(look.skin);
    const hairC = T(look.hair);
    const body = blob([[-26, 0], [-24, -40], [-14, -56], [14, -56], [24, -40], [26, 0]]);
    items.push(
      <g key={i} transform={`translate(${x},${yy}) scale(${ss})`}>
        <path d={body} fill={coatC} stroke={INK} strokeWidth={2} />
        {front && !woman ? <path d="M-5,-56 L0,-40 L5,-56 Z" fill={T("#F2EEE4")} stroke={INK} strokeWidth={1} /> : null}
        <rect x={-5} y={-64} width={10} height={10} fill={skin} />
        {front ? (
          <g transform="translate(0,-82) scale(0.82)">
            <Head look={look} pose={{ turn: 1, mouth: clapping ? 0.2 : 0, smile: 0.6, eyes: 1 }} T={T} shade="shR" />
          </g>
        ) : (
          <g transform="translate(0,-82) scale(0.82)">
            <ellipse cx={0} cy={0} rx={20} ry={25} fill={look.style === "bald" ? skin : hairC} stroke={INK} strokeWidth={2} />
            {look.style === "updo" || look.style === "bun" ? <circle cx={0} cy={-18} r={9} fill={hairC} stroke={INK} strokeWidth={1.6} /> : null}
            <HatOn look={look} t={1} T={T} />
          </g>
        )}
        {clapping && front ? (
          <g transform="translate(0,-44)">
            <ellipse cx={ph ? -5 : -11} cy={0} rx={6} ry={7} fill={skin} stroke={INK} strokeWidth={1.4} />
            <ellipse cx={ph ? 5 : 11} cy={0} rx={6} ry={7} fill={skin} stroke={INK} strokeWidth={1.4} />
          </g>
        ) : null}
        {clapping && !front ? (
          // seen from behind: the hands go up over the heads to clap
          <g>
            <path d={`M-20,-50 L${ph ? -7 : -15},-104 M20,-50 L${ph ? 7 : 15},-104`} stroke={coatC} strokeWidth={11} strokeLinecap="round" />
            <path d={`M-20,-50 L${ph ? -7 : -15},-104 M20,-50 L${ph ? 7 : 15},-104`} stroke={INK} strokeWidth={1.4} strokeLinecap="round" fill="none" opacity={0.5} />
            <ellipse cx={ph ? -5 : -13} cy={-110} rx={6} ry={8} fill={skin} stroke={INK} strokeWidth={1.4} />
            <ellipse cx={ph ? 5 : 13} cy={-110} rx={6} ry={8} fill={skin} stroke={INK} strokeWidth={1.4} />
          </g>
        ) : null}
      </g>,
    );
  }
  return <g>{items}</g>;
};

/** Where a figure's head centre, hands and shoulders are in the scene (to place a prop, a paper, a camera box). */
export const anchors = (x: number, y: number, s: number, face: 1 | -1, pose: Pose = {}) => {
  const lean = pose.lean ?? 0;
  const Pv: P = [0, -(pose.hipY ?? 148) + (pose.bob ?? 0)];
  const R = (p: P): P => rot(add(Pv, p), Pv, lean);
  const W = (p: P): P => [x + face * s * p[0], y + s * p[1]];
  const arm = (sh: P, a: [number, number]) => bone(bone(sh, 58, a[0]), 52, a[0] + a[1]);
  return {
    head: W(R(HEAD_C)),
    handF: W(arm(R(SH_F), pose.aF ?? [-4, 12])),
    handB: W(arm(R(SH_B), pose.aB ?? [6, 10])),
    shF: W(R(SH_F)),
    shB: W(R(SH_B)),
  };
};
