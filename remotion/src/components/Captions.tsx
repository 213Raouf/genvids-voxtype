// Spoken words on screen, 1-3 words at a time, in the captions band (above the platform UI).
// "paper": ink on a torn paper strip (the collage look, readable on any map); "bold": white caps with a black edge.
import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, EASE, SANS, SERIF, clamp, rand, type Layout } from "../theme";
import type { Word } from "../types";

type Chunk = { words: Word[]; s: number; e: number };
// accents folded (French: "Régence" -> "regence"), punctuation dropped
const norm = (w: string) =>
  w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9$.%€]/g, "");

const toChunks = (words: Word[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) chunks.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    const chars = cur.map((x) => x.w).join(" ").length;
    if (/[.,!?;:]$/.test(w.w) || cur.length >= 3 || chars >= 15) flush();
  }
  flush();
  for (let i = 0; i < chunks.length - 1; i++) {
    if (chunks[i + 1].s - chunks[i].e < 0.6) chunks[i].e = chunks[i + 1].s;
  }
  return chunks;
};

export const Captions: React.FC<{ words: Word[]; emphasis: string[]; style: "paper" | "bold"; L: Layout }> = ({ words, emphasis, style, L }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = useMemo(() => toChunks(words), [words]);
  const emph = useMemo(() => new Set(emphasis.map(norm)), [emphasis]);
  const idx = chunks.findIndex((c) => t >= c.s && t < c.e + 0.05);
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const local = frame - Math.round(chunk.s * fps);
  const pop = interpolate(local, [0, 4], [0.9, 1], { ...clamp, easing: EASE });

  if (style === "bold") {
    return (
      <div style={{ position: "absolute", top: L.captionsTop, left: L.left, right: L.w - L.right, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 76, lineHeight: 1.08, textTransform: "uppercase", scale: pop, textShadow: "0 4px 0 #000, 0 0 18px rgba(0,0,0,0.85)" }}>
        {chunk.words.map((w, i) => (
          <React.Fragment key={i}>
            <span style={{ color: emph.has(norm(w.w)) ? C.marker : "#FFF", opacity: t >= w.s ? 1 : 0.5 }}>{w.w}</span>{" "}
          </React.Fragment>
        ))}
      </div>
    );
  }
  const rot = (rand(`cap${idx}`) - 0.5) * 3;
  return (
    <div style={{ position: "absolute", top: L.captionsTop, left: L.left, width: L.right - L.left, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          background: C.card,
          padding: "10px 26px 8px",
          transform: `rotate(${rot}deg) scale(${pop})`,
          boxShadow: "0 8px 16px rgba(30,20,10,0.35)",
          clipPath: "polygon(0% 6%, 3% 0%, 22% 4%, 41% 0%, 63% 5%, 82% 1%, 100% 4%, 99% 94%, 84% 100%, 61% 95%, 39% 100%, 18% 96%, 2% 100%)",
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 66,
          lineHeight: 1.1,
          color: C.ink,
          whiteSpace: "nowrap",
        }}
      >
        {chunk.words.map((w, i) => {
          const isE = emph.has(norm(w.w));
          return (
            <React.Fragment key={i}>
              <span style={{ opacity: t >= w.s ? 1 : 0.35, color: isE ? C.red : C.ink }}>{w.w}</span>
              {i < chunk.words.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
