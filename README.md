# Database & computer explainers

Short animated walkthroughs of how databases and computers work, exported from
Claude and rebuilt to run as a plain static site.

**[Open the explainers](https://tuzx0033.github.io/btree-index-explainer/)**

## Watch

| | Topic | What it covers |
|---|---|---|
| [▶ Play](https://tuzx0033.github.io/btree-index-explainer/btree-index/) | How a B-tree index works | scanning every row, keys and leaves, a 3-stop lookup, range scans, leaf splits, why a wide tree reaches ~100M rows in 4 stops · [transcript](btree-index/TRANSCRIPT.md) |
| [▶ Play](https://tuzx0033.github.io/btree-index-explainer/relationships/) | One-to-many vs. many-to-many | foreign keys, where they break down, junction tables as two one-to-many links · [transcript](relationships/TRANSCRIPT.md) |
| [▶ Play](https://tuzx0033.github.io/btree-index-explainer/normal-forms/) | Database normal forms | 1NF, 2NF and 3NF applied to one orders table until no fact repeats · [transcript](normal-forms/TRANSCRIPT.md) |
| [▶ Play](https://tuzx0033.github.io/btree-index-explainer/ram/) | What RAM does when you open an app | storage vs. RAM, copying just what's needed, unsaved edits, cache, swapping · [transcript](ram/TRANSCRIPT.md) |

![Demo](media/demo.gif)

<details>
<summary><b>Questions</b> &mdash; check you got it</summary>

**B-tree index**

1. Key 57 took 3 stops and a fetch. What happens without the index?
2. Why does every leaf sitting the same distance down matter?
3. What lets keys 57 to 64 come back with one ride down and a slide?
4. Key 58 hits a full leaf. What happens to the leaf and the sign above it?
5. Why do 4 stops reach about 100 million rows at 100 keys per node?
6. What do indexes make more expensive?

**Relationships**

7. One scooter, many boxes. Which table gets the foreign key, and why?
8. Why can't one column hold many toppings per pizza?
9. What does one row of a junction table store?
10. Why is many-to-many called two one-to-many links?

**Normal forms**

11. The hammer's price is typed twice. What breaks when it changes?
12. What two things does 1NF ask for?
13. Why is the key order *plus* item, not either alone?
14. 2NF moved list price out. What did it depend on?
15. 3NF moved home city out. What was wrong with it?
16. Why did what Ben paid stay behind?

**RAM**

17. Why do running apps use RAM instead of reading straight from storage?
18. Opening the app copies "only the parts it needs". Why not the whole ship?
19. You've been editing for an hour and the app crashes. What decides what you lost?
20. Why does an app often reopen faster the second time?
21. Cache fills every empty spot. Why is that fine?
22. What is swapping, and why does it slow things down?

<details>
<summary>Answers</summary>

1. Check rows one by one, up to 27 house checks. The table is in no order.
2. Every lookup costs the same number of stops, so depth *is* the cost.
3. Leaves link in sorted order, so you walk sideways instead of descending again.
4. The leaf splits in two; the sign above gains a key to point at both halves.
5. Each stop multiplies the reach: 100<sup>4</sup> = 100,000,000.
6. Writes. Every insert, delete or change of an indexed value updates the index.
7. Boxes, the many side. Each box has exactly one scooter ID to store.
8. One column holds one value, and cramming several in breaks searching.
9. One pizza-and-topping pair, as two foreign keys.
10. The junction table is the many side of both: one pizza has many rows, and so
    does one topping.
11. One row gets raised, the other keeps $12, and the table disagrees with itself.
12. One value per cell, and a key that tells rows apart.
13. One order holds several items and one item appears in several orders, so
    neither is unique alone.
14. The item alone, which is only part of the key.
15. It depended on customer, another non-key column, not on the key itself.
16. List price is a fact about the item; what Ben paid is a fact about that one
    order line, and the two can differ.
17. Storage is slower, and RAM is the fast memory apps run from. The trade-off
    is that RAM empties when the power goes off.
18. RAM is small, a dock with eight spots. Copying only what's needed leaves
    room for other apps.
19. Whether you saved. Until you save to storage, edits often sit only in RAM.
20. Its files often stay in RAM as cache after closing, so there is less to
    copy from storage.
21. Cache is spare copies. It gets dropped the moment a new app needs the room,
    so it costs nothing.
22. When dropping cache isn't enough, idle data moves out to slower storage,
    and getting it back means a slow trip.

</details>
</details>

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

Only the B-tree film supports drag-to-rotate; the others are fixed-camera.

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
