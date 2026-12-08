// Tableau "audience1827": the fly-whisk incident, Kasbah of Algiers, end of April 1827 (29 or 30 by the sources; eve of the Bayram that ends
// Ramadan), early afternoon. What is drawn, and where it comes from (episodes/001-.../facts.json, visual_notes):
// - Hussein, dey since 1818, about 62: big wrapped turban with a small knob on top, full white beard, dark brows,
//   white haik over an embroidered jacket: after Fernel, "Hussein Pacha, dessiné d'après nature à la Cassauba,
//   le 7 juillet 1830" (public domain, Wikimedia Commons).
// - Pierre Deval, consul general of France, born 1758 in Galata (68): an old man in the dark-blue civil dress coat of
//   French officials of the Restoration, gold embroidered collar, white Bourbon cockade on the bicorne (plausible
//   reconstruction, no portrait of him is known). He spoke Turkish: no interpreter is drawn.
// - The scene: private audience before the court; the dey, seated, rises and strikes three blows with the WOODEN
//   HANDLE of his fly-whisk (Deval's letter to the baron de Damas); the dey said he struck him "in the face, in sign of
//   contempt". The palace overlooks the bay; horseshoe arches on twisted marble columns and zellige tiles as in the
//   courtyard of the deys' palace (Gadmer, Archives de la Planete, 1929, CC BY-SA).
// Cues (all optional): hussein, deval, ask, answer, rage, strike, title.
import React from "react";
import { INK, Lines, type P, Shape, W, blink, blob, chain, curve, kf, limb, mid, ramp, talk } from "./art";
import type { Box, TableauScene } from "./registry";

const WORLD: [number, number] = [1600, 1600];
const FLOOR = 1250; // base of the back wall
const SEAT = 1150; // top of the divan

// default cue frames when the storyboard does not give them (a 9 s scene)
const DEF: Record<string, number> = { hussein: 20, deval: 60, ask: 95, roi: 120, answer: 150, rage: 200, strike: 222, title: 250 };
const cue = (cues: Record<string, number>, k: string) => cues[k] ?? DEF[k];

const arch = (cx: number, yImpost: number, w: number, yBottom: number) => {
  const r = w / 2 / Math.cos((22 * Math.PI) / 180);
  return `M${cx - w / 2},${yBottom} L${cx - w / 2},${yImpost} A${r},${r} 0 1 1 ${cx + w / 2},${yImpost} L${cx + w / 2},${yBottom} Z`;
};

// ------------------------------------------------------------------------------------------------ background
const Column: React.FC<{ x: number; top: number; bottom: number; w?: number }> = ({ x, top, bottom, w = 34 }) => {
  const twists = [];
  for (let y = top + 40; y < bottom - 30; y += 22) {
    twists.push(`M${x - w / 2},${y + 14} Q${x},${y - 2} ${x + w / 2},${y - 10}`);
  }
  return (
    <g>
      <Shape d={`M${x - w / 2},${top + 30} L${x + w / 2},${top + 30} L${x + w / 2},${bottom - 24} L${x - w / 2},${bottom - 24} Z`} fill={W.marble} stroke={2} />
      <Lines d={twists.join(" ")} w={1.3} o={0.6} />
      <path d={`M${x + w / 2 - 9},${top + 30} L${x + w / 2},${top + 30} L${x + w / 2},${bottom - 24} L${x + w / 2 - 9},${bottom - 24} Z`} fill="url(#hatchFine)" />
      {/* capital and base */}
      <Shape d={`M${x - w / 2 - 12},${top} L${x + w / 2 + 12},${top} L${x + w / 2 + 4},${top + 30} L${x - w / 2 - 4},${top + 30} Z`} fill={W.stone} stroke={2} />
      <Lines d={`M${x - w / 2 - 6},${top + 10} L${x + w / 2 + 6},${top + 10} M${x - w / 2 - 2},${top + 20} L${x + w / 2 + 2},${top + 20}`} w={1} o={0.6} />
      <Shape d={`M${x - w / 2 - 8},${bottom - 24} L${x + w / 2 + 8},${bottom - 24} L${x + w / 2 + 12},${bottom} L${x - w / 2 - 12},${bottom} Z`} fill={W.stone} stroke={2} />
    </g>
  );
};

const zelligeTile = (x: number, y: number, s: number, k: number) => {
  // an eight-point star in a square, alternating colours
  const c = [W.tileGreen, W.tileBlue, W.tileOchre][k % 3];
  const h = s / 2;
  const r1 = s * 0.42;
  const r2 = s * 0.2;
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 + Math.PI / 16;
    const r = i % 2 ? r2 : r1;
    pts.push(`${(x + h + Math.cos(a) * r).toFixed(1)},${(y + h + Math.sin(a) * r).toFixed(1)}`);
  }
  return { d: `M${pts.join(" L")} Z`, c };
};

const City: React.FC = () => {
  // the white city cascading down to the harbour, seen from the Kasbah (lower-left of the open arch)
  const houses: React.ReactNode[] = [];
  let n = 0;
  for (let row = 0; row < 7; row++) {
    const y = 1000 - row * 30;
    const x0 = 860;
    const x1 = 1150 - row * 38;
    for (let x = x0; x < x1; x += 26 + ((row * 7 + x) % 3) * 6) {
      const w = 22 + ((x * 3 + row) % 4) * 5;
      const h = 22 + ((x + row * 5) % 3) * 7;
      n++;
      houses.push(
        <g key={n}>
          <rect x={x} y={y - h} width={w} height={h} fill={W.white} stroke={INK} strokeWidth={1} strokeOpacity={0.7} />
          <rect x={x + w * 0.62} y={y - h} width={w * 0.38} height={h} fill="url(#hatchFine)" />
          {n % 4 === 0 ? <rect x={x + 5} y={y - h + 8} width={4} height={6} fill={INK} opacity={0.6} /> : null}
        </g>,
      );
    }
  }
  return (
    <g>
      {houses}
      {/* minaret of a mosque by the harbour */}
      <Shape d="M1003,868 L1021,868 L1021,780 L1003,780 Z" fill={W.white} stroke={1.4} />
      <Shape d="M999,780 L1025,780 L1021,768 L1003,768 Z" fill={W.tileGreen} stroke={1.2} />
      <Lines d="M1012,768 L1012,756" w={1.4} />
    </g>
  );
};

const Ship: React.FC<{ x: number; y: number; s: number; f?: number }> = ({ x, y, s, f = 0 }) => (
  <g transform={`translate(${x + Math.sin(f / 45 + x) * 7 + f * 0.05 * s} ${y + Math.sin(f / 13 + y) * 1.5}) rotate(${Math.sin(f / 17 + x) * 1.6}) scale(${s * (1 + Math.sin(f / 9 + x) * 0.04)} ${s})`}>
    <Shape d="M-30,0 L30,0 L22,9 L-24,9 Z" fill={W.wood} stroke={1.2} />
    <Lines d="M-8,0 L-8,-46 M12,0 L12,-40" w={1.3} />
    <Shape d="M-8,-42 L-26,-8 L-8,-8 Z" fill={W.white} stroke={1} />
    <Shape d="M12,-36 L-2,-8 L12,-8 Z" fill={W.white} stroke={1} />
    <Shape d="M12,-36 L26,-8 L12,-8 Z" fill={W.white} stroke={1} />
  </g>
);

