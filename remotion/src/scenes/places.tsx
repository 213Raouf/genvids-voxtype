// Diorama places added for new subjects (scenes/PeriodShot.tsx, DioramaShot): each returns its planes (back, mid,
// ground, fore) and its light. Same world units as the other places: W wide, feet of the nearest people at G,
// foot of the back wall / facades at base. First drawn for the Alfred Nobel episode (005):
//   works  a 19th-century works by the water: wooden sheds and barrels on a bank, a lake and a far shore with spires
//          (Heleneborg, Stockholm, 1864: the Nobel family's nitroglycerine works were sheds by the water, NobelPrize.org;
//          a plausible reconstruction, no real faces). Cue "blast": flash, fireball, shock ring, flying planks, smoke.
//   hall   a ceremony stage (10 December 1901, Royal Academy of Music, Stockholm, after the eyewitness account on
//          NobelPrize.org: plants and pine boughs, a white bust of Nobel on a pedestal under a giant laurel wreath with
//          a blue-and-gold ribbon, obelisks inscribed PHYSICS, CHEMISTRY, MEDICINE, LITERATURE). The bust is a white
//          silhouette without a face. The audience is seen from behind; cue "applause": hands clap.
import React from "react";
import { interpolate } from "remotion";
import { C, EASE, F, clamp, rand } from "../theme";
import { FitText, H as H_FULL } from "./kit";

export type PlaceArgs = {
  W: number;
  base: number;
  G: number;
  f: number;
  fs: number;
  id: string;
  year: number;
  cues: Record<string, number>;
  night: boolean;
  sky: [string, string];
  labels?: string[];
};
export type PlaceDraw = { back: React.ReactNode; mid: React.ReactNode; ground: React.ReactNode; fore: React.ReactNode; lightX: number; lightY: number; light: "daylight" | "lamp" | "gas"; strength: number; shake: number | undefined };

const cue = (cues: Record<string, number>, k: string): number | undefined => (cues[k] !== undefined && cues[k] >= -50 ? cues[k] : undefined);

// ------------------------------------------------------------------------------------------------ works
const Shed: React.FC<{ x: number; base: number; w: number; h: number; seed: string; burnt?: number }> = ({ x, base, w, h, seed, burnt = 0 }) => {
  const planks = Math.round(w / 34);
  const wood = burnt > 0 ? "#3A3026" : "#7A6650";
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} fill={wood} stroke="#2A2016" strokeWidth={4} />
      {Array.from({ length: planks }, (_, i) => (
        <line key={i} x1={x + (i + 0.5) * (w / planks)} x2={x + (i + 0.5) * (w / planks)} y1={base - h + 6} y2={base - 4} stroke="#4A3C2C" strokeWidth={3} opacity={0.7 - rand(`${seed}p${i}`) * 0.3} />
      ))}
      <rect x={x + w * 0.38} y={base - h * 0.62} width={w * 0.24} height={h * 0.62} fill="#2A2016" />
      <rect x={x + w * 0.1} y={base - h * 0.72} width={w * 0.16} height={h * 0.2} fill={burnt > 0 ? "#120E0A" : "#C9C3AE"} stroke="#2A2016" strokeWidth={4} />
    </g>
  );
};

const Roof: React.FC<{ x: number; base: number; w: number; h: number }> = ({ x, base, w, h }) => (
  <g>
    <path d={`M${x - 24},${base - h} L${x + w / 2},${base - h - 130} L${x + w + 24},${base - h} Z`} fill="#4A4038" stroke="#2A2016" strokeWidth={4} />
    <path d={`M${x + w / 2 - 70},${base - h - 96} L${x + w / 2 + 70},${base - h - 96}`} stroke="#2A2016" strokeWidth={3} />
  </g>
);

