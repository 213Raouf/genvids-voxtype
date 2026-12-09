// Shared helpers of the drawn scenes: camera plans, parallax, seeded randomness, cues with defaults.
import type { Box } from "./registry";
import { ramp } from "./art";
import { EASE_IN_OUT } from "../theme";

/** A cue of the storyboard (local frame), or a default when the storyboard does not give it. */
export const cueOr = (cues: Record<string, number>, k: string, d: number) => (k in cues ? cues[k] : d);

export const lerpBox = (a: Box, b: Box, t: number): Box => [0, 1, 2, 3].map((i) => a[i] + (b[i] - a[i]) * t) as Box;

/** Camera plan: [frame the move starts, box, frames of the move (0 = cut)]. Between moves the camera keeps drifting
 * (a slow push towards the box centre) so the frame is never frozen. */
export const plan = (f: number, steps: [number, Box, number][], drift = 0.018): Box => {
  let box = steps[0][1];
  let since = 0;
  for (const [at, b, dur] of steps) {
    if (f < at) break;
    box = dur > 0 ? lerpBox(box, b, ramp(f, at, dur, EASE_IN_OUT)) : b;
    since = at;
  }
  // drift: about 1.8 % tighter per second after the last move started
  const k = 1 - Math.min(0.12, ((f - since) / 30) * drift);
  const cx = (box[0] + box[2]) / 2;
  const cy = (box[1] + box[3]) / 2;
  const hw = ((box[2] - box[0]) / 2) * k;
  const hh = ((box[3] - box[1]) / 2) * k;
  return [cx - hw, cy - hh, cx + hw, cy + hh];
};

/** Parallax: the transform of a layer at depth d (1 = the plane the camera frames, < 1 far, > 1 near) so that it moves
 * and zooms with the camera at its own rate. `ref` is the reference view (usually the widest shot). */
export const depthT = (box: Box, ref: Box, d: number): string => {
  if (d === 1) return "";
  const bc: [number, number] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  const rc: [number, number] = [(ref[0] + ref[2]) / 2, (ref[1] + ref[3]) / 2];
  const zoom = (ref[2] - ref[0]) / (box[2] - box[0]); // > 1 when the camera is tighter than the reference
  const ratio = Math.pow(zoom, d - 1);
  const lc: [number, number] = [rc[0] + (bc[0] - rc[0]) * d, rc[1] + (bc[1] - rc[1]) * d];
  return `translate(${bc[0]},${bc[1]}) scale(${ratio}) translate(${-lc[0]},${-lc[1]})`;
};

/** Deterministic pseudo-random number in [0, 1). */
export const rnd = (seed: number, k = 0) => {
  const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Wraps a position into [a, b) (people and carriages that leave the frame come back from the other side). */
export const wrap = (x: number, a: number, b: number) => a + ((((x - a) % (b - a)) + (b - a)) % (b - a));

/** Shake on an impact: a few world units, decaying fast (screen pixels in Tableau). */
export const shakeAt = (f: number, at: number, amp = 18, len = 16): [number, number] => {
  const t = f - at;
  if (t < 0 || t > len) return [0, 0];
  const k = amp * (1 - t / len);
  return [Math.sin(t * 2.7) * k, Math.cos(t * 3.3) * k * 0.7];
};