const View: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#B9CCD3" />
        <stop offset="1" stopColor="#ECE5CF" />
      </linearGradient>
      <clipPath id="openArch">
        <path d={arch(1130, 470, 560, 1010)} />
      </clipPath>
    </defs>
    <g clipPath="url(#openArch)">
      <rect x={830} y={200} width={600} height={520} fill="url(#sky)" />
      {/* the bay: sea, the far shore of Cap Matifou, the harbour mole and its lighthouse */}
      <rect x={830} y={700} width={600} height={320} fill={W.sea} filter="url(#wash)" />
      <Lines d="M850,730 L960,730 M1030,745 L1180,745 M900,770 L1010,770 M1120,790 L1330,790 M980,820 L1100,820 M1200,850 L1390,850" w={1.2} o={0.35} color={W.white} />
      <Shape d="M1180,703 Q1260,694 1330,697 Q1380,699 1430,704 L1430,710 L1180,710 Z" fill="#8FA4A6" stroke={1.2} opacity={0.85} />
      <Shape d="M880,860 L985,846 L990,852 L885,868 Z" fill={W.stone} stroke={1.4} />
      <Shape d="M972,850 L988,850 L988,800 L972,800 Z" fill={W.white} stroke={1.4} />
      <Shape d="M968,800 L992,800 L986,788 L974,788 Z" fill={W.stone} stroke={1.2} />
      <Ship x={1120} y={760} s={0.9} f={f} />
      <Ship x={1290} y={815} s={1.1} f={f} />
      <Ship x={1215} y={735} s={0.55} f={f} />
      {/* glints on the water */}
      <Lines d={[0, 1, 2, 3, 4, 5].map((i) => { const x = 860 + ((i * 97 + f * 1.3) % 540); const y = 735 + i * 22; return `M${x},${y} l${14 + (i % 3) * 8},0`; }).join(" ")} w={2} o={0.55 + 0.3 * Math.sin(f / 6)} color="#FFF8E0" />
      <City />
    </g>
  </g>
);

const Background: React.FC<{ f: number }> = ({ f }) => {
  const tiles: React.ReactNode[] = [];
  const s = 40;
  let k = 0;
  for (let y = 1018; y < FLOOR - 8; y += s) {
    for (let x = 0; x < 1600; x += s) {
      const t = zelligeTile(x, y, s, k++ + Math.floor(y / s));
      tiles.push(<path key={`t${x}-${y}`} d={t.d} fill={t.c} stroke={INK} strokeWidth={0.8} strokeOpacity={0.6} />);
    }
  }
  return (
    <g>
      {/* wall */}
      <rect x={0} y={0} width={1600} height={FLOOR} fill={W.lime} filter="url(#wash)" />
      <rect x={0} y={110} width={1600} height={FLOOR - 110} fill="url(#hatchFine)" opacity={0.18} />
      {/* painted ceiling beam with its frieze */}
      <Shape d="M0,0 L1600,0 L1600,112 L0,112 Z" fill={W.wood} stroke={2.4} />
      <Shape d="M0,84 L1600,84 L1600,112 L0,112 Z" fill={W.redDark} stroke={1.6} />
      <Lines d={Array.from({ length: 40 }, (_, i) => `M${i * 40},98 L${i * 40 + 20},86 L${i * 40 + 40},98 L${i * 40 + 20},110 Z`).join(" ")} w={1} o={0.7} color={W.goldLight} />
      <path d="M0,0 L1600,0 L1600,84 L0,84 Z" fill="url(#hatch)" opacity={0.7} />
      {/* left arch: closed by a turned-wood lattice (moucharabieh) */}
      <defs>
        <pattern id="lattice" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#3B2414" />
          <circle cx="9" cy="9" r="5.4" fill="#8A5A34" stroke={INK} strokeWidth="0.8" />
          <rect x="7.5" y="0" width="3" height="18" fill="#9A673C" />
          <rect x="0" y="7.5" width="18" height="3" fill="#9A673C" />
        </pattern>
      </defs>
      <path d={arch(370, 520, 380, 1010)} fill="url(#lattice)" />
      <Shape d={arch(370, 520, 380, 1010)} stroke={3} />
      <Shape d={arch(370, 520, 412, 1010)} stroke={1.6} />
      {/* pier between the arches: a tiled niche and a hanging brass lamp */}
      <Shape d={`${arch(705, 640, 150, 980)}`} fill={W.limeShade} stroke={2} hatch="hatchFine" />
      <Lines d="M705,112 L705,560" w={1.4} />
      <Shape d="M688,560 L722,560 L730,590 L705,620 L680,590 Z" fill={W.gold} stroke={1.6} />
      <Lines d="M684,590 L726,590" w={1} />
      {/* right arch: open on the bay */}
      <View f={f} />
      <Shape d={arch(1130, 470, 560, 1010)} stroke={3.2} />
      <Shape d={arch(1130, 470, 600, 1010)} stroke={1.6} />
      {/* columns */}
      <Column x={165} top={520} bottom={1010} />
      <Column x={575} top={520} bottom={1010} />
      <Column x={835} top={470} bottom={1010} />
      <Column x={1425} top={470} bottom={1010} />
      {/* carved stucco band and zellige dado */}
      <Shape d={`M0,985 L1600,985 L1600,1018 L0,1018 Z`} fill={W.stone} stroke={1.8} />
      <Lines d={Array.from({ length: 80 }, (_, i) => `M${i * 20},1012 L${i * 20 + 10},992 L${i * 20 + 20},1012`).join(" ")} w={1} o={0.6} />
      <g filter="url(#wash)">{tiles}</g>
      <path d={`M0,1018 L1600,1018 L1600,${FLOOR} L0,${FLOOR} Z`} fill="url(#hatchFine)" opacity={0.25} />
      <Lines d={`M0,1018 L1600,1018 M0,${FLOOR} L1600,${FLOOR}`} w={2.2} />
      {/* floor: stone slabs in perspective, red carpet */}
      <rect x={0} y={FLOOR} width={1600} height={1600 - FLOOR} fill={W.stone} filter="url(#wash)" />
      <Lines
        d={[
          ...[1272, 1300, 1338, 1390, 1460, 1550].map((y) => `M0,${y} L1600,${y}`),
          ...Array.from({ length: 17 }, (_, i) => {
            const x = i * 100;
            return `M${x},${FLOOR} L${800 + (x - 800) * 1.9},1600`;
          }),
        ].join(" ")}
        w={1.1}
        o={0.5}
      />
      <Shape d="M300,1282 L1300,1282 L1440,1600 L160,1600 Z" fill={W.carpet} stroke={2} />
      <Shape d="M340,1298 L1260,1298 L1380,1590 L220,1590 Z" fill={W.carpetDark} stroke={1.4} opacity={0.55} />
      <Lines d="M380,1316 L1220,1316 L1330,1575 L270,1575 Z" w={1.6} o={0.8} color={W.goldLight} />
      <Lines
        d={Array.from({ length: 9 }, (_, i) => {
          const x = 520 + i * 70;
          return `M${x},1380 l22,22 l-22,22 l-22,-22 Z`;
        }).join(" ")}
        w={1.4}
        o={0.75}
        color={W.goldLight}
      />
      <path d="M300,1282 L1300,1282 L1440,1600 L160,1600 Z" fill="url(#hatch)" opacity={0.35} />
    </g>
  );
};

