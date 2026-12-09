// Period shots: the families of shots that are not the map, each built in depth (three planes at least):
//   desk      ARCHIVE DESK, the tactile close-up: the era's wall out of focus, a wooden desk lit by a candle / lamp /
//             daylight with its props, the document laid in front (torn edge, real shadow), highlighter, red-ink
//             strike, stamp and signature on the words of the voice, an out-of-focus object in the foreground.
//   diorama   PERIOD DIORAMA, the wide immersive shot: a street, an interior with a window, a print shop or a harbour
//             of the era, passers-by dressed for the period, weather (rain, fog, snow), day / dusk / night, 2.5D camera.
//   wall      NEWSPAPER / MONTAGE WALL: clippings, archive photos with white or torn borders, telegrams and notes
//             pinned one by one on the voice's impacts, the camera following the newest, a red thread between them.
// The map is the fourth family (Episode.tsx). Graphics move on the world's stutter (12 images/s), the camera is smooth.
// Everything is dressed by the episode's world (worlds.ts): its year, wall, desk, light, sky, ground, props, fonts.
import React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { C, EASE, F, clamp, rand, stepped, tone, type Layout } from "../theme";
import { world as currentWorld, worldYear, type World, type LightKind } from "../worlds";
import type { ShotDoc, ShotFigure, ShotOverlay, WallItem } from "../types";
import { IconArt } from "../components/icons";
import { BankerLamp, Candle, FitText, Fixing, H, Highlight, KitDefs, LightPool, Plane, Sheet, Signature, StampMark, Strike, Underline, camAt, jolt, type Box, type Cam } from "./kit";
import { Crowd, Person } from "./people";
import { Carriage, Hero } from "./heroes";
import { hallPlace, worksPlace, type PlaceDraw } from "./places";

// u: size of the paper things (documents, props, wall pieces) - 1 in 9:16, larger in 16:9 where the world is wider
type SP = { o: ShotOverlay; f: number; fs: number; len: number; W: number; box: Box; id: string; cam: Cam; e: World; year: number; u: number };

// a newspaper is printed like a newspaper whatever the era of the episode: serif body, condensed headline
const NEWS = "'Old Standard TT', 'Libre Caslon Text', serif";
const HEADLINE = "Anton, 'Bebas Neue', Impact, sans-serif";

const asList = (v: number | number[] | undefined): number[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

// ================================================================================================ ARCHIVE DESK
const DESK_WOOD: [number, string][] = [
  [1880, "#4A2214"], // mahogany
  [1925, "#6B4426"], // oak
  [1955, "#3E2A1C"], // dark oak
  [1990, "#7A4A28"], // teak
  [9999, "#B9B1A2"], // laminate
];
const deskWood = (year: number) => DESK_WOOD.find(([y]) => year < y)?.[1] ?? "#6B4426";

const WallBack: React.FC<{ kind: string; W: number; h: number; id: string; year: number; f: number; color?: string }> = ({ kind, W, h, id, year, f, color }) => {
  const panels = Math.max(3, Math.round(W / 300));
  if (kind === "screens") {
    // a crisis room / trading floor / newsroom: a wall of glowing screens in the half-dark, out of focus
    const cols = Math.max(3, Math.round(W / 330));
    const sw = (W + 200) / cols;
    return (
      <g>
        <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={color ?? "#1A2430"} />
        {Array.from({ length: cols * 2 }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const x = -100 + c * sw + 14;
          const y = h * 0.08 + r * h * 0.36;
          const w = sw - 28;
          const hh = h * 0.32;
          const kindOf = Math.floor(rand(`${id}scr${i}`) * 4);
          const alert = kindOf === 3 && Math.floor(f / 20) % 2 === 0;
          return (
            <g key={i}>
              <rect x={x - 6} y={y - 6} width={w + 12} height={hh + 12} fill="#0A0E13" />
              <rect x={x} y={y} width={w} height={hh} fill={kindOf === 3 ? "#3A1418" : "#0F2A3A"} />
              {kindOf === 0 ? (
                <path d={`M${x + w * 0.1},${y + hh * 0.5} q${w * 0.15},${-hh * 0.3} ${w * 0.3},${-hh * 0.05} t${w * 0.25},${hh * 0.1} l${w * 0.15},${hh * 0.25} l${-w * 0.5},${hh * 0.15} z`} fill="#3E8FB0" opacity={0.7} />
              ) : kindOf === 1 ? (
                <polyline points={Array.from({ length: 9 }, (_, k) => `${x + (w * (k + 0.5)) / 9},${y + hh * (0.75 - 0.5 * rand(`${id}pt${i}-${k}`))}`).join(" ")} fill="none" stroke="#F0A020" strokeWidth={6} />
              ) : kindOf === 2 ? (
                Array.from({ length: 5 }, (_, k) => <rect key={k} x={x + w * 0.1} y={y + hh * (0.15 + k * 0.15)} width={w * (0.4 + 0.4 * rand(`${id}ln${i}-${k}`))} height={hh * 0.06} fill="#9FC7D9" opacity={0.6} />)
              ) : (
                <rect x={x + w * 0.1} y={y + hh * 0.4} width={w * 0.8} height={hh * 0.2} fill="#E5383B" opacity={alert ? 0.9 : 0.4} />
              )}
              <rect x={x} y={y} width={w} height={hh} fill="#7FD6FF" opacity={0.06 + 0.03 * Math.sin(f / 9 + i)} />
            </g>
          );
        })}
      </g>
    );
  }
  if (kind === "concrete") {
    // a bare institutional wall: concrete or painted block, a strip light, a clock, a filing cabinet's edge
    return (
      <g>
        <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={color ?? "#8A8C86"} />
        <rect x={-300} y={-300} width={W + 600} height={h + 300} filter={`url(#${id}blotch)`} opacity={0.55} />
        {Array.from({ length: Math.round(h / 90) + 4 }, (_, i) => <line key={i} x1={-300} x2={W + 300} y1={-300 + i * 90} y2={-300 + i * 90} stroke="#000" strokeWidth={3} opacity={0.12} />)}
        <rect x={W * 0.2} y={h * 0.06} width={W * 0.6} height={22} rx={8} fill="#EEF6F2" opacity={0.85} />
        <g transform={`translate(${W * 0.8} ${h * 0.32})`}>
          <circle r={70} fill="#F2F1EA" stroke="#2A2A2A" strokeWidth={10} />
          <line x1={0} y1={0} x2={0} y2={-48} stroke="#1A1A1A" strokeWidth={6} transform={`rotate(${f * 0.2})`} />
          <line x1={0} y1={0} x2={30} y2={0} stroke="#1A1A1A" strokeWidth={7} />
        </g>
        <rect x={-60} y={h * 0.3} width={W * 0.16} height={h} fill="#4E5650" />
        {[0.42, 0.62, 0.82].map((p) => <rect key={p} x={-30} y={h * p} width={W * 0.1} height={12} fill="#2A2F2C" />)}
      </g>
    );
  }
  if (kind === "boiserie" || kind === "panel") {
    const base = kind === "boiserie" ? "#4A2E1E" : "#8A5A32";
    return (
      <g>
        <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={base} />
        <rect x={-300} y={-300} width={W + 600} height={h + 300} filter={`url(#${id}wood)`} opacity={0.6} />
        {kind === "boiserie"
          ? Array.from({ length: panels + 2 }, (_, i) => {
              const pw = (W + 200) / panels;
              const x = -100 + i * pw;
              return (
                <g key={i}>
                  <rect x={x + 26} y={h * 0.12} width={pw - 52} height={h * 0.7} fill="none" stroke="#2A170D" strokeWidth={10} />
                  <rect x={x + 34} y={h * 0.12 + 8} width={pw - 68} height={h * 0.7 - 16} fill="none" stroke="#7A5236" strokeWidth={3} opacity={0.7} />
                </g>
              );
            })
          : Array.from({ length: Math.round(W / 70) + 6 }, (_, i) => <line key={i} x1={-150 + i * 70} x2={-150 + i * 70} y1={-300} y2={h} stroke="#4E3018" strokeWidth={5} opacity={0.6} />)}
        {/* a framed picture and, in the 1960s, a sunburst clock: out of focus, they say "a room" */}
        {kind === "boiserie" ? (
          <g transform={`translate(${W * 0.3} ${h * 0.28})`}>
            <rect x={-130} y={-90} width={260} height={180} fill="#2A2018" stroke="#9C7A3C" strokeWidth={16} />
            <path d="M-110,60 L-40,-10 L10,30 L60,-30 L110,60 Z" fill="#4A4232" opacity={0.8} />
          </g>
        ) : (
          <g transform={`translate(${W * 0.72} ${h * 0.3})`}>
            {Array.from({ length: 16 }, (_, i) => (
              <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 8) * 110} y2={Math.sin((i * Math.PI) / 8) * 110} stroke="#C9A04A" strokeWidth={6} />
            ))}
            <circle r={52} fill="#F1E9D6" stroke="#C9A04A" strokeWidth={6} />
            <line x1={0} y1={0} x2={0} y2={-38} stroke={C.ink} strokeWidth={5} transform={`rotate(${f * 0.2})`} />
          </g>
        )}
      </g>
    );
  }
  if (kind === "wallpaper") {
    return (
      <g>
        <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={`url(#${id}damask)`} />
        <rect x={-300} y={h * 0.72} width={W + 600} height={h * 0.3} fill="#3A2216" />
        <line x1={-300} x2={W + 300} y1={h * 0.72} y2={h * 0.72} stroke="#8C6A42" strokeWidth={10} />
        {/* gas sconce */}
        <g transform={`translate(${W * 0.78} ${h * 0.36})`}>
          <path d="M0,0 Q-40,10 -40,60" stroke="#9C7A3C" strokeWidth={10} fill="none" />
          <path d="M-62,60 L-18,60 L-26,0 L-54,0 Z" fill="#F7E3B0" opacity={0.85} />
        </g>
      </g>
    );
  }
  if (kind === "cork" || kind === "brick") {
    return (
      <g>
        <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={`url(#${id}${kind})`} />
        {[0.2, 0.5, 0.8].map((p, i) => (
          <rect key={p} x={W * p - 90} y={h * 0.2 + i * 40} width={180} height={230} fill="#EEE8DA" transform={`rotate(${(rand(`wb${i}`) - 0.5) * 12} ${W * p} ${h * 0.3})`} />
        ))}
      </g>
    );
  }
  // plaster (1940s): a grey wall, a map pinned up, a calendar, the edge of a blackout curtain
  return (
    <g>
      <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={color ?? "#8E8B82"} />
      <rect x={-300} y={-300} width={W + 600} height={h + 300} filter={`url(#${id}blotch)`} opacity={0.7} />
      <g transform={`translate(${W * 0.38} ${h * 0.34}) rotate(-2)`}>
        <rect x={-210} y={-140} width={420} height={280} fill="#D8D1BC" />
        <path d="M-180,-60 Q-120,-110 -40,-70 Q20,-30 80,-80 Q140,-110 180,-40 L170,60 Q100,110 20,80 Q-60,50 -120,100 L-180,60 Z" fill="#B7AE90" stroke="#5A5444" strokeWidth={3} />
      </g>
      <rect x={W * 0.76} y={h * 0.16} width={150} height={190} fill="#E4DDCB" />
      <rect x={W * 0.76} y={h * 0.16} width={150} height={44} fill="#9E2A2B" />
      <rect x={-40} y={-300} width={W * 0.12} height={h + 300} fill="#2A2A2A" opacity={year < 1950 ? 0.9 : 0} />
    </g>
  );
};

