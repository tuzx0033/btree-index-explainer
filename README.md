# How a B-tree index works

An animated explainer of how a database B-tree index finds one row fast.

![Demo](media/demo.gif)

**[▶ Open the interactive version](https://tuzx0033.github.io/btree-index-explainer/)** — step controls, replay, and a recap.

## What it covers

Scanning every row, keys and leaves, guide signs, a 3-stop lookup for key 57, range scans, leaf splits on insert, and why a wide tree reaches ~100M rows in 4 stops.

## Contents

| Path | What |
|---|---|
| `index.html` + `lib/` | the animation (plain HTML/JS, no build step) |
| `TRANSCRIPT.md` | the narration text |
| `media/demo.gif` / `media/demo.mp4` | recorded playthrough |

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```