// the divan: platform along the right wall, velvet cloth with a gold fringe, striped cushions
const Divan: React.FC = () => (
  <g>
    <Shape d={`M920,1000 Q940,985 990,990 L1590,990 L1600,995 L1600,${SEAT} L930,${SEAT} Z`} fill={W.green} stroke={2} />
    {Array.from({ length: 7 }, (_, i) => (
      <Lines key={i} d={`M${960 + i * 95},994 L${960 + i * 95},${SEAT - 6}`} w={5} o={0.55} color={W.goldLight} />
    ))}
    <Shape d={`M930,1058 Q1010,1040 1100,1062 Q1200,1080 1300,1058 Q1420,1038 1600,1060 L1600,${SEAT} L930,${SEAT} Z`} fill={W.greenDark} stroke={1.6} hatch="hatchFine" />
    <Shape d={`M900,${SEAT} L1600,${SEAT} L1600,1262 L900,1262 Z`} fill={W.red} stroke={2.2} />
    <path d={`M900,${SEAT + 40} L1600,${SEAT + 40} L1600,1262 L900,1262 Z`} fill="url(#hatch)" opacity={0.5} />
    <Lines d={`M900,${SEAT + 6} L1600,${SEAT + 6}`} w={4} o={0.9} color={W.gold} />
    <Lines d={Array.from({ length: 70 }, (_, i) => `M${904 + i * 10},1250 L${904 + i * 10},1270`).join(" ")} w={2} o={0.9} color={W.gold} />
    {/* low octagonal table with the coffee */}
    <Shape d="M760,1236 L860,1236 L880,1250 L880,1262 L740,1262 L740,1250 Z" fill={W.woodLight} stroke={1.8} />
    <Shape d="M752,1262 L868,1262 L860,1340 L760,1340 Z" fill={W.wood} stroke={1.8} hatch="hatchFine" />
    <Lines d="M790,1262 L790,1340 M830,1262 L830,1340 M770,1300 l10,-10 l10,10 l-10,10 Z M820,1300 l10,-10 l10,10 l-10,10 Z" w={1.2} o={0.8} color={W.goldLight} />
    <Shape d="M778,1236 L792,1236 L790,1222 L780,1222 Z" fill={W.gold} stroke={1.2} />
    <Shape d="M812,1236 L826,1236 L824,1222 L814,1222 Z" fill={W.gold} stroke={1.2} />
    <Shape d="M838,1236 Q850,1196 852,1180 Q856,1196 866,1236 Z" fill={W.gold} stroke={1.4} />
  </g>
);

// ------------------------------------------------------------------------------------------------ faces
// Hussein's head, 3/4 facing left. Local units: the face is ~100 tall, centred on (0,0).
export const HusseinHead: React.FC<{ mouth: number; anger: number; eyes: number }> = ({ mouth, anger, eyes }) => {
  const browL = -10 - anger * 7;
  return (
    <g>
      {/* neck shadow, face */}
      <Shape d="M-40,-38 Q-44,-8 -36,14 Q-30,40 -6,52 Q22,52 36,28 Q46,0 40,-36 Q0,-50 -40,-38 Z" fill={W.skin} stroke={2.2} />
      <path d="M14,-34 Q42,-30 40,0 Q38,26 24,42 Q22,10 14,-34 Z" fill="url(#hatchFine)" />
      {/* near ear */}
      <Shape d="M38,-10 Q50,-14 50,0 Q50,14 40,16" fill={W.skinShade} stroke={1.8} />
      {/* brows: thick and dark (Fernel) */}
      <Shape d={`M-36,${-18 + anger * 4} Q-24,${browL - 4} -12,${-16 + anger * 6} Q-22,${browL + 2} -36,${-15 + anger * 4} Z`} fill="#2A2420" stroke={1.2} />
      <Shape d={`M-2,${-16 + anger * 6} Q12,${browL - 6} 30,${-18} Q14,${browL} -2,${-13 + anger * 6} Z`} fill="#2A2420" stroke={1.2} />
      {/* eyes */}
      {eyes > 0.5 ? (
        <Lines d="M-32,-6 Q-24,-3 -16,-6 M0,-6 Q10,-3 22,-6" w={2} />
      ) : (
        <g>
          <Shape d="M-33,-6 Q-25,-13 -15,-7 Q-24,-2 -33,-6 Z" fill={W.white} stroke={1.6} />
          <circle cx={-22 - anger} cy={-7} r={3.4} fill={INK} />
          <Shape d="M-1,-6 Q10,-14 23,-7 Q11,-1 -1,-6 Z" fill={W.white} stroke={1.6} />
          <circle cx={7 - anger} cy={-7} r={3.8} fill={INK} />
          <Lines d="M-34,-9 Q-25,-16 -14,-9 M-2,-9 Q10,-17 24,-9" w={2.2} />
        </g>
      )}
      <Lines d="M24,-4 Q30,2 32,-6 M-36,-3 Q-40,0 -38,-8 M-30,-24 Q-10,-28 18,-26" w={1.1} o={0.55} />
      {/* nose: strong, slightly hooked */}
      <Shape d="M-14,-10 Q-22,6 -34,16 Q-30,24 -20,22 Q-14,26 -8,20" fill={W.skin} stroke={2} />
      <Lines d="M-26,20 Q-22,18 -19,21" w={1.4} />
      {/* beard: full, white, waved, to the chest; mouth opens under the moustache */}
      <Shape
        d="M-38,6 Q-44,40 -36,70 Q-30,104 -12,128 Q4,146 18,126 Q34,104 40,74 Q46,40 42,8 Q34,26 22,30 Q8,38 -6,34 Q-22,30 -38,6 Z"
        fill={W.white}
        stroke={2}
      />
      <Lines
        d="M-30,30 Q-26,60 -20,90 M-18,40 Q-14,74 -6,110 M-4,44 Q0,80 6,120 M10,42 Q16,76 18,104 M24,36 Q30,62 30,86 M-34,52 Q-30,80 -24,100"
        w={1.2}
        o={0.6}
      />
      <path d="M14,40 Q30,60 32,90 Q28,112 18,126 Q18,90 14,40 Z" fill="url(#hatchFine)" />
      {mouth > 0.05 ? <ellipse cx={-10} cy={32 + mouth * 4} rx={9 + mouth * 2} ry={2 + mouth * 7} fill="#3A1C14" stroke={INK} strokeWidth={1.2} /> : null}
      {/* moustache */}
      <Shape d="M-34,22 Q-26,14 -12,20 Q-2,14 14,18 Q26,22 32,34 Q18,28 6,30 Q-6,28 -14,30 Q-26,28 -38,36 Q-40,28 -34,22 Z" fill={W.white} stroke={1.8} />
      {/* turban: a white shawl wound in thick rolls round a red cap with a small knob (Fernel) */}
      <Shape d="M-22,-74 Q-18,-112 10,-118 Q38,-114 44,-78 Z" fill={W.red} stroke={2} />
      <Shape d="M6,-118 Q8,-128 12,-130 Q16,-128 16,-118 Z" fill={W.redDark} stroke={1.4} />
      <Shape
        d="M-62,-30 Q-74,-56 -58,-76 Q-30,-96 10,-94 Q52,-92 70,-70 Q82,-48 66,-26 Q40,-36 6,-36 Q-30,-36 -62,-30 Z"
        fill={W.white}
        stroke={2.4}
      />
      <Lines d="M-66,-46 Q-20,-70 70,-56 M-62,-60 Q-10,-84 66,-72 M-56,-36 Q-10,-56 72,-40 M-40,-80 Q10,-90 50,-84" w={1.4} o={0.7} />
      <path d="M30,-92 Q70,-80 74,-50 Q72,-34 66,-26 Q50,-34 30,-36 Z" fill="url(#hatch)" opacity={0.8} />
    </g>
  );
};

