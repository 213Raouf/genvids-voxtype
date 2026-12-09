"""Builds the vox-map sound library in remotion/public/sfx/ (run once; free, offline, license-free: numpy synthesis).

Paper & ink foley, one per kind of map action (build_timeline.py picks the default sound of each layer):
  marker  felt-tip stroke (region painted, arrow, circle)      pencil  graphite line drawn (route, line)
  brush   wide soft wash (zone)                                 snip    scissors cut (ransom letters)
  paper   sheet slid onto the desk (FIG card, paper document)   page    page turn (cartouche)
  pop     sticker landing (pin, icon, figure)                   stamp   rubber stamp slammed
  splash  something dropped in water (icon anim "splash")       tick    tiny click (counters)
  whoosh  soft air move (camera flights)                        thud    dull desk knock
  inhale / hit / boom   the drop after the hook (delivery.json "drop")
Ambient beds (seamless loops): pizz (curious pizzicato pulse, Vox-like explainer bed), drone (dark, for grave stories).
World foley (remotion/src/worlds.json): typewriter (a few keys), pin (thumbtack on cork).
Room tones and shot ambiences (seamless loops, played low under the voice): hearth (fire crackle), press (printing press),
teletype, radio (valve static), hum (air conditioning and servers of a modern room, a faint beep), cicadas (heat),
rain, wind (snow), waves (harbour).
Belle Epoque (build_belle_epoque): hooves (a cab trotting on cobbles, loop), applause (a hall clapping), whistle (steam
locomotive), fuse (a lit fuse fizzing).
"""
from __future__ import annotations

import wave

import numpy as np

from common import SFX_DIR

SR = 48000
r = np.random.default_rng(11)


def sec(s: float) -> int:
    return int(s * SR)


def t(s: float) -> np.ndarray:
    return np.arange(sec(s)) / SR


def env(n, a=0.005, rel=0.2):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / max(rel, 1e-4))


def lowpass(x, k):
    k = max(1, int(k))
    return np.convolve(x, np.ones(k) / k, mode="same")


def band(x, lo_k, hi_k):
    """Crude band-pass: difference of two moving averages."""
    return lowpass(x, hi_k) - lowpass(x, lo_k)


