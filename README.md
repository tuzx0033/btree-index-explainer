# Database explainers

Short animated walkthroughs of how databases work, exported from Claude and
rebuilt to run as a plain static site.

**[Open the explainers](https://tuzx0033.github.io/btree-index-explainer/)**

## Watch

Each title opens the film. Each transcript is the same thing in text.

### [▶ How a B-tree index works](https://tuzx0033.github.io/btree-index-explainer/btree-index/)

Scanning every row, keys and leaves, a 3-stop lookup, range scans, leaf splits,
and why a wide tree reaches ~100M rows in 4 stops.
[Transcript](btree-index/TRANSCRIPT.md) · [Source](btree-index/)

[![How a B-tree index works](media/preview.png)](https://tuzx0033.github.io/btree-index-explainer/btree-index/)

<details>
<summary><b>Questions</b></summary>

1. A lookup for key 57 took 3 stops and one fetch. What would the database have
   had to do without the index?
2. Every leaf sits the same distance from the top. Why does that matter for how
   long a lookup takes?
3. Keys 57 to 64 came back with one ride down and a short slide. Which property
   of the leaves makes the slide possible?
4. Key 58 arrived at a full leaf. What happened to the leaf, and what happened
   to the guide sign above it?
5. With 100 keys per node, 4 stops reach about 100 million rows. Where does that
   number come from?
6. Indexes make reads cheap. What do they make more expensive, and why would you
   ever skip one?

<details>
<summary>Answers</summary>

1. Check the rows one by one. The table is in no order, so customer 57 can sit
   anywhere, up to 27 house checks in the film.
2. Every lookup costs the same number of stops. There is no slow corner of the
   tree, so the depth of the tree is the cost of any lookup.
3. Leaves link to each other in sorted order, so after finding 57 you walk
   sideways to 64 instead of descending again for each key.
4. The full leaf split into two, and the guide sign above it gained a key so it
   can point at both halves.
5. Each stop multiplies the reach by the number of keys per node:
   100<sup>4</sup> = 100,000,000.
6. Writes. Every insert, delete or change of an indexed value has to update the
   index too, and a split costs extra. An index you never search is pure cost.

</details>
</details>

### [▶ One-to-many vs. many-to-many](https://tuzx0033.github.io/btree-index-explainer/relationships/)

Foreign keys, where they break down, and junction tables as two one-to-many
links. [Transcript](relationships/TRANSCRIPT.md) · [Source](relationships/)

<details>
<summary><b>Questions</b></summary>

1. One scooter carries many boxes, each box rides one scooter. Which table gets
   the foreign key, and why that one?
2. What is a foreign key, in one sentence?
3. A pizza has many toppings and a topping goes on many pizzas. Why can't a
   single column hold that?
4. What does a junction table store, one row at a time?
5. Why is a many-to-many link described as two one-to-many links?
6. You are given two tables and must decide between a foreign key and a junction
   table. What is the one question to ask?

<details>
<summary>Answers</summary>

1. The Boxes table, the "many" side. Each box has exactly one scooter ID to
   store, so it fits in one column.
2. A column in one table that points at a row in another table.
3. One column holds one value. Cramming several toppings into a cell breaks
   searching, and that is exactly what 1NF forbids.
4. One pizza-and-topping pair, as two foreign keys.
5. The junction table is the "many" side of both links: one pizza has many
   junction rows, and so does one topping.
6. Can each side have many of the other? If yes, junction table. If only one
   side, a foreign key on the many side is enough.

</details>
</details>

### [▶ Database normal forms](https://tuzx0033.github.io/btree-index-explainer/normal-forms/)

1NF, 2NF and 3NF applied to one orders table until no fact repeats.
[Transcript](normal-forms/TRANSCRIPT.md) · [Source](normal-forms/)

<details>
<summary><b>Questions</b></summary>

1. The hammer's list price is typed into two rows. What goes wrong the day the
   price changes?
2. What two things does 1NF ask for?
3. The key of the orders table is order plus item. Why does one column not do?
4. 2NF removed list price from the orders table. Which part of the key did it
   depend on?
5. 3NF moved home city out. It did not depend on part of the key, so what was
   wrong with it?
6. What Ben paid stayed in the orders table while list price left. Why are those
   two different facts?

<details>
<summary>Answers</summary>

1. One row gets raised and the other keeps the old $12, so the table disagrees
   with itself.
2. One value per cell, and a key that tells rows apart.
3. One order holds several items and one item appears in several orders, so
   neither column alone is unique. Both together are.
4. The item alone. A column that depends on part of a composite key breaks 2NF,
   so it moves to an items table.
5. It depended on another non-key column, customer, rather than on the key
   itself. 3NF allows dependence on nothing but the key.
6. List price is a fact about the item and belongs with the item. What Ben paid
   is a fact about that one order line, and it can differ from list price.

</details>
</details>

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