// Deval's head, profile facing right. Local units as above.
export const DevalHead: React.FC<{ mouth: number; flinch: number; eyes: number }> = ({ mouth, flinch, eyes }) => (
  <g>
    <Shape d="M-16,30 Q-20,56 -14,78 L26,78 Q24,60 26,44 Z" fill={W.skinOld} stroke={2} />
    {/* skull and face profile: high forehead, long nose, thin lips, soft jowl (68 years old) */}
    <Shape
      d={`M-40,-30 Q-42,-66 -6,-74 Q30,-78 38,-46 Q40,-30 36,-20 Q42,-10 46,-2 Q56,10 50,14 Q44,16 40,16 Q44,22 40,${26 + mouth * 3} Q42,${30 + mouth * 5} 38,${36 + mouth * 6} Q36,46 30,52 Q16,62 -2,58 Q-26,50 -34,24 Q-44,0 -40,-30 Z`}
      fill={W.skinOld}
      stroke={2.2}
    />
    {mouth > 0.05 ? <path d={`M36,${27 + mouth * 2} Q32,${30 + mouth * 4} 38,${34 + mouth * 5}`} fill="#3A1C14" stroke={INK} strokeWidth={1.2} /> : null}
    <path d="M-40,-30 Q-44,0 -34,24 Q-26,44 -10,54 Q-24,20 -26,-10 Z" fill="url(#hatchFine)" />
    {/* ear, age lines */}
    <Shape d="M-14,-12 Q-24,-16 -24,-2 Q-24,12 -14,12 Q-8,0 -14,-12 Z" fill={W.skinShade} stroke={1.6} />
    <Lines d="M22,16 Q28,30 26,40 M18,-36 Q26,-38 32,-34 M14,-44 Q24,-48 34,-44 M30,-6 Q34,-2 36,-8 M4,46 Q14,52 26,50" w={1.1} o={0.6} />
    {/* eye and brow */}
    {eyes > 0.5 || flinch > 0.4 ? (
      <Lines d="M22,-14 Q28,-10 34,-14" w={2} />
    ) : (
      <g>
        <Shape d="M22,-14 Q28,-19 35,-14 Q28,-10 22,-14 Z" fill={W.white} stroke={1.4} />
        <circle cx={31} cy={-14} r={2.6} fill={INK} />
        <Lines d="M21,-16 Q28,-21 36,-15" w={1.8} />
      </g>
    )}
    <Shape d={`M18,${-26 - flinch * 4} Q28,${-30 - flinch * 6} 38,-24 Q28,-26 18,-23 Z`} fill="#CFC8BA" stroke={1} />
    {/* white hair, short and brushed forward at the temples (1820s), thin on top */}
    <Shape d="M-42,-26 Q-46,-62 -10,-72 Q14,-78 30,-66 Q20,-64 8,-66 Q-8,-62 -12,-50 Q-20,-30 -16,-14 Q-30,-6 -36,4 Q-44,-10 -42,-26 Z" fill="#E6E1D6" stroke={1.8} />
    <Lines d="M-36,-30 Q-26,-50 -6,-60 M-38,-14 Q-30,-34 -14,-44 M-30,0 Q-26,-16 -18,-24 M10,-68 Q18,-60 22,-50" w={1.1} o={0.6} />
    <Shape d="M2,-56 Q8,-40 4,-22 Q12,-34 10,-50 Z" fill="#E6E1D6" stroke={1} />
  </g>
);

// ------------------------------------------------------------------------------------------------ figures
// Angles: 0 = hanging straight down, positive = swung towards the viewer's left (where Deval stands).
const Whisk: React.FC<{ len?: number }> = ({ len = 120 }) => (
  <g>
    {/* turned wooden handle (towards +y from the fist), then a plume of fine palm fibres */}
    <Shape d={`M-4.5,0 L4.5,0 L5.5,${len * 0.55} L-5.5,${len * 0.55} Z`} fill={W.woodLight} stroke={1.6} />
    <Lines d={`M-5,${len * 0.2} L5,${len * 0.2} M-5,${len * 0.38} L5,${len * 0.38}`} w={1.4} />
    <Shape d={`M-7.5,${len * 0.55} L7.5,${len * 0.55} L5.5,${len * 0.64} L-5.5,${len * 0.64} Z`} fill={W.gold} stroke={1.4} />
    <Shape
      d={blob([
        [-5, len * 0.64],
        [-20, len * 0.9],
        [-22, len * 1.2],
        [-10, len * 1.44],
        [0, len * 1.5],
        [12, len * 1.43],
        [22, len * 1.18],
        [18, len * 0.9],
        [5, len * 0.64],
      ])}
      fill="#D8C08A"
      stroke={1.6}
    />
    <Lines
      d={`M0,${len * 0.66} Q-14,${len} -10,${len * 1.4} M0,${len * 0.66} Q-5,${len} -3,${len * 1.46} M0,${len * 0.66} Q6,${len} 7,${len * 1.44} M0,${len * 0.66} Q16,${len} 12,${len * 1.36}`}
      w={1}
      o={0.7}
    />
  </g>
);

const Fist: React.FC<{ at: P; ang: number; skin: string; children?: React.ReactNode }> = ({ at, ang, skin, children }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${ang})`}>
    {children}
    <Shape d={blob([[-13, -2], [13, -2], [16, 12], [11, 26], [-6, 28], [-16, 16]])} fill={skin} stroke={1.8} />
    <Lines d="M-9,22 Q-2,26 7,22 M-13,12 Q-2,16 9,12" w={1.1} o={0.65} />
    <Lines d="M12,2 Q6,14 -6,16" w={1.4} o={0.9} />
  </g>
);

const OpenHand: React.FC<{ at: P; ang: number; skin: string }> = ({ at, ang, skin }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${ang})`}>
    {[-8, -2.5, 3, 8].map((x, i) => (
      <Shape key={i} d={limb([[x, 18], [x * 1.25, 30], [x * 1.35, 40 - Math.abs(i - 1.5) * 3]], [7, 6.5, 5.5])} fill={skin} stroke={1.3} />
    ))}
    <Shape d={blob([[-12, -2], [12, -2], [13, 12], [10, 22], [-10, 22], [-13, 12]])} fill={skin} stroke={1.7} />
    <Shape d={limb([[11, 4], [18, 12], [21, 22]], [9, 8, 6.5])} fill={skin} stroke={1.4} />
  </g>
);

/** An arm: upper sleeve, forearm sleeve with a cuff, hand. Returns the joints. */
const arm = (S: P, a1: number, a2: number, l1: number, l2: number): P[] => chain(S, [l1, l2], [a1, a2]);

