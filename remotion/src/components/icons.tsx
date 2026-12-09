// Vector cut-outs drawn in code (no image model, no stock): engraved objects and generic figures for the map.
// Each icon is drawn in a 100-wide viewBox with a body colour, ink lines and an accent; IconArt adds the
// collage treatment: halftone shading on the shadow side + white paper border + soft drop shadow.
// Figures are generic (a hat or an outfit says the role), never the likeness of a real person.
import React, { useId } from "react";
import { C } from "../theme";

export type Fill = { body: string; ink: string; accent: string; skin: string; dark: string };
type Def = { ratio: number; render: (f: Fill) => React.ReactNode; accent?: keyof typeof C | string; tags?: string };

const sw = 3; // ink stroke width in viewBox units

// --- generic bust (head + shoulders), the base of every figure
const Bust: React.FC<{ f: Fill; coat: string; collar?: React.ReactNode; y?: number }> = ({ f, coat, collar, y = 0 }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M10 118 C10 86 28 74 50 74 C72 74 90 86 90 118 Z" fill={coat} stroke={f.ink} strokeWidth={sw} />
    {collar}
    <rect x={42} y={60} width={16} height={16} fill={f.skin} stroke={f.ink} strokeWidth={sw} />
    <ellipse cx={50} cy={46} rx={19} ry={22} fill={f.skin} stroke={f.ink} strokeWidth={sw} />
    <path d="M41 46 h4 M55 46 h4" stroke={f.ink} strokeWidth={2.4} strokeLinecap="round" />
  </g>
);

