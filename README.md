# How a B-tree index works

An animated explainer of how a database B-tree index finds one row fast.

![Demo](media/demo.gif)

**[▶ Open the interactive version](https://tuzx0033.github.io/btree-index-explainer/)** — step controls, replay, and a recap.

## What it covers

Scanning every row, keys and leaves, guide signs, a 3-stop lookup for key 57, range scans, leaf splits on insert, and why a wide tree reaches ~100M rows in 4 stops.

## Narration

The animation was authored inside the Claude app, which supplied the narration
voice through a host bridge. That voice is a Claude service, not a file, so it
could not travel with the export and this copy was silent.

`lib/tts-shim.js` restores narration using the browser's own speech engine, so
the speaker button works on the web too. Press it, or hit `m`.

The voice will not match the Claude original. The shim ranks the voices your
system already has and picks the most natural one. On macOS the stock voices are
low-quality "Compact" versions; for a much better narrator install a
"Premium" or "Enhanced" English voice under System Settings -> Accessibility
-> Spoken Content -> System Voice -> Manage Voices, then reload the page.

## Contents

| Path | What |
|---|---|
| `index.html` + `lib/` | the animation (plain HTML/JS, no build step) |
| `lib/tts-shim.js` | narration via the browser speech engine |
| `TRANSCRIPT.md` | the narration text |
| `media/demo.gif` / `media/demo.mp4` | recorded playthrough |

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```