const Sleeve: React.FC<{ j: P[]; upper: string; fore: string; cuff: string; w?: number; hatch?: boolean }> = ({ j, upper, fore, cuff, w = 1, hatch }) => {
  const [S, E, Wr] = j;
  return (
    <g>
      <Shape d={limb([E, mid(E, Wr), Wr], [38 * w, 33 * w, 28 * w])} fill={fore} stroke={2} hatch={hatch ? "hatchFine" : undefined} />
      <Shape d={limb([mid(E, Wr, 0.78), Wr], [32 * w, 30 * w])} fill={cuff} stroke={1.6} />
      <Shape d={limb([S, mid(S, E), E], [50 * w, 46 * w, 40 * w])} fill={upper} stroke={2} hatch={hatch ? "hatchFine" : undefined} />
    </g>
  );
};

type Pose = {
  rise: number; // 0 seated on the divan, 1 standing (the drawing swaps at 0.5)
  x: number; // standing position (feet)
  a1: number; // right arm (the whisk), upper arm angle
  a2: number; // right forearm, absolute angle
  b1: number; // left arm
  b2: number;
  mouth: number;
  anger: number;
  eyes: number;
  lean: number;
};

// Hussein's upper body, origin at the middle of the sash: red caftan with gold cord embroidery, sash, haik over the
// shoulders. Shoulders at y = -165.
const SHOULDER_R: P = [-70, -165];
const SHOULDER_L: P = [74, -163];

const HusseinUpper: React.FC = () => (
  <g>
    <Shape
      d={blob([[-58, 10], [-68, -60], [-76, -122], [-70, -160], [-40, -178], [0, -182], [42, -178], [74, -160], [80, -120], [72, -60], [62, 10]])}
      fill={W.red}
      stroke={2.2}
    />
    <path d={blob([[30, -176], [74, -158], [80, -120], [72, -60], [62, 10], [36, 10], [44, -80]])} fill="url(#hatch)" opacity={0.75} />
    {/* front edges of the caftan, embroidered with gold cord (fetla), and the row of small buttons */}
    <Lines d="M-14,-176 Q-22,-90 -18,6 M14,-176 Q10,-90 14,6" w={3.2} o={0.95} color={W.gold} />
    <Lines
      d={Array.from({ length: 7 }, (_, i) => `M-15,${-160 + i * 22} q-14,4 -26,-4 q-4,-8 6,-8 M13,${-160 + i * 22} q14,4 26,-4 q4,-8 -6,-8`).join(" ")}
      w={1.6}
      o={0.9}
      color={W.goldLight}
    />
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={-2} cy={-164 + i * 21} r={3.3} fill={W.gold} stroke={INK} strokeWidth={0.9} />
    ))}
    {/* striped silk sash */}
    <Shape d={blob([[-64, -16], [0, -22], [68, -16], [70, 20], [0, 26], [-62, 20]])} fill={W.ochre} stroke={1.8} />
    <Lines d="M-64,-6 Q0,-12 70,-6 M-64,4 Q0,-2 70,4 M-63,13 Q0,8 70,13" w={2.4} o={0.85} color={W.redDark} />
    {/* the haik (fine white wool) over the shoulders, open in front */}
    <Shape d={blob([[-38, -186], [-84, -170], [-100, -120], [-98, -40], [-86, 12], [-62, 12], [-58, -60], [-46, -140], [-22, -176]])} fill={W.white} stroke={2.2} />
    <Shape d={blob([[38, -186], [88, -168], [104, -118], [102, -40], [92, 12], [66, 12], [62, -60], [50, -140], [24, -176]])} fill={W.white} stroke={2.2} />
    <path d={blob([[50, -150], [92, -150], [102, -40], [92, 12], [66, 12], [62, -60]])} fill="url(#hatch)" opacity={0.6} />
    <Lines d="M-80,-150 Q-88,-80 -76,0 M-64,-160 Q-70,-90 -68,-10 M84,-150 Q92,-80 84,0 M68,-158 Q74,-90 76,-10" w={1.3} o={0.55} />
  </g>
);

const Hussein: React.FC<{ p: Pose }> = ({ p }) => {
  const standing = p.rise >= 0.5;
  // seated: the sash is 62 above the divan; standing: 290 above the floor
  const X = standing ? p.x : 1150;
  const Y = standing ? 1300 : SEAT;
  const waist: P = standing ? [-6, -290] : [0, -62];
  const S: P = [waist[0] + SHOULDER_R[0], waist[1] + SHOULDER_R[1]];
  const SL: P = [waist[0] + SHOULDER_L[0], waist[1] + SHOULDER_L[1]];
  const jr = arm(S, p.a1, p.a2, 96, 88);
  const jl = arm(SL, p.b1, p.b2, 94, 86);
  const head: P = [waist[0] - 14, waist[1] - 214];
  return (
    <g transform={`translate(${X} ${Y})`}>
      <ellipse cx={0} cy={standing ? 0 : 6} rx={standing ? 110 : 175} ry={standing ? 15 : 12} fill={INK} opacity={0.28} filter="url(#soft)" />
      <g transform={`rotate(${p.lean} 0 ${waist[1]})`}>
        {standing ? (
          <g>
            {/* the haik falls behind him to the ankles */}
            <Shape d={blob([[-86, -462], [-118, -360], [-132, -200], [-140, -42], [-118, -16], [-40, -24], [40, -24], [122, -16], [142, -42], [134, -200], [120, -360], [92, -462], [0, -478]])} fill={W.whiteShade} stroke={2.2} />
            <Lines d="M-110,-300 Q-124,-170 -126,-40 M-90,-260 Q-100,-150 -96,-30 M110,-300 Q124,-170 128,-40 M92,-260 Q104,-150 100,-30" w={1.3} o={0.5} />
            {/* wide sarouel gathered at the calves, yellow leather babouches */}
            <Shape d={blob([[-62, -240], [58, -240], [66, -130], [58, -44], [18, -38], [4, -120], [-10, -38], [-54, -44], [-68, -130]])} fill={W.blue} stroke={2.2} hatch="hatchFine" />
            <Lines d="M-50,-200 Q-40,-120 -46,-60 M40,-200 Q34,-120 42,-60 M-20,-210 Q-8,-160 0,-120" w={1.2} o={0.6} />
            <Shape d={blob([[-90, -6], [-62, -24], [-20, -22], [-14, -4], [-50, 2]])} fill={W.ochre} stroke={1.8} />
            <Shape d={blob([[-8, -8], [14, -24], [56, -22], [60, -4], [20, 2]])} fill={W.ochre} stroke={1.8} />
            {/* the caftan skirt to the knees */}
            <Shape d={blob([[-64, -296], [0, -300], [62, -296], [72, -220], [78, -166], [0, -158], [-78, -166], [-72, -220]])} fill={W.red} stroke={2.2} />
            <Lines d="M-16,-296 Q-20,-230 -22,-162 M12,-296 Q12,-230 16,-160 M-78,-166 Q0,-150 78,-166" w={3} o={0.9} color={W.gold} />
            <path d={blob([[30, -296], [62, -296], [72, -220], [78, -166], [36, -162]])} fill="url(#hatch)" opacity={0.7} />
            {/* the haik's front edges continue down to the hem */}
            <Shape d={blob([[-92, -300], [-104, -200], [-120, -60], [-128, -20], [-92, -16], [-80, -100], [-74, -220], [-66, -300]])} fill={W.white} stroke={2.2} />
            <Shape d={blob([[96, -300], [108, -200], [124, -60], [132, -20], [96, -16], [84, -100], [78, -220], [70, -300]])} fill={W.white} stroke={2.2} hatch="hatchFine" />
          </g>
        ) : (
          <g>
            {/* seated cross-legged on the divan: the haik spreads behind and over the cushions */}
            <Shape d={blob([[-156, 0], [-138, -90], [-104, -186], [-70, -228], [0, -236], [74, -228], [110, -186], [146, -90], [164, 0]])} fill={W.whiteShade} stroke={2.2} />
            <Lines d="M-120,-80 Q-132,-40 -140,-6 M-96,-150 Q-112,-80 -118,-10 M120,-80 Q134,-40 146,-6 M100,-150 Q116,-80 124,-10" w={1.3} o={0.5} />
            {/* crossed legs in the wide sarouel, a babouche showing */}
            <Shape d={blob([[-168, 2], [-178, -26], [-140, -58], [-60, -70], [0, -60], [62, -70], [142, -58], [178, -28], [166, 4], [0, 10]])} fill={W.blue} stroke={2.2} hatch="hatchFine" />
            <Lines d="M-150,-20 Q-90,-52 -10,-40 M150,-22 Q90,-52 10,-40 M-120,-4 Q-60,-26 0,-20" w={1.3} o={0.6} />
            <Shape d={blob([[-40, -20], [-6, -36], [36, -34], [40, -18], [0, -10]])} fill={W.ochre} stroke={1.6} />
          </g>
        )}
        <g transform={`translate(${waist[0]} ${waist[1]})`}>
          <HusseinUpper />
        </g>
        {/* left arm (near side) */}
        <Sleeve j={jl} upper={W.red} fore={W.red} cuff={W.gold} w={0.86} hatch />
        <Fist at={jl[2]} ang={p.b2} skin={W.skin} />
        {/* head */}
        <g transform={`translate(${head[0]} ${head[1]}) scale(0.64)`}>
          <HusseinHead mouth={p.mouth} anger={p.anger} eyes={p.eyes} />
        </g>
        {/* right arm, towards Deval, with the fly-whisk */}
        <Sleeve j={jr} upper={W.red} fore={W.red} cuff={W.gold} w={0.86} />
        <Fist at={jr[2]} ang={p.a2} skin={W.skin}>
          <g transform="translate(0 14)">
            <Whisk />
          </g>
        </Fist>
      </g>
    </g>
  );
};

