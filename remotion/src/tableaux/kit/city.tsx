// Paris of the 1880s-1890s, in elevation (a stage seen from the front): Haussmann facades, gas lamps, the newspaper
// kiosk, the Morris column, plane trees, a café terrace, a fiacre and its horse. Every piece takes a tint (night,
// distance) and is drawn in its own units (a person is ~300 tall), scaled by `k`.
import React from "react";
import { INK, blob, curve, limb, type P } from "../art";
import { mix, dark, light, Figure, type Look, type Wear } from "../rig";
import { rnd } from "../kit";
import { SERIF } from "../../theme";

export type Tint = (c: string) => string;
export const tinter = (tint?: [string, number]): Tint => (c: string) => (tint ? mix(c, tint[0], tint[1]) : c);
const inkS = (w = 2) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

// ---- facades -------------------------------------------------------------------------------------------------------
export type Shop = { name: string; band?: string; letters?: string; awning?: [string, string]; glow?: boolean; goods?: "bread" | "papers" | "books" | "bottles" | "cafe" | "bank" };
const FLOORS = [430, 230, 300, 280, 270, 260, 280]; // ground (shop), mezzanine, 2nd (balcony), 3rd, 4th, 5th (balcony), mansard
export const FACADE_H = FLOORS.reduce((a, b) => a + b, 0);