const Prop: React.FC<{ kind: string; x: number; y: number; f: number; id: string; s?: number; rot?: number }> = ({ kind, x, y, f, id, s = 1, rot = 0 }) => {
  const t = `translate(${x} ${y}) rotate(${rot}) scale(${s})`;
  const sh = `url(#${id}shadow)`;
  if (kind === "inkwell")
    return (
      <g transform={t} filter={sh}>
        <path d="M-60,0 L60,0 L50,-70 L-50,-70 Z" fill="#1E2A2C" stroke={C.ink} strokeWidth={2} />
        <rect x={-22} y={-96} width={44} height={28} fill="#2A3A3C" stroke={C.ink} strokeWidth={2} />
        <path d="M-40,-60 L-30,-10" stroke="#9FB6B8" strokeWidth={6} opacity={0.5} />
        <path d="M6,-100 Q40,-260 120,-330 Q70,-230 18,-98 Z" fill="#EDE6D6" stroke={C.ink} strokeWidth={2} />
        <path d="M12,-100 Q50,-220 110,-320" stroke={C.ink} strokeWidth={1.5} fill="none" />
      </g>
    );
  if (kind === "quill")
    return (
      <g transform={t} filter={sh}>
        <path d="M-150,10 Q0,-40 160,-30 Q10,-10 -150,10 Z" fill="#EFE8D8" stroke={C.ink} strokeWidth={2} />
        <path d="M-150,10 L160,-30" stroke={C.ink} strokeWidth={1.5} />
      </g>
    );
  if (kind === "watch")
    return (
      <g transform={t} filter={sh}>
        <path d="M0,-70 Q-60,-150 -10,-210 Q40,-250 90,-200" stroke="#B08A3A" strokeWidth={5} fill="none" strokeDasharray="10 4" />
        <circle r={70} fill="#C9A04A" stroke={C.ink} strokeWidth={3} />
        <circle r={56} fill="#F4EEDC" stroke={C.ink} strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={0} y1={-46} x2={0} y2={-52} stroke={C.ink} strokeWidth={3} transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={0} y2={-40} stroke={C.ink} strokeWidth={3} transform={`rotate(${f * 6})`} />
        <line x1={0} y1={0} x2={0} y2={-28} stroke={C.ink} strokeWidth={4} transform="rotate(130)" />
      </g>
    );
  if (kind === "spectacles")
    return (
      <g transform={t} filter={sh}>
        <circle cx={-50} r={42} fill="#DDE6E6" fillOpacity={0.25} stroke="#7A5A2A" strokeWidth={6} />
        <circle cx={50} r={42} fill="#DDE6E6" fillOpacity={0.25} stroke="#7A5A2A" strokeWidth={6} />
        <path d="M-10,-6 Q0,-18 10,-6 M-92,0 L-160,-30 M92,0 L160,-30" stroke="#7A5A2A" strokeWidth={5} fill="none" />
      </g>
    );
  if (kind === "pen")
    return (
      <g transform={t} filter={sh}>
        <rect x={-150} y={-12} width={240} height={24} rx={12} fill="#1E1E22" />
        <rect x={60} y={-13} width={14} height={26} fill="#C9A04A" />
        <path d="M90,-10 L150,0 L90,10 Z" fill="#C9A04A" stroke={C.ink} strokeWidth={2} />
      </g>
    );
  if (kind === "telegram")
    return (
      <g transform={t} filter={sh}>
        <rect x={-110} y={-70} width={220} height={140} fill="#E9D58A" />
        <path d="M-110,-70 L0,10 L110,-70" stroke="#A98A3A" strokeWidth={3} fill="none" />
      </g>
    );
  if (kind === "typewriter")
    return (
      <g transform={t} filter={sh}>
        <path d="M-260,0 L260,0 L230,-170 L-230,-170 Z" fill="#26292C" stroke={C.ink} strokeWidth={3} />
        <rect x={-280} y={-230} width={560} height={50} rx={22} fill="#1A1C1E" />
        <rect x={-220} y={-290} width={440} height={70} fill="#EEE8D8" />
        {[0, 1, 2].map((r) =>
          Array.from({ length: 10 - r }, (_, i) => <circle key={`${r}${i}`} cx={-200 + r * 20 + i * 44} cy={-120 + r * 40} r={15} fill="#E9E2D0" stroke={C.ink} strokeWidth={2} />),
        )}
      </g>
    );
  if (kind === "cigarette") {
    const wisps = [0, 1, 2].map((i) => {
      const k = (f / 30 + i / 3) % 1;
      return <path key={i} d={`M0,-30 Q${Math.sin(k * 8 + i) * 30},${-90 - k * 120} ${Math.sin(k * 5 + i) * 50},${-200 - k * 160}`} stroke="#DDD8CC" strokeWidth={8 + k * 16} opacity={0.35 * (1 - k)} fill="none" filter={`url(#${id}soft)`} />;
    });
    return (
      <g transform={t}>
        <g filter={sh}>
          <ellipse rx={90} ry={34} fill="#5A5E62" stroke={C.ink} strokeWidth={2} />
          <ellipse rx={64} ry={22} fill="#2E3236" />
          <rect x={-10} y={-40} width={110} height={14} rx={6} fill="#EEE8DA" transform="rotate(-12)" />
        </g>
        {wisps}
      </g>
    );
  }
  if (kind === "phone")
    return (
      <g transform={t} filter={sh}>
        <path d="M-120,40 L120,40 L90,-80 L-90,-80 Z" fill="#2B2B2E" stroke={C.ink} strokeWidth={2} />
        <rect x={-150} y={-130} width={300} height={56} rx={28} fill="#1E1E20" />
        <circle cx={0} cy={-10} r={58} fill="#E9E4D8" stroke={C.ink} strokeWidth={2} />
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={Math.cos((i / 10) * Math.PI * 1.6 + 0.8) * 40} cy={-10 + Math.sin((i / 10) * Math.PI * 1.6 + 0.8) * 40} r={8} fill="#2B2B2E" />
        ))}
      </g>
    );
  if (kind === "reel")
    return (
      <g transform={t} filter={sh}>
        <circle r={100} fill="#3A3A3E" stroke={C.ink} strokeWidth={3} />
        <circle r={86} fill="#5A4636" />
        <g transform={`rotate(${f * 1.5})`}>
          {[0, 120, 240].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 50} cy={Math.sin((a * Math.PI) / 180) * 50} r={20} fill="#2A2A2C" />
          ))}
        </g>
        <circle r={14} fill="#C8C4BA" />
      </g>
    );
  if (kind === "coffee")
    return (
      <g transform={t}>
        <ellipse cx={-120} cy={60} rx={70} ry={40} fill="none" stroke="#6A4628" strokeWidth={6} opacity={0.35} />
        <g filter={sh}>
          <ellipse rx={95} ry={40} fill="#EEE8DC" stroke={C.ink} strokeWidth={2} />
          <ellipse cy={-8} rx={62} ry={26} fill="#F6F2EA" stroke={C.ink} strokeWidth={2} />
          <ellipse cy={-10} rx={50} ry={20} fill="#4A2E1A" />
          <path d="M60,-10 Q100,-10 92,20" stroke="#EEE8DC" strokeWidth={14} fill="none" />
        </g>
      </g>
    );
  if (kind === "phone_modern")
    return (
      <g transform={t} filter={sh}>
        <rect x={-70} y={-140} width={140} height={280} rx={22} fill="#18191B" />
        <rect x={-62} y={-130} width={124} height={260} rx={16} fill="#25272B" />
      </g>
    );
  if (kind === "folder")
    return (
      <g transform={t} filter={sh}>
        <path d="M-300,-380 L-80,-380 L-50,-410 L120,-410 L150,-380 L300,-380 L300,380 L-300,380 Z" fill="#D2B06C" stroke="#8C6A2A" strokeWidth={3} />
      </g>
    );
  return null;
};

/** A mark on a line of a document: the highlighter (behind the text) or an ink underline in the doc's mark colour. */
const markOf = (d: ShotDoc, k: number, x: number, ly: number, tw: number, size: number, fs: number, seed: string): React.ReactNode =>
  d.markAt === undefined ? null : d.markStyle === "underline" ? (
    <Underline key={`u${seed}`} x={x} y={ly + size * 0.24} w={tw} f={fs} at={d.markAt + k * 6} seed={seed} color={tone(d.markColor, "red")} width={Math.max(5, size * 0.15)} />
  ) : (
    <Highlight key={`h${seed}`} x={x} y={ly - size * 0.95} w={tw} h={size * 1.25} f={fs} at={d.markAt + k * 4} seed={seed} />
  );

/** The stamp of a document: at `stampPos` (fractions of the sheet) or the look's default spot, never past its edges. */
const DocStamp: React.FC<{ d: ShotDoc; w: number; h: number; x: number; y: number; fs: number; id: string }> = ({ d, w, h, x, y, fs, id }) => {
  if (!d.stamp || d.stampAt === undefined) return null;
  const half = (d.stamp.length * 70 * 0.56 + 56) / 2;
  const px = d.stampPos ? d.stampPos[0] * w : x;
  const py = d.stampPos ? d.stampPos[1] * h : y;
  return <StampMark text={d.stamp} x={Math.max(half + 12, Math.min(w - half - 12, px))} y={py} f={fs} at={d.stampAt} id={id} color={d.stampColor ? tone(d.stampColor, "red") : undefined} />;
};

/** A scan or photograph of the real document (public domain, credited in facts.json), on a mat like an archive print. */
const ScanDoc: React.FC<{ d: ShotDoc; fs: number; id: string; w: number }> = ({ d, fs, id, w }) => {
  const m = 26;
  const iw = w - 2 * m;
  const ih = iw * (d.ratio ?? 1.3);
  const h = ih + 2 * m + 44;
  const [cx, cy, cw, ch] = d.crop ?? [0, 0, 1, 1];
  const b = d.box;
  return (
    <g>
      <g filter={`url(#${id}shadow)`}>
        <rect width={w} height={h} fill="#F4F0E6" />
      </g>
      <rect width={w} height={h} filter={`url(#${id}fibre)`} opacity={0.25} />
      <svg x={m} y={m} width={iw} height={ih} viewBox={`${cx} ${cy} ${cw} ${ch}`} preserveAspectRatio="none">
        <image href={staticFile(d.src ?? "")} x={0} y={0} width={1} height={1} preserveAspectRatio="none" />
      </svg>
      <rect x={m} y={m} width={iw} height={ih} fill="none" stroke="#5C4E34" strokeWidth={2} opacity={0.5} />
      {b && d.markAt !== undefined
        ? d.markStyle === "underline"
          ? <Underline x={m + b[0] * iw} y={m + (b[1] + b[3]) * ih} w={b[2] * iw} f={fs} at={d.markAt} seed={`${id}sb`} color={tone(d.markColor, "red")} width={8} />
          : <Highlight x={m + b[0] * iw} y={m + b[1] * ih} w={b[2] * iw} h={b[3] * ih} f={fs} at={d.markAt} seed={`${id}sb`} />
        : null}
      {d.label !== false ? (
        <text x={m} y={h - 16} fontFamily={F.tag} fontSize={20} letterSpacing={3} fill={C.inkSoft} opacity={0.8}>
          {d.label ?? "ARCHIVE"}
        </text>
      ) : null}
      <DocStamp d={d} w={w} h={h} x={w - 200} y={h - 150} fs={fs} id={id} />
    </g>
  );
};