def save(name, x, gain=0.8):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    with wave.open(str(SFX_DIR / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def scratch(dur, grit_k=(2, 9), rate=38.0, smooth=0.5):
    """Tip dragged on paper: band noise with a fibrous, uneven pressure."""
    n = r.standard_normal(sec(dur))
    tex = band(n, grit_k[1], grit_k[0])
    fib = lowpass(np.abs(r.standard_normal(len(n))), int(SR / rate))
    fib = fib / (fib.max() + 1e-9)
    shape = np.sin(np.linspace(0, np.pi, len(n))) ** smooth
    return tex * (0.45 + 0.55 * fib) * shape


def pluck(f, dur, decay=0.18):
    """Pizzicato string: a few harmonics with a fast decay and a soft finger noise."""
    tt = t(dur)
    s = sum(a * np.sin(2 * np.pi * f * h * tt) for h, a in [(1, 1.0), (2, 0.45), (3, 0.2), (4, 0.08)])
    s *= env(len(tt), 0.002, decay)
    s[: sec(0.006)] += lowpass(r.standard_normal(sec(0.006)), 3) * 0.3
    return s


def build():
    # marker: felt tip, two quick strokes (squeaky, mid band)
    m = np.concatenate([scratch(0.26, (2, 7), 30, 0.6), np.zeros(sec(0.05)), scratch(0.18, (2, 7), 30, 0.6)])
    save("marker", m, 0.35)

    # pencil: graphite, thinner and grittier, longer stroke
    save("pencil", scratch(0.55, (1, 4), 60, 0.3), 0.28)

    # brush: soft wide wash
    save("brush", band(r.standard_normal(sec(0.7)), 60, 6) * np.sin(np.linspace(0, np.pi, sec(0.7))) ** 1.5, 0.3)

    # snip: two scissor cuts (sharp click + short shear)
    sn = np.zeros(sec(0.32))
    for at in (0.0, 0.15):
        i = sec(at)
        click = band(r.standard_normal(sec(0.02)), 6, 1) * env(sec(0.02), 0.0003, 0.004)
        shear = band(r.standard_normal(sec(0.07)), 5, 1) * env(sec(0.07), 0.004, 0.02) * 0.5
        sn[i: i + len(click)] += click
        sn[i + sec(0.01): i + sec(0.01) + len(shear)] += shear
    save("snip", sn, 0.45)

    # paper: slide + settle
    p = np.concatenate([lowpass(r.standard_normal(sec(0.18)), 3) * env(sec(0.18), 0.02, 0.06),
                        np.zeros(sec(0.04)),
                        lowpass(r.standard_normal(sec(0.12)), 5) * env(sec(0.12), 0.005, 0.03)])
    save("paper", p, 0.5)

    # page: page turn (rising then falling rustle, a flap at the end)
    tp = t(0.5)
    ru = band(r.standard_normal(len(tp)), 12, 2) * np.sin(np.linspace(0, np.pi, len(tp))) ** 2
    ru[-sec(0.06):] += lowpass(r.standard_normal(sec(0.06)), 4) * env(sec(0.06), 0.002, 0.015) * 1.5
    save("page", ru, 0.4)

    # pop: sticker landing (bubbly sweep + soft thump)
    tq = t(0.16)
    sweep = np.sin(2 * np.pi * np.cumsum(1250 * np.exp(-tq * 14) + 300) / SR) * env(len(tq), 0.001, 0.045)
    save("pop", sweep + np.sin(2 * np.pi * 110 * tq) * env(len(tq), 0.001, 0.035) * 0.6, 0.55)

    # stamp: thud + paper slap
    st = np.sin(2 * np.pi * 90 * t(0.35)) * env(sec(0.35), 0.001, 0.08)
    st[: sec(0.05)] += lowpass(r.standard_normal(sec(0.05)), 2) * 0.8
    save("stamp", st, 0.85)

    # thud: dull knock on the desk
    th = t(0.25)
    save("thud", np.sin(2 * np.pi * np.cumsum(140 * np.exp(-th * 20) + 70) / SR) * env(len(th), 0.001, 0.05), 0.7)

    # splash: plop (falling bubble tone) + water spray noise
    ts = t(0.7)
    plop = np.sin(2 * np.pi * np.cumsum(300 + 900 * np.exp(-ts * 30)) / SR) * env(len(ts), 0.001, 0.05)
    spray = band(r.standard_normal(len(ts)), 8, 1) * env(len(ts), 0.01, 0.16)
    save("splash", plop * 0.8 + spray, 0.5)

    # tick: tiny click
    save("tick", np.sin(2 * np.pi * 2400 * t(0.03)) * env(sec(0.03), 0.0005, 0.006), 0.5)

    # whoosh: soft air move (gentler than a trailer whoosh: maps glide, they don't slam)
    n = r.standard_normal(sec(0.7))
    out = np.zeros_like(n)
    for i, k in enumerate(np.linspace(70, 12, 8)):
        seg = slice(i * len(n) // 8, (i + 1) * len(n) // 8)
        out[seg] = lowpass(n, k)[seg]
    save("whoosh", out * np.sin(np.linspace(0, np.pi, len(n))) ** 2, 0.45)

    # inhale: noise that brightens and swells under a rising hum, cut dead (before the drop)
    T = 0.6
    ti = t(T)
    nz = r.standard_normal(len(ti))
    br = np.zeros_like(nz)
    for i, k in enumerate(np.linspace(40, 2, 12)):
        seg = slice(i * len(nz) // 12, (i + 1) * len(nz) // 12)
        br[seg] = lowpass(nz, k)[seg]
    inh = (br * 2.2 + np.sin(2 * np.pi * np.cumsum(70 + 110 * (ti / T) ** 2) / SR) * 0.8) * (ti / T) ** 2.4
    inh[-sec(0.012):] *= np.linspace(1, 0, sec(0.012))
    save("inhale", inh, 0.6)

    # hit: short low impact; boom: longer sub drop
    tt = t(0.4)
    ht = np.sin(2 * np.pi * np.cumsum(46 + 26 * np.exp(-tt * 28)) / SR) * env(len(tt), 0.001, 0.11)
    ht[: sec(0.008)] += lowpass(r.standard_normal(sec(0.008)), 2) * 0.5
    save("hit", ht, 0.85)
    tb = t(1.6)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 32 * np.exp(-tb * 4)) / SR) * env(len(tb), 0.003, 0.55)
    boom[: sec(0.01)] += r.standard_normal(sec(0.01)) * 0.3
    save("boom", boom, 0.9)

    # pizz: 16 s seamless loop, 100 bpm, A minor-ish walking pizzicato + soft shaker on offbeats
    bpm, bars = 100, 8
    beat = 60 / bpm
    L = sec(beat * 4 * bars)
    bed = np.zeros(L + sec(1))
    notes = [110, 130.8, 146.8, 164.8, 146.8, 130.8, 110, 98, 110, 130.8, 164.8, 196, 174.6, 164.8, 146.8, 130.8]
    for b in range(4 * bars):
        f = notes[b % len(notes)]
        s = pluck(f, 0.5, 0.16) * (1.0 if b % 4 == 0 else 0.7)
        i = sec(b * beat)
        bed[i: i + len(s)] += s
        if b % 2 == 1:  # a higher answering pluck
            s2 = pluck(f * 2, 0.3, 0.09) * 0.35
            j = sec(b * beat + beat / 2)
            bed[j: j + len(s2)] += s2
        sh = band(r.standard_normal(sec(0.05)), 3, 1) * env(sec(0.05), 0.002, 0.012) * 0.12
        k = sec(b * beat + beat / 2)
        bed[k: k + len(sh)] += sh
    tail = bed[L:]
    bed = bed[:L]
    bed[: len(tail)] += tail  # wrap the ring-out to the start: seamless loop
    save("pizz", bed, 0.5)

    # drone: 48 s seamless dark bed
    T = 48
    ta = t(T)
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * ta / 16)
    dr = (np.sin(2 * np.pi * 55 * ta) + 0.7 * np.sin(2 * np.pi * 55.25 * ta) + 0.5 * np.sin(2 * np.pi * 82.5 * ta)) * lfo
    dr += lowpass(r.standard_normal(len(ta)), 40) * (0.5 + 0.5 * np.sin(2 * np.pi * ta / 24)) * 2.5
    fade = sec(2)
    dr[:fade] = dr[:fade] * np.linspace(0, 1, fade) + dr[-fade:] * np.linspace(1, 0, fade)
    save("drone", dr[:-fade], 0.5)


def loop(x, fade_s=1.0):
    """Seamless loop: the last `fade_s` crossfaded into the start."""
    fade = sec(fade_s)
    x = np.asarray(x, dtype=np.float64)
    x[:fade] = x[:fade] * np.linspace(0, 1, fade) + x[-fade:] * np.linspace(1, 0, fade)
    return x[:-fade]


def build_period():
    # pin: thumbtack pushed into cork (click + muffled thump)
    pn = np.zeros(sec(0.2))
    pn[: sec(0.012)] += band(r.standard_normal(sec(0.012)), 5, 1) * env(sec(0.012), 0.0003, 0.003)
    pn += np.sin(2 * np.pi * np.cumsum(220 * np.exp(-t(0.2) * 30) + 90) / SR) * env(sec(0.2), 0.002, 0.03) * 0.5
    save("pin", pn, 0.5)

    # typewriter: five uneven key strikes (metal clack + platen thump)
    tw = np.zeros(sec(0.75))
    at = 0.0
    for k in range(5):
        i = sec(at)
        n = sec(0.05)
        clack = band(r.standard_normal(n), 4, 1) * env(n, 0.0004, 0.006)
        thump = np.sin(2 * np.pi * (180 + 40 * r.random()) * t(0.05)) * env(n, 0.001, 0.012) * 0.6
        tw[i: i + n] += (clack + thump) * (0.7 + 0.3 * r.random())
        at += 0.09 + r.random() * 0.07
    save("typewriter", tw, 0.55)

    # teletype: 8 s of steady clatter at ~11 characters a second over a motor hum
    T = 9
    tt_ = t(T)
    tl = np.sin(2 * np.pi * 50 * tt_) * 0.08 + lowpass(r.standard_normal(len(tt_)), 30) * 0.15
    k = 0.0
    while k < T - 0.1:
        i = sec(k)
        n = sec(0.03)
        tl[i: i + n] += band(r.standard_normal(n), 4, 1) * env(n, 0.0004, 0.005) * (0.5 + 0.5 * r.random())
        k += 1 / 11 + (r.random() - 0.5) * 0.02
    save("teletype", loop(tl), 0.45)

    # press: a flatbed press cycle every 1.25 s (heavy thump, iron clank, the hiss of the sheet)
    T = 11
    pr = lowpass(r.standard_normal(sec(T)), 25) * 0.12
    for c in np.arange(0, T - 1, 1.25):
        i = sec(c)
        n = sec(0.3)
        pr[i: i + n] += np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t(0.3) * 12) + 45) / SR) * env(n, 0.002, 0.07)
        j = sec(c + 0.45)
        pr[j: j + sec(0.12)] += band(r.standard_normal(sec(0.12)), 3, 1) * env(sec(0.12), 0.001, 0.02) * 0.5
        h = sec(c + 0.7)
        pr[h: h + sec(0.3)] += band(r.standard_normal(sec(0.3)), 10, 2) * np.sin(np.linspace(0, np.pi, sec(0.3))) * 0.25
    save("press", loop(pr), 0.5)

    # rain: steady hiss + random drops on stone and glass
    T = 13
    rn = band(r.standard_normal(sec(T)), 12, 1) * 0.5 + lowpass(r.standard_normal(sec(T)), 60) * 0.6
    for _ in range(int(T * 40)):
        i = int(r.random() * (sec(T) - sec(0.02)))
        rn[i: i + sec(0.02)] += band(r.standard_normal(sec(0.02)), 3, 1) * env(sec(0.02), 0.0003, 0.003) * (0.2 + r.random() * 0.4)
    save("rain", loop(rn), 0.4)

    # wind: low noise that swells and dies away
    T = 13
    tw_ = t(T)
    wd = lowpass(r.standard_normal(len(tw_)), 90) * (0.5 + 0.5 * np.sin(2 * np.pi * tw_ / 6.5) ** 2)
    save("wind", loop(wd), 0.4)

    # waves: slow surf on a quay (swells every ~4.3 s)
    T = 13
    tv = t(T)
    wv = lowpass(r.standard_normal(len(tv)), 18) * (0.2 + 0.8 * np.clip(np.sin(2 * np.pi * tv / 4.33), 0, 1) ** 3)
    wv += lowpass(r.standard_normal(len(tv)), 120) * 0.4
    save("waves", loop(wv), 0.4)

    # hearth: a fire in the room (soft roar + crackles)
    T = 13
    hb = lowpass(r.standard_normal(sec(T)), 120) * 0.5
    for _ in range(int(T * 9)):
        i = int(r.random() * (sec(T) - sec(0.03)))
        n = sec(0.005 + r.random() * 0.02)
        hb[i: i + n] += band(r.standard_normal(n), 3, 1) * env(n, 0.0002, 0.004) * (0.4 + r.random())
    save("hearth", loop(hb), 0.35)

    # radio: valve-radio static, a faint mains hum, slow fading
    T = 10
    tr = t(T)
    rd = band(r.standard_normal(len(tr)), 6, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * tr / 5)) + np.sin(2 * np.pi * 60 * tr) * 0.05
    save("radio", loop(rd), 0.25)

    # hum: a modern room (air conditioning hiss, server fans, mains hum), a soft beep now and then
    T = 12
    th = t(T)
    hm = lowpass(r.standard_normal(len(th)), 40) * 0.5 + band(r.standard_normal(len(th)), 8, 2) * 0.08
    hm += (np.sin(2 * np.pi * 100 * th) * 0.06 + np.sin(2 * np.pi * 200 * th) * 0.025) * (0.85 + 0.15 * np.sin(2 * np.pi * th / 6))
    for at in (3.1, 9.4):
        i, n = sec(at), sec(0.09)
        hm[i: i + n] += np.sin(2 * np.pi * 1760 * t(0.09)) * env(n, 0.004, 0.02) * 0.05
    save("hum", loop(hm), 0.3)

    # cicadas: a hot afternoon (pulsing high buzz in two or three trees, swelling and fading)
    T = 12
    tc = t(T)
    cc = np.zeros(len(tc))
    for k, (f0, rate, ph) in enumerate(((4300, 38, 0.0), (5100, 44, 1.7), (3800, 31, 3.1))):
        buzz = band(r.standard_normal(len(tc)), 2, 1) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rate * tc)))
        carrier = np.sin(2 * np.pi * f0 * tc + ph) * 0.3 + buzz * 0.7
        cc += carrier * (0.25 + 0.75 * np.clip(np.sin(2 * np.pi * tc / (6 + 2 * k) + ph), 0, 1) ** 2) * (0.5 if k else 0.7)
    save("cicadas", loop(cc), 0.22)



