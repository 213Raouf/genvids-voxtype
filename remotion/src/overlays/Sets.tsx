// Sets: full-frame drawn places the film cuts to from the map, so the story is lived somewhere instead of told over an
// empty sea. Each set is one SVG drawing of 1080x1920 (vertical frame), period materials only (mahogany, parchment,
// brass, wax, letterpress ink, zellige), animated on the narration's words (cues) and never frozen (slow push).
//   desk      archive desk seen from above: register with an engraved wheat ear, leather purse, rolled sea chart;
//             cues fan (the fly-whisk lands), years (letterpress line stamps in, landing at yearsLand), colon (sub line),
//             fleet (the sea chart unrolls on the fleet)
//   casbah    a Moorish arch over the bay of Algiers, gilded medallion, cartouche UNDER the portrait; cue stamp (the
//             stamp lands in the top band, never on the face)
//   split     diagonal split: France's hungry armies above, Algiers' granaries loading ships below; cue alger
//   accounts  counting room: ledger (lines appear at their cue, struck off in red at strikeAt), a row of gold piles and a
//             brass balance; steps move the piles between [row, left pan, right pan]; cue zero (engraved 0 on an
//             empty pan)
//   blockade  the bay of Algiers seen from the sea at 45 degrees: white city and Casbah, ramparts, mole and lighthouse;
//             cues fleet (ships of the line take a crescent), close (blockade line), port (crates stuck on the quay,
//             the wax seal breaks), blocus (letterpress line)
import React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { EASE, EASE_IN_OUT, ELITE, ENGRAVED, SERIF, TYPE, clamp, rand, type Layout } from "../theme";
import type { SetOverlay } from "../types";
import { IconArt } from "../components/icons";
import { Defs, INK, ramp } from "../tableaux/art";
import { Bust } from "./Archive";

type Q = (k: string, d?: number) => number;
type ArtProps = { f: number; q: Q; o: SetOverlay; len: number };

const LETTERPRESS = "Anton, Impact, sans-serif";
const CARMINE = "#9E2A2B";
const GOLD = "#D4A373";
const ROYAL = "#1D3557";
const VERMILLON = "#D62828";

/** Short decaying jolt (set units) after an impact at frame `at`. */
const jolt = (f: number, at: number, amp = 10): [number, number] => {
  const t = f - at;
  if (at < 0 || t < 0 || t > 12) return [0, 0];
  const a = amp * Math.exp(-t / 3);
  return [Math.sin(t * 2.3) * a, Math.cos(t * 2.9) * a * 0.7];
};

// ------------------------------------------------------------------------------------------------ shared defs
const SetDefs: React.FC = () => (
  <defs>
    <filter id="woodgrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.07" numOctaves="3" seed="7" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.035  0 0 0 0 0.015  1.7 0 0 0 -0.6" />
    </filter>
    {/* letterpress / stamp ink: speckled where the type did not take the ink, edges a little ragged */}
    <filter id="inkgrain" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 2.25" result="holes" />
      <feComposite in="SourceGraphic" in2="holes" operator="in" result="speck" />
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="5" result="w" />
      <feDisplacementMap in="speck" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    {/* engraving printed in sepia, then gilded: for the medallion portrait */}
    <filter id="engrave" x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.16 0.55 0.95" />
        <feFuncG type="table" tableValues="0.10 0.40 0.86" />
        <feFuncB type="table" tableValues="0.05 0.20 0.62" />
      </feComponentTransfer>
    </filter>
    <filter id="far" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="4" />
    </filter>
    <filter id="drop" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="9" />
      <feOffset dx="10" dy="18" result="o" />
      <feComponentTransfer>
        <feFuncA type="linear" slope="0.5" />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id="goldRim" cx="0.38" cy="0.32" r="0.8">
      <stop offset="0" stopColor="#FBE7A8" />
      <stop offset="0.35" stopColor={GOLD} />
      <stop offset="0.72" stopColor="#9C6B2C" />
      <stop offset="1" stopColor="#5E3A12" />
    </radialGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F6DC8C" />
      <stop offset="0.45" stopColor="#C2903A" />
      <stop offset="1" stopColor="#6E4A15" />
    </linearGradient>
    <linearGradient id="parch" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#F4EAD2" />
      <stop offset="1" stopColor="#E2D2AE" />
    </linearGradient>
    <linearGradient id="lampFall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE9B0" stopOpacity="0.35" />
      <stop offset="1" stopColor="#FFE9B0" stopOpacity="0" />
    </linearGradient>
    <pattern id="zellige" width="64" height="64" patternUnits="userSpaceOnUse">
      <rect width="64" height="64" fill="#EDE3CC" />
      <path d="M32,6 L39,25 L58,32 L39,39 L32,58 L25,39 L6,32 L25,25 Z" fill="#2E5E86" stroke={INK} strokeWidth="1" />
      <path d="M32,20 L44,32 L32,44 L20,32 Z" fill="#E0B054" stroke={INK} strokeWidth="0.8" />
      {[
        [0, 0],
        [64, 0],
        [0, 64],
        [64, 64],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x - 12},${y} L${x},${y - 12} L${x + 12},${y} L${x},${y + 12} Z`} fill="#2A7A5C" stroke={INK} strokeWidth="0.8" />
      ))}
    </pattern>
    <pattern id="seaLines" width="40" height="14" patternUnits="userSpaceOnUse">
      <rect width="40" height="14" fill="#264653" />
      <path d="M0,7 Q10,4 20,7 T40,7" stroke="#3A6073" strokeWidth="1.6" fill="none" />
    </pattern>
  </defs>
);

const Wood: React.FC<{ base?: string; x?: number; y?: number; w?: number; h?: number; seams?: boolean }> = ({ base = "#4A2214", x = 0, y = 0, w = 1080, h = 1920, seams = true }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={base} />
    <rect x={x} y={y} width={w} height={h} filter="url(#woodgrain)" opacity={0.9} />
    {seams
      ? [0.24, 0.52, 0.8].map((p) => <line key={p} x1={x} x2={x + w} y1={y + h * p} y2={y + h * p + 6} stroke="#1E0D06" strokeWidth={3} opacity={0.55} />)
      : null}
  </g>
);

/** Warm pool of lamp light and dark corners: the desk is lit, the room is not. */
const Lamp: React.FC<{ cx: number; cy: number; f: number }> = ({ cx, cy, f }) => {
  const flick = 1 + Math.sin(f / 3.1) * 0.015 + Math.sin(f / 7.3) * 0.02;
  return (
    <g>
      <defs>
        <radialGradient id={`lamp${cx}${cy}`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={1150}>
          <stop offset="0" stopColor="#FFE3A0" stopOpacity={0.28 * flick} />
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#lamp${cx}${cy})`} />
    </g>
  );
};

const Coin: React.FC<{ x: number; y: number; d?: number; o?: number }> = ({ x, y, d = 56, o = 1 }) => (
  <g opacity={o}>
    <path d={`M${x - d / 2},${y} L${x - d / 2},${y + 7} A${d / 2},${d * 0.28} 0 0 0 ${x + d / 2},${y + 7} L${x + d / 2},${y} Z`} fill="#A9782A" stroke={INK} strokeWidth={1.5} />
    <ellipse cx={x} cy={y} rx={d / 2} ry={d * 0.28} fill="#E0B54A" stroke={INK} strokeWidth={1.5} />
    <ellipse cx={x} cy={y} rx={d * 0.34} ry={d * 0.19} fill="none" stroke="#A9782A" strokeWidth={1.5} />
  </g>
);

/** A pile = one unit (one million): five coins stacked. */
const Pile: React.FC<{ x: number; y: number; o?: number; n?: number }> = ({ x, y, o = 1, n = 5 }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, j) => (
      <Coin key={j} x={x + ((j * 37) % 5) - 2} y={y - j * 8} d={54} />
    ))}
  </g>
);