/** World position of the tip of the whisk (for the impact). */
const whiskTip = (p: Pose): P => {
  const S: P = [p.x - 6 + SHOULDER_R[0], 1300 - 290 + SHOULDER_R[1]]; // standing pose
  const j = arm(S, p.a1, p.a2, 96, 88);
  const a = (p.a2 * Math.PI) / 180;
  const l = 14 + 120 * 1.3;
  return [j[2][0] - Math.sin(a) * l, j[2][1] + Math.cos(a) * l];
};

type DPose = { mouth: number; recoil: number; f1: number; f2: number; eyes: number; flinch: number; hand: "open" | "fist" };

const DS = 0.92; // Deval: 1.70 m against Hussein's 1.75 m (turban not counted)

const Deval: React.FC<{ p: DPose }> = ({ p }) => {
  const jf = arm([12, -432], p.f1, p.f2, 98, 86);
  const jn = arm([-10, -436], 4, -58, 100, 84);
  return (
    <g transform={`translate(560 1310) scale(${DS})`}>
      <ellipse cx={0} cy={0} rx={86} ry={13} fill={INK} opacity={0.28} filter="url(#soft)" />
      <g transform={`rotate(${-p.recoil * 7} 0 0)`}>
        {/* far arm, behind the body */}
        <Sleeve j={jf} upper={W.blueDark} fore={W.blueDark} cuff={W.gold} w={0.82} hatch />
        {p.hand === "open" ? <OpenHand at={jf[2]} ang={p.f2} skin={W.skinOld} /> : <Fist at={jf[2]} ang={p.f2} skin={W.skinOld} />}
        {/* far leg, coat tails, near leg */}
        <Shape d={limb([[8, -258], [16, -138], [20, -20]], [50, 38, 27])} fill="#3E3E46" stroke={2} hatch="hatchFine" />
        <Shape d={blob([[4, -4], [10, -24], [40, -22], [62, -8], [56, 0]])} fill={INK} stroke={1.4} />
        <Shape d={blob([[-26, -268], [-50, -248], [-62, -170], [-70, -112], [-46, -108], [-30, -180], [-6, -246]])} fill={W.navy} stroke={2.2} hatch="hatchFine" />
        <Shape d={limb([[-6, -258], [-2, -136], [-8, -20]], [54, 40, 28])} fill="#4A4A52" stroke={2.2} />
        <Lines d="M-14,-240 Q-6,-190 -10,-150 M6,-110 Q10,-70 2,-30" w={1.1} o={0.5} />
        <Shape d={blob([[-30, -4], [-26, -24], [8, -26], [40, -12], [44, 0]])} fill={INK} stroke={1.4} />
        <rect x={0} y={-22} width={12} height={8} fill={W.goldLight} stroke={INK} strokeWidth={0.8} />
        {/* small sword at the left hip, scabbard sweeping back */}
        <Shape d="M-18,-262 L-118,-112 L-110,-106 L-10,-256 Z" fill={INK} stroke={1} />
        <Shape d={blob([[-26, -274], [-6, -264], [-12, -252], [-30, -262]])} fill={W.gold} stroke={1.2} />
        {/* dress coat: dark blue, gold-embroidered standing collar and cuffs, white waistcoat at the front */}
        <Shape
          d={blob([[-20, -470], [-40, -446], [-50, -392], [-46, -320], [-40, -262], [-6, -250], [28, -262], [38, -304], [44, -362], [40, -422], [22, -464]])}
          fill={W.navy}
          stroke={2.4}
        />
        <Shape d={blob([[16, -456], [34, -424], [42, -362], [38, -306], [30, -270], [22, -276], [26, -360], [12, -440]])} fill={W.white} stroke={1.6} />
        <Lines d="M30,-270 Q8,-262 -6,-250" w={2} o={0.9} />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={19 + i * 1.4} cy={-430 + i * 30} r={3.4} fill={W.gold} stroke={INK} strokeWidth={0.9} />
        ))}
        <path d={blob([[-20, -470], [-40, -446], [-50, -392], [-46, -320], [-40, -262], [-14, -256], [-22, -340], [-14, -440]])} fill="url(#hatch)" opacity={0.7} />
        <Shape d={blob([[-26, -486], [16, -488], [28, -462], [-4, -452], [-30, -456]])} fill={W.navy} stroke={2} />
        <Lines d="M-22,-468 q5,-8 10,0 q5,-8 10,0 q5,-8 10,0 q5,-8 10,0 M-22,-478 q5,-6 10,0 q5,-6 10,0 q5,-6 10,0" w={1.6} o={0.95} color={W.goldLight} />
        <Shape d={blob([[14, -490], [32, -480], [34, -458], [22, -450], [12, -464]])} fill={W.white} stroke={1.6} />
        {/* bicorne with the white Bourbon cockade, carried flat under the left arm */}
        <g transform="translate(-8 -372) rotate(-10)">
          <Shape d={blob([[-62, 2], [-30, -18], [0, -24], [32, -18], [62, 2], [0, 14]])} fill={INK} stroke={1.4} />
          <circle cx={6} cy={-6} r={9} fill={W.white} stroke={INK} strokeWidth={1.2} />
        </g>
        {/* near arm, pressing the hat */}
        <Sleeve j={jn} upper={W.navy} fore={W.navy} cuff={W.gold} w={0.88} />
        <Fist at={jn[2]} ang={-58} skin={W.skinOld} />
        {/* head */}
        <g transform={`translate(14 -512) rotate(${-p.flinch * 10}) scale(0.72)`}>
          <DevalHead mouth={p.mouth} flinch={p.flinch} eyes={p.eyes} />
        </g>
      </g>
    </g>
  );
};

