import React, { useMemo } from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import type { FeatureCollection } from "geojson";
import { C, EASE, clamp, layoutFor, stepped } from "./theme";
import { applyWorld, gradeAt, world } from "./worlds";
import { WorldGrade } from "./components/WorldGrade";
import type { EpisodeData, EpisodeProps, Overlay, RegionLayer } from "./types";
import { buildTrack, makeGeo, screenFor, shiftScreen, viewAt } from "./map/camera";
import { BaseMap, type RegionDraw } from "./map/BaseMap";
import { Annotations, lifeAlpha } from "./map/Annotations";
import { Overlays } from "./overlays/Overlays";
import { Captions } from "./components/Captions";
import { PaperTexture } from "./components/Texture";
import { tiltCss, tiltFor, tiltPoint } from "./map/tilt";
import { shakeAt } from "./overlays/Archive";

type Props = EpisodeProps & { extra?: Record<string, FeatureCollection> };

export const calculateEpisodeMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const res = await fetch(staticFile(`episodes/${props.slug}/episode.json`));
  const data = (await res.json()) as EpisodeData;
  const extra: Record<string, FeatureCollection> = {};
  for (const r of Object.values(data.regions ?? {})) {
    if (r.geojson && !extra[r.geojson]) extra[r.geojson] = (await (await fetch(staticFile(r.geojson))).json()) as FeatureCollection;
  }
  return { durationInFrames: data.durationInFrames, fps: data.fps, width: data.width, height: data.height, props: { ...props, data, extra } };
};

// Ambient bed level: base volume x the gain keyframes of build_timeline.py (ducks in silences, cut on the drop).
const ambientVolume = (data: EpisodeData, base = data.ambientVolume ?? 0.1): number | ((f: number) => number) => {
  const kf = data.ambientGain;
  if (!kf || kf.length < 2) return base;
  const xs = kf.map((k) => k[0]);
  const ys = kf.map((k) => k[1]);
  return (f: number) => base * interpolate(f, xs, ys, clamp);
};

const regionDraw = (l: RegionLayer, frame: number, step: number): RegionDraw => {
  const alpha = lifeAlpha(frame, l.t0, l.t1);
  const f = stepped(frame - l.t0, step);
  const reveal = l.reveal ?? "paint";
  const dur = l.dur ?? 14;
  if (reveal === "paint") return { layer: l, alpha, progress: EASE(interpolate(f, [0, dur], [0, 1], clamp)) };
  if (reveal === "fade") return { layer: l, progress: 1, alpha: alpha * interpolate(f, [0, dur], [0, 1], clamp) };
  if (reveal === "flash") return { layer: l, progress: 1, alpha: f < 0 ? 0 : f < 10 ? (Math.floor(f / 3) % 2 ? 0.25 : 1) * alpha : alpha };
  return { layer: l, progress: f >= 0 ? 1 : 0, alpha };
};

// Full-frame opaque shots (period shots, drawn sets): while one is on screen the map is hidden, so it is not drawn
// (the map is one family of shots among others, not a permanent background; skipping it also speeds the render).
const COVERING = new Set<Overlay["kind"]>(["shot", "set"]);
const covers = (o: Overlay) => COVERING.has(o.kind) || (o.kind === "tableau" && o.enter === "cut"); // a cut-in tableau fills the frame
const coveredAt = (overlays: Overlay[], frame: number) => overlays.some((o) => covers(o) && o.t0 <= frame && frame < o.t1);

const NoMap: React.FC<{ data: EpisodeData }> = ({ data }) => {
  // an episode (or a stretch) without the map: the frame is always covered by a shot; this is only the safety ground
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = useMemo(() => layoutFor(width, height), [width, height]);
  const step = data.stutter ?? 2;
  const centre = (): [number, number] => [(L.focus.x0 + L.focus.x1) / 2, (L.focus.y0 + L.focus.y1) / 2];
  return (
    <AbsoluteFill style={{ background: "#1E120A", overflow: "hidden" }}>
      <Overlays overlays={data.overlays ?? []} frame={frame} step={step} L={L} near={centre} />
    </AbsoluteFill>
  );
};

