// Hero objects of an archive desk (shot "hero": one big object laid on the document or alone on the desk) and the
// horse-drawn carriage of the dioramas. Drawn in the period shots' world units; every object stays alive (a fuse that
// sparks, a glint that crosses the gold, wheels that turn). First drawn for the Alfred Nobel episode (005):
//   dynamite  cartridges of kieselguhr dynamite in plain paper wrappers (19th-century sticks were paper cartridges,
//             not the red tubes of cartoons), tied with twine, a lit fuse
//   revolver  a generic six-shot revolver of the 1890s (steel, walnut grip), no maker's marks
//   medal     a GENERIC gold medal in its case (laurel wreath, milled rim): never the protected design of a real medal
//   shares    a fanned stack of engraved share certificates (no company names)
// Carriage: a closed one-horse cab (fiacre) seen from the side, driver in a top hat, lamps lit at night.
import React from "react";
import { C, F, rand } from "../theme";

type HP = { kind: string; f: number; id: string };

const Twine: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => (
  <g>
    <path d={`M${x - 8},${y0} Q${x + 6},${(y0 + y1) / 2} ${x - 8},${y1}`} stroke="#8A6A3A" strokeWidth={14} fill="none" />
    <path d={`M${x + 8},${y0} Q${x - 6},${(y0 + y1) / 2} ${x + 8},${y1}`} stroke="#A9884E" strokeWidth={6} fill="none" opacity={0.8} />
  </g>
);

/** Sparks of a burning fuse at (x, y): a hot core and specks thrown on every frame (fire is never stepped). */
const Sparks: React.FC<{ x: number; y: number; f: number; seed: string }> = ({ x, y, f, seed }) => (
  <g>
    <circle cx={x} cy={y} r={46 + Math.sin(f / 2) * 6} fill="#FFD27A" opacity={0.28} />
    <circle cx={x} cy={y} r={16 + Math.sin(f * 1.7) * 3} fill="#FFF4D0" />
    {Array.from({ length: 14 }, (_, i) => {
      const a = rand(`${seed}a${i}${f}`) * Math.PI * 2;
      const d = 20 + rand(`${seed}d${i}${f}`) * 90;
      const sx = x + Math.cos(a) * d;
      const sy = y + Math.sin(a) * d - 10;
      return <line key={i} x1={x + Math.cos(a) * d * 0.55} y1={y + Math.sin(a) * d * 0.55 - 6} x2={sx} y2={sy} stroke={i % 3 ? "#FFE7A0" : "#FFFFFF"} strokeWidth={i % 4 ? 3 : 5} strokeLinecap="round" />;
    })}
    {/* a thread of smoke curling up from the fuse */}
    {[0, 1, 2].map((k) => {
      const t = (f / 50 + k / 3) % 1;
      return <circle key={k} cx={x + Math.sin(t * 6 + k) * 30 - t * 40} cy={y - 40 - t * 260} r={18 + t * 50} fill="#8C8A84" opacity={0.35 * (1 - t)} />;
    })}
  </g>
);

