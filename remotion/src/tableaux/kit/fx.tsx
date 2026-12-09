// Effects of the drawn scenes, on twos like the acting: a blast (flash, fireball, shock ring, debris, smoke), smoke
// puffs and steam, a shower of coins, camera flashes. Every function takes `t`, the frames since the effect started.
import React from "react";
import { INK, blob, type P } from "../art";
import { rnd } from "../kit";

const step = (t: number) => Math.floor(t / 2.5) * 2.5;

/** A spiky star polygon (a fireball's edge), its points jittered by seed and time step. */
const spiky = (r: number, n: number, seed: number, t: number, amp = 0.28): string => {
  const pts: P[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = r * (i % 2 ? 1 - amp * 0.9 : 1 + amp * (rnd(seed + i, Math.floor(t / 2.5)) - 0.3));
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")} Z`;
};

/** Smoke puffs rising from (x, y): each puff grows, drifts and fades. `t` frames since it started. */
export const Smoke: React.FC<{ x: number; y: number; t: number; k?: number; n?: number; seed?: number; color?: string; rise?: number; spread?: number; life?: number; o?: number; wind?: number }> = ({
  x,
  y,
  t,
  k = 1,
  n = 9,
  seed = 1,
  color = "#8A8480",
  rise = 6,
  spread = 120,
  life = 60,
  o = 0.85,
  wind = 0,
}) => {
  if (t < 0) return null;
  const ts = step(t);
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      {Array.from({ length: n }, (_, i) => {
        const born = (i / n) * life * 0.6;
        const a = ts - born;
        if (a < 0 || a > life) return null;
        const u = a / life;
        const px = (rnd(seed, i) - 0.5) * spread + wind * a;
        const py = -rise * a * (0.7 + rnd(seed, i + 9) * 0.6);
        const r = 40 + 120 * Math.sqrt(u) * (0.7 + rnd(seed, i + 3) * 0.6);
        return (
          <g key={i} opacity={o * (1 - u) * Math.min(1, a / 4)}>
            <path d={blob([[px - r, py], [px - r * 0.6, py - r * 0.8], [px + r * 0.1, py - r], [px + r * 0.8, py - r * 0.6], [px + r, py + r * 0.1], [px + r * 0.5, py + r * 0.8], [px - r * 0.4, py + r * 0.8]])} fill={color} />
            <path d={blob([[px - r * 0.6, py - r * 0.2], [px - r * 0.2, py - r * 0.75], [px + r * 0.5, py - r * 0.6], [px + r * 0.3, py - r * 0.1]])} fill="#FFFFFF" opacity={0.18} />
          </g>
        );
      })}
    </g>
  );
};

/** An explosion at (x, y): white flash, fireball, shock ring, flying debris, then smoke. `fire` sets the colours
 * (outer, middle, core). `t` frames since the detonation. */
export const Blast: React.FC<{ x: number; y: number; t: number; k?: number; seed?: number; fire?: [string, string, string]; debris?: string; smoke?: string; n?: number }> = ({
  x,
  y,
  t,
  k = 1,
  seed = 1,
  fire = ["#E0662A", "#F6B13A", "#FFF4C8"],
  debris = "#3A2E24",
  smoke = "#6E6662",
  n = 18,
}) => {
  if (t < 0) return null;
  const ts = step(t);
  const grow = 1 - Math.exp(-ts / 3.5);
  const R = 420 * grow;
  const fade = Math.max(0, 1 - Math.max(0, ts - 8) / 16);
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <Smoke x={0} y={-80} t={t - 5} n={16} seed={seed + 40} color={smoke} rise={7} spread={640} life={100} o={0.95} />
      <Smoke x={0} y={60} t={t - 8} n={10} seed={seed + 60} color={smoke} rise={2} spread={1100} life={90} o={0.8} />
      {/* shock ring */}
      {ts < 14 ? <ellipse cx={0} cy={0} rx={200 + ts * 90} ry={(200 + ts * 90) * 0.35} fill="none" stroke="#FFF4C8" strokeWidth={18 * (1 - ts / 14)} opacity={0.8 * (1 - ts / 14)} /> : null}
      {/* fireball */}
      {fade > 0 ? (
        <g opacity={fade}>
          <circle r={R * 1.5} fill="url(#glowFire)" opacity={0.9} />
          <path d={spiky(R, 11, seed, ts)} fill={fire[0]} stroke={INK} strokeWidth={3} />
          <path d={spiky(R * 0.72, 9, seed + 5, ts)} fill={fire[1]} />
          <path d={spiky(R * 0.42, 7, seed + 9, ts, 0.2)} fill={fire[2]} />
        </g>
      ) : null}
      {/* debris on arcs */}
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI * (0.08 + 0.84 * rnd(seed, i));
        const v = 34 + 40 * rnd(seed, i + 20);
        const px = Math.cos(a) * v * ts;
        const py = Math.sin(a) * v * ts + 1.6 * ts * ts;
        const sz = 10 + 22 * rnd(seed, i + 30);
        if (ts > 30) return null;
        return <rect key={i} x={px - sz / 2} y={py - sz / 2} width={sz} height={sz * 0.7} fill={debris} stroke={INK} strokeWidth={1.4} transform={`rotate(${ts * 40 * (rnd(seed, i + 7) - 0.5)} ${px} ${py})`} />;
      })}
      {/* the first flash: a burst of light, not a disc */}
      {ts < 5 ? <circle r={900} fill="url(#glowWarm)" opacity={1 - ts / 5} /> : null}
      {ts < 3 ? <path d={spiky(320, 12, seed + 2, 0, 0.5)} fill="#FFFBEA" opacity={0.9 * (1 - ts / 3)} /> : null}
    </g>
  );
};

