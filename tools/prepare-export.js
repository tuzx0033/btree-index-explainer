#!/usr/bin/env node
'use strict';
/**
 * Prepare an exported Claude animation for the open web.
 *
 * The exports ship a WebGL/Canvas player that was authored inside the Claude
 * app. Three things break once the folder is served as a plain site:
 *
 *   1. The narration voice came from the host via window.claude.use("tts"),
 *      so the export has the whole voice-over code path and no voice.
 *   2. The player repaints on a deliberately slow cadence, which makes drag
 *      rotation look stepped on a high refresh rate display.
 *   3. A per-frame getImageData pass runs while dragging, which is the most
 *      expensive thing on screen exactly when smoothness matters.
 *
 * This script applies the same fixes that were worked out for the B-tree
 * explainer. Every edit asserts that its target appears exactly once, so a
 * changed upstream build fails loudly instead of silently doing nothing.
 *
 *   node tools/prepare-export.js <folder>
 */
const fs = require('fs');
const path = require('path');

const dir = process.argv[2];
if (!dir) { console.error('usage: prepare-export.js <folder>'); process.exit(1); }

const playerPath = path.join(dir, 'lib', 'player.js');
const indexPath = path.join(dir, 'index.html');
for (const f of [playerPath, indexPath]) {
  if (!fs.existsSync(f)) { console.error('missing: ' + f); process.exit(1); }
}

/** Replace `from` with `to`, insisting the match is unique. */
function edit(src, from, to, label) {
  const n = src.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: expected 1 match, found ${n}`);
  return src.replace(from, to);
}

let js = fs.readFileSync(playerPath, 'utf8');
const applied = [];

// 1. Skip the per-frame pixel-counting pass while a pointer is down.
js = edit(js,
  'counts=(S.turn||S.paused||fast||clock-steady.near<READY)&&!uncounted',
  'counts=(S.turn||S.paused||fast||clock-steady.near<READY)&&!PT.size&&!uncounted',
  'drag: skip getImageData');
applied.push('skip per-frame getImageData while dragging');

// 2. Shrink the minimum gap between repaints while the view tracks the pointer,
//    including the spring-back after release. Playback keeps its own cadence.
js = edit(js,
  'const STEADY=0.2,LEAP=0.3,FIRST_LEAPS=0.5,',
  'const DRAG_GAP=0.02,STEADY_BASE=0.2,LEAP_BASE=0.3,FIRST_LEAPS_BASE=0.5;'
  + 'let STEADY=STEADY_BASE,LEAP=LEAP_BASE,FIRST_LEAPS=FIRST_LEAPS_BASE;const ',
  'cadence: constants');
js = edit(js,
  'const live=S.grab||S.drag||S.grip,',
  'const live=S.grab||S.drag||S.grip;'
  + 'const settling=Math.abs(S.yaw)+Math.abs(S.pitch)+50*Math.abs(S.zoom-1)>0.05;'
  + 'const tracks=live||settling;'
  + 'STEADY=tracks?DRAG_GAP:STEADY_BASE,LEAP=tracks?DRAG_GAP:LEAP_BASE,'
  + 'FIRST_LEAPS=tracks?DRAG_GAP:FIRST_LEAPS_BASE;const ',
  'cadence: per-frame');
applied.push('fast repaint cadence while dragging and settling');

// 3. Lift the two 30fps ceilings during interaction only.
js = edit(js,
  'if(penned&&meets&&acc<1/30-0.005)return;',
  'if(penned&&meets&&!tracks&&acc<1/30-0.005)return;',
  'uncap: meets');
js = edit(js,
  'if(penned&&(live||!slow&&!still)&&!meets&&painted>0&&acc<1/30-0.005)return;',
  'if(penned&&(live||!slow&&!still)&&!meets&&painted>0&&!tracks&&acc<1/30-0.005)return;',
  'uncap: painted');
applied.push('uncap 30fps ceiling during interaction');

new Function(js);                      // fail now, not in the browser
fs.writeFileSync(playerPath, js);

// 4. Load the narration shim before the player boots.
let html = fs.readFileSync(indexPath, 'utf8');
if (!html.includes('tts-shim.js')) {
  html = edit(html,
    '<script src="lib/boot.js"',
    '<script src="lib/tts-shim.js"></script><script src="lib/boot.js"',
    'html: shim tag');
  fs.writeFileSync(indexPath, html);
  applied.push('load lib/tts-shim.js');
}

// 5. Pull out the narration so it can be rendered to audio.
//    Beats carry the caption in `text` and, when the two differ, the spoken
//    form in `say` ("1NF" is read as "one N F", "$12" as "twelve dollars").
//    Render `say` where present, otherwise the clip will never match what the
//    player asks for and it will silently fall back to the browser voice.
const film = fs.readFileSync(path.join(dir, 'lib', 'film.js'), 'utf8');
const beat = /text:\\"((?:[^\\"]|\\\\.)*)\\"(?:\s*,\s*say:\\"((?:[^\\"]|\\\\.)*)\\")?/g;
const lines = [];
let m;
while ((m = beat.exec(film))) lines.push(m[2] || m[1]);
fs.writeFileSync(path.join(dir, 'narration.json'), JSON.stringify(lines, null, 1));
const spoken = lines.length && /say:/.test(film)
  ? ' (' + (film.match(/say:/g) || []).length + ' with a distinct spoken form)' : '';

console.log('patched ' + dir);
applied.forEach((a) => console.log('  - ' + a));
console.log('  - extracted ' + lines.length + ' narration lines' + spoken + ' -> narration.json');
