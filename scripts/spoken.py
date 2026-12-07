"""Spoken form of the narration for local TTS engines (and for forced alignment).

The captions keep the script spelling ("154", "4.5%", "Riner"); the engine reads the spoken form
("one hundred and fifty four", "four and a half percent", "Reener" via episodes/<slug>/pronounce.json).
Needs num2words (installed in /opt/tts/env).
"""
from __future__ import annotations

import json
import re
from pathlib import Path


def num_words(s: str) -> str:
    """'154' -> one hundred and fifty-four, '4.5' -> four and a half, '1.6' -> one point six."""
    from num2words import num2words

    s = s.replace(",", "")
    if "." in s:
        i, d = s.split(".", 1)
        if d.rstrip("0") == "5":
            return f"{num2words(int(i))} and a half" if int(i) else "a half"
        return num2words(float(s))
    return num2words(int(s))


def spell_numbers(t: str) -> str:
    """Spoken form for engines that read digits badly (Chatterbox): $40,000 -> forty thousand dollars,
    1993 -> nineteen ninety-three, 4.5% -> four and a half percent, 1.6 million -> one point six million."""
    from num2words import num2words

    def money(m):
        unit = m.group(2)
        words = num_words(m.group(1))
        return f"{words} {unit} dollars" if unit else f"{words} dollars"

    t = re.sub(r"\$(\d[\d,]*(?:\.\d+)?)(?:\s+(million|billion|trillion))?", money, t)
    t = re.sub(r"€(\d[\d,]*(?:\.\d+)?)(?:\s+(million|billion))?", lambda m: f"{num_words(m.group(1))} {m.group(2) + ' ' if m.group(2) else ''}euros", t)
    t = re.sub(r"(\d+(?:\.\d+)?)%", lambda m: f"{num_words(m.group(1))} percent", t)
    t = re.sub(r"\b(1[89]\d\d|20\d\d)\b", lambda m: num2words(int(m.group(1)), to="year"), t)
    t = re.sub(r"\b\d+\.\d+\b", lambda m: num_words(m.group(0)), t)
    t = re.sub(r"\b\d[\d,]*\b", lambda m: num_words(m.group(0)), t)
    return t.replace("-", " ")


def pronounce(t: str, ed: Path) -> str:
    """Respell names for the voice only (episodes/<slug>/pronounce.json: {"Riner": "Reener"})."""
    p = ed / "pronounce.json"
    if not p.exists():
        return t
    for k, v in json.loads(p.read_text(encoding="utf-8")).items():
        if not k.startswith("_"):
            t = re.sub(rf"\b{re.escape(k)}\b", v, t)
    return t
