// Geographic data, bundled (no network at render time):
// - world-atlas (Natural Earth 1:50m and 1:110m countries + land, public domain data, ISC packaging)
// - us-atlas (US Census cartographic boundaries 1:10m, public domain data, ISC packaging)
// Episodes can add their own GeoJSON (hand-traced historical borders...) through storyboard "regions".
import { feature, merge, mesh } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry, MultiLineString, Polygon, MultiPolygon } from "geojson";
import { geoArea } from "d3-geo";
import world50Raw from "world-atlas/countries-50m.json";
import world110Raw from "world-atlas/countries-110m.json";
import land10Raw from "world-atlas/land-10m.json";
import usRaw from "us-atlas/states-10m.json";
import type { RegionDef } from "../types";

type Props = { name: string };
type Topo = Topology<{ countries: GeometryCollection<Props>; land: GeometryCollection }>;
type UsTopo = Topology<{ states: GeometryCollection<Props>; nation: GeometryCollection }>;

const world50 = world50Raw as unknown as Topo;
const world110 = world110Raw as unknown as Topo;
const us = usRaw as unknown as UsTopo;
const land10 = land10Raw as unknown as Topology<{ land: GeometryCollection }>;

export type Detail = "10m" | "50m" | "110m";
const KM2_PER_SR = 40_589_641;

const memo = new Map<string, unknown>();
const once = <T>(key: string, make: () => T): T => {
  if (!memo.has(key)) memo.set(key, make());
  return memo.get(key) as T;
};

export const land = (detail: Detail) =>
  once(`land${detail}`, () => {
    if (detail === "10m") return feature(land10, land10.objects.land) as unknown as FeatureCollection;
    const t = detail === "50m" ? world50 : world110;
    return feature(t, t.objects.land) as unknown as FeatureCollection;
  });

// Polygons of a land layer with their lon/lat box and area, to pick only those near the camera (1:10m close-ups).
type Poly = { rings: number[][][]; box: [number, number, number, number]; km2: number };
const polys = (detail: Detail) =>
  once(`polys${detail}`, (): Poly[] => {
    const out: Poly[] = [];
    for (const f of land(detail).features) {
      const g = f.geometry;
      const list = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
      for (const rings of list) {
        let [x0, y0, x1, y1] = [180, 90, -180, -90];
        for (const [x, y] of rings[0]) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
        const km2 = geoArea({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: rings } } as Feature<Polygon>) * KM2_PER_SR;
        out.push({ rings, box: [x0, y0, x1, y1], km2 });
      }
    }
    return out;
  });

// Land polygons touching a lon/lat box (and at least minKm2): cheap to stroke even at 1:10m.
export const landIn = (detail: Detail, minKm2: number, box: [number, number, number, number]): FeatureCollection => {
  const [a0, b0, a1, b1] = box;
  const keep = polys(detail).filter((p) => p.km2 >= minKm2 && p.box[0] <= a1 && p.box[2] >= a0 && p.box[1] <= b1 && p.box[3] >= b0);
  return { type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: keep.map((p) => p.rings) } }] };
};

// Land without the islands smaller than minKm2: water lines around every islet turn the sea into bullseyes.
export const landMin = (detail: Detail, minKm2: number) =>
  once(`land${detail}>${minKm2}`, (): FeatureCollection => {
    if (minKm2 <= 0) return land(detail);
    const polys: number[][][][] = [];
    for (const f of land(detail).features) {
      const g = f.geometry;
      const list = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
      for (const rings of list) {
        const area = geoArea({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: rings } } as Feature<Polygon>) * KM2_PER_SR;
        if (area >= minKm2) polys.push(rings);
      }
    }
    return { type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: polys } }] };
  });

export const countryBorders = (detail: Detail) =>
  once(`borders${detail}`, () => {
    const t = detail === "110m" ? world110 : world50;
    return mesh(t, t.objects.countries, (a, b) => a !== b) as MultiLineString;
  });

export const stateBorders = () => once("stateBorders", () => mesh(us, us.objects.states, (a, b) => a !== b) as MultiLineString);

