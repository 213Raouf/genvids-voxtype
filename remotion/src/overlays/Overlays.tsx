// Collage layer, in screen space on top of the map: the FIG card of each beat (the beat's headline: place, date,
// short claim), marker notes (the deadpan joke), ransom-note letters (numbers and punchlines), rubber stamps,
// paper sheets (letters, treaties) and big cut-out figures. Graphics move on twos, like paper animated by hand.
import React from "react";
import { SetScene } from "./Sets";
import { PeriodShot } from "../scenes/PeriodShot";
import { interpolate } from "remotion";
import { C, ELITE, EASE, ENGRAVED, F, MARKER, RANSOM_FONTS, TYPE, clamp, rand, stepped, tone, type Layout } from "../theme";
import type { FigOverlay, FigureOverlay, GeoRef, NoteOverlay, Overlay, PaperOverlay, RansomOverlay, StampOverlay } from "../types";
import { IconArt } from "../components/icons";
import { lifeAlpha } from "../map/Annotations";
import { Tableau } from "../tableaux/Tableau";
import { Calendar, Coins, DocumentCard, Macro, PortraitCard, WIPE_HALF, Wipe } from "./Archive";

type Ctx = { frame: number; step: number; L: Layout; near: (ref: GeoRef) => [number, number] };

// named positions (vertical layout), in the safe area
export const slot = (L: Layout, pos: [number, number] | string | undefined, fallback = "center"): [number, number] => {
  if (Array.isArray(pos)) return pos;
  const cx = (L.focus.x0 + L.focus.x1) / 2;
  const cy = (L.focus.y0 + L.focus.y1) / 2;
  const dx = (L.focus.x1 - L.focus.x0) * 0.28;
  const dy = (L.focus.y1 - L.focus.y0) * 0.32;
  const S: Record<string, [number, number]> = {
    center: [cx, cy],
    top: [cx, cy - dy],
    bottom: [cx, cy + dy],
    left: [cx - dx, cy],
    right: [cx + dx, cy],
    "top-left": [cx - dx, cy - dy],
    "top-right": [cx + dx, cy - dy],
    "bottom-left": [cx - dx, cy + dy],
    "bottom-right": [cx + dx, cy + dy],
  };
  return S[pos ?? fallback] ?? S[fallback];
};

const where = (c: Ctx, o: { pos?: [number, number] | string; near?: GeoRef; dx?: number; dy?: number }, fallback = "center"): [number, number] => {
  const base = o.near !== undefined ? c.near(o.near) : slot(c.L, o.pos, fallback);
  return [base[0] + (o.dx ?? 0), base[1] + (o.dy ?? 0)];
};

const local = (c: Ctx, t0: number) => stepped(c.frame - t0, c.step);