const Dynamite: React.FC<{ f: number; id: string }> = ({ f, id }) => {
  const sticks = [-176, -88, 0, 88, 176];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}stick`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8E7450" />
          <stop offset="0.35" stopColor="#D9C29A" />
          <stop offset="0.6" stopColor="#C8AE80" />
          <stop offset="1" stopColor="#7C6444" />
        </linearGradient>
      </defs>
      {sticks.map((x, i) => (
        <g key={x}>
          <rect x={x - 42} y={-230} width={84} height={460} rx={14} fill={`url(#${id}stick)`} stroke={C.ink} strokeWidth={3} />
          {/* crimped paper ends */}
          <path d={`M${x - 42},-214 ${Array.from({ length: 7 }, (_, k) => `L${x - 42 + k * 14},${k % 2 ? -236 : -214}`).join(" ")} L${x + 42},-214`} stroke={C.ink} strokeWidth={2} fill="#B89C6E" />
          <path d={`M${x - 42},214 ${Array.from({ length: 7 }, (_, k) => `L${x - 42 + k * 14},${k % 2 ? 236 : 214}`).join(" ")} L${x + 42},214`} stroke={C.ink} strokeWidth={2} fill="#B89C6E" />
          {/* the printed band of the wrapper */}
          <rect x={x - 42} y={-40} width={84} height={80} fill="#E9DDC2" opacity={0.85} />
          <text x={x} y={10} textAnchor="middle" fontFamily={F.display} fontSize={30} fill={C.ink} transform={`rotate(-90 ${x} 0)`} letterSpacing={2} opacity={i === 2 ? 1 : 0.85}>
            DYNAMITE
          </text>
        </g>
      ))}
      <Twine x={-120} y0={-250} y1={250} />
      <path d="M-230,-150 Q0,-120 230,-150 M-230,150 Q0,180 230,150" stroke="#8A6A3A" strokeWidth={14} fill="none" />
      {/* the fuse: out of the middle stick, a loop, the burning end */}
      <path d="M0,-236 Q-20,-330 60,-360 Q160,-390 150,-470" stroke="#3A2E22" strokeWidth={10} fill="none" strokeLinecap="round" />
      <Sparks x={150} y={-474} f={f} seed={`${id}fz`} />
    </g>
  );
};

const Revolver: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}steel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6E737A" />
        <stop offset="0.45" stopColor="#3A3E44" />
        <stop offset="1" stopColor="#1E2125" />
      </linearGradient>
      <linearGradient id={`${id}walnut`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7A4E2C" />
        <stop offset="1" stopColor="#3E2414" />
      </linearGradient>
    </defs>
    {/* barrel and ejector rod */}
    <rect x={-40} y={-118} width={330} height={44} rx={6} fill={`url(#${id}steel)`} stroke={C.ink} strokeWidth={3} />
    <rect x={-20} y={-74} width={250} height={18} rx={6} fill="#2A2D32" stroke={C.ink} strokeWidth={2} />
    <rect x={272} y={-132} width={16} height={16} fill="#2A2D32" />
    {/* frame and cylinder */}
    <path d="M-150,-128 L-40,-128 L-40,-34 L-120,-20 L-170,-60 Z" fill={`url(#${id}steel)`} stroke={C.ink} strokeWidth={3} />
    <rect x={-128} y={-124} width={96} height={100} rx={18} fill="#4A4E55" stroke={C.ink} strokeWidth={3} />
    {[-108, -80, -52].map((x) => <rect key={x} x={x} y={-116} width={14} height={84} rx={7} fill="#2A2D32" />)}
    {/* hammer, trigger guard, trigger */}
    <path d="M-160,-126 L-196,-170 L-178,-178 L-140,-134 Z" fill="#2A2D32" stroke={C.ink} strokeWidth={2} />
    <path d="M-130,-22 Q-120,40 -60,30 Q-40,0 -60,-24" stroke="#2A2D32" strokeWidth={12} fill="none" />
    <path d="M-100,-24 Q-96,6 -82,18" stroke="#1A1C20" strokeWidth={9} fill="none" strokeLinecap="round" />
    {/* walnut grip */}
    <path d="M-168,-64 L-120,-24 Q-150,80 -200,170 Q-250,190 -276,150 Q-240,40 -168,-64 Z" fill={`url(#${id}walnut)`} stroke={C.ink} strokeWidth={3} />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-236 + i * 14} y1={120 - i * 26} x2={-176 + i * 10} y2={20 - i * 22} stroke="#2A160A" strokeWidth={2} opacity={0.5} />)}
    <circle cx={-190} cy={60} r={8} fill="#B8B2A4" />
    {/* a cold highlight along the barrel */}
    <rect x={-30} y={-112} width={300} height={6} rx={3} fill="#C9CED4" opacity={0.6} />
  </g>
);

