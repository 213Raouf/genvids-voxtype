"""Voice-over with character-level timestamps (ElevenLabs), cached by text hash.

Text: episodes/<slug>/narration.txt when it exists (audio-first: the voice is made before the
storyboard), else the join of the storyboard's `say` fields.

Usage: python scripts/tts.py <slug> [--force]
       python scripts/tts.py <slug> --print                      # narration text + char count
       python scripts/tts.py <slug> --import voice.mp3 --words words.json
         (cloud sessions: voice made with the ElevenLabs connector, word timings from its
          Scribe transcription; builds the same alignment.json, 0 API key needed)
Outputs:
  remotion/public/episodes/<slug>/voice.mp3
  episodes/<slug>/build/alignment.json   ({text, chars, starts, ends})
No Whisper needed: ElevenLabs /with-timestamps returns the exact timing of every character.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import re
import sys
from pathlib import Path

import requests

from common import ep_dir, load_env, master_text, pub_dir, read_json, write_json

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--force", action="store_true", help="regenerate even if text unchanged")
    ap.add_argument("--dry", action="store_true", help="silent placeholder voice at 175 wpm (0 credits)")
    ap.add_argument("--print", action="store_true", help="print the narration to send to the TTS")
    ap.add_argument("--import", dest="imp", metavar="MP3", help="use an existing voice file")
    ap.add_argument("--words", help="word timings JSON (Scribe: {words:[{text,start,end}]})")
    a = ap.parse_args()
    load_env()

    ed = ep_dir(a.slug)
    sb_path = ed / "storyboard.json"
    sb = read_json(sb_path) if sb_path.exists() else {}
    text = master_text(ed)  # narration.txt (audio-first) or the storyboard's `say` fields
    if a.print:
        # the text to send to ElevenLabs: names respelled for the voice only (episodes/<slug>/pronounce.json);
        # narration.txt and the subtitles keep the normal spelling, the alignment interpolates the respelled words
        from spoken import pronounce

        said = pronounce(text, ed)
        print(said)
        lang = sb.get("lang", "en")
        vid = (sb.get("voice", {}) or {}).get("voice_id") or os.environ.get(f"ELEVENLABS_VOICE_ID_{lang.upper()}") \
            or os.environ.get("ELEVENLABS_VOICE_ID")
        print(f"[i] {len(said.split())} words, {len(said)} chars, lang {lang}, voice_id {vid or '(none: ask the user)'}"
              + (", respelled: pronounce.json" if said != text else ""), file=sys.stderr)
        return
    if a.dry:
        return dry_run(a.slug, ed, text)
    if a.imp:
        if not a.words:
            sys.exit("[x] --import needs --words")
        return import_voice(a.slug, ed, text, Path(a.imp), Path(a.words))
    vcfg = sb.get("voice", {}) or {}
    voice = vcfg.get("voice_id") or os.environ.get("ELEVENLABS_VOICE_ID")
    model = vcfg.get("model") or os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2")
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        out_al = ed / "build" / "alignment.json"
        if out_al.exists() and read_json(out_al).get("text") == text and (pub_dir(a.slug) / "voice.mp3").exists():
            print("[=] No API key; using the imported voice (text unchanged).")
            return
        sys.exit("[x] No ELEVENLABS_API_KEY. Generate the voice with the ElevenLabs connector, then:\n"
                 f"    python scripts/tts.py {a.slug} --import voice.mp3 --words words.json")
    if not voice:
        sys.exit("[x] Set ELEVENLABS_VOICE_ID in .env")

    settings = {
        "stability": vcfg.get("stability", 0.55),
        "similarity_boost": vcfg.get("similarity", 0.8),
        "style": vcfg.get("style", 0.12),
        "use_speaker_boost": True,
        "speed": vcfg.get("speed", 1.0),
    }
    digest = hashlib.sha256(f"{text}|{voice}|{model}|{settings}".encode()).hexdigest()[:16]
    out_mp3 = pub_dir(a.slug) / "voice.mp3"
    out_al = ed / "build" / "alignment.json"
    if out_al.exists() and out_mp3.exists() and not a.force:
        if read_json(out_al).get("hash") == digest:
            print("[=] Voice unchanged, skipping ElevenLabs call (0 credits).")
            return

    words = len(text.split())
    print(f"[>] ElevenLabs: {words} words, {len(text)} chars, model={model}")
    r = requests.post(
        API.format(voice=voice),
        headers={"xi-api-key": key, "Content-Type": "application/json"},
        json={"text": text, "model_id": model, "voice_settings": settings},
        timeout=180,
    )
    if r.status_code != 200:
        sys.exit(f"[x] ElevenLabs error {r.status_code}: {r.text[:400]}")
    js = r.json()
    out_mp3.write_bytes(base64.b64decode(js["audio_base64"]))
    al = js.get("alignment") or js.get("normalized_alignment")
    write_json(
        out_al,
        {
            "hash": digest,
            "text": text,
            "chars": al["characters"],
            "starts": al["character_start_times_seconds"],
            "ends": al["character_end_times_seconds"],
        },
    )
    dur = al["character_end_times_seconds"][-1]
    print(f"[ok] voice.mp3 = {dur:.1f}s ({words / dur * 60:.0f} wpm)")


def _tok(w: str) -> str:
    """Matching key of a word: lowercase, accents folded ("Régence" == "regence"), letters and digits only."""
    import unicodedata

    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^0-9a-z]", "", "".join(ch for ch in w if not unicodedata.combining(ch)))


def import_voice(slug, ed, text, mp3: Path, words_file: Path) -> None:
    """Character alignment for `text` from word timings of a transcription of the voice file.

    Script words are matched to transcript words in order; unmatched ones (numbers read out
    differently, small transcription errors) are interpolated between their neighbours.
    """
    import difflib
    import shutil

    if not mp3.exists() or not words_file.exists():
        sys.exit("[x] voice or words file not found")
    raw = json.loads(words_file.read_text(encoding="utf-8"))
    raw = raw.get("words", raw) if isinstance(raw, dict) else raw
    tw = [w for w in raw if w.get("type", "word") == "word" and _tok(w["text"])]
    if not tw:
        sys.exit("[x] no words in transcription")

    spans = [(m.start(), m.end()) for m in re.finditer(r"\S+", text)]
    sw = [_tok(text[a:b]) for a, b in spans]
    times: list = [None] * len(spans)
    sm = difflib.SequenceMatcher(None, sw, [_tok(w["text"]) for w in tw], autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            w = tw[blk.b + k]
            times[blk.a + k] = (float(w["start"]), float(w["end"]))
    matched = sum(t is not None for t in times)
    if matched < 0.6 * len(spans):
        sys.exit(f"[x] only {matched}/{len(spans)} words matched: is this the right voice file?")

    # interpolate runs of unmatched words, weighted by their length
    end_audio = float(tw[-1]["end"])
    i = 0
    while i < len(times):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(times) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(times) else end_audio
        lens = [len(sw[k]) or 1 for k in range(i, j)]
        tot, acc = sum(lens), t0
        for k, L in zip(range(i, j), lens):
            d = (t1 - t0) * L / tot
            times[k] = (acc, acc + d)
            acc += d
        i = j

    starts = [0.0] * len(text)
    ends = [0.0] * len(text)
    prev = 0.0
    wi = 0
    for c in range(len(text)):
        if wi < len(spans) and spans[wi][0] <= c < spans[wi][1]:
            a, b = spans[wi]
            s0, e0 = times[wi]
            step = (e0 - s0) / (b - a)
            starts[c] = round(s0 + step * (c - a), 3)
            ends[c] = round(s0 + step * (c - a + 1), 3)
            prev = ends[c]
            if c == b - 1:
                wi += 1
        else:
            starts[c] = ends[c] = round(prev, 3)

    pd = pub_dir(slug)
    (pd / "voice.wav").unlink(missing_ok=True)
    shutil.copy2(mp3, pd / "voice.mp3")
    digest = hashlib.sha256(f"import|{text}".encode()).hexdigest()[:16]
    write_json(ed / "build" / "alignment.json",
               {"hash": digest, "source": "import", "text": text, "chars": list(text),
                "starts": starts, "ends": ends})
    dur = ends[-1]
    print(f"[ok] imported voice: {dur:.1f}s, {matched}/{len(spans)} words matched "
          f"({len(spans) / dur * 60:.0f} wpm)")


def dry_run(slug, ed, text) -> None:
    """Fake timing (175 wpm, pauses on punctuation) + silent WAV, to preview layout for free."""
    import wave

    chars, starts, ends, t = [], [], [], 0.1
    per_char = 60 / 175 / 5.6
    for c in text:
        d = per_char * (0.4 if c == " " else 1) + (0.22 if c in ".!?" else 0.08 if c in ",;:" else 0)
        chars.append(c)
        starts.append(round(t, 3))
        t += d
        ends.append(round(t, 3))
    pd = pub_dir(slug)
    (pd / "voice.mp3").unlink(missing_ok=True)
    with wave.open(str(pd / "voice.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(22050)
        w.writeframes(b"\x00\x00" * int(22050 * (t + 0.2)))
    write_json(ed / "build" / "alignment.json",
               {"hash": "dry", "text": text, "chars": chars, "starts": starts, "ends": ends})
    print(f"[dry] silent voice {t:.1f}s ({len(text.split())} words)")


if __name__ == "__main__":
    main()
