// Period people: cut-paper silhouettes dressed by the world's year (top hats and crinolines in the 1860s, bowlers and long
// skirts around 1900, fedoras, trench coats and helmets in the 1940s, slim suits in the 1960s), walking on twos.
// Silhouettes on purpose: a generic passer-by never gets an invented face (references/decors-sur-mesure.md).
// Units: a grown-up is 520 tall, feet at (0, 0), facing right (flip to face left).
import React from "react";
import { rand } from "../theme";
import type { PersonKind } from "../types";

type Look = { year: number; fill: string; rim: string };
type Pose = { phase: number; walking: boolean; act: string; f: number };

const leg = (hx: number, hy: number, a: number, len: number, w: number, fill: string, shoe = true) => {
  const r = (a * Math.PI) / 180;
  const kx = hx + Math.sin(r) * len * 0.5;
  const ky = hy + Math.cos(r) * len * 0.5;
  const kb = a > 0 ? -a * 0.6 : 0; // the back leg bends at the knee
  const r2 = ((a + kb) * Math.PI) / 180;
  const fx = kx + Math.sin(r2) * len * 0.5;
  const fy = ky + Math.cos(r2) * len * 0.5;
  return (
    <g>
      <path d={`M${hx},${hy} L${kx},${ky} L${fx},${fy}`} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {shoe ? <ellipse cx={fx + 12} cy={fy - 2} rx={w * 0.75} ry={w * 0.32} fill={fill} /> : null}
    </g>
  );
};

const arm = (sx: number, sy: number, a: number, len: number, w: number, fill: string, bend = 0) => {
  const r = (a * Math.PI) / 180;
  const ex = sx + Math.sin(r) * len * 0.5;
  const ey = sy + Math.cos(r) * len * 0.5;
  const r2 = ((a + bend) * Math.PI) / 180;
  const hx = ex + Math.sin(r2) * len * 0.5;
  const hy = ey + Math.cos(r2) * len * 0.5;
  return { el: <path d={`M${sx},${sy} L${ex},${ey} L${hx},${hy}`} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />, hand: [hx, hy] as [number, number] };
};

const Hat: React.FC<{ kind: string; fill: string }> = ({ kind, fill }) => {
  // head centre at (6, -470), radius 32
  if (kind === "top") return <path d="M-38,-492 L48,-492 L44,-500 L30,-500 L28,-574 L-18,-574 L-20,-500 L-34,-500 Z" fill={fill} />;
  if (kind === "bowler") return <path d="M-40,-490 Q6,-500 50,-490 L46,-498 Q40,-548 6,-548 Q-28,-548 -34,-498 Z" fill={fill} />;
  if (kind === "fedora") return <path d="M-48,-488 Q6,-506 60,-490 L52,-500 Q44,-540 22,-538 L6,-530 L-12,-540 Q-30,-538 -36,-500 Z" fill={fill} />;
  if (kind === "cap") return <path d="M-30,-486 Q-28,-524 10,-526 Q42,-522 46,-494 L72,-488 L44,-484 Z" fill={fill} />;
  if (kind === "helmet") return <path d="M-44,-478 Q-40,-540 8,-542 Q56,-540 60,-478 Q8,-488 -44,-478 Z" fill={fill} />;
  if (kind === "kepi") return <path d="M-26,-490 L-22,-540 L36,-546 L38,-492 Z M36,-492 L62,-486 L36,-484 Z" fill={fill} />;
  if (kind === "bonnet") return <path d="M-34,-438 Q-48,-500 0,-516 Q44,-516 52,-480 L40,-470 Q30,-500 2,-500 Q-24,-494 -22,-440 Z" fill={fill} />;
  if (kind === "plume") return <path d="M-60,-484 Q6,-500 74,-486 Q50,-514 6,-520 Q-40,-516 -60,-484 Z M10,-520 Q30,-560 64,-552 Q40,-540 24,-518 Z" fill={fill} />;
  if (kind === "tilt") return <path d="M-14,-500 Q14,-534 52,-512 L58,-500 Z" fill={fill} />;
  if (kind === "beehive") return <path d="M-30,-450 Q-44,-520 6,-556 Q56,-520 42,-450 Z" fill={fill} />;
  if (kind === "long") return <path d="M-30,-480 Q-30,-510 6,-508 Q40,-508 38,-470 L40,-400 L-28,-404 Z" fill={fill} />;
  return null;
};

