// Gare du Nord, Paris, early 1897: the shares leave as railway luggage. Under the glass-and-iron roof, Sohlman drops
// the last bundle into a crate, shuts the lid and nails it; porters lift the crates into the luggage van; a label
// says SWEDEN; the guard raises his flag, the engine whistles and the train pulls out, the van marked BAGAGES first.
//   cues: crates (pull back), sent (loading), sweden (the label), train (whistle, departure), luggage (the van)
import React from "react";
import type { ArtProps, Box, TableauScene } from "../registry";
import { INK, ramp, blink } from "../art";
import { SERIF } from "../../theme";
import { Figure, LOOKS, WEARS, extra, merge, dark, light, type Pose } from "../rig";
import { Crate, Shares } from "../kit/props";
import { Smoke } from "../kit/fx";
import { cueOr, plan, lerpBox, depthT, rnd } from "../kit";

const WORLD: [number, number] = [2400, 3400];
const REF: Box = [300, 1700, 2100, 3100];
const TY = 2400; // top of the near rail: the wheels stand on it
const FLOOR = TY - 170; // floor of the van
const DOOR: [number, number] = [850, 1150]; // the van's door opening (world x, train at rest)
const PANEL_X = 705; // centre of the BAGAGES panel (train at rest)
const CR = 1.5; // crate scale
const CRATES: { x: number; y: number }[] = [
  { x: 900, y: 2640 },
  { x: 900, y: 2640 - 110 * CR },
  { x: 1110, y: 2650 },
  { x: 1290, y: 2690 }, // Sohlman's crate, with the label
];
const ORDER = [1, 0, 2, 3]; // loading order
const SOHL = { x: 1500, y: 2700, s: 1.85 };
const PORTER = { x: 720, y: 2620, s: 1.8 };
const GUARD = { x: 2010, y: 2650, s: 1.8 };

/** How far the train has pulled out (world units, to the right). */
const trainX = (f: number, cues: Record<string, number>) => {
  const go = cueOr(cues, "train", 69) + 4;
  return f < go ? 0 : 0.6 * (f - go) * (f - go);
};
const loadAt = (cues: Record<string, number>, i: number) => cueOr(cues, "sent", 40) + ORDER.indexOf(i) * 7;

// ---- the train ------------------------------------------------------------------------------------------------------
const Wheel: React.FC<{ x: number; r: number; a: number; c?: string }> = ({ x, r, a, c = "#2A2E2C" }) => (
  <g transform={`translate(${x},${TY - r})`}>
    <circle r={r} fill={c} stroke={INK} strokeWidth={3} />
    <circle r={r * 0.82} fill="none" stroke={light(c, 0.25)} strokeWidth={4} />
    {Array.from({ length: 10 }, (_, i) => {
      const t = a + (i * Math.PI) / 5;
      return <line key={i} x1={0} y1={0} x2={Math.cos(t) * r * 0.8} y2={Math.sin(t) * r * 0.8} stroke={light(c, 0.15)} strokeWidth={r > 90 ? 9 : 6} />;
    })}
    <circle r={r * 0.2} fill={light(c, 0.2)} stroke={INK} strokeWidth={2} />
  </g>
);

