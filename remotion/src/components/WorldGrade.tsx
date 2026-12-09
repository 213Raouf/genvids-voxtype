// The world's grading laid over the whole picture (map, shots, collages; not the captions): the colour of the world's film
// or print, its grain, the flicker of a projector, scratches and dust of a worn print, a vignette. Deterministic.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { rand } from "../theme";
import type { Grade } from "../worlds";

export const WorldGrade: React.FC<{ grade: Grade }> = ({ grade }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const k = Math.floor(frame / 2); // a projected print changes on twos
  const flick = grade.flicker ? (rand(`fl${k}`) - 0.5) * 2 * grade.flicker : 0;
  const scratches: React.ReactNode[] = [];
  if (grade.scratches > 0) {
    // 0-2 thin vertical scratches, each living a few frames, wandering slightly
    for (let i = 0; i < 2; i++) {
      const life = Math.floor(frame / 5) + i * 31;
      if (rand(`sc${life}`) > grade.scratches * 0.3) continue;
      const x = rand(`sx${life}`) * width;
      const w = 1 + rand(`sw${life}`) * 2;
      const wob = Math.sin(frame * 1.7 + i) * 3;
      scratches.push(
        <div
          key={`s${i}`}
          style={{
            position: "absolute",
            left: x + wob,
            top: rand(`st${life}`) * height * 0.3,
            width: w * 0.7,
            height: height * (0.15 + rand(`sh${life}`) * 0.35),
            background: rand(`sl${life}`) > 0.5 ? "rgba(255,250,235,0.22)" : "rgba(20,16,10,0.2)",
          }}
        />,
      );
    }
  }
  const dust: React.ReactNode[] = [];
  if (grade.dust > 0) {
    const n = Math.round(grade.dust * 6);
    for (let i = 0; i < n; i++) {
      if (rand(`dd${k}${i}`) > 0.55) continue;
      const s = 2 + rand(`ds${k}${i}`) * 7;
      dust.push(
        <div
          key={`d${i}`}
          style={{
            position: "absolute",
            left: rand(`dx${k}${i}`) * width,
            top: rand(`dy${k}${i}`) * height,
            width: s,
            height: s * (0.4 + rand(`dr${k}${i}`)),
            borderRadius: "50%",
            transform: `rotate(${rand(`da${k}${i}`) * 180}deg)`,
            background: rand(`dc${k}${i}`) > 0.3 ? "rgba(25,18,10,0.55)" : "rgba(255,250,235,0.5)",
          }}
        />,
      );
    }
  }
  const g = k % 3;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {grade.tintOpacity > 0 ? <AbsoluteFill style={{ background: grade.tint, mixBlendMode: grade.tintBlend, opacity: grade.tintOpacity }} /> : null}
      {grade.grain > 0 ? (
        <Img src={staticFile(`textures/grain_${g}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "overlay", opacity: grade.grain }} />
      ) : null}
      {flick ? <AbsoluteFill style={{ background: flick > 0 ? "#FFF6DF" : "#000", opacity: Math.abs(flick) }} /> : null}
      {scratches}
      {dust}
      {grade.vignette > 0 ? (
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(12,8,4,${0.55 * grade.vignette}) 100%)` }} />
      ) : null}
    </AbsoluteFill>
  );
};