/** A 19th-century newspaper page set in small type: masthead, date between rules, a section, the body (no photo). */
const ColumnDoc: React.FC<{ d: ShotDoc; fs: number; id: string; w: number }> = ({ d, fs, id, w }) => {
  const pad = 50;
  const size = 40;
  const lh = size * 1.42;
  const lines = d.lines ?? [];
  const maxW = w - pad * 2;
  const mastH = 122;
  const dateH = 58;
  const secH = d.section ? 66 : 0;
  const fillTop = d.section ? 0 : 1; // the body starts high: the quoted lines stay above the captions
  const fillBottom = 3;
  const h = pad + mastH + dateH + secH + (fillTop + lines.length + fillBottom) * lh + 60;
  const marks = new Set(asList(d.mark));
  const strikes = new Set(asList(d.strike));
  const bars = (y0: number, n: number, seed: string) =>
    Array.from({ length: n }, (_, k) => (
      <rect key={`${seed}${k}`} x={pad} y={y0 + k * lh + size * 0.45} width={k === n - 1 && seed === "b" ? maxW * 0.55 : maxW * (0.94 + rand(`${id}${seed}${k}`) * 0.06)} height={13} fill={C.ink} opacity={0.26} />
    ));
  let y = pad;
  const out: React.ReactNode[] = [];
  out.push(<FitText key="mast" x={w / 2} y={y + 86} text={(d.paper ?? "LATE EDITION").toUpperCase()} size={98} max={maxW} font={F.head} anchor="middle" ratio={0.68} weight={700} spacing={4} />);
  y += mastH;
  out.push(<path key="r1" d={`M${pad},${y - 14} H${w - pad} M${pad},${y - 6} H${w - pad}`} stroke={C.ink} strokeWidth={3} />);
  if (d.head) out.push(<FitText key="date" x={w / 2} y={y + 36} text={d.head} size={28} max={maxW} font={NEWS} anchor="middle" italic spacing={2} fill={C.ink} />);
  out.push(<path key="r2" d={`M${pad},${y + dateH - 8} H${w - pad}`} stroke={C.ink} strokeWidth={2} />);
  y += dateH;
  if (d.section) {
    out.push(<FitText key="sec" x={w / 2} y={y + 44} text={d.section.toUpperCase()} size={32} max={maxW - 160} font={NEWS} anchor="middle" spacing={8} weight={700} />);
    out.push(<path key="sr" d={`M${pad + 20},${y + 33} H${pad + 70} M${w - pad - 70},${y + 33} H${w - pad - 20}`} stroke={C.ink} strokeWidth={2} />);
    y += secH;
  }
  out.push(<g key="ft">{bars(y, fillTop, "t")}</g>);
  y += fillTop * lh;
  lines.forEach((ln, i) => {
    const ly = y + i * lh + size;
    if (fs < 4 + i * 3) return;
    const tw = Math.min(maxW, ln.length * size * 0.46);
    if (marks.has(i) && d.markStyle !== "underline") out.push(markOf(d, [...marks].indexOf(i), pad, ly, tw, size, fs, `${id}m${i}`));
    out.push(<FitText key={`t${i}`} x={pad} y={ly} text={ln} size={size} max={maxW} font={F.doc} ratio={0.46} />);
    if (marks.has(i) && d.markStyle === "underline") out.push(markOf(d, [...marks].indexOf(i), pad, ly, tw, size, fs, `${id}m${i}`));
    if (strikes.has(i) && d.strikeAt !== undefined) out.push(<Strike key={`k${i}`} x={pad} y={ly - size * 0.35} w={tw} f={fs} at={d.strikeAt} seed={`${id}k${i}`} />);
  });
  y += lines.length * lh;
  out.push(<g key="fb">{bars(y, fillBottom, "b")}</g>);
  const label = d.label === false ? null : (d.label ?? "RECONSTITUTION");
  return (
    <g>
      <g filter={`url(#${id}shadow)`}>
        <Sheet w={w} h={h} fill="#ECE3CE" id={id} seed={`${id}col`} tear={d.torn === false ? "none" : "bottom"} />
      </g>
      {out}
      {label ? (
        <text x={pad} y={h - 22} fontFamily={F.tag} fontSize={20} letterSpacing={3} fill={C.inkSoft} opacity={0.75}>
          {label}
        </text>
      ) : null}
      <DocStamp d={d} w={w} h={h} x={w - 210} y={h - 160} fs={fs} id={id} />
    </g>
  );
};

/** An engraved share or bond on top of a small pile of them: guilloche border, corner rosettes, a seal. */
const CertificateDoc: React.FC<{ d: ShotDoc; fs: number; id: string; w: number }> = ({ d, fs, id, w }) => {
  const h = w * 0.7;
  const rosette = (x: number, y: number) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={0} cy={-16} rx={6} ry={16} fill="none" stroke="#5C4E34" strokeWidth={2} transform={`rotate(${i * 30})`} />)}
      <circle r={6} fill="#5C4E34" />
    </g>
  );
  const lines = d.lines ?? [];
  return (
    <g>
      {[-8, -3].map((r, i) => (
        <g key={r} transform={`rotate(${r} ${w / 2} ${h / 2}) translate(${-26 + i * 14} ${-18 + i * 8})`} filter={`url(#${id}shadow)`}>
          <rect width={w} height={h} fill={i ? "#E9DFC4" : "#E2D7BA"} stroke="#5C4E34" strokeWidth={3} />
        </g>
      ))}
      <g filter={`url(#${id}shadow)`}>
        <rect width={w} height={h} fill="#EFE7D0" stroke="#5C4E34" strokeWidth={3} />
      </g>
      <rect width={w} height={h} filter={`url(#${id}fibre)`} opacity={0.3} />
      <rect x={18} y={18} width={w - 36} height={h - 36} fill="none" stroke="#5C4E34" strokeWidth={7} strokeDasharray="2 7" />
      <rect x={36} y={36} width={w - 72} height={h - 72} fill="none" stroke="#5C4E34" strokeWidth={2} />
      {[
        [56, 56],
        [w - 56, 56],
        [56, h - 56],
        [w - 56, h - 56],
      ].map(([x, y]) => rosette(x, y))}
      <FitText x={w / 2} y={128} text={(d.title ?? "SHARE").toUpperCase()} size={58} max={w - 220} font={F.head} anchor="middle" spacing={8} weight={700} />
      {d.head ? <FitText x={w / 2} y={176} text={d.head} size={26} max={w - 220} font={F.tag} anchor="middle" fill={C.inkSoft} /> : null}
      {lines.length
        ? lines.map((ln, i) => <FitText key={i} x={w / 2} y={236 + i * 48} text={ln} size={34} max={w - 200} font={F.doc} anchor="middle" />)
        : Array.from({ length: 4 }, (_, i) => <rect key={i} x={w * 0.22} y={214 + i * 40} width={w * (0.56 - i * 0.06)} height={10} fill={C.ink} opacity={0.3} />)}
      <g transform={`translate(${w * 0.2} ${h - 120})`}>
        <circle r={58} fill="none" stroke="#5C4E34" strokeWidth={4} />
        {Array.from({ length: 24 }, (_, i) => <line key={i} x1={0} y1={-42} x2={0} y2={-52} stroke="#5C4E34" strokeWidth={2} transform={`rotate(${i * 15})`} />)}
      </g>
      {d.sign ? <Signature text={d.sign} x={w * 0.52} y={h - 90} f={fs} at={d.signAt ?? 12} size={44} /> : null}
      {d.label !== false ? (
        <text x={60} y={h - 14} fontFamily={F.tag} fontSize={18} letterSpacing={3} fill={C.inkSoft} opacity={0.75}>
          {d.label ?? "RECONSTITUTION"}
        </text>
      ) : null}
      <DocStamp d={d} w={w} h={h} x={w * 0.74} y={h - 150} fs={fs} id={id} />
    </g>
  );
};

/** Illegible handwriting: the shape of a written line without its words (a letter shown, not quoted). */
const Scribble: React.FC<{ x: number; y: number; w: number; seed: string; size: number }> = ({ x, y, w, seed, size }) => {
  let d = `M${x},${y}`;
  let cx = x;
  let i = 0;
  while (cx < x + w) {
    const word = 40 + rand(`${seed}w${i}`) * 110;
    const end = Math.min(x + w, cx + word);
    d += ` M${cx},${y}`;
    for (let px = cx; px < end; px += 9) {
      const up = rand(`${seed}u${i}${px}`) > 0.82 ? size * 0.55 : size * 0.22;
      d += ` Q${px + 3},${y - up} ${px + 5},${y} T${px + 9},${y + (rand(`${seed}d${i}${px}`) > 0.9 ? size * 0.3 : 0)}`;
    }
    cx = end + 22;
    i++;
  }
  return <path d={d} stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.82} />;
};

/** The document of an archive desk: letter, telegram, newspaper, ledger, report or file; or a newspaper column,
 *  a share certificate, or a scan of the real document (`src`). */