const ICONS: Record<string, Def> = {
  ship: {
    ratio: 0.95,
    tags: "sailing ship, voyage, navy, trade",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M8 66 L92 66 L82 86 L18 86 Z" fill={f.dark} />
        <path d="M30 14 V66 M52 6 V66 M72 16 V66" />
        <path d="M30 18 C20 30 20 44 30 54 Z M52 10 C38 24 38 44 52 58 Z M72 20 C62 32 62 44 72 54 Z" fill={f.body} />
        <path d="M30 18 C40 30 40 44 30 54 M52 10 C66 24 66 44 52 58 M72 20 C82 32 82 44 72 54" fill={f.body} />
        <path d="M52 6 L66 10 L52 14 Z" fill={f.accent} />
        <path d="M6 92 C18 88 26 96 38 92 C50 88 58 96 70 92 C82 88 88 94 96 92" fill="none" strokeWidth={2.4} />
      </g>
    ),
  },
  steamer: {
    ratio: 0.7,
    tags: "cargo ship, container ship, steamship, freighter",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M4 44 L96 44 L86 62 L14 62 Z" fill={f.dark} />
        <rect x={16} y={30} width={14} height={14} fill={f.accent} />
        <rect x={30} y={30} width={14} height={14} fill={f.body} />
        <rect x={44} y={30} width={14} height={14} fill={f.accent} />
        <rect x={23} y={18} width={14} height={12} fill={f.body} />
        <rect x={64} y={20} width={20} height={24} fill={f.body} />
        <rect x={70} y={8} width={8} height={12} fill={f.dark} />
        <path d="M4 68 C16 64 24 72 36 68 C48 64 56 72 68 68 C80 64 88 70 96 68" fill="none" strokeWidth={2.4} />
      </g>
    ),
  },
  chest: {
    ratio: 0.82,
    accent: "ochre",
    tags: "tea chest, wooden crate, cargo",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M10 26 L50 12 L90 26 L50 40 Z" fill={f.body} />
        <path d="M10 26 L50 40 L50 80 L10 66 Z" fill={f.accent} />
        <path d="M90 26 L50 40 L50 80 L90 66 Z" fill={f.dark} />
        <path d="M10 46 L50 60 L90 46 M30 33 L30 73 M70 33 L70 73" fill="none" strokeWidth={2} />
        <text x={30} y={58} fontSize={11} fontFamily="'Courier Prime', monospace" fontWeight={700} fill={f.ink} stroke="none" transform="skewY(19) translate(-4 -10)">
          TEA
        </text>
      </g>
    ),
  },
  crate: {
    ratio: 0.9,
    accent: "ochre",
    tags: "box, goods, export",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        {/* a wooden crate: planks, two end battens, one diagonal brace (an X would read as an envelope) */}
        <rect x={8} y={12} width={84} height={70} fill={f.accent} />
        <path d="M8 35 H92 M8 59 H92" fill="none" />
        <rect x={8} y={12} width={14} height={70} fill={f.accent} />
        <rect x={78} y={12} width={14} height={70} fill={f.accent} />
        <path d="M22 18 L78 76" fill="none" strokeWidth={sw * 1.6} />
        <rect x={8} y={12} width={84} height={70} fill="none" strokeWidth={5} />
      </g>
    ),
  },
  container: {
    ratio: 0.5,
    accent: "red",
    tags: "shipping container, logistics",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        <rect x={4} y={6} width={92} height={40} fill={f.accent} />
        {[16, 28, 40, 52, 64, 76, 88].map((x) => (
          <path key={x} d={`M${x} 10 V42`} strokeWidth={1.8} />
        ))}
      </g>
    ),
  },
  crown: {
    ratio: 0.72,
    accent: "ochre",
    tags: "king, monarchy, empire, power",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M10 60 L6 18 L30 38 L50 8 L70 38 L94 18 L90 60 Z" fill={f.accent} />
        <rect x={10} y={58} width={80} height={12} fill={f.accent} />
        <circle cx={50} cy={8} r={5} fill={f.body} />
        <circle cx={30} cy={64} r={3.5} fill={C.red} />
        <circle cx={50} cy={64} r={3.5} fill={C.blue} />
        <circle cx={70} cy={64} r={3.5} fill={C.red} />
      </g>
    ),
  },
  king: {
    ratio: 1.18,
    accent: "red",
    tags: "monarch figure with crown and ermine robe",
    render: (f) => (
      <g>
        <Bust
          f={f}
          coat={f.accent}
          y={0}
          collar={
            <g>
              <path d="M24 84 C34 96 66 96 76 84 L72 78 C62 88 38 88 28 78 Z" fill="#FFFFFF" stroke={f.ink} strokeWidth={sw} />
              {[32, 42, 52, 62].map((x) => (
                <circle key={x} cx={x + 4} cy={87} r={1.6} fill={f.ink} />
              ))}
            </g>
          }
        />
        <path d="M30 30 L28 10 L38 20 L50 4 L62 20 L72 10 L70 30 Z" fill={C.ochre} stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    ),
  },
  queen: {
    ratio: 1.18,
    accent: "blue",
    tags: "monarch figure with tiara and pearls",
    render: (f) => (
      <g>
        <Bust f={f} coat={f.accent} collar={<path d="M34 80 C42 90 58 90 66 80" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="1 5" strokeLinecap="round" />} />
        <path d="M33 30 C36 18 64 18 67 30 L60 24 L50 14 L40 24 Z" fill={C.ochre} stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    ),
  },
  soldier: {
    ratio: 1.18,
    accent: "red",
    tags: "18th-century soldier with tricorn hat, redcoat or continental",
    render: (f) => (
      <g>
        <Bust f={f} coat={f.accent} collar={<path d="M30 80 L70 118 M70 80 L30 118" stroke="#FFFFFF" strokeWidth={5} />} />
        <path d="M22 34 C30 20 70 20 78 34 C66 30 34 30 22 34 Z M30 30 C34 14 66 14 70 30" fill={f.dark} stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    ),
  },
  general: {
    ratio: 1.18,
    accent: "green",
    tags: "officer with peaked cap and epaulettes",
    render: (f) => (
      <g>
        <Bust
          f={f}
          coat={f.accent}
          collar={
            <g fill={C.ochre} stroke={f.ink} strokeWidth={2}>
              <rect x={14} y={86} width={18} height={7} />
              <rect x={68} y={86} width={18} height={7} />
            </g>
          }
        />
        <path d="M28 30 C28 16 72 16 72 30 Z" fill={f.accent} stroke={f.ink} strokeWidth={sw} />
        <path d="M26 30 H74 L80 36 H34 Z" fill={f.dark} stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" />
        <circle cx={50} cy={24} r={3.5} fill={C.ochre} stroke={f.ink} strokeWidth={1.5} />
      </g>
    ),
  },
  president: {
    ratio: 1.18,
    accent: "red",
    tags: "politician or executive in a suit and tie",
    render: (f) => (
      <g>
        <Bust
          f={f}
          coat={f.dark}
          collar={
            <g stroke={f.ink} strokeWidth={2}>
              <path d="M40 76 L50 96 L60 76 Z" fill="#FFFFFF" />
              <path d="M47 80 L53 80 L55 104 L50 110 L45 104 Z" fill={f.accent} />
            </g>
          }
        />
        <path d="M31 38 C30 22 70 22 69 38 C64 30 36 30 31 38 Z" fill={f.dark} stroke={f.ink} strokeWidth={2} />
      </g>
    ),
  },
  worker: {
    ratio: 1.18,
    accent: "blue",
    tags: "worker, miner, labourer with a flat cap",
    render: (f) => (
      <g>
        <Bust f={f} coat={f.accent} collar={<path d="M36 80 V118 M64 80 V118" stroke={f.dark} strokeWidth={5} />} />
        <path d="M29 34 C29 20 71 20 71 32 L82 36 C70 38 40 38 29 34 Z" fill={f.dark} stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    ),
  },
  sailor: {
    ratio: 1.18,
    accent: "blue",
    tags: "sailor, navy",
    render: (f) => (
      <g>
        <Bust f={f} coat={f.accent} collar={<path d="M30 78 L50 98 L70 78" fill="none" stroke="#FFFFFF" strokeWidth={4} />} />
        <path d="M30 32 C30 22 70 22 70 32 Z" fill="#FFFFFF" stroke={f.ink} strokeWidth={sw} />
        <rect x={28} y={30} width={44} height={6} fill={f.dark} stroke={f.ink} strokeWidth={2} />
      </g>
    ),
  },
  merchant: {
    ratio: 1.3,
    accent: "dark",
    tags: "merchant, banker, industrialist with a top hat",
    render: (f) => (
      <g>
        <Bust f={f} coat={f.dark} y={10} collar={<path d="M44 86 L50 96 L56 86 Z" fill="#FFFFFF" stroke={f.ink} strokeWidth={2} />} />
        <rect x={34} y={4} width={32} height={28} fill={f.dark} stroke={f.ink} strokeWidth={sw} />
        <rect x={24} y={30} width={52} height={7} fill={f.dark} stroke={f.ink} strokeWidth={sw} />
        <rect x={34} y={24} width={32} height={5} fill={f.accent === f.dark ? C.red : f.accent} />
      </g>
    ),
  },
  person: {
    ratio: 1.18,
    accent: "inkSoft",
    tags: "generic person",
    render: (f) => <Bust f={f} coat={f.accent} />,
  },
  crowd: {
    ratio: 0.8,
    accent: "inkSoft",
    tags: "people, population, colonists, migrants",
    render: (f) => (
      <g>
        <g transform="translate(-22 10) scale(0.62)">
          <Bust f={f} coat={f.accent} />
        </g>
        <g transform="translate(46 10) scale(0.62)">
          <Bust f={f} coat={f.dark} />
        </g>
        <g transform="translate(12 0) scale(0.7)">
          <Bust f={f} coat={f.body} />
        </g>
      </g>
    ),
  },
  fish: {
    ratio: 0.55,
    accent: "blue",
    tags: "fish, sea life, fishing",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M14 28 C30 6 66 6 80 28 C66 50 30 50 14 28 Z" fill={f.accent} />
        <path d="M80 28 L98 12 L94 28 L98 44 Z" fill={f.accent} />
        <circle cx={28} cy={24} r={3.5} fill={f.ink} />
        <path d="M38 14 C44 22 44 34 38 42 M50 12 C56 22 56 34 50 44" fill="none" strokeWidth={2} />
        <path d="M14 30 C18 32 22 32 24 30" fill="none" strokeWidth={2} />
      </g>
    ),
  },
  letter: {
    ratio: 0.66,
    accent: "red",
    tags: "envelope, letter, declaration, treaty, message",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <rect x={6} y={6} width={88} height={56} fill={f.body} />
        <path d="M6 6 L50 38 L94 6 M6 62 L38 34 M94 62 L62 34" fill="none" />
        <circle cx={50} cy={38} r={8} fill={f.accent} />
      </g>
    ),
  },
  scroll: {
    ratio: 1.2,
    accent: "red",
    tags: "document, law, constitution, treaty",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M20 12 H80 V108 H20 Z" fill={f.body} />
        <rect x={14} y={4} width={72} height={12} rx={6} fill={f.body} />
        <rect x={14} y={104} width={72} height={12} rx={6} fill={f.body} />
        {[30, 40, 50, 60, 70, 80].map((y) => (
          <path key={y} d={`M30 ${y} H${70 - (y % 20)}`} strokeWidth={2} />
        ))}
        <circle cx={66} cy={92} r={7} fill={f.accent} />
      </g>
    ),
  },
  cannon: {
    ratio: 0.62,
    accent: "dark",
    tags: "war, artillery, battle",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M10 30 L82 14 L86 28 L16 46 Z" fill={f.dark} />
        <circle cx={34} cy={46} r={14} fill={f.body} />
        <circle cx={34} cy={46} r={4} fill={f.ink} />
        <path d="M10 56 H64" />
      </g>
    ),
  },
  swords: {
    ratio: 1,
    accent: "dark",
    tags: "battle, conflict, war",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinecap="round">
        <path d="M18 18 L76 76 M82 18 L24 76" strokeWidth={7} stroke={f.ink} />
        <path d="M18 18 L76 76 M82 18 L24 76" strokeWidth={3} stroke={f.body} />
        <path d="M64 80 L80 64 M36 80 L20 64" strokeWidth={6} stroke={f.dark} />
      </g>
    ),
  },
  barrel: {
    ratio: 1.2,
    accent: "dark",
    tags: "oil barrel, petroleum",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        <path d="M22 14 C22 6 78 6 78 14 V106 C78 114 22 114 22 106 Z" fill={f.dark} />
        <ellipse cx={50} cy={14} rx={28} ry={7} fill={f.body} />
        <path d="M22 44 C30 50 70 50 78 44 M22 76 C30 82 70 82 78 76" fill="none" />
        <text x={50} y={68} textAnchor="middle" fontSize={14} fontFamily="Anton, sans-serif" fill={C.card} stroke="none">
          OIL
        </text>
      </g>
    ),
  },
  derrick: {
    ratio: 1.3,
    accent: "dark",
    tags: "oil well, drilling, oil field",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" fill="none">
        <path d="M30 124 L46 8 H54 L70 124 M36 84 H64 M40 52 H60 M33 106 H67 M36 84 L60 52 M64 84 L40 52" />
        <path d="M14 124 H86" strokeWidth={5} />
        <path d="M50 2 V8" />
      </g>
    ),
  },
  factory: {
    ratio: 0.9,
    accent: "red",
    tags: "industry, factory, production",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M6 86 V46 L28 58 V46 L50 58 V46 L72 58 V20 H86 V86 Z" fill={f.accent} />
        <rect x={16} y={66} width={10} height={10} fill={f.body} />
        <rect x={38} y={66} width={10} height={10} fill={f.body} />
        <rect x={58} y={66} width={10} height={10} fill={f.body} />
        <circle cx={82} cy={12} r={6} fill={f.body} />
        <circle cx={92} cy={4} r={4} fill={f.body} />
      </g>
    ),
  },
  train: {
    ratio: 0.66,
    accent: "red", // the cab
    tags: "railway, locomotive",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <rect x={8} y={26} width={58} height={26} fill={f.dark} />
        <rect x={60} y={12} width={26} height={40} fill={f.accent} />
        <rect x={16} y={10} width={10} height={16} fill={f.dark} />
        <rect x={66} y={18} width={14} height={12} fill={f.body} />
        {[22, 44, 74].map((x) => (
          <circle key={x} cx={x} cy={56} r={8} fill={f.body} />
        ))}
        <path d="M2 64 H98" />
      </g>
    ),
  },
  plane: {
    ratio: 0.8,
    accent: "body",
    tags: "airplane, flight",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M50 4 C56 4 56 14 56 20 V36 L94 54 V62 L56 52 V68 L68 76 V80 L50 76 L32 80 V76 L44 68 V52 L6 62 V54 L44 36 V20 C44 14 44 4 50 4 Z" fill={f.body} />
      </g>
    ),
  },
  tank: {
    ratio: 0.6,
    accent: "green",
    tags: "army, invasion, armour",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <rect x={8} y={36} width={84} height={20} rx={10} fill={f.dark} />
        <path d="M18 36 L26 22 H70 L78 36 Z" fill={f.accent} />
        <path d="M60 26 H98" strokeWidth={5} />
        {[22, 38, 54, 70, 84].map((x) => (
          <circle key={x} cx={x} cy={46} r={5} fill={f.body} />
        ))}
      </g>
    ),
  },
  castle: {
    ratio: 0.95,
    accent: "body",
    tags: "fortress, kingdom, city",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M8 92 V30 H16 V22 H24 V30 H32 V22 H40 V44 H60 V22 H68 V30 H76 V22 H84 V30 H92 V92 Z" fill={f.body} />
        <path d="M42 92 V70 C42 60 58 60 58 70 V92 Z" fill={f.dark} />
        <path d="M50 44 V30 M50 30 L62 34 L50 38" fill={C.red} />
      </g>
    ),
  },
  capitol: {
    ratio: 0.85,
    accent: "body",
    tags: "government, parliament, congress, bank",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M8 30 L50 6 L92 30 Z" fill={f.body} />
        <rect x={8} y={30} width={84} height={8} fill={f.body} />
        {[16, 32, 48, 64, 80].map((x) => (
          <rect key={x} x={x} y={40} width={6} height={36} fill={f.body} />
        ))}
        <rect x={4} y={76} width={92} height={8} fill={f.body} />
      </g>
    ),
  },
  moneybag: {
    ratio: 1.05,
    accent: "ochre",
    tags: "money, tax, wealth, profit",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M36 20 L30 8 H70 L64 20 C88 34 96 62 88 84 C82 100 18 100 12 84 C4 62 12 34 36 20 Z" fill={f.accent} />
        <path d="M36 20 H64" />
        <text x={50} y={78} textAnchor="middle" fontSize={40} fontFamily="'Abril Fatface', serif" fill={f.ink} stroke="none">
          $
        </text>
      </g>
    ),
  },
  coin: {
    ratio: 1,
    accent: "ochre",
    tags: "coin, currency, gold",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        <circle cx={50} cy={50} r={42} fill={f.accent} />
        <circle cx={50} cy={50} r={32} fill="none" strokeWidth={2} />
        <text x={50} y={64} textAnchor="middle" fontSize={38} fontFamily="'Abril Fatface', serif" fill={f.ink} stroke="none">
          $
        </text>
      </g>
    ),
  },
  moneybag_f: {
    ratio: 1.05,
    accent: "ochre",
    tags: "money bag marked F: francs, 19th-century France",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M36 20 L30 8 H70 L64 20 C88 34 96 62 88 84 C82 100 18 100 12 84 C4 62 12 34 36 20 Z" fill={f.accent} />
        <path d="M36 20 H64" />
        <text x={50} y={78} textAnchor="middle" fontSize={40} fontFamily="'Abril Fatface', serif" fill={f.ink} stroke="none">
          F
        </text>
      </g>
    ),
  },
  moneybag_kr: {
    ratio: 1.05,
    accent: "ochre",
    tags: "money bag marked Kr: Swedish kronor, a Scandinavian fortune",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M36 20 L30 8 H70 L64 20 C88 34 96 62 88 84 C82 100 18 100 12 84 C4 62 12 34 36 20 Z" fill={f.accent} />
        <path d="M36 20 H64" />
        <text x={50} y={78} textAnchor="middle" fontSize={34} fontFamily="'Abril Fatface', serif" fill={f.ink} stroke="none">
          Kr
        </text>
      </g>
    ),
  },
  coin_f: {
    ratio: 1,
    accent: "ochre",
    tags: "coin marked F: francs",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        <circle cx={50} cy={50} r={42} fill={f.accent} />
        <circle cx={50} cy={50} r={32} fill="none" strokeWidth={2} />
        <text x={50} y={64} textAnchor="middle" fontSize={38} fontFamily="'Abril Fatface', serif" fill={f.ink} stroke="none">
          F
        </text>
      </g>
    ),
  },
  goldbar: {
    ratio: 0.55,
    accent: "ochre",
    tags: "gold, reserves, treasure",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M6 48 L20 14 H80 L94 48 Z" fill={f.accent} />
        <path d="M20 14 L28 32 H72 L80 14 M28 32 L6 48 M72 32 L94 48" fill="none" strokeWidth={2} />
      </g>
    ),
  },
  wheat: {
    ratio: 1.3,
    accent: "ochre",
    tags: "grain, harvest, food, agriculture",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={2.4} strokeLinejoin="round">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`rotate(${(i - 1) * 16} 50 126)`}>
            <path d="M50 126 V30" fill="none" />
            {[34, 48, 62, 76].map((y) => (
              <g key={y}>
                <ellipse cx={42} cy={y} rx={8} ry={5} transform={`rotate(-30 42 ${y})`} fill={f.accent} />
                <ellipse cx={58} cy={y} rx={8} ry={5} transform={`rotate(30 58 ${y})`} fill={f.accent} />
              </g>
            ))}
            <ellipse cx={50} cy={24} rx={5} ry={8} fill={f.accent} />
          </g>
        ))}
      </g>
    ),
  },
  anchor: {
    ratio: 1.1,
    accent: "dark",
    tags: "port, harbour, navy",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={7} fill="none" strokeLinecap="round">
        <circle cx={50} cy={16} r={9} />
        <path d="M50 26 V100 M30 40 H70 M14 70 C18 92 34 102 50 102 C66 102 82 92 86 70" />
      </g>
    ),
  },
  flag: {
    ratio: 1.2,
    accent: "red",
    tags: "flag, claim, independence, country",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M18 118 V6" strokeWidth={5} />
        <path d="M20 10 C40 2 56 18 86 8 V54 C56 64 40 48 20 56 Z" fill={f.accent} />
      </g>
    ),
  },
  whiteflag: {
    ratio: 1.2,
    accent: "#FFFFFF",
    tags: "white flag, truce, parley, negotiation",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M18 118 V6" strokeWidth={5} />
        <path d="M20 10 C40 2 56 18 86 8 V54 C56 64 40 48 20 56 Z" fill="#FFFFFF" />
        <path d="M30 22 C44 18 56 28 74 22" fill="none" strokeWidth={1.6} />
      </g>
    ),
  },
  teapot: {
    ratio: 0.85,
    accent: "body",
    tags: "tea",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M22 40 C22 20 78 20 78 40 C86 60 78 80 66 82 H34 C22 80 14 60 22 40 Z" fill={f.body} />
        <path d="M78 46 C94 40 96 62 80 66" fill="none" />
        <path d="M22 50 L4 34 L10 30 L26 42" fill={f.body} />
        <ellipse cx={50} cy={22} rx={14} ry={5} fill={f.body} />
        <circle cx={50} cy={14} r={4} fill={f.dark} />
      </g>
    ),
  },
  bomb: {
    ratio: 1,
    accent: "dark",
    tags: "explosive, threat, crisis",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        <circle cx={44} cy={58} r={36} fill={f.dark} />
        <rect x={56} y={14} width={14} height={14} transform="rotate(40 63 21)" fill={f.body} />
        <path d="M68 16 C76 4 88 8 92 2" fill="none" />
        <circle cx={92} cy={2} r={4} fill={C.ochre} />
      </g>
    ),
  },
  wall: {
    ratio: 0.55,
    accent: "red",
    tags: "border wall, blockade, barrier",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={2.4}>
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={(r % 2 ? -10 : 0) + c * 22} y={r * 13} width={22} height={13} fill={f.accent} />),
        )}
      </g>
    ),
  },
  fire: {
    ratio: 1.2,
    accent: "red",
    tags: "fire, burning, destruction",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M50 116 C18 116 10 86 22 64 C28 76 36 78 36 70 C34 46 48 30 52 4 C64 28 92 50 84 86 C80 106 66 116 50 116 Z" fill={f.accent} />
        <path d="M50 112 C36 112 32 96 40 84 C44 92 48 90 48 84 C48 72 54 64 58 56 C66 72 74 84 68 98 C64 108 58 112 50 112 Z" fill={C.ochre} />
      </g>
    ),
  },
  burst: {
    ratio: 1,
    accent: "ochre",
    tags: "explosion, shock, impact",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M50 2 L60 32 L92 18 L72 46 L98 62 L66 66 L74 98 L50 76 L26 98 L34 66 L2 62 L28 46 L8 18 L40 32 Z" fill={f.accent} />
      </g>
    ),
  },
  splash: {
    ratio: 0.7,
    accent: "blue",
    tags: "water splash, sinking, dumped in the sea",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={2.6} strokeLinejoin="round">
        <path d="M14 62 C20 40 30 52 34 30 C40 50 46 20 50 6 C54 20 60 50 66 30 C70 52 80 40 86 62 Z" fill={f.accent} fillOpacity={0.85} />
        <path d="M30 60 C36 48 42 54 46 38 C50 52 56 46 64 60 Z" fill="#FFFFFF" fillOpacity={0.9} strokeWidth={1.4} />
        <circle cx={22} cy={22} r={4} fill={f.accent} />
        <circle cx={80} cy={18} r={5} fill={f.accent} />
        <circle cx={64} cy={10} r={3} fill={f.accent} />
        <path d="M2 64 C14 58 24 68 36 64 C48 58 58 68 70 64 C82 58 90 66 98 64" fill="none" />
      </g>
    ),
  },
  compass: {
    ratio: 1,
    accent: "ink",
    tags: "compass rose, map decoration",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={1.6} strokeLinejoin="round">
        <circle cx={50} cy={50} r={30} fill="none" />
        <circle cx={50} cy={50} r={24} fill="none" strokeDasharray="2 3" />
        <path d="M50 2 L56 44 L98 50 L56 56 L50 98 L44 56 L2 50 L44 44 Z" fill={f.body} />
        <path d="M50 2 L56 44 L50 50 Z M98 50 L56 56 L50 50 Z M50 98 L44 56 L50 50 Z M2 50 L44 44 L50 50 Z" fill={f.ink} />
      </g>
    ),
  },
  pin: {
    ratio: 1.3,
    accent: "red",
    tags: "location marker",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        <path d="M50 126 C40 96 14 74 14 46 C14 24 30 8 50 8 C70 8 86 24 86 46 C86 74 60 96 50 126 Z" fill={f.accent} />
        <circle cx={50} cy={46} r={14} fill={f.body} />
      </g>
    ),
  },
  house: {
    ratio: 0.9,
    accent: "red",
    tags: "home, town, settlement",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M14 44 L50 12 L86 44 Z" fill={f.accent} />
        <rect x={22} y={44} width={56} height={44} fill={f.body} />
        <rect x={44} y={62} width={14} height={26} fill={f.dark} />
      </g>
    ),
  },
  mountain: {
    ratio: 0.65,
    accent: "body",
    tags: "mountains, terrain, natural border",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M2 62 L34 10 L52 38 L66 22 L98 62 Z" fill={f.body} />
        <path d="M34 10 L26 24 L34 22 L40 28 L46 26 Z M66 22 L60 32 L66 30 L72 34 Z" fill="#FFFFFF" />
      </g>
    ),
  },
  lock: {
    ratio: 1.1,
    accent: "ochre",
    tags: "blockade, closed, monopoly, embargo",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw}>
        <path d="M28 50 V32 C28 4 72 4 72 32 V50" fill="none" strokeWidth={9} />
        <rect x={16} y={48} width={68} height={56} rx={6} fill={f.accent} />
        <circle cx={50} cy={72} r={7} fill={f.ink} />
        <path d="M50 76 V90" strokeWidth={6} />
      </g>
    ),
  },
  dey: {
    ratio: 1.22,
    accent: "red",
    tags: "Ottoman-era ruler (dey, bey, pasha) with turban, beard and caftan",
    render: (f) => (
      <g>
        <Bust
          f={f}
          coat={f.accent}
          y={4}
          collar={
            <g fill="none" stroke={C.ochre} strokeLinecap="round">
              <path d="M50 84 V120" strokeWidth={6} />
              <path d="M28 88 C40 98 60 98 72 88" strokeWidth={4} />
            </g>
          }
        />
        <path d="M33 58 C34 84 66 84 67 58 C60 68 40 68 33 58 Z" fill={f.dark} stroke={f.ink} strokeWidth={2.4} />
        <path d="M24 36 C20 8 80 8 76 36 C66 42 34 42 24 36 Z" fill="#FFFFFF" stroke={f.ink} strokeWidth={sw} />
        <path d="M27 30 C40 23 60 23 73 30 M28 22 C40 15 60 15 72 22" fill="none" stroke={f.ink} strokeWidth={1.8} />
        <path d="M43 12 C43 2 57 2 57 12 Z" fill={f.accent} stroke={f.ink} strokeWidth={2.4} />
      </g>
    ),
  },
  janissary: {
    ratio: 1.24,
    accent: "blue",
    tags: "Ottoman janissary soldier with tall folded felt hat and moustache",
    render: (f) => (
      <g>
        <Bust f={f} coat={f.accent} y={6} collar={<path d="M30 86 L50 104 L70 86" fill="none" stroke={C.ochre} strokeWidth={4} />} />
        <path d="M40 62 C45 57 55 57 60 62" fill="none" stroke={f.dark} strokeWidth={4} strokeLinecap="round" />
        <path d="M34 34 L38 6 C52 -2 76 6 80 26 L66 34 Z" fill="#FFFFFF" stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" />
        <rect x={30} y={28} width={40} height={10} fill={C.ochre} stroke={f.ink} strokeWidth={sw} />
        <path d="M48 28 C48 20 52 16 56 18" fill="none" stroke={f.ink} strokeWidth={2} />
      </g>
    ),
  },
  consul: {
    ratio: 1.18,
    accent: "blue",
    tags: "diplomat, consul, ambassador with bicorne hat and embroidered collar (early 19th century)",
    render: (f) => (
      <g>
        <Bust
          f={f}
          coat={f.accent}
          collar={
            <g>
              <path d="M36 78 L50 94 L64 78" fill="#FFFFFF" stroke={f.ink} strokeWidth={2} />
              <path d="M26 84 C30 92 36 96 42 98 M74 84 C70 92 64 96 58 98" fill="none" stroke={C.ochre} strokeWidth={4} />
            </g>
          }
        />
        <path d="M14 34 C28 10 72 10 86 34 C68 27 32 27 14 34 Z" fill={f.dark} stroke={f.ink} strokeWidth={sw} strokeLinejoin="round" />
        <circle cx={50} cy={22} r={5} fill="#FFFFFF" stroke={f.ink} strokeWidth={2} />
      </g>
    ),
  },
  fan: {
    ratio: 1.15,
    accent: "ochre",
    tags: "hand fan, fly whisk (chasse-mouches), the 1827 fan affair",
    render: (f) => (
      <g stroke={f.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d="M50 70 L8 34 C24 6 76 6 92 34 Z" fill={f.accent} />
        {[-56, -36, -18, 0, 18, 36, 56].map((a) => (
          <path key={a} d="M50 70 V14" transform={`rotate(${a * 0.82} 50 70)`} fill="none" strokeWidth={2} />
        ))}
        <path d="M8 34 C24 6 76 6 92 34" fill="none" strokeWidth={sw} />
        <rect x={45} y={66} width={10} height={48} rx={4} fill={f.dark} />
        <circle cx={50} cy={70} r={5} fill={f.body} />
      </g>
    ),
  },
};

