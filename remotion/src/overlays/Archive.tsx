// Archive layer: what a researcher spreads on the desk while the story is told. Reconstructed documents with a
// highlighter, identity cards of the characters, close-ups of objects, coins that pile up and change hands, a wall
// calendar shedding its years, torn-paper transitions and the jolt of a stamp. Screen space, on top of the map.
import React from "react";
import { interpolate } from "remotion";
import { C, EASE, EASE_IN_OUT, ELITE, ENGRAVED, MARKER, SERIF, TYPE, clamp, rand, stepped, type Layout } from "../theme";
import type {
  CalendarOverlay,
  CoinsOverlay,
  DocumentOverlay,
  GeoRef,
  MacroOverlay,
  Overlay,
  PortraitOverlay,
  WipeOverlay,
} from "../types";
import { IconArt } from "../components/icons";
import { Defs, INK, W } from "../tableaux/art";
import { DevalHead, HusseinHead } from "../tableaux/Audience1827";

type Ctx = { frame: number; step: number; L: Layout; near: (ref: GeoRef) => [number, number] };
type Slot = (L: Layout, pos: [number, number] | string | undefined, fallback?: string) => [number, number];

const local = (c: Ctx, t0: number) => stepped(c.frame - t0, c.step);
const k = (L: Layout) => (L.h > L.w ? L.w / 1080 : L.h / 1080);

// ---------------------------------------------------------------------------------------------------- impacts
/** Screen jolt at a frame: stamps (unless impact: false) and portrait stamps land with a short decaying shake. */
export const shakeAt = (overlays: Overlay[], frame: number): [number, number] => {
  let x = 0;
  let y = 0;
  const hit = (at: number, amp: number, seed: string) => {
    const t = frame - at;
    if (t < 0 || t > 12) return;
    const a = amp * Math.exp(-t / 3.2);
    x += Math.sin(t * 2.1 + rand(seed) * 6) * a;
    y += Math.cos(t * 2.7 + rand(seed + "y") * 6) * a * 0.8;
  };
  for (const o of overlays) {
    if (o.kind === "stamp" && o.impact !== false) hit(o.t0 + 4, 16, o.id);
    if (o.kind === "portrait" && o.stamp) hit((o.stampAt ?? o.t0 + 12) + 4, 14, o.id);
  }
  return [x, y];
};

// little "RECONSTITUTION" tab: a drawn document is never passed off as an original
const ReconTab: React.FC<{ text: string; s: number }> = ({ text, s }) => (
  <div
    style={{
      position: "absolute",
      left: 18 * s,
      top: -20 * s,
      background: INK,
      color: C.card,
      fontFamily: TYPE,
      fontWeight: 700,
      fontSize: 19 * s,
      letterSpacing: 3 * s,
      padding: `${4 * s}px ${12 * s}px ${2 * s}px`,
      transform: "rotate(-2deg)",
    }}
  >
    {text}
  </div>
);