const DeskDoc: React.FC<{ d: ShotDoc; f: number; fs: number; id: string; w: number; year: number }> = ({ d, f, fs, id, w, year }) => {
  if (d.src) return <ScanDoc d={d} fs={fs} id={id} w={w} />;
  if (d.look === "column") return <ColumnDoc d={d} fs={fs} id={id} w={w} />;
  if (d.look === "certificate") return <CertificateDoc d={d} fs={fs} id={id} w={w} />;
  const look = d.look ?? "letter";
  const lines = d.lines ?? [];
  const size = look === "newspaper" ? 32 : look === "letter" ? 38 : 37;
  const lh = size * 1.55;
  const pad = 56;
  const headH = d.head ? 52 : 0;
  const titleH = d.title ? (look === "newspaper" ? 150 : 96) : 0;
  const mastH = look === "newspaper" || look === "telegram" ? 96 : 0;
  const photoH = look === "newspaper" ? 220 : 0;
  const signH = d.sign ? 110 : 30;
  const scribbles = d.scribble ?? 0;
  const h = pad + mastH + headH + titleH + photoH + (lines.length + scribbles) * lh + signH + pad;
  const fill = look === "telegram" ? "#EAD99A" : look === "newspaper" ? "#E6E0CC" : look === "report" || look === "file" ? "#F1EEE4" : "#F2E8CF";
  const font = look === "newspaper" ? NEWS : F.doc;
  const marks = new Set(asList(d.mark));
  const strikes = new Set(asList(d.strike));
  const maxW = w - pad * 2;
  let y = pad;
  const out: React.ReactNode[] = [];
  if (look === "newspaper") {
    out.push(<FitText key="mast" x={w / 2} y={y + 64} text={(d.paper ?? "LATE EDITION").toUpperCase()} size={70} max={maxW} font={NEWS} anchor="middle" ratio={0.62} weight={700} />);
    out.push(<path key="rule" d={`M${pad},${y + 86} H${w - pad} M${pad},${y + 94} H${w - pad}`} stroke={C.ink} strokeWidth={3} />);
    y += mastH;
  } else if (look === "telegram") {
    out.push(<rect key="band" x={0} y={y - 20} width={w} height={70} fill="#C9A440" opacity={0.6} />);
    out.push(<FitText key="tg" x={w / 2} y={y + 32} text={year < 1920 ? "TELEGRAPH" : "TELEGRAM"} size={48} max={maxW} font={F.display} anchor="middle" spacing={8} ratio={0.6} />);
    y += mastH;
  }
  if (d.head && look !== "newspaper") {
    out.push(<FitText key="head" x={w - pad} y={y + 30} text={d.head} size={28} max={maxW} font={F.tag} anchor="end" italic={look === "letter"} fill={C.inkSoft} />);
    y += headH;
  }
  if (d.title) {
    if (look === "newspaper") {
      out.push(<FitText key="title" x={w / 2} y={y + 78} text={d.title.toUpperCase()} size={88} max={maxW} font={HEADLINE} anchor="middle" ratio={0.45} />);
      if (d.head) out.push(<FitText key="dateline" x={w / 2} y={y + 126} text={d.head} size={26} max={maxW} font={NEWS} anchor="middle" italic fill={C.inkSoft} />);
    } else {
      out.push(<FitText key="title" x={w / 2} y={y + 58} text={d.title} size={50} max={maxW} font={F.head} anchor="middle" ratio={0.5} />);
      if (look === "report" || look === "file") out.push(<line key="ul" x1={w / 2 - 160} x2={w / 2 + 160} y1={y + 74} y2={y + 74} stroke={C.ink} strokeWidth={3} />);
    }
    y += titleH;
  }
  if (look === "newspaper") {
    out.push(<rect key="ph0" x={pad} y={y} width={maxW} height={photoH - 30} fill="#B8B09C" />);
    out.push(
      <g key="phc" clipPath={`url(#${id}phclip)`}>
        <defs>
          <clipPath id={`${id}phclip`}>
            <rect x={pad} y={y} width={maxW} height={photoH - 30} />
          </clipPath>
        </defs>
        <g transform={`translate(${w / 2} ${y + photoH + 40}) scale(0.42)`}>
          <Crowd look={{ year, fill: "#2A2620", rim: "#B8B09C" }} f={0} seed={`${id}np`} walking={false} />
        </g>
      </g>,
    );
    out.push(<rect key="ph" x={pad} y={y} width={maxW} height={photoH - 30} fill={`url(#${id}halftone)`} opacity={0.45} />);
    out.push(<rect key="phb" x={pad} y={y} width={maxW} height={photoH - 30} fill="none" stroke={C.ink} strokeWidth={2} />);
    y += photoH;
  }
  if (look === "ledger") {
    out.push(<line key="m1" x1={pad + 30} x2={pad + 30} y1={y - 20} y2={y + lines.length * lh} stroke={C.red} strokeWidth={2} opacity={0.6} />);
    out.push(<line key="m2" x1={w - pad - 170} x2={w - pad - 170} y1={y - 20} y2={y + lines.length * lh} stroke={C.red} strokeWidth={2} opacity={0.6} />);
  }
  // lines come in one by one (typed, inked) over the first second
  lines.forEach((ln, i) => {
    const ly = y + i * lh + size;
    if (fs < 4 + i * 3) return;
    const [left, right] = ln.split("|").map((p) => p.trim());
    const tw = Math.min(maxW - (right ? 190 : 0), left.length * size * 0.52);
    if (look === "ledger") out.push(<line key={`r${i}`} x1={pad} x2={w - pad} y1={ly + 12} y2={ly + 12} stroke={C.blue} strokeWidth={1.5} opacity={0.35} />);
    if (look === "telegram") out.push(<rect key={`s${i}`} x={pad - 10} y={ly - size} width={tw + 24} height={size * 1.3} fill="#F7F1DE" />);
    if (marks.has(i) && d.markAt !== undefined && d.markStyle !== "underline") out.push(markOf(d, 0, pad + (look === "ledger" ? 40 : 0), ly, tw, size, fs, `${id}h${i}`));
    out.push(
      <FitText key={`t${i}`} x={pad + (look === "ledger" ? 40 : 0)} y={ly} text={look === "telegram" ? left.toUpperCase() : left} size={size} max={maxW - (right ? 190 : 0) - (look === "ledger" ? 40 : 0)} font={font} />,
    );
    if (right) out.push(<FitText key={`a${i}`} x={w - pad} y={ly} text={right} size={size} max={170} font={F.tag} anchor="end" weight={700} />);
    if (marks.has(i) && d.markAt !== undefined && d.markStyle === "underline") out.push(markOf(d, [...marks].indexOf(i), pad + (look === "ledger" ? 40 : 0), ly, tw, size, fs, `${id}h${i}`));
    if (strikes.has(i) && d.strikeAt !== undefined) out.push(<Strike key={`k${i}`} x={pad} y={ly - size * 0.35} w={right ? maxW : tw} f={fs} at={d.strikeAt} seed={`${id}k${i}`} />);
  });
  y += lines.length * lh;
  for (let i = 0; i < scribbles; i++) {
    if (fs < 4 + (lines.length + i) * 3) continue;
    out.push(<Scribble key={`sc${i}`} x={pad + (i === 0 ? 40 : 0)} y={y + i * lh + size * 0.7} w={maxW - (i === 0 ? 40 : 0) - (i === scribbles - 1 ? maxW * 0.35 : rand(`${id}sl${i}`) * 40)} seed={`${id}sc${i}`} size={size} />);
  }
  y += scribbles * lh;
  if (d.sign) {
    out.push(<Signature key="sig" text={d.sign} x={w - pad - d.sign.length * 27 - 30} y={y + 80} f={fs} at={d.signAt ?? 12} />);
    if (d.signAt !== undefined) out.push(<Highlight key="hs" x={w - pad - d.sign.length * 27 - 40} y={y + 30} w={d.sign.length * 27 + 50} h={70} f={fs} at={d.signAt + 14} seed={`${id}hs`} />);
  }
  const label = d.label === false ? null : (d.label ?? "RECONSTITUTION");
  return (
    <g>
      {look === "file" ? <Prop kind="folder" x={w / 2 - 26} y={h / 2 + 10} f={f} id={id} s={(w + 70) / 600} /> : null}
      <g filter={`url(#${id}shadow)`}>
        <Sheet w={w} h={h} fill={fill} id={id} seed={`${id}doc`} tear={d.torn === false ? "none" : "bottom"} />
      </g>
      {look === "ledger" ? Array.from({ length: 3 }, (_, i) => <line key={i} x1={0} x2={w} y1={pad + i * 6} y2={pad + i * 6} stroke={C.red} strokeWidth={1.5} opacity={0.5} />) : null}
      {out}
      {label ? (
        <text x={pad} y={h - 26} fontFamily={F.tag} fontSize={20} letterSpacing={3} fill={C.inkSoft} opacity={0.75}>
          {label}
        </text>
      ) : null}
      <DocStamp d={d} w={w} h={h} x={w - 200} y={h - 150} fs={fs} id={id} />
    </g>
  );
};

// the hero object of a desk: where it lies and how big, by kind (it rests on the lower half of the document)
const HERO_POSE: Record<string, { rot: number; s: number; dy: number }> = {
  dynamite: { rot: -62, s: 0.82, dy: 300 },
  revolver: { rot: -14, s: 0.9, dy: 360 },
  medal: { rot: 0, s: 0.78, dy: 330 },
  shares: { rot: 4, s: 0.95, dy: 300 },
};

const DeskShot: React.FC<SP> = ({ o, f, fs, W, box, id, cam, e, year, u }) => {
  const light: LightKind = (o.light as LightKind) ?? e.light;
  const deskTop = box.y0 + 20 * u;
  const cx = W / 2;
  const dw = Math.min(780, (box.x1 - box.x0) / u - 30);
  const d: ShotDoc | null = o.doc ?? (o.hero ? null : { look: "letter", lines: [] });
  const wall = o.wall ?? e.wall;
  const deskCol = o.desk ?? e.desk ?? deskWood(year);
  const deskTex = o.deskTexture ?? e.deskTexture;
  const pose = HERO_POSE[o.hero ?? ""] ?? { rot: 0, s: 0.9, dy: 320 };
  const heroIn = o.hero ? interpolate(fs - (o.heroAt ?? -40), [0, 6], [1, 0], { ...clamp, easing: EASE }) : 0;
  const heroShown = !!o.hero && (o.heroAt === undefined || fs >= o.heroAt); // not on the desk before its word
  const docTop = deskTop + 70 * u;
  const enter = interpolate(fs, [0, 8], [1, 0], { ...clamp, easing: EASE });
  const rot = d?.rot ?? (rand(`${id}rot`) - 0.5) * 4;
  const props = o.props ?? e.props;
  const lightX = light === "candle" ? box.x1 - 40 : box.x0 + 60;
  const lightY = deskTop + 180 * u;
  // props around the document: back corners (behind it), then the low corners (cut by the frame)
  const spots: [number, number, number][] =
    u > 1.2
      ? [
          [box.x0 - 120 * u, deskTop + 260 * u, -8],
          [box.x1 - 40 * u, deskTop + 160 * u, 10],
          [box.x0 + 60 * u, box.y1 - 40 * u, 14],
          [box.x1 - 180 * u, box.y1 - 30 * u, -18],
        ]
      : [
          [box.x0 + 70, deskTop + 140, -8],
          [box.x1 - 60, deskTop + 120, 10],
          [box.x0 - 10, box.y1 + 40, 14],
          [box.x1 + 10, box.y1 + 70, -18],
        ];
  const free = spots.filter((_, i) => !(light === "candle" && i === 1) && !(light !== "candle" && light !== "daylight" && light !== "fluorescent" && i === 0));
  return (
    <>
      <Plane d={0.25} cam={cam} cx={cx} cy={H / 2} filter={`url(#${id}far)`}>
        <WallBack kind={wall} W={W} h={deskTop + 30} id={id} year={year} f={f} color={e.wallColor} />
      </Plane>
      <Plane d={0.6} cam={cam} cx={cx} cy={H / 2}>
        <rect x={-300} y={deskTop} width={W + 600} height={H} fill={deskCol} />
        <rect x={-300} y={deskTop} width={W + 600} height={H} filter={`url(#${id}wood)`} opacity={deskTex === "plain" ? 0.1 : deskTex === "wood" ? 0.85 : year >= 1990 ? 0.2 : 0.85} />
        <rect x={-300} y={deskTop} width={W + 600} height={14} fill="#FFFFFF" opacity={0.18} />
        <rect x={-300} y={deskTop + 14} width={W + 600} height={60} fill="#000" opacity={0.25} filter={`url(#${id}soft)`} />
      </Plane>
      <Plane d={0.75} cam={cam} cx={cx} cy={H / 2}>
        {props.slice(0, free.length).map((p, i) => (
          <Prop key={p} kind={p} x={free[i][0]} y={free[i][1]} rot={free[i][2]} f={f} id={id} s={(i >= 2 ? 1.1 : 0.85) * u} />
        ))}
        {light === "candle" ? <Candle x={lightX} y={lightY} f={f} id={id} s={0.9 * u} /> : null}
        {light === "lamp" || light === "gas" ? <BankerLamp x={lightX} y={lightY} s={0.9 * u} /> : null}
      </Plane>
      <Plane d={1} cam={cam} cx={cx} cy={H / 2}>
        {d ? (
          <g transform={`translate(${cx} ${docTop + enter * 900 * u}) rotate(${rot + enter * 9}) scale(${u}) translate(${-dw / 2} 0)`}>
            <DeskDoc d={d} f={f} fs={fs} id={id} w={dw} year={year} />
          </g>
        ) : null}
        {heroShown ? (
          <g transform={`translate(${cx + 30 * u} ${(d ? docTop + pose.dy * u : (box.y0 + box.y1) / 2 + 40 * u) - heroIn * 1400 * u}) rotate(${pose.rot + heroIn * 12}) scale(${pose.s * u * (d ? 1 : 1.15)})`} filter={`url(#${id}shadow)`}>
            <Hero kind={o.hero ?? ""} f={f} id={id} />
          </g>
        ) : null}
      </Plane>
      {/* foreground, out of focus: the depth that says "a real desk, a real lens" */}
      <Plane d={1.45} cam={cam} cx={cx} cy={H / 2} filter={`url(#${id}near)`}>
        <Prop kind={year < 1900 ? "quill" : "pen"} x={box.x0 + 20 * u} y={box.y1 + 330 * u} rot={-24} f={f} id={id} s={2.2 * u} />
      </Plane>
      <LightPool kind={light} x={lightX} y={lightY - 120} W={W} f={f} id={id} warm={e.grade.warm} />
    </>
  );
};

// ================================================================================================ PERIOD DIORAMA
const SKY: Record<string, [string, string]> = { day: ["#AFC0C4", "#E6DFCB"], dusk: ["#3B3858", "#D98B5A"], night: ["#0C1220", "#27324A"] };

