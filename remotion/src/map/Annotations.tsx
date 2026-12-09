// Everything drawn ON the map but in screen pixels (constant size whatever the zoom): routes, pins, labels,
// cut-outs, marker arrows and circles, zones, front lines, ocean names, compass rose, old-map cartouche.
// Positions follow the camera every frame; animations move on twos (stutter) for the collage feel.
import React, { useMemo } from "react";
import { interpolate } from "remotion";
import { geoCircle, geoInterpolate } from "d3-geo";
import { C, ENGRAVED, EASE, MARKER, SERIF, TYPE, clamp, rand, stepped, tone } from "../theme";
import type {
  ArrowLayer,
  CircleLayer,
  GeoRef,
  IconLayer,
  LabelLayer,
  LineLayer,
  MapLayer,
  MapSpec,
  PinLayer,
  RouteLayer,
  ZoneLayer,
} from "../types";
import { IconArt, iconRatio } from "../components/icons";
import { PLATE, type Geo, type Screen, type View } from "./camera";

type Ctx = { geo: Geo; S: Screen; frame: number; step: number };
type Pt = [number, number];

const EXIT = 8; // frames of fade-out after a layer's end

export const lifeAlpha = (frame: number, from: number, to: number) =>
  frame < from ? 0 : frame <= to ? 1 : interpolate(frame, [to, to + EXIT], [1, 0], clamp);

const pathD = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

// part of a polyline, by fraction of its length
const partial = (pts: Pt[], t: number): { pts: Pt[]; head: Pt; angle: number } => {
  if (pts.length < 2) return { pts, head: pts[0] ?? [0, 0], angle: 0 };
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    seg.push(d);
    total += d;
  }
  let left = total * Math.min(1, Math.max(0, t));
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const d = seg[i - 1];
    if (left >= d) {
      out.push(pts[i]);
      left -= d;
      continue;
    }
    const f = d ? left / d : 0;
    out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]);
    break;
  }
  const a = out[Math.max(0, out.length - 2)];
  const b = out[out.length - 1];
  return { pts: out, head: b, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
};

// plate polyline of a route: arc (quadratic curve), great circle, or straight, through optional via points
const routePlate = (geo: Geo, refs: GeoRef[], curve: string, bend: number): Pt[] => {
  const out: Pt[] = [];
  for (let s = 0; s < refs.length - 1; s++) {
    const A = geo.plate(refs[s]);
    const B = geo.plate(refs[s + 1]);
    const N = 48;
    for (let i = s ? 1 : 0; i <= N; i++) {
      const t = i / N;
      if (curve === "great") {
        const ll = geoInterpolate(geo.lonlat(refs[s]), geo.lonlat(refs[s + 1]))(t);
        const p = geo.proj(ll);
        if (p) out.push(p as Pt);
      } else if (curve === "straight") {
        out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
      } else {
        const mx = (A[0] + B[0]) / 2;
        const my = (A[1] + B[1]) / 2;
        const dx = B[0] - A[0];
        const dy = B[1] - A[1];
        const cx = mx - dy * bend;
        const cy = my + dx * bend;
        const u = 1 - t;
        out.push([u * u * A[0] + 2 * u * t * cx + t * t * B[0], u * u * A[1] + 2 * u * t * cy + t * t * B[1]]);
      }
    }
  }
  return out;
};

const DASH: Record<string, string | undefined> = { dashed: "16 11", dotted: "1 11", solid: undefined, marker: undefined, front: undefined };

const drawT = (c: Ctx, from: number, draw = 24) => EASE(interpolate(stepped(c.frame - from, c.step), [0, Math.max(1, draw)], [0, 1], clamp));
const popT = (c: Ctx, from: number, d = 8) => interpolate(stepped(c.frame - from, c.step), [0, d], [0, 1], { ...clamp, easing: EASE });