// ---- FIG card: "FIG. 03" tag + the beat's headline (serif), marker highlight sweeping behind key words
const Fig: React.FC<{ o: FigOverlay; c: Ctx }> = ({ o, c }) => {
  const f = local(c, o.t0);
  const rot = (rand(`fig${o.n}`) - 0.5) * 3;
  const y = interpolate(f, [0, 6], [-40, 0], { ...clamp, easing: EASE });
  const op = interpolate(f, [0, 2], [0, 1], clamp);
  const markT = interpolate(c.frame - (o.markAt ?? o.t0 + 8), [0, 8], [0, 1], { ...clamp, easing: EASE });
  const marks = new Set((o.mark ?? []).map((m) => m.toLowerCase()));
  const words = o.text.split(/(\s+)/);
  return (
    <div
      style={{
        position: "absolute",
        left: c.L.card.x,
        top: c.L.card.y,
        maxWidth: c.L.card.maxW,
        transform: `translateY(${y}px) rotate(${rot}deg)`,
        transformOrigin: "0 0",
        opacity: op,
        background: C.card,
        padding: "16px 26px 20px",
        boxShadow: "0 10px 22px rgba(40,30,10,0.28), 0 1px 0 rgba(0,0,0,0.12)",
        borderTop: `1px solid rgba(0,0,0,0.06)`,
      }}
    >
      <div style={{ display: "inline-block", background: C.marker, fontFamily: F.tag, fontWeight: 700, fontSize: 22, letterSpacing: 2, padding: "2px 10px 0", color: C.ink, marginBottom: 10 }}>
        {o.tag ?? `FIG. ${String(o.n).padStart(2, "0")}`}
      </div>
      <div style={{ fontFamily: F.head, fontSize: 54, lineHeight: 1.08, color: C.ink, letterSpacing: -0.5 }}>
        {words.map((w, i) => {
          const key = w.toLowerCase().replace(/[^a-z0-9.,$%'-]/g, "");
          const on = marks.has(w.toLowerCase()) || marks.has(key) || marks.has(key.replace(/[.,:;]$/, ""));
          if (!on) return <React.Fragment key={i}>{w}</React.Fragment>;
          return (
            <span key={i} style={{ position: "relative", whiteSpace: "nowrap" }}>
              <span
                style={{
                  position: "absolute",
                  left: -4,
                  right: -4,
                  top: "18%",
                  bottom: "4%",
                  background: C.marker,
                  transformOrigin: "0 50%",
                  transform: `scaleX(${markT}) rotate(-1deg)`,
                  mixBlendMode: "multiply",
                  borderRadius: 3,
                }}
              />
              <span style={{ position: "relative" }}>{w}</span>
            </span>
          );
        })}
      </div>
      {o.sub ? <div style={{ fontFamily: F.head, fontStyle: "italic", fontSize: 30, color: C.inkSoft, marginTop: 8 }}>{o.sub}</div> : null}
    </div>
  );
};

// ---- marker note: handwritten, written on from left to right
const Note: React.FC<{ o: NoteOverlay; c: Ctx }> = ({ o, c }) => {
  const f = local(c, o.t0);
  const dur = Math.min(18, 4 + o.text.length * 0.8);
  const reveal = interpolate(f, [0, dur], [0, 100], clamp);
  const [x, y] = where(c, o, "bottom-right");
  const rot = o.rot ?? (rand(`note${o.id}`) - 0.6) * 10;
  const size = o.size ?? 58;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg)` }}>
      <div
        style={{
          fontFamily: MARKER,
          fontSize: size,
          lineHeight: 1.05,
          color: tone(o.color, "ink"),
          whiteSpace: "pre",
          clipPath: `inset(-20% ${100 - reveal}% -30% -5%)`,
          textShadow: `0 0 10px ${C.land}, 0 0 4px ${C.land}`,
        }}
      >
        {o.text}
        {o.underline ? (
          <svg width="100%" height={18} viewBox="0 0 100 18" preserveAspectRatio="none" style={{ display: "block", marginTop: -6 }}>
            <path d="M2 12 C30 4 60 16 98 6" stroke={tone(o.color, "ink")} strokeWidth={5} fill="none" strokeLinecap="round" />
          </svg>
        ) : null}
      </div>
    </div>
  );
};

// ---- ransom-note letters: each letter cut from a different print, glued one after the other
const LETTER_STYLES: [string, string][] = [
  ["#1F1B16", "#FAF6EC"],
  ["#FAF6EC", "#1F1B16"],
  ["#F5D033", "#1F1B16"],
  ["#FFFFFF", "#1F1B16"],
  ["#C4372C", "#FAF6EC"],
  ["#E9DFC7", "#1F1B16"],
];

// a world with strict colour rules picks its letters: ink (charcoal and paper only) or gold (+ gold, for a gilded era)
const lettersFor = (tones?: string): [string, string][] =>
  tones === "ink"
    ? [[C.ink, "#FAF6EC"], ["#FAF6EC", C.ink], ["#FFFFFF", C.ink], ["#E2D9C6", C.ink], [C.inkSoft, "#FAF6EC"]]
    : tones === "gold"
      ? [[C.ink, C.gold], [C.gold, C.ink], ["#FAF6EC", C.ink], ["#FFFFFF", C.ink], [C.ink, "#FAF6EC"]]
      : LETTER_STYLES;

export const RansomText: React.FC<{ text: string; size: number; seed: string; shown: number; frame: number; t0: number; stepF: number; tones?: string }> = ({ text, size, seed, shown, frame, t0, stepF, tones }) => {
  const styles = lettersFor(tones);
  let k = 0;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.06, flexWrap: "nowrap" }}>
      {[...text].map((ch, i) => {
        if (ch === " ") return <div key={i} style={{ width: size * 0.35 }} />;
        const idx = k++;
        if (idx >= shown) return <div key={i} style={{ width: size * 0.62, visibility: "hidden" }} />;
        const r = (n: string) => rand(`${seed}${i}${n}`);
        const [bg, fg] = styles[Math.floor(r("c") * styles.length)];
        const font = RANSOM_FONTS[Math.floor(r("f") * RANSOM_FONTS.length)];
        const appear = t0 + idx * stepF;
        const pop = interpolate(frame - appear, [0, 2, 4], [1.6, 0.92, 1], clamp);
        return (
          <div
            key={i}
            style={{
              background: bg,
              color: fg,
              fontFamily: font,
              fontSize: size * (0.82 + r("s") * 0.3),
              lineHeight: 1,
              padding: `${size * 0.08}px ${size * 0.1}px ${size * 0.04}px`,
              transform: `rotate(${(r("r") - 0.5) * 16}deg) translateY(${(r("y") - 0.5) * size * 0.16}px) scale(${pop})`,
              boxShadow: "0 6px 10px rgba(30,20,10,0.35)",
              textTransform: r("u") > 0.5 ? "uppercase" : "none",
              minWidth: size * 0.5,
              textAlign: "center",
            }}
          >
            {ch}
          </div>
        );
      })}
    </div>
  );
};

const Ransom: React.FC<{ o: RansomOverlay; c: Ctx }> = ({ o, c }) => {
  const letters = [...o.text].filter((ch) => ch !== " ").length;
  const land = o.landAt ?? o.t0 + letters * 3;
  const stepF = Math.max(1, Math.min(5, (land - o.t0) / Math.max(1, letters)));
  let text = o.text;
  let shown = Math.min(letters, Math.floor((c.frame - o.t0) / stepF) + 1);
  if (o.count) {
    // digits roll up to the value, landing at landAt
    const target = parseFloat(o.text.replace(/[^0-9.]/g, ""));
    const v = interpolate(c.frame, [o.t0, land], [0, target], { ...clamp, easing: EASE });
    const digits = o.text.replace(/[^0-9]/g, "").length;
    const cur = c.frame >= land ? o.text : String(Math.round(v)).padStart(digits, "0");
    text = c.frame >= land ? o.text : o.text.replace(/[0-9.,]+/, cur);
    shown = letters;
  }
  const [x, y] = where(c, o, "center");
  const size = o.size ?? 120;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)" }}>
      <RansomText text={text} size={size} seed={o.id} shown={shown} frame={c.frame} t0={o.t0} stepF={o.count ? 0 : stepF} tones={o.tones} />
      {o.sub ? (
        <div style={{ textAlign: "center", marginTop: 14, opacity: c.frame >= land ? 1 : 0 }}>
          <span style={{ background: C.card, fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: 3, padding: "4px 12px", color: C.ink, boxShadow: "0 3px 6px rgba(0,0,0,0.2)" }}>
            {o.sub}
          </span>
        </div>
      ) : null}
    </div>
  );
};

const Stamp: React.FC<{ o: StampOverlay; c: Ctx }> = ({ o, c }) => {
  const f = local(c, o.t0);
  const s = interpolate(f, [0, 4, 6], [2.4, 0.94, 1], clamp);
  const op = interpolate(f, [0, 2], [0, 0.9], clamp);
  const [x, y] = where(c, o, "center");
  const col = tone(o.color, "red");
  const size = o.size ?? 74;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${o.rot ?? -11}deg) scale(${s})`,
        opacity: op,
        border: `6px solid ${col}`,
        outline: `2px solid ${col}`,
        outlineOffset: 5,
        padding: "6px 22px 2px",
        color: col,
        fontFamily: "Anton, Impact, sans-serif",
        fontSize: size,
        letterSpacing: 4,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        mixBlendMode: "multiply",
      }}
    >
      {o.text}
    </div>
  );
};