const Building: React.FC<{ x: number; base: number; w: number; h: number; year: number; seed: string; lit: number; sign?: string; night: boolean }> = ({ x, base, w, h, year, seed, lit, sign, night }) => {
  const stone = year < 1925 ? ["#B8A88C", "#A6967A", "#C4B597"] : year < 1955 ? ["#8E5A44", "#7A6A5A", "#9C8C78"] : year < 1990 ? ["#C9C1AE", "#9AA3A4", "#B8B0A0"] : ["#8D9AA3", "#B7BDC0", "#6F7C84"];
  const col = stone[Math.floor(rand(`${seed}c`) * stone.length)];
  const cols = Math.max(2, Math.round(w / 95));
  const rows = Math.max(2, Math.round((h - 200) / 120));
  const ww = (w - 40) / cols;
  const glass = year >= 1990;
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const wx = x + 20 + c * ww + ww * 0.18;
      const wy = base - h + 50 + r * 120;
      const on = rand(`${seed}w${r}${c}`) < lit;
      const wwid = ww * 0.64;
      wins.push(
        <g key={`${r}${c}`}>
          <rect x={wx} y={wy} width={wwid} height={glass ? 100 : 78} fill={on ? "#F3C46A" : night ? "#141A24" : "#3A4048"} stroke="#2A241E" strokeWidth={3} />
          {on ? <rect x={wx - 10} y={wy - 10} width={wwid + 20} height={98} fill="#FFC870" opacity={0.18} /> : null}
          {year >= 1935 && year < 1950 ? <path d={`M${wx},${wy} L${wx + wwid},${wy + 78} M${wx + wwid},${wy} L${wx},${wy + 78}`} stroke="#E8DFC6" strokeWidth={4} opacity={0.75} /> : null}
          {!glass ? <line x1={wx + wwid / 2} x2={wx + wwid / 2} y1={wy} y2={wy + 78} stroke="#2A241E" strokeWidth={2} /> : null}
        </g>,
      );
    }
  const roof =
    year < 1925 ? (
      <g>
        <path d={`M${x - 6},${base - h} L${x + 30},${base - h - 70} L${x + w - 30},${base - h - 70} L${x + w + 6},${base - h} Z`} fill="#4A5058" stroke="#2A241E" strokeWidth={3} />
        <rect x={x + w * 0.7} y={base - h - 120} width={34} height={60} fill="#6A4A3A" stroke="#2A241E" strokeWidth={2} />
      </g>
    ) : (
      <rect x={x - 8} y={base - h - 16} width={w + 16} height={20} fill="#5E5850" />
    );
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} fill={col} stroke="#2A241E" strokeWidth={3} />
      {roof}
      {wins}
      {/* shopfront on the ground floor */}
      <rect x={x + 16} y={base - 170} width={w - 32} height={170} fill={night ? "#2A2116" : "#3E3428"} />
      <rect x={x + 30} y={base - 150} width={w - 60} height={130} fill={lit > 0.3 ? "#E9B65C" : "#566068"} opacity={0.85} />
      <rect x={x + 10} y={base - 214} width={w - 20} height={44} fill={sign ? "#1E2A22" : "#4A3A2A"} />
      {sign ? <FitText x={x + w / 2} y={base - 181} text={sign} size={30} max={w - 40} font={F.display} anchor="middle" fill="#F1E3B8" spacing={2} ratio={0.58} /> : null}
      {year >= 1890 && year < 1960 && !sign ? (
        <path d={`M${x + 16},${base - 170} L${x + w - 16},${base - 170} L${x + w + 4},${base - 120} L${x - 4},${base - 120} Z`} fill={rand(`${seed}aw`) > 0.5 ? "#7A2A24" : "#2E4A3A"} opacity={0.9} />
      ) : null}
    </g>
  );
};

const Lamppost: React.FC<{ x: number; y: number; year: number; on: boolean; s?: number }> = ({ x, y, year, on, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-420} width={16} height={420} fill="#1C1C1E" />
    {year < 1925 ? (
      <g>
        <path d="M-30,-420 L30,-420 L22,-480 L-22,-480 Z" fill={on ? "#FFE2A0" : "#8A8A80"} stroke="#1C1C1E" strokeWidth={4} />
        <path d="M-34,-480 L34,-480 L0,-510 Z" fill="#1C1C1E" />
      </g>
    ) : (
      <g>
        <path d="M0,-420 Q0,-470 60,-470" stroke="#1C1C1E" strokeWidth={10} fill="none" />
        <path d="M40,-474 L90,-474 L80,-454 L50,-454 Z" fill={on ? "#FFF0C8" : "#8A8A80"} stroke="#1C1C1E" strokeWidth={3} />
      </g>
    )}
    {on ? <circle cx={year < 1925 ? 0 : 66} cy={year < 1925 ? -450 : -452} r={150} fill="#FFD27A" opacity={0.22} /> : null}
  </g>
);

const Weather: React.FC<{ kind: string; f: number; W: number; near: boolean }> = ({ kind, f, W, near }) => {
  if (kind === "rain") {
    const n = near ? 40 : 90;
    return (
      <g stroke="#DCE4E8" strokeLinecap="round">
        {Array.from({ length: n }, (_, i) => {
          const sp = near ? 95 : 60;
          const x = (rand(`rx${i}${near}`) * (W + 400) - 200 + f * 9) % (W + 400) - 100;
          const y = ((rand(`ry${i}${near}`) * H + f * sp) % (H + 200)) - 100;
          const l = near ? 90 : 46;
          return <line key={i} x1={x} y1={y} x2={x - l * 0.18} y2={y + l} strokeWidth={near ? 3.5 : 1.8} opacity={near ? 0.45 : 0.35} />;
        })}
      </g>
    );
  }
  if (kind === "snow") {
    const n = near ? 30 : 80;
    return (
      <g fill="#FFFFFF">
        {Array.from({ length: n }, (_, i) => {
          const x = (rand(`sx${i}${near}`) * W + Math.sin(f / 20 + i) * 30 + W) % W;
          const y = ((rand(`sy${i}${near}`) * H + f * (near ? 7 : 3.5)) % H);
          return <circle key={i} cx={x} cy={y} r={near ? 7 : 3.5} opacity={near ? 0.7 : 0.6} />;
        })}
      </g>
    );
  }
  return null;
};

const Fog: React.FC<{ y: number; W: number; f: number; col: string; o: number; seed: string }> = ({ y, W, f, col, o, seed }) => (
  <g opacity={o}>
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((rand(`${seed}${i}`) * W + f * (0.6 + i * 0.3)) % (W + 600)) - 300 + i * 200} cy={y + i * 60} rx={W * 0.7} ry={140} fill={col} style={{ filter: "blur(30px)" }} />
    ))}
  </g>
);

