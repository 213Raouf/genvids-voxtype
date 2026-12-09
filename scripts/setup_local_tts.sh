#!/bin/bash
# Installs the free open-source voice engines (Kokoro + Chatterbox) in /opt/tts/env (Python 3.11).
# Run once per cloud session, only when the user picked "local voice" (not ElevenLabs). ~6 GB, 3-5 min.
# --qwen also installs Qwen3-TTS (the expressive storyteller, Apache 2.0) in its own env /opt/tts/qwen (+6 GB, +4 GB of weights):
# qwen-tts pins transformers 4.57, which the Kokoro/Chatterbox env cannot share.
# Needs the Hugging Face hosts allowed in the environment (see references/cloud-session.md).
set -e
command -v uv >/dev/null 2>&1 || pip install -q uv
[ -x /opt/tts/env/bin/python ] || uv venv -q --python 3.11 /opt/tts/env
VIRTUAL_ENV=/opt/tts/env uv pip install -q chatterbox-tts "kokoro>=0.9" soundfile "setuptools<80" faster-whisper \
  "https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"
command -v espeak-ng >/dev/null 2>&1 || { apt-get update -qq >/dev/null 2>&1; apt-get install -y -qq espeak-ng >/dev/null 2>&1; }
/opt/tts/env/bin/python -c "import kokoro, chatterbox, faster_whisper; print('[ok] local TTS ready: /opt/tts/env')"
if [ "$1" = "--qwen" ]; then
  [ -x /opt/tts/qwen/bin/python ] || uv venv -q --python 3.11 /opt/tts/qwen
  # torch 2.6 from PyPI (the CPU wheel index redirects to a host the cloud proxy may refuse); same wheels as /opt/tts/env, from uv's cache
  VIRTUAL_ENV=/opt/tts/qwen uv pip install -q --python /opt/tts/qwen/bin/python "torch==2.6.0" "torchaudio==2.6.0" qwen-tts soundfile
  /opt/tts/qwen/bin/python -c "from huggingface_hub import snapshot_download as d; [d(m) for m in ('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', 'Qwen/Qwen3-TTS-Tokenizer-12Hz')]; print('[ok] Qwen3-TTS ready: /opt/tts/qwen')"
fi