/** Letterpress line printed in carmine, one sort at a time between `from` and `land`. */
const Letterpress: React.FC<{ text: string; x: number; y: number; size: number; f: number; from: number; land: number; color?: string; font?: string; spacing?: number }> = ({
  text,
  x,
  y,
  size,
  f,
  from,
  land,
  color = CARMINE,
  font = LETTERPRESS,
  spacing = 0.06,
}) => {
  const chars = [...text];
  const visible = chars.map((ch, i) => ({ ch, i })).filter((c) => c.ch !== " ");
  const step = visible.length > 1 ? (land - from) / (visible.length - 1) : 0;
  const at: Record<number, number> = {};
  visible.forEach((c, k) => (at[c.i] = from + k * step));
  const adv = size * 0.56;
  const total = chars.length * adv;
  return (
    <g filter="url(#inkgrain)">
      {chars.map((ch, i) => {
        if (ch === " " || f < at[i]) return null;
        const t = f - at[i];
        const s = interpolate(t, [0, 2, 4], [1.35, 0.97, 1], clamp);
        const cx = x - total / 2 + i * adv + adv / 2;
        return (
          <text
            key={i}
            x={cx}
            y={y}
            textAnchor="middle"
            fontFamily={font}
            fontSize={size}
            letterSpacing={size * spacing}
            fill={color}
            opacity={interpolate(t, [0, 1], [0.4, 0.95], clamp)}
            transform={`translate(${cx} ${y - size * 0.35}) scale(${s}) translate(${-cx} ${-(y - size * 0.35)})`}
          >
            {ch}
          </text>
        );
      })}
    </g>
  );
};

/** Red rubber stamp with ink grain; lands at `at` with a squash. */
const SetStamp: React.FC<{ text: string; x: number; y: number; f: number; at: number; rot?: number; size?: number }> = ({ text, x, y, f, at, rot = -5, size = 96 }) => {
  if (at < 0 || f < at) return null;
  const s = interpolate(f - at, [0, 4, 6], [2.4, 0.94, 1], clamp);
  const w = text.length * size * 0.56 + 60;
  const h = size * 1.25;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#inkgrain)" opacity={0.92}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={VERMILLON} strokeWidth={8} />
      <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} fill="none" stroke={VERMILLON} strokeWidth={2.5} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={LETTERPRESS} fontSize={size} letterSpacing={4} fill={VERMILLON}>
        {text}
      </text>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ desk (hook / outro)
const WheatEar: React.FC<{ f: number; x: number; y: number; h: number }> = ({ f, x, y, h }) => {
  const reveal = ramp(f, 0, 22, EASE_IN_OUT);
  const grains = [];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const gy = y - h * 0.35 - t * h * 0.55;
    const gx = x + Math.sin(t * 1.3) * 8;
    const o = ramp(f, 3 + i * 1.6, 5);
    for (const side of [-1, 1]) {
      const a = side * (24 - t * 8);
      grains.push(
        <g key={`${i}${side}`} transform={`translate(${gx} ${gy}) rotate(${a})`} opacity={o}>
          <path d="M0,0 Q-15,-22 0,-50 Q15,-22 0,0 Z" fill="#E9D7A6" stroke="#3A2410" strokeWidth={2} />
          <path d="M-5,-10 Q-6,-26 0,-42 M4,-12 Q5,-26 1,-40" stroke="#3A2410" strokeWidth={1} opacity={0.7} fill="none" />
          <path d="M0,-48 L0,-120" stroke="#3A2410" strokeWidth={1.2} opacity={0.8} />
        </g>,
      );
    }
  }
  return (
    <g>
      <path
        d={`M${x - 6},${y + h * 0.42} Q${x - 18},${y} ${x + 4},${y - h * 0.4}`}
        stroke="#3A2410"
        strokeWidth={5}
        fill="none"
        strokeDasharray="1"
        pathLength={1}
        strokeDashoffset={1 - reveal}
      />
      <path d={`M${x - 10},${y + h * 0.1} Q${x - 60},${y - 20} ${x - 90},${y - h * 0.05}`} stroke="#3A2410" strokeWidth={3} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ramp(f, 8, 14)} />
      <path d={`M${x - 90},${y - h * 0.05} Q${x - 60},${y - 30} ${x - 10},${y + h * 0.1}`} stroke="#3A2410" strokeWidth={1.2} fill="none" opacity={ramp(f, 14, 6)} />
      {grains}
    </g>
  );
};

const Scribbles: React.FC<{ x: number; y: number; w: number; n: number; seed: string; o?: number }> = ({ x, y, w, n, seed, o = 0.6 }) => (
  <g stroke="#5B3A1C" strokeWidth={1.8} fill="none" opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const ww = w * (0.55 + rand(`${seed}${i}`) * 0.45);
      let d = `M${x},${y + i * 36}`;
      for (let s = 0; s < ww; s += 14) d += ` q7,${-6 - rand(`${seed}${i}${s}`) * 6} 14,0`;
      return <path key={i} d={d} />;
    })}
  </g>
);

const FlyWhisk: React.FC<{ len?: number }> = ({ len = 340 }) => (
  <g>
    {/* ivory handle with turned rings, then the horsehair plume */}
    <rect x={-13} y={0} width={26} height={len * 0.55} rx={10} fill="#EFE4C8" stroke={INK} strokeWidth={2.5} />
    {[0.08, 0.2, 0.42, 0.5].map((p) => (
      <rect key={p} x={-16} y={len * 0.55 * p} width={32} height={9} rx={4} fill={GOLD} stroke={INK} strokeWidth={1.5} />
    ))}
    <path d={`M-8,${len * 0.06} L-8,${len * 0.5}`} stroke="#fff" strokeWidth={3} opacity={0.6} />
    <g transform={`translate(0 ${len * 0.55})`}>
      {Array.from({ length: 34 }, (_, i) => {
        const a = (i / 33 - 0.5) * 34;
        const l = len * (0.42 + rand(`wh${i}`) * 0.12);
        return (
          <path
            key={i}
            d={`M0,0 Q${Math.sin((a * Math.PI) / 180) * l * 0.5 + 6},${l * 0.5} ${Math.sin((a * Math.PI) / 180) * l},${l}`}
            stroke={i % 3 ? "#E8E0CC" : "#BDB39A"}
            strokeWidth={2.4}
            fill="none"
          />
        );
      })}
      <ellipse cx={0} cy={4} rx={18} ry={10} fill={GOLD} stroke={INK} strokeWidth={2} />
    </g>
  </g>
);