const shipOf = (year: number, f: number, x: number, y: number, name?: string) => {
  const bob = Math.sin(f / 14) * 5;
  const roll = Math.sin(f / 19) * 1.2;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${roll})`}>
      <path d="M-330,0 L330,0 L280,90 L-300,90 Z" fill={year < 1950 ? "#20262C" : "#5E2A24"} stroke="#111" strokeWidth={3} />
      <rect x={-320} y={18} width={640} height={10} fill="#C9C1A8" opacity={0.8} />
      {name ? <FitText x={180} y={66} text={name} size={30} max={200} font={F.tag} anchor="middle" fill="#E9E2CF" /> : null}
      {year < 1880
        ? [-180, 0, 170].map((mx, i) => (
            <g key={mx}>
              <line x1={mx} y1={0} x2={mx} y2={i === 1 ? -440 : -380} stroke="#1C1C1E" strokeWidth={6} />
              {[0, 1, 2].map((r) => (
                <path key={r} d={`M${mx - 90 + r * 10},${-360 + r * 110 - (i === 1 ? 50 : 0)} L${mx + 90 - r * 10},${-360 + r * 110 - (i === 1 ? 50 : 0)} L${mx + 80},${-270 + r * 110 - (i === 1 ? 50 : 0)} L${mx - 80},${-270 + r * 110 - (i === 1 ? 50 : 0)} Z`} fill="#E9E1CB" stroke="#1C1C1E" strokeWidth={2} />
              ))}
            </g>
          ))
        : (
          <g>
            <rect x={-120} y={-150} width={300} height={150} fill="#D9D1BC" stroke="#111" strokeWidth={3} />
            {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-90 + i * 46} cy={-80} r={12} fill="#2A2A2A" />)}
            {(year < 1955 ? [-20, 90] : [60]).map((fx) => (
              <g key={fx}>
                <rect x={fx - 26} y={-310} width={52} height={160} fill="#1E1E1E" />
                <rect x={fx - 26} y={-300} width={52} height={20} fill="#9E2A2B" />
                {[0, 1, 2].map((k) => {
                  const t = ((f / 40 + k / 3) % 1);
                  return <circle key={k} cx={fx - 40 - t * 160} cy={-330 - t * 200} r={30 + t * 60} fill="#6A6660" opacity={0.45 * (1 - t)} />;
                })}
              </g>
            ))}
            {year >= 1955 ? [-260, -200, -140].map((cx) => <rect key={cx} x={cx} y={-60} width={54} height={60} fill={["#9E2A2B", "#2A6F97", "#C9A04A"][(cx / 60 + 5) % 3 | 0]} stroke="#111" strokeWidth={2} />) : null}
          </g>
        )}
    </g>
  );
};

/** Mix two #rrggbb colours (k = 0: a, 1: b): far people take the colour of the air (haze, fog, night). */
const mix = (a: string, b: string, k: number): string => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
};

const defaultFigures = (place: string, year: number): ShotFigure[] => {
  if (place === "works" || place === "hall") return [];
  if (place === "printshop") return [{ who: "worker", x: 0.3, depth: 0.85, act: "work" }];
  if (place === "interior") return [{ who: "man", x: 0.66, depth: 0.9, act: "read", flip: true }];
  if (place === "harbor") return [{ who: "worker", x: 0.2, depth: 0.8, walk: 1 }, { who: year < 1925 ? "man" : "official", x: 0.72, depth: 0.6, act: "stand", flip: true }];
  return [
    { who: "man", x: 0.15, depth: 0.85, walk: 1 },
    { who: "woman", x: 0.78, depth: 0.6, walk: -1 },
    { who: "man", x: 0.5, depth: 0.25, act: "read" },
  ];
};

const DioramaShot: React.FC<SP> = ({ o, f, fs, W, box, id, cam, e, year }) => {
  const place = o.place ?? "street";
  const time = o.time ?? (place === "interior" || place === "printshop" || place === "works" || place === "hall" ? "day" : "dusk");
  const weather = o.weather ?? "clear";
  const night = time !== "day";
  const [skyTop, skyLow] = e.sky?.[time] ?? SKY[time];
  const G = box.y1; // feet of the nearest people
  const base = G - 170; // foot of the facades / back wall
  const cx = W / 2;
  const look = { year, fill: night ? "#101318" : "#1C1A18", rim: night ? "#F3C46A" : "#E9E2CF" };
  const figs = (o.figures ?? defaultFigures(place, year)).slice().sort((a, b) => (a.depth ?? 0.7) - (b.depth ?? 0.7));
  const fogCol = night ? "#4A5266" : "#D9D6CC";
  const people = (from: number, to: number) =>
    figs
      .filter((p) => (p.depth ?? 0.7) >= from && (p.depth ?? 0.7) < to)
      .map((p, i) => {
        const dep = p.depth ?? 0.7;
        const s = 0.42 + 0.58 * dep;
        const t0 = p.at ?? -999;
        if (p.at !== undefined && fs < t0) return null;
        const walk = p.walk ?? 0;
        const since = p.at !== undefined ? fs - t0 : fs;
        const x = (p.x ?? 0.5) * W + walk * since * (p.who === "carriage" ? 11 : 4.2) * s;
        const y = base + (G - base) * dep + 10;
        const appear = p.at !== undefined && walk === 0 ? interpolate(since, [0, 4], [0, 1], clamp) : 1;
        const flip = p.flip ?? walk < 0;
        const haze = (1 - dep) * (weather === "fog" ? 0.7 : 0.3);
        const lk = { ...look, fill: mix(look.fill, fogCol, haze) };
        return (
          <g key={`${i}${p.who}`} opacity={appear}>
            <ellipse cx={x + (p.who === "carriage" ? (flip ? 1 : -1) * 120 * s : 0)} cy={y + 4} rx={(p.who === "carriage" ? 760 : 70) * s} ry={(p.who === "carriage" ? 26 : 12) * s} fill="#000" opacity={0.35} />
            <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
              {p.who === "crowd" ? (
                <Crowd look={lk} f={fs} seed={`${id}${i}`} walking={walk !== 0} />
              ) : p.who === "carriage" ? (
                <Carriage f={fs} fill={lk.fill} rim={lk.rim} night={night} moving={walk !== 0} />
              ) : (
                <Person who={p.who} look={lk} seed={`${id}${i}`} pose={{ phase: since * 0.34 + i, walking: walk !== 0, act: p.act ?? "stand", f: fs }} />
              )}
            </g>
            {p.label ? (
              <g transform={`translate(${x} ${y + 40})`}>
                <rect x={-p.label.length * 10 - 14} y={-8} width={p.label.length * 20 + 28} height={44} fill={C.marker} />
                <text x={0} y={24} textAnchor="middle" fontFamily={F.tag} fontSize={28} fontWeight={700} fill={C.ink}>
                  {p.label}
                </text>
              </g>
            ) : null}
          </g>
        );
      });
  // ------------------------------------------------------------- the place
  let back: React.ReactNode = null;
  let mid: React.ReactNode = null;
  let ground: React.ReactNode = null;
  let fore: React.ReactNode = null;
  let lightX = cx;
  let lightY = base - 400;
  let own: PlaceDraw | null = null; // a place drawn in places.tsx (works, hall) brings its own light
  const wetGround = weather === "rain";
  if (place === "street" || place === "harbor") {
    back = (
      <g>
        <defs>
          <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={skyTop} />
            <stop offset="1" stopColor={skyLow} />
          </linearGradient>
        </defs>
        <rect x={-400} y={-400} width={W + 800} height={base + 400} fill={`url(#${id}sky)`} />
        {weather === "rain" || weather === "fog" ? <rect x={-400} y={-400} width={W + 800} height={base + 400} fill="#5A626A" opacity={0.35} /> : null}
        {/* far skyline */}
        <g fill={night ? "#1A2030" : "#7E8288"} opacity={0.85}>
          {Array.from({ length: Math.ceil(W / 140) + 6 }, (_, i) => {
            const bw = 110 + rand(`${id}sk${i}`) * 90;
            const bh = (place === "harbor" ? 120 : 380) + rand(`${id}skh${i}`) * (place === "harbor" ? 140 : 300);
            const x = -300 + i * 140;
            return (
              <g key={i}>
                <rect x={x} y={base - (place === "harbor" ? 150 : 0) - bh} width={bw} height={bh} />
                {year < 1950 && rand(`${id}ch${i}`) > 0.5 ? <rect x={x + bw * 0.6} y={base - (place === "harbor" ? 150 : 0) - bh - 60} width={18} height={60} /> : null}
                {year >= 1960 && rand(`${id}tw${i}`) > 0.7 ? <rect x={x + 10} y={base - bh - 300} width={bw - 20} height={300} /> : null}
              </g>
            );
          })}
        </g>
        {weather === "fog" ? <Fog y={base - 300} W={W} f={f} col={fogCol} o={0.42} seed={`${id}f1`} /> : null}
      </g>
    );
  }
  if (place === "street") {
    const bws: number[] = [];
    let acc = -160;
    while (acc < W + 160) {
      const bw = 300 + rand(`${id}bw${bws.length}`) * 140;
      bws.push(bw);
      acc += bw;
    }
    let bx = -160;
    const signAt = Math.floor(bws.length / 2);
    mid = (
      <g>
        {bws.map((bw, i) => {
          const x = bx;
          bx += bw;
          return (
            <Building key={i} x={x} base={base} w={bw} h={560 + rand(`${id}bh${i}`) * 260} year={year} seed={`${id}b${i}`} lit={night ? (year >= 1935 && year < 1950 ? 0.12 : 0.55) : 0.1} sign={i === signAt ? o.sign : undefined} night={night} />
          );
        })}
        {/* smoke from the chimneys before electricity took over */}
        {year < 1950
          ? [0.2, 0.55, 0.85].map((p, i) =>
              [0, 1, 2].map((k) => {
                const t = (f / 70 + k / 3 + i * 0.2) % 1;
                return <circle key={`${i}${k}`} cx={W * p + t * 90} cy={base - 820 - t * 260} r={26 + t * 70} fill={night ? "#3A4054" : "#9A9A94"} opacity={0.4 * (1 - t)} filter={`url(#${id}soft)`} />;
              }),
            )
          : null}
      </g>
    );
    ground = (
      <g>
        <rect x={-400} y={base} width={W + 800} height={70} fill="#7C766C" />
        <line x1={-400} x2={W + 400} y1={base + 70} y2={base + 70} stroke="#2A2620" strokeWidth={6} />
        <rect x={-400} y={base + 70} width={W + 800} height={H} fill={e.ground ?? (year < 1950 ? `url(#${id}cobble)` : "#3A3A3C")} />
        {wetGround ? <rect x={-400} y={base + 70} width={W + 800} height={H} fill="#9AB0C0" opacity={0.18} /> : null}
        <Lamppost x={W * 0.12} y={base + 40} year={year} on={night} />
        <Lamppost x={W * 0.88} y={base + 40} year={year} on={night} />
        {wetGround && night ? [W * 0.12, W * 0.88].map((x) => <rect key={x} x={x - 30} y={base + 90} width={60} height={320} fill="#FFD27A" opacity={0.18} filter={`url(#${id}soft)`} />) : null}
      </g>
    );
    // a lamp-post right against the lens, out of focus: depth without a flat black band
    fore = (
      <g fill="#0E0E10">
        <rect x={W * 0.95} y={120} width={44} height={H + 400} />
        <rect x={W * 0.95 - 16} y={H - 520} width={76} height={60} />
        <path d={`M${W * 0.95 - 40},${120} L${W * 0.95 + 84},${120} L${W * 0.95 + 64},${10} L${W * 0.95 - 20},${10} Z`} />
        <rect x={W * 0.95 - 30} y={10} width={104} height={110} fill={night ? "#F3C46A" : "#3A3A3C"} opacity={night ? 0.8 : 1} />
      </g>
    );
    lightX = W * 0.12;
    lightY = base - 450;
  } else if (place === "harbor") {
    mid = (
      <g>
        <rect x={-400} y={base - 150} width={W + 800} height={190} fill={night ? "#18222E" : "#4E6670"} />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${-300 + ((i * 173 + f * 2) % (W + 600))},${base - 120 + (i % 5) * 30} q20,-8 40,0 t40,0`} stroke={night ? "#3A4A5A" : "#8FA8B0"} strokeWidth={3} fill="none" />
        ))}
        {shipOf(year, f, W * 0.55, base - 60, o.sign)}
        {/* gulls */}
        {[0, 1, 2].map((i) => {
          const gx = ((f * (2 + i) + i * 300) % (W + 400)) - 200;
          const gy = base - 700 + i * 80 + Math.sin(f / 9 + i) * 20;
          const flap = Math.sin(f / 3 + i) * 12;
          return <path key={i} d={`M${gx - 30},${gy + flap} Q${gx - 12},${gy - 10} ${gx},${gy} Q${gx + 12},${gy - 10} ${gx + 30},${gy + flap}`} stroke="#E9E2CF" strokeWidth={4} fill="none" />;
        })}
      </g>
    );
    ground = (
      <g>
        <rect x={-400} y={base + 40} width={W + 800} height={H} fill="#6A645A" />
        <rect x={-400} y={base + 40} width={W + 800} height={24} fill="#4A453E" />
        {[0.1, 0.42, 0.9].map((p) => (
          <g key={p} transform={`translate(${W * p} ${base + 120})`}>
            <rect x={-60} y={-90} width={120} height={90} fill="#8A6A44" stroke="#2A2016" strokeWidth={4} />
            <path d="M-60,-45 H60 M0,-90 V0" stroke="#2A2016" strokeWidth={3} />
          </g>
        ))}
        {year >= 1900 ? (
          <g transform={`translate(${W * 0.08} ${base + 40})`}>
            <path d="M0,0 L40,-520 L80,0 M40,-520 L340,-440" stroke="#2A2A2C" strokeWidth={14} fill="none" />
            <line x1={330} y1={-440} x2={330} y2={-160 + Math.sin(f / 30) * 20} stroke="#2A2A2C" strokeWidth={4} />
          </g>
        ) : null}
      </g>
    );
    fore = (
      <g transform={`translate(${W * 0.9} ${G + 470})`}>
        <path d="M-110,0 L-90,-260 Q0,-300 90,-260 L110,0 Z" fill="#141210" />
        <ellipse cx={0} cy={-262} rx={130} ry={40} fill="#1E1A16" />
        <path d="M-400,-180 Q-200,-120 -100,-200" stroke="#2A221A" strokeWidth={26} fill="none" />
      </g>
    );
    lightX = W * 0.7;
    lightY = base - 500;
  } else if (place === "interior") {
    const winX = W * 0.32;
    const winW = Math.min(520, W * 0.45);
    back = (
      <g>
        <WallBack kind={e.wall} W={W} h={base + 40} id={id} year={year} f={f} color={e.wallColor} />
        <g>
          <defs>
            <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={skyTop} />
              <stop offset="1" stopColor={skyLow} />
            </linearGradient>
            <clipPath id={`${id}win`}>
              <rect x={winX - winW / 2} y={base - 900} width={winW} height={640} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}win)`}>
            <rect x={winX - winW / 2} y={base - 900} width={winW} height={640} fill={`url(#${id}sky)`} />
            <g fill={night ? "#141A28" : "#6E747C"}>
              {Array.from({ length: 6 }, (_, i) => (
                <rect key={i} x={winX - winW / 2 + i * 100 - 20} y={base - 520 - rand(`${id}iw${i}`) * 180} width={90} height={400} />
              ))}
            </g>
            <Weather kind={weather} f={f} W={W} near={false} />
          </g>
          <rect x={winX - winW / 2} y={base - 900} width={winW} height={640} fill="none" stroke="#2A1A10" strokeWidth={22} />
          <path d={`M${winX},${base - 900} V${base - 260} M${winX - winW / 2},${base - 600} H${winX + winW / 2}`} stroke="#2A1A10" strokeWidth={12} />
          <path d={`M${winX - winW / 2 - 70},${base - 940} Q${winX - winW / 2 - 20},${base - 600} ${winX - winW / 2 - 60},${base - 220} L${winX - winW / 2 - 130},${base - 220} L${winX - winW / 2 - 130},${base - 940} Z`} fill="#6E2A24" />
          <path d={`M${winX + winW / 2 + 70},${base - 940} Q${winX + winW / 2 + 20},${base - 600} ${winX + winW / 2 + 60},${base - 220} L${winX + winW / 2 + 130},${base - 220} L${winX + winW / 2 + 130},${base - 940} Z`} fill="#6E2A24" />
        </g>
      </g>
    );
    ground = (
      <g>
        <rect x={-400} y={base + 40} width={W + 800} height={H} fill="#5A3A22" />
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={cx + (i - 8) * 60} y1={base + 40} x2={cx + (i - 8) * 260} y2={H + 200} stroke="#3A2414" strokeWidth={3} />
        ))}
        {/* table with a lamp or a candle, papers */}
        <g transform={`translate(${W * 0.3} ${G - 20})`} filter={`url(#${id}shadow)`}>
          <rect x={-240} y={-260} width={480} height={30} fill="#4A2A18" />
          <rect x={-220} y={-232} width={22} height={232} fill="#3A2010" />
          <rect x={198} y={-232} width={22} height={232} fill="#3A2010" />
          <rect x={-120} y={-282} width={160} height={24} fill="#EEE6D2" transform="rotate(-4)" />
        </g>
        {e.light === "candle" ? <Candle x={W * 0.3 + 150} y={G - 284} f={f} id={id} s={0.7} /> : <BankerLamp x={W * 0.3 + 150} y={G - 284} s={0.6} />}
      </g>
    );
    lightX = night ? W * 0.3 + 150 : winX;
    lightY = night ? G - 400 : base - 580;
    fore = <rect x={-200} y={-200} width={160} height={H + 400} fill="#120C08" />;
  } else if (place === "works" || place === "hall") {
    own = (place === "works" ? worksPlace : hallPlace)({ W, base, G, f, fs, id, year, cues: o.cues ?? {}, night, sky: [skyTop, skyLow], labels: o.labels });
    ({ back, mid, ground, fore, lightX, lightY } = own);
  } else {
    // printshop: brick, high windows with shafts of light, sheets drying on lines, the press and its flywheel
    back = (
      <g>
        <rect x={-400} y={-400} width={W + 800} height={base + 440} fill={`url(#${id}brick)`} />
        <rect x={-400} y={-400} width={W + 800} height={base + 440} fill="#000" opacity={0.35} />
        {[0.25, 0.75].map((p) => (
          <g key={p}>
            <rect x={W * p - 110} y={120} width={220} height={300} fill="#DCD6C2" stroke="#2A1A10" strokeWidth={14} />
            <path d={`M${W * p - 110},420 L${W * p + 110},420 L${W * p + 380},${base + 40} L${W * p + 60},${base + 40} Z`} fill="#FFF1C8" opacity={0.12} />
          </g>
        ))}
      </g>
    );
    const sheets = Array.from({ length: Math.ceil(W / 170) + 2 }, (_, i) => {
      const x = -100 + i * 170;
      if (o.sign && Math.abs(x - cx) < 330) return null;
      const sway = Math.sin(f / 18 + i) * 3;
      return (
        <g key={i} transform={`rotate(${sway} ${x} 560)`}>
          <rect x={x - 60} y={560} width={120} height={160} fill="#EFE8D6" stroke="#5A5040" strokeWidth={2} />
          {[600, 630, 660, 690].map((ly) => <line key={ly} x1={x - 44} x2={x + 44} y1={ly} y2={ly} stroke="#3A342C" strokeWidth={ly === 600 ? 8 : 3} opacity={0.6} />)}
        </g>
      );
    });
    mid = (
      <g>
        <line x1={-400} x2={W + 400} y1={560} y2={560} stroke="#2A241E" strokeWidth={3} />
        {sheets}
        {o.sign ? (
          <g transform={`translate(${cx} 560) rotate(${Math.sin(f / 22) * 1.5})`}>
            <rect x={-280} y={0} width={560} height={190} fill="#EFE8D6" stroke="#2A241E" strokeWidth={3} filter={`url(#${id}shadow)`} />
            <FitText x={0} y={130} text={o.sign} size={110} max={500} font={F.display} anchor="middle" fill={C.ink} ratio={0.55} />
            <Fixing x={-240} y={4} kind="tape" seed={`${id}pg1`} />
            <Fixing x={240} y={4} kind="tape" seed={`${id}pg2`} />
          </g>
        ) : null}
        {/* type cases */}
        <g transform={`translate(${W * 0.8} ${base + 40})`}>
          <rect x={-150} y={-380} width={300} height={380} fill="#5A3A22" stroke="#2A1A10" strokeWidth={4} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-130} y={-360 + i * 44} width={260} height={34} fill="#6E4A2E" stroke="#2A1A10" strokeWidth={2} />)}
        </g>
      </g>
    );
    const wheel = fs * 3;
    ground = (
      <g>
        <rect x={-400} y={base + 40} width={W + 800} height={H} fill="#3A342C" />
        <g transform={`translate(${W * 0.62} ${base + 60})`} filter={`url(#${id}shadow)`}>
          <rect x={-200} y={-300} width={260} height={300} fill="#1E2024" stroke="#0A0A0A" strokeWidth={4} />
          <rect x={-170} y={-330} width={200} height={40} fill="#2A2C30" />
          <g transform={`translate(110 -200) rotate(${wheel})`}>
            <circle r={150} fill="none" stroke="#1A1C20" strokeWidth={22} />
            {[0, 60, 120].map((a) => <line key={a} x1={-150} y1={0} x2={150} y2={0} stroke="#1A1C20" strokeWidth={12} transform={`rotate(${a})`} />)}
            <circle r={22} fill="#8A8478" />
          </g>
          <rect x={-150} y={-120 - Math.abs(Math.sin((wheel * Math.PI) / 180)) * 60} width={160} height={14} fill="#EFE8D6" />
        </g>
        {[0.15, 0.4].map((p) => (
          <g key={p} transform={`translate(${W * p} ${G - 30})`}>
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-90 + i * 2} y={-i * 16} width={180} height={14} fill={i % 2 ? "#E9E2CF" : "#DCD4BE"} stroke="#5A5040" strokeWidth={1} />)}
          </g>
        ))}
      </g>
    );
    lightX = W * 0.25;
    lightY = 400;
    fore = <rect x={-200} y={H * 0.25} width={190} height={H} fill="#121010" />;
  }
  return (
    <>
      <Plane d={0.15} cam={cam} cx={cx} cy={H / 2}>
        {back}
      </Plane>
      <Plane d={0.45} cam={cam} cx={cx} cy={H / 2}>
        {mid}
        {weather === "fog" ? <Fog y={base - 120} W={W} f={f} col={fogCol} o={0.28} seed={`${id}f2`} /> : null}
        {people(0, 0.4)}
      </Plane>
      <Plane d={0.7} cam={cam} cx={cx} cy={H / 2}>
        {ground}
        {people(0.4, 0.75)}
        {place !== "interior" ? <Weather kind={weather} f={f} W={W} near={false} /> : null}
      </Plane>
      <Plane d={1} cam={cam} cx={cx} cy={H / 2}>
        {people(0.75, 2)}
      </Plane>
      <Plane d={1.4} cam={cam} cx={cx} cy={H / 2} filter={`url(#${id}near)`}>
        {fore}
        {place !== "interior" ? <Weather kind={weather} f={f} W={W} near /> : null}
      </Plane>
      <LightPool kind={own ? own.light : night ? (year < 1925 ? "gas" : "lamp") : "daylight"} x={lightX} y={lightY} W={W} f={f} id={id} warm={e.grade.warm} strength={own ? own.strength : night ? 1 : 0.7} />
    </>
  );
};

