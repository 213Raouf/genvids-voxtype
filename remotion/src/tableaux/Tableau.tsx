// A "tableau": a drawn historical scene (hand-coloured engraving) that the film cuts to from the map, with its own
// camera and animated characters keyed on the narration's words. It arrives as a print laid on the map, the camera
// pushes into it until it fills the frame, and at the end it shrinks back to a print and slides away.
//
// Storyboard (overlay):
//   {"kind": "tableau", "art": "audience1827", "when": "@Avril", "until": "@Pour Paris",
//    "cues": {"hussein": "@Le dey Hussein", "deval": "@Pierre Deval", "ask": "@Il réclame", ...}}
// Each scene file says which cues it reads (unknown cues are ignored, missing ones get a default).
import React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { ENGRAVED, EASE, EASE_IN_OUT, SERIF, clamp, stepped, type Layout } from "../theme";
import type { GeoRef, TableauOverlay } from "../types";
import { Defs } from "./art";
import { SCENES, type Box } from "./registry";

const IN = 20; // frames of the push into the print
const OUT = 16;

// Where a shot's box lands on screen: under the FIG card, above the captions and the platform UI.
const stage = (L: Layout) =>
  L.h > L.w
    ? { x0: L.left, y0: L.card.y + 200 * (L.w / 1080), x1: L.right, y1: L.visualBottom }
    : { x0: L.left + L.card.maxW * 0.5, y0: L.top, x1: L.right, y1: L.visualBottom };

/** View of the world (x0, y0, x1, y1) that shows `box` as large as possible inside the stage, at the frame's
 * aspect, without leaving the drawing. */
const fit = (box: Box, L: Layout, world: [number, number]): Box => {
  const st = stage(L);
  const [bx0, by0, bx1, by1] = box;
  let s = Math.min((st.x1 - st.x0) / (bx1 - bx0), (st.y1 - st.y0) / (by1 - by0)); // screen px per world unit
  s = Math.max(s, L.w / world[0], L.h / world[1]); // never show past the drawing's edges
  const w = L.w / s;
  const h = L.h / s;
  // the box centre goes to the stage centre
  let x0 = (bx0 + bx1) / 2 - ((st.x0 + st.x1) / 2) / s;
  let y0 = (by0 + by1) / 2 - ((st.y0 + st.y1) / 2) / s;
  x0 = Math.min(Math.max(0, x0), world[0] - w);
  y0 = Math.min(Math.max(0, y0), world[1] - h);
  return [x0, y0, x0 + w, y0 + h];
};

// Name tags of the characters: an engraved caption plate, under the FIG card (vertical) or bottom-left (16:9).
const Tags: React.FC<{ tags: { name: string; role: string; t: number }[]; L: Layout }> = ({ tags, L }) => {
  const k = L.h > L.w ? L.w / 1080 : L.h / 1080;
  const top = L.h > L.w ? L.card.y + 175 * k : L.captionsTop - 150 * k;
  return (
    <>
      {tags
        .filter((t) => t.t > 0)
        .map((t) => (
          <div
            key={t.name}
            style={{
              position: "absolute",
              left: L.left,
              top: top + (1 - t.t) * 24 * k,
              opacity: t.t,
              background: "#F6F0E0",
              border: "2px solid #1F1B16",
              outline: "1px solid #1F1B16",
              outlineOffset: -8 * k,
              padding: `${12 * k}px ${26 * k}px ${10 * k}px`,
              boxShadow: "0 8px 18px rgba(40,30,10,0.3)",
              color: "#1F1B16",
            }}
          >
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 44 * k, lineHeight: 1.05 }}>{t.name}</div>
            <div style={{ fontFamily: ENGRAVED, fontStyle: "italic", fontSize: 32 * k, lineHeight: 1.15 }}>{t.role}</div>
          </div>
        ))}
    </>
  );
};