const Ship: React.FC<{ x: number; y: number; s: number; f: number; flag?: string; hull?: string }> = ({ x, y, s, f, flag = "#F4EFE2", hull = ROYAL }) => {
  const bob = Math.sin(f / 11 + x) * 3;
  const roll = Math.sin(f / 17 + y) * 1.5;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${roll}) scale(${s})`}>
      <ellipse cx={0} cy={14} rx={120} ry={16} fill="#0F2530" opacity={0.45} />
      <path d="M-110,0 L110,0 L92,30 L-96,30 Z" fill={hull} stroke={INK} strokeWidth={2.5} />
      <path d="M-104,10 L104,10" stroke="#F4EFE2" strokeWidth={5} />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-90 + i * 21} y={6} width={7} height={8} fill={INK} />
      ))}
      {[-60, 0, 58].map((mx, i) => {
        const h = i === 1 ? 190 : 160;
        const fill = 1 + Math.sin(f / 9 + i + x) * 0.05;
        return (
          <g key={mx}>
            <line x1={mx} y1={0} x2={mx} y2={-h} stroke={INK} strokeWidth={3} />
            {[0, 1, 2].map((r) => {
              const yy = -h + 14 + r * ((h - 30) / 3);
              const ww = 34 + r * 9;
              return (
                <path
                  key={r}
                  d={`M${mx - ww},${yy} L${mx + ww},${yy} Q${mx + ww * fill + 4},${yy + 22} ${mx + ww - 3},${yy + 42} L${mx - ww + 3},${yy + 42} Q${mx - ww * fill - 4},${yy + 22} ${mx - ww},${yy} Z`}
                  fill="#F4EFE2"
                  stroke={INK}
                  strokeWidth={1.8}
                />
              );
            })}
          </g>
        );
      })}
      <path d={`M0,-190 L0,-214 L${30 + Math.sin(f / 5) * 4},-206 L0,-198`} fill={flag} stroke={INK} strokeWidth={1.5} />
    </g>
  );
};

const Desk: React.FC<ArtProps> = ({ f, q, o }) => {
  const fan = q("fan", -1);
  const years = q("years", -1);
  const yearsLand = q("yearsLand", years + 20);
  const colon = q("colon", -1);
  const fleet = q("fleet", -1);
  const [jx, jy] = jolt(f, fan + 5, 9);
  const fanT = fan >= 0 ? interpolate(f - fan, [0, 6], [0, 1], { ...clamp, easing: EASE }) : 0;
  const slip = years >= 0 ? interpolate(f - years + 6, [0, 8], [0, 1], { ...clamp, easing: EASE }) : 0;
  const unroll = fleet >= 0 ? interpolate(f - fleet, [0, 14], [0, 1], { ...clamp, easing: EASE_IN_OUT }) : 0;
  return (
    <g transform={`translate(${jx} ${jy})`}>
      <Wood />
      {/* the open register */}
      <g transform="translate(540 860) rotate(-4)">
        <rect x={-452} y={-322} width={904} height={660} rx={14} fill="#1A0B05" opacity={0.45} transform="translate(14 22)" />
        <rect x={-446} y={-318} width={892} height={650} rx={14} fill="#5B2A17" stroke={INK} strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${-430 + i},${300 + i * 4} L${430 - i},${300 + i * 4}`} stroke="#CDBB91" strokeWidth={2} />
        ))}
        <rect x={-430} y={-302} width={428} height={600} fill="url(#parch)" />
        <rect x={2} y={-302} width={428} height={600} fill="url(#parch)" />
        <rect x={-40} y={-302} width={80} height={600} fill="#7A5A2A" opacity={0.18} />
        <line x1={0} y1={-302} x2={0} y2={298} stroke="#7A5A2A" strokeWidth={2} opacity={0.6} />
        <text x={-216} y={-238} textAnchor="middle" fontFamily={ENGRAVED} fontSize={30} letterSpacing={8} fill="#3A2410">
          FROMENT
        </text>
        <line x1={-330} x2={-100} y1={-222} y2={-222} stroke="#3A2410" strokeWidth={1.5} />
        <WheatEar f={f} x={-216} y={110} h={380} />
        {/* right page: ruled, red margin, illegible entries in sepia ink */}
        {Array.from({ length: 14 }, (_, i) => (
          <line key={i} x1={20} x2={414} y1={-250 + i * 38} y2={-250 + i * 38} stroke="#7FA0B5" strokeWidth={1} opacity={0.5} />
        ))}
        <line x1={84} x2={84} y1={-292} y2={290} stroke={CARMINE} strokeWidth={1.6} opacity={0.6} />
        <Scribbles x={96} y={-262} w={300} n={13} seed="reg" o={0.45} />
      </g>
      {/* leather purse, coins spilled */}
      <g transform="translate(190 1170) rotate(-12)">
        <ellipse cx={20} cy={70} rx={130} ry={30} fill="#1A0B05" opacity={0.45} />
        <path d="M-110,50 Q-130,-20 -64,-50 Q-34,-60 -26,-74 L26,-74 Q34,-60 64,-50 Q130,-20 110,50 Q66,100 0,100 Q-66,100 -110,50 Z" fill="#6B3A1E" stroke={INK} strokeWidth={2.5} />
        <path d="M-40,-82 Q-30,-116 -10,-94 Q0,-122 12,-94 Q30,-116 40,-82 Z" fill="#7E4626" stroke={INK} strokeWidth={2} />
        <path d="M-30,-70 Q0,-60 30,-70" stroke="#C9A060" strokeWidth={6} fill="none" />
        <path d="M24,-66 Q60,-40 54,-6" stroke="#C9A060" strokeWidth={4} fill="none" />
        <path d="M-70,-10 Q-84,30 -50,66 M40,-30 Q74,10 60,66" stroke="#8E5A32" strokeWidth={3} fill="none" opacity={0.7} />
      </g>
      <Coin x={330} y={1238} d={58} />
      <Coin x={372} y={1212} d={58} />
      <Coin x={300} y={1186} d={58} />
      {/* rolled sea chart, tied with a red ribbon; it unrolls on the fleet */}
      <g transform="translate(790 420) rotate(-24)">
        {unroll > 0 ? (
          <g>
            <clipPath id="chartClip">
              <rect x={-280} y={0} width={560} height={600 * unroll} />
            </clipPath>
            <g clipPath="url(#chartClip)">
              <rect x={-280} y={0} width={560} height={600} fill="url(#seaLines)" />
              <path d="M-280,0 L280,0 L280,120 Q160,150 40,130 Q-80,160 -180,140 Q-240,130 -280,150 Z" fill="#E9DEC8" stroke={INK} strokeWidth={2} />
              <text x={-40} y={110} fontFamily={ENGRAVED} fontSize={26} letterSpacing={6} fill={INK}>
                ALGER
              </text>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const a = Math.PI * (0.15 + (i / 5) * 0.7);
                return <Ship key={i} x={Math.cos(a) * -220} y={190 + Math.sin(a) * 200} s={0.42} f={f} />;
              })}
            </g>
          </g>
        ) : null}
        <g transform={`translate(0 ${600 * unroll})`}>
          <rect x={-292} y={-40} width={584} height={80} rx={40} fill="#E6D6B0" stroke={INK} strokeWidth={2.5} />
          <rect x={-292} y={-40} width={584} height={30} rx={15} fill="#fff" opacity={0.25} />
          <ellipse cx={-292} cy={0} rx={16} ry={40} fill="#D2BF92" stroke={INK} strokeWidth={2} />
          <path d="M-292,-28 A12,28 0 1 1 -292,28" stroke="#9C8456" strokeWidth={2} fill="none" />
          {unroll < 0.05 ? (
            <g>
              <rect x={-60} y={-42} width={22} height={84} fill={CARMINE} stroke={INK} strokeWidth={1.5} />
              <path d="M-50,40 Q-70,90 -40,120 M-48,40 Q-20,92 -46,130" stroke={CARMINE} strokeWidth={9} fill="none" />
            </g>
          ) : null}
        </g>
      </g>
      {/* the fly-whisk drops on the register */}
      {fan >= 0 && f >= fan ? (
        <g transform={`translate(${740} ${interpolate(fanT, [0, 1], [620, 700])}) rotate(${interpolate(fanT, [0, 1], [60, 32])}) scale(${interpolate(fanT, [0, 1], [2.2, 1.45])})`} filter="url(#drop)" opacity={interpolate(f - fan, [0, 2], [0, 1], clamp)}>
          <FlyWhisk />
        </g>
      ) : null}
      {/* letterpress slip */}
      {slip > 0 && o.text ? (
        <g transform={`translate(${interpolate(slip, [0, 1], [700, 0])} 0) rotate(2 540 1120)`}>
          <rect x={90} y={1012} width={900} height={o.sub ? 236 : 190} fill="#F4EAD2" stroke="#BFAF8A" strokeWidth={2} filter="url(#drop)" />
          <Letterpress text={o.text} x={540} y={1160} size={150} f={f} from={years} land={yearsLand} />
          {o.sub && colon >= 0 ? <Letterpress text={o.sub} x={540} y={1226} size={44} f={f} from={colon} land={colon + 10} color="#2A1A10" font={ELITE} spacing={0.25} /> : null}
        </g>
      ) : null}
      <Lamp cx={560} cy={820} f={f} />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ casbah portrait