const Medal: React.FC<{ f: number; id: string }> = ({ f, id }) => {
  const glint = ((f % 90) / 90) * 900 - 450;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}gold`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="0.35" stopColor="#E8C75A" />
          <stop offset="0.7" stopColor={C.gold} />
          <stop offset="1" stopColor="#7E5E14" />
        </radialGradient>
        <linearGradient id={`${id}glint`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}disc`}>
          <circle r={232} />
        </clipPath>
      </defs>
      {/* the open case: navy velvet, a satin lid behind */}
      <rect x={-330} y={-560} width={660} height={300} rx={30} fill="#EDE3CC" stroke="#1B2340" strokeWidth={10} />
      <rect x={-300} y={-530} width={600} height={240} rx={20} fill="#F6EFDD" />
      <rect x={-330} y={-300} width={660} height={620} rx={34} fill="#1B2340" stroke="#0E1326" strokeWidth={8} />
      <rect x={-300} y={-270} width={600} height={560} rx={24} fill="#243056" />
      <circle r={262} fill="#141B33" />
      {/* the medal */}
      <circle r={248} fill="#6E5216" />
      <circle r={240} fill={`url(#${id}gold)`} stroke="#7E5E14" strokeWidth={4} />
      {Array.from({ length: 120 }, (_, i) => (
        <line key={i} x1={0} y1={-232} x2={0} y2={-240} stroke="#8C6A1F" strokeWidth={2} transform={`rotate(${i * 3})`} />
      ))}
      <circle r={200} fill="none" stroke="#9C7A24" strokeWidth={5} />
      {/* laurel wreath: two branches of leaves meeting at the top */}
      {[-1, 1].map((side) =>
        Array.from({ length: 11 }, (_, i) => {
          const a = (side * (200 - i * 16) * Math.PI) / 180;
          const r = 168;
          const x = Math.sin(a) * r;
          const y = Math.cos(a) * r;
          const rot = (Math.atan2(y, x) * 180) / Math.PI + 90 * side;
          return <ellipse key={`${side}${i}`} cx={x} cy={y} rx={13} ry={30} fill="#B8902C" stroke="#7E5E14" strokeWidth={2} transform={`rotate(${rot} ${x} ${y})`} />;
        }),
      )}
      <circle r={118} fill="none" stroke="#A8862C" strokeWidth={3} opacity={0.8} />
      <circle r={110} fill="#E2BE52" opacity={0.35} />
      <g clipPath={`url(#${id}disc)`}>
        <rect x={glint - 70} y={-300} width={140} height={600} fill={`url(#${id}glint)`} transform="rotate(24)" />
      </g>
      {/* blue and gold ribbon of 1901 laid beside it */}
      <path d="M-300,250 Q-200,200 -120,236 L-100,276 Q-200,250 -296,300 Z" fill="#2E4F8C" />
      <path d="M-300,262 Q-200,214 -116,250" stroke={C.gold} strokeWidth={6} fill="none" />
    </g>
  );
};

const Shares: React.FC = () => (
  <g>
    {[-14, -6, 4].map((r, i) => (
      <g key={r} transform={`rotate(${r}) translate(${i * 30 - 30} ${i * -16})`}>
        <rect x={-300} y={-200} width={600} height={400} fill="#EEE5CC" stroke="#5C4E34" strokeWidth={3} />
        <rect x={-280} y={-180} width={560} height={360} fill="none" stroke="#5C4E34" strokeWidth={6} strokeDasharray="2 6" />
        <rect x={-262} y={-162} width={524} height={324} fill="none" stroke="#5C4E34" strokeWidth={2} />
        {i === 2 ? (
          <g>
            <text x={0} y={-90} textAnchor="middle" fontFamily={F.head} fontSize={46} letterSpacing={6} fill={C.ink}>
              SHARE
            </text>
            <circle cx={-170} cy={90} r={44} fill="none" stroke="#5C4E34" strokeWidth={4} />
            {Array.from({ length: 4 }, (_, k) => <rect key={k} x={-80} y={-40 + k * 34} width={300 - k * 40} height={8} fill={C.ink} opacity={0.35} />)}
          </g>
        ) : null}
      </g>
    ))}
  </g>
);

/** The hero object of a desk shot, centred on (0, 0), about 600 units wide. */
export const Hero: React.FC<HP> = ({ kind, f, id }) => {
  if (kind === "dynamite") return <Dynamite f={f} id={id} />;
  if (kind === "revolver") return <Revolver id={id} />;
  if (kind === "medal") return <Medal f={f} id={id} />;
  if (kind === "shares") return <Shares />;
  return null;
};

