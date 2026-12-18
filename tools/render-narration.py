"""Pre-render the narration with a neural TTS (Kokoro-82M).

The page ships the resulting audio/*.mp3 so every visitor hears the same voice
with nothing to install. Re-run only if the narration text changes.

    uv venv --python 3.12
    uv pip install kokoro soundfile
    brew install espeak-ng
    .venv/bin/python tools/render-narration.py
    # then: ffmpeg -i audio/N.wav -c:a libmp3lame -b:a 64k -ar 24000 -ac 1 audio/N.mp3
"""
import json
import pathlib
import numpy as np
import soundfile as sf
from kokoro import KPipeline

VOICE = 'am_fenrir'
RATE = 24000
OUT = pathlib.Path(__file__).resolve().parent.parent / 'audio'
OUT.mkdir(exist_ok=True)

LINES = [
    "A B-tree index helps a database find one row fast, like customer 57 in this shop\u2019s table of customers.",
    "Picture each row as a house. They\u2019re in no order, so finding 57 can mean checking every house.",
    "An index is a sorted copy of the customer numbers, called keys, kept in small groups called leaves.",
    "A B-tree index adds guide signs that branch like a tree. Every leaf is the same distance down.",
    "Since 57 is between 30 and 60, take the middle branch. It\u2019s past 50, so go right.",
    "In the leaf, 57 points to where that customer\u2019s row is kept, so one more step fetches it.",
    "Leaves link in order, so finding keys 57 to 64 takes one ride down and a short slide.",
    "Adding keys is extra work. When 58 joins a full leaf, the leaf splits and its sign gains a key.",
    "Real signs and leaves are big. At 100 keys each, one more stop covers about 100 times the rows.",
]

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
