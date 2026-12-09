"""Qwen3-TTS worker (runs inside /opt/tts/qwen, called by tts_local.py --engine qwen).

Reads a job file {"speaker", "model", "lines": [{"text", "instruct", "seed"}]}, writes one wav per line
(line_000.wav, ...) next to it and prints progress. One model load for the whole narration.
Model: Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice (Apache 2.0): nine preset voices, each line steered by a
natural-language instruction (energy, pace, emotion), which is how a hook, a drop or a close get their own delivery.
"""
from __future__ import annotations

import json
import os
import sys
import time
from pathlib import Path

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel


def main() -> None:
    job_path = Path(sys.argv[1])
    job = json.loads(job_path.read_text(encoding="utf-8"))
    torch.set_num_threads(max(1, os.cpu_count() or 1))
    try:  # bfloat16 is ~2x faster on CPUs with AMX / AVX-512 BF16; float32 elsewhere
        model = Qwen3TTSModel.from_pretrained(job["model"], device_map="cpu", dtype=torch.bfloat16)
    except Exception as e:  # noqa: BLE001
        print(f"[!] bfloat16 load failed ({e}); float32", flush=True)
        model = Qwen3TTSModel.from_pretrained(job["model"], device_map="cpu", dtype=torch.float32)
    speakers = [s.lower() for s in model.get_supported_speakers()]
    if job["speaker"].lower() not in speakers:
        sys.exit(f"[x] unknown speaker {job['speaker']} (use: {', '.join(speakers)})")
    for i, ln in enumerate(job["lines"]):
        t0 = time.time()
        torch.manual_seed(int(ln.get("seed", 7)))
        wavs, sr = model.generate_custom_voice(text=ln["text"], language=job.get("language", "English"), speaker=job["speaker"], instruct=ln.get("instruct") or None)
        sf.write(job_path.parent / f"line_{i:03d}.wav", wavs[0], sr)
        print(f"  [{i + 1}/{len(job['lines'])}] {len(wavs[0]) / sr:.1f}s in {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