const Loco: React.FC<{ d: number }> = ({ d }) => {
  const a = d / 115;
  const pin = (cx: number): [number, number] => [cx + Math.cos(a) * 50, TY - 115 + Math.sin(a) * 50];
  const p1 = pin(2060);
  const p2 = pin(2290);
  const body = "#1F2B26";
  return (
    <g>
      {/* tender */}
      <rect x={1510} y={TY - 560} width={240} height={400} rx={10} fill={body} stroke={INK} strokeWidth={3} />
      <path d={`M1516,${TY - 560} Q1630,${TY - 640} 1744,${TY - 560} Z`} fill="#141414" />
      <rect x={1510} y={TY - 470} width={240} height={16} fill="#B8963E" />
      <Wheel x={1570} r={70} a={a * 1.6} />
      <Wheel x={1690} r={70} a={a * 1.6} />
      {/* cab */}
      <path d={`M1770,${TY - 220} L1770,${TY - 780} L1980,${TY - 780} L1980,${TY - 220} Z`} fill={body} stroke={INK} strokeWidth={3} />
      <path d={`M1750,${TY - 790} Q1875,${TY - 850} 2000,${TY - 790} L2000,${TY - 770} L1750,${TY - 770} Z`} fill="#141414" stroke={INK} strokeWidth={2} />
      <rect x={1810} y={TY - 720} width={130} height={150} rx={40} fill="#F2C878" stroke={INK} strokeWidth={3} />
      <rect x={1810} y={TY - 470} width={140} height={16} fill="#B8963E" />
      {/* boiler, dome, chimney */}
      <rect x={1980} y={TY - 600} width={520} height={290} rx={40} fill={body} stroke={INK} strokeWidth={3} />
      {[2080, 2200, 2320, 2440].map((x) => (
        <rect key={x} x={x} y={TY - 600} width={14} height={290} fill="#B8963E" />
      ))}
      <rect x={1980} y={TY - 600} width={520} height={290} rx={40} fill="url(#shU)" opacity={0.5} />
      <path d={`M2160,${TY - 600} Q2160,${TY - 700} 2210,${TY - 700} Q2260,${TY - 700} 2260,${TY - 600} Z`} fill="#C9A24A" stroke={INK} strokeWidth={3} />
      <rect x={2392} y={TY - 790} width={56} height={190} fill="#141414" stroke={INK} strokeWidth={3} />
      <rect x={2378} y={TY - 810} width={84} height={30} rx={8} fill="#141414" stroke={INK} strokeWidth={3} />
      <rect x={1990} y={TY - 840} width={16} height={60} fill="#C9A24A" stroke={INK} strokeWidth={2} />
      {/* running board, wheels, rods */}
      <rect x={1760} y={TY - 320} width={760} height={34} fill="#3A3A36" stroke={INK} strokeWidth={2.4} />
      <rect x={2380} y={TY - 260} width={160} height={90} rx={14} fill="#2A2E2C" stroke={INK} strokeWidth={2.4} />
      <Wheel x={2060} r={115} a={a} />
      <Wheel x={2290} r={115} a={a} />
      <Wheel x={2470} r={70} a={a * 1.6} />
      <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="#9AA0A0" strokeWidth={14} strokeLinecap="round" />
      <line x1={p2[0]} y1={p2[1]} x2={2420} y2={TY - 215} stroke="#9AA0A0" strokeWidth={12} strokeLinecap="round" />
      {[p1, p2].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={10} fill="#C9CFCF" stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
};

const Van: React.FC<{ door: number; children?: React.ReactNode }> = ({ door, children }) => {
  const wood = "#5A3E2A";
  return (
    <g>
      {/* lookout (vigie) on the roof */}
      <rect x={1240} y={TY - 920} width={200} height={140} fill={wood} stroke={INK} strokeWidth={3} />
      <rect x={1270} y={TY - 895} width={60} height={70} fill="#F2C878" stroke={INK} strokeWidth={2} />
      <rect x={1350} y={TY - 895} width={60} height={70} fill="#F2C878" stroke={INK} strokeWidth={2} />
      <path d={`M1226,${TY - 920} L1454,${TY - 920} L1440,${TY - 944} L1240,${TY - 944} Z`} fill="#2A2A2A" stroke={INK} strokeWidth={2} />
      {/* body: vertical boards */}
      <rect x={550} y={TY - 780} width={940} height={610} fill={wood} stroke={INK} strokeWidth={3} />
      {Array.from({ length: 23 }, (_, i) => (
        <line key={i} x1={570 + i * 40} y1={TY - 776} x2={570 + i * 40} y2={TY - 174} stroke={dark(wood, 0.25)} strokeWidth={2} />
      ))}
      <path d={`M534,${TY - 780} Q1020,${TY - 840} 1506,${TY - 780} Z`} fill="#3A3A3A" stroke={INK} strokeWidth={3} />
      {/* the BAGAGES panel and the company's name */}
      <rect x={PANEL_X - 130} y={TY - 640} width={260} height={300} fill={dark(wood, 0.12)} stroke={dark(wood, 0.4)} strokeWidth={4} />
      <text x={PANEL_X} y={TY - 470} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={52} letterSpacing={2} fill="#EADCB8">
        BAGAGES
      </text>
      <text x={PANEL_X} y={TY - 560} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} letterSpacing={6} fill="#EADCB8">
        NORD
      </text>
      {/* the open door: the dark inside */}
      <rect x={DOOR[0]} y={TY - 720} width={DOOR[1] - DOOR[0]} height={550} fill="#1A1410" stroke={INK} strokeWidth={3} />
      <rect x={DOOR[0]} y={TY - 720} width={DOOR[1] - DOOR[0]} height={550} fill="url(#shD)" opacity={0.4} />
      <clipPath id="vanIn">
        <rect x={DOOR[0]} y={TY - 720} width={DOOR[1] - DOOR[0]} height={550} />
      </clipPath>
      <g clipPath="url(#vanIn)">{children}</g>
      <rect x={530} y={TY - 180} width={980} height={30} fill="#2A2420" stroke={INK} strokeWidth={2} />
      <Wheel x={680} r={75} a={0} />
      <Wheel x={1360} r={75} a={0} />
      {/* the sliding door: open (to the right) .. shut */}
      <g transform={`translate(${door * (DOOR[1] - DOOR[0] + 20)},0)`}>
        <rect x={DOOR[0] - 10} y={TY - 730} width={DOOR[1] - DOOR[0] + 20} height={570} fill={light(wood, 0.06)} stroke={INK} strokeWidth={3} />
        {Array.from({ length: 7 }, (_, i) => (
          <line key={i} x1={DOOR[0] + 10 + i * 44} y1={TY - 726} x2={DOOR[0] + 10 + i * 44} y2={TY - 164} stroke={dark(wood, 0.2)} strokeWidth={2} />
        ))}
        <path d={`M${DOOR[0]},${TY - 720} L${DOOR[1]},${TY - 170} M${DOOR[1]},${TY - 720} L${DOOR[0]},${TY - 170}`} stroke={dark(wood, 0.3)} strokeWidth={10} />
        <rect x={DOOR[0] + 16} y={TY - 470} width={18} height={60} rx={6} fill="#9AA0A0" stroke={INK} strokeWidth={2} />
      </g>
      <rect x={DOOR[0] - 20} y={TY - 748} width={DOOR[1] - DOOR[0] + 360} height={16} fill="#3A3A36" stroke={INK} strokeWidth={2} />
    </g>
  );
};

const Coach: React.FC = () => {
  const c = "#2F3E34";
  return (
    <g>
      <rect x={-440} y={TY - 760} width={970} height={590} rx={12} fill={c} stroke={INK} strokeWidth={3} />
      <path d={`M-456,${TY - 760} Q45,${TY - 830} 546,${TY - 760} Z`} fill="#3A3A3A" stroke={INK} strokeWidth={3} />
      {[-400, -160, 80, 320].map((x, i) => (
        <g key={x}>
          <rect x={x} y={TY - 720} width={190} height={500} rx={10} fill={dark(c, 0.1)} stroke={INK} strokeWidth={2.4} />
          <rect x={x + 30} y={TY - 690} width={130} height={170} rx={14} fill="#F2C878" stroke={INK} strokeWidth={2.4} />
          {/* a traveller at the window */}
          {i % 2 === 0 ? (
            <g>
              <circle cx={x + 95} cy={TY - 600} r={30} fill="#3A2A20" opacity={0.75} />
              <path d={`M${x + 50},${TY - 520} Q${x + 95},${TY - 580} ${x + 140},${TY - 520} Z`} fill="#3A2A20" opacity={0.75} />
            </g>
          ) : null}
          <rect x={x + 150} y={TY - 450} width={12} height={40} rx={4} fill="#B8963E" />
        </g>
      ))}
      <text x={45} y={TY - 260} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={38} fill="#C9B88E" opacity={0.8}>
        1
      </text>
      <rect x={-460} y={TY - 180} width={1010} height={30} fill="#2A2420" stroke={INK} strokeWidth={2} />
      <Wheel x={-300} r={75} a={0} />
      <Wheel x={380} r={75} a={0} />
    </g>
  );
};

/** The luggage label tied to Sohlman's crate. */
const Label: React.FC<{ fs: number; big: number }> = ({ fs, big }) => {
  const sw = Math.sin(fs / 3) * 4;
  return (
    <g transform={`rotate(${6 + sw})`}>
      <path d="M0,-30 Q-8,-10 0,0" fill="none" stroke="#8A7A5A" strokeWidth={3} />
      <path d="M-78,0 L52,0 L78,26 L78,74 L52,100 L-78,100 Z" fill="#F3ECDC" stroke={INK} strokeWidth={2.4} />
      <circle cx={58} cy={50} r={9} fill="#C9B88E" stroke={INK} strokeWidth={1.6} />
      <text x={-12} y={62} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={34} letterSpacing={1} fill={INK}>
        SWEDEN
      </text>
      <line x1={-64} y1={80} x2={40} y2={80} stroke={INK} strokeWidth={1.4} opacity={0.4 + 0.3 * big} />
    </g>
  );
};

/** A hammer, held by the handle (+y along the fingers). */
const Hammer = () => (
  <g transform="rotate(-80)">
    <rect x={-6} y={-10} width={12} height={90} rx={5} fill="#8A6A44" stroke={INK} strokeWidth={1.6} />
    <rect x={-24} y={70} width={48} height={22} rx={4} fill="#5A5E60" stroke={INK} strokeWidth={1.6} />
  </g>
);

const Art: React.FC<ArtProps> = ({ fs, cues, box }) => {
  const crates = cueOr(cues, "crates", 17);
  const sweden = cueOr(cues, "sweden", 53);
  const train = cueOr(cues, "train", 69);
  const tx = trainX(fs, cues);
  const shut = ramp(fs, loadAt(cues, 3) + 4, 5);
  const door = 1 - shut;
  const dropAt = 5;
  const lid = 1 - ramp(fs, dropAt + 1, 4);
  const hits = [crates - 6, crates - 2, crates + 2];
  const hitNow = hits.some((h) => fs >= h - 1 && fs < h + 1);
  const hammering = fs >= hits[0] - 3 && fs < hits[2] + 3;
  const turned = fs >= crates + 12;
  const sohlPose: Pose = merge(
    turned
      ? { lean: 0, aF: [10, 20], aB: [6, 10], head: -4 - 6 * ramp(fs, train - 2, 4), pupil: 0.6, turn: 0.35 }
      : {
          lean: 22 - 6 * ramp(fs, hits[2] + 2, 6),
          head: 18,
          pupil: 0.8,
          turn: 0.3,
          aF: fs < dropAt ? [60 - 6 * ramp(fs, 0, dropAt), 40] : hammering ? (hitNow ? [55, 40] : [110, 60]) : [40, 30],
          aB: [40, 40],
        },
    { eyes: blink(fs, 11) ? 0 : 1, brow: turned ? 0.2 : -0.2, smile: turned ? 0.15 : 0 },
  );
  // the porter on the platform lifts each crate to the door
  const liftU = (i: number) => ramp(fs, loadAt(cues, i) - 3, 9);
  const cur = ORDER.find((i) => fs < loadAt(cues, i) + 8) ?? 3;
  const pu = liftU(cur) * (fs >= loadAt(cues, ORDER[0]) - 6 ? 1 : 0) * (1 - ramp(fs, loadAt(cues, 3) + 8, 6));
  const porterPose: Pose = { lean: 22 - 28 * pu, aF: [40 + 110 * pu, 40 - 25 * pu], aB: [30 + 110 * pu, 40 - 25 * pu], head: 6 - 16 * pu, pupil: 0.5, eyes: blink(fs, 31) ? 0 : 1, mouth: 0.3 * pu };
  // the porter in the van reaches out when a crate arrives
  const recv = Math.max(...ORDER.map((i) => ramp(fs, loadAt(cues, i) + 2, 4) * (1 - ramp(fs, loadAt(cues, i) + 9, 4))));
  const flag = ramp(fs, train - 10, 6) * (1 - ramp(fs, train + 26, 8));
  const wave = ramp(fs, train + 6, 6);
  const crate = (i: number) => {
    const t0 = loadAt(cues, i);
    const u = ramp(fs, t0, 7);
    const c = CRATES[i];
    if (fs >= t0 + 12) return null; // inside the van
    const tx2 = DOOR[0] + 70 + ORDER.indexOf(i) * 50;
    const x = c.x + (tx2 - c.x) * u;
    const y = c.y + (FLOOR - c.y) * u - Math.sin(u * Math.PI) * 90;
    const inside = ramp(fs, t0 + 7, 5);
    return (
      <g key={i} transform={`translate(${x + inside * 60},${y}) scale(${CR * (1 - 0.15 * inside)})`} opacity={1 - inside}>
        <Crate lid={i === 3 ? lid : 0} />
        {i === 3 && lid > 0 ? (
          <g transform={`translate(0,${-110 - 4})`}>
            <g transform="scale(0.5)">
              <Shares n={3} />
            </g>
          </g>
        ) : null}
        {i === 3 ? (
          <g transform="translate(-34,-84) scale(0.62)">
            <Label fs={fs} big={ramp(fs, sweden - 3, 6)} />
          </g>
        ) : null}
      </g>
    );
  };
  return (
    <g>
      {/* the roof: glass and iron, daylight from above */}
      <g transform={depthT(box, REF, 0.72)}>
        <rect x={-400} y={-400} width={3200} height={2200} fill="#B9C6CA" />
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M${-400 + i * 260},-400 L${1200 + (i - 6) * 120},1500`} stroke="#3A4448" strokeWidth={10} />
        ))}
        {Array.from({ length: 9 }, (_, r) => (
          <line key={r} x1={-400} y1={-300 + r * 170} x2={2800} y2={-300 + r * 170} stroke="#4A5458" strokeWidth={6 + r} />
        ))}
        {Array.from({ length: 40 }, (_, i) => (
          <rect key={i} x={-300 + rnd(41, i) * 2900} y={-300 + rnd(43, i) * 1300} width={90} height={60} fill="#E6EEF0" opacity={0.25 + rnd(47, i) * 0.3} />
        ))}
        {/* the lattice girder at the eaves */}
        <rect x={-400} y={1180} width={3200} height={26} fill="#2E3638" />
        <rect x={-400} y={1330} width={3200} height={26} fill="#2E3638" />
        {Array.from({ length: 32 }, (_, i) => (
          <path key={i} d={`M${-400 + i * 100},1206 L${-350 + i * 100},1330 L${-300 + i * 100},1206`} fill="none" stroke="#2E3638" strokeWidth={8} />
        ))}
        {/* hanging lamps */}
        {[260, 1100, 1940].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={1356} x2={x} y2={1500} stroke="#2E3638" strokeWidth={6} />
            <circle cx={x} cy={1530} r={150} fill="url(#glowWarm)" opacity={0.5 + 0.1 * Math.sin(fs / 4 + i)} />
            <circle cx={x} cy={1530} r={34} fill="#FFE2A0" stroke={INK} strokeWidth={2} />
          </g>
        ))}
        {/* light falling through the glass */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${200 + i * 800},0 L${420 + i * 800},0 L${700 + i * 800},2600 L${300 + i * 800},2600 Z`} fill="#FFFFFF" opacity={0.07} />
        ))}
      </g>
      {/* the far side: the station's wall, its clock, the far platform */}
      <g transform={depthT(box, REF, 0.86)}>
        <rect x={-400} y={1380} width={3200} height={940} fill="#B4A488" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <path d={`M${-300 + i * 360},2240 L${-300 + i * 360},1640 Q${-210 + i * 360},1540 ${-120 + i * 360},1640 L${-120 + i * 360},2240 Z`} fill={i % 3 === 1 ? "#F2C878" : "#5A5048"} stroke={INK} strokeWidth={2.4} />
            <rect x={-330 + i * 360} y={1610} width={240} height={16} fill="#9A8A6E" />
          </g>
        ))}
        <g transform="translate(1040,1470)">
          <rect x={-330} y={-70} width={660} height={140} rx={10} fill="#1E3A6A" stroke="#F4EEDC" strokeWidth={8} />
          <text x={0} y={26} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={74} letterSpacing={4} fill="#F4EEDC">
            GARE DU NORD
          </text>
        </g>
        <g transform="translate(1960,1480)">
          <circle r={110} fill="#F4EEDC" stroke="#2E3638" strokeWidth={16} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={Math.sin((i * Math.PI) / 6) * 84} y1={-Math.cos((i * Math.PI) / 6) * 84} x2={Math.sin((i * Math.PI) / 6) * 96} y2={-Math.cos((i * Math.PI) / 6) * 96} stroke={INK} strokeWidth={5} />
          ))}
          <line x1={0} y1={0} x2={44} y2={-44} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <line x1={0} y1={0} x2={-12 + fs * 0.02} y2={80} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
        <rect x={-400} y={2240} width={3200} height={60} fill="#8C8578" stroke={INK} strokeWidth={2} />
        {[100, 1100, 2100].map((x) => (
          <g key={x}>
            <rect x={x - 22} y={1200} width={44} height={1040} fill="#2E3638" />
            <rect x={x - 40} y={2200} width={80} height={40} fill="#2E3638" />
          </g>
        ))}
        {/* people waiting on the far platform */}
        {[
          [300, 21, "woman"],
          [420, 22, "gent"],
          [1560, 23, "man"],
          [1880, 24, "woman"],
          [2000, 25, "gent"],
        ].map(([x, seed, kind]) => {
          const e = extra(seed as number, kind as "man" | "woman" | "gent");
          return <Figure key={seed as number} x={x as number} y={2250} s={1.0} face={(seed as number) % 2 ? 1 : -1} look={e.look} wear={e.wear} pose={{ eyes: blink(fs, seed as number) ? 0 : 1 }} tint={["#B9C6CA", 0.35]} shadow={0.4} />;
        })}
      </g>
      {/* the track */}
      <g>
        <rect x={-400} y={2300} width={3200} height={130} fill="#5E564C" />
        {Array.from({ length: 40 }, (_, i) => (
          <rect key={i} x={-380 + i * 82} y={2330} width={40} height={80} fill="#4A3E32" />
        ))}
        <rect x={-400} y={2318} width={3200} height={10} fill="#8A8E8E" />
        <rect x={-400} y={TY - 6} width={3200} height={12} fill="#9AA0A0" />
      </g>
      {/* the train, pulling out to the right */}
      <g transform={`translate(${tx},0)`}>
        <Coach />
        <Van door={door}>
          {/* the porter inside the van and the crates already loaded */}
          {ORDER.map((i, k) => (fs >= loadAt(cues, i) + 10 ? <g key={i} transform={`translate(${DOOR[0] + 70 + k * 60},${FLOOR - 8}) scale(${CR * 0.7})`}><Crate T={(c) => dark(c, 0.55)} /></g> : null))}
          <Figure x={1080} y={FLOOR} s={1.6} face={-1} look={extra(303, "worker").look} wear={extra(303, "worker").wear} pose={{ lean: 10 + 20 * recv, aF: [60 + 60 * recv, 30], aB: [50 + 60 * recv, 30], head: 10, pupil: 0.6, eyes: blink(fs, 19) ? 0 : 1 }} tint={["#1A1410", 0.35]} shadow={0} />
        </Van>
        <Loco d={tx} />
      </g>
      {/* the platform */}
      <g>
        <rect x={-400} y={2430} width={3200} height={1400} fill="#8C8578" />
        <rect x={-400} y={2420} width={3200} height={40} fill="#A49C8C" stroke={INK} strokeWidth={2.4} />
        {Array.from({ length: 6 }, (_, r) => (
          <line key={r} x1={-400} y1={2520 + r * r * 40} x2={2800} y2={2520 + r * r * 40} stroke="#7A7366" strokeWidth={3} />
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={-300 + i * 200} y1={2460} x2={-900 + i * 280} y2={3800} stroke="#7A7366" strokeWidth={3} />
        ))}
      </g>
      {/* the guard */}
      <Figure
        x={GUARD.x}
        y={GUARD.y}
        s={GUARD.s}
        face={-1}
        look={{ ...extra(41, "man").look, hat: "kepi", hatColor: "#22304A", mous: "full" }}
        wear={{ style: "frock", coat: "#22304A", trousers: "#1E2638", vest: "#22304A", tie: "#1A1716" }}
        pose={{ aF: [20 + 150 * flag, 20], aB: [8, 10], head: -8 * flag, pupil: 0.8, eyes: blink(fs, 23) ? 0 : 1, mouth: fs >= train - 4 && fs < train + 6 ? 0.5 : 0 }}
        hold={flag > 0.05 ? { el: <g><line x1={0} y1={0} x2={0} y2={90} stroke="#5A4A3A" strokeWidth={6} /><path d={`M0,60 L${-70 - Math.sin(fs / 2) * 8},${70 + Math.sin(fs / 2) * 6} L0,90 Z`} fill="#2E6A3E" stroke={INK} strokeWidth={1.6} /></g> } : undefined}
      />
      {/* the porter */}
      <Figure x={PORTER.x} y={PORTER.y} s={PORTER.s} face={1} look={extra(302, "worker").look} wear={extra(302, "worker").wear} pose={porterPose} />
      {/* the crates */}
      {[0, 2, 1, 3].map((i) => crate(i))}
      {/* Sohlman */}
      <Figure
        x={SOHL.x}
        y={SOHL.y}
        s={SOHL.s}
        face={turned ? 1 : -1}
        look={{ ...LOOKS.sohlman, hat: "bowler" }}
        wear={WEARS.sohlman}
        pose={sohlPose}
        hold={!turned && fs < dropAt ? { el: <g transform="scale(0.7)"><Shares n={3} /></g>, upright: true } : !turned && fs >= dropAt + 2 ? { el: <Hammer /> } : undefined}
      />
      {hitNow ? <circle cx={1290} cy={2690 - 110 * CR - 10} r={40} fill="#FFF6D8" opacity={0.6} /> : null}
      {/* people seeing the train off */}
      <g>
        {[
          [1880, 31, "woman", 1],
          [2140, 32, "gent", -1],
        ].map(([x, seed, kind, face], k) => {
          const e = extra(seed as number, kind as "woman" | "gent");
          const w = k === 0 ? wave : 0;
          return <Figure key={seed as number} x={x as number} y={2980} s={2.15} face={face as 1} look={e.look} wear={e.wear} pose={{ aF: [10 + 150 * w + Math.sin(fs / 2) * 14 * w, 20], head: -6 * w, pupil: 0.4, eyes: blink(fs, seed as number) ? 0 : 1, smile: 0.2 }} hold={w > 0 ? { el: <rect x={-16} y={10} width={30} height={30} fill="#F6F2E8" stroke={INK} strokeWidth={1.2} transform={`rotate(${Math.sin(fs / 2) * 20})`} />, upright: true } : undefined} />;
        })}
      </g>
      {/* steam: the engine breathing, the whistle, the departure */}
      <g>
        {[0, 1, 2].map((k) => (
          <Smoke key={k} x={2420 + tx} y={TY - 820} t={(fs + k * 20) % 60} n={3} seed={k + 3} color="#E8ECEC" rise={4} spread={60} life={40} o={0.55} k={0.8} wind={-3} />
        ))}
        <Smoke x={1998 + tx} y={TY - 850} t={fs - train} n={8} seed={9} color="#F4F6F6" rise={5} spread={90} life={50} o={0.85} k={0.9} wind={-1} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Smoke key={`c${k}`} x={2420 + tx} y={TY - 820} t={fs - (train + 4 + k * 8)} n={4} seed={k + 20} color="#EEF0F0" rise={6} spread={120} life={40} o={0.8} k={1.2} wind={-6} />
        ))}
        <Smoke x={2100 + tx} y={TY - 120} t={fs - (train + 2)} n={10} seed={31} color="#F0F2F2" rise={1.2} spread={900} life={70} o={0.7} k={1.1} wind={-4} />
        {/* the steam the engine leaves behind, drifting over the platform */}
        <Smoke x={2150} y={TY - 300} t={fs - (train + 4)} n={12} seed={41} color="#F2F4F4" rise={1.6} spread={1000} life={90} o={0.6} k={1.5} wind={-7} />
        <Smoke x={2300} y={TY - 700} t={fs - (train + 10)} n={8} seed={43} color="#EEF0F0" rise={2.4} spread={700} life={80} o={0.5} k={1.6} wind={-9} />
      </g>
      {/* the nearest plane: an iron column with the station's sign, a luggage trolley */}
      <g transform={depthT(box, REF, 1.16)}>
        <rect x={110} y={-400} width={70} height={3800} fill="#2E3638" stroke={INK} strokeWidth={3} />
        <rect x={90} y={3320} width={110} height={80} fill="#2E3638" stroke={INK} strokeWidth={3} />
        {/* a porter's handcart loaded with trunks */}
        <g transform="translate(560,3220)">
          <path d="M-330,0 L330,0 L300,-30 L-300,-30 Z" fill="#5A3E2A" stroke={INK} strokeWidth={3} />
          <circle cx={-250} cy={20} r={56} fill="#2A2E2C" stroke={INK} strokeWidth={3} />
          <circle cx={250} cy={20} r={56} fill="#2A2E2C" stroke={INK} strokeWidth={3} />
          <rect x={-300} y={-250} width={300} height={220} rx={16} fill="#6A3A2A" stroke={INK} strokeWidth={3} />
          <rect x={-300} y={-190} width={300} height={16} fill="#3A2A1E" />
          <rect x={-170} y={-270} width={40} height={30} rx={6} fill="#B8963E" stroke={INK} strokeWidth={2} />
          <rect x={20} y={-210} width={260} height={180} rx={12} fill="#3A4A5A" stroke={INK} strokeWidth={3} />
          <rect x={60} y={-360} width={180} height={150} rx={10} fill="#8A6A44" stroke={INK} strokeWidth={3} />
          <path d="M120,-380 Q150,-420 180,-380" fill="none" stroke="#3A2A1E" strokeWidth={10} />
          <path d="M330,-10 L470,-330" stroke="#3A2A1E" strokeWidth={18} strokeLinecap="round" />
        </g>
        <g transform="translate(2150,3480)">
          <rect x={-420} y={-130} width={840} height={40} fill="#5A3E2A" stroke={INK} strokeWidth={3} />
          <circle cx={-300} cy={-50} r={50} fill="#2A2E2C" stroke={INK} strokeWidth={3} />
          <circle cx={300} cy={-50} r={50} fill="#2A2E2C" stroke={INK} strokeWidth={3} />
          <rect x={-380} y={-330} width={300} height={200} rx={14} fill="#6A3A2A" stroke={INK} strokeWidth={3} />
          <rect x={-380} y={-280} width={300} height={14} fill="#3A2A1E" />
          <rect x={-60} y={-290} width={240} height={160} rx={10} fill="#3A4A5A" stroke={INK} strokeWidth={3} />
          <rect x={200} y={-250} width={200} height={120} rx={10} fill="#8A6A44" stroke={INK} strokeWidth={3} />
          <path d="M-480,-120 L-620,-420" stroke="#3A2A1E" strokeWidth={16} strokeLinecap="round" />
        </g>
      </g>
      <rect x={-400} y={-400} width={3200} height={4200} fill="#C9D4D8" opacity={0.06} />
    </g>
  );
};

