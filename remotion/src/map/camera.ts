// The map is drawn once on a big "plate" (a fixed projection, PLATE px wide). The camera never re-projects:
// it pans, zooms and rotates the plate (cheap and perfectly stable from frame to frame), like a rostrum camera
// over a printed map. Long moves use van Wijk & Nuij's smooth zoom (d3.interpolateZoom): zoom out, travel, zoom in.
import {
  geoConicEqualArea,
  geoEquirectangular,
  geoMercator,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import { interpolateZoom } from "d3-interpolate";
import type { FeatureCollection } from "geojson";
import { EASE_IN_OUT, type Layout } from "../theme";
import type { CameraKey, GeoRef, LonLat, MapSpec, Place, RegionDef } from "../types";
import { regionShape } from "./geo";

export const PLATE = 4000;

export const makeProjection = (spec: MapSpec): GeoProjection => {
  const sphere = { type: "Sphere" } as const;
  const rot = (spec.rotate ?? [0, 0]) as [number, number];
  switch (spec.projection ?? "mercator") {
    case "naturalEarth":
      return geoNaturalEarth1().rotate(rot).fitWidth(PLATE, sphere);
    case "equirectangular":
      return geoEquirectangular()
        .rotate(rot)
        .scale(PLATE / (2 * Math.PI))
        .translate([PLATE / 2, PLATE / 4]);
    case "conic":
      return geoConicEqualArea()
        .parallels(spec.parallels ?? [30, 60])
        .rotate(rot)
        .fitWidth(PLATE, sphere);
    case "orthographic":
      return geoOrthographic().rotate(rot).fitWidth(PLATE, sphere);
    default:
      return geoMercator()
        .rotate(rot)
        .scale(PLATE / (2 * Math.PI))
        .translate([PLATE / 2, PLATE / 2]);
  }
};

// Everything the camera and the annotations need to turn a GeoRef into plate pixels.
export type Geo = {
  proj: GeoProjection;
  places: Record<string, Place>;
  regions: Record<string, RegionDef>;
  extra: Record<string, FeatureCollection>;
  shape: (id: string) => FeatureCollection;
  lonlat: (ref: GeoRef) => LonLat;
  plate: (ref: GeoRef) => [number, number];
  bounds: (ref: GeoRef) => [[number, number], [number, number]];
};

export const makeGeo = (
  spec: MapSpec,
  places: Record<string, Place>,
  regions: Record<string, RegionDef>,
  extra: Record<string, FeatureCollection>,
): Geo => {
  const proj = makeProjection(spec);
  const path = geoPath(proj);
  const shape = (id: string) => regionShape(id, regions[id], extra);
  const lonlat = (ref: GeoRef): LonLat => {
    if (Array.isArray(ref)) return ref;
    if (places[ref]) return places[ref].at;
    if (regions[ref]) {
      const c = proj.invert?.(path.centroid(shape(ref)));
      if (c) return c as LonLat;
    }
    throw new Error(`Unknown place or region "${ref}" (declare it in storyboard "places" or "regions")`);
  };
  const plate = (ref: GeoRef): [number, number] => {
    if (typeof ref === "string" && !places[ref] && regions[ref]) return path.centroid(shape(ref)) as [number, number];
    const p = proj(lonlat(ref));
    if (!p) throw new Error(`"${ref}" is not visible in this projection`);
    return p as [number, number];
  };
  const bounds = (ref: GeoRef): [[number, number], [number, number]] => {
    if (typeof ref === "string" && !places[ref] && regions[ref]) return path.bounds(shape(ref)) as [[number, number], [number, number]];
    const p = plate(ref);
    return [p, p];
  };
  return { proj, places, regions, extra, shape, lonlat, plate, bounds };
};

// A view: plate point under the focus centre, plate width shown across the focus area, screen rotation.
export type View = { cx: number; cy: number; w: number; rot: number; tilt: number };

const KM_PER_DEG = 111.32;
const MIN_SPAN_KM = 40;

const spanToWidth = (geo: Geo, at: LonLat, km: number) => {
  const dLon = Math.min(359, Math.max(MIN_SPAN_KM, km) / (KM_PER_DEG * Math.max(0.05, Math.cos((at[1] * Math.PI) / 180))));
  const a = geo.proj([at[0] - dLon / 2, at[1]]);
  const b = geo.proj([at[0] + dLon / 2, at[1]]);
  return a && b ? Math.max(1, Math.abs(b[0] - a[0])) : PLATE / 8;
};

export const targetView = (key: CameraKey, geo: Geo, L: Layout): View => {
  const fw = L.focus.x1 - L.focus.x0;
  const fh = L.focus.y1 - L.focus.y0;
  const rot = key.rotate ?? 0;
  const tilt = key.tilt ?? 0;
  if (key.fit?.length) {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const r of key.fit) {
      const [[a, b], [c, d]] = geo.bounds(r);
      x0 = Math.min(x0, a);
      y0 = Math.min(y0, b);
      x1 = Math.max(x1, c);
      y1 = Math.max(y1, d);
    }
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const bw = x1 - x0;
    const bh = y1 - y0;
    if (bw < 2 && bh < 2) {
      const at = geo.proj.invert?.([cx, cy]) as LonLat;
      return { cx, cy, w: spanToWidth(geo, at, key.span ?? 900), rot, tilt };
    }
    const pad = 1 + 2 * (key.pad ?? 0.18);
    // plate width across the focus area so that the box (with its margin) fits both ways
    const w = Math.max(bw * pad, (bh * pad * fw) / fh);
    return { cx, cy, w, rot, tilt };
  }
  const center = key.center ?? [0, 20];
  const [cx, cy] = geo.plate(center);
  return { cx, cy, w: spanToWidth(geo, geo.lonlat(center), key.span ?? 2500), rot, tilt };
};

