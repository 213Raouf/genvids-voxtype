"""Free open-source voice-over (no ElevenLabs): Qwen3-TTS, Kokoro or Chatterbox, run locally on CPU.

Install once per cloud session:  bash scripts/setup_local_tts.sh
Usage (any python, it re-runs itself inside /opt/tts/env):
  python3 scripts/tts_local.py <slug> --engine kokoro --voice am_michael [--speed 1.1] [--target 86]
  python3 scripts/tts_local.py <slug> --engine chatterbox [--ref episodes/<slug>/assets/voice_ref.wav] [--exaggeration 0.6] [--cfg 0.4]
  python3 scripts/tts_local.py <slug> --engine qwen [--speaker ryan] [--style "..."] [--target 82]
Writes episodes/<slug>/build/voice.mp3 + words.json + delivery.json, then runs tts.py --import
(same alignment as the ElevenLabs path).

Delivery (references/sound-design.md): every narration line (narration.txt, or storyboard `say` fields) is generated on its own, with the speed, gain,
pitch and silences of its role. Per line, in episodes/<slug>/delivery.json {"lines": {"<n>": {...}}}: "beat" (hook/setup/turn/reveal/punch/breath/list/close, see
common.BEATS), "delivery" {speed, gain_db, pause_before, pause_after, pitch}, "pause_after", "drop" {silence}.
The gap between two lines is the longer of the previous pause_after and the next pause_before (default --pause).
--target SECONDS speeds up the SPEECH only (pitch-preserving, max x1.25) so the silences stay frank.

Kokoro voices (fixed, Apache 2.0): am_michael, am_fenrir, am_onyx, am_puck (US), bm_george, bm_fable (UK)...
Chatterbox (MIT): timbre copied from --ref (10-20 s, one clean voice the user has the rights to);
--exaggeration 0.3 = calm, 0.5 = natural, 0.8 = intense. Word timings come from faster-whisper.
Chatterbox ignores the per-line speed (pauses, gain, pitch and tempo still apply).

Qwen3-TTS (Apache 2.0, Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice, its own env /opt/tts/qwen): the expressive storyteller.
Preset voices (ryan = "dynamic male voice with strong rhythmic drive", aiden, eric, dylan...) steered LINE BY LINE by a
natural-language instruction: --style (the narrator, every line) + the beat's direction (QWEN_BEATS: hook = urgent
and gripping, punch = the drop, low and close, figure = numbers announced with energy, close = slow and warm) + an
optional "instruct" of the line in delivery.json. The per-line speed is said in words ("a touch faster"); pauses,
gain, pitch and tempo still apply. ~4x real time on 4 CPU cores. Word timings: forced alignment of the known text.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

VENV_PY = "/opt/tts/env/bin/python"
QWEN_PY = "/opt/tts/qwen/bin/python"
QWEN_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
HERE = Path(__file__).resolve().parent

if os.path.realpath(sys.executable) != os.path.realpath(VENV_PY) and os.environ.get("TTS_LOCAL_CHILD") != "1":
    if not Path(VENV_PY).exists():
        sys.exit("[x] Local TTS not installed. Run: bash scripts/setup_local_tts.sh")
    env = {**os.environ, "TTS_LOCAL_CHILD": "1", "HF_HUB_DISABLE_XET": "1"}
    sys.exit(subprocess.call([VENV_PY, __file__, *sys.argv[1:]], env=env))

sys.path.insert(0, str(HERE))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

from common import PY, delivery_for, ep_dir, master_text, narration_lines, norm_text, read_json  # noqa: E402
from spoken import pronounce, spell_numbers  # noqa: E402

SR_OUT = 24000
# Kokoro swallows the first consonant of a line above ~1.2 (am_michael at 1.28: "Time" -> "I'm", "But" -> "A").
SPEED_MIN, SPEED_MAX = 0.8, 1.2
TEMPO_MAX = 1.25
EDGE_TAIL = 0.25  # silence kept after the very last word


def sentences(text: str) -> list[str]:
    parts = re.split(r'(?<=[.!?])["”]?\s+', text)
    out, buf = [], ""
    for p in parts:  # merge very short fragments so the prosody stays natural
        buf = f"{buf} {p}".strip() if buf else p
        if len(buf) >= 40:
            out.append(buf)
            buf = ""
    if buf:
        out.append(buf)
    return out


def silence_bounds(x: np.ndarray, sr: int, thr_db: float = -50, lead: float = 0.1, tail: float = 0.12) -> tuple[int, int]:
    """Sample range of a chunk without its leading/trailing silence (10 ms RMS above peak - 50 dB, generous margins: plosives at a chunk start must survive)."""
    if len(x) == 0:
        return 0, 0
    win = max(1, int(0.01 * sr))
    env = np.sqrt(np.convolve(x.astype(np.float64) ** 2, np.ones(win) / win, mode="same"))
    on = np.where(env > (env.max() + 1e-9) * 10 ** (thr_db / 20))[0]
    if len(on) == 0:
        return 0, len(x)
    return max(0, int(on[0] - lead * sr)), min(len(x), int(on[-1] + tail * sr))


def resample(x: np.ndarray, sr: int, to: int) -> np.ndarray:
    if sr == to:
        return x
    n = int(len(x) * to / sr)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def kokoro_tts(chunks: list[str], voice: str, speeds: list[float]):
    """One synthesis per chunk, each at its own speed. Word times are relative to the start of their chunk."""
    from kokoro import KPipeline

    pipe = KPipeline(lang_code="b" if voice.startswith("b") else "a")
    audios, words_by_chunk = [], []
    for ch, sp in zip(chunks, speeds):
        parts, words, t = [], [], 0.0
        for r in pipe(ch, voice=voice, speed=sp):
            a = r.audio.numpy()
            for tok in r.tokens or []:
                if tok.start_ts is not None and tok.end_ts is not None and re.search(r"\w", tok.text):
                    words.append({"text": tok.text, "type": "word", "start": round(t + tok.start_ts, 3), "end": round(t + tok.end_ts, 3)})
            parts.append(a)
            t += len(a) / 24000
        audios.append(np.concatenate(parts))
        words_by_chunk.append(words)
    return audios, 24000, words_by_chunk


def chatterbox_tts(chunks: list[str], ref: str | None, ex: float, cfg: float):
    from chatterbox.tts import ChatterboxTTS

    m = ChatterboxTTS.from_pretrained(device="cpu")
    audios = []
    for i, ch in enumerate(chunks):
        t0 = time.time()
        kw = {"exaggeration": ex, "cfg_weight": cfg}
        if ref:
            kw["audio_prompt_path"] = ref
        w = m.generate(ch, **kw).squeeze(0).numpy()
        audios.append(w.astype(np.float32))
        print(f"  [{i + 1}/{len(chunks)}] {len(w) / m.sr:.1f}s in {time.time() - t0:.0f}s", flush=True)
    return audios, m.sr, None


# The narrator (every line) and the direction of each beat (common.BEATS), in words: Qwen3-TTS reads them as acting notes.
QWEN_STYLE = ("Charismatic, high-energy documentary storyteller, like a top YouTube history narrator: fast-paced and punchy, "
              "about 170 words per minute, confident and warm, crisp diction, natural American English, makes the listener lean in.")
QWEN_BEATS = {
    "hook": "Grab attention: urgent, gripping and intriguing, strong stress on the key words, rising energy.",
    "setup": "Lively and clear, conversational, keep the story moving.",
    "context": "Brisk and clear, setting the scene, a touch faster.",
    "turn": "A new chapter: a fresh, intriguing start, confident, slight emphasis on the first words.",
    "reveal": "Dramatic reveal: deeper voice, weight on the key words, then keep moving.",
    "punch": "Short punchline: drop the energy, lower and closer to the mic, let it land.",
    "breath": "Thoughtful, like a question to the listener.",
    "list": "Quick, rhythmic enumeration, energetic.",
    "bridge": "Calm and warm, explaining why it matters.",
    "figure": "Announce the numbers with energy and clarity, impressed, every number crisp.",
    "close": "Warm and reflective ending, intimate and lower, the last words lingering.",
}


def qwen_instruct(style: str, d: dict, extra: str | None) -> str:
    # the beats' default speeds (0.88-0.97) are Kokoro rates: said in words they slowed the whole read, so only clear cases are told
    pace = " A touch slower." if d["speed"] < 0.86 else " A touch faster." if d["speed"] > 1.03 else ""
    return " ".join(x for x in (style, QWEN_BEATS.get(d["beat"], ""), extra or "") if x).strip() + pace


def qwen_tts(chunks: list[str], instructs: list[str], speaker: str, seed: int):
    """One generation per line in the Qwen env (one model load), steered by its instruction."""
    if not Path(QWEN_PY).exists():
        sys.exit("[x] Qwen3-TTS not installed. Run: bash scripts/setup_local_tts.sh --qwen")
    with tempfile.TemporaryDirectory() as tmp:
        job = Path(tmp) / "job.json"
        job.write_text(json.dumps({"model": QWEN_MODEL, "speaker": speaker, "language": "English",
                                   "lines": [{"text": c, "instruct": ins, "seed": seed + i} for i, (c, ins) in enumerate(zip(chunks, instructs))]}), encoding="utf-8")
        env = {k: v for k, v in os.environ.items() if k not in ("TTS_LOCAL_CHILD", "PYTHONPATH")}
        subprocess.run([QWEN_PY, str(HERE / "qwen_tts_worker.py"), str(job)], check=True, env=env)
        audios, sr = [], 24000
        for i in range(len(chunks)):
            x, sr = sf.read(Path(tmp) / f"line_{i:03d}.wav", dtype="float32")
            audios.append(x if x.ndim == 1 else x.mean(axis=1))
    return audios, sr, None


def whisper_words(path: Path) -> list[dict]:
    from faster_whisper import WhisperModel

    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(str(path), word_timestamps=True, language="en")
    return [{"text": w.word.strip(), "type": "word", "start": round(w.start, 3), "end": round(w.end, 3)} for s in segs for w in s.words]


def refine_word_ends(words: list[dict], y: np.ndarray, sr: int) -> int:
    """Kokoro's token timestamps run late at the end of a word (the pause that follows is booked on the word: +0.24 s on the
    last word of a line, measured on am_michael), so a cue "on the end of the word" lands after the voice stopped.
    Pull each word's end back to the last audible sample inside it (10 ms RMS above p95 - 36 dB). Never extends. Returns how many ends moved."""
    win, hop = max(1, int(0.01 * sr)), max(1, int(0.005 * sr))
    sq = y.astype(np.float64) ** 2
    csum = np.concatenate([[0.0], np.cumsum(sq)])
    n = (len(y) - win) // hop
    env = np.sqrt((csum[win: win + n * hop: hop][:n] - csum[:n * hop: hop][:n]) / win)
    thr = np.percentile(env, 95) * 10 ** (-36 / 20)
    moved = 0
    for w in words:
        lo, hi = int(w["start"] * sr / hop), min(n, int(w["end"] * sr / hop) + 1)
        loud = np.where(env[lo:hi] > thr)[0] if hi > lo else []
        if len(loud):
            audible = (lo + loud[-1]) * hop / sr + 0.025
            if audible + 0.02 < w["end"]:
                w["end"] = round(max(w["start"] + 0.04, audible), 3)
                moved += 1
    return moved