export const Tableau: React.FC<{ o: TableauOverlay; frame: number; L: Layout; near?: (ref: GeoRef) => [number, number]; step?: number }> = ({ o, frame, L, near, step = 2.5 }) => {
  const scene = SCENES[o.art];
  if (!scene) throw new Error(`tableau "${o.art}" unknown (${Object.keys(SCENES).join(", ")})`);
  const f = frame - o.t0;
  const fs = stepped(f, step); // the acting on twos (12 fps), the camera stays smooth
  const len = o.t1 - o.t0;
  const v = o.v ?? "";
  const cues: Record<string, number> = {};
  for (const [k, val] of Object.entries(o.cues ?? {})) cues[k] = val - o.t0;
  const aspect = L.w / L.h;
  const box = fit(scene.camera(f, cues, aspect, v), L, scene.world);
  // shake on impacts (screen pixels), decays fast
  const [sx, sy] = scene.shake ? scene.shake(f, cues, v) : [0, 0];
  const paper = scene.paper ?? 0.55;
  if (o.enter === "cut") {
    // a full-frame shot of the film: cut in at once (a short settle of the camera gives the cut its punch), cut out
    const settle = interpolate(f, [0, 10], [1.045, 1], { ...clamp, easing: EASE });
    const vb = `${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}`;
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: scene.ground }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${sy}px) scale(${settle})`, transformOrigin: "50% 45%" }}>
          <svg viewBox={vb} preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style={{ display: "block", background: scene.ground }}>
            <Defs />
            <scene.Art f={f} fs={fs} cues={cues} v={v} box={box} />
          </svg>
          {scene.Fore ? <scene.Fore f={f} fs={fs} box={box} w={L.w} h={L.h} v={v} cues={cues} /> : null}
        </div>
        {paper > 0 ? <Img src={staticFile(`textures/paper_${L.h > L.w ? "v" : "h"}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity: paper }} /> : null}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(30,18,8,0.38) 100%)" }} />
        {scene.tags ? <Tags tags={scene.tags(f, cues, v)} L={L} /> : null}
      </div>
    );
  }

  // the print: laid on the map, then the camera pushes in until it fills the frame; reversed at the end
  const pin = interpolate(f, [0, IN], [0, 1], { ...clamp, easing: EASE });
  const pout = interpolate(f, [len - OUT, len], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const scale = interpolate(pin, [0, 1], [0.62, 1]) * interpolate(pout, [0, 1], [1, 0.6]);
  const rot = interpolate(pin, [0, 1], [-4, 0]) + interpolate(pout, [0, 1], [0, 5]);
  const dy = interpolate(pin, [0, 1], [L.h * 0.35, 0]) + interpolate(pout, [0, 1], [0, L.h * 1.1]);
  const border = interpolate(pin, [0.55, 1], [26, 0], clamp) + interpolate(pout, [0, 0.4], [0, 26], clamp);
  const opacity = interpolate(f, [0, 3], [0, 1], clamp);
  const orient = L.h > L.w ? "v" : "h";
  // match cut: the scene opens as an iris from a place of the map (the camera dives through it), no print laid down
  const origin = o.origin !== undefined && near ? near(o.origin) : null;
  if (origin) {
    const r = interpolate(f, [0, IN], [0, Math.hypot(L.w, L.h)], { ...clamp, easing: EASE_IN_OUT });
    const dive = interpolate(f, [0, IN], [1.35, 1], { ...clamp, easing: EASE });
    const ring = interpolate(f, [0, IN * 0.8, IN], [1, 1, 0], clamp);
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: f < IN ? `circle(${r}px at ${origin[0]}px ${origin[1]}px)` : undefined, transform: `translate(${sx}px, ${interpolate(pout, [0, 1], [0, L.h * 1.1]) + sy}px) rotate(${interpolate(pout, [0, 1], [0, 5])}deg) scale(${(f < IN ? dive : 1) * interpolate(pout, [0, 1], [1, 0.6])})`, transformOrigin: `${origin[0]}px ${origin[1]}px`, background: "#F2EBDA", padding: interpolate(pout, [0, 0.4], [0, 26], clamp), boxShadow: pout > 0 ? "0 30px 60px rgba(40,25,10,0.45)" : undefined }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
            <svg
              viewBox={`${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}`}
              preserveAspectRatio="xMidYMid slice"
              width="100%"
              height="100%"
              style={{ display: "block", background: scene.ground }}
            >
              <Defs />
              <scene.Art f={f} fs={fs} cues={cues} v={v} box={box} />
            </svg>
            {scene.Fore ? <scene.Fore f={f} fs={fs} box={box} w={L.w} h={L.h} v={v} cues={cues} /> : null}
            <Img src={staticFile(`textures/paper_${orient}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity: paper }} />
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(50,30,10,0.32) 100%)" }} />
          </div>
          {scene.tags ? <Tags tags={scene.tags(f, cues, v)} L={L} /> : null}
        </div>
        {f < IN ? (
          <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0, opacity: ring }}>
            <circle cx={origin[0]} cy={origin[1]} r={r} fill="none" stroke="#1F1B16" strokeWidth={6} />
            <circle cx={origin[0]} cy={origin[1]} r={r + 14} fill="none" stroke="#1F1B16" strokeWidth={2} />
          </svg>
        ) : null}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${sx}px, ${dy + sy}px) rotate(${rot}deg) scale(${scale})`,
          transformOrigin: "50% 50%",
          boxShadow: scale < 0.999 ? "0 30px 60px rgba(40,25,10,0.45), 0 6px 14px rgba(40,25,10,0.35)" : undefined,
          background: "#F2EBDA",
          padding: border,
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", outline: border > 0.5 ? "2px solid rgba(31,27,22,0.75)" : undefined }}>
          <svg
            viewBox={box.join(" ").replace(/(\S+) (\S+) (\S+) (\S+)/, (_, a, b, c, d) => `${a} ${b} ${Number(c) - Number(a)} ${Number(d) - Number(b)}`)}
            preserveAspectRatio="xMidYMid slice"
            width="100%"
            height="100%"
            style={{ display: "block", background: scene.ground }}
          >
            <Defs />
            <scene.Art f={f} fs={fs} cues={cues} v={v} box={box} />
          </svg>
          {scene.Fore ? <scene.Fore f={f} fs={fs} box={box} w={L.w} h={L.h} v={v} cues={cues} /> : null}
          {/* the print's paper: fibres and grain over the colours */}
          <Img src={staticFile(`textures/paper_${orient}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity: paper }} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(50,30,10,0.32) 100%)" }} />
        </div>
        {scene.tags ? <Tags tags={scene.tags(f, cues, v)} L={L} /> : null}
      </div>
    </div>
  );
};