export const iconNames = () => Object.keys(ICONS);
export const iconRatio = (name: string) => ICONS[name]?.ratio ?? 1;
export const hasIcon = (name: string) => Boolean(ICONS[name]);

// White paper border + soft shadow: the cut-out look (works on any SVG drawn on transparent).
export const STICKER = (px = 5) =>
  `drop-shadow(${px}px 0 0 #fff) drop-shadow(-${px}px 0 0 #fff) drop-shadow(0 ${px}px 0 #fff) drop-shadow(0 -${px}px 0 #fff) drop-shadow(0 10px 10px rgba(30,20,10,0.35))`;

const colorOf = (k: string | undefined, fallback: string) => (k ? ((C as Record<string, string>)[k] ?? k) : fallback);

export const IconArt: React.FC<{ name: string; size: number; style?: "cutout" | "ink"; accent?: string; flip?: boolean }> = ({
  name,
  size,
  style = "cutout",
  accent,
  flip,
}) => {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const def = ICONS[name];
  if (!def) throw new Error(`Unknown icon "${name}". Available: ${iconNames().join(", ")}`);
  const h = 100 * def.ratio;
  const fill: Fill = {
    body: C.card,
    ink: C.ink,
    accent: colorOf(accent ?? def.accent, C.ochre),
    skin: "#EAD7BD",
    dark: "#3A342C",
  };
  if (fill.accent === "body") fill.accent = C.card;
  if (fill.accent === "dark") fill.accent = fill.dark;
  if (style === "ink") {
    fill.body = "transparent";
    fill.accent = "transparent";
    fill.skin = "transparent";
    fill.dark = "transparent";
  }
  const shade: Fill = { body: `url(#ht${raw})`, ink: "none", accent: `url(#ht${raw})`, skin: `url(#ht${raw})`, dark: `url(#ht${raw})` };
  return (
    <svg
      viewBox={`-6 -6 112 ${h + 12}`}
      width={size}
      height={(size * (h + 12)) / 112}
      style={{ overflow: "visible", filter: style === "cutout" ? STICKER(Math.max(3, size / 40)) : undefined, transform: flip ? "scaleX(-1)" : undefined }}
    >
      <defs>
        <pattern id={`ht${raw}`} width={4.2} height={4.2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx={2.1} cy={2.1} r={1.15} fill={C.ink} />
        </pattern>
        <linearGradient id={`g${raw}`} x1={0} y1={0} x2={1} y2={1}>
          <stop offset={0.35} stopColor="#000" />
          <stop offset={1} stopColor="#fff" />
        </linearGradient>
        <mask id={`m${raw}`} maskUnits="userSpaceOnUse" x={-6} y={-6} width={112} height={h + 12}>
          <rect x={-6} y={-6} width={112} height={h + 12} fill={`url(#g${raw})`} />
        </mask>
      </defs>
      {def.render(fill)}
      {style === "cutout" ? (
        <g mask={`url(#m${raw})`} opacity={0.55}>
          {def.render(shade)}
        </g>
      ) : null}
    </svg>
  );
};