/** A Haussmann building, `bays` windows wide (170 units a bay), its base at (x, y). `lit` 0..1 lights windows at night. */
export const Facade: React.FC<{ x: number; y: number; k?: number; bays: number; seed: number; stone?: string; shop?: Shop; lit?: number; T?: Tint; door?: number }> = ({
  x,
  y,
  k = 1,
  bays,
  seed,
  stone = "#E2D3B2",
  shop,
  lit = 0,
  T = (c) => c,
  door = -1,
}) => {
  const W0 = bays * 170;
  const st = T(mix(stone, "#C9B48C", rnd(seed, 1) * 0.5));
  const stD = dark(st, 0.18);
  const stL = light(st, 0.18);
  const glass = T("#2E3B45");
  const zinc = T("#6E7A86");
  const iron = T("#22262A");
  let yy = 0;
  const floorsY = FLOORS.map((h) => {
    const top = yy - h;
    const r = { top, bot: yy, h };
    yy = top;
    return r;
  });
  const win = (bx: number, f: { top: number; bot: number; h: number }, fi: number, bi: number) => {
    const ww = fi === 1 ? 74 : 82;
    const wh = fi === 1 ? 130 : f.h * 0.7;
    const wx = bx + (170 - ww) / 2;
    const wy = f.bot - wh - (fi === 1 ? 50 : 34);
    const on = lit > 0 && rnd(seed * 31 + fi * 7 + bi, 3) < 0.45 * lit + 0.1 * lit;
    return (
      <g key={`w${fi}-${bi}`}>
        {/* stone surround with a keystone or a small cornice */}
        <rect x={wx - 10} y={wy - 12} width={ww + 20} height={wh + 22} fill={stL} />
        {fi === 2 || fi === 5 ? <path d={`M${wx - 18},${wy - 14} L${wx + ww + 18},${wy - 14} L${wx + ww + 10},${wy - 30} L${wx - 10},${wy - 30} Z`} fill={stL} stroke={stD} strokeWidth={2} /> : <rect x={wx + ww / 2 - 9} y={wy - 18} width={18} height={20} fill={stL} stroke={stD} strokeWidth={1.5} />}
        <rect x={wx} y={wy} width={ww} height={wh} fill={on ? T("#F3C470") : glass} stroke={INK} strokeWidth={2.2} />
        {on ? <rect x={wx} y={wy} width={ww} height={wh} fill="url(#shD)" opacity={0.5} /> : <path d={`M${wx + 6},${wy + wh * 0.7} L${wx + ww * 0.55},${wy + 6} L${wx + ww * 0.8},${wy + 6} L${wx + 14},${wy + wh * 0.95} Z`} fill="#FFFFFF" opacity={0.1} />}
        <path d={`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh} M${wx},${wy + wh * 0.36} L${wx + ww},${wy + wh * 0.36}`} stroke={INK} strokeWidth={2} />
        {on ? <path d={`M${wx + 4},${wy + 4} Q${wx + 18},${wy + wh * 0.5} ${wx + 6},${wy + wh - 4} L${wx + 4},${wy + wh - 4} Z M${wx + ww - 4},${wy + 4} Q${wx + ww - 18},${wy + wh * 0.5} ${wx + ww - 6},${wy + wh - 4} L${wx + ww - 4},${wy + wh - 4} Z`} fill={T("#B9683A")} opacity={0.75} /> : null}
        {/* the railing of the French window (floors without a balcony) */}
        {fi !== 2 && fi !== 5 && fi > 1 && fi < 6 ? <IronRail x={wx - 4} y={wy + wh - 46} w={ww + 8} h={46} c={iron} /> : null}
      </g>
    );
  };
  const out: React.ReactNode[] = [];
  // the wall
  out.push(<rect key="wall" x={0} y={floorsY[5].top} width={W0} height={-floorsY[5].top} fill={st} />);
  // courses of stone
  for (let fy = floorsY[1].top; fy > floorsY[5].top; fy -= 54) out.push(<line key={`c${fy}`} x1={0} y1={fy} x2={W0} y2={fy} stroke={stD} strokeWidth={1.2} opacity={0.5} />);
  // windows
  floorsY.forEach((f, fi) => {
    if (fi === 0 || fi === 6) return;
    for (let b = 0; b < bays; b++) out.push(win(b * 170, f, fi, b));
  });
  // cornices and balconies
  [floorsY[1].top, floorsY[2].top, floorsY[4].top].forEach((cy, i) =>
    out.push(
      <g key={`co${i}`}>
        <rect x={-10} y={cy - 14} width={W0 + 20} height={16} fill={stL} stroke={stD} strokeWidth={1.5} />
        <rect x={-10} y={cy + 2} width={W0 + 20} height={7} fill={stD} opacity={0.6} />
      </g>,
    ),
  );
  [floorsY[2], floorsY[5]].forEach((f, i) => {
    const by = f.bot - 34;
    out.push(
      <g key={`bal${i}`}>
        <rect x={-6} y={by} width={W0 + 12} height={14} fill={stL} stroke={stD} strokeWidth={1.5} />
        {Array.from({ length: bays * 2 + 1 }, (_, j) => (
          <path key={j} d={`M${j * 85 - 6},${by + 14} l12,0 l-4,22 l-4,0 Z`} fill={stD} />
        ))}
        <IronRail x={-6} y={by - 52} w={W0 + 12} h={52} c={iron} />
        {i === 0 && lit === 0
          ? Array.from({ length: bays }, (_, b) =>
              rnd(seed * 5 + b, 4) > 0.45 ? (
                <g key={`fl${b}`}>
                  <rect x={b * 170 + 40} y={by - 26} width={90} height={22} fill={T("#8A5A3A")} stroke={INK} strokeWidth={1.4} />
                  {[0, 1, 2, 3, 4].map((j) => (
                    <circle key={j} cx={b * 170 + 50 + j * 18} cy={by - 32 - (j % 2) * 6} r={9} fill={T(j % 2 ? "#4E7A36" : "#B8322A")} stroke={INK} strokeWidth={1} />
                  ))}
                </g>
              ) : null,
            )
          : null}
      </g>,
    );
  });
  // mansard with dormers and chimneys
  const m = floorsY[6];
  out.push(
    <g key="roof">
      <path d={`M-16,${m.bot} L${W0 + 16},${m.bot} L${W0 - 30},${m.top + 40} L30,${m.top + 40} Z`} fill={zinc} stroke={INK} strokeWidth={2} />
      <path d={`M30,${m.top + 40} L${W0 - 30},${m.top + 40} L${W0 - 60},${m.top} L60,${m.top} Z`} fill={dark(zinc, 0.12)} stroke={INK} strokeWidth={2} />
      {Array.from({ length: bays }, (_, b) => {
        const dx = b * 170 + 45;
        const on = lit > 0 && rnd(seed * 13 + b, 9) < 0.35 * lit;
        return (
          <g key={b}>
            <path d={`M${dx - 8},${m.bot - 20} L${dx - 8},${m.bot - 150} L${dx + 40},${m.bot - 200} L${dx + 88},${m.bot - 150} L${dx + 88},${m.bot - 20} Z`} fill={stL} stroke={INK} strokeWidth={2} />
            <rect x={dx + 6} y={m.bot - 140} width={68} height={112} fill={on ? T("#F0B860") : glass} stroke={INK} strokeWidth={2} />
            <line x1={dx + 40} y1={m.bot - 140} x2={dx + 40} y2={m.bot - 28} stroke={INK} strokeWidth={1.8} />
          </g>
        );
      })}
      {[0.2, 0.75].map((p, i) => (
        <g key={`ch${i}`}>
          <rect x={W0 * p} y={m.top - 120} width={90} height={130} fill={T("#B4664A")} stroke={INK} strokeWidth={2} />
          <rect x={W0 * p - 8} y={m.top - 132} width={106} height={16} fill={T("#C9B48C")} stroke={INK} strokeWidth={1.6} />
          {[14, 40, 66].map((px) => (
            <rect key={px} x={W0 * p + px - 4} y={m.top - 162} width={16} height={32} fill={T("#C56A3E")} stroke={INK} strokeWidth={1.4} />
          ))}
        </g>
      ))}
    </g>,
  );
  // the ground floor: shop front and the carriage door
  const g = floorsY[0];
  const doorBay = door >= 0 ? door : bays - 1;
  out.push(<rect key="gf" x={0} y={g.top} width={W0} height={g.h} fill={dark(st, 0.06)} />);
  if (shop) {
    const sx0 = doorBay === 0 ? 170 : 0;
    const sx1 = doorBay === bays - 1 ? W0 - 170 : W0;
    const band = T(shop.band ?? "#2E4A3A");
    const lit2 = lit > 0 || shop.glow;
    out.push(
      <g key="shop">
        <rect x={sx0 + 8} y={g.top + 20} width={sx1 - sx0 - 16} height={g.h - 20} fill={T("#3A2A20")} stroke={INK} strokeWidth={2.5} />
        <rect x={sx0 + 8} y={g.top + 20} width={sx1 - sx0 - 16} height={74} fill={band} stroke={INK} strokeWidth={2.5} />
        <text x={(sx0 + sx1) / 2} y={g.top + 74} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={46} letterSpacing={6} fill={T(shop.letters ?? "#E3C46E")}>
          {shop.name}
        </text>
        {/* shop windows */}
        {Array.from({ length: Math.max(1, Math.round((sx1 - sx0) / 170)) }, (_, i) => {
          const ww = (sx1 - sx0 - 16) / Math.max(1, Math.round((sx1 - sx0) / 170));
          const wx = sx0 + 8 + i * ww;
          return (
            <g key={i}>
              <rect x={wx + 12} y={g.top + 108} width={ww - 24} height={g.h - 150} fill={lit2 ? T("#E9B866") : T("#566770")} stroke={INK} strokeWidth={2} />
              {!lit2 ? <path d={`M${wx + 20},${g.top + 108 + (g.h - 150) * 0.8} L${wx + ww * 0.5},${g.top + 116} L${wx + ww * 0.68},${g.top + 116} L${wx + 30},${g.top + g.h - 50} Z`} fill="#FFFFFF" opacity={0.13} /> : null}
              <Goods kind={shop.goods} x={wx + 12} y={g.top + g.h - 42} w={ww - 24} T={T} />
            </g>
          );
        })}
        {shop.awning ? <Awning x={sx0 + 4} y={g.top + 96} w={sx1 - sx0 - 8} c={[T(shop.awning[0]), T(shop.awning[1])]} /> : null}
      </g>,
    );
  }
  // carriage door (porte cochère)
  const dxx = doorBay * 170;
  out.push(
    <g key="door">
      <rect x={dxx + 14} y={g.top + 10} width={142} height={g.h - 10} fill={stL} />
      <path d={`M${dxx + 30},${g.bot} L${dxx + 30},${g.top + 90} Q${dxx + 85},${g.top + 30} ${dxx + 140},${g.top + 90} L${dxx + 140},${g.bot} Z`} fill={T("#3E2A1E")} stroke={INK} strokeWidth={2.5} />
      <path d={`M${dxx + 85},${g.top + 60} L${dxx + 85},${g.bot}`} stroke={INK} strokeWidth={2} />
      {[0, 1].map((i) => (
        <rect key={i} x={dxx + 40 + i * 52} y={g.top + 150} width={36} height={180} fill="none" stroke={dark(T("#3E2A1E"), 0.4)} strokeWidth={3} />
      ))}
      <text x={dxx + 85} y={g.top + 48} textAnchor="middle" fontFamily={SERIF} fontSize={26} fill={T("#2A2A2A")}>
        {12 + (seed % 40)}
      </text>
    </g>,
  );
  out.push(<rect key="plinth" x={0} y={g.bot - 22} width={W0} height={22} fill={stD} />);
  out.push(<rect key="edge" x={0} y={floorsY[5].top} width={W0} height={-floorsY[5].top} fill="none" stroke={INK} strokeWidth={2.5} />);
  return <g transform={`translate(${x},${y}) scale(${k})`}>{out}</g>;
};