// the yard of the works: barrels, crates, glass carboys in wicker (acids and "blasting oil" travelled in them), a handcart
const Barrel: React.FC<{ x: number; y: number; s: number; tone?: string }> = ({ x, y, s, tone = "#6E5034" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={58} ry={16} fill="#000" opacity={0.3} />
    <path d="M-48,0 L-52,-120 Q0,-134 52,-120 L48,0 Q0,12 -48,0 Z" fill={tone} stroke="#2A1A10" strokeWidth={3} />
    <ellipse cx={0} cy={-122} rx={51} ry={11} fill="#4E3622" stroke="#2A1A10" strokeWidth={3} />
    <path d="M-50,-40 Q0,-30 50,-40 M-51,-84 Q0,-74 51,-84" stroke="#2A2A2C" strokeWidth={6} fill="none" />
    <path d="M-30,-118 L-28,-6" stroke="#FFFFFF" strokeWidth={6} opacity={0.12} />
  </g>
);

const Crate: React.FC<{ x: number; y: number; w: number; h: number; s?: number }> = ({ x, y, w, h, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={w * 0.6} ry={12} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#8A7254" stroke="#2A1E12" strokeWidth={4} />
    {[1, 2].map((k) => <line key={k} x1={-w / 2} x2={w / 2} y1={-h + (h / 3) * k} y2={-h + (h / 3) * k} stroke="#5A4630" strokeWidth={3} />)}
    <rect x={-w / 2} y={-h} width={16} height={h} fill="#6A5236" stroke="#2A1E12" strokeWidth={3} />
    <rect x={w / 2 - 16} y={-h} width={16} height={h} fill="#6A5236" stroke="#2A1E12" strokeWidth={3} />
    <path d={`M${-w / 2 + 16},${-h + 6} L${w / 2 - 16},-6`} stroke="#6A5236" strokeWidth={12} />
  </g>
);

const Carboy: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={62} ry={14} fill="#000" opacity={0.3} />
    <path d="M-60,-10 Q-72,-112 -26,-140 L-18,-172 L18,-172 L26,-140 Q72,-112 60,-10 Q0,6 -60,-10 Z" fill="#7C8A78" stroke="#2A2A24" strokeWidth={3} />
    <path d="M-34,-126 Q-50,-100 -46,-84" stroke="#E6EFE0" strokeWidth={6} fill="none" opacity={0.45} />
    <path d="M-64,-78 Q0,-60 64,-78 L60,-10 Q0,6 -60,-10 Z" fill="#9A7A4A" stroke="#3A2A18" strokeWidth={3} />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-54 + i * 13.5} y1={-72} x2={-54 + i * 13.5} y2={-8} stroke="#5A4228" strokeWidth={3} />)}
    <rect x={-20} y={-188} width={40} height={20} fill="#6A5236" stroke="#2A1A10" strokeWidth={3} />
  </g>
);

const Handcart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={180} ry={16} fill="#000" opacity={0.3} />
    <Carboy x={-80} y={-112} s={0.62} />
    <Carboy x={10} y={-112} s={0.62} />
    <rect x={-150} y={-118} width={240} height={46} fill="#6E5638" stroke="#2A1E12" strokeWidth={4} />
    <line x1={86} y1={-96} x2={236} y2={-30} stroke="#4A3826" strokeWidth={11} strokeLinecap="round" />
    <circle cx={-40} cy={-56} r={54} fill="none" stroke="#2A1E12" strokeWidth={10} />
    {[0, 1, 2].map((k) => <line key={k} x1={-40 - Math.cos((k * Math.PI) / 3) * 50} y1={-56 - Math.sin((k * Math.PI) / 3) * 50} x2={-40 + Math.cos((k * Math.PI) / 3) * 50} y2={-56 + Math.sin((k * Math.PI) / 3) * 50} stroke="#2A1E12" strokeWidth={5} />)}
  </g>
);