// ---------------------------------------------------------------------------------------------------- document
export const DocumentCard: React.FC<{ o: DocumentOverlay; c: Ctx; slot: Slot }> = ({ o, c, slot }) => {
  const s = k(c.L);
  const f = local(c, o.t0);
  const [x, y] = slot(c.L, o.pos, "center");
  const look = o.look ?? "letter";
  const w = (o.width ?? 660) * s;
  const enter = interpolate(f, [0, 9], [1, 0], { ...clamp, easing: EASE });
  const life = o.t1 - o.t0;
  const push = interpolate(c.frame - o.t0, [0, Math.max(30, life)], [1, 1.045], clamp); // slow push-in: never frozen
  const rot = (o.rot ?? -2.5) + enter * 9;
  const markT = o.mark === undefined ? 0 : interpolate(c.frame - (o.markAt ?? o.t0 + 14), [0, 10], [0, 1], { ...clamp, easing: EASE });
  const font = look === "ledger" ? ELITE : look === "gazette" ? SERIF : ENGRAVED;
  const signT = o.signAt === undefined ? 0 : interpolate(c.frame - o.signAt, [0, 8], [0, 1], { ...clamp, easing: EASE });
  const lineH = (look === "gazette" ? 50 : 54) * s;
  return (
    <>
    {o.desk ? <MerchantDesk c={c} t0={o.t0} /> : null}
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        transform: `translate(-50%, -50%) translateY(${enter * 1100 * s}px) rotate(${rot}deg) scale(${push})`,
        background: look === "ledger" ? "#F3ECD8" : C.card,
        padding: `${36 * s}px ${44 * s}px ${44 * s}px`,
        boxShadow: "0 22px 40px rgba(40,30,10,0.38), 0 2px 4px rgba(40,30,10,0.25)",
        backgroundImage:
          look === "ledger"
            ? `linear-gradient(90deg, transparent ${70 * s}px, rgba(196,55,44,0.55) ${70 * s}px, rgba(196,55,44,0.55) ${72 * s}px, transparent ${72 * s}px), repeating-linear-gradient(180deg, transparent 0 ${lineH - 2}px, rgba(46,77,115,0.18) ${lineH - 2}px ${lineH}px)`
            : "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.5), transparent 60%), radial-gradient(ellipse at 90% 100%, rgba(150,110,50,0.18), transparent 55%)",
      }}
    >
      <ReconTab text={o.label ?? "RECONSTITUTION"} s={s} />
      {o.head ? (
        <div style={{ fontFamily: TYPE, fontSize: 22 * s, letterSpacing: 3 * s, color: C.inkSoft, textAlign: look === "letter" ? "right" : "center", marginBottom: 10 * s }}>
          {o.head}
        </div>
      ) : null}
      {look === "gazette" ? <div style={{ borderTop: `${4 * s}px double ${INK}`, marginBottom: 10 * s }} /> : null}
      <div
        style={{
          fontFamily: look === "gazette" ? "'Abril Fatface', serif" : ENGRAVED,
          fontSize: (look === "gazette" ? 50 : 46) * s,
          color: C.ink,
          textAlign: "center",
          lineHeight: 1.05,
          marginBottom: 18 * s,
          paddingLeft: look === "ledger" ? 40 * s : 0,
        }}
      >
        {o.title}
      </div>
      {look === "gazette" ? <div style={{ borderTop: `${2 * s}px solid ${INK}`, marginBottom: 16 * s }} /> : null}
      {o.lines.map((ln, i) => {
        const [left, right] = ln.split(" | ");
        const on = i === o.mark;
        return (
          <div key={i} style={{ position: "relative", fontFamily: font, fontStyle: look === "letter" ? "italic" : "normal", fontSize: 33 * s, color: C.ink, lineHeight: `${lineH}px`, paddingLeft: look === "ledger" ? 40 * s : 0, display: "flex", justifyContent: "space-between", gap: 20 * s }}>
            {on ? (
              <span
                style={{
                  position: "absolute",
                  left: (look === "ledger" ? 32 : -8) * s,
                  right: -8 * s,
                  top: "16%",
                  bottom: "10%",
                  background: C.marker,
                  opacity: 0.85,
                  transformOrigin: "0 50%",
                  transform: `scaleX(${markT}) rotate(-0.6deg)`,
                  mixBlendMode: "multiply",
                  borderRadius: 4 * s,
                }}
              />
            ) : null}
            <span style={{ position: "relative" }}>{left}</span>
            {right ? <span style={{ position: "relative", fontWeight: 700 }}>{right}</span> : null}
          </div>
        );
      })}
      {o.sign ? (
        <div style={{ position: "relative", textAlign: "right", marginTop: 12 * s }}>
          <span style={{ position: "relative", display: "inline-block", fontFamily: MARKER, fontSize: 40 * s, color: C.blue }}>
            {signT > 0 ? (
              <span style={{ position: "absolute", left: -10 * s, right: -10 * s, top: "18%", bottom: "8%", background: C.marker, opacity: 0.7, transformOrigin: "0 50%", transform: `scaleX(${signT}) rotate(-1deg)`, mixBlendMode: "multiply", borderRadius: 4 * s }} />
            ) : null}
            <span style={{ position: "relative" }}>{o.sign}</span>
          </span>
        </div>
      ) : null}
      {o.seal ? (
        <svg width={96 * s} height={96 * s} viewBox="-50 -50 100 100" style={{ position: "absolute", right: 34 * s, bottom: -26 * s, opacity: interpolate(f, [8, 10], [0, 1], clamp) }}>
          <path d="M0,-44 C22,-46 44,-24 44,0 C46,24 24,44 0,44 C-26,46 -44,22 -44,0 C-46,-24 -24,-42 0,-44 Z" fill="#9E2B25" stroke="#6E1C18" strokeWidth={3} />
          <circle r={28} fill="none" stroke="#6E1C18" strokeWidth={3} />
          <path d="M-12,-10 L0,-20 L12,-10 L8,14 L-8,14 Z" fill="#6E1C18" />
        </svg>
      ) : null}
    </div>
    </>
  );
};