// background figures of the court and of the consulate: quieter
const Courtier: React.FC<{ x: number; y: number; s?: number; coat: string; turban?: boolean; flip?: boolean }> = ({ x, y, s = 1, coat, turban = true, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={0} rx={64} ry={10} fill={INK} opacity={0.22} filter="url(#soft)" />
    <Shape d={blob([[-58, 0], [-66, -200], [-60, -380], [-30, -420], [30, -420], [60, -380], [66, -200], [58, 0]])} fill={coat} stroke={2} hatch="hatchFine" />
    <Shape d={blob([[-30, -410], [0, -416], [30, -410], [22, -200], [26, 0], [-26, 0], [-22, -200]])} fill={turban ? W.white : W.whiteShade} stroke={1.6} />
    <Shape d={blob([[-28, -290], [28, -290], [30, -266], [-30, -266]])} fill={W.ochre} stroke={1.4} />
    <Shape d={blob([[-22, -500], [-26, -450], [-14, -422], [0, -416], [16, -424], [24, -452], [20, -500], [0, -508]])} fill={W.skinShade} stroke={1.8} />
    <Lines d="M-14,-474 L-4,-472 M6,-472 L16,-474" w={2.2} o={0.9} />
    <circle cx={-8} cy={-466} r={2.2} fill={INK} />
    <circle cx={11} cy={-466} r={2.2} fill={INK} />
    <Lines d="M2,-466 Q-2,-452 4,-448" w={1.4} o={0.8} />
    <Shape d={blob([[-22, -452], [-18, -420], [0, -404], [18, -420], [20, -452], [0, -440]])} fill={turban ? "#3A302A" : W.white} stroke={1.3} />
    {turban ? (
      <Shape d={blob([[-40, -488], [-44, -520], [-20, -540], [20, -540], [44, -520], [40, -488], [0, -496]])} fill={W.white} stroke={1.8} />
    ) : (
      <Shape d={blob([[-28, -494], [-26, -548], [0, -566], [26, -548], [28, -494], [0, -500]])} fill={W.redDark} stroke={1.8} />
    )}
    <Lines d="M-36,-500 Q0,-516 36,-500 M-38,-514 Q0,-530 38,-514" w={1} o={0.55} />
  </g>
);

// swish: the arc the plume cuts through the air (three motion lines along its path, no contact)
const Swish: React.FC<{ pts: P[]; o: number }> = ({ pts, o }) => {
  if (pts.length < 3 || o <= 0) return null;
  const lines = [-16, 0, 16].map((off) => {
    const q = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - ((b[1] - a[1]) / len) * off, p[1] + ((b[0] - a[0]) / len) * off] as P;
    });
    return curve(q.slice(off === 0 ? 0 : 2));
  });
  return (
    <g opacity={o}>
      {lines.map((d, i) => (
        <Lines key={i} d={d} w={i === 1 ? 3.2 : 1.8} o={0.75} />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ the scene
// The gesture. Deval wrote of three violent blows with the handle; the dey, to the Grand Vizier, of "two or three
// light blows"; others say the fly-whisk only cut the air in front of the consul. The tableau shows what every version
// shares: the dey, standing, flicks his fly-whisk in the consul's face, in contempt, and orders him out. The plume
// sweeps the air in front of Deval's face, without an impact.
const FLICKS = [0, 7, 14]; // three flicks of the wrist, from the strike cue
const WIND: [number, number] = [116, 156]; // whisk raised (upper arm, forearm)
const SWEEP: [number, number] = [100, 82]; // whisk swept down in front of the consul's face
const READY: [number, number] = [128, 140];
const OUT: [number, number] = [100, 96]; // arm out towards the door: "retirez-vous"
const STAND_X = 1088; // close enough to threaten, too far to touch: the plume stops short of the face

/** Right arm during the flicks: wind up, sweep (2 frames), half back, again; then the arm stays out. */
const flickArm = (f: number, s: number): [number, number] => {
  let a: [number, number] = READY;
  for (const k of FLICKS) {
    const t = f - (s + k);
    if (t < -3) break;
    const from = k ? SWEEP : READY;
    if (t < 0) a = [kf(t, [[-3, from[0]], [0, WIND[0]]]), kf(t, [[-3, from[1]], [0, WIND[1]]])];
    else if (t < 2) a = [kf(t, [[0, WIND[0]], [2, SWEEP[0]]]), kf(t, [[0, WIND[1]], [2, SWEEP[1]]])];
    else a = SWEEP;
  }
  const last = s + FLICKS[FLICKS.length - 1] + 3;
  if (f > last) a = [kf(f, [[last, SWEEP[0]], [last + 10, OUT[0]]]), kf(f, [[last, SWEEP[1]], [last + 10, OUT[1]]])];
  return a;
};

const Art: React.FC<{ f: number; cues: Record<string, number> }> = ({ f, cues }) => {
  const c = (k: string) => cue(cues, k);
  const rage = c("rage");
  const strike = c("strike");
  const ask = c("ask");
  const answer = c("answer");
  // he rises on "Furieux" (drawings on twos), then steps towards the consul
  const rise = f >= rage + 8 ? 1 : 0;
  const x = kf(f, [[rage + 8, 1110], [rage + 20, 1110], [strike - 8, STAND_X]]);
  const askT = kf(f, [[ask, 0], [ask + 8, 1], [answer - 6, 1], [answer + 2, 0]]);
  let a: [number, number];
  if (!rise) a = [kf(askT, [[0, 22], [1, 52]]), kf(askT, [[0, -78], [1, 96]])]; // whisk across the lap -> pointed at the consul
  else if (f < strike - 6) a = [kf(f, [[rage + 8, 60], [rage + 16, READY[0]]]), kf(f, [[rage + 8, 70], [rage + 16, READY[1]]])];
  else a = flickArm(f, strike);
  const angry = kf(f, [[ask, 0], [ask + 10, 0.5], [rage - 2, 0.5], [rage + 4, 1]]);
  const pose: Pose = {
    rise,
    x,
    a1: a[0],
    a2: a[1],
    b1: rise ? -40 : -14,
    b2: rise ? 52 : 34, // seated: hand on the knee; standing: fist on the hip
    mouth: Math.max(talk(f, ask, answer - 6, 1), talk(f, rage + 2, rage + 16, 3) * 1.2),
    anger: angry,
    eyes: blink(f, 11),
    lean: rise ? kf(f, [[strike - 6, 0], [strike, 4]]) : 0,
  };
  // the consul: he answers with a small open gesture; at each flick he starts back, then stands stiff, offended
  let recoil = 0;
  if (f >= strike) for (const k of FLICKS) recoil = Math.max(recoil, kf(f - (strike + k), [[0, 0], [2, 0.55], [7, 0.25]]));
  const shield = kf(f, [[strike - 2, 0], [strike + 3, 0.55]]);
  const gest = kf(f, [[answer, 0], [answer + 10, 1], [rage - 4, 1], [rage + 4, 0]]);
  const dpose: DPose = {
    mouth: talk(f, answer, rage - 8, 2),
    recoil,
    f1: kf(shield, [[0, kf(gest, [[0, -6], [1, -34]])], [1, -150]]),
    f2: kf(shield, [[0, kf(gest, [[0, -14], [1, -96]])], [1, -178]]),
    eyes: blink(f, 47),
    flinch: recoil > 0.45 ? 0.5 : recoil,
    hand: "open",
  };
  // the arc of the current sweep (from the wind-up to the end of the sweep), fading for 4 frames after it
  let swish: { pts: P[]; o: number } = { pts: [], o: 0 };
  if (rise)
    for (const q of FLICKS) {
      const t = f - (strike + q);
      if (t < 0 || t > 5) continue;
      const pts: P[] = [];
      for (let g = 0; g <= Math.min(t, 2); g += 0.25) {
        const ag = flickArm(strike + q + g, strike);
        pts.push(whiskTip({ ...pose, a1: ag[0], a2: ag[1] }));
      }
      swish = { pts, o: t <= 2 ? 1 : 1 - (t - 2) / 3.5 };
    }
  return (
    <g>
      <Background f={f} />
      {/* the court on Hussein's side, the consulate's chancellor behind Deval */}
      <Courtier x={235} y={1296} s={0.92} coat="#2B2A33" turban={false} />
      <Divan />
      <Courtier x={1505} y={1300} s={0.92} coat={W.green} flip />
      <Courtier x={1390} y={1292} s={0.88} coat={W.redDark} turban={false} flip />
      {/* sunlight from the open arch falling on the floor */}
      <SunShafts f={f} />
      <Deval p={dpose} />
      <Hussein p={pose} />
      <Swish pts={swish.pts} o={swish.o} />
      <Dust f={f} />
    </g>
  );
};

// oblique afternoon sun through the open arch: soft shafts down to the floor, dust turning slowly in them
const SHAFT = (i: number, f: number) => {
  const sway = Math.sin(f / 40 + i) * 10;
  const x0 = 880 + i * 170;
  return `M${x0},${520 + i * 30} L${x0 + 120},${500 + i * 30} L${x0 - 420 + sway},1600 L${x0 - 640 + sway},1600 Z`;
};
const SunShafts: React.FC<{ f: number }> = ({ f }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF1C4" stopOpacity={0.5} />
        <stop offset="1" stopColor="#FFF1C4" stopOpacity={0.05} />
      </linearGradient>
    </defs>
    {[0, 1, 2].map((i) => (
      <path key={i} d={SHAFT(i, f)} fill="url(#shaft)" opacity={0.42 + 0.08 * Math.sin(f / 23 + i * 2)} filter="url(#soft)" />
    ))}
  </g>
);
const Dust: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 46 }, (_, i) => {
      const r1 = ((i * 7919) % 997) / 997;
      const r2 = ((i * 6271) % 991) / 991;
      const t = (r2 + f * (0.0016 + r1 * 0.0012)) % 1; // drifts down along the shaft
      const lane = i % 3;
      const y = 560 + t * 1000;
      const x = 900 + lane * 170 + 60 - (y - 520) * 0.44 + Math.sin(f / 19 + i) * 18 + (r1 - 0.5) * 120;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / 11 + i * 1.7));
      return <circle key={i} cx={x} cy={y} r={1.6 + r1 * 2.2} fill="#FFF6DA" opacity={tw * 0.8 * Math.sin(Math.PI * t)} />;
    })}
  </g>
);