// Camera state at a frame: the moves of the storyboard, each starting from wherever the previous one left the view
// (including the slow drift that keeps a held map alive), so cuts inside a move never jump.
export type CamTrack = { keys: CameraKey[]; targets: View[]; durs: number[] };

export const buildTrack = (keys: CameraKey[], geo: Geo, L: Layout, fps: number): CamTrack => {
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  if (!sorted.length) sorted.push({ at: 0, dur: 0, move: "cut", center: [0, 20], span: 20000 });
  const targets = sorted.map((k) => targetView(k, geo, L));
  const durs = sorted.map((k, i) => {
    if (k.move === "cut" || i === 0) return k.move === "cut" ? 0 : Math.max(1, k.dur);
    if (k.dur > 0) return k.dur;
    // automatic: from the length of the smooth-zoom path (d3's duration is proportional to it), 0.7 to 2.4 s
    const a = targets[i - 1];
    const b = targets[i];
    const s = interpolateZoom([a.cx / a.w, a.cy / a.w, 1], [b.cx / a.w, b.cy / a.w, b.w / a.w]).duration / 1000;
    return Math.round(Math.min(2.4, Math.max(0.7, 0.5 + 0.35 * s)) * fps);
  });
  return { keys: sorted, targets, durs };
};

const drifted = (v: View, sinceArrival: number, drift: number, fps: number): View => {
  if (sinceArrival <= 0 || drift <= 0) return v;
  const grow = Math.min(0.1, (drift * sinceArrival) / fps);
  return { ...v, w: v.w / (1 + grow) };
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const viewAt = (track: CamTrack, frame: number, fps: number): View => {
  const { keys, targets, durs } = track;
  let view = targets[0];
  let arrived = keys[0].at + durs[0];
  let drift = keys[0].drift ?? 0.012;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (i > 0 && k.at > frame) break;
    const start = i === 0 ? targets[0] : drifted(view, k.at - arrived, drift, fps);
    const end = targets[i];
    const d = durs[i];
    if (i > 0 && d > 0 && frame < k.at + d) {
      const t = EASE_IN_OUT(Math.min(1, Math.max(0, (frame - k.at) / d)));
      if (k.move === "fly") {
        const z = interpolateZoom([start.cx, start.cy, start.w], [end.cx, end.cy, end.w]);
        const [cx, cy, w] = z(t);
        return { cx, cy, w, rot: lerp(start.rot, end.rot, t), tilt: lerp(start.tilt, end.tilt, t) };
      }
      // glide: straight pan, zoom interpolated in log space (constant perceived speed)
      return {
        cx: lerp(start.cx, end.cx, t),
        cy: lerp(start.cy, end.cy, t),
        w: Math.exp(lerp(Math.log(start.w), Math.log(end.w), t)),
        rot: lerp(start.rot, end.rot, t),
        tilt: lerp(start.tilt, end.tilt, t),
      };
    }
    view = end;
    arrived = k.at + d;
    drift = k.drift ?? 0.012;
  }
  return drifted(view, frame - arrived, drift, fps);
};

// Plate -> screen for a view: the matrix used by the canvas, and a point function for the SVG annotations.
export type Screen = {
  k: number;
  m: [number, number, number, number, number, number]; // canvas setTransform(a, b, c, d, e, f)
  toScreen: (p: [number, number]) => [number, number];
  fx: number;
  fy: number;
};

export const screenFor = (v: View, L: Layout): Screen => {
  const fw = L.focus.x1 - L.focus.x0;
  const fx = (L.focus.x0 + L.focus.x1) / 2;
  const fy = (L.focus.y0 + L.focus.y1) / 2;
  const k = fw / v.w;
  const r = (v.rot * Math.PI) / 180;
  const a = k * Math.cos(r);
  const b = k * Math.sin(r);
  const c = -b;
  const d = a;
  const e = fx - (a * v.cx + c * v.cy);
  const f = fy - (b * v.cx + d * v.cy);
  return {
    k,
    m: [a, b, c, d, e, f],
    toScreen: ([x, y]) => [a * x + c * y + e, b * x + d * y + f],
    fx,
    fy,
  };
};

/** The same view drawn on a canvas offset by (dx, dy) (a larger sheet whose top-left is off screen). */
export const shiftScreen = (S: Screen, dx: number, dy: number): Screen => {
  const [a, b, c, d, e, f] = S.m;
  return { ...S, m: [a, b, c, d, e + dx, f + dy], toScreen: (p) => { const q = S.toScreen(p); return [q[0] + dx, q[1] + dy]; }, fx: S.fx + dx, fy: S.fy + dy };
};