const IronRail: React.FC<{ x: number; y: number; w: number; h: number; c: string }> = ({ x, y, w, h, c }) => {
  const n = Math.max(2, Math.round(w / 16));
  let d = `M${x},${y} L${x + w},${y} M${x},${y + h} L${x + w},${y + h} M${x},${y + h * 0.5} L${x + w},${y + h * 0.5}`;
  for (let i = 0; i <= n; i++) d += ` M${x + (w * i) / n},${y} L${x + (w * i) / n},${y + h}`;
  for (let i = 0; i < n; i += 2) d += ` M${x + (w * i) / n},${y + h * 0.5} Q${x + (w * (i + 1)) / n},${y + h * 0.1} ${x + (w * (i + 2)) / n},${y + h * 0.5}`;
  return <path d={d} fill="none" stroke={c} strokeWidth={3} />;
};

const Awning: React.FC<{ x: number; y: number; w: number; c: [string, string] }> = ({ x, y, w, c }) => {
  const n = Math.round(w / 40);
  const sw = w / n;
  return (
    <g>
      <path d={`M${x},${y} L${x + w},${y} L${x + w + 20},${y + 90} L${x - 20},${y + 90} Z`} fill={c[0]} stroke={INK} strokeWidth={2} />
      {Array.from({ length: n }, (_, i) =>
        i % 2 ? <path key={i} d={`M${x + i * sw},${y} L${x + (i + 1) * sw},${y} L${x - 20 + (i + 1) * ((w + 40) / n)},${y + 90} L${x - 20 + i * ((w + 40) / n)},${y + 90} Z`} fill={c[1]} /> : null,
      )}
      <path d={Array.from({ length: n }, (_, i) => `${i ? "" : `M${x - 20},${y + 90}`} q${(w + 40) / n / 2},26 ${(w + 40) / n},0`).join(" ")} fill={c[0]} stroke={INK} strokeWidth={2} />
      <path d={`M${x},${y} L${x + w},${y} L${x + w + 20},${y + 90} L${x - 20},${y + 90} Z`} fill="url(#shD)" opacity={0.5} />
    </g>
  );
};