// a jagged burst: spikes of random length around a circle (one drawing per seed: the fireball boils on twos)
const burst = (r: number, spikes: number, seed: string, jag: number): string => {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 + (rand(`${seed}a${i}`) - 0.5) * 0.18;
    const rr = i % 2 ? r * (1 - jag * (0.55 + rand(`${seed}r${i}`) * 0.45)) : r * (0.78 + rand(`${seed}o${i}`) * 0.42);
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr * 0.88).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
};

export const worksPlace = (a: PlaceArgs): PlaceDraw => {
  const { W, base, G, f, fs, id, cues } = a;
  const sky: [string, string] = ["#8E9894", "#D2C8AE"]; // a grey September morning over the lake, deeper than the default day
  const blast = cue(cues, "blast");
  const tb = blast === undefined ? -1 : fs - blast;
  const hit = tb >= 0;
  const shoreY = base - 250;
  const mainX = W * 0.42;
  const mainW = Math.min(460, W * 0.42);
  const mainH = 300;
  const fireR = hit ? interpolate(tb, [0, 2, 8, 26, 60], [70, 400, 540, 460, 300], { ...clamp, easing: EASE }) : 0;
  const fireO = hit ? interpolate(tb, [0, 30, 75], [1, 0.9, 0], clamp) : 0;
  const ring = hit ? interpolate(tb, [0, 10], [80, 1500], clamp) : 0;
  const ringO = hit ? interpolate(tb, [0, 10], [0.7, 0], clamp) : 0;
  const boil = Math.floor(Math.max(0, tb) / 3); // a new drawing of the fireball every 3 frames
  const cx0 = mainX + mainW / 2;
  const cy0 = base - mainH * 0.6;
  const back = (
    <g>
      <defs>
        <linearGradient id={`${id}wsky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={shoreY + 500} fill={`url(#${id}wsky)`} />
      {/* low clouds */}
      {[0.15, 0.55, 0.85].map((p, i) => (
        <g key={p} fill="#E4DCC8" opacity={0.35}>
          <ellipse cx={W * p + Math.sin(f / 200 + i) * 20} cy={170 + i * 90} rx={240} ry={40} />
          <ellipse cx={W * p + 90 + Math.sin(f / 200 + i) * 20} cy={150 + i * 90} rx={150} ry={34} />
        </g>
      ))}
      {/* the far shore: low hills, roofs and the spires of the city across the water */}
      <path d={`M-400,${shoreY} Q${W * 0.2},${shoreY - 90} ${W * 0.45},${shoreY - 40} T${W + 400},${shoreY - 70} L${W + 400},${shoreY + 20} L-400,${shoreY + 20} Z`} fill="#6E7470" opacity={0.85} />
      {[0.08, 0.22, 0.31, 0.58, 0.72, 0.9].map((p, i) => (
        <g key={p} fill="#5A605C" opacity={0.9}>
          <rect x={W * p - 30} y={shoreY - 70 - rand(`${id}sp${i}`) * 30} width={60} height={90} />
          {i % 2 ? <path d={`M${W * p - 14},${shoreY - 70} L${W * p},${shoreY - 230 - rand(`${id}spt${i}`) * 80} L${W * p + 14},${shoreY - 70} Z`} /> : null}
        </g>
      ))}
      {/* the water */}
      <rect x={-400} y={shoreY + 10} width={W + 800} height={170} fill="#5E7480" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M${-300 + ((i * 151 + f * 1.4) % (W + 600))},${shoreY + 40 + (i % 5) * 28} q18,-6 36,0 t36,0`} stroke="#9FB2B8" strokeWidth={3} fill="none" opacity={0.7} />
      ))}
      {hit ? <rect x={-400} y={shoreY + 10} width={W + 800} height={170} fill="#E8862A" opacity={0.35 * fireO} /> : null}
    </g>
  );
  // flying planks and embers: parabolas from the shed, then they fall out of the frame
  const debris = hit
    ? Array.from({ length: 24 }, (_, i) => {
        const ang = -Math.PI / 2 + (rand(`${id}da${i}`) - 0.5) * 2.6;
        const v = 24 + rand(`${id}dv${i}`) * 32;
        const x = cx0 + Math.cos(ang) * v * tb;
        const y = cy0 + Math.sin(ang) * v * tb + 1.6 * tb * tb;
        return <rect key={i} x={x - 30} y={y - 7} width={50 + rand(`${id}dl${i}`) * 60} height={14} fill="#2E2218" transform={`rotate(${tb * (rand(`${id}dr${i}`) - 0.5) * 60} ${x} ${y})`} />;
      })
    : null;
  const embers = hit && tb < 40
    ? Array.from({ length: 18 }, (_, i) => {
        const ang = -Math.PI / 2 + (rand(`${id}ea${i}`) - 0.5) * 3;
        const v = 30 + rand(`${id}ev${i}`) * 40;
        return <circle key={i} cx={cx0 + Math.cos(ang) * v * tb} cy={cy0 + Math.sin(ang) * v * tb + 1.2 * tb * tb} r={6 + rand(`${id}er${i}`) * 6} fill="#FFC86A" opacity={interpolate(tb, [20, 40], [1, 0], clamp)} />;
      })
    : null;
  // black smoke: clusters of puffs rising and spreading into a column
  const smoke = hit
    ? Array.from({ length: 10 }, (_, i) => {
        const t = tb - 3 - i * 2;
        if (t <= 0) return null;
        const r = Math.min(230, 50 + t * 7) * (0.7 + rand(`${id}sr${i}`) * 0.5);
        const sx = cx0 + (rand(`${id}sx${i}`) - 0.5) * 280 + Math.sin(f / 30 + i) * 16;
        const sy = cy0 - 60 - Math.min(760, t * (7 + rand(`${id}sv${i}`) * 5));
        return (
          <g key={i} opacity={Math.min(0.9, t / 8)} fill={i % 3 ? "#2E2A28" : "#3E3834"} filter={`url(#${id}soft)`}>
            <circle cx={sx} cy={sy} r={r} />
            <circle cx={sx - r * 0.62} cy={sy + r * 0.25} r={r * 0.7} />
            <circle cx={sx + r * 0.66} cy={sy + r * 0.2} r={r * 0.74} />
            <circle cx={sx + r * 0.1} cy={sy - r * 0.48} r={r * 0.6} />
          </g>
        );
      })
    : null;
  const mid = (
    <g>
      {/* the bank and the jetty */}
      <path d={`M-400,${base - 70} Q${W * 0.3},${base - 110} ${W + 400},${base - 80} L${W + 400},${base + 60} L-400,${base + 60} Z`} fill="#5E5A44" />
      <rect x={-120} y={base - 120} width={260} height={18} fill="#4A3C2C" />
      {[-90, -20, 50, 120].map((x) => <rect key={x} x={x} y={base - 110} width={12} height={70} fill="#3A2E22" />)}
      <path d={`M-160,${base - 150 + Math.sin(f / 16) * 4} q90,30 180,0 l-20,24 q-70,18 -140,0 Z`} fill="#3E3226" />
      {/* a low fence along the bank */}
      <g stroke="#3A2E22" strokeWidth={8}>
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={W * 0.84 + i * 46} x2={W * 0.84 + i * 46} y1={base - 60} y2={base - 150} />)}
        <line x1={W * 0.82} x2={W + 200} y1={base - 120} y2={base - 128} strokeWidth={6} />
        <line x1={W * 0.82} x2={W + 200} y1={base - 86} y2={base - 92} strokeWidth={6} />
      </g>
      <Shed x={W * 0.04} base={base - 60} w={240} h={200} seed={`${id}s1`} />
      <Roof x={W * 0.04} base={base - 60} w={240} h={200} />
      <Shed x={mainX} base={base - 50} w={mainW} h={mainH} seed={`${id}s2`} burnt={hit ? 1 : 0} />
      {!hit || tb < 2 ? <Roof x={mainX} base={base - 50} w={mainW} h={mainH} /> : null}
      {/* a stovepipe smoking quietly before */}
      {!hit ? (
        <g>
          <rect x={mainX + mainW * 0.72} y={base - 50 - mainH - 170} width={22} height={110} fill="#2A2420" />
          {[0, 1, 2].map((k) => {
            const t = (f / 60 + k / 3) % 1;
            return <circle key={k} cx={mainX + mainW * 0.72 + 11 + t * 60} cy={base - 50 - mainH - 190 - t * 200} r={14 + t * 40} fill="#9A968E" opacity={0.4 * (1 - t)} />;
          })}
        </g>
      ) : null}
      {smoke}
      {hit ? (
        <g opacity={fireO} transform={`translate(${cx0} ${cy0})`}>
          <path d={burst(fireR, 13, `${id}fa${boil}`, 0.42)} fill={C.red} />
          <path d={burst(fireR * 0.7, 11, `${id}fb${boil}`, 0.38)} fill="#E8862A" />
          <path d={burst(fireR * 0.4, 9, `${id}fc${boil}`, 0.3)} fill="#FFE9B0" opacity={tb < 14 ? 1 : 0.7} />
        </g>
      ) : null}
      {hit ? <circle cx={cx0} cy={cy0} r={ring} fill="none" stroke="#FFF1D0" strokeWidth={10} opacity={ringO} /> : null}
      {debris}
      {embers}
    </g>
  );
  const ground = (
    <g>
      <defs>
        <linearGradient id={`${id}wgr`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6E644C" />
          <stop offset="1" stopColor="#3A3326" />
        </linearGradient>
      </defs>
      <rect x={-400} y={base + 40} width={W + 800} height={1400} fill={`url(#${id}wgr)`} />
      {/* cart ruts towards the sheds, a duckboard walk */}
      <path d={`M${W * 0.47},${base + 40} Q${W * 0.36},${G + 60} ${W * 0.1},${G + 700}`} stroke="#4A4232" strokeWidth={16} fill="none" opacity={0.7} />
      <path d={`M${W * 0.57},${base + 40} Q${W * 0.52},${G + 60} ${W * 0.44},${G + 700}`} stroke="#4A4232" strokeWidth={16} fill="none" opacity={0.7} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={W * 0.7 + i * 8} y={base + 70 + i * 52} width={230 + i * 22} height={26 + i * 3} fill="#7A6650" stroke="#3A2E22" strokeWidth={3} transform={`rotate(-4 ${W * 0.7} ${base + 70 + i * 52})`} />
      ))}
      <Barrel x={W * 0.1} y={base + 150} s={1} />
      <Barrel x={W * 0.19} y={base + 172} s={1.04} tone="#7A5A3C" />
      <Carboy x={W * 0.37} y={base + 200} s={0.8} />
      <Carboy x={W * 0.44} y={base + 214} s={0.74} />
      <Crate x={W * 0.27} y={base + 330} w={210} h={150} />
      <Crate x={W * 0.25} y={base + 180} w={150} h={110} s={0.9} />
      <Handcart x={W * 0.72} y={base + 330} s={1} />
      <Barrel x={W * 0.93} y={base + 230} s={1.1} />
      {hit ? <rect x={-400} y={base + 40} width={W + 800} height={600} fill="#E8862A" opacity={0.2 * fireO} /> : null}
    </g>
  );
  const fore = (
    <g>
      <Barrel x={60} y={G + 520} s={2.4} tone="#4E3824" />
      <Crate x={W - 20} y={G + 560} w={300} h={210} s={1.9} />
      <g fill="#1E2418">
        {Array.from({ length: 12 }, (_, i) => {
          const x = i < 6 ? 150 + i * 24 : W - 330 + (i - 6) * 24;
          const sway = Math.sin(f / 20 + i) * 6;
          return <path key={i} d={`M${x},${G + 640} Q${x + sway},${G + 460} ${x + 8 + sway * 2},${G + 300 - rand(`${id}rd${i}`) * 140} L${x + 12},${G + 640} Z`} />;
        })}
      </g>
      {/* the flash: the whole frame goes white for a beat */}
      {hit && tb < 6 ? <rect x={-600} y={-600} width={W + 1200} height={H_FULL + 1200} fill="#FFF3DA" opacity={interpolate(tb, [0, 1, 6], [0.85, 0.6, 0], clamp)} /> : null}
    </g>
  );
  return { back, mid, ground, fore, lightX: hit ? cx0 : W * 0.7, lightY: hit ? cy0 : base - 700, light: "daylight", strength: hit ? 0.55 : 0.7, shake: blast };
};