// Natural Earth uses short names ("Dem. Rep. Congo"): accept the usual names too.
const ALIASES: Record<string, string> = {
  usa: "United States of America",
  us: "United States of America",
  "united states": "United States of America",
  america: "United States of America",
  uk: "United Kingdom",
  britain: "United Kingdom",
  "great britain": "United Kingdom",
  "england": "United Kingdom",
  "drc": "Dem. Rep. Congo",
  "democratic republic of the congo": "Dem. Rep. Congo",
  "republic of the congo": "Congo",
  "car": "Central African Rep.",
  "central african republic": "Central African Rep.",
  "dominican republic": "Dominican Rep.",
  "bosnia and herzegovina": "Bosnia and Herz.",
  "czech republic": "Czechia",
  "ivory coast": "Côte d'Ivoire",
  "cote d'ivoire": "Côte d'Ivoire",
  "south sudan": "S. Sudan",
  "western sahara": "W. Sahara",
  "equatorial guinea": "Eq. Guinea",
  "north macedonia": "Macedonia",
  "uae": "United Arab Emirates",
  "south korea": "South Korea",
  "korea": "South Korea",
  "falkland islands": "Falkland Is.",
  "solomon islands": "Solomon Is.",
};

const countryIndex = () =>
  once("countryIndex", () => {
    const byKey = new Map<string, number>();
    world50.objects.countries.geometries.forEach((g, i) => {
      byKey.set(String((g.properties as Props | undefined)?.name).toLowerCase(), i);
      if (g.id !== undefined) byKey.set(String(g.id), i);
    });
    return byKey;
  });

export const countryNames = () => world50.objects.countries.geometries.map((g) => (g.properties as Props | undefined)?.name ?? "");

const findCountry = (name: string) => {
  const idx = countryIndex();
  const k = name.trim().toLowerCase();
  const hit = idx.get(k) ?? idx.get((ALIASES[k] ?? "").toLowerCase()) ?? idx.get(k.replace(/^0+/, ""));
  if (hit === undefined) throw new Error(`Unknown country "${name}". Natural Earth names look like: ${countryNames().slice(0, 12).join(", ")}...`);
  return world50.objects.countries.geometries[hit];
};

const findState = (name: string) => {
  const k = name.trim().toLowerCase();
  const g = us.objects.states.geometries.find((s) => String((s.properties as Props | undefined)?.name).toLowerCase() === k || String(s.id) === k);
  if (!g) throw new Error(`Unknown US state "${name}" (full names: "Massachusetts", "New York"...)`);
  return g;
};

// d3-geo wants clockwise outer rings (spherical polygons). GeoJSON from other tools is often the other way round,
// which fills the whole planet except the shape: flip any polygon bigger than a hemisphere.
const rewind = (f: Feature): Feature => {
  const g = f.geometry;
  if (!g) return f;
  const fix = (rings: number[][][]) => {
    const poly: Feature<Polygon> = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: rings } };
    return geoArea(poly) > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings;
  };
  if (g.type === "Polygon") return { ...f, geometry: { ...g, coordinates: fix(g.coordinates) } };
  if (g.type === "MultiPolygon") return { ...f, geometry: { ...g, coordinates: g.coordinates.map(fix) } as MultiPolygon };
  return f;
};

// Geometry of a storyboard region: union of countries / US states, a traced polygon, or GeoJSON loaded by Episode.
export const regionShape = (id: string, def: RegionDef, extra?: Record<string, FeatureCollection>): FeatureCollection =>
  once(`region:${id}:${JSON.stringify(def)}`, () => {
    const parts: Feature[] = [];
    if (def.countries?.length) {
      const geoms = def.countries.map(findCountry);
      parts.push({ type: "Feature", properties: {}, geometry: merge(world50, geoms as never) as Geometry });
    }
    if (def.states?.length) {
      const geoms = def.states.map(findState);
      parts.push({ type: "Feature", properties: {}, geometry: merge(us, geoms as never) as Geometry });
    }
    if (def.polygon?.length) {
      const ring = [...def.polygon];
      const [a, b] = [ring[0], ring[ring.length - 1]];
      if (a[0] !== b[0] || a[1] !== b[1]) ring.push(a);
      parts.push(rewind({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } }));
    }
    if (def.geojson) {
      const fc = extra?.[def.geojson];
      if (!fc) throw new Error(`Region "${id}": GeoJSON ${def.geojson} not loaded`);
      fc.features.forEach((f) => parts.push(rewind(f)));
    }
    if (!parts.length) throw new Error(`Region "${id}" has no countries, states, polygon or geojson`);
    return { type: "FeatureCollection", features: parts };
  });