const Paper: React.FC<{ o: PaperOverlay; c: Ctx }> = ({ o, c }) => {
  const f = local(c, o.t0);
  const [x, y] = where(c, o, "center");
  const ty = interpolate(f, [0, 8], [900, 0], { ...clamp, easing: EASE });
  const w = o.width ?? 560;
  const rot = o.rot ?? -4;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        transform: `translate(-50%, -50%) translateY(${ty}px) rotate(${rot + interpolate(f, [0, 8], [8, 0], clamp)}deg)`,
        background: C.card,
        padding: "34px 40px 40px",
        boxShadow: "0 18px 30px rgba(40,30,10,0.35)",
        backgroundImage: "repeating-linear-gradient(180deg, transparent 0 46px, rgba(46,77,115,0.12) 46px 48px)",
      }}
    >
      <div style={{ fontFamily: ENGRAVED, fontSize: 44, color: C.ink, textAlign: "center", lineHeight: 1.05, marginBottom: 18 }}>{o.title}</div>
      {(o.lines ?? []).map((ln, i) => (
        <div key={i} style={{ fontFamily: ELITE, fontSize: 26, color: C.ink, lineHeight: "48px" }}>
          {ln}
        </div>
      ))}
      {!o.lines?.length
        ? [0, 1, 2, 3].map((i) => <div key={i} style={{ height: 14, margin: "18px 0", background: "rgba(31,27,22,0.55)", width: `${92 - i * 9}%`, borderRadius: 7, filter: "blur(0.4px)" }} />)
        : null}
      {o.sign ? <div style={{ fontFamily: MARKER, fontSize: 44, color: C.blue, textAlign: "right", marginTop: 10 }}>{o.sign}</div> : null}
      {o.stamp ? (
        <div
          style={{
            position: "absolute",
            right: 30,
            bottom: 34,
            transform: "rotate(-14deg)",
            border: `5px solid ${C.red}`,
            color: C.red,
            fontFamily: "Anton, sans-serif",
            fontSize: 40,
            padding: "2px 14px",
            opacity: interpolate(f, [10, 12], [0, 0.85], clamp),
            mixBlendMode: "multiply",
          }}
        >
          {o.stamp}
        </div>
      ) : null}
    </div>
  );
};