// ================================================================================================ MONTAGE WALL
const layoutWall = (items: WallItem[], box: Box, id: string, u: number): { x: number; y: number; rot: number; w: number }[] => {
  // a loose grid inside the text box: a headline takes a row of its own, the rest go two by two with offsets,
  // so newer items overlap older ones a little
  const bw = (box.x1 - box.x0) / u; // in piece units
  const cells: [number, number][] = [];
  let r = 0;
  let c = 0;
  for (const it of items) {
    if (it.kind === "headline") {
      if (c) r++;
      cells.push([r++, 0]);
      c = 0;
    } else {
      cells.push([r, c]);
      if (++c === 2) [r, c] = [r + 1, 0];
    }
  }
  const rows = Math.max(2, r + (c ? 1 : 0));
  const top = box.y0 - 90 * u; // below the FIG card
  const rh = (box.y1 + 40 - top) / rows;
  return items.map((it, i) => {
    const [r, c] = cells[i];
    const w = it.w ?? (it.kind === "headline" ? bw * 0.86 : it.kind === "note" ? 280 : it.kind === "telegram" ? 480 : it.kind === "photo" ? 360 : 400);
    const bx = box.x1 - box.x0;
    const x = it.x !== undefined ? box.x0 + it.x * bx : it.kind === "headline" ? box.x0 + bx / 2 : box.x0 + bx * (c === 0 ? 0.3 : 0.7) + (rand(`${id}lx${i}`) - 0.5) * 60 * u;
    const y = it.y !== undefined ? top + it.y * (box.y1 - top) : top + rh * (r + 0.5) + (c ? 50 : -30) * u + (rand(`${id}ly${i}`) - 0.5) * 40 * u;
    return { x, y, rot: it.rot ?? (rand(`${id}lr${i}`) - 0.5) * 9, w };
  });
};

/** Height of a wall piece (the same formulas as WallPiece): where its pin is, for the red thread. */
const pieceHeight = (it: WallItem, w: number): number => {
  if (it.kind === "clipping" || it.kind === "headline") {
    const big = it.kind === "headline";
    const lines = Math.ceil((it.text ?? "").split(" ").length / 3);
    return (big ? 110 : 40) + lines * (big ? 84 : 52) * 1.08 + (!big && it.sub ? 60 : 0) + (big ? 70 : 150);
  }
  if (it.kind === "photo") return w * 0.78 + 120;
  return it.kind === "card" ? 260 : 220;
};

