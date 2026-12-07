#!/bin/bash
# Installs the free open-source voice engines (Kokoro + Chatterbox) in /opt/tts/env (Python 3.11).
# Run once per cloud session, only when the user picked "local voice" (not ElevenLabs). ~6 GB, 3-5 min.
# Needs the Hugging Face hosts allowed in the environment (see references/cloud-session.md).
set -e
command -v uv >/dev/null 2>&1 || pip install -q uv
[ -x /opt/tts/env/bin/python ] || uv venv -q --python 3.11 /opt/tts/env
VIRTUAL_ENV=/opt/tts/env uv pip install -q chatterbox-tts "kokoro>=0.9" soundfile "setuptools<80" faster-whisper \
  "https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"
command -v espeak-ng >/dev/null 2>&1 || { apt-get update -qq >/dev/null 2>&1; apt-get install -y -qq espeak-ng >/dev/null 2>&1; }
/opt/tts/env/bin/python -c "import kokoro, chatterbox, faster_whisper; print('[ok] local TTS ready: /opt/tts/env')"
