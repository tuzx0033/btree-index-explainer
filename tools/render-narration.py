"""Pre-render the narration with a neural TTS (Kokoro-82M).

The page ships the resulting audio/*.mp3 so every visitor hears the same voice
with nothing to install. Re-run only if the narration text changes.

    uv venv --python 3.12
    uv pip install kokoro soundfile
    brew install espeak-ng
    .venv/bin/python tools/render-narration.py <folder> [voice]
    # then: ffmpeg -i audio/N.wav -c:a libmp3lame -b:a 64k -ar 24000 -ac 1 audio/N.mp3

Reads <folder>/narration.json, written by tools/prepare-export.js, which
already substitutes the spoken form (`say`) for the caption (`text`) where the
two differ, so "1NF" is read as "one N F".
"""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf
from kokoro import KPipeline

if len(sys.argv) < 2:
    sys.exit('usage: render-narration.py <folder> [voice]')
FOLDER = pathlib.Path(sys.argv[1]).resolve()
VOICE = sys.argv[2] if len(sys.argv) > 2 else 'am_fenrir'
RATE = 24000

LINES = json.loads((FOLDER / 'narration.json').read_text())
OUT = FOLDER / 'audio'
OUT.mkdir(exist_ok=True)

pipe = KPipeline(lang_code='a')
manifest = []
for i, text in enumerate(LINES):
    chunks = [a for _, _, a in pipe(text, voice=VOICE, speed=1.0)]
    audio = np.concatenate(chunks) if len(chunks) > 1 else chunks[0]
    wav = OUT / f'{i}.wav'
    sf.write(wav, audio, RATE)
    secs = len(audio) / RATE
    manifest.append({'i': i, 'sec': round(secs, 3), 'text': text})
    print(f'{i}: {secs:6.2f}s  {text[:52]}')

(OUT / 'manifest.json').write_text(json.dumps({'voice': VOICE, 'lines': manifest}, indent=1))
print('total', round(sum(m['sec'] for m in manifest), 1), 'seconds')