const MapEpisode: React.FC<{ data: EpisodeData; extra: Record<string, FeatureCollection> }> = ({ data, extra }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const L = useMemo(() => layoutFor(width, height), [width, height]);
  const geo = useMemo(() => makeGeo(data.map ?? {}, data.places ?? {}, data.regions ?? {}, extra), [data, extra]);
  const track = useMemo(() => buildTrack(data.camera ?? [], geo, L, fps), [data.camera, geo, L, fps]);
  const step = data.stutter ?? 2;
  const hidden = coveredAt(data.overlays ?? [], frame);
  const view = viewAt(track, frame, fps);
  const S = screenFor(view, L);
  const regions = (data.layers ?? []).filter((l): l is RegionLayer => l.kind === "region").map((l) => regionDraw(l, frame, step));
  const T = tiltFor(view.tilt ?? 0, L);
  const padX = T.deg > 0.5 ? Math.round(width * 0.3) : 0;
  const padT = T.deg > 0.5 ? Math.round(height * 0.7) : 0;
  const SP = padX || padT ? shiftScreen(S, padX, padT) : S;
  const near = (ref: Parameters<typeof geo.plate>[0]) => tiltPoint(T, S.toScreen(geo.plate(ref)));
  // impacts (stamps, a tableau's blows): the whole sheet jolts, a few pixels, decaying fast
  const [jx, jy] = shakeAt(data.overlays ?? [], frame);
  const haze = Math.min(1, Math.max(0, (view.tilt ?? 0) / 35));
  return (
    <AbsoluteFill style={{ background: C.sea, overflow: "hidden" }}>
      {hidden ? null : (
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px)` }}>
        <AbsoluteFill style={{ transform: tiltCss(T), transformOrigin: `${T.ox}px ${T.oy}px`, background: C.sea }}>
          {/* tilted: the sheet is drawn larger than the frame (above and on the sides), so its far edge is off screen */}
          <div style={{ position: "absolute", left: -padX, top: -padT, width: width + 2 * padX, height: height + padT }}>
            <BaseMap geo={geo} spec={data.map ?? {}} view={view} screen={SP} regions={regions} size={[width + 2 * padX, height + padT]} />
            <Annotations geo={geo} S={SP} view={view} spec={data.map ?? {}} layers={data.layers ?? []} frame={frame} step={step} w={width + 2 * padX} h={height + padT} />
          </div>
        </AbsoluteFill>
        {haze > 0 ? (
          // far edge of the tilted sheet: it fades into the paper, like atmospheric distance on an old panorama
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.sea} 0%, ${C.sea} ${6 * haze}%, transparent ${22 * haze}%, transparent 100%)`, opacity: haze }} />
        ) : null}
      </AbsoluteFill>
      )}
      {hidden ? null : <PaperTexture />}
      <Overlays overlays={data.overlays ?? []} frame={frame} step={step} L={L} near={near} />
    </AbsoluteFill>
  );
};

const Picture: React.FC<{ data: EpisodeData; extra: Record<string, FeatureCollection> }> = ({ data, extra }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = useMemo(() => layoutFor(width, height), [width, height]);
  const hasMap = (data.camera ?? []).length > 0;
  // the world's grade, changed over the video by the storyboard's scene "grade" keys (sepia archive -> bright gold era)
  const grade = data.world ? gradeAt(world().grade, data.grades, frame) : null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={grade && grade.filter !== "none" ? { filter: grade.filter } : undefined}>
        {hasMap ? <MapEpisode data={data} extra={extra} /> : <NoMap data={data} />}
      </AbsoluteFill>
      {grade ? <WorldGrade grade={grade} /> : null}
      {data.captions ? <Captions words={data.words} emphasis={data.emphasis ?? []} style={data.captions.style} L={L} /> : null}
    </AbsoluteFill>
  );
};

export const Episode: React.FC<Props> = ({ data, extra }) => {
  if (!data) return <AbsoluteFill style={{ background: C.sea }} />;
  applyWorld(data.world, data.palette);
  return (
    <AbsoluteFill>
      <Picture data={data} extra={extra ?? {}} />
      {(data.sfx ?? []).map((fx, i) => (
        <Sequence key={`fx${i}`} from={fx.at} layout="none">
          <Audio src={staticFile(fx.src)} volume={fx.vol ?? 0.4} />
        </Sequence>
      ))}
      <Audio src={staticFile(data.voice)} volume={1} />
      {data.ambient ? <Audio src={staticFile(data.ambient)} volume={ambientVolume(data)} loop loopVolumeCurveBehavior="extend" /> : null}
      {data.room ? <Audio src={staticFile(data.room)} volume={ambientVolume(data, data.roomVolume ?? 0.04)} loop loopVolumeCurveBehavior="extend" /> : null}
      {(data.beds ?? []).map((b, i) => (
        // the ambience of one shot (rain on the street, the press in the print shop), under the voice
        <Sequence key={`bed${i}`} from={b.from} durationInFrames={Math.max(1, b.to - b.from)} layout="none">
          <Audio src={staticFile(b.src)} volume={(f) => b.vol * interpolate(f, [0, 8, b.to - b.from - 8, b.to - b.from], [0, 1, 1, 0], clamp)} loop />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
