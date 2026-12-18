// Restore narration outside the Claude app.
//
// The player asks its host for a speech service via `window.claude.use("tts")`.
// Inside the Claude app that bridge exists; on a plain web page it does not, so
// the film plays silently and the mute button stays hidden.
//
// This shim provides the same small interface on top of the browser's built-in
// SpeechSynthesis API. If the browser cannot speak, it installs nothing and the
// player behaves exactly as before.
//
// The player owns the #sound button itself (see `face()` / `turn()`), so this
// shim deliberately does NOT implement `soundButton`; offering it would make the
// player hand over control and then call `onSound`, which we do not provide.
(function () {
  'use strict';

  if (window.claude && window.claude.use) return;           // a real bridge wins
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;

  const listeners = { position: [], state: [] };
  const emit = (kind, e) => listeners[kind].forEach((fn) => { try { fn(e); } catch { } });

  let current = null;

  function clearCurrent() {
    if (current && current.timer) clearInterval(current.timer);
    current = null;
  }

  // Browsers expose every installed voice, including novelty ones such as
  // "Bubbles" and "Zarvox", and the first match is often a poor narrator.
  // Rank by quality tier, then by a shortlist of natural-sounding narrators.
  const NOVELTY = /^(Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Albert|Fred|Ralph|Kathy|Grandma|Grandpa)\b/i;
  const PREFERRED = ['Samantha', 'Ava', 'Allison', 'Susan', 'Serena', 'Daniel', 'Karen', 'Moira', 'Tessa'];

  function score(v) {
    const n = v.name || '';
    let s = 0;
    if (/\(Premium\)/i.test(n)) s += 100;        // macOS high quality
    else if (/\(Enhanced\)/i.test(n)) s += 60;
    if (/Google/i.test(n) || /Natural/i.test(n)) s += 80;  // Chrome / Edge neural
    const rank = PREFERRED.findIndex((p) => n.startsWith(p));
    if (rank >= 0) s += 40 - rank;
    if (NOVELTY.test(n)) s -= 200;
    if (v.localService) s += 5;                  // steadier timing than network
    return s;
  }

  function pickVoice(lang) {
    const want = (lang || 'en').slice(0, 2).toLowerCase();
    const all = synth.getVoices() || [];
    const same = all.filter((v) => (v.lang || '').slice(0, 2).toLowerCase() === want);
    const pool = same.length ? same : all;
    if (!pool.length) return null;
    return pool.slice().sort((a, b) => score(b) - score(a))[0];
  }

  const tts = {
    // speak([{text, id}], {rate, language}) -> Promise<{playedMs}>
    speak(parts, opts) {
      const { text, id } = (parts && parts[0]) || {};
      const rate = (opts && opts.rate) || 1;
      tts.stop();
      if (!text) return Promise.resolve({ playedMs: 0 });

      return new Promise((resolve, reject) => {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = Math.max(0.1, Math.min(10, rate));
        u.lang = (opts && opts.language) || 'en-US';
        const v = pickVoice(u.lang);
        if (v) u.voice = v;

        const c = { id, startedAt: 0, timer: null };
        current = c;

        u.onstart = () => {
          c.startedAt = performance.now();
          emit('state', { state: 'playing' });
          // Report progress so the player can keep captions in step with audio.
          c.timer = setInterval(() => {
            if (current !== c) return;
            emit('position', { id, ms: performance.now() - c.startedAt });
          }, 100);
        };
        u.onend = () => {
          const ms = c.startedAt ? performance.now() - c.startedAt : 0;
          if (current === c) clearCurrent();
          emit('state', { state: 'idle' });
          resolve({ playedMs: ms });
        };
        u.onerror = (e) => {
          const ms = c.startedAt ? performance.now() - c.startedAt : 0;
          if (current === c) clearCurrent();
          const reason = e && e.error;
          // Cancelling to speak the next line is normal, not a failure.
          if (reason === 'interrupted' || reason === 'canceled') return resolve({ playedMs: ms });
          emit('state', { state: 'idle', reason: reason === 'not-allowed' ? 'not_granted' : reason });
          reject(e);
        };

        try { synth.speak(u); } catch (e) { clearCurrent(); reject(e); }
      });
    },

    stop() { clearCurrent(); try { synth.cancel(); } catch { } return Promise.resolve(); },
    pause() { try { synth.pause(); } catch { } return Promise.resolve(); },
    resume() { try { synth.resume(); } catch { } return Promise.resolve(); },
    active() { return !!synth.speaking && !synth.paused; },

    onPosition(fn) { listeners.position.push(fn); },
    onState(fn) { listeners.state.push(fn); },
  };

  // Voices load asynchronously in most browsers; touch the list to start that.
  synth.getVoices();

  window.claude = window.claude || {};
  window.claude.use = (what) => (what === 'tts' ? tts : null);
})();