const camera = (f: number, cues: Record<string, number>): Box => {
  const crates = cueOr(cues, "crates", 17);
  const sent = cueOr(cues, "sent", 40);
  const sweden = cueOr(cues, "sweden", 53);
  const train = cueOr(cues, "train", 69);
  const luggage = cueOr(cues, "luggage", 87);
  const c3 = CRATES[3];
  const base = plan(f, [
    [0, [c3.x - 430, c3.y - 620, c3.x + 430, c3.y + 120], 0],
    [crates - 4, [300, 1700, 2100, 3100], 14],
    [sent - 6, [560, 1900, 1560, 2900], 10],
    [sweden - 3, [c3.x - 50 - 250, c3.y - 330, c3.x - 50 + 250, c3.y + 30], 7],
    [loadAt(cues, 3) - 1, [560, 1800, 1500, 2800], 8],
    [train - 5, [700, 1000, 2400, 3300], 10],
  ]);
  const pc = PANEL_X + trainX(f, cues);
  const follow: Box = [pc - 420, TY - 980, pc + 420, TY + 120];
  const end: Box = [400, 1500, 2000, 3100];
  let b = lerpBox(base, follow, ramp(f, luggage - 8, 8));
  b = lerpBox(b, end, ramp(f, luggage + 14, 16));
  return b;
};

export const station: TableauScene = { world: WORLD, ground: "#B9C6CA", camera, Art, paper: 0.05 };