/** Coins falling from (x, y0) onto a pile at y1 that grows. */
export const Coins: React.FC<{ x: number; y0: number; y1: number; t: number; n?: number; seed?: number; spread?: number; k?: number }> = ({ x, y0, y1, t, n = 26, seed = 3, spread = 160, k = 1 }) => {
  if (t < 0) return null;
  const ts = step(t);
  const landed = Math.min(n, Math.floor(ts / 2));
  return (
    <g>
      {/* the pile */}
      <path d={`M${x - (60 + landed * 9) * k},${y1} Q${x},${y1 - (20 + landed * 5) * k} ${x + (60 + landed * 9) * k},${y1} Z`} fill="#C9962E" stroke={INK} strokeWidth={2} />
      {Array.from({ length: Math.min(landed, 18) }, (_, i) => (
        <ellipse key={`p${i}`} cx={x + (rnd(seed, i + 50) - 0.5) * (80 + landed * 14) * k} cy={y1 - rnd(seed, i + 60) * (10 + landed * 3) * k} rx={16 * k} ry={6 * k} fill="#E3C46E" stroke={INK} strokeWidth={1.2} />
      ))}
      {/* coins in the air */}
      {Array.from({ length: n }, (_, i) => {
        const a = ts - i * 2;
        if (a < 0) return null;
        const py = y0 + 3.2 * a * a;
        if (py > y1) return null;
        const px = x + (rnd(seed, i) - 0.5) * spread * k;
        const flip = Math.abs(Math.cos(a * 0.9 + i));
        return <ellipse key={i} cx={px} cy={py} rx={16 * k} ry={16 * k * (0.25 + flip * 0.75)} fill="#E3C46E" stroke={INK} strokeWidth={1.4} />;
      })}
    </g>
  );
};

/** Press-camera flashes going off here and there (white stars), on twos. */
export const Flashes: React.FC<{ x0: number; x1: number; y0: number; y1: number; t: number; rate?: number; seed?: number; r?: number }> = ({ x0, x1, y0, y1, t, rate = 0.35, seed = 5, r = 60 }) => {
  if (t < 0) return null;
  const s = Math.floor(t / 2.5);
  return (
    <g style={{ mixBlendMode: "screen" }}>
      {Array.from({ length: 6 }, (_, i) => {
        if (rnd(seed + i, s) > rate) return null;
        const x = x0 + rnd(seed + i, s + 100) * (x1 - x0);
        const y = y0 + rnd(seed + i, s + 200) * (y1 - y0);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r * 3} fill="url(#glowCool)" opacity={0.9} />
            <path d={`M${x - r},${y} L${x + r},${y} M${x},${y - r} L${x},${y + r}`} stroke="#FFFFFF" strokeWidth={6} />
            <circle cx={x} cy={y} r={r * 0.3} fill="#FFFFFF" />
          </g>
        );
      })}
    </g>
  );
};

/** Dust motes or embers drifting in a light shaft. */
export const Motes: React.FC<{ x0: number; x1: number; y0: number; y1: number; t: number; n?: number; seed?: number; color?: string; r?: number; up?: number }> = ({ x0, x1, y0, y1, t, n = 24, seed = 9, color = "#FFF1C8", r = 4, up = 0.6 }) => {
  const ts = step(t);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const h = y1 - y0;
        const y = y1 - ((rnd(seed, i) * h + ts * up * (0.5 + rnd(seed, i + 3))) % h);
        const x = x0 + rnd(seed, i + 7) * (x1 - x0) + Math.sin(ts / 20 + i) * 20;
        return <circle key={i} cx={x} cy={y} r={r * (0.6 + rnd(seed, i + 11))} fill={color} opacity={0.5 + 0.4 * rnd(seed, i + 13)} />;
      })}
    </g>
  );
};

/** Flat drifting clouds and a few birds: a sky that is never empty. */
export const Clouds: React.FC<{ x0: number; x1: number; y0: number; y1: number; t: number; n?: number; seed?: number; color?: string; birds?: number; k?: number }> = ({ x0, x1, y0, y1, t, n = 5, seed = 2, color = "#FFFFFF", birds = 3, k = 1 }) => {
  const ts = step(t);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const w = (260 + rnd(seed, i) * 320) * k;
        const x = x0 + ((rnd(seed, i + 10) * (x1 - x0) + ts * (0.6 + rnd(seed, i + 20) * 0.8)) % (x1 - x0 + w)) - w / 2;
        const y = y0 + rnd(seed, i + 30) * (y1 - y0);
        const h = w * 0.32;
        return (
          <g key={i} opacity={0.85}>
            <path d={blob([[x - w / 2, y], [x - w * 0.3, y - h * 0.7], [x - w * 0.05, y - h], [x + w * 0.2, y - h * 0.8], [x + w * 0.45, y - h * 0.4], [x + w / 2, y], [x, y + h * 0.15]])} fill={color} />
            <path d={`M${x - w / 2},${y} Q${x},${y + h * 0.25} ${x + w / 2},${y}`} fill="none" stroke="#B8C4CC" strokeWidth={4} opacity={0.5} />
          </g>
        );
      })}
      {Array.from({ length: birds }, (_, i) => {
        const x = x0 + ((rnd(seed, i + 50) * (x1 - x0) + ts * 4) % (x1 - x0));
        const y = y0 + rnd(seed, i + 60) * (y1 - y0) * 0.8 + Math.sin(ts / 6 + i) * 10;
        const flap = Math.floor((ts + i * 3) / 5) % 2 ? 14 : -6;
        return <path key={`b${i}`} d={`M${x - 26},${y - flap} Q${x - 12},${y - 10} ${x},${y} Q${x + 12},${y - 10} ${x + 26},${y - flap}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
      })}
    </g>
  );
};