/** A closed one-horse cab (fiacre), side view, feet of the horse and wheels at y = 0, facing right; ~1500 long. */
export const Carriage: React.FC<{ f: number; fill: string; rim: string; night: boolean; moving: boolean }> = ({ f, fill, rim, night, moving }) => {
  const gait = moving ? f / 2.2 : 0;
  const legA = (k: number) => Math.sin(gait + k) * (moving ? 22 : 2);
  const bob = moving ? Math.abs(Math.sin(gait)) * -8 : 0;
  const spoke = moving ? f * 9 : 0;
  const wheel = (cx: number, r: number) => (
    <g transform={`translate(${cx} ${-r})`}>
      <circle r={r} fill="none" stroke={fill} strokeWidth={16} />
      <g transform={`rotate(${spoke})`}>
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={0} x2={0} y2={-r} stroke={fill} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      </g>
      <circle r={r * 0.16} fill={fill} />
    </g>
  );
  const leg = (x: number, a: number) => (
    <path d={`M${x},-300 L${x + Math.sin((a * Math.PI) / 180) * 120},-170 L${x + Math.sin((a * 1.6 * Math.PI) / 180) * 140},-14`} stroke={fill} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );
  return (
    <g>
      {/* the horse */}
      <g transform={`translate(0 ${bob})`}>
        {leg(330, legA(0))}
        {leg(380, legA(Math.PI))}
        {leg(560, legA(Math.PI))}
        {leg(610, legA(0))}
        <path d="M300,-300 Q300,-420 420,-430 L580,-430 Q660,-420 660,-330 Q650,-270 600,-260 L360,-260 Q300,-262 300,-300 Z" fill={fill} />
        <path d="M600,-410 Q660,-520 700,-560 L760,-540 Q730,-470 680,-380 Z" fill={fill} />
        <path d="M690,-566 Q760,-600 800,-540 L790,-500 Q750,-512 712,-500 Z" fill={fill} />
        <path d="M300,-380 Q240,-360 250,-250" stroke={fill} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={`M300,-420 Q300,-430 ${night ? 600 : 300},-${night ? 432 : 420}`} stroke={rim} strokeWidth={4} opacity={0.5} fill="none" />
      </g>
      {/* shafts and harness */}
      <path d="M120,-330 L520,-360" stroke={fill} strokeWidth={12} />
      {/* the cab */}
      <path d="M-560,-140 L-560,-520 Q-560,-600 -470,-610 L40,-610 Q120,-600 120,-520 L120,-200 L60,-140 Z" fill={fill} />
      <rect x={-500} y={-560} width={220} height={190} rx={18} fill={night ? "#F3C46A" : "#58606A"} opacity={night ? 0.95 : 0.8} />
      <rect x={-500} y={-560} width={220} height={190} rx={18} fill="none" stroke={rim} strokeWidth={3} opacity={0.6} />
      <line x1={-240} y1={-560} x2={-240} y2={-200} stroke={rim} strokeWidth={4} opacity={0.5} />
      {/* driver on the box seat: top hat, whip */}
      <rect x={20} y={-700} width={130} height={30} fill={fill} />
      <path d="M50,-690 L60,-820 Q90,-850 120,-820 L130,-690 Z" fill={fill} />
      <circle cx={92} cy={-850} r={30} fill={fill} />
      <path d="M58,-872 L128,-872 L124,-950 L64,-950 Z M46,-872 L140,-872 L140,-862 L46,-862 Z" fill={fill} />
      <path d={`M130,-760 Q260,-900 ${340 + Math.sin(f / 5) * 20},${-960 + Math.cos(f / 5) * 10}`} stroke={fill} strokeWidth={5} fill="none" />
      {/* lamps */}
      {[-570, 130].map((x) => (
        <g key={x}>
          <rect x={x - 14} y={-470} width={28} height={44} fill={night ? "#FFE2A0" : "#8A8A80"} stroke={fill} strokeWidth={4} />
          {night ? <circle cx={x} cy={-448} r={90} fill="#FFD27A" opacity={0.25} /> : null}
        </g>
      ))}
      {wheel(-380, 210)}
      {wheel(20, 150)}
    </g>
  );
};