const archPath = (cx: number, impost: number, w: number, bottom: number) => {
  const r = w / 2 / Math.cos((22 * Math.PI) / 180);
  return `M${cx - w / 2},${bottom} L${cx - w / 2},${impost} A${r},${r} 0 1 1 ${cx + w / 2},${impost} L${cx + w / 2},${bottom} Z`;
};

const Bay: React.FC<{ f: number }> = ({ f }) => {
  const houses: React.ReactNode[] = [];
  let n = 0;
  for (let row = 0; row < 8; row++) {
    const y = 1080 - row * 30;
    for (let x = 120; x < 560 - row * 46; x += 30 + ((row * 7 + x) % 3) * 6) {
      const w = 26 + ((x * 3 + row) % 4) * 5;
      const h = 24 + ((x + row * 5) % 3) * 8;
      n++;
      houses.push(
        <g key={n}>
          <rect x={x} y={y - h} width={w} height={h} fill="#F6F1E4" stroke="#7D776A" strokeWidth={1} />
          <rect x={x + w * 0.62} y={y - h} width={w * 0.38} height={h} fill="#D9D0BC" />
          {n % 9 === 0 ? <path d={`M${x + 2},${y - h} Q${x + w / 2},${y - h - w * 0.7} ${x + w - 2},${y - h} Z`} fill={n % 18 ? "#F6F1E4" : "#5E8A6E"} stroke="#7D776A" strokeWidth={1} /> : null}
        </g>,
      );
    }
  }
  return (
    <g filter="url(#far)">
      <defs>
        <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FC0CC" />
          <stop offset="1" stopColor="#F1E6C8" />
        </linearGradient>
      </defs>
      <rect x={0} y={250} width={1080} height={760} fill="url(#bsky)" />
      <path d="M560,880 Q700,850 820,862 Q920,870 1080,856 L1080,900 L560,900 Z" fill="#8FA4A6" />
      <rect x={0} y={896} width={1080} height={460} fill="#3F6E7E" />
      <rect x={0} y={896} width={1080} height={460} fill="url(#seaLines)" opacity={0.35} />
      {houses}
      <rect x={300} y={862} width={22} height={110} fill="#F6F1E4" stroke="#7D776A" />
      <rect x={296} y={852} width={30} height={12} fill="#5E8A6E" />
      {[
        [720, 1000, 0.45],
        [880, 1060, 0.6],
        [640, 1130, 0.75],
      ].map(([x, y, s], i) => (
        <Ship key={i} x={x + ((f * 0.25 * (i + 1)) % 120)} y={y} s={s} f={f} hull="#5A3A22" />
      ))}
    </g>
  );
};

const Casbah: React.FC<ArtProps> = ({ f, q, o }) => {
  const stamp = q("stamp", -1);
  const [jx, jy] = jolt(f, stamp + 4, 10);
  const enter = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: EASE });
  const glint = ((f * 3) % 360) - 180;
  const MX = 540;
  const MY = 790;
  const R = 212;
  const A = archPath(540, 900, 820, 1330);
  return (
    <g transform={`translate(${jx} ${jy})`}>
      {/* lime-washed wall, oblique light */}
      <rect width={1080} height={1920} fill="#E9DDC2" />
      <rect width={1080} height={1920} fill="url(#hatchFine)" opacity={0.12} />
      <clipPath id="archClip">
        <path d={A} />
      </clipPath>
      <g clipPath="url(#archClip)">
        <Bay f={f} />
      </g>
      {/* depth of the arch: carved stucco band and the shadow inside the opening */}
      <path d={A} fill="none" stroke="#D6C7A6" strokeWidth={44} />
      <path d={A} fill="none" stroke={INK} strokeWidth={2} />
      <g clipPath="url(#archClip)">
        <path d={A} fill="none" stroke="#2A1A0E" strokeWidth={70} opacity={0.35} />
      </g>
      <path d={archPath(540, 900, 910, 1330)} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.7} />
      {/* twisted columns */}
      {[110, 970].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={880} width={44} height={450} fill="#EFE8D6" stroke={INK} strokeWidth={2} />
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} d={`M${x - 22},${900 + i * 24 + 14} Q${x},${900 + i * 24 - 2} ${x + 22},${900 + i * 24 - 10}`} stroke={INK} strokeWidth={1.2} opacity={0.55} fill="none" />
          ))}
          <rect x={x - 34} y={862} width={68} height={24} fill="#E2D6BA" stroke={INK} strokeWidth={2} />
        </g>
      ))}
      {/* zellige dado and sill */}
      <rect x={0} y={1330} width={1080} height={590} fill="url(#zellige)" />
      <rect x={0} y={1316} width={1080} height={26} fill="#C9B48A" stroke={INK} strokeWidth={2} />
      <rect x={0} y={1330} width={1080} height={590} fill="#000" opacity={0.12} />
      {/* sun from the arch, over the wall */}
      <path d={`M160,300 L560,300 L1080,${1500 + Math.sin(f / 30) * 20} L700,1920 Z`} fill="#FFF1C4" opacity={0.12} />
      {/* gilded medallion */}
      <g transform={`translate(${MX} ${MY}) scale(${interpolate(enter, [0, 1], [0.86, 1])}) rotate(${interpolate(enter, [0, 1], [-6, 0])})`} filter="url(#drop)">
        <circle r={R} fill="url(#goldRim)" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 96 }, (_, i) => {
          const a = (i / 96) * Math.PI * 2;
          return <line key={i} x1={Math.cos(a) * (R - 6)} y1={Math.sin(a) * (R - 6)} x2={Math.cos(a) * (R - 18)} y2={Math.sin(a) * (R - 18)} stroke="#5E3A12" strokeWidth={1.5} opacity={0.7} />;
        })}
        <circle r={R - 26} fill="#EADBB8" stroke="#5E3A12" strokeWidth={3} />
        <clipPath id="medal">
          <circle r={R - 28} />
        </clipPath>
        <g clipPath="url(#medal)">
          <g filter="url(#engrave)">
            <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#E4D8BC" />
            {o.who ? (
              <g transform="translate(0 18) scale(1.42)">
                <Bust who={o.who} f={f} />
              </g>
            ) : o.icon ? (
              <g transform="translate(-140 -150)">
                <IconArt name={o.icon} size={280} style="cutout" />
              </g>
            ) : null}
          </g>
          <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="url(#hatchV)" opacity={0.18} />
        </g>
        {/* a glint runs round the rim */}
        <path d={`M${Math.cos((glint * Math.PI) / 180) * (R - 12)},${Math.sin((glint * Math.PI) / 180) * (R - 12)} A${R - 12},${R - 12} 0 0 1 ${Math.cos(((glint + 30) * Math.PI) / 180) * (R - 12)},${Math.sin(((glint + 30) * Math.PI) / 180) * (R - 12)}`} stroke="#FFF6D0" strokeWidth={6} fill="none" opacity={0.7} />
      </g>
      {/* cartouche under the portrait */}
      <g transform={`translate(540 ${1092 + (1 - enter) * 40})`} opacity={enter}>
        <path d="M-330,-70 L330,-70 Q356,-70 356,-44 L356,44 Q356,70 330,70 L-330,70 Q-356,70 -356,44 L-356,-44 Q-356,-70 -330,-70 Z" fill="#F3EAD4" stroke={INK} strokeWidth={2.5} filter="url(#drop)" />
        <path d="M-318,-58 L318,-58 L318,58 L-318,58 Z" fill="none" stroke={GOLD} strokeWidth={2} />
        <text x={0} y={-8} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={54} fill={INK}>
          {o.name}
        </text>
        <text x={0} y={36} textAnchor="middle" fontFamily={ENGRAVED} fontStyle="italic" fontSize={30} fill={INK}>
          {[o.role, o.dates].filter(Boolean).join("  ·  ")}
        </text>
      </g>
      {o.stamp ? <SetStamp text={o.stamp} x={540} y={500} f={f} at={stamp} rot={-5} size={104} /> : null}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ split
