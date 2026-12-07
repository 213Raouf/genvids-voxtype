// Engraved relief (shaded relief + hachures, scripts/make_relief.py): raster layers already in plate pixels, so the
// camera simply draws them with its own transform. Several layers, coarse to fine (Mediterranean z6 ... Algiers z12):
// the engine shows the sharpest layer that is not too dense at the current zoom, the coarser ones around it, and
// cross-fades to the finer layer while zooming in.
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import type { ReliefLayer } from "../types";
import type { Screen, View } from "./camera";

const images = new Map<string, HTMLImageElement>();

/** Loads the layers' images once; the render waits for them, and the map redraws when they arrive. */
export const useReliefImages = (layers: ReliefLayer[] | undefined): Map<string, HTMLImageElement> => {
  const [handle] = useState(() => (layers?.length ? delayRender("relief layers") : null));
  const [loaded, setLoaded] = useState(() => !layers?.length || layers.every((l) => images.has(l.src)));
  useEffect(() => {
    if (loaded || !layers?.length) return;
    let left = layers.length;
    const done = () => {
      left -= 1;
      if (left <= 0) setLoaded(true);
    };
    for (const l of layers) {
      if (images.has(l.src)) {
        done();
        continue;
      }
      const img = new Image();
      img.onload = () => {
        images.set(l.src, img);
        done();
      };
      img.onerror = () => {
        console.error(`relief: cannot load ${l.src}`);
        done();
      };
      img.src = staticFile(l.src);
    }
  }, [loaded, layers]);
  // continueRender only after the redraw with the images has been committed
  useEffect(() => {
    if (loaded && handle !== null) continueRender(handle);
  }, [loaded, handle]);
  return images;
};

const SHARP = 2.4; // a layer pixel may cover up to this many screen pixels before the next finer layer takes over
const BLEND = 0.6; // width of the cross-fade, in the same unit

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

const inside = (l: ReliefLayer, x: number, y: number) => x >= l.plate[0] && x <= l.plate[2] && y >= l.plate[1] && y <= l.plate[3];

const rectPath = (l: ReliefLayer) => {
  const p = new Path2D();
  p.rect(l.plate[0], l.plate[1], l.plate[2] - l.plate[0], l.plate[3] - l.plate[1]);
  return p;
};

/** Draws the relief, clipped to the land, with the camera transform already set on ctx (plate units). */
export const drawRelief = (
  ctx: CanvasRenderingContext2D,
  layers: ReliefLayer[],
  imgs: Map<string, HTMLImageElement>,
  view: View,
  S: Screen,
  landP: Path2D,
  opacity: number,
) => {
  const dens = (l: ReliefLayer) => l.size[0] / (l.plate[2] - l.plate[0]);
  const chain = layers
    .filter((l) => imgs.has(l.src) && inside(l, view.cx, view.cy))
    .sort((a, b) => dens(a) - dens(b));
  if (!chain.length) return;
  const mag = (l: ReliefLayer) => S.k / dens(l); // screen pixels per layer pixel
  let t = -1;
  chain.forEach((l, i) => {
    if (mag(l) <= SHARP && (t < 0 || mag(l) > mag(chain[t]))) t = i;
  });
  if (t < 0) t = chain.length - 1; // closer than the finest layer allows: keep the finest
  const T = chain[t];
  const C = chain[t + 1];
  const a = C ? smooth((mag(T) - (SHARP - BLEND)) / BLEND) : 0;
  // far out (whole continents) the hachures would turn to grey mush: fade the relief away
  const fade = smooth((mag(chain[0]) - 0.12) / 0.15);
  if (fade <= 0) return;

  const big = new Path2D();
  big.rect(-1e6, -1e6, 2e6, 2e6);
  const draw = (l: ReliefLayer, alpha: number, clipOut?: ReliefLayer, clipIn?: ReliefLayer) => {
    if (alpha <= 0.001) return;
    ctx.save();
    if (clipOut) {
      const p = new Path2D(big);
      p.addPath(rectPath(clipOut));
      ctx.clip(p, "evenodd");
    }
    if (clipIn) ctx.clip(rectPath(clipIn));
    ctx.globalAlpha = alpha * opacity * fade;
    ctx.drawImage(imgs.get(l.src)!, l.plate[0], l.plate[1], l.plate[2] - l.plate[0], l.plate[3] - l.plate[1]);
    ctx.restore();
  };

  ctx.save();
  ctx.clip(landP);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  for (let j = 0; j < t; j++) draw(chain[j], 1, chain[j + 1]); // coarser layers, only around the finer one
  if (C && a > 0) {
    draw(T, 1, C);
    draw(T, 1 - a, undefined, C);
    draw(C, a);
  } else {
    draw(T, 1);
  }
  ctx.restore();
};