const Figure: React.FC<{ o: FigureOverlay; c: Ctx }> = ({ o, c }) => {
  const f = local(c, o.t0);
  const [x, y] = where(c, o, "top-right");
  const s = interpolate(f, [0, 4, 7], [0.4, 1.08, 1], clamp);
  const bob = Math.sin(c.frame / 11) * 4;
  const size = o.size ?? 260;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translateY(${bob}px) rotate(${o.rot ?? 0}deg) scale(${s})`, textAlign: "center" }}>
      <IconArt name={o.icon} size={size} flip={o.flip} />
      {o.label ? (
        <div style={{ display: "inline-block", marginTop: 6, background: C.marker, fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: 3, padding: "3px 12px 1px", color: C.ink }}>
          {o.label}
        </div>
      ) : null}
    </div>
  );
};

// full-frame backdrops first (sets, tableaux, close-ups), then what is laid on them, torn-paper wipes last
const rank = (o: Overlay) =>
  o.kind === "shot" ||
  o.kind === "set" || o.kind === "tableau" || o.kind === "macro" || (o.kind === "calendar" && o.full === true) ? 0 : o.kind === "wipe" ? 2 : 1;
const ordered = (os: Overlay[]) => os.map((o, i) => [o, i] as const).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((p) => p[0]);

const isCut = (o: Overlay): boolean =>
  o.kind === "shot" ||
  o.kind === "fig" || o.kind === "tableau" || o.kind === "macro" || o.kind === "set" || (o.kind === "calendar" && o.full === true) || (o.kind === "document" && o.desk === true);

export const Overlays: React.FC<{ overlays: Overlay[]; frame: number; step: number; L: Layout; near: (ref: GeoRef) => [number, number] }> = ({
  overlays,
  frame,
  step,
  L,
  near,
}) => {
  const c: Ctx = { frame, step, L, near };
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {ordered(overlays).map((o) => {
        // the FIG card is replaced by the next one: no fade, a hard cut like a new sheet laid on top
        // the FIG card and the tableau (it animates its own entrance and exit) are cut in and out
        const cut = isCut(o);
        // an annotation whose end meets a full-frame backdrop cut leaves with that cut, instead of fading over it
        const meets = cut ? [] : overlays.filter((b) => b !== o && isCut(b) && Math.abs(b.t0 - o.t1) <= 3).map((b) => b.t0);
        const a =
          o.kind === "wipe"
            ? frame >= o.t0 - WIPE_HALF && frame <= o.t0 + WIPE_HALF ? 1 : 0
            : cut
              ? frame >= o.t0 && frame < o.t1 ? 1 : 0
              : meets.length
                ? frame < Math.min(...meets) ? lifeAlpha(frame, o.t0, o.t1 + 30) : 0
                : lifeAlpha(frame, o.t0, o.t1);
        if (a <= 0) return null;
        let el: React.ReactNode = null;
        if (o.kind === "fig") el = <Fig o={o} c={c} />;
        else if (o.kind === "note") el = <Note o={o} c={c} />;
        else if (o.kind === "ransom") el = <Ransom o={o} c={c} />;
        else if (o.kind === "stamp") el = <Stamp o={o} c={c} />;
        else if (o.kind === "paper") el = <Paper o={o} c={c} />;
        else if (o.kind === "figure") el = <Figure o={o} c={c} />;
        else if (o.kind === "tableau") el = <Tableau o={o} frame={frame} L={L} near={near} step={step} />;
        else if (o.kind === "document") el = <DocumentCard o={o} c={c} slot={slot} />;
        else if (o.kind === "portrait") el = <PortraitCard o={o} c={c} slot={slot} />;
        else if (o.kind === "macro") el = <Macro o={o} c={c} />;
        else if (o.kind === "coins") el = <Coins o={o} c={c} slot={slot} />;
        else if (o.kind === "calendar") el = <Calendar o={o} c={c} slot={slot} />;
        else if (o.kind === "wipe") el = <Wipe o={o} c={c} />;
        else if (o.kind === "set") el = <SetScene o={o} frame={frame} L={L} />;
        else if (o.kind === "shot") el = <PeriodShot o={o} frame={frame} step={step} L={L} />;
        return (
          <div key={o.id} style={{ position: "absolute", inset: 0, opacity: a }}>
            {el}
          </div>
        );
      })}
    </div>
  );
};