// the merchant's desk under a document: mahogany, an abacus, the inkwell and its quill, lamp light (period props)
const MerchantDesk: React.FC<{ c: Ctx; t0: number }> = ({ c, t0 }) => {
  const L = c.L;
  const f = c.frame - t0;
  const flick = 0.3 + Math.sin(f / 3.1) * 0.01 + Math.sin(f / 7.3) * 0.015;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg viewBox="0 0 1080 1920" width={L.w} height={L.h} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mdGrain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.07" numOctaves="3" seed="9" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.035  0 0 0 0 0.015  1.7 0 0 0 -0.6" />
          </filter>
          <radialGradient id="mdLamp" gradientUnits="userSpaceOnUse" cx={560} cy={860} r={1150}>
            <stop offset="0" stopColor="#FFE3A0" stopOpacity={flick} />
            <stop offset="0.45" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.62" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="#4A2214" />
        <rect width={1080} height={1920} filter="url(#mdGrain)" opacity={0.9} />
        {/* abacus, top left */}
        <g transform="translate(70 250) rotate(-8)">
          <rect x={0} y={0} width={360} height={230} rx={10} fill="none" stroke="#2A140A" strokeWidth={22} />
          <rect x={0} y={0} width={360} height={230} rx={10} fill="none" stroke="#8E5A32" strokeWidth={14} />
          {[0, 1, 2, 3, 4].map((r) => (
            <g key={r}>
              <line x1={10} x2={350} y1={36 + r * 40} y2={36 + r * 40} stroke="#C9A060" strokeWidth={3} />
              {Array.from({ length: 7 }, (_, b) => {
                const shift = b < 3 + ((r * 2) % 3) ? 0 : 110;
                return <ellipse key={b} cx={40 + b * 30 + shift + (r === 2 && f > 20 ? Math.min(30, (f - 20) * 3) * (b === 3 ? -1 : 0) : 0)} cy={36 + r * 40} rx={14} ry={16} fill={b % 2 ? "#6E1C18" : "#2A140A"} stroke="#140804" strokeWidth={1.5} />;
              })}
            </g>
          ))}
        </g>
        {/* inkwell and quill, top right */}
        <g transform="translate(860 330)">
          <ellipse cx={0} cy={40} rx={90} ry={26} fill="#140804" opacity={0.5} />
          <path d="M-70,20 L-60,-50 L60,-50 L70,20 Q0,40 -70,20 Z" fill="#20303A" stroke="#0A1014" strokeWidth={3} />
          <ellipse cx={0} cy={-50} rx={60} ry={16} fill="#2E4552" stroke="#0A1014" strokeWidth={3} />
          <ellipse cx={0} cy={-50} rx={26} ry={8} fill="#050708" />
          <path d="M-60,-30 L58,-30" stroke="#C9A060" strokeWidth={4} opacity={0.8} />
          <g transform={`rotate(${-28 + Math.sin(f / 25) * 1.5}) translate(0 -54)`}>
            <path d="M0,0 L-6,-320 Q40,-260 40,-160 Q30,-60 0,0 Z" fill="#F2ECDD" stroke="#3A342C" strokeWidth={2} />
            <path d="M-3,-310 Q10,-160 0,0" stroke="#9C9384" strokeWidth={2} fill="none" />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M${-2 + i * 0.2},${-40 - i * 22} q${22 + i},${-6} ${36 - i},${-28}`} stroke="#C8BFAE" strokeWidth={1.2} fill="none" />
            ))}
          </g>
        </g>
        <rect width={1080} height={1920} fill="url(#mdLamp)" />
      </svg>
    </div>
  );
};
// ---------------------------------------------------------------------------------------------------- portrait
export const Bust: React.FC<{ who: string; f: number }> = ({ who, f }) => {
  const blink = (f + 40) % 90 < 3 ? 1 : 0;
  if (who === "hussein")
    return (
      <g transform="translate(0,6)">
        <path d="M-120,170 Q-110,80 -40,58 L40,58 Q110,80 120,170 Z" fill={W.red} stroke={INK} strokeWidth={3} filter="url(#wash)" />
        <path d="M-120,170 Q-110,80 -40,58 L40,58 Q110,80 120,170 Z" fill="none" stroke={INK} strokeWidth={3} />
        <path d="M-60,170 Q-58,110 -30,80 M60,170 Q58,110 30,80" stroke={W.gold} strokeWidth={8} fill="none" />
        <path d="M-90,170 Q-96,110 -46,62 L-34,66 Q-70,110 -66,170 Z M90,170 Q96,110 46,62 L34,66 Q70,110 66,170 Z" fill={W.white} stroke={INK} strokeWidth={2} />
        <g transform="translate(0,14) scale(1.02)">
          <HusseinHead mouth={0} anger={0.3} eyes={blink} />
        </g>
      </g>
    );
  if (who === "deval")
    return (
      <g transform="translate(-6,0)">
        <path d="M-110,170 Q-100,90 -30,70 L40,70 Q110,90 116,170 Z" fill={W.navy} stroke={INK} strokeWidth={3} />
        <path d="M-6,70 L14,120 L34,70 Z" fill={W.white} stroke={INK} strokeWidth={2} />
        <path d="M-30,70 Q-20,110 -40,150 M60,72 Q50,110 70,150" stroke={W.gold} strokeWidth={6} fill="none" />
        <g transform="scale(1.05)">
          <DevalHead mouth={0} flinch={0} eyes={blink} />
        </g>
      </g>
    );
  return null;
};

export const PortraitCard: React.FC<{ o: PortraitOverlay; c: Ctx; slot: Slot }> = ({ o, c, slot }) => {
  const s = k(c.L);
  const f = local(c, o.t0);
  const [x, y] = slot(c.L, o.pos, "center");
  const enter = interpolate(f, [0, 8], [1, 0], { ...clamp, easing: EASE });
  const push = interpolate(c.frame - o.t0, [0, Math.max(30, o.t1 - o.t0)], [1, 1.04], clamp);
  const rot = (o.rot ?? 2) - enter * 12;
  const D = 250 * s;
  const sa = o.stampAt ?? o.t0 + 12;
  const st = interpolate(c.frame - sa, [0, 4, 6], [2.6, 0.94, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) translateY(${-enter * 900 * s}px) rotate(${rot}deg) scale(${push})`,
        display: "flex",
        alignItems: "center",
        gap: 30 * s,
        background: C.card,
        padding: `${30 * s}px ${40 * s}px ${30 * s}px ${30 * s}px`,
        boxShadow: "0 22px 40px rgba(40,30,10,0.38)",
        borderLeft: `${10 * s}px solid ${C.red}`,
      }}
    >
      {/* tape on the corner */}
      <div style={{ position: "absolute", right: -30 * s, top: -18 * s, width: 120 * s, height: 38 * s, background: "rgba(235,225,190,0.8)", transform: "rotate(28deg)" }} />
      <div style={{ width: D, height: D, borderRadius: "50%", overflow: "hidden", border: `${5 * s}px solid ${INK}`, outline: `${3 * s}px solid ${W.gold}`, outlineOffset: -14 * s, background: "#E4D8BC", flex: "none" }}>
        {o.who ? (
          <svg width={D} height={D} viewBox="-125 -140 250 250">
            <Defs />
            <rect x={-125} y={-140} width={250} height={250} fill="#E4D8BC" />
            <rect x={-125} y={-140} width={250} height={250} fill="url(#hatchV)" opacity={0.35} />
            <Bust who={o.who} f={c.frame} />
          </svg>
        ) : o.icon ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>
            <IconArt name={o.icon} size={D * 0.8} />
          </div>
        ) : null}
      </div>
      <div style={{ maxWidth: 420 * s }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 20 * s, letterSpacing: 4 * s, color: C.inkSoft, marginBottom: 6 * s }}>FICHE</div>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 54 * s, lineHeight: 1.02, color: C.ink }}>{o.name}</div>
        {o.role ? <div style={{ fontFamily: ENGRAVED, fontStyle: "italic", fontSize: 34 * s, lineHeight: 1.15, color: C.ink, marginTop: 8 * s }}>{o.role}</div> : null}
        {o.dates ? (
          <div style={{ display: "inline-block", fontFamily: TYPE, fontWeight: 700, fontSize: 26 * s, background: C.marker, padding: `${2 * s}px ${10 * s}px 0`, marginTop: 12 * s, color: C.ink }}>{o.dates}</div>
        ) : null}
      </div>
      {o.stamp && c.frame >= sa ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) rotate(-12deg) scale(${st})`,
            border: `${6 * s}px solid ${C.red}`,
            outline: `${2 * s}px solid ${C.red}`,
            outlineOffset: 5 * s,
            padding: `${6 * s}px ${22 * s}px ${2 * s}px`,
            color: C.red,
            fontFamily: "Anton, Impact, sans-serif",
            fontSize: 96 * s,
            letterSpacing: 4 * s,
            mixBlendMode: "multiply",
            opacity: 0.92,
            whiteSpace: "nowrap",
          }}
        >
          {o.stamp}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------- macro
export const Macro: React.FC<{ o: MacroOverlay; c: Ctx }> = ({ o, c }) => {
  const s = k(c.L);
  const L = c.L;
  const t = c.frame - o.t0;
  const len = Math.max(1, o.t1 - o.t0);
  const bg = interpolate(t, [0, 3], [0, 1], clamp);
  const zoom = interpolate(t, [0, 5, len], [0.6, 0.96, 1.1], { ...clamp, easing: EASE });
  const rot = (o.rot ?? -6) + interpolate(t, [0, len], [-3, 3], clamp);
  const cx = (L.focus.x0 + L.focus.x1) / 2;
  const cy = (L.focus.y0 + L.focus.y1) / 2 + 10 * s;
  const size = Math.min(L.focus.x1 - L.focus.x0, L.focus.y1 - L.focus.y0) * 0.9;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: bg,
          background: `radial-gradient(ellipse at 50% ${(cy / L.h) * 100}%, #F3EAD2 0%, #E2D4B2 45%, #9C8456 100%)`,
        }}
      />
      {/* light falling on the desk */}
      <div style={{ position: "absolute", inset: 0, opacity: bg * 0.5, background: "repeating-linear-gradient(115deg, rgba(255,255,255,0) 0 60px, rgba(255,255,255,0.08) 60px 120px)" }} />
      <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${zoom})`, filter: "drop-shadow(0 30px 30px rgba(40,25,5,0.45))" }}>
        <IconArt name={o.icon} size={size} />
      </div>
      {o.label ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: L.card.y + 40 * s, textAlign: "center", opacity: interpolate(t, [4, 8], [0, 1], clamp) }}>
          <div style={{ display: "inline-block", fontFamily: ENGRAVED, fontSize: 60 * s, letterSpacing: 6 * s, color: C.ink, textTransform: "uppercase", borderTop: `${2 * s}px solid ${INK}`, borderBottom: `${2 * s}px solid ${INK}`, padding: `${4 * s}px ${24 * s}px 0` }}>
            {o.label}
          </div>
          {o.sub ? <div style={{ fontFamily: ENGRAVED, fontStyle: "italic", fontSize: 36 * s, color: C.inkSoft, marginTop: 8 * s }}>{o.sub}</div> : null}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------- coins
const Coin: React.FC<{ x: number; y: number; d: number; o?: number; gold: boolean }> = ({ x, y, d, o = 1, gold }) => {
  const ry = d * 0.28;
  const th = d * 0.13;
  const face = gold ? "#E0B54A" : "#C9C3B4";
  const side = gold ? "#A9782A" : "#8F897A";
  return (
    <g opacity={o}>
      <path d={`M${x - d / 2},${y} L${x - d / 2},${y + th} A${d / 2},${ry} 0 0 0 ${x + d / 2},${y + th} L${x + d / 2},${y} Z`} fill={side} stroke={INK} strokeWidth={2} />
      <ellipse cx={x} cy={y} rx={d / 2} ry={ry} fill={face} stroke={INK} strokeWidth={2} />
      <ellipse cx={x} cy={y} rx={d * 0.36} ry={ry * 0.7} fill="none" stroke={side} strokeWidth={2} />
      <path d={`M${x - d * 0.18},${y - ry * 0.25} Q${x},${y - ry * 0.55} ${x + d * 0.18},${y - ry * 0.25}`} stroke="rgba(255,255,255,0.6)" strokeWidth={2} fill="none" />
    </g>
  );
};

type Sprite = { x: number; y: number; o: number; z: number };

export const Coins: React.FC<{ o: CoinsOverlay; c: Ctx; slot: Slot }> = ({ o, c, slot }) => {
  const s = k(c.L);
  const L = c.L;
  const fr = stepped(c.frame - o.t0, c.step) + o.t0; // coins move on twos, like paper cut-outs
  const steps = [...o.steps].sort((a, b) => a.at - b.at);
  const n = Math.max(...steps.map((st) => st.v.length));
  const d = (o.coin ?? 104) * s;
  const th = d * 0.13;
  const [cx, base] = slot(L, o.pos, "bottom");
  const span = (L.focus.x1 - L.focus.x0) * 0.78;
  const px = (i: number) => (n === 1 ? cx : cx - span / 2 + (span * i) / (n - 1));
  const py = (j: number) => base - j * th;
  const gold = o.gold !== false;
  let ki = -1;
  steps.forEach((st, i) => {
    if (st.at <= fr) ki = i;
  });
  const cur = ki >= 0 ? steps[ki] : null;
  const prevV = ki > 0 ? steps[ki - 1].v : new Array(n).fill(0);
  const nextV = cur ? cur.v : new Array(n).fill(0);
  const pv = (i: number) => prevV[i] ?? 0;
  const nv = (i: number) => nextV[i] ?? 0;
  const labels: string[] = new Array(n).fill("");
  for (let i = 0; i <= ki; i++) (steps[i].labels ?? []).forEach((lb, j) => (labels[j] = lb));
  const sprites: Sprite[] = [];
  const shown = new Array(n).fill(0); // coins resting on each pile now (counts up to the value: landAt)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < Math.min(pv(i), nv(i)); j++) sprites.push({ x: px(i), y: py(j), o: 1, z: j });
    shown[i] = Math.min(pv(i), nv(i));
  }
  if (cur) {
    const leave: [number, number][] = [];
    const arrive: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      for (let j = pv(i) - 1; j >= nv(i); j--) leave.push([i, j]);
      for (let j = pv(i); j < nv(i); j++) arrive.push([i, j]);
    }
    const count = Math.max(leave.length, arrive.length);
    const F = 8;
    const land = cur.landAt ?? cur.at + Math.min(36, 2 * count + F);
    const stg = count > 1 ? Math.max(0.5, (land - cur.at - F) / (count - 1)) : 0;
    for (let q = 0; q < count; q++) {
      const t = (fr - (cur.at + q * stg)) / F;
      const tt = Math.min(1, Math.max(0, t));
      const e = EASE_IN_OUT(tt);
      const a = leave[q];
      const b = arrive[q];
      if (a && b) {
        // flies from one pile to the other along an arc
        const [x0, y0] = [px(a[0]), py(a[1])];
        const [x1, y1] = [px(b[0]), py(b[1])];
        sprites.push({ x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 160 * s, o: 1, z: 1000 + q });
        if (tt >= 1) shown[b[0]] += 1;
      } else if (a) {
        // struck off: rises and fades
        sprites.push({ x: px(a[0]), y: py(a[1]) - e * 120 * s, o: 1 - e, z: 1000 + q });
      } else if (b) {
        // falls onto the pile
        sprites.push({ x: px(b[0]), y: py(b[1]) - (1 - e) * 520 * s, o: interpolate(t, [0, 0.2], [0, 1], clamp), z: 1000 + q });
        if (tt >= 1) shown[b[0]] += 1;
      }
    }
    for (let i = 0; i < n; i++) if (pv(i) > nv(i)) shown[i] = nv(i);
  }
  sprites.sort((p, q) => p.z - q.z);
  const appear = interpolate(c.frame - o.t0, [0, 4], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: appear }}>
      <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {Array.from({ length: n }, (_, i) => (
          <ellipse key={`sh${i}`} cx={px(i)} cy={base + th + d * 0.1} rx={d * 0.62} ry={d * 0.2} fill="rgba(40,25,10,0.22)" />
        ))}
        {Array.from({ length: n }, (_, i) =>
          shown[i] === 0 && labels[i] ? <ellipse key={`e${i}`} cx={px(i)} cy={base} rx={d / 2} ry={d * 0.28} fill="none" stroke={INK} strokeWidth={2.5} strokeDasharray="8 7" opacity={0.6} /> : null,
        )}
        {sprites.map((sp, i) => (
          <Coin key={i} x={sp.x} y={sp.y} d={d} o={sp.o} gold={gold} />
        ))}
      </svg>
      {Array.from({ length: n }, (_, i) =>
        labels[i] || (o.unit && shown[i] > 0) ? (
          <div key={`l${i}`} style={{ position: "absolute", left: px(i), top: base + th + 34 * s, transform: "translateX(-50%)", textAlign: "center", whiteSpace: "nowrap" }}>
            {o.unit ? (
              <div style={{ fontFamily: "Anton, Impact, sans-serif", fontSize: 58 * s, color: C.ink, lineHeight: 1, textShadow: `0 0 8px ${C.land}` }}>
                {shown[i]} <span style={{ fontSize: 34 * s }}>{o.unit}</span>
              </div>
            ) : null}
            {labels[i] ? (
              <div style={{ display: "inline-block", marginTop: 6 * s, background: C.card, fontFamily: TYPE, fontWeight: 700, fontSize: 24 * s, letterSpacing: 2 * s, padding: `${4 * s}px ${12 * s}px 2px`, color: C.ink, boxShadow: "0 3px 6px rgba(0,0,0,0.2)" }}>
                {labels[i]}
              </div>
            ) : null}
          </div>
        ) : null,
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------- calendar
export const Calendar: React.FC<{ o: CalendarOverlay; c: Ctx; slot: Slot }> = ({ o, c, slot }) => {
  const s = k(c.L);
  const [x, y] = slot(c.L, o.pos, "center");
  const land = o.landAt ?? o.t0 + 26;
  const start = o.t0 + 6;
  const prog = (fr: number) => interpolate(fr, [start, land], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const yearAt = (fr: number) => Math.round(o.from + (o.to - o.from) * prog(fr));
  const fr = c.frame;
  const Y = yearAt(fr);
  // the page torn off last: find when the year last changed
  let since = 99;
  let prevY = Y;
  for (let b = 1; b <= 4; b++) {
    const yy = yearAt(fr - b);
    if (yy !== Y) {
      since = b;
      prevY = yy;
      break;
    }
  }
  const f = local(c, o.t0);
  const enter = interpolate(f, [0, 7], [1, 0], { ...clamp, easing: EASE });
  const W0 = 400 * s;
  const H0 = 430 * s;
  const page = (yr: number, style: React.CSSProperties) => (
    <div style={{ position: "absolute", left: 0, top: 92 * s, width: W0, height: H0 - 92 * s, background: C.card, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
      <div style={{ fontFamily: "Anton, Impact, sans-serif", fontSize: 170 * s, color: C.ink, letterSpacing: 2 * s }}>{yr}</div>
    </div>
  );
  const desk = o.full ? 1 : 0; // a hard cut: the paper backdrop is there from the first frame (no map flash)
  const zoom = o.full ? interpolate(c.frame - o.t0, [0, Math.max(30, o.t1 - o.t0)], [1.45, 1.55], clamp) : 1;
  // full: the torn pages fly off in a flurry (every page torn in the last 14 frames is still in the air)
  const flying: { yr: number; age: number }[] = [];
  if (o.full)
    for (let b = 1; b <= 9; b++) {
      const yy = yearAt(fr - b);
      if (yy !== yearAt(fr - b + 1)) flying.push({ yr: yy, age: b });
    }
  return (
    <>
    {o.full ? <div style={{ position: "absolute", inset: 0, opacity: desk, background: "radial-gradient(ellipse at 50% 45%, #F3EAD2 0%, #E2D4B2 45%, #9C8456 100%)" }} /> : null}
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translateY(${enter * -800 * s}px) rotate(${2 - enter * 10}deg) scale(${zoom})` }}>
      <div style={{ position: "relative", width: W0, height: H0, background: "#E9E0C8", boxShadow: "0 22px 40px rgba(40,30,10,0.38)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W0, height: 92 * s, background: C.red, color: C.card, fontFamily: TYPE, fontWeight: 700, fontSize: 30 * s, letterSpacing: 6 * s, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {o.label ?? "ANNÉE"}
        </div>
        {page(Y, {})}
        {o.full
          ? flying.map(({ yr, age }) => {
              const r = rand(`${o.id}${yr}`) - 0.5;
              return page(yr, {
                transformOrigin: "50% 0",
                transform: `translate(${(r < 0 ? -1 : 1) * (260 + Math.abs(r) * 700) * (age / 3.5)}px, ${-age * 140 + age * age * 22}px) rotate(${(r < 0 ? -1 : 1) * (25 + Math.abs(r) * 90) * (age / 4)}deg)`,
                opacity: 1 - age / 9,
                boxShadow: "0 10px 20px rgba(0,0,0,0.25)",
                zIndex: 20 - age,
              });
            })
          : null}
        {!o.full && since <= 2 ? page(prevY, { transformOrigin: "50% 0", transform: `translateY(${-since * 150 * s}px) rotate(${-since * 7}deg)`, opacity: 1 - since / 3, boxShadow: "0 10px 20px rgba(0,0,0,0.25)" }) : null}
        {[0.28, 0.72].map((p) => (
          <div key={p} style={{ position: "absolute", left: W0 * p - 12 * s, top: -22 * s, width: 24 * s, height: 50 * s, borderRadius: 12 * s, border: `${5 * s}px solid ${INK}`, background: "transparent" }} />
        ))}
      </div>
    </div>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------- wipe
export const WIPE_HALF = 8; // frames before / after the cut
const tornEdge = (seed: string, n = 26) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push(`${(rand(seed + i) * 3.2).toFixed(2)}% ${((i / n) * 100).toFixed(2)}%`);
  return pts;
};

/** A torn sheet sweeps across: it covers the whole frame at the cut (o.t0), so the change happens unseen. */
export const Wipe: React.FC<{ o: WipeOverlay; c: Ctx }> = ({ o, c }) => {
  const t = c.frame - (o.t0 - WIPE_HALF);
  const p = interpolate(t, [0, 2 * WIPE_HALF], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const L = c.L;
  const sheet = 1.6 * L.w;
  const dir = o.dir === "right" ? -1 : 1;
  // leading edge enters at the right, trailing edge leaves at the left
  const x = dir * interpolate(p, [0, 1], [L.w, -sheet]);
  const lead = tornEdge(o.id + "a").map((q) => q);
  const trail = tornEdge(o.id + "b").map((q) => {
    const [a, b] = q.split(" ");
    return `${100 - parseFloat(a)}% ${b}`;
  });
  const poly = `polygon(${lead.join(",")}, ${trail.reverse().join(",")})`;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -20, height: L.h + 40, left: x, width: sheet, filter: "drop-shadow(-14px 0 18px rgba(40,25,10,0.45))" }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            clipPath: poly,
            background: `linear-gradient(90deg, #E9DFC6, ${C.paper} 6%, ${C.paper} 94%, #E6DCC2)`,
            backgroundImage: `repeating-linear-gradient(100deg, rgba(120,90,40,0.05) 0 3px, transparent 3px 9px), linear-gradient(90deg, #E9DFC6, ${C.paper} 6%, ${C.paper} 94%, #E6DCC2)`,
          }}
        />
      </div>
    </div>
  );
};