def build_belle_epoque():
    """19th-century street and ceremony sounds (first used by the Alfred Nobel episode)."""
    # hooves: a cab horse trotting on cobbles (two-beat trot, ~1.6 strides a second) over the rumble of iron-tyred wheels
    T = 8
    hv = lowpass(r.standard_normal(sec(T)), 70) * 0.35
    hv += band(r.standard_normal(sec(T)), 30, 6) * (0.5 + 0.5 * np.sin(2 * np.pi * t(T) * 3.1) ** 2) * 0.12
    k = 0.0
    while k < T - 0.2:
        for off in (0.0, 0.05):  # each beat: a diagonal pair of hooves, a hair apart
            i = min(sec(T) - sec(0.07), max(0, sec(k + off + (r.random() - 0.5) * 0.012)))
            n = sec(0.07)
            f0 = 520 + r.random() * 260
            hv[i: i + n] += (np.sin(2 * np.pi * f0 * t(0.07)) * 0.7 + band(r.standard_normal(n), 4, 1) * 0.6) * env(n, 0.0005, 0.012) * (0.8 + 0.4 * r.random())
        k += 0.31 + (r.random() - 0.5) * 0.02
    save("hooves", loop(hv), 0.5)

    # applause: a hall clapping (a few hundred hands), swelling in, holding, dying away (one shot, 5 s)
    T = 5.0
    ap = np.zeros(sec(T))
    for _ in range(int(T * 160)):
        at = r.random() * (T - 0.06)
        dens = min(1.0, at / 0.6) * min(1.0, (T - at) / 1.2)
        if r.random() > dens:
            continue
        i, n = sec(at), sec(0.03)
        ap[i: i + n] += band(r.standard_normal(n), 3, 1) * env(n, 0.0004, 0.006 + r.random() * 0.01) * (0.4 + r.random() * 0.6)
    ap += lowpass(r.standard_normal(sec(T)), 6) * 0.05 * np.clip(t(T) / 0.6, 0, 1) * np.clip((T - t(T)) / 1.2, 0, 1)
    save("applause", ap, 0.55)

    # whistle: a steam locomotive's whistle (two pipes a third apart, breathy), rising into the note, then letting go
    T = 1.9
    tt_ = t(T)
    pitch = 1 + 0.03 * np.exp(-tt_ * 6) * -1
    wh = np.zeros(len(tt_))
    for f0, amp in ((466, 0.6), (587, 0.45), (932, 0.15)):
        wh += np.sin(2 * np.pi * np.cumsum(f0 * pitch) / SR) * amp
    wh += band(r.standard_normal(len(tt_)), 6, 1) * 0.18
    wh *= np.clip(tt_ / 0.12, 0, 1) * np.clip((T - tt_) / 0.45, 0, 1)
    save("whistle", wh, 0.5)

    # fuse: a lit fuse fizzing and spitting sparks (one shot, 3 s)
    T = 3.0
    fz = band(r.standard_normal(sec(T)), 3, 1) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * t(T) * 9))
    for _ in range(int(T * 30)):
        i = int(r.random() * (sec(T) - sec(0.01)))
        fz[i: i + sec(0.01)] += band(r.standard_normal(sec(0.01)), 2, 1) * env(sec(0.01), 0.0002, 0.002) * (0.5 + r.random())
    fz *= np.clip(t(T) / 0.05, 0, 1) * np.clip((T - t(T)) / 0.4, 0, 1)
    save("fuse", fz, 0.45)


if __name__ == "__main__":
    build()
    build_period()
    build_belle_epoque()
    print(f"[ok] sounds written to {SFX_DIR}")