/** One person. `who` and the era year pick the costume; `pose` the walk cycle and gesture. */
export const Person: React.FC<{ who: PersonKind; look: Look; pose: Pose; seed: string }> = ({ who, look, pose, seed }) => {
  const { year, fill, rim } = look;
  const sw = pose.walking ? Math.sin(pose.phase) : 0;
  const bob = pose.walking ? Math.abs(Math.cos(pose.phase)) * -6 : Math.sin(pose.f / 23 + rand(seed) * 6) * 1.5;
  const woman = who === "woman" || (who === "child" && rand(`${seed}g`) > 0.5);
  // ------------------------------------------------------------ costume table
  let hat = "none";
  let hem = -250; // bottom of the coat (or skirt) - 0 = the ground
  let flare = 30; // half-width added at the hem
  let skirt = false;
  let prop = "";
  if (who === "soldier") {
    hat = year < 1890 ? "kepi" : year < 1925 ? "cap" : "helmet";
    hem = year < 1925 ? -150 : -235;
    flare = year < 1925 ? 44 : 22;
    prop = "rifle";
  } else if (who === "worker") {
    hat = year < 1960 ? "cap" : "none";
    hem = -245;
    flare = 18;
    prop = year < 1925 ? "apron" : "";
  } else if (woman) {
    skirt = true;
    if (year < 1885) [hat, hem, flare] = ["bonnet", -10, 130];
    else if (year < 1925) [hat, hem, flare] = ["plume", -8, 70];
    else if (year < 1955) [hat, hem, flare] = ["tilt", -150, 46];
    else if (year < 1990) [hat, hem, flare] = ["beehive", -175, 40];
    else [hat, hem, flare, skirt] = ["long", -230, 22, false];
    prop = year < 1925 ? "" : year < 1990 ? "handbag" : "";
  } else {
    if (year < 1885) [hat, hem, flare, prop] = ["top", -175, 40, "cane"];
    else if (year < 1925) [hat, hem, flare, prop] = ["bowler", -185, 34, "cane"];
    else if (year < 1955) [hat, hem, flare] = ["fedora", -180, 36];
    else if (year < 1990) [hat, hem, flare, prop] = ["none", -245, 14, "briefcase"];
    else [hat, hem, flare] = ["none", -240, 18];
    if (who === "official") prop = "papers";
  }
  if (pose.act === "read") prop = "newspaper";
  // ------------------------------------------------------------ body
  const legLen = 250;
  const hipY = -250;
  const sh = -405; // shoulder line
  const legs = skirt && hem > -40 ? null : (
    <g>
      {leg(-2, hipY, -sw * 22, legLen, 30, fill)}
      {leg(12, hipY, sw * 22, legLen, 30, fill)}
    </g>
  );
  const coatSwing = sw * 6;
  const coat = skirt ? (
    hem > -40 ? (
      // floor-length: crinoline bell (1860s) or the 1900s S-curve with a bustle at the back
      <path
        d={
          year < 1885
            ? `M-22,${sh + 20} Q-30,-300 -${flare},${hem} Q6,${hem + 14} ${flare + 12},${hem} Q40,-300 32,${sh + 20} Z`
            : `M-18,${sh + 20} Q-30,-300 -56,${-130} Q-${flare},${hem} -20,${hem} L${flare},${hem} Q50,-160 28,-290 Q38,${sh + 40} 30,${sh + 20} Z`
        }
        fill={fill}
      />
    ) : (
      <path d={`M-22,${sh + 20} Q-28,-300 ${-flare + coatSwing},${hem} L${flare + 12 + coatSwing},${hem} Q40,-300 34,${sh + 20} Z`} fill={fill} />
    )
  ) : (
    <path d={`M-30,${sh + 6} L-26,-300 L${-flare + coatSwing},${hem} L${flare + 14 + coatSwing},${hem} L40,-300 L44,${sh + 6} Q6,${sh - 14} -30,${sh + 6} Z`} fill={fill} />
  );
  // arms: swing opposite to the legs; gestures override
  const armSwing = sw * 20;
  let back = arm(-10, sh + 14, -armSwing, 230, 24, fill, 10);
  let front = arm(26, sh + 14, armSwing, 230, 24, fill, 14);
  if (pose.act === "point") front = arm(26, sh + 14, 105 + Math.sin(pose.f / 9) * 3, 240, 24, fill, -8);
  if (pose.act === "read" || prop === "papers") front = arm(26, sh + 14, 40, 200, 24, fill, 80);
  if (pose.act === "read") back = arm(-10, sh + 14, 30, 200, 24, fill, 85);
  if (pose.act === "work") front = arm(26, sh + 14, 60 + Math.sin(pose.f / 4) * 25, 230, 24, fill, 40);
  const [hx, hy] = front.hand;
  return (
    <g transform={`translate(0 ${bob})`}>
      {back.el}
      {legs}
      {coat}
      {who === "worker" && prop === "apron" ? <path d={`M-6,${sh + 70} L40,${sh + 70} L44,${hem + 30} L-14,${hem + 30} Z`} fill={rim} opacity={0.35} /> : null}
      {who === "official" ? <path d={`M-26,${sh + 16} L40,-300`} stroke={rim} strokeWidth={8} opacity={0.5} /> : null}
      {/* neck, head (profile: a nose and a chin, no features) */}
      <rect x={-4} y={sh - 34} width={22} height={40} fill={fill} />
      <path d="M-24,-470 Q-26,-506 8,-506 Q40,-504 40,-474 L48,-462 L40,-458 Q40,-440 26,-436 Q0,-430 -14,-440 Q-26,-450 -24,-470 Z" fill={fill} />
      <Hat kind={hat} fill={fill} />
      {prop === "rifle" ? <path d={`M-30,${sh - 10} L50,${-180}`} stroke={fill} strokeWidth={9} strokeLinecap="round" /> : null}
      {prop === "cane" && pose.act !== "read" ? <path d={`M${hx},${hy} L${hx + 14},0`} stroke={fill} strokeWidth={6} strokeLinecap="round" /> : null}
      {prop === "briefcase" ? <rect x={hx - 26} y={hy - 4} width={56} height={44} rx={5} fill={fill} /> : null}
      {prop === "handbag" ? <path d={`M${hx - 18},${hy} Q${hx},${hy - 22} ${hx + 18},${hy} L${hx + 20},${hy + 30} L${hx - 20},${hy + 30} Z`} fill={fill} /> : null}
      {prop === "papers" && pose.act !== "read" ? <rect x={hx - 30} y={hy - 46} width={44} height={60} fill={rim} stroke={fill} strokeWidth={4} transform={`rotate(-12 ${hx} ${hy})`} /> : null}
      {prop === "newspaper" ? (
        <g transform={`translate(${hx + 6} ${hy - 70}) rotate(-6)`}>
          <rect x={-10} y={0} width={110} height={140} fill={rim} stroke={fill} strokeWidth={3} />
          {[18, 34, 50, 66, 82, 98, 114].map((y) => (
            <line key={y} x1={2} x2={88} y1={y} y2={y} stroke={fill} strokeWidth={y === 18 ? 8 : 3} opacity={0.6} />
          ))}
        </g>
      ) : null}
      {front.el}
      {/* rim light: a thin lighter edge on the side of the light, so the cut-out reads against a dark set */}
      <path d={`M42,-470 L48,-462 M40,${sh + 8} L46,${hem + 4}`} stroke={rim} strokeWidth={2.5} opacity={0.45} fill="none" />
    </g>
  );
};

/** A crowd: five to seven people of mixed kinds, overlapping, some reading. */
export const Crowd: React.FC<{ look: Look; f: number; seed: string; walking: boolean }> = ({ look, f, seed, walking }) => {
  const kinds: PersonKind[] = ["man", "woman", "man", "worker", "woman", "man", "official"];
  return (
    <g>
      {kinds.map((k, i) => {
        const x = (i - 3) * 78 + (rand(`${seed}cx${i}`) - 0.5) * 40;
        const s = 0.86 + rand(`${seed}cs${i}`) * 0.18;
        const flip = rand(`${seed}cf${i}`) > 0.6;
        return (
          <g key={i} transform={`translate(${x} ${(i % 2) * 14}) scale(${flip ? -s : s} ${s})`}>
            <Person who={k} look={look} seed={`${seed}${i}`} pose={{ phase: f * 0.32 + i * 1.7, walking, act: rand(`${seed}ca${i}`) > 0.75 ? "read" : "stand", f: f + i * 13 }} />
          </g>
        );
      })}
    </g>
  );
};