const Route: React.FC<{ l: RouteLayer; c: Ctx }> = ({ l, c }) => {
  const plate = useMemo(
    () => routePlate(c.geo, [l.from, ...(l.via ?? []), l.to], l.curve ?? "arc", l.bend ?? 0.18),
    [c.geo, l.from, l.to, l.via, l.curve, l.bend],
  );
  const scr = plate.map(c.S.toScreen);
  const t = drawT(c, l.t0, l.draw);
  const { pts, head, angle } = partial(scr, t);
  const color = tone(l.color, l.style === "marker" ? "red" : "ink");
  const w = l.width ?? (l.style === "marker" ? 12 : 5);
  const dir = Math.cos(angle) < 0 ? -1 : 1;
  const mid = partial(scr, 0.5).head;
  return (
    <>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        {l.casing ? (
          // a darker edge under each dash: a light line (gold on paper) stays readable on a pale map
          <path d={pathD(pts)} fill="none" stroke={tone(l.casing, "ink")} strokeWidth={w + 6} strokeDasharray={DASH[l.style ?? "dashed"]} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        ) : null}
        <path
          d={pathD(pts)}
          fill="none"
          stroke={color}
          strokeWidth={w}
          strokeDasharray={DASH[l.style ?? "dashed"]}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={l.style === "marker" ? 0.85 : 0.92}
          style={l.style === "marker" ? { mixBlendMode: "multiply" } : undefined}
        />
        {l.arrow !== false && t > 0.05 ? (
          <path
            d={`M${-w * 2.6} ${-w * 1.8} L0 0 L${-w * 2.6} ${w * 1.8}`}
            transform={`translate(${head[0]} ${head[1]}) rotate(${(angle * 180) / Math.PI})`}
            fill="none"
            stroke={color}
            strokeWidth={w * 0.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
      </svg>
      {l.traveler && t > 0 && t < 1.001 ? (
        <div
          style={{
            position: "absolute",
            left: head[0],
            top: head[1],
            transform: `translate(-50%, -62%) rotate(${Math.max(-18, Math.min(18, ((angle * 180) / Math.PI) * (dir > 0 ? 1 : -1) * 0.3))}deg)`,
          }}
        >
          <IconArt name={l.traveler} size={l.travelerSize ?? 110} flip={dir < 0} accent={l.travelerAccent} />
        </div>
      ) : null}
      {l.label && t > 0.6 ? <Tag x={mid[0]} y={mid[1] - 34} text={l.label} style="tag" alpha={popT(c, l.t0 + (l.draw ?? 24) * 0.6)} /> : null}
    </>
  );
};

// Paper knock-out behind map lettering, so a name stays readable across coast, hatching and borders.
const halo = (col: string) =>
  [[2, 0], [-2, 0], [0, 2], [0, -2], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]].map(([x, y]) => `${x}px ${y}px 0 ${col}`).join(", ") + `, 0 0 8px ${col}`;

const Tag: React.FC<{ x: number; y: number; text: string; style?: string; alpha?: number; size?: number; rot?: number; color?: string; anchor?: "left" | "center" | "right" }> = ({
  x,
  y,
  text,
  style = "tag",
  alpha = 1,
  size,
  rot = 0,
  color,
  anchor = "center",
}) => {
  const tx = anchor === "left" ? "0%" : anchor === "right" ? "-100%" : "-50%";
  const base: React.CSSProperties = { position: "absolute", left: x, top: y, transform: `translate(${tx}, -50%) rotate(${rot}deg)`, opacity: alpha, whiteSpace: "nowrap" };
  if (style === "tag")
    return (
      <div style={{ ...base, background: C.marker, color: C.ink, fontFamily: TYPE, fontWeight: 700, fontSize: size ?? 30, letterSpacing: 3, padding: "3px 12px 1px", textTransform: "uppercase", boxShadow: "0 3px 0 rgba(0,0,0,0.18)" }}>
        {text}
      </div>
    );
  if (style === "marker")
    return <div style={{ ...base, fontFamily: MARKER, fontSize: size ?? 46, color: tone(color, "ink"), lineHeight: 1 }}>{text}</div>;
  if (style === "serif")
    return <div style={{ ...base, fontFamily: SERIF, fontStyle: "italic", fontSize: size ?? 38, color: tone(color, "ink"), textShadow: `0 0 6px ${C.land}, 0 0 3px ${C.land}` }}>{text}</div>;
  if (style === "ocean")
    return (
      <div style={{ ...base, fontFamily: ENGRAVED, fontStyle: "italic", fontSize: size ?? 36, letterSpacing: "0.32em", color: tone(color, "seaInk"), opacity: alpha * 0.72, textTransform: "uppercase" }}>
        {text}
      </div>
    );
  // caps / country
  return (
    <div
      style={{
        ...base,
        fontFamily: ENGRAVED,
        fontSize: size ?? (style === "country" ? 34 : 30),
        letterSpacing: "0.22em",
        color: tone(color, "ink"),
        textTransform: "uppercase",
        textShadow: halo(C.land),
      }}
    >
      {text}
    </div>
  );
};

const Pin: React.FC<{ l: PinLayer; c: Ctx }> = ({ l, c }) => {
  const [x, y] = c.S.toScreen(c.geo.plate(l.at));
  const p = popT(c, l.t0, 6);
  const col = tone(l.color, l.style === "x" ? "red" : "ink");
  const s = interpolate(p, [0, 1], [2.2, 1]);
  const side = l.side ?? "right";
  const off = { right: [24, 0], left: [-24, 0], top: [0, -40], bottom: [0, 40] }[side] as Pt;
  return (
    <>
      <svg style={{ position: "absolute", left: x - 40, top: y - 40, overflow: "visible", opacity: p }} width={80} height={80}>
        <g transform={`translate(40 40) scale(${s})`}>
          {l.style === "x" ? (
            <path d="M-13 -13 L13 13 M13 -13 L-13 13" stroke={col} strokeWidth={7} strokeLinecap="round" />
          ) : l.style === "star" ? (
            <path d="M0 -17 L5 -5 L17 -5 L7 3 L11 15 L0 8 L-11 15 L-7 3 L-17 -5 L-5 -5 Z" fill={col} stroke={C.card} strokeWidth={2} />
          ) : l.style === "ring" ? (
            <circle r={14 + 6 * Math.sin(c.frame / 5)} fill="none" stroke={col} strokeWidth={4} />
          ) : l.style === "none" ? null : (
            <>
              <circle r={17} fill="none" stroke={col} strokeWidth={2.5} />
              <circle r={8} fill={col} />
            </>
          )}
        </g>
      </svg>
      {l.label ? (
        <Tag
          x={x + off[0]}
          y={y + off[1]}
          text={l.label}
          style={l.labelStyle ?? "tag"}
          alpha={popT(c, l.t0 + 3, 6)}
          anchor={side === "right" ? "left" : side === "left" ? "right" : "center"}
        />
      ) : null}
    </>
  );
};

const Label: React.FC<{ l: LabelLayer; c: Ctx }> = ({ l, c }) => {
  const [x, y] = c.S.toScreen(c.geo.plate(l.at));
  return <Tag x={x} y={y} text={l.text} style={l.style ?? "caps"} size={l.size} rot={l.rot} color={l.color} alpha={popT(c, l.t0, 8)} />;
};

const Icon: React.FC<{ l: IconLayer; c: Ctx }> = ({ l, c }) => {
  const [x0, y0] = c.S.toScreen(c.geo.plate(l.at));
  const n = Math.max(1, l.count ?? 1);
  const size = l.size ?? 120;
  const spread = l.spread ?? size * 0.9;
  const items = [];
  for (let i = 0; i < n; i++) {
    // sunflower scatter: evenly spread, never stacked, a little jitter so it doesn't look like a grid
    const a = i * 2.39996 + rand(`${l.id}a`) * Math.PI * 2 + (rand(`${l.id}a${i}`) - 0.5) * 0.6;
    const r = n > 1 ? Math.sqrt((i + 0.5) / n) * spread * (0.85 + rand(`${l.id}r${i}`) * 0.3) : 0;
    const x = x0 + (l.dx ?? 0) + Math.cos(a) * r;
    const y = y0 + (l.dy ?? 0) + Math.sin(a) * r * 0.6;
    const from = l.t0 + i * 3;
    const f = stepped(c.frame - from, c.step);
    if (f < 0) continue;
    const anim = l.anim ?? "pop";
    let ty = 0;
    let sc = 1;
    let op = 1;
    let rot = (l.rot ?? 0) + (n > 1 ? (rand(`${l.id}t${i}`) - 0.5) * 40 : 0);
    if (anim === "pop") sc = interpolate(f, [0, 4, 8], [0.3, 1.12, 1], clamp);
    if (anim === "drop") {
      ty = interpolate(f, [0, 8, 11, 14], [-320, 0, -18, 0], clamp);
      op = interpolate(f, [0, 2], [0, 1], clamp);
    }
    if (anim === "splash") {
      ty = interpolate(f, [0, 8, 26], [-300, 0, 26], clamp);
      op = interpolate(f, [0, 2, 16, 26], [0, 1, 1, 0.0], clamp);
      rot += interpolate(f, [0, 26], [0, 40], clamp);
      sc = interpolate(f, [8, 26], [1, 0.7], clamp);
    }
    if (anim === "bob") ty = Math.sin((c.frame + i * 7) / 8) * 6;
    if (anim === "shake") rot += Math.sin(c.frame * 1.7) * interpolate(f, [0, 12], [10, 2], clamp);
    if (anim !== "drop" && anim !== "splash" && anim !== "none") ty += Math.sin((c.frame + i * 11) / 14) * 3;
    items.push(
      <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translateY(${ty}px) rotate(${rot}deg) scale(${sc})`, opacity: op }}>
        <IconArt name={l.icon} size={size} style={l.style} flip={l.flip} />
      </div>,
    );
    if (anim === "splash" && f >= 7 && f < 24) {
      const s2 = interpolate(f, [7, 11, 24], [0.4, 1, 0.9], clamp);
      items.push(
        <div key={`s${i}`} style={{ position: "absolute", left: x, top: y + size * 0.25, transform: `translate(-50%, -60%) scale(${s2})`, opacity: interpolate(f, [7, 9, 18, 24], [0, 1, 1, 0], clamp) }}>
          <IconArt name="splash" size={size * 1.1} style="cutout" />
        </div>,
      );
    }
  }
  return (
    <>
      {items}
      {l.label ? <Tag x={x0 + (l.dx ?? 0)} y={y0 + (l.dy ?? 0) + size * iconRatio(l.icon) * 0.62 + 26} text={l.label} style="tag" alpha={popT(c, l.t0 + 4, 6)} /> : null}
    </>
  );
};

// hand-drawn marker stroke: a curve with a slight wobble (seeded), drawn on
const wobble = (pts: Pt[], seed: string, amp: number): Pt[] =>
  pts.map((p, i) => [p[0] + (rand(`${seed}x${Math.floor(i / 6)}`) - 0.5) * amp, p[1] + (rand(`${seed}y${Math.floor(i / 6)}`) - 0.5) * amp]);

const Arrow: React.FC<{ l: ArrowLayer; c: Ctx }> = ({ l, c }) => {
  const A = c.S.toScreen(c.geo.plate(l.from));
  const B = c.S.toScreen(c.geo.plate(l.to));
  const bend = l.bend ?? 0.25;
  const pts: Pt[] = [];
  const mx = (A[0] + B[0]) / 2 - (B[1] - A[1]) * bend;
  const my = (A[1] + B[1]) / 2 + (B[0] - A[0]) * bend;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const u = 1 - t;
    pts.push([u * u * A[0] + 2 * u * t * mx + t * t * B[0], u * u * A[1] + 2 * u * t * my + t * t * B[1]]);
  }
  // stop short of the target so the head does not cover it
  const body = partial(pts, 0.9).pts;
  const { pts: shown, head, angle } = partial(wobble(body, l.id, 3), drawT(c, l.t0, l.draw ?? 16));
  const col = tone(l.color, "red");
  const w = l.width ?? 13;
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible", mixBlendMode: "multiply" }} width="100%" height="100%">
      <path d={pathD(shown)} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
      {drawT(c, l.t0, l.draw ?? 16) > 0.97 ? (
        <path d={`M${-w * 2.4} ${-w * 2} L0 0 L${-w * 2.4} ${w * 2}`} transform={`translate(${head[0]} ${head[1]}) rotate(${(angle * 180) / Math.PI})`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
      ) : null}
    </svg>
  );
};

const Circle: React.FC<{ l: CircleLayer; c: Ctx }> = ({ l, c }) => {
  const [x, y] = c.S.toScreen(c.geo.plate(l.at));
  const r = l.r ?? 80;
  const pts: Pt[] = [];
  const turns = 1.12;
  for (let i = 0; i <= 64; i++) {
    const a = -Math.PI * 0.6 + (i / 64) * Math.PI * 2 * turns;
    const rr = r * (1 + 0.06 * Math.sin(i / 5) + (i / 64) * 0.08);
    pts.push([x + Math.cos(a) * rr * 1.18, y + Math.sin(a) * rr * 0.86]);
  }
  const { pts: shown } = partial(pts, drawT(c, l.t0, l.draw ?? 12));
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible", mixBlendMode: "multiply" }} width="100%" height="100%">
      <path d={pathD(shown)} fill="none" stroke={tone(l.color, "red")} strokeWidth={9} strokeLinecap="round" opacity={0.88} />
    </svg>
  );
};

const Zone: React.FC<{ l: ZoneLayer; c: Ctx }> = ({ l, c }) => {
  const ring = useMemo(() => {
    const poly = geoCircle().center(c.geo.lonlat(l.at)).radius(l.km / 111.32).precision(4)();
    return poly.coordinates[0].map((ll) => c.geo.proj(ll as [number, number])).filter(Boolean) as Pt[];
  }, [c.geo, l.at, l.km]);
  const pts = ring.map(c.S.toScreen);
  const p = popT(c, l.t0, 10);
  const col = tone(l.color, "red");
  const id = `zh${l.id}`;
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible", opacity: p }} width="100%" height="100%">
      <defs>
        <pattern id={id} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 V12" stroke={col} strokeWidth={3} opacity={0.5} />
        </pattern>
      </defs>
      <path d={pathD(pts) + "Z"} fill={`url(#${id})`} stroke={col} strokeWidth={4} strokeDasharray="12 8" />
    </svg>
  );
};

const Line: React.FC<{ l: LineLayer; c: Ctx }> = ({ l, c }) => {
  const plate = useMemo(() => l.points.map((r) => c.geo.plate(r)), [c.geo, l.points]);
  const scr = plate.map(c.S.toScreen);
  const t = drawT(c, l.t0, l.draw ?? 20);
  const { pts } = partial(scr, t);
  const col = tone(l.color, "red");
  const w = l.width ?? (l.style === "front" ? 9 : 5);
  const ticks: React.ReactNode[] = [];
  if (l.style === "front") {
    for (let i = 1; i < pts.length; i += 3) {
      const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
      ticks.push(<path key={i} d="M0 0 L0 -16" transform={`translate(${pts[i][0]} ${pts[i][1]}) rotate(${(a * 180) / Math.PI})`} stroke={col} strokeWidth={6} strokeLinecap="round" />);
    }
  }
  const mid = partial(scr, 0.5).head;
  return (
    <>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        <path d={pathD(pts)} fill="none" stroke={col} strokeWidth={w} strokeDasharray={l.style === "dashed" ? "18 10" : undefined} strokeLinecap="round" strokeLinejoin="round" />
        {ticks}
      </svg>
      {l.label && t > 0.7 ? <Tag x={mid[0]} y={mid[1] - 40} text={l.label} style="tag" /> : null}
    </>
  );
};

// ---- base decorations: ocean names, compass rose, cartouche
const OCEANS: [string, [number, number], "ocean" | "sea"][] = [
  ["Atlantic Ocean", [-38, 33], "ocean"],
  ["Atlantic Ocean", [-18, -18], "ocean"],
  ["Pacific Ocean", [-140, 18], "ocean"],
  ["Pacific Ocean", [168, 22], "ocean"],
  ["Indian Ocean", [80, -18], "ocean"],
  ["Mediterranean Sea", [17.5, 34.6], "sea"],
  ["North Sea", [3.5, 56.2], "sea"],
  ["Caribbean Sea", [-75, 14.5], "sea"],
  ["Gulf of Mexico", [-90.5, 25.2], "sea"],
  ["Arabian Sea", [64, 14], "sea"],
  ["Bay of Bengal", [88.5, 14.5], "sea"],
  ["South China Sea", [114, 13], "sea"],
  ["Black Sea", [34.2, 43.4], "sea"],
  ["Baltic Sea", [19.2, 57.2], "sea"],
  ["Sea of Japan", [134.5, 40.5], "sea"],
  ["Red Sea", [38.6, 20.6], "sea"],
  ["Gulf of Aden", [48.5, 12.6], "sea"],
  ["Persian Gulf", [51.6, 26.9], "sea"],
  ["English Channel", [-1.6, 50.1], "sea"],
];

// French names of the OCEANS labels (map.lang = "fr")
const OCEANS_FR: Record<string, string> = {
  "Atlantic Ocean": "Océan Atlantique",
  "Pacific Ocean": "Océan Pacifique",
  "Indian Ocean": "Océan Indien",
  "Mediterranean Sea": "Mer Méditerranée",
  "North Sea": "Mer du Nord",
  "Caribbean Sea": "Mer des Caraïbes",
  "Gulf of Mexico": "Golfe du Mexique",
  "Arabian Sea": "Mer d'Arabie",
  "Bay of Bengal": "Golfe du Bengale",
  "South China Sea": "Mer de Chine méridionale",
  "Black Sea": "Mer Noire",
  "Baltic Sea": "Mer Baltique",
  "Sea of Japan": "Mer du Japon",
  "Red Sea": "Mer Rouge",
  "Gulf of Aden": "Golfe d'Aden",
  "Persian Gulf": "Golfe Persique",
  "English Channel": "La Manche",
};
const CARTOUCHE_HEAD: Record<string, string> = { en: "A NEW MAP OF", fr: "NOUVELLE CARTE DE" };

const BaseDecor: React.FC<{ spec: MapSpec; c: Ctx; view: View; w: number; h: number }> = ({ spec, c, view, w, h }) => {
  const spanDeg = (view.w / PLATE) * 360;
  const out: React.ReactNode[] = [];
  if (spec.oceanLabels !== false) {
    OCEANS.forEach(([name, ll, kind], i) => {
      const p = c.geo.proj(ll);
      if (!p) return;
      const [x, y] = c.S.toScreen(p as Pt);
      if (x < -300 || x > w + 300 || y < -100 || y > h + 100) return;
      const a = kind === "ocean" ? interpolate(spanDeg, [12, 22], [0, 1], clamp) : interpolate(spanDeg, [2, 4, 45, 70], [0, 1, 1, 0], clamp);
      if (a <= 0) return;
      out.push(<Tag key={`o${i}`} x={x} y={y} text={spec.lang === "fr" ? OCEANS_FR[name] ?? name : name} style="ocean" size={kind === "ocean" ? 38 : 27} alpha={a} />);
    });
  }
  if (spec.compass) {
    const [x, y] = c.S.toScreen(c.geo.plate(spec.compass));
    out.push(
      <div key="compass" style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", opacity: 0.75 }}>
        <IconArt name="compass" size={150} style="ink" />
      </div>,
    );
  }
  const ct = spec.cartouche;
  const ca = ct ? (c.frame < (ct.t0 ?? 0) ? 0 : lifeAlpha(c.frame, ct.t0 ?? 0, ct.t1 ?? 1e9)) : 0;
  if (ct && ca > 0) {
    // kept inside the safe area: a title box half off screen reads as a mistake
    const hw = (Math.max(ct.title.length * 26, (ct.sub ?? "").length * 10) + 70) / 2;
    const hh = ct.sub ? 62 : 48;
    let [x, y] = ct.at ? c.S.toScreen(c.geo.plate(ct.at)) : [70 + hw, 1060];
    x = Math.min(Math.max(x, 70 + hw), w - 150 - hw);
    y = Math.min(Math.max(y, 230 + hh), 1160 - hh);
    const pop = interpolate(stepped(c.frame - (ct.t0 ?? 0), c.step), [0, 6], [0.9, 1], { ...clamp, easing: EASE });
    out.push(
      <div
        key="cartouche"
        style={{
          position: "absolute",
          left: x,
          top: y,
          opacity: ca,
          transform: `translate(-50%, -50%) rotate(-1.5deg) scale(${pop})`,
          background: C.card,
          border: `2px solid ${C.ink}`,
          outline: `1px solid ${C.ink}`,
          outlineOffset: -8,
          padding: "16px 30px 14px",
          textAlign: "center",
          boxShadow: "0 8px 18px rgba(40,30,10,0.25)",
        }}
      >
        <div style={{ fontFamily: ENGRAVED, fontSize: 15, letterSpacing: "0.3em", color: C.inkSoft }}>{CARTOUCHE_HEAD[spec.lang ?? "en"] ?? CARTOUCHE_HEAD.en}</div>
        <div style={{ fontFamily: ENGRAVED, fontSize: 30, letterSpacing: "0.12em", color: C.ink, textTransform: "uppercase", whiteSpace: "nowrap" }}>{ct.title}</div>
        {ct.sub ? <div style={{ fontFamily: ENGRAVED, fontStyle: "italic", fontSize: 18, color: C.inkSoft }}>{ct.sub}</div> : null}
      </div>,
    );
  }
  return <>{out}</>;
};

export const Annotations: React.FC<{
  geo: Geo;
  S: Screen;
  view: View;
  spec: MapSpec;
  layers: MapLayer[];
  frame: number;
  step: number;
  w: number;
  h: number;
}> = ({ geo, S, view, spec, layers, frame, step, w, h }) => {
  const c: Ctx = { geo, S, frame, step };
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BaseDecor spec={spec} c={c} view={view} w={w} h={h} />
      {layers.map((l) => {
        if (l.kind === "region") return null;
        const a = lifeAlpha(frame, l.t0, l.t1);
        if (a <= 0) return null;
        let el: React.ReactNode = null;
        if (l.kind === "route") el = <Route l={l} c={c} />;
        else if (l.kind === "pin") el = <Pin l={l} c={c} />;
        else if (l.kind === "label") el = <Label l={l} c={c} />;
        else if (l.kind === "icon") el = <Icon l={l} c={c} />;
        else if (l.kind === "arrow") el = <Arrow l={l} c={c} />;
        else if (l.kind === "circle") el = <Circle l={l} c={c} />;
        else if (l.kind === "zone") el = <Zone l={l} c={c} />;
        else if (l.kind === "line") el = <Line l={l} c={c} />;
        return (
          <div key={l.id} style={{ position: "absolute", inset: 0, opacity: a }}>
            {el}
          </div>
        );
      })}
    </div>
  );
};
