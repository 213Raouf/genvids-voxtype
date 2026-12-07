"""Exact word timings for a local voice: forced alignment of the KNOWN narration (wav2vec2 CTC).

Usage: python3 scripts/align_words.py <slug> [--wav episodes/<slug>/build/voice_local.wav] [--no-import]
(re-runs itself inside /opt/tts/env, like tts_local.py)

Why: faster-whisper guesses the words and its timestamps drift on numbers ("154" read as
"one hundred and fifty four" got 0.27 s). Here the text is known, so every script word is placed
on its spoken words (spoken.py: numbers spelled out, pronounce.json respellings): "154" starts on
"one" and ends on "four". Audio-first hits then land on the exact word.

Writes build/words.json ({"words": [{text, start, end, type}]}, one entry per script word) and runs
tts.py --import (all words matched). Model: facebook/wav2vec2-base-960h from Hugging Face (~360 MB, once).
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

VENV_PY = "/opt/tts/env/bin/python"
HERE = Path(__file__).resolve().parent
MODEL = "facebook/wav2vec2-base-960h"

if os.path.realpath(sys.executable) != os.path.realpath(VENV_PY) and os.environ.get("TTS_LOCAL_CHILD") != "1":
    if not Path(VENV_PY).exists():
        sys.exit("[x] Local TTS env not installed. Run: bash scripts/setup_local_tts.sh")
    env = {**os.environ, "TTS_LOCAL_CHILD": "1", "HF_HUB_DISABLE_XET": "1"}
    sys.exit(subprocess.call([VENV_PY, __file__, *sys.argv[1:]], env=env))

sys.path.insert(0, str(HERE))
from common import ep_dir, master_text  # noqa: E402
from spoken import pronounce, spell_numbers  # noqa: E402

WINDOW_S, PAD_S = 15.0, 1.0  # emissions computed on 15 s windows with 1 s of context each side


def spoken_tokens(word: str, ed: Path) -> list[str]:
    sp = pronounce(spell_numbers(word), ed)
    out = []
    for w in sp.split():
        w = re.sub(r"[^A-Z']", "", w.upper().replace("’", "'"))
        if w.strip("'"):
            out.append(w)
    return out


def align(wav_path: Path, words: list[str], ed: Path) -> list[tuple[float, float] | None]:
    import numpy as np
    import soundfile as sf
    import torch
    import torchaudio.functional as AF
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

    proc = Wav2Vec2Processor.from_pretrained(MODEL)
    model = Wav2Vec2ForCTC.from_pretrained(MODEL).eval()
    vocab = proc.tokenizer.get_vocab()
    blank, delim = vocab["<pad>"], vocab["|"]

    y, sr = sf.read(str(wav_path), dtype="float32", always_2d=True)
    x = torch.from_numpy(np.ascontiguousarray(y.mean(axis=1)))
    if sr != 16000:
        x = AF.resample(x, sr, 16000)
    sr = 16000
    hop = 320  # samples per emission frame (20 ms)

    # emissions on overlapping windows, keep only each window's core
    n = x.shape[0]
    win, pad = int(WINDOW_S * sr), int(PAD_S * sr)
    chunks = []
    with torch.inference_mode():
        for a in range(0, n, win):
            b = min(n, a + win)
            lo, hi = max(0, a - pad), min(n, b + pad)
            seg = (x[lo:hi] - x[lo:hi].mean()) / (x[lo:hi].std() + 1e-7)
            lp = torch.log_softmax(model(seg[None]).logits[0], dim=-1)
            f0 = (a - lo) // hop
            f1 = f0 + (b - a + hop - 1) // hop
            chunks.append(lp[f0:min(f1, lp.shape[0])])
    emis = torch.cat(chunks)[None]

    # target: letters of every spoken word, "|" between words; remember which script word each token belongs to
    targets, owner = [], []
    for wi, w in enumerate(words):
        toks = spoken_tokens(w, ed)
        for k, t in enumerate(toks):
            if targets:
                targets.append(delim)
                owner.append(-1)
            for ch in t:
                if ch in vocab:
                    targets.append(vocab[ch])
                    owner.append(wi)
    if not targets:
        raise RuntimeError("nothing to align")
    ali, scores = AF.forced_align(emis, torch.tensor([targets], dtype=torch.int32), blank=blank)
    spans = AF.merge_tokens(ali[0], scores[0].exp(), blank=blank)
    if len(spans) != len(targets):
        raise RuntimeError(f"alignment produced {len(spans)} spans for {len(targets)} tokens")
    sec = hop / sr
    times: list[tuple[float, float] | None] = [None] * len(words)
    for sp, wi in zip(spans, owner):
        if wi < 0:
            continue
        s0, e0 = sp.start * sec, (sp.end + 1) * sec
        cur = times[wi]
        times[wi] = (s0, e0) if cur is None else (min(cur[0], s0), max(cur[1], e0))
    return times


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit("usage: align_words.py <slug> [--wav path] [--no-import]")
    slug = args[0]
    ed = ep_dir(slug)
    wav = ed / "build" / "voice_local.wav"
    if "--wav" in sys.argv:
        wav = Path(sys.argv[sys.argv.index("--wav") + 1])
    if not wav.exists():
        sys.exit(f"[x] {wav} not found")
    words = master_text(ed).split()
    times = align(wav, words, ed)
    # words without letters (rare): place them right after the previous word
    out, prev = [], 0.0
    for w, t in zip(words, times):
        s0, e0 = t if t else (prev, prev + 0.05)
        out.append({"text": w, "type": "word", "start": round(s0, 3), "end": round(e0, 3)})
        prev = e0
    wj = ed / "build" / "words.json"
    wj.write_text(json.dumps({"words": out, "source": f"forced alignment ({MODEL})"}, indent=1), encoding="utf-8")
    print(f"[ok] {len(out)} words aligned on {wav.name} -> {wj}")
    if "--no-import" not in sys.argv:
        mp3 = ed / "build" / "voice.mp3"
        env = {k: v for k, v in os.environ.items() if k != "TTS_LOCAL_CHILD"}
        subprocess.run(["python3", str(HERE / "tts.py"), slug, "--import", str(mp3), "--words", str(wj)], check=True, env=env)


if __name__ == "__main__":
    main()
