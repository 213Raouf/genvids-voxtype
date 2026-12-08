// 2.5D: the map sheet leans back (CSS perspective + rotateX) around the focus centre, like a print on a table seen
// from a chair. Screen points of the flat map (notes "near" a place, match-cut origins) go through the same transform.
import type { Layout } from "../theme";

export const PERSPECTIVE = 1500;

export type Tilt = { deg: number; scale: number; ox: number; oy: number };

export const tiltFor = (deg: number, L: Layout): Tilt => ({
  deg,
  scale: 1 + Math.max(0, deg) * 0.0065, // fill the corners that the far edge leaves uncovered
  ox: (L.focus.x0 + L.focus.x1) / 2,
  oy: (L.focus.y0 + L.focus.y1) / 2 + 120 * (L.w / 1080),
});

export const tiltCss = (t: Tilt) =>
  t.deg === 0 ? undefined : `perspective(${PERSPECTIVE}px) rotateX(${t.deg}deg) scale(${t.scale})`;

/** Flat-map screen point -> where it is drawn once the sheet is tilted. */
export const tiltPoint = (t: Tilt, [x, y]: [number, number]): [number, number] => {
  if (t.deg === 0) return [x, y];
  const r = (t.deg * Math.PI) / 180;
  const dx = (x - t.ox) * t.scale;
  const dy = (y - t.oy) * t.scale;
  const z = -dy * Math.sin(r); // above the origin: further away
  const k = PERSPECTIVE / (PERSPECTIVE - z);
  return [t.ox + dx * k, t.oy + dy * Math.cos(r) * k];
};