def process_chunk(x: np.ndarray, sr: int, gain_db: float, pitch: float, tempo: float, tmp: Path) -> np.ndarray:
    """Level in numpy; pitch (semitones, formant preserved) and tempo (speech only) in one ffmpeg call."""
    if gain_db:
        x = x * (10 ** (gain_db / 20))
    if not pitch and abs(tempo - 1.0) < 1e-3:
        return x.astype(np.float32)
    src, dst = tmp / "chunk_in.wav", tmp / "chunk_out.wav"
    sf.write(src, x.astype(np.float32), sr)
    flt = []
    if pitch:
        flt.append(f"rubberband=pitch={2 ** (pitch / 12):.5f}:formant=preserved")
    if abs(tempo - 1.0) >= 1e-3:
        flt.append(f"atempo={tempo:.5f}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", ",".join(flt), str(dst)], check=True)
    y, _ = sf.read(dst, dtype="float32")
    return y


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--engine", choices=["kokoro", "chatterbox", "qwen"], default="kokoro")
    ap.add_argument("--speaker", default="ryan", help="Qwen3-TTS preset voice (ryan, aiden, eric, dylan...)")
    ap.add_argument("--style", default=QWEN_STYLE, help="Qwen3-TTS: the narrator, said in words (prepended to every line's direction)")
    ap.add_argument("--seed", type=int, default=7, help="Qwen3-TTS: sampling seed of line 1 (line n uses seed + n - 1): same seed, same take")
    ap.add_argument("--voice", default="am_fenrir", help="Kokoro voice id")
    ap.add_argument("--speed", type=float, default=1.0, help="Kokoro base speed (each line multiplies it by its beat's speed; clamped to 0.8-1.2)")
    ap.add_argument("--ref", help="Chatterbox reference clip (timbre)")
    ap.add_argument("--exaggeration", type=float, default=0.5)
    ap.add_argument("--cfg", type=float, default=0.45)
    ap.add_argument("--pause", type=float, default=0.26, help="default silence between lines (s), added to the ~0.2 s the engine leaves around each line")
    ap.add_argument("--chunks", choices=["scene", "sentence"], default="scene", help="one chunk per narration line (default, enables per-line delivery via delivery.json) or per sentence (legacy)")
    ap.add_argument("--tempo", type=float, default=1.0, help="pitch-preserving tempo on the speech only (e.g. 1.15); ignored with --target")
    ap.add_argument("--target", type=float, help="total duration in seconds: picks the tempo (1.0-1.25) that gets there, silences untouched")
    ap.add_argument("--spell", choices=["auto", "yes", "no"], default="auto", help="spell numbers out for the engine (auto: chatterbox and qwen)")
    a = ap.parse_args()

    ed = ep_dir(a.slug)
    text = master_text(ed)  # narration.txt (audio-first) or the storyboard's `say` fields
    if a.chunks == "scene":
        chunks = narration_lines(ed)  # one chunk per narration line = one beat
        dj = ed / "delivery.json"  # optional: {"lines": {"1": {"beat": "hook", "drop": {"silence": 0.6}}, "6": {"beat": "reveal"}}}
        spec = read_json(dj).get("lines", {}) if dj.exists() else {}
        dl = [delivery_for({"id": f"L{i + 1}", **(spec.get(str(i + 1)) if isinstance(spec.get(str(i + 1)), dict) else {"beat": spec.get(str(i + 1), "setup")})}) for i in range(len(chunks))]
        notes = [(spec.get(str(i + 1)) or {}).get("instruct") if isinstance(spec.get(str(i + 1)), dict) else None for i in range(len(chunks))]
        ids = [f"L{i + 1}" for i in range(len(chunks))]
    else:
        chunks = sentences(text)
        dl = [{"speed": 1.0, "gain_db": 0.0, "pause_before": 0.0, "pause_after": a.pause, "pitch": 0.0, "beat": "setup"} for _ in chunks]
        notes = [None for _ in chunks]
        ids = [f"c{i + 1}" for i in range(len(chunks))]
    speeds = [min(SPEED_MAX, max(SPEED_MIN, a.speed * d["speed"])) for d in dl]
    print(f"[>] {a.engine}: {len(text.split())} words in {len(chunks)} chunks")
    t0 = time.time()
    if a.engine == "kokoro":
        audios, sr, words_by_chunk = kokoro_tts([pronounce(c, ed) for c in chunks], a.voice, speeds)
    else:
        spoken = [spell_numbers(c) for c in chunks] if a.spell in ("auto", "yes") else chunks
        spoken = [pronounce(c, ed) for c in spoken]
        if a.engine == "qwen":
            instructs = [qwen_instruct(a.style, d, n) for d, n in zip(dl, notes)]
            for k, ins in enumerate(instructs):
                print(f"     L{k + 1} [{dl[k]['beat']}] {ins[len(a.style):].strip() if ins.startswith(a.style) else ins}")
            audios, sr, words_by_chunk = qwen_tts(spoken, instructs, a.speaker, a.seed)
        else:
            audios, sr, words_by_chunk = chatterbox_tts(spoken, a.ref, a.exaggeration, a.cfg)

    # 1) trim the ~0.3 s of padding the engine adds around each line; 2) the gap between two lines is the LONGER of
    # the previous pause_after (default --pause) and the next pause_before; 3) tempo applies to the speech only.
    trims = [silence_bounds(au, sr) for au in audios]
    gaps = []
    for k in range(len(dl) - 1):
        pa = dl[k]["pause_after"]
        gaps.append(max(a.pause if pa is None else pa, dl[k + 1]["pause_before"]))
    speech = sum(s1 - s0 for s0, s1 in trims) / sr
    fixed = sum(gaps) + EDGE_TAIL
    tempo = a.tempo
    if a.target:
        need = speech / max(5.0, a.target - fixed)
        tempo = min(TEMPO_MAX, max(1.0, need))
        if need > TEMPO_MAX:
            print(f"[!] --target {a.target:.0f}s needs tempo x{need:.2f} (max x{TEMPO_MAX}): raise --speed a little or cut words")
    print(f"[>] speech {speech:.1f}s + silences {fixed:.1f}s -> tempo x{tempo:.3f}")

    build = ed / "build"
    build.mkdir(parents=True, exist_ok=True)
    out, starts, ratios, t = [], [], [], 0.0
    with tempfile.TemporaryDirectory() as tmpdir:
        for k, au in enumerate(audios):
            s0, s1 = trims[k]
            seg = process_chunk(au[s0:s1], sr, dl[k]["gain_db"], dl[k]["pitch"], tempo, Path(tmpdir))
            starts.append(t)
            ratios.append(len(seg) / max(1, s1 - s0))  # time scale actually applied to this line (~1/tempo)
            out.append(seg)
            t += len(seg) / sr
            g = np.zeros(int((gaps[k] if k < len(audios) - 1 else EDGE_TAIL) * sr), np.float32)
            out.append(g)
            t += len(g) / sr
    y = np.concatenate(out)
    words = None
    if words_by_chunk is not None:  # Kokoro: move each word with its (trimmed, scaled, shifted) line
        words = []
        for k, ws in enumerate(words_by_chunk):
            for w in ws:
                st = starts[k] + max(0.0, w["start"] - trims[k][0] / sr) * ratios[k]
                en = starts[k] + max(0.0, w["end"] - trims[k][0] / sr) * ratios[k]
                words.append({"text": w["text"], "type": "word", "start": round(st, 3), "end": round(en, 3)})

    if words is not None:
        moved = refine_word_ends(words, y, sr)
        print(f"[>] word ends pulled back to the audible end: {moved}/{len(words)}")
    wav = build / "voice_local.wav"
    sf.write(wav, resample(y, sr, SR_OUT), SR_OUT)
    dur = len(y) / sr
    if words is None:  # chatterbox / qwen: place the KNOWN text on the audio (exact), whisper only as a fallback
        try:
            from align_words import align

            print("[>] forced alignment of the known text (wav2vec2) ...")
            ws, words, prev = text.split(), [], 0.0
            for w, tm in zip(ws, align(wav, ws, ed)):
                s0, e0 = tm if tm else (prev, prev + 0.05)
                words.append({"text": w, "type": "word", "start": round(s0, 3), "end": round(e0, 3)})
                prev = e0
        except Exception as e:  # noqa: BLE001
            print(f"[!] forced alignment failed ({e}); falling back to faster-whisper")
            words = whisper_words(wav)
    mp3 = build / "voice.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "44100", "-b:a", "192k", str(mp3)], check=True)
    (build / "words.json").write_text(json.dumps({"words": words}, indent=1), encoding="utf-8")

    report = []
    for k in range(len(dl)):
        n_w = len(chunks[k].split())
        end = starts[k] + (trims[k][1] - trims[k][0]) / sr * ratios[k]
        report.append({"id": ids[k], "beat": dl[k]["beat"], "speed": round(speeds[k], 3), "gain_db": dl[k]["gain_db"], "pitch": dl[k]["pitch"],
                       "gap_after": round(gaps[k], 2) if k < len(gaps) else None, "start": round(starts[k], 2), "end": round(end, 2),
                       "words_per_s": round(n_w / max(0.1, end - starts[k]), 2)})
    (build / "delivery.json").write_text(json.dumps({"tempo": round(tempo, 3), "lines": report}, indent=1), encoding="utf-8")
    print(f"[ok] {a.engine}: {dur:.1f}s of voice in {time.time() - t0:.0f}s -> {mp3}")
    print("     line  beat    speed  gain  gap_after  words/s")
    for r in report:
        print(f"     {r['id']:<5} {r['beat']:<7} {r['speed']:<6} {r['gain_db']:<5} {'' if r['gap_after'] is None else r['gap_after']:<10} {r['words_per_s']}")
    if dur > 88:
        print("[!] over 88 s: use --target 86, or cut words (python3 scripts/tighten_voice.py is the ElevenLabs fallback, see references/voice.md)")
    env = {k: v for k, v in os.environ.items() if k not in ("TTS_LOCAL_CHILD",)}
    subprocess.run([PY, str(HERE / "tts.py"), a.slug, "--import", str(mp3), "--words", str(build / "words.json")], check=True, env=env)


if __name__ == "__main__":
    main()
