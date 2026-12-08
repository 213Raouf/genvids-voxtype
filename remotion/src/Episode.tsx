import React, { useMemo } from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import type { FeatureCollection } from "geojson";
import { C, EASE, applyPalette, clamp, layoutFor, stepped } from "./theme";
import type { EpisodeData, EpisodeProps, RegionLayer } from "./types";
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
const ambientVolume = (data: EpisodeData): number | ((f: number) => number) => {
  const base = data.ambientVolume ?? 0.1;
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

const MapEpisode: React.FC<{ data: EpisodeData; extra: Record<string, FeatureCollection> }> = ({ data, extra }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const L = useMemo(() => layoutFor(width, height), [width, height]);
  const geo = useMemo(() => makeGeo(data.map ?? {}, data.places ?? {}, data.regions ?? {}, extra), [data, extra]);
  const track = useMemo(() => buildTrack(data.camera ?? [], geo, L, fps), [data.camera, geo, L, fps]);
  const step = data.stutter ?? 2;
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
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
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
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.paper} 0%, ${C.paper} ${6 * haze}%, transparent ${22 * haze}%, transparent 84%, ${C.paper} 100%)`, opacity: haze }} />
        ) : null}
      </AbsoluteFill>
      <PaperTexture />
      <Overlays overlays={data.overlays ?? []} frame={frame} step={step} L={L} near={near} />
      {data.captions ? <Captions words={data.words} emphasis={data.emphasis ?? []} style={data.captions.style} L={L} /> : null}
    </AbsoluteFill>
  );
};

export const Episode: React.FC<Props> = ({ data, extra }) => {
  if (!data) return <AbsoluteFill style={{ background: C.sea }} />;
  applyPalette(data.palette);
  return (
    <AbsoluteFill>
      <MapEpisode data={data} extra={extra ?? {}} />
      {(data.sfx ?? []).map((fx, i) => (
        <Sequence key={`fx${i}`} from={fx.at} layout="none">
          <Audio src={staticFile(fx.src)} volume={fx.vol ?? 0.4} />
        </Sequence>
      ))}
      <Audio src={staticFile(data.voice)} volume={1} />
      {data.ambient ? <Audio src={staticFile(data.ambient)} volume={ambientVolume(data)} loop loopVolumeCurveBehavior="extend" /> : null}
    </AbsoluteFill>
  );
};
