# How a B-tree index works

An animated explainer of how a database B-tree index finds one row fast.

![Demo](media/demo.gif)

**[▶ Open the interactive version](https://tuzx0033.github.io/btree-index-explainer/)** — step controls, replay, and a recap.

## What it covers

Scanning every row, keys and leaves, guide signs, a 3-stop lookup for key 57, range scans, leaf splits on insert, and why a wide tree reaches ~100M rows in 4 stops.

## Narration

The film was authored inside the Claude app, where the narration voice came from
the host rather than from a file, so the exported copy had the whole voice-over
code path and no voice.

The narration is now pre-rendered with a neural TTS (Kokoro-82M, voice
`am_fenrir`) and committed as `audio/*.mp3`, so everyone hears the same thing
with nothing to install. Press the speaker button, or hit `m`.

It is not the original Claude voice, which is a hosted service and cannot be
exported. To re-render after changing the narration text, see
`tools/render-narration.py`.

## Contents

| Path | What |
|---|---|
| `index.html` + `lib/` | the animation (plain HTML/JS, no build step) |
| `audio/` | pre-rendered narration clips + manifest |
| `lib/tts-shim.js` | plays the narration clips |
| `tools/render-narration.py` | regenerates the clips |
| `TRANSCRIPT.md` | the narration text |
| `media/demo.gif` / `media/demo.mp4` | recorded playthrough |

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```
