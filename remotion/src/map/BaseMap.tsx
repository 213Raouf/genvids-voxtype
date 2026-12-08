// The engraved paper map, drawn on a canvas each frame from cached plate geometry:
// sea ground + horizontal engraving, coastal halo with water lines (old copper-plate maps), land with stipple,
// highlighted regions (ochre + hatching, painted in), dashed borders, graticule, inked coastline.
// Line widths and patterns are in SCREEN pixels whatever the zoom: the style stays the same from world to city.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useVideoConfig } from "remotion";
import { geoGraticule, geoPath, type GeoProjection } from "d3-geo";
import type { FeatureCollection, MultiLineString } from "geojson";
import { C, rand, tone } from "../theme";
import type { MapSpec, RegionLayer } from "../types";
import { countryBorders, land, landIn, landMin, stateBorders, type Detail } from "./geo";
import { PLATE, type Geo, type Screen, type View } from "./camera";
import { drawRelief, useReliefImages } from "./relief";

// Water lines skip the islands that are small at this scale (buckets keep the path cache small).
const ISLAND_KM2 = [30000, 3000, 300, 0];
const islandMin = (spanDeg: number) => {
  const want = ((spanDeg * 111) / 30) ** 2;
  return ISLAND_KM2.find((b) => b <= want) ?? 0;
};
// 1:10m coasts are only drawn up close, and only the polygons near the camera (3x3 block of plate cells).
const CELL = 100;

const cache = new Map<string, Path2D>();
const cached = (key: string, make: () => string | null | undefined): Path2D => {
  let p = cache.get(key);
  if (!p) {
    p = new Path2D(make() ?? "");
    cache.set(key, p);
  }
  return p;
};

type Patterns = { sea: CanvasPattern; stipple: CanvasPattern; hatch: CanvasPattern; hatchRed: CanvasPattern };

const tile = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  return c;
};

const makePatterns = (ctx: CanvasRenderingContext2D): Patterns => {
  const ink = C.ink;
  const darkSea = C.seaLine !== C.ink;
  const sea = tile(64, 8, (g) => {
    g.globalAlpha = darkSea ? 0.75 : 0.16;
    g.fillStyle = C.seaLine;
    for (let x = 0; x < 64; x++) g.fillRect(x, 3.5 + Math.sin((x / 64) * Math.PI * 2) * 0.6, 1, 1);
  });
  const stipple = tile(96, 96, (g) => {
    g.fillStyle = ink;
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.08 + rand(`st${i}a`) * 0.1;
      g.beginPath();
      g.arc(rand(`st${i}x`) * 96, rand(`st${i}y`) * 96, 0.6 + rand(`st${i}r`) * 0.7, 0, Math.PI * 2);
      g.fill();
    }
  });
  const hatchTile = (color: string, alpha: number) =>
    tile(11, 11, (g) => {
      g.strokeStyle = color;
      g.globalAlpha = alpha;
      g.lineWidth = 1.3;
      for (const o of [-11, 0, 11]) {
        g.beginPath();
        g.moveTo(o, 11);
        g.lineTo(o + 11, 0);
        g.stroke();
      }
    });
  return {
    sea: ctx.createPattern(sea, "repeat")!,
    stipple: ctx.createPattern(stipple, "repeat")!,
    hatch: ctx.createPattern(hatchTile(ink, 0.32), "repeat")!,
    hatchRed: ctx.createPattern(hatchTile("#5a1410", 0.35), "repeat")!,
  };
};

export type RegionDraw = { layer: RegionLayer; progress: number; alpha: number };