const Soldier: React.FC<{ x: number; y: number; s?: number; f: number; i: number }> = ({ x, y, s = 1, f, i }) => {
  const sway = Math.sin(f / 20 + i) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`} fill="#18243A" stroke="#0B1220" strokeWidth={1.5}>
      <path d="M-30,0 L-22,-120 L-34,-210 Q-30,-250 0,-256 Q30,-250 34,-210 L22,-120 L30,0 L10,0 L4,-110 L-4,-110 L-10,0 Z" />
      <circle cx={0} cy={-282} r={24} />
      <path d="M-46,-292 Q0,-336 46,-292 Q0,-304 -46,-292 Z" />
      <path d="M36,-210 L58,-330" stroke="#18243A" strokeWidth={6} />
      <path d="M-36,-200 L-48,-110" stroke="#18243A" strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

const Sack: React.FC<{ x: number; y: number; full: boolean; s?: number; r?: number }> = ({ x, y, full, s = 1, r = 0 }) =>
  full ? (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}>
      <path d="M-40,0 Q-52,-50 -30,-80 L-18,-96 L18,-96 L30,-80 Q52,-50 40,0 Q0,10 -40,0 Z" fill="#C9A060" stroke={INK} strokeWidth={2} />
      <path d="M-18,-96 Q0,-108 18,-96" stroke="#6E4A20" strokeWidth={5} fill="none" />
      <path d="M-20,-60 Q-24,-30 -16,-8 M14,-70 Q22,-40 18,-10" stroke="#8E6A34" strokeWidth={2} fill="none" />
      <ellipse cx={0} cy={-98} rx={16} ry={6} fill="#E7C65C" />
    </g>
  ) : (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}>
      <path d="M-56,0 Q-40,-34 -8,-28 Q20,-40 50,-20 Q66,-6 56,0 Q0,8 -56,0 Z" fill="#9C8058" stroke={INK} strokeWidth={2} />
      <path d="M-30,-14 Q0,-22 30,-12 M-10,-26 Q4,-12 -4,0" stroke="#6E5638" strokeWidth={1.6} fill="none" />
    </g>
  );

const DIAG = (x: number) => 900 - (x / 1080) * 290; // y of the split line

const Split: React.FC<ArtProps> = ({ f, q, o }) => {
  const alger = q("alger", 30);
  const cut = interpolate(f - alger, [0, 10], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const lbl = o.labels ?? ["FRANCE", "ALGER"];
  const bottom = `M0,${DIAG(0)} L1080,${DIAG(1080)} L1080,1920 L0,1920 Z`;
  // porters walk up the plank with full sacks, in a loop
  const porters = [0, 1, 2].map((i) => ((f * 0.012 + i / 3) % 1));
  return (
    <g>
      {/* France: grey-blue, a camp yard, the armies wait for bread */}
      <g>
        <rect width={1080} height={1920} fill="#9AA5AE" />
        <rect width={1080} height={1920} fill="url(#hatchFine)" opacity={0.12} />
        <rect x={0} y={420} width={1080} height={300} fill="#B8BDB9" />
        {[60, 300, 540, 780, 1020].map((x) => (
          <rect key={x} x={x - 60} y={470} width={120} height={150} fill="#7E8890" stroke={INK} strokeWidth={1.5} opacity={0.7} />
        ))}
        <path d={`M0,${DIAG(0) - 160} L1080,${DIAG(1080) - 160} L1080,1920 L0,1920 Z`} fill="#7A7F7C" />
        <path d={`M0,${DIAG(0) - 160} L1080,${DIAG(1080) - 160} L1080,1920 L0,1920 Z`} fill="url(#hatchFine)" opacity={0.25} />
        {[90, 190, 290, 390, 490].map((x, i) => (
          <Soldier key={x} x={x} y={DIAG(x) - 24} s={0.95 - i * 0.03} f={f} i={i} />
        ))}
        {[620, 720, 820, 900].map((x, i) => (
          <Sack key={x} x={x} y={DIAG(x) - 30} full={false} s={1.2} r={(i % 2 ? -1 : 1) * 6} />
        ))}
        <path d={`M940,${DIAG(940) - 40} l60,-8 l8,40 l-62,8 Z`} fill="#6E5638" stroke={INK} strokeWidth={2} />
      </g>
      {/* Algiers: warm gold, the granaries, a merchant ship loading */}
      <g clipPath="url(#splitBottom)" transform={`translate(${(1 - cut) * 600} ${(1 - cut) * 500})`} opacity={cut > 0 ? 1 : 0}>
        <clipPath id="splitBottom">
          <path d={bottom} transform={`translate(${-(1 - cut) * 600} ${-(1 - cut) * 500})`} />
        </clipPath>
        <rect width={1080} height={1920} fill="#E9C98A" />
        <rect x={0} y={1000} width={1080} height={920} fill="url(#seaLines)" />
        <path d="M0,640 L560,640 L600,1240 L0,1240 Z" fill="#F2E8D2" stroke={INK} strokeWidth={2} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path d={archPath(110 + i * 170, 1000, 130, 1200)} fill="#5E3A1E" stroke={INK} strokeWidth={2} />
            <path d={`M${50 + i * 170},1200 Q${110 + i * 170},1080 ${170 + i * 170},1200 Z`} fill="#E7B848" stroke="#8E6A20" strokeWidth={2} />
            <path d={`M${70 + i * 170},1180 l10,-10 M${110 + i * 170},1150 l8,-12 M${140 + i * 170},1176 l10,-8`} stroke="#8E6A20" strokeWidth={2} />
          </g>
        ))}
        {[80, 150, 230, 320, 410].map((x, i) => (
          <Sack key={x} x={x} y={1238} full s={0.8} r={(i % 2 ? -1 : 1) * 4} />
        ))}
        {/* plank to the ship and the porters */}
        <path d="M560,1190 L760,1100" stroke="#6E4A20" strokeWidth={14} />
        {porters.map((p, i) => {
          const x = 560 + p * 200;
          const y = 1190 - p * 90;
          return (
            <g key={i} transform={`translate(${x} ${y - 8})`}>
              <path d="M-12,0 L-8,-60 L-14,-100 Q0,-112 14,-100 L8,-60 L12,0 Z" fill="#5E3A1E" />
              <circle cx={0} cy={-120} r={12} fill="#5E3A1E" />
              <Sack x={6} y={-112} full s={0.42} />
            </g>
          );
        })}
        <Ship x={900} y={1120} s={0.95} f={f} hull="#6B4424" flag={CARMINE} />
        <Sack x={850} y={1110} full s={0.5} />
        <Sack x={900} y={1112} full s={0.5} />
        <path d={bottom} fill="none" />
        <rect width={1080} height={1920} fill="#FFDB8A" opacity={0.08} />
      </g>
      {/* the split line and the plates */}
      {cut > 0 ? (
        <g opacity={cut}>
          <path d={`M0,${DIAG(0)} L1080,${DIAG(1080)}`} stroke={INK} strokeWidth={16} />
          <path d={`M0,${DIAG(0)} L1080,${DIAG(1080)}`} stroke={GOLD} strokeWidth={9} />
        </g>
      ) : null}
      {[
        [lbl[0], 860, DIAG(860) - 230, 1, ROYAL],
        [lbl[1], 230, DIAG(230) + 86, cut, CARMINE],
      ].map(([t, x, y, a, col], i) =>
        (a as number) > 0 ? (
          <g key={i} transform={`translate(${x} ${y}) rotate(-15)`} opacity={a as number}>
            <rect x={-130} y={-34} width={260} height={64} fill="#F3EAD4" stroke={INK} strokeWidth={2.5} filter="url(#drop)" />
            <rect x={-130} y={-34} width={12} height={64} fill={col as string} />
            <text x={6} y={14} textAnchor="middle" fontFamily={ENGRAVED} fontSize={36} letterSpacing={6} fill={INK}>
              {t as string}
            </text>
          </g>
        ) : null,
      )}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ accounts room
const PIVOT: [number, number] = [540, 730];
const ARM = 330;
const CHAIN = 190;

const Accounts: React.FC<ArtProps> = ({ f, q, o }) => {
  const steps = [...(o.steps ?? [])].map((s) => ({ ...s, at: s.at - o.t0, landAt: s.landAt !== undefined ? s.landAt - o.t0 : undefined })).sort((a, b) => a.at - b.at);
  const zero = q("zero", -1);
  const labels = o.labels ?? ["", "LE DEY", ""];
  let ki = -1;
  steps.forEach((s, i) => {
    if (s.at <= f) ki = i;
  });
  const N = 3;
  const prev = ki > 0 ? steps[ki - 1].v : ki === 0 ? [0, 0, 0] : steps.length ? steps[0].v.map(() => 0) : [0, 0, 0];
  const cur = ki >= 0 ? steps[ki].v : prev;
  const first = ki === 0;
  const pv = (i: number) => (first ? 0 : prev[i] ?? 0);
  const nv = (i: number) => cur[i] ?? 0;
  const tiltOf = (v: number[]) => Math.max(-11, Math.min(11, ((v[2] ?? 0) - (v[1] ?? 0)) * 2.2));
  const land = ki >= 0 ? steps[ki].landAt ?? steps[ki].at + 24 : 0;
  const tp = ki >= 0 ? interpolate(f, [steps[ki].at, land + 8], [0, 1], { ...clamp, easing: EASE_IN_OUT }) : 1;
  const tilt = tiltOf(first ? [0, 0, 0] : prev) + (tiltOf(cur) - tiltOf(first ? [0, 0, 0] : prev)) * tp;
  const rad = (tilt * Math.PI) / 180;
  const ends: [number, number][] = [
    [PIVOT[0] - Math.cos(rad) * ARM, PIVOT[1] - Math.sin(rad) * ARM],
    [PIVOT[0] + Math.cos(rad) * ARM, PIVOT[1] + Math.sin(rad) * ARM],
  ];
  const pan = (k: number): [number, number] => [ends[k][0], ends[k][1] + CHAIN];
  // slot of unit j in container c (0 = the row on the desk, 1 = left pan, 2 = right pan)
  const slot = (c: number, j: number): [number, number] => {
    if (c === 0) return [118 + j * 65, 1176];
    const [px, py] = pan(c - 1);
    return j < 4 ? [px + (j - 1.5) * 50, py - 6] : [px + (j - 5) * 50, py - 44];
  };
  type U = { x: number; y: number; o: number; z: number };
  const units: U[] = [];
  const shown = [0, 0, 0];
  for (let c = 0; c < N; c++) {
    for (let j = 0; j < Math.min(pv(c), nv(c)); j++) {
      const [x, y] = slot(c, j);
      units.push({ x, y, o: 1, z: j });
    }
    shown[c] = Math.min(pv(c), nv(c));
  }
  if (ki >= 0) {
    const leave: [number, number][] = [];
    const arrive: [number, number][] = [];
    for (let c = 0; c < N; c++) {
      for (let j = pv(c) - 1; j >= nv(c); j--) leave.push([c, j]);
      for (let j = pv(c); j < nv(c); j++) arrive.push([c, j]);
    }
    const count = Math.max(leave.length, arrive.length);
    const F = 8;
    const st = count > 1 ? Math.max(0.6, (land - steps[ki].at - F) / (count - 1)) : 0;
    for (let k = 0; k < count; k++) {
      const t = (f - (steps[ki].at + k * st)) / F;
      const tt = Math.min(1, Math.max(0, t));
      const e = EASE_IN_OUT(tt);
      const a = leave[k];
      const b = arrive[k];
      if (a && b) {
        const [x0, y0] = slot(a[0], a[1]);
        const [x1, y1] = slot(b[0], b[1]);
        units.push({ x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 150, o: 1, z: 100 + k });
        if (tt >= 1) shown[b[0]] += 1;
      } else if (a) {
        const [x0, y0] = slot(a[0], a[1]);
        units.push({ x: x0, y: y0 - e * 160, o: 1 - e, z: 100 + k });
      } else if (b) {
        const [x1, y1] = slot(b[0], b[1]);
        units.push({ x: x1, y: y1 - (1 - e) * 600, o: interpolate(t, [0, 0.2], [0, 1], clamp), z: 100 + k });
        if (tt >= 1) shown[b[0]] += 1;
      }
    }
    for (let c = 0; c < N; c++) if (pv(c) > nv(c)) shown[c] = nv(c);
  }
  units.sort((a, b) => a.z - b.z);
  const lines = o.lines ?? [];
  return (
    <g>
      {/* the room: dark panelling, a window's light from the left, the desk */}
      <rect width={1080} height={1920} fill="#2E1B10" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={30 + i * 262} y={60} width={232} height={300} fill="#3A2416" stroke="#1A0B05" strokeWidth={4} />
      ))}
      <path d={`M0,120 L300,120 L760,1920 L0,1920 Z`} fill="#FFE9B0" opacity={0.06 + Math.sin(f / 40) * 0.01} />
      <Wood base="#4A2214" y={380} h={1540} seams={false} />
      {/* the ledger, open on the desk, sepia columns */}
      {lines.length ? (
        <g transform="translate(540 478) rotate(-1.5)">
          <rect x={-470} y={-128} width={940} height={260} fill="#1A0B05" opacity={0.4} transform="translate(10 14)" />
          <rect x={-470} y={-128} width={940} height={260} fill="url(#parch)" stroke="#7A5A2A" strokeWidth={2} />
          <line x1={0} y1={-128} x2={0} y2={132} stroke="#7A5A2A" strokeWidth={2} opacity={0.5} />
          <line x1={240} y1={-110} x2={240} y2={120} stroke="#8E6A3A" strokeWidth={1.5} />
          <line x1={-450} y1={-80} x2={450} y2={-80} stroke="#8E6A3A" strokeWidth={1.5} />
          <text x={-450} y={-94} fontFamily={TYPE} fontWeight={700} fontSize={20} letterSpacing={3} fill="#5B3A1C">
            RECONSTITUTION
          </text>
          {lines.map((ln, i) => {
            const at = (ln.at ?? o.t0) - o.t0;
            if (f < at) return null;
            const a = interpolate(f - at, [0, 6], [0, 1], clamp);
            const y = -36 + i * 66;
            const sk = ln.strikeAt !== undefined ? interpolate(f - (ln.strikeAt - o.t0), [0, 10], [0, 1], { ...clamp, easing: EASE }) : 0;
            return (
              <g key={i} opacity={a}>
                <text x={-450} y={y} fontFamily={ELITE} fontSize={34} fill="#3A2410">
                  {ln.text}
                </text>
                {ln.amount ? (
                  <text x={450} y={y} textAnchor="end" fontFamily={ELITE} fontSize={36} fontWeight={700} fill="#3A2410">
                    {ln.amount}
                  </text>
                ) : null}
                {sk > 0 ? (
                  <g>
                    <path d={`M${-456},${y - 10} L${-456 + 912 * sk},${y - 14}`} stroke={VERMILLON} strokeWidth={6} strokeLinecap="round" />
                    {sk < 1 ? (
                      <g transform={`translate(${-456 + 912 * sk} ${y - 14}) rotate(-40)`}>
                        <path d="M0,0 L6,-150 Q40,-110 26,-40 Z" fill="#F4EFE2" stroke={INK} strokeWidth={2} />
                        <path d="M0,0 L-4,10" stroke={VERMILLON} strokeWidth={4} />
                      </g>
                    ) : null}
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>
      ) : null}
      {/* brass balance */}
      <g>
        <path d={`M${PIVOT[0] - 70},1010 L${PIVOT[0] + 70},1010 L${PIVOT[0] + 40},982 L${PIVOT[0] - 40},982 Z`} fill="url(#brass)" stroke={INK} strokeWidth={2.5} />
        <rect x={PIVOT[0] - 10} y={PIVOT[1]} width={20} height={1010 - 28 - PIVOT[1]} fill="url(#brass)" stroke={INK} strokeWidth={2} />
        <path d={`M${ends[0][0]},${ends[0][1]} L${ends[1][0]},${ends[1][1]}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${ends[0][0]},${ends[0][1]} L${ends[1][0]},${ends[1][1]}`} stroke="#D9B05A" strokeWidth={10} strokeLinecap="round" />
        <circle cx={PIVOT[0]} cy={PIVOT[1]} r={18} fill="url(#brass)" stroke={INK} strokeWidth={2.5} />
        <path d={`M${PIVOT[0]},${PIVOT[1] - 18} L${PIVOT[0] + Math.sin(rad) * 50},${PIVOT[1] - 70}`} stroke={INK} strokeWidth={4} />
        {[0, 1].map((k) => {
          const [ex, ey] = ends[k];
          const [px, py] = pan(k);
          return (
            <g key={k}>
              <path d={`M${ex},${ey} L${px - 110},${py} M${ex},${ey} L${px + 110},${py} M${ex},${ey} L${px},${py}`} stroke="#9C7A30" strokeWidth={2.5} strokeDasharray="7 3" />
              <path d={`M${px - 130},${py} Q${px},${py + 70} ${px + 130},${py} Z`} fill="url(#brass)" stroke={INK} strokeWidth={2.5} />
              <ellipse cx={px} cy={py} rx={130} ry={16} fill="#E7C66E" stroke={INK} strokeWidth={2} />
              {labels[k + 1] ? (
                <g>
                  <rect x={px - (labels[k + 1].length * 9.5 + 24)} y={py + 70} width={2 * (labels[k + 1].length * 9.5 + 24)} height={44} fill="#F3EAD4" stroke={INK} strokeWidth={2} />
                  <text x={px} y={py + 100} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={labels[k + 1].length > 16 ? 17 : 22} letterSpacing={1} fill={INK}>
                    {labels[k + 1]}
                  </text>
                </g>
              ) : null}
              {k === 0 && zero >= 0 && f >= zero ? (
                <text x={px} y={py + 54} textAnchor="middle" fontFamily={ENGRAVED} fontSize={interpolate(f - zero, [0, 6], [90, 60], clamp)} fill="#5E3A12" opacity={interpolate(f - zero, [0, 4], [0, 1], clamp)}>
                  0
                </text>
              ) : null}
            </g>
          );
        })}
      </g>
      {units.map((u, i) => (
        <Pile key={i} x={u.x} y={u.y} o={u.o} />
      ))}
      {/* the count of the row, landing with the spoken number */}
      {o.unit && shown[0] > 0 ? (
        <g>
          <rect x={360} y={1036} width={360} height={84} fill="#F3EAD4" stroke={INK} strokeWidth={2.5} filter="url(#drop)" />
          <text x={540} y={1100} textAnchor="middle" fontFamily={LETTERPRESS} fontSize={62} fill={INK}>
            {shown[0]} <tspan fontSize={36}>{o.unit}</tspan>
          </text>
        </g>
      ) : null}
      {labels[0] && shown[0] > 0 ? (
        <text x={540} y={1236} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={24} letterSpacing={3} fill="#F3EAD4">
          {labels[0]}
        </text>
      ) : null}
      <Lamp cx={540} cy={760} f={f} />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ blockade
const Cube: React.FC<{ x: number; y: number; w: number; h: number; dome?: boolean }> = ({ x, y, w, h, dome }) => {
  const d = w * 0.45; // depth, drawn going up-right (seen from the sea, from above)
  return (
    <g>
      <path d={`M${x},${y} L${x + w},${y} L${x + w},${y - h} L${x},${y - h} Z`} fill="#EDE6D4" stroke="#5E574A" strokeWidth={1} />
      <path d={`M${x + w},${y} L${x + w + d * 0.6},${y - d * 0.5} L${x + w + d * 0.6},${y - h - d * 0.5} L${x + w},${y - h} Z`} fill="#C9BFA8" stroke="#5E574A" strokeWidth={1} />
      <path d={`M${x},${y - h} L${x + w},${y - h} L${x + w + d * 0.6},${y - h - d * 0.5} L${x + d * 0.6},${y - h - d * 0.5} Z`} fill="#FAF6EA" stroke="#5E574A" strokeWidth={1} />
      {dome ? <path d={`M${x + 4},${y - h - 6} Q${x + w / 2 + 6},${y - h - w * 0.9} ${x + w + 8},${y - h - 6} Z`} fill="#F4EFE2" stroke="#5E574A" strokeWidth={1} /> : null}
    </g>
  );
};

const Blockade: React.FC<ArtProps> = ({ f, q, o }) => {
  const fleet = q("fleet", 20);
  const close = q("close", fleet + 20);
  const port = q("port", close + 10);
  const blocus = q("blocus", -1);
  const [jx, jy] = jolt(f, port + 4, 8);
  // city on its hill: rows of white cubes up to the Casbah
  const cubes: React.ReactNode[] = [];
  let n = 0;
  for (let row = 0; row < 15; row++) {
    const y = 786 - row * 26;
    const x0 = 20 + row * 20;
    const x1 = 720 - row * 24;
    for (let x = x0; x < x1; x += 26 + ((row * 5 + x) % 4) * 5) {
      n++;
      const jx = ((x * 13 + row * 7) % 11) - 5;
      cubes.push(<Cube key={n} x={x + jx} y={y + ((x * 7) % 9)} w={20 + ((x + row) % 3) * 6} h={14 + ((x * 3 + row) % 4) * 5} dome={n % 17 === 0} />);
    }
  }
  const trees = Array.from({ length: 40 }, (_, i) => {
    const x = 700 + rand(`tx${i}`) * 380;
    const y = 140 + rand(`ty${i}`) * 380;
    return y < 560 - (x - 700) * 0.2 ? <circle key={i} cx={x} cy={y} r={9 + rand(`tr${i}`) * 8} fill="#7E8A55" stroke="#3E4A2A" strokeWidth={1} /> : null;
  });
  const crescent = Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI * (0.12 + (i / 6) * 0.76);
    return [620 - Math.cos(a) * 430, 900 + Math.sin(a) * 230] as [number, number];
  });
  const lineT = interpolate(f - close, [0, 14], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const seal = port >= 0 && f >= port;
  const crack = interpolate(f - port - 6, [0, 6], [0, 1], clamp);
  return (
    <g transform={`translate(${jx} ${jy})`}>
      <rect width={1080} height={1920} fill="url(#seaLines)" />
      {/* land, seen from the sea, from above */}
      <path d="M0,0 L1080,0 L1080,560 Q980,600 900,640 L760,700 Q640,760 520,790 L0,830 Z" fill="#E9DEC8" />
      <path d="M0,0 L1080,0 L1080,320 Q700,260 300,300 L0,330 Z" fill="#C8B994" opacity={0.6} />
      {trees}
      {/* the city walls climbing to the Casbah */}
      <path d="M10,800 L330,370 L420,370 L740,740" stroke="#EFE8D6" strokeWidth={14} fill="none" />
      <path d="M10,800 L330,370 L420,370 L740,740" stroke={INK} strokeWidth={1.5} fill="none" strokeDasharray="6 5" transform="translate(0 -8)" />
      {cubes}
      {/* the Casbah at the top of the city: a fortress with crenellated walls and its mosque */}
      <g>
        <path d="M290,380 L460,372 L470,440 L280,448 Z" fill="#F0E8D4" stroke={INK} strokeWidth={2} />
        <path d="M460,372 L500,350 L508,418 L470,440 Z" fill="#CFC4AA" stroke={INK} strokeWidth={2} />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={290 + i * 19} y={366 - i * 0.4} width={11} height={12} fill="#F0E8D4" stroke={INK} strokeWidth={1} />
        ))}
        <rect x={330} y={330} width={20} height={60} fill="#F6F1E4" stroke={INK} strokeWidth={1.5} />
        <path d="M326,330 L354,330 L340,312 Z" fill="#2A7A5C" stroke={INK} strokeWidth={1} />
        <path d="M380,372 Q404,340 428,372 Z" fill="#F6F1E4" stroke={INK} strokeWidth={1.5} />
      </g>
      {/* ramparts along the shore */}
      <path d="M0,836 L520,796 Q640,768 760,706" stroke="#F4EFE2" strokeWidth={26} fill="none" />
      <path d="M0,836 L520,796 Q640,768 760,706" stroke={INK} strokeWidth={2} fill="none" strokeDasharray="10 8" transform="translate(0 -14)" />
      {/* the mole out to the lighthouse islet, the basin inside */}
      <path d="M700,736 Q760,800 860,830" stroke="#DCCFB2" strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M700,736 Q760,800 860,830" stroke={INK} strokeWidth={2} fill="none" />
      <ellipse cx={890} cy={836} rx={44} ry={22} fill="#CFC2A2" stroke={INK} strokeWidth={2} />
      <rect x={878} y={760} width={24} height={70} fill="#F4EFE2" stroke={INK} strokeWidth={2} />
      <path d="M874,760 L906,760 L890,740 Z" fill={CARMINE} stroke={INK} strokeWidth={1.5} />
      {/* crates stuck on the quay */}
      {seal
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const t = interpolate(f - port - i * 2, [0, 5], [0, 1], { ...clamp, easing: EASE });
            const x = 560 + (i % 3) * 36;
            const y = 774 - Math.floor(i / 3) * 26 - (1 - t) * 60;
            return (
              <g key={i} opacity={t}>
                <path d={`M${x},${y} l32,0 l0,-24 l-32,0 Z`} fill="#8E5A32" stroke={INK} strokeWidth={1.5} />
                <path d={`M${x},${y} l32,-24 M${x},${y - 24} l32,24`} stroke="#4A2A12" strokeWidth={1.5} />
              </g>
            );
          })
        : null}
      {/* blockade line between the ships */}
      {lineT > 0 ? (
        <path
          d={`M${crescent.map((p) => p.join(",")).join(" L")}`}
          stroke={VERMILLON}
          strokeWidth={6}
          strokeDasharray="18 12"
          fill="none"
          pathLength={1}
          style={{ strokeDasharray: `${lineT} 1` }}
        />
      ) : null}
      {lineT > 0 ? (
        <path d={`M${crescent.map((p) => p.join(",")).join(" L")}`} stroke="#F4EFE2" strokeWidth={2.5} strokeDasharray="4 14" fill="none" opacity={lineT} />
      ) : null}
      {/* ships of the line take the crescent (white Bourbon flag) */}
      {crescent.map(([x, y], i) => {
        const t = interpolate(f - fleet - i * 3, [0, 22], [0, 1], { ...clamp, easing: EASE });
        if (t <= 0) return null;
        return (
          <g key={i}>
            <path d={`M${x - 20},${y + 30 + (1 - t) * 500} L${x - 60},${y + 260 + (1 - t) * 500}`} stroke="#9FC0CC" strokeWidth={3} opacity={0.5 * t} />
            <Ship x={x} y={y + (1 - t) * 500} s={0.62} f={f} />
          </g>
        );
      })}
      {/* the wax seal over the harbour mouth: it cracks when the port closes */}
      {seal ? (
        <g transform={`translate(800 600) scale(${interpolate(f - port, [0, 4, 6], [2, 0.95, 1], clamp)})`} filter="url(#drop)">
          <path d="M0,-58 C30,-60 58,-30 58,0 C60,32 30,58 0,58 C-34,60 -58,30 -58,0 C-60,-32 -30,-56 0,-58 Z" fill="#9E2B25" stroke="#5E1512" strokeWidth={3} />
          <circle r={38} fill="none" stroke="#5E1512" strokeWidth={3} />
          <path d="M0,-24 Q8,-8 0,0 Q-8,8 0,24 M-14,-8 Q0,-2 14,-8" stroke="#5E1512" strokeWidth={4} fill="none" />
          {crack > 0 ? <path d={`M-58,-6 L-20,4 L-6,-10 L12,8 L30,-2 L${-58 + 116 * crack},6`} stroke="#2A0807" strokeWidth={4} fill="none" /> : null}
        </g>
      ) : null}
      {o.text && blocus >= 0 ? (
        <g>
          <rect x={150} y={1078} width={780} height={150} fill="#F4EAD2" stroke="#BFAF8A" strokeWidth={2} filter="url(#drop)" opacity={interpolate(f - blocus + 4, [0, 4], [0, 1], clamp)} />
          <Letterpress text={o.text} x={540} y={1200} size={130} f={f} from={blocus} land={blocus + 8} />
        </g>
      ) : null}
    </g>
  );
};

const ARTS: Record<SetOverlay["art"], React.FC<ArtProps>> = { desk: Desk, casbah: Casbah, split: Split, accounts: Accounts, blockade: Blockade };
// where the slow push-in converges (set units)
const FOCUS: Record<SetOverlay["art"], [number, number]> = {
  desk: [560, 900],
  casbah: [540, 800],
  split: [540, 820],
  accounts: [540, 860],
  blockade: [620, 760],
};

export const SetScene: React.FC<{ o: SetOverlay; frame: number; L: Layout }> = ({ o, frame, L }) => {
  const Art = ARTS[o.art];
  if (!Art) throw new Error(`set "${o.art}" unknown (${Object.keys(ARTS).join(", ")})`);
  const f = frame - o.t0;
  const len = Math.max(1, o.t1 - o.t0);
  const q: Q = (k, d = -1) => (o.cues?.[k] !== undefined ? o.cues[k] - o.t0 : d);
  const push = interpolate(f, [0, len], [1, 1.07], clamp) * interpolate(f, [0, 8], [1.05, 1], { ...clamp, easing: EASE });
  const [fx, fy] = FOCUS[o.art];
  const orient = L.h > L.w ? "v" : "h";
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#1E120A" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: `${(fx / 1080) * 100}% ${(fy / 1920) * 100}%` }}>
        <svg viewBox="0 0 1080 1920" width={L.w} height={L.h} preserveAspectRatio={L.h > L.w ? "xMidYMid slice" : "xMidYMid meet"} style={{ display: "block" }}>
          <Defs />
          <SetDefs />
          <Art f={f} q={q} o={o} len={len} />
        </svg>
      </div>
      <Img src={staticFile(`textures/paper_${orient}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity: 0.35 }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,10,4,0.45) 100%)" }} />
    </div>
  );
};