const Goods: React.FC<{ kind?: Shop["goods"]; x: number; y: number; w: number; T: Tint }> = ({ kind, x, y, w, T }) => {
  if (!kind) return null;
  const n = Math.floor(w / 34);
  if (kind === "bread")
    return (
      <g>
        {Array.from({ length: n }, (_, i) => (
          <ellipse key={i} cx={x + 20 + i * 34} cy={y - 12 - (i % 2) * 20} rx={18} ry={9} fill={T("#C98A3E")} stroke={INK} strokeWidth={1.4} />
        ))}
      </g>
    );
  if (kind === "papers" || kind === "books")
    return (
      <g>
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x={x + 6 + i * 34} y={y - 70 + (i % 3) * 8} width={26} height={60} fill={T(["#E9E0C8", "#9E2B25", "#2F4D73", "#E3C46E", "#3F6B4F"][i % 5])} stroke={INK} strokeWidth={1.2} />
        ))}
      </g>
    );
  if (kind === "bottles")
    return (
      <g>
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={`M${x + 14 + i * 34},${y} l0,-50 l6,-10 l0,-14 l6,0 l0,14 l6,10 l0,50 Z`} fill={T(["#3F6B4F", "#6E1C18", "#C9962E"][i % 3])} stroke={INK} strokeWidth={1.2} />
        ))}
      </g>
    );
  return null;
};

// ---- street furniture ----------------------------------------------------------------------------------------------
/** Gas lamp (candélabre), base at (x, y). `on` 0..1 lights it. */
export const GasLamp: React.FC<{ x: number; y: number; k?: number; on?: number; T?: Tint; flick?: number }> = ({ x, y, k = 1, on = 0, T = (c) => c, flick = 0 }) => {
  const c = T("#2D3A33");
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      {on > 0 ? <circle cx={0} cy={-560} r={260 + flick * 12} fill="url(#glowWarm)" opacity={0.8 * on} /> : null}
      <path d="M-26,0 L-20,-40 L-12,-60 L-10,-500 L10,-500 L12,-60 L20,-40 L26,0 Z" fill={c} {...inkS(2)} />
      <path d="M-30,0 L30,0 L26,-16 L-26,-16 Z" fill={dark(c, 0.2)} {...inkS(1.6)} />
      <path d="M-14,-500 L14,-500 L18,-516 L-18,-516 Z" fill={c} {...inkS(1.6)} />
      <path d="M-24,-516 L24,-516 L30,-590 L-30,-590 Z" fill={on > 0 ? T("#FFE3A0") : T("#C9D2CC")} {...inkS(2)} />
      {on > 0 ? <circle cx={0} cy={-552} r={16} fill="#FFF6D8" opacity={on} /> : <path d="M-14,-580 L-4,-580 L-12,-524 L-20,-524 Z" fill="#FFFFFF" opacity={0.4} />}
      <path d="M-36,-590 L36,-590 L0,-630 Z" fill={c} {...inkS(2)} />
      <path d="M-4,-630 L4,-630 L0,-650 Z" fill={c} {...inkS(1.4)} />
      <path d="M-18,-470 L18,-470" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** Newspaper kiosk (Davioud style): papers on its panels, a dome. */
export const Kiosk: React.FC<{ x: number; y: number; k?: number; T?: Tint; lit?: number }> = ({ x, y, k = 1, T = (c) => c, lit = 0 }) => {
  const g = T("#2E4A3A");
  const papers = ["#EFE8D6", "#E9DFC2", "#F2ECDD", "#E3D6B4"];
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <path d="M-130,0 L-130,-330 L130,-330 L130,0 Z" fill={g} {...inkS(2.4)} />
      {[-118, -62, -6, 50].map((px, i) => (
        <g key={i}>
          <rect x={px} y={-300} width={52} height={70} fill={T(papers[i % 4])} {...inkS(1.4)} />
          <rect x={px + 6} y={-294} width={40} height={10} fill={INK} opacity={0.8} />
          {[0, 1, 2, 3, 4].map((l) => (
            <line key={l} x1={px + 6} y1={-276 + l * 9} x2={px + 46} y2={-276 + l * 9} stroke={INK} strokeWidth={1.4} opacity={0.4} />
          ))}
          <rect x={px} y={-218} width={52} height={70} fill={T(papers[(i + 2) % 4])} {...inkS(1.4)} />
          <rect x={px + 6} y={-212} width={40} height={10} fill={T(i % 2 ? "#9E2B25" : INK)} opacity={0.85} />
          {[0, 1, 2, 3, 4].map((l) => (
            <line key={l} x1={px + 6} y1={-194 + l * 9} x2={px + 46} y2={-194 + l * 9} stroke={INK} strokeWidth={1.4} opacity={0.4} />
          ))}
        </g>
      ))}
      <rect x={-130} y={-130} width={260} height={130} fill={dark(g, 0.15)} {...inkS(2)} />
      <rect x={-140} y={-372} width={280} height={44} fill={dark(g, 0.1)} {...inkS(2.4)} />
      <text x={0} y={-340} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={30} letterSpacing={5} fill={T("#E3C46E")}>
        JOURNAUX
      </text>
      <path d="M-150,-372 Q-120,-470 0,-490 Q120,-470 150,-372 Z" fill={g} {...inkS(2.4)} />
      <path d="M-150,-372 Q-120,-470 0,-490" fill="none" stroke={light(g, 0.3)} strokeWidth={3} />
      <path d="M-8,-490 L8,-490 L4,-540 L-4,-540 Z" fill={g} {...inkS(1.6)} />
      <circle cx={0} cy={-546} r={9} fill={T("#C8A040")} {...inkS(1.4)} />
      {lit > 0 ? <rect x={-130} y={-330} width={260} height={200} fill="#FFD880" opacity={0.25 * lit} /> : null}
    </g>
  );
};