export const BaseMap: React.FC<{
  geo: Geo;
  spec: MapSpec;
  view: View;
  screen: Screen;
  regions: RegionDraw[];
  size?: [number, number]; // canvas size when larger than the frame (tilted map: the far edge must exist)
}> = ({ geo, spec, view, screen, regions, size }) => {
  const vc = useVideoConfig();
  const [width, height] = size ?? [vc.width, vc.height];
  const ref = useRef<HTMLCanvasElement>(null);
  const patterns = useRef<Patterns | null>(null);
  const specKey = useMemo(() => JSON.stringify({ p: spec.projection, r: spec.rotate, pa: spec.parallels }), [spec]);
  const path = useMemo(() => geoPath(geo.proj as GeoProjection), [geo]);
  const reliefImgs = useReliefImages(spec.reliefLayers);

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    if (!patterns.current) patterns.current = makePatterns(ctx);
    const P = patterns.current;
    const spanDeg = (view.w / PLATE) * 360;
    const detail: Detail = spec.detail && spec.detail !== "auto" ? spec.detail : spanDeg > 108 ? "110m" : spanDeg > 4.5 ? "50m" : "10m";
    const cx = Math.floor(view.cx / CELL);
    const cy = Math.floor(view.cy / CELL);
    const landPath = (minKm2: number) => {
      if (detail !== "10m") return cached(`${specKey}:land${detail}>${minKm2}`, () => path(minKm2 > 0 ? landMin(detail, minKm2) : land(detail)));
      return cached(`${specKey}:land10m>${minKm2}@${cx},${cy}`, () => {
        // polygons whose lon/lat box meets a 3x3 block of plate cells around the camera
        const corners = [
          [(cx - 1) * CELL, (cy - 1) * CELL],
          [(cx + 2) * CELL, (cy - 1) * CELL],
          [(cx - 1) * CELL, (cy + 2) * CELL],
          [(cx + 2) * CELL, (cy + 2) * CELL],
        ].map((p) => geo.proj.invert?.(p as [number, number]) ?? [0, 0]);
        const lons = corners.map((c) => c[0]);
        const lats = corners.map((c) => c[1]);
        return path(landIn("10m", minKm2, [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)]));
      });
    };
    const landP = landPath(0);
    const ringsP = landPath(islandMin(spanDeg));
    const k = screen.k;
    const M = new DOMMatrix(screen.m);
    const inv = M.inverse();
    const px = (n: number) => n / k; // screen pixels -> plate units

    // 1. sea ground + engraved horizontal lines (screen space)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.sea;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = P.sea;
    ctx.fillRect(0, 0, width, height);

    ctx.setTransform(...screen.m);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 2. graticule, under the land (old maps draw it on the sea)
    if (spec.graticule !== false) {
      const step = spec.graticule ?? 10;
      const g = cached(`${specKey}:grat${step}`, () => path(geoGraticule().step([step, step])()));
      ctx.setLineDash([px(6), px(7)]);
      ctx.strokeStyle = C.seaLine;
      ctx.globalAlpha = C.seaLine !== C.ink ? 0.7 : 0.2;
      ctx.lineWidth = px(1);
      ctx.stroke(g);
      ctx.setLineDash([]);
    }

    // 3. coastal halo + water lines: rings at growing distance, fading out to sea
    const n = spec.waterlines ?? 4;
    if (n > 0) {
      const gaps = [6, 13, 22, 33, 46, 61].slice(0, n);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.sea;
      ctx.lineWidth = px(2 * (gaps[gaps.length - 1] + 6));
      ctx.stroke(ringsP);
      for (let i = gaps.length - 1; i >= 0; i--) {
        ctx.globalAlpha = C.seaLine !== C.ink ? 1 - i * 0.15 : 0.46 - i * 0.09;
        ctx.strokeStyle = C.seaLine;
        ctx.lineWidth = px(2 * gaps[i] + 1);
        ctx.stroke(ringsP);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = C.sea;
        ctx.lineWidth = px(2 * gaps[i] - 1);
        ctx.stroke(ringsP);
      }
    }

    // 4. land + stipple (pattern kept in screen space)
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.land;
    ctx.fill(landP);
    P.stipple.setTransform(inv);
    ctx.fillStyle = P.stipple;
    ctx.fill(landP);

    // 5. highlighted regions, painted in from their centre
    for (const { layer, progress, alpha } of regions) {
      if (alpha <= 0 || progress <= 0) continue;
      const shape = geo.shape(layer.region);
      const rp = cached(`${specKey}:region:${layer.region}:${JSON.stringify(geo.regions[layer.region])}`, () => path(shape as FeatureCollection));
      ctx.save();
      // regions follow the drawn coast (state and country outlines come from other scales than the land)
      if (layer.landClip !== false) ctx.clip(landP);
      if (progress < 1) {
        const [[x0, y0], [x1, y1]] = path.bounds(shape as FeatureCollection);
        const [cx, cy] = path.centroid(shape as FeatureCollection);
        const R = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(cy - y0, y1 - cy)) * 1.05;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0.001, R * progress), 0, Math.PI * 2);
        ctx.clip();
      }
      ctx.globalAlpha = alpha * (layer.opacity ?? 1);
      ctx.fillStyle = tone(layer.fill, "ochre");
      // paper cut-out: a short hard shadow (screen pixels, the canvas shadow ignores the camera transform)
      ctx.shadowColor = "rgba(45,30,10,0.38)";
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 6;
      ctx.shadowBlur = 3;
      ctx.fill(rp);
      ctx.shadowColor = "transparent";
      if (layer.hatch !== false) {
        const h = layer.fill === "red" ? P.hatchRed : P.hatch;
        h.setTransform(inv);
        ctx.fillStyle = h;
        ctx.fill(rp);
      }
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = px(2.2);
      ctx.stroke(rp);
      ctx.restore();
    }

    // 5b. engraved relief (hachures + shadows), over the land and the painted regions, under borders and coast
    if (spec.reliefLayers?.length) {
      ctx.setTransform(...screen.m);
      drawRelief(ctx, spec.reliefLayers, reliefImgs, view, screen, landP, spec.reliefOpacity ?? 1);
    }

    // 6. borders (dashed), states if asked
    const borders = spec.borders ?? ["countries"];
    if (borders.includes("countries")) {
      const b = cached(`${specKey}:borders${detail}`, () => path(countryBorders(detail) as MultiLineString));
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = px(1.1);
      ctx.setLineDash([px(4), px(3)]);
      ctx.stroke(b);
      ctx.setLineDash([]);
    }
    if (borders.includes("states")) {
      const b = cached(`${specKey}:states`, () => path(stateBorders() as MultiLineString));
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = px(0.9);
      ctx.setLineDash([px(2), px(3)]);
      ctx.stroke(b);
      ctx.setLineDash([]);
    }

    // 7. coastline in ink
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = px(1.7);
    ctx.stroke(landP);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  });

  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0 }} />;
};
