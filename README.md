# Database explainers

Short animated walkthroughs of how databases work, exported from Claude and
rebuilt to run as a plain static site.

**[Open the explainers](https://tuzx0033.github.io/btree-index-explainer/)**

| | Topic | What it covers |
|---|---|---|
| [`btree-index/`](btree-index/) | How a B-tree index works | scanning every row, keys and leaves, a 3-stop lookup, range scans, leaf splits, why a wide tree reaches ~100M rows in 4 stops |
| [`relationships/`](relationships/) | One-to-many vs. many-to-many | foreign keys, where they break down, junction tables as two one-to-many links |
| [`normal-forms/`](normal-forms/) | Database normal forms | 1NF, 2NF and 3NF applied to one orders table until no fact repeats |

![Demo](media/demo.gif)

## Narration

The films were authored inside the Claude app, where the narration voice came
from the host rather than from a file, so the exports shipped the whole
voice-over code path and no voice.

The narration is now pre-rendered with a neural TTS (Kokoro-82M, voice
`am_fenrir`) and committed as `*/audio/*.mp3`, so everyone hears the same thing
with nothing to install. Press the speaker button, or hit `m`.

It is not the original Claude voice, which is a hosted service and cannot be
exported.

## What was changed

The exports do not work well as plain web pages. `tools/prepare-export.js`
applies these fixes, asserting each target matches exactly once so a changed
upstream build fails loudly rather than silently doing nothing:

- **Narration** &mdash; `lib/tts-shim.js` implements the small interface the
  player expects (`speak`/`stop`/`pause`/`resume`/`active`/`onPosition`/`onState`)
  and plays the matching clip, falling back to the browser voice if none matches.
- **Stutter while dragging** &mdash; the player ran a full-canvas `getImageData`
  pass every frame and capped repaints to a slow cadence. On a 120Hz display a
  drag updated about 6 times a second. Measured on the B-tree film: 6.5 fps
  before, 78 fps after; the spring-back after release went 17 to 34 fps.

Only the B-tree film supports drag-to-rotate; the other two are fixed-camera.

### Re-rendering the narration

Beats carry the caption in `text` and, where they differ, the spoken form in
`say` &mdash; "1NF" is read aloud as "one N F". Rendering `text` instead of `say`
produces clips that never match what the player asks for, and it silently falls
back to the browser voice. `prepare-export.js` handles this.

```bash
uv venv --python 3.12
uv pip install kokoro soundfile
brew install espeak-ng
.venv/bin/python tools/render-narration.py <folder> am_fenrir
# then convert audio/N.wav -> audio/N.mp3 at 64k mono 24kHz
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```