/** Morris column with its posters. */
export const MorrisColumn: React.FC<{ x: number; y: number; k?: number; T?: Tint }> = ({ x, y, k = 1, T = (c) => c }) => {
  const g = T("#3A5A3E");
  const posters: [number, number, number, number, string, string][] = [
    [-70, -430, 70, 120, "#C9962E", "OPÉRA"],
    [6, -440, 66, 140, "#9E2B25", "CIRQUE"],
    [-66, -300, 62, 110, "#E9E0C8", "BAL"],
    [0, -292, 70, 96, "#2F4D73", "THÉÂTRE"],
    [-70, -186, 140, 110, "#E3C46E", "CONCERT"],
  ];
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <rect x={-84} y={-60} width={168} height={60} fill={dark(g, 0.2)} {...inkS(2)} />
      <rect x={-76} y={-470} width={152} height={412} fill={g} {...inkS(2.4)} />
      {posters.map(([px, py, pw, ph, c, t], i) => (
        <g key={i}>
          <rect x={px} y={py} width={pw} height={ph} fill={T(c)} {...inkS(1.4)} />
          <text x={px + pw / 2} y={py + 26} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={Math.min(20, (pw / t.length) * 1.7)} fill={T(c === "#9E2B25" || c === "#2F4D73" ? "#F4EFE2" : "#1F1B16")}>
            {t}
          </text>
          {[0, 1, 2].map((l) => (
            <line key={l} x1={px + 8} y1={py + 42 + l * 12} x2={px + pw - 8} y2={py + 42 + l * 12} stroke={c === "#9E2B25" || c === "#2F4D73" ? "#F4EFE2" : INK} strokeWidth={2} opacity={0.5} />
          ))}
        </g>
      ))}
      <rect x={-76} y={-470} width={152} height={412} fill="url(#shR)" />
      <path d="M-92,-470 L92,-470 L82,-500 L-82,-500 Z" fill={g} {...inkS(2)} />
      <path d="M-82,-500 Q-70,-600 0,-620 Q70,-600 82,-500 Z" fill={g} {...inkS(2.2)} />
      {[-60, -30, 0, 30, 60].map((sx) => (
        <path key={sx} d={`M${sx},-500 Q${sx * 0.5},-570 0,-618`} fill="none" stroke={dark(g, 0.3)} strokeWidth={2} />
      ))}
      <circle cx={0} cy={-630} r={12} fill={g} {...inkS(1.6)} />
    </g>
  );
};

/** Plane tree: young leaves (spring) or bare branches (winter). */
export const PlaneTree: React.FC<{ x: number; y: number; k?: number; T?: Tint; bare?: boolean; seed?: number; sway?: number }> = ({ x, y, k = 1, T = (c) => c, bare = false, seed = 1, sway = 0 }) => {
  const bark = T("#A8A08A");
  const leaves = [T("#6F9A3A"), T("#88B34A"), T("#5A8230")];
  const branches: P[][] = [
    [[0, -500], [-60, -640], [-150, -760]],
    [[0, -520], [50, -680], [150, -800]],
    [[0, -560], [10, -720], [-20, -900]],
    [[-60, -640], [-40, -780], [-60, -880]],
    [[50, -680], [110, -720], [210, -720]],
  ];
  return (
    <g transform={`translate(${x},${y}) scale(${k}) rotate(${sway})`}>
      <path d="M-28,0 L-20,-260 L-14,-520 L14,-520 L20,-260 L28,0 Z" fill={bark} {...inkS(2.2)} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={(rnd(seed, i) - 0.5) * 24} cy={-60 - i * 80} rx={9 + rnd(seed, i + 9) * 8} ry={14 + rnd(seed, i + 3) * 10} fill={T("#7E7764")} opacity={0.55} />
      ))}
      <path d="M-28,0 L-20,-260 L-14,-520 L14,-520 L20,-260 L28,0 Z" fill="url(#shR)" />
      {branches.map((b, i) => (
        <path key={i} d={limb(b, [22 - i * 2, 14, 7])} fill={bark} {...inkS(1.6)} />
      ))}
      {bare
        ? branches.map((b, i) => (
            <path key={`t${i}`} d={curve([b[2], [b[2][0] + (i % 2 ? 60 : -60), b[2][1] - 60], [b[2][0] + (i % 2 ? 90 : -100), b[2][1] - 70]])} fill="none" stroke={bark} strokeWidth={4} />
          ))
        : [
            [-150, -780, 150],
            [150, -820, 160],
            [0, -930, 170],
            [-60, -880, 130],
            [220, -730, 110],
            [-200, -700, 110],
            [60, -760, 140],
          ].map(([cx, cy, r], i) => (
            <path
              key={`l${i}`}
              d={blob(Array.from({ length: 9 }, (_, j) => {
                const a = (j / 9) * Math.PI * 2;
                const rr = r * (0.8 + rnd(seed * 7 + i, j) * 0.35);
                return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8] as P;
              }))}
              fill={leaves[i % 3]}
              {...inkS(1.8)}
            />
          ))}
    </g>
  );
};