const WallPiece: React.FC<{ it: WallItem; w: number; id: string; seed: string; fs: number; at: number; fixing: "pin" | "tape"; year: number; pin?: string }> = ({ it, w, id, seed, fs, at, fixing, year, pin }) => {
  let h = 300;
  let body: React.ReactNode = null;
  const marks = new Set((it.mark ?? []).map((m) => m.toLowerCase()));
  if (it.kind === "clipping" || it.kind === "headline") {
    const big = it.kind === "headline";
    const ts = big ? 84 : 52;
    const words = (it.text ?? "").split(" ");
    const perLine = big ? 3 : 3;
    const tl: string[] = [];
    for (let i = 0; i < words.length; i += perLine) tl.push(words.slice(i, i + perLine).join(" "));
    h = (big ? 110 : 40) + tl.length * ts * 1.08 + (!big && it.sub ? 60 : 0) + (big ? 70 : 150);
    body = (
      <Sheet w={w} h={h} fill="#E4DDC8" id={id} seed={seed} tear="all">
        {big ? (
          <g>
            <FitText x={w / 2} y={72} text={(it.sub ?? "").toUpperCase() || " "} size={50} max={w - 60} font={NEWS} anchor="middle" ratio={0.62} weight={700} />
            <path d={`M30,92 H${w - 30} M30,99 H${w - 30}`} stroke={C.ink} strokeWidth={3} />
          </g>
        ) : null}
        {tl.map((ln, i) => {
          const y = (big ? 110 : 40) + (i + 1) * ts * 1.04;
          const hit = ln.split(" ").some((wd) => marks.has(wd.toLowerCase().replace(/[^a-z0-9à-ÿ]/g, "")));
          return (
            <g key={i}>
              {hit ? <Highlight x={30} y={y - ts * 0.9} w={Math.min(w - 60, ln.length * ts * 0.5)} h={ts * 1.05} f={fs} at={at + 8} seed={`${seed}m${i}`} /> : null}
              <FitText x={big ? w / 2 : 30} y={y} text={big ? ln.toUpperCase() : ln} size={ts} max={w - 60} font={big ? HEADLINE : NEWS} anchor={big ? "middle" : "start"} ratio={big ? 0.45 : 0.5} weight={big ? undefined : 700} />
            </g>
          );
        })}
        {!big && it.sub ? <FitText x={30} y={40 + tl.length * ts * 1.04 + 50} text={it.sub} size={26} max={w - 60} font={F.tag} fill={C.inkSoft} /> : null}
        {Array.from({ length: big ? 1 : 4 }, (_, i) => (
          <rect key={i} x={30} y={h - (big ? 40 : 120) + i * 26} width={(w - 60) * (0.55 + rand(`${seed}b${i}`) * 0.45)} height={9} fill={C.ink} opacity={0.35} />
        ))}
      </Sheet>
    );
  } else if (it.kind === "photo") {
    const ph = w * 0.78;
    h = ph + 120;
    body = (
      <g>
        <rect width={w} height={h} fill="#F4F0E6" />
        <rect width={w} height={h} filter={`url(#${id}fibre)`} opacity={0.3} />
        {it.src ? (
          <image href={staticFile(it.src)} x={24} y={24} width={w - 48} height={ph - 24} preserveAspectRatio="xMidYMid slice" filter={`url(#${id}photo)`} />
        ) : (
          <g>
            <rect x={24} y={24} width={w - 48} height={ph - 24} fill="#9A9284" />
            <rect x={24} y={24} width={w - 48} height={ph - 24} fill={`url(#${id}halftone)`} opacity={0.5} />
            {it.icon && !it.who ? (
              <svg x={w / 2 - ph * 0.3} y={24 + ph * 0.12} width={ph * 0.6} height={ph * 0.6} overflow="visible">
                <IconArt name={it.icon} size={ph * 0.6} style="cutout" />
              </svg>
            ) : (
              <g clipPath={`url(#${seed}pc)`}>
                <defs>
                  <clipPath id={`${seed}pc`}>
                    <rect x={24} y={24} width={w - 48} height={ph - 24} />
                  </clipPath>
                </defs>
                <g transform={`translate(${w / 2} ${ph + 60}) scale(${ph / 760})`}>
                  {it.who === "crowd" || !it.who ? (
                    <Crowd look={{ year, fill: "#2A2620", rim: "#9A9284" }} f={0} seed={seed} walking={false} />
                  ) : (
                    <Person who={it.who} look={{ year, fill: "#2A2620", rim: "#9A9284" }} seed={seed} pose={{ phase: 0, walking: false, act: "stand", f: 0 }} />
                  )}
                </g>
              </g>
            )}
            <text x={w - 34} y={ph - 14} textAnchor="end" fontFamily={F.tag} fontSize={16} letterSpacing={2} fill="#F4F0E6">
              RECONSTITUTION
            </text>
          </g>
        )}
        {it.text ? <FitText x={w / 2} y={ph + 66} text={it.text} size={40} max={w - 40} font={F.hand} anchor="middle" fill={C.ink} ratio={0.5} /> : null}
      </g>
    );
  } else if (it.kind === "telegram") {
    h = 220;
    body = (
      <Sheet w={w} h={h} fill="#EAD99A" id={id} seed={seed} tear="none">
        <FitText x={w / 2} y={52} text={year < 1920 ? "TELEGRAPH" : "TELEGRAM"} size={34} max={w - 40} font={F.display} anchor="middle" spacing={6} ratio={0.6} />
        <rect x={22} y={82} width={w - 44} height={58} fill="#F7F1DE" />
        <FitText x={34} y={124} text={(it.text ?? "").toUpperCase()} size={34} max={w - 68} font={F.doc} />
        {it.sub ? <FitText x={34} y={186} text={it.sub} size={24} max={w - 68} font={F.tag} fill={C.inkSoft} /> : null}
      </Sheet>
    );
  } else if (it.kind === "card") {
    h = 260;
    body = (
      <Sheet w={w} h={h} fill="#F2EEE2" id={id} seed={seed} tear="none">
        <rect x={0} y={0} width={w} height={14} fill={tone(it.accent, "red")} opacity={0.7} />
        {[90, 140, 190, 240].map((y) => <line key={y} x1={20} x2={w - 20} y1={y + 10} y2={y + 10} stroke={C.blue} strokeWidth={1.5} opacity={0.35} />)}
        <FitText x={24} y={80} text={it.text ?? ""} size={46} max={w - 48} font={F.head} weight={700} />
        {it.sub ? <FitText x={24} y={140} text={it.sub} size={30} max={w - 48} font={F.doc} fill={C.inkSoft} /> : null}
      </Sheet>
    );
  } else {
    // note: a slip of paper with a handwritten line
    h = 220;
    body = (
      <Sheet w={w} h={h} fill={year >= 1975 ? "#F6E27A" : "#EFE6CC"} id={id} seed={seed} tear="none">
        <FitText x={w / 2} y={h / 2 + 10} text={it.text ?? ""} size={44} max={w - 40} font={F.hand} anchor="middle" fill={C.ink} ratio={0.5} />
        {it.sub ? <FitText x={w / 2} y={h / 2 + 60} text={it.sub} size={26} max={w - 40} font={F.hand} anchor="middle" fill={C.inkSoft} /> : null}
      </Sheet>
    );
  }
  return (
    <g transform={`translate(${-w / 2} ${-h / 2})`}>
      <g filter={`url(#${id}shadow)`}>{body}</g>
      {it.stamp ? <StampMark text={it.stamp} x={w * 0.62} y={h * 0.7} f={fs} at={it.stampAt ?? at + 10} id={id} size={48} color={it.stampColor ? tone(it.stampColor, "red") : undefined} /> : null}
      <Fixing x={w / 2} y={8} kind={fixing} seed={seed} color={pin} />
    </g>
  );
};

const WallShot: React.FC<SP> = ({ o, f, fs, W, box, id, cam, e, year, u }) => {
  const items = o.items ?? [];
  const lay = layoutWall(items, box, id, u);
  const ats = items.map((it, i) => it.at ?? 6 + i * 20);
  const surface = o.surface ?? (e.wall === "brick" ? "brick" : e.wall === "plaster" ? "plaster" : e.wall === "boiserie" || e.wall === "panel" ? "wood" : "cork");
  const fixing: "pin" | "tape" = surface === "cork" || surface === "wood" ? "pin" : "tape";
  // the camera follows the newest item that has landed, easing from one to the next
  const landed = ats.map((a, i) => [a, i] as const).filter(([a]) => fs >= a);
  const cur = landed.length ? landed[landed.length - 1][1] : 0;
  const prev = landed.length > 1 ? landed[landed.length - 2][1] : cur;
  const k = landed.length ? interpolate(fs - ats[cur], [0, 14], [0, 1], { ...clamp, easing: EASE }) : 1;
  const cx = W / 2;
  const cy = (box.y0 + box.y1) / 2;
  const target = (i: number) => (lay[i] ? [(lay[i].x - cx) * 0.15, (lay[i].y - cy) * 0.12] : [0, 0]);
  const [ax, ay] = target(prev);
  const [bx, by] = target(cur);
  const cam2: Cam = { ...cam, z: cam.z * 1.08, px: cam.px + ax + (bx - ax) * k, py: cam.py + ay + (by - ay) * k };
  // the red thread runs from pin to pin (the pin sits at the top centre of each rotated piece)
  const threadPts = landed
    .map(([, i]) => {
      const p = lay[i];
      const hh = (pieceHeight(items[i], p.w) / 2 - 8) * u;
      const a = (p.rot * Math.PI) / 180;
      return { x: p.x + Math.sin(a) * hh, y: p.y - Math.cos(a) * hh };
    });
  return (
    <>
      <Plane d={0.6} cam={cam2} cx={cx} cy={H / 2}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={surface === "plaster" ? "#9C988C" : surface === "wood" ? "#5A3A22" : `url(#${id}${surface})`} />
        <rect x={-400} y={-400} width={W + 800} height={H + 800} filter={`url(#${id}${surface === "wood" ? "wood" : "blotch"})`} opacity={surface === "wood" ? 0.7 : 0.45} />
        {/* faded traces of older pinning: the wall has a past */}
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={rand(`${id}ow${i}`) * W} y={rand(`${id}oh${i}`) * H} width={180} height={230} fill="#000" opacity={0.06} transform={`rotate(${(rand(`${id}or${i}`) - 0.5) * 20})`} />
        ))}
      </Plane>
      <Plane d={1} cam={cam2} cx={cx} cy={H / 2}>
        {items.map((it, i) => {
          if (fs < ats[i]) return null;
          const t = fs - ats[i];
          const s = interpolate(t, [0, 3, 5], [1.18, 0.98, 1], clamp);
          const p = lay[i];
          return (
            <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${s * u})`} opacity={interpolate(t, [0, 1], [0, 1], clamp)}>
              <WallPiece it={it} w={p.w} id={id} seed={`${id}i${i}`} fs={fs} at={ats[i]} fixing={fixing} year={year} pin={o.pin ? tone(o.pin, "red") : undefined} />
            </g>
          );
        })}
        {o.thread && threadPts.length > 1 ? (
          <path
            d={threadPts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ")}
            stroke="#B3261E"
            strokeWidth={3.5}
            fill="none"
            opacity={0.85}
          />
        ) : null}
      </Plane>
      <LightPool kind={(o.light as LightKind) ?? (year >= 1955 ? "fluorescent" : "lamp")} x={cx + (bx ?? 0)} y={cy - 200} W={W} f={f} id={id} warm={e.grade.warm} strength={0.8} />
    </>
  );
};

// ================================================================================================ shot
const SHOTS: Record<ShotOverlay["type"], React.FC<SP>> = { desk: DeskShot, diorama: DioramaShot, wall: WallShot };

export const PeriodShot: React.FC<{ o: ShotOverlay; frame: number; step: number; L: Layout }> = ({ o: abs, frame, step, L }) => {
  const Shot = SHOTS[abs.type];
  // the storyboard's times are absolute frames: the shot works in its own frames
  const loc = (v?: number) => (v === undefined ? undefined : v - abs.t0);
  const o: ShotOverlay = {
    ...abs,
    doc: abs.doc ? { ...abs.doc, markAt: loc(abs.doc.markAt), strikeAt: loc(abs.doc.strikeAt), signAt: loc(abs.doc.signAt), stampAt: loc(abs.doc.stampAt) } : undefined,
    items: abs.items?.map((it, i) => ({ ...it, at: loc(it.at) ?? 6 + i * 20, stampAt: loc(it.stampAt) })),
    figures: abs.figures?.map((p) => ({ ...p, at: loc(p.at) })),
    cues: abs.cues ? Object.fromEntries(Object.entries(abs.cues).map(([k, v]) => [k, v - abs.t0])) : undefined,
    heroAt: loc(abs.heroAt),
  };
  if (!Shot) throw new Error(`shot type "${o.type}" unknown (${Object.keys(SHOTS).join(", ")})`);
  const f = frame - o.t0;
  const fs = stepped(f, step);
  const len = Math.max(1, o.t1 - o.t0);
  const W = (L.w / L.h) * H;
  const Z = H / L.h;
  const box: Box = { x0: L.focus.x0 * Z, y0: L.focus.y0 * Z, x1: L.focus.x1 * Z, y1: L.focus.y1 * Z, W };
  const id = `ps${o.id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const e = currentWorld();
  const cam0 = camAt(f, len, o.move ?? (o.type === "diorama" ? "pan-right" : "push"), id);
  // impacts (stamps) jolt the whole shot
  const hits = [o.doc?.stampAt, ...(o.items ?? []).filter((it) => it.stamp).map((it) => it.stampAt ?? (it.at ?? 0) + 10)];
  let jx = 0;
  let jy = 0;
  for (const h of hits) {
    const [a, b] = jolt(f, h);
    jx += a;
    jy += b;
  }
  const [bx, by] = jolt(f, o.cues?.blast, 26); // an explosion shakes the whole shot harder
  jx += bx;
  jy += by;
  const cam: Cam = { ...cam0, px: cam0.px - jx, py: cam0.py - jy };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#120C08" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={L.w} height={L.h} style={{ display: "block" }}>
        <KitDefs id={id} />
        <Shot o={o} f={f} fs={fs} len={len} W={W} box={box} id={id} cam={cam} e={e} year={o.year ?? worldYear()} u={Math.min(1.8, (box.y1 - box.y0) / 640)} />
      </svg>
      <Img src={staticFile(`textures/paper_${L.h > L.w ? "v" : "h"}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity: 0.28 }} />
    </div>
  );
};