// ------------------------------------------------------------------------------------------------ hall
const Obelisk: React.FC<{ x: number; base: number; h: number; label?: string }> = ({ x, base, h, label }) => (
  <g>
    <rect x={x - 86} y={base - 70} width={172} height={70} fill="#E9E2CF" stroke="#8C8470" strokeWidth={3} />
    <path d={`M${x - 58},${base - 70} L${x - 34},${base - h} L${x},${base - h - 50} L${x + 34},${base - h} L${x + 58},${base - 70} Z`} fill="#F2ECDD" stroke="#8C8470" strokeWidth={3} />
    <path d={`M${x},${base - h - 50} L${x + 34},${base - h} L${x + 58},${base - 70} L${x + 12},${base - 70} Z`} fill="#D8D0BC" opacity={0.7} />
    {label ? <FitText x={x} y={base - 24} text={label} size={26} max={160} font={F.head} anchor="middle" spacing={2} fill={C.ink} /> : null}
  </g>
);

const Palm: React.FC<{ x: number; y: number; s: number; f: number; seed: string }> = ({ x, y, s, f, seed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-50,0 L-40,-90 L40,-90 L50,0 Z" fill="#6E5034" />
    {Array.from({ length: 7 }, (_, i) => {
      const a = -150 + i * 20 + Math.sin(f / 40 + i) * 2;
      const r = (a * Math.PI) / 180;
      const len = 220 + rand(`${seed}${i}`) * 80;
      const ex = Math.cos(r) * len;
      const ey = -90 + Math.sin(r) * len;
      return <path key={i} d={`M0,-90 Q${ex * 0.5},${-90 + Math.sin(r) * len * 0.9 - 40} ${ex},${ey}`} stroke="#2E4A2E" strokeWidth={26} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

export const hallPlace = (a: PlaceArgs): PlaceDraw => {
  const { W, base, G, f, fs, id, cues, labels } = a;
  const applause = cue(cues, "applause");
  const clapping = applause !== undefined && fs >= applause;
  const cx = W / 2;
  const pedTop = base - 250;
  const headY = pedTop - 236; // centre of the bust's head
  const wreathY = headY - 40; // the wreath hangs round and just above the bust (low enough to clear the FIG card)
  const words = labels ?? ["PHYSICS", "CHEMISTRY", "MEDICINE", "LITERATURE"];
  const back = (
    <g>
      {/* velvet drapes, a cream and gold proscenium */}
      <rect x={-400} y={-400} width={W + 800} height={base + 440} fill="#1E3328" />
      {Array.from({ length: Math.ceil(W / 60) + 14 }, (_, i) => (
        <rect key={i} x={-400 + i * 60} y={-400} width={30} height={base + 440} fill="#16271E" opacity={0.6} />
      ))}
      <path d={`M-400,-400 L${W + 400},-400 L${W + 400},120 Q${cx},40 -400,120 Z`} fill="#E6DCC2" />
      <path d={`M-400,120 Q${cx},40 ${W + 400},120`} stroke={C.gold} strokeWidth={14} fill="none" />
      <path d={`M-400,150 Q${cx},70 ${W + 400},150`} stroke={C.gold} strokeWidth={5} fill="none" opacity={0.8} />
      {/* the giant laurel wreath and its blue-and-gold ribbon */}
      <g transform={`translate(${cx} ${wreathY})`}>
        {Array.from({ length: 40 }, (_, i) => {
          const ang = (i / 40) * Math.PI * 2;
          const x = Math.cos(ang) * 205;
          const y = Math.sin(ang) * 205;
          return <ellipse key={i} cx={x} cy={y} rx={22} ry={48} fill={i % 2 ? "#3E6A3A" : "#2E5430"} transform={`rotate(${(ang * 180) / Math.PI + 70} ${x} ${y})`} />;
        })}
        <path d="M-40,212 L-190,400 L-150,412 L-20,246 Z" fill="#2E4F8C" />
        <path d="M40,212 L190,400 L150,412 L20,246 Z" fill="#2E4F8C" />
        <path d="M-190,400 L-150,412 M190,400 L150,412" stroke={C.gold} strokeWidth={8} />
        <path d="M-36,220 L-170,386 M36,220 L170,386" stroke={C.gold} strokeWidth={6} />
        <ellipse cx={0} cy={212} rx={58} ry={34} fill="#2E4F8C" stroke={C.gold} strokeWidth={6} />
      </g>
    </g>
  );
  const mid = (
    <g>
      {/* pine boughs along the back of the stage */}
      <path d={`M-400,${base - 40} ${Array.from({ length: 30 }, (_, i) => `Q${-360 + i * 70},${base - 120 - (i % 2) * 40} ${-330 + i * 70},${base - 40}`).join(" ")} L${W + 400},${base + 20} L-400,${base + 20} Z`} fill="#24402A" />
      {/* the white bust on its pedestal: a bearded man in marble, modelled by its shading, no face drawn */}
      <g>
        <defs>
          <linearGradient id={`${id}marble`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FBF8F0" />
            <stop offset="0.55" stopColor="#EAE3D2" />
            <stop offset="1" stopColor="#C9C0AA" />
          </linearGradient>
        </defs>
        <path d={`M${cx - 70},${base - 20} L${cx - 54},${pedTop} L${cx + 54},${pedTop} L${cx + 70},${base - 20} Z`} fill={`url(#${id}marble)`} stroke="#8C8470" strokeWidth={3} />
        <rect x={cx - 84} y={pedTop - 22} width={168} height={26} fill="#E2DACA" stroke="#8C8470" strokeWidth={3} />
        {/* the socle, then chest and shoulders cut in a curve */}
        <path d={`M${cx - 44},${pedTop - 22} L${cx - 34},${pedTop - 54} L${cx + 34},${pedTop - 54} L${cx + 44},${pedTop - 22} Z`} fill="#E6DFCE" stroke="#A8A08C" strokeWidth={3} />
        <path d={`M${cx - 118},${pedTop - 70} Q${cx - 112},${pedTop - 150} ${cx - 44},${pedTop - 166} L${cx + 44},${pedTop - 166} Q${cx + 112},${pedTop - 150} ${cx + 118},${pedTop - 70} Q${cx},${pedTop - 40} ${cx - 118},${pedTop - 70} Z`} fill={`url(#${id}marble)`} stroke="#A8A08C" strokeWidth={3} />
        <rect x={cx - 24} y={pedTop - 196} width={48} height={40} fill="#EDE7D8" />
        {/* head turned slightly, with the full beard of the portraits (volume by shading only) */}
        <ellipse cx={cx} cy={headY} rx={50} ry={62} fill={`url(#${id}marble)`} stroke="#A8A08C" strokeWidth={3} />
        <path d={`M${cx + 18},${headY - 58} Q${cx + 52},${headY - 30} ${cx + 48},${headY + 14} Q${cx + 30},${headY - 8} ${cx + 18},${headY - 58} Z`} fill="#C9C0AA" opacity={0.55} />
        <path d={`M${cx - 44},${headY + 18} Q${cx - 46},${headY + 72} ${cx - 4},${headY + 102} Q${cx + 44},${headY + 74} ${cx + 44},${headY + 18} Q${cx + 22},${headY + 40} ${cx},${headY + 38} Q${cx - 22},${headY + 40} ${cx - 44},${headY + 18} Z`} fill="#D3CAB5" />
      </g>
      {words.slice(0, 2).map((w, i) => <Obelisk key={w} x={W * (0.15 + i * 0.18)} base={base - 10} h={430 - i * 40} label={w} />)}
      {words.slice(2, 4).map((w, i) => <Obelisk key={w} x={W * (0.67 + i * 0.18)} base={base - 10} h={390 + i * 40} label={w} />)}
      <Palm x={W * 0.03} y={base - 10} s={1.1} f={f} seed={`${id}p1`} />
      <Palm x={W * 0.97} y={base - 10} s={1.1} f={f} seed={`${id}p2`} />
    </g>
  );
  // the stage floor, the footlights, then the audience from behind
  const rows = [0, 1, 2];
  const ground = (
    <g>
      <rect x={-400} y={base - 10} width={W + 800} height={90} fill="#6A4A2C" />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-400 + i * 60} x2={-400 + i * 60} y1={base - 10} y2={base + 80} stroke="#4A3220" strokeWidth={3} />)}
      <rect x={-400} y={base + 80} width={W + 800} height={24} fill="#2A1A10" />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i}>
          <ellipse cx={-60 + i * 90} cy={base + 78} rx={26} ry={10} fill="#FFE6A8" />
          <ellipse cx={-60 + i * 90} cy={base + 40} rx={70} ry={50} fill="#FFD27A" opacity={0.16} />
        </g>
      ))}
      <rect x={-400} y={base + 104} width={W + 800} height={1400} fill="#2A1E18" />
      <rect x={-400} y={base + 104} width={W + 800} height={260} fill="#FFD27A" opacity={0.08} />
      {rows.map((r) =>
        Array.from({ length: 9 }, (_, i) => {
          const x = -80 + i * 150 + (r % 2) * 75 + (rand(`${id}ax${r}${i}`) - 0.5) * 30;
          const y = base + 300 + r * 170;
          const s = 1 + r * 0.25;
          const woman = rand(`${id}aw${r}${i}`) > 0.6;
          const ph = rand(`${id}ap${r}${i}`) * 6;
          const clap = clapping ? Math.abs(Math.sin((fs - (applause ?? 0)) / 1.6 + ph)) : 0;
          return (
            <g key={`${r}${i}`} transform={`translate(${x} ${y}) scale(${s})`} fill={r ? "#1A1310" : "#241A15"} stroke="#9C7A50" strokeWidth={3} strokeOpacity={0.55}>
              <path d="M-90,120 Q-86,10 0,0 Q86,10 90,120 Z" />
              <circle cx={0} cy={-40} r={44} />
              {woman ? <circle cx={0} cy={-86} r={26} /> : null}
              {clapping ? (
                <g>
                  <ellipse cx={-20 - clap * 22} cy={-120} rx={16} ry={26} transform={`rotate(-20 ${-20 - clap * 22} -120)`} />
                  <ellipse cx={20 + clap * 22} cy={-120} rx={16} ry={26} transform={`rotate(20 ${20 + clap * 22} -120)`} />
                </g>
              ) : null}
            </g>
          );
        }),
      )}
    </g>
  );
  const fore = (
    <g fill="#0C0A08">
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} transform={`translate(${-40 + i * 290} ${G + 330})`}>
          <path d="M-170,300 Q-160,40 0,20 Q160,40 170,300 Z" />
          <circle cx={0} cy={-50} r={84} />
        </g>
      ))}
    </g>
  );
  return { back, mid, ground, fore, lightX: cx, lightY: base - 520, light: "lamp", strength: 0.75, shake: undefined };
};