/** A café table with two bistro chairs (marble top, iron foot). Seated people are drawn by the scene. */
export const CafeTable: React.FC<{ x: number; y: number; k?: number; T?: Tint; cups?: number; glass?: boolean }> = ({ x, y, k = 1, T = (c) => c, cups = 2, glass }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <ellipse cx={0} cy={2} rx={70} ry={10} fill="url(#gshadow)" />
    <path d="M-4,-150 L4,-150 L6,-14 L30,0 L-30,0 L-6,-14 Z" fill={T("#26282A")} {...inkS(1.8)} />
    <ellipse cx={0} cy={-156} rx={64} ry={14} fill={T("#E6E0D4")} {...inkS(2)} />
    <path d="M-64,-156 L-64,-148 Q0,-128 64,-148 L64,-156" fill={T("#C9C2B4")} {...inkS(1.6)} />
    {Array.from({ length: cups }, (_, i) => (
      <g key={i} transform={`translate(${-26 + i * 40},-164)`}>
        <path d="M-10,-16 L10,-16 L8,0 L-8,0 Z" fill={T("#F4EFE2")} {...inkS(1.4)} />
        <ellipse cx={0} cy={1} rx={15} ry={4} fill={T("#F4EFE2")} {...inkS(1.2)} />
      </g>
    ))}
    {glass ? <path d="M34,-196 L50,-196 L46,-164 L38,-164 Z" fill={T("#C9962E")} opacity={0.85} {...inkS(1.2)} /> : null}
  </g>
);