// foreground amorce (screen space, blurred): a red velvet curtain on the left, moving a little faster than the scene
const Fore: React.FC<{ f: number; box: [number, number, number, number]; w: number; h: number }> = ({ f, box, w, h }) => {
  const cx = (box[0] + box[2]) / 2;
  const par = -(cx - 800) * 0.12 - 20;
  const W0 = 190 * (w / 1080);
  const folds = [0.12, 0.34, 0.55, 0.78];
  return (
    <div style={{ position: "absolute", left: par - 30, top: -40, width: W0 + 60, height: h + 80, filter: "blur(5px)", transform: `rotate(${Math.sin(f / 60) * 0.4}deg)` }}>
      <svg width="100%" height="100%" viewBox="0 0 100 1000" preserveAspectRatio="none">
        <defs>
          <linearGradient id="velvet" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3A0C0A" />
            {folds.map((p, i) => [
              <stop key={`a${i}`} offset={p - 0.08} stopColor="#5E1512" />,
              <stop key={`b${i}`} offset={p} stopColor="#8E2420" />,
              <stop key={`c${i}`} offset={p + 0.06} stopColor="#4A100E" />,
            ])}
            <stop offset="1" stopColor="#2A0807" />
          </linearGradient>
        </defs>
        <path d="M0,0 L84,0 Q74,300 92,520 Q100,700 80,1000 L0,1000 Z" fill="url(#velvet)" />
        <path d="M20,520 Q60,540 96,520" stroke="#C8A040" strokeWidth={5} fill="none" />
        <circle cx={92} cy={560} r={7} fill="#C8A040" />
      </svg>
    </div>
  );
};

const tags = (f: number, cues: Record<string, number>) => {
  const c = (k: string) => cue(cues, k);
  return [
    { name: "Hussein", role: "dey d'Alger depuis 1818", t: ramp(f, c("hussein"), 8) * (1 - ramp(f, c("deval") - 2, 6)) },
    { name: "Pierre Deval", role: "consul de France à Alger", t: ramp(f, c("deval") + 4, 8) * (1 - ramp(f, c("ask") + 24, 6)) },
  ];
};

// camera: what must be on stage (between the FIG card and the captions), eased between cues
const SHOTS: Record<string, Box> = {
  wide: [420, 520, 1340, 1420],
  hussein: [1010, 790, 1300, 1180],
  deval: [470, 740, 770, 1170],
  close: [1010, 770, 1250, 1020], // the dey's face and his hand tight on the whisk handle
  two: [470, 720, 1320, 1250],
  answer: [440, 700, 1300, 1240], // the consul and the dey both in frame
  rage: [960, 700, 1240, 980],
  strike: [500, 660, 1180, 1320],
  title: [400, 560, 1300, 1400],
};

const lerpBox = (a: Box, b: Box, t: number): Box => [0, 1, 2, 3].map((i) => a[i] + (b[i] - a[i]) * t) as Box;

const camera = (f: number, cues: Record<string, number>): Box => {
  const c = (k: string) => cue(cues, k);
  const plan: [number, string, number][] = [
    // [frame the move starts, shot, frames of the move]
    [0, "wide", 0],
    [c("hussein") - 2, "hussein", 14],
    [c("deval") - 2, "deval", 14],
    [c("ask") - 4, "two", 14],
    [c("roi") - 3, "close", 8],
    [c("answer") - 4, "answer", 12],
    [c("rage") - 1, "rage", 5],
    [c("strike") - 10, "strike", 6],
    [c("title"), "title", 30],
  ];
  let box = SHOTS.wide;
  for (const [at, shot, dur] of plan) {
    if (f < at) break;
    box = lerpBox(box, SHOTS[shot], dur ? ramp(f, at, dur) : 1);
  }
  return box;
};

export const audience1827: TableauScene = { world: WORLD, ground: W.lime, camera, tags, Art, Fore };
