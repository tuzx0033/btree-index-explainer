// Restore the narration outside the Claude app.
//
// The film was authored inside Claude, where the narration voice came from the
// host through `window.claude.use("tts")`. That bridge does not exist on a plain
// web page, so this export shipped the whole voice-over code path with no voice.
//
// Rather than depend on whatever voices a visitor happens to have installed,
// the narration is pre-rendered to audio/*.mp3 with a neural TTS and committed
// to the repo, so everyone hears the same thing with nothing to install. See
// tools/render-narration.py for how those files are produced.
//
// This shim implements the small interface the player expects, backed by those
// clips, and falls back to the browser's own speech engine if a clip is missing.
//
// It deliberately does NOT implement `soundButton`: the player already owns the
// #sound button (see its `face()` and `turn()`), and offering soundButton makes
// the player hand over control and then call `onSound`, which this does not provide.
(function () {
  'use strict';

  if (window.claude && window.claude.use) return;      // a real host bridge wins

  const BASE = 'audio/';
  const listeners = { position: [], state: [] };
  const emit = (kind, e) => listeners[kind].forEach((fn) => { try { fn(e); } catch { } });

  // The player speaks one beat at a time and may resume mid-sentence, passing the
  // remaining words. Match a request back to its clip by comparing normalised text.
  let INDEX = null;
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  const ready = fetch(BASE + 'manifest.json', { cache: 'force-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((m) => { INDEX = m && m.lines ? m.lines.map((l) => ({ i: l.i, key: norm(l.text) })) : null; })
    .catch(() => { INDEX = null; });

  function clipFor(text) {
    if (!INDEX) return null;
    const want = norm(text);
    if (!want) return null;
    // exact line, or the line this text is the tail of (resumed playback)
    const hit = INDEX.find((l) => l.key === want) || INDEX.find((l) => l.key.endsWith(want));
    return hit ? BASE + hit.i + '.mp3' : null;
  }

  // ---- browser speech fallback, used only when no clip matches ----
  const synth = window.speechSynthesis;
  const NOVELTY = /^(Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Albert|Fred|Ralph|Kathy|Grandma|Grandpa)\b/i;
  const PREFERRED = ['Samantha', 'Ava', 'Allison', 'Serena', 'Daniel', 'Karen', 'Moira'];
  function pickVoice(lang) {
    if (!synth) return null;
    const want = (lang || 'en').slice(0, 2).toLowerCase();
    const all = synth.getVoices() || [];
    const pool = all.filter((v) => (v.lang || '').slice(0, 2).toLowerCase() === want);
    const list = pool.length ? pool : all;
    const score = (v) => {
      const n = v.name || '';
      let s = 0;
      if (/\(Premium\)/i.test(n)) s += 100; else if (/\(Enhanced\)/i.test(n)) s += 60;
      if (/Google|Natural/i.test(n)) s += 80;
      const r = PREFERRED.findIndex((p) => n.startsWith(p));
      if (r >= 0) s += 40 - r;
      if (NOVELTY.test(n)) s -= 200;
      return s;
    };
    return list.slice().sort((a, b) => score(b) - score(a))[0] || null;
  }

  let audio = null;     // current HTMLAudioElement
  let utter = null;     // current SpeechSynthesisUtterance
  let timer = null;

  function stopAll() {
    if (timer) { clearInterval(timer); timer = null; }
    if (audio) { try { audio.pause(); } catch { } audio.onended = audio.onerror = null; audio = null; }
    if (utter && synth) { utter = null; try { synth.cancel(); } catch { } }
  }

  function playClip(src, id, rate) {
    return new Promise((resolve, reject) => {
      const el = new Audio(src);
      el.preload = 'auto';
      el.playbackRate = Math.max(0.25, Math.min(4, rate || 1));
      audio = el;
      const t0 = performance.now();
      el.onplaying = () => {
        emit('state', { state: 'playing' });
        timer = setInterval(() => {
          if (audio !== el) return;
          emit('position', { id, ms: el.currentTime * 1000 });
        }, 100);
      };
      el.onended = () => {
        const ms = performance.now() - t0;
        if (audio === el) stopAll();
        emit('state', { state: 'idle' });
        resolve({ playedMs: ms });
      };
      el.onerror = () => { if (audio === el) stopAll(); reject(new Error('clip failed')); };
      el.play().catch((err) => {
        if (audio === el) stopAll();
        // Autoplay was refused; tell the player so it can keep the button off.
        emit('state', { state: 'idle', reason: 'not_granted' });
        reject(err);
      });
    });
  }

  function speakLive(text, id, rate, language) {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      return Promise.resolve({ playedMs: 0 });
    }
    return new Promise((resolve, reject) => {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = Math.max(0.1, Math.min(10, rate || 1));
      u.lang = language || 'en-US';
      const v = pickVoice(u.lang);
      if (v) u.voice = v;
      utter = u;
      let t0 = 0;
      u.onstart = () => {
        t0 = performance.now();
        emit('state', { state: 'playing' });
        timer = setInterval(() => {
          if (utter !== u) return;
          emit('position', { id, ms: performance.now() - t0 });
        }, 100);
      };
      u.onend = () => {
        const ms = t0 ? performance.now() - t0 : 0;
        if (utter === u) stopAll();
        emit('state', { state: 'idle' });
        resolve({ playedMs: ms });
      };
      u.onerror = (e) => {
        const ms = t0 ? performance.now() - t0 : 0;
        if (utter === u) stopAll();
        const reason = e && e.error;
        if (reason === 'interrupted' || reason === 'canceled') return resolve({ playedMs: ms });
        emit('state', { state: 'idle', reason: reason === 'not-allowed' ? 'not_granted' : reason });
        reject(e);
      };
      try { synth.speak(u); } catch (e) { stopAll(); reject(e); }
    });
  }

  const tts = {
    // speak([{text, id}], {rate, language}) -> Promise<{playedMs}>
    speak(parts, opts) {
      const { text, id } = (parts && parts[0]) || {};
      const rate = (opts && opts.rate) || 1;
      stopAll();
      if (!text) return Promise.resolve({ playedMs: 0 });
      return ready.then(() => {
        const src = clipFor(text);
        if (src) return playClip(src, id, rate).catch(() => speakLive(text, id, rate, opts && opts.language));
        return speakLive(text, id, rate, opts && opts.language);
      });
    },

    stop() { stopAll(); return Promise.resolve(); },
    pause() { if (audio) { try { audio.pause(); } catch { } } else if (synth) { try { synth.pause(); } catch { } } return Promise.resolve(); },
    resume() { if (audio) { audio.play().catch(() => { }); } else if (synth) { try { synth.resume(); } catch { } } return Promise.resolve(); },
    active() { return !!(audio && !audio.paused) || !!(synth && synth.speaking && !synth.paused); },

    onPosition(fn) { listeners.position.push(fn); },
    onState(fn) { listeners.state.push(fn); },
  };

  if (synth) synth.getVoices();   // voices load lazily in most browsers

  window.claude = window.claude || {};
  window.claude.use = (what) => (what === 'tts' ? tts : null);
})();