export const BistroChair: React.FC<{ x: number; y: number; k?: number; face?: 1 | -1; T?: Tint }> = ({ x, y, k = 1, face = 1, T = (c) => c }) => {
  const c = T("#3A2A20");
  return (
    <g transform={`translate(${x},${y}) scale(${k * face},${k})`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round">
      <path d="M-30,0 L-26,-92 L30,-92 L34,0" />
      <path d="M-26,-92 L-30,-200 Q-28,-216 -12,-214" />
      <path d="M-28,-150 Q-10,-160 -26,-180" strokeWidth={4} />
      <path d="M-34,-92 L36,-92" strokeWidth={10} stroke={T("#7A5A3E")} />
    </g>
  );
};

// ---- horse and carriage --------------------------------------------------------------------------------------------
/** A horse in profile, facing +x, hooves at y = 0 (withers ~270 high). `p` is the gait phase (radians, advance it
 * with the distance), `gait` "trot" or "walk" or "stand". */
export const Horse: React.FC<{ x: number; y: number; k?: number; face?: 1 | -1; p: number; gait?: "trot" | "walk" | "stand"; coat?: string; T?: Tint; harness?: boolean }> = ({
  x,
  y,
  k = 1,
  face = 1,
  p,
  gait = "trot",
  coat = "#6B4A32",
  T = (c) => c,
  harness = true,
}) => {
  const c = T(coat);
  const cd = dark(c, 0.25);
  const mane = T(dark(coat, 0.55));
  const amp = gait === "stand" ? 0 : gait === "walk" ? 0.6 : 1;
  const bob = gait === "trot" ? Math.sin(p * 2) * 5 : gait === "walk" ? Math.sin(p * 2) * 2 : 0;
  const by = -190 + bob;
  // legs: [hip/shoulder x, phase offset, front?]
  const legs: [number, number, boolean, boolean][] = [
    [98, 0, true, false], // near fore
    [-96, gait === "walk" ? Math.PI * 0.5 : Math.PI, false, false], // near hind (trot: with the far fore)
    [88, Math.PI, true, true], // far fore
    [-104, gait === "walk" ? Math.PI * 1.5 : 0, false, true], // far hind
  ];
  const leg = ([lx, off, front, far]: [number, number, boolean, boolean]) => {
    const ph = p + off;
    const sw = Math.sin(ph) * amp;
    const lift = Math.max(0, Math.cos(ph)) * amp;
    const top: P = [lx, by + 30];
    const a1 = (front ? 1 : -1) * 4 + sw * 26; // upper leg swing (deg, + forward)
    const knee = front ? lift * 70 : -lift * 50; // fore knees fold back, hocks the other way
    const s1 = front ? 72 : 78;
    const s2 = front ? 70 : 72;
    const rad = (d: number) => (d * Math.PI) / 180;
    const K: P = [top[0] + Math.sin(rad(a1)) * s1, top[1] + Math.cos(rad(a1)) * s1];
    const a2 = a1 - knee * (front ? 1 : -0.6) + (front ? 0 : -8);
    const F: P = [K[0] + Math.sin(rad(a2)) * s2, K[1] + Math.cos(rad(a2)) * s2];
    const a3 = a2 - (front ? lift * 40 : lift * 30) + 18;
    const H: P = [F[0] + Math.sin(rad(a3)) * 22, F[1] + Math.cos(rad(a3)) * 22];
    const col = far ? cd : c;
    return (
      <g key={lx}>
        <path d={limb([top, K, F, H], [44, 24, 17, 15])} fill={col} {...inkS(2)} />
        <path d={`M${H[0] - 10},${H[1] - 2} L${H[0] + 12},${H[1] - 2} L${H[0] + 14},${H[1] + 10} L${H[0] - 12},${H[1] + 10} Z`} fill={T("#2A2420")} {...inkS(1.6)} />
        {!far ? <path d={`M${F[0] - 9},${F[1] - 4} q9,10 18,0`} fill={T("#E9E0C8")} opacity={0.0} /> : null}
      </g>
    );
  };
  const head = Math.sin(p * 2) * 2 * amp;
  return (
    <g transform={`translate(${x},${y}) scale(${k * face},${k})`}>
      <ellipse cx={0} cy={4} rx={190} ry={16} fill="url(#gshadow)" />
      {leg(legs[2])}
      {leg(legs[3])}
      {/* tail */}
      <path d={blob([[-132, by - 40], [-150, by - 20], [-168 - Math.sin(p) * 6 * amp, by + 60], [-158 - Math.sin(p) * 10 * amp, by + 130], [-142, by + 70], [-136, by - 10]])} fill={mane} {...inkS(1.8)} />
      {/* body */}
      <path d={blob([[-138, by - 30], [-120, by - 64], [-40, by - 66], [70, by - 60], [128, by - 46], [148, by - 6], [140, by + 38], [80, by + 54], [-20, by + 56], [-110, by + 46], [-142, by + 14]])} fill={c} {...inkS(2.2)} />
      <path d={blob([[-138, by - 30], [-120, by - 64], [-40, by - 66], [70, by - 60], [128, by - 46], [148, by - 6], [140, by + 38], [80, by + 54], [-20, by + 56], [-110, by + 46], [-142, by + 14]])} fill="url(#shD)" />
      {/* neck and head */}
      <g transform={`rotate(${head} 120 ${by - 40})`}>
        <path d={blob([[92, by - 58], [140, by - 120], [188, by - 160], [214, by - 150], [210, by - 120], [168, by - 50], [150, by + 10], [110, by - 10]])} fill={c} {...inkS(2.2)} />
        <path d={blob([[186, by - 166], [206, by - 178], [228, by - 168], [268, by - 104], [276, by - 86], [262, by - 76], [236, by - 84], [200, by - 116]])} fill={c} {...inkS(2.2)} />
        <path d={blob([[198, by - 172], [204, by - 204], [214, by - 176]])} fill={c} {...inkS(1.6)} />
        <path d={blob([[186, by - 168], [186, by - 198], [198, by - 172]])} fill={cd} {...inkS(1.6)} />
        <ellipse cx={222} cy={by - 146} rx={6} ry={5} fill={INK} />
        <ellipse cx={266} cy={by - 92} rx={4} ry={3} fill={INK} opacity={0.7} />
        <path d={curve([[96, by - 62], [130, by - 118], [176, by - 158], [196, by - 170]])} fill="none" stroke={mane} strokeWidth={16} strokeLinecap="round" />
        {harness ? (
          <g>
            <path d={blob([[132, by - 90], [154, by - 108], [176, by - 50], [168, by + 2], [146, by - 10]])} fill={T("#2A1E18")} {...inkS(1.8)} />
            <path d={`M206,${by - 168} L246,${by - 92} M200,${by - 128} L262,${by - 110}`} stroke={T("#2A1E18")} strokeWidth={6} />
            <rect x={210} y={by - 160} width={20} height={16} rx={3} fill={T("#2A1E18")} />
          </g>
        ) : null}
      </g>
      {harness ? <path d={`M20,${by - 66} Q30,${by - 10} 20,${by + 50} M-40,${by - 66} L-40,${by + 52}`} stroke={T("#2A1E18")} strokeWidth={10} fill="none" /> : null}
      {leg(legs[0])}
      {leg(legs[1])}
    </g>
  );
};

/** A closed fiacre (coupé) with its coachman, drawn by one horse, facing +x. `dist` (world units travelled) turns
 * the wheels and the horse's gait. The cabin's window can show a passenger (rendered by the scene with `inside`). */
export const Fiacre: React.FC<{
  x: number;
  y: number;
  k?: number;
  face?: 1 | -1;
  dist: number;
  T?: Tint;
  lamps?: number;
  body?: string;
  coachman?: { look: Look; wear: Wear };
  inside?: React.ReactNode;
  gait?: "trot" | "walk" | "stand";
  tint?: [string, number]; // for the coachman
}> = ({ x, y, k = 1, face = 1, dist, T = (c) => c, lamps = 0, body = "#1E2226", coachman, inside, gait = "trot", tint }) => {
  const b = T(body);
  const wheel = (cx: number, cy: number, r: number) => {
    const a = (dist / r) * (180 / Math.PI);
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r={r} fill="none" stroke={T("#2A2420")} strokeWidth={10} />
        <circle r={r} fill="none" {...inkS(2)} />
        <g transform={`rotate(${a})`}>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 6) * r} y2={Math.sin((i * Math.PI) / 6) * r} stroke={T("#8E2A22")} strokeWidth={5} />
          ))}
        </g>
        <circle r={14} fill={T("#8E2A22")} {...inkS(1.8)} />
      </g>
    );
  };
  const hp = dist / 40; // gait phase
  return (
    <g transform={`translate(${x},${y}) scale(${k * face},${k})`}>
      <ellipse cx={60} cy={4} rx={260} ry={18} fill="url(#gshadow)" />
      <Horse x={330} y={0} p={hp} gait={gait} T={T} />
      {/* shafts */}
      <path d={`M120,-150 L300,-160`} stroke={T("#3A2A20")} strokeWidth={9} />
      {wheel(-110, -96, 96)}
      {/* cabin */}
      <path d="M-200,-130 Q-212,-250 -186,-360 L60,-360 Q86,-300 80,-130 Z" fill={b} {...inkS(2.6)} />
      <path d="M-200,-130 Q-212,-250 -186,-360 L60,-360 Q86,-300 80,-130 Z" fill="url(#shD)" />
      <path d="M-196,-372 L64,-372 L58,-356 L-190,-356 Z" fill={dark(b, 0.2)} {...inkS(2)} />
      <rect x={-96} y={-330} width={120} height={110} rx={10} fill={T("#3A4A56")} {...inkS(2.2)} />
      <g>
        <clipPath id={`fwin${Math.round(x)}`}>
          <rect x={-96} y={-330} width={120} height={110} rx={10} />
        </clipPath>
        <g clipPath={`url(#fwin${Math.round(x)})`}>{inside}</g>
      </g>
      <path d="M-90,-326 L-30,-326 L-80,-226 L-94,-226 Z" fill="#FFFFFF" opacity={0.12} />
      <rect x={-104} y={-338} width={136} height={196} rx={12} fill="none" stroke={T("#C8A040")} strokeWidth={3} />
      <circle cx={18} cy={-196} r={6} fill={T("#C8A040")} />
      <path d="M-200,-150 L80,-150" stroke={T("#C8A040")} strokeWidth={4} />
      {/* coachman's box */}
      <path d="M60,-250 L150,-250 L160,-200 L140,-150 L70,-150 Z" fill={dark(b, 0.1)} {...inkS(2)} />
      {coachman ? (
        <Figure x={92} y={-130} s={0.92} look={coachman.look} wear={coachman.wear} pose={{ hipY: 120, lB: [78, 70], lF: [82, 76], aF: [70, 30], aB: [60, 40], lean: 4 }} shadow={0} tint={tint} />
      ) : null}
      {/* lamps */}
      {[-200, 74].map((lx, i) => (
        <g key={i}>
          {lamps > 0 ? <circle cx={lx} cy={-300} r={70} fill="url(#glowWarm)" opacity={lamps} /> : null}
          <rect x={lx - 12} y={-320} width={24} height={34} fill={lamps > 0 ? T("#FFE3A0") : T("#9AA4A8")} {...inkS(1.6)} />
        </g>
      ))}
      {wheel(150, -72, 72)}
    </g>
  );
};

// ---- ground --------------------------------------------------------------------------------------------------------
/** Cobbled roadway between y0 and y1, from x0 to x1 (rows of setts getting smaller towards the back). */
export const Cobbles: React.FC<{ x0: number; x1: number; y0: number; y1: number; c?: string; T?: Tint; wet?: number }> = ({ x0, x1, y0, y1, c = "#8C8272", T = (cc) => cc, wet = 0 }) => {
  const rows: React.ReactNode[] = [];
  let y = y0;
  let r = 0;
  while (y < y1) {
    const h = 18 + ((y - y0) / (y1 - y0)) * 22;
    const w = h * 1.7;
    const off = (r % 2) * w * 0.5;
    let d = "";
    for (let x = x0 - off; x < x1; x += w) d += `M${x.toFixed(0)},${y.toFixed(0)} l0,${h.toFixed(0)} `;
    rows.push(<path key={r} d={d + `M${x0},${y.toFixed(0)} L${x1},${y.toFixed(0)}`} stroke={dark(T(c), 0.35)} strokeWidth={1.6 + h / 30} opacity={0.55} />);
    y += h;
    r++;
  }
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={T(c)} />
      {rows}
      {wet > 0 ? <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#shU)" opacity={wet} /> : null}
    </g>
  );
};

/** Sidewalk slabs with the curb at the front (y1). */
export const Sidewalk: React.FC<{ x0: number; x1: number; y0: number; y1: number; c?: string; T?: Tint }> = ({ x0, x1, y0, y1, c = "#BDB39C", T = (cc) => cc }) => {
  const h = y1 - y0;
  let d = "";
  for (let i = 1; i < 4; i++) d += `M${x0},${y0 + (h * i) / 4} L${x1},${y0 + (h * i) / 4} `;
  for (let x = x0; x < x1; x += 160) d += `M${x},${y0} l-30,${h} `;
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={h} fill={T(c)} />
      <path d={d} stroke={dark(T(c), 0.25)} strokeWidth={1.6} opacity={0.6} />
      <rect x={x0} y={y1 - 16} width={x1 - x0} height={22} fill={light(T(c), 0.1)} stroke={INK} strokeWidth={1.6} />
    </g>
  );
};
