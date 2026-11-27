/* ==========================================================================
   Great Books — sound.js
   Chiptune sound effects and a background music loop for Story Mode,
   generated live with the Web Audio API (no audio files to download).

   window.SFX = {
     play(name)            one-shot effect (see EFFECTS below)
     hold()                rising "charging" tone; returns { stop() }
     music(themeId)        start the looping theme for a world
     stopMusic()           fade the music out
     set({ sfx, music })   turn effects / music on or off
     unlock()              resume audio after a user click (browser rule)
   }
   ========================================================================== */
(function () {
  'use strict';

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master, sfxBus, musicBus;
  const state = { sfx: true, music: true };

  function init() {
    if (ctx || !AC) return ctx;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    return ctx;
  }
  function unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume().then(() => { if (pendingTheme) startMusic(pendingTheme); }).catch(() => {});
  }
  // Browsers only allow sound after the user interacts with the page.
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));

  const ready = () => ctx && ctx.state === 'running';
  const note = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI number → Hz

  /** A single enveloped tone. */
  function tone(freq, dur, o = {}) {
    if (!ready()) return;
    const t = ctx.currentTime + (o.at || 0);
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    const v = o.vol == null ? 0.1 : o.vol, a = o.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.bus || sfxBus);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  /** A burst of filtered noise (swishes, cuts, thuds, waves). */
  let noiseBuf = null;
  function noise(dur, o = {}) {
    if (!ready()) return;
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + (o.at || 0);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1200, t);
    if (o.sweep) f.frequency.exponentialRampToValueAtTime(o.sweep, t + dur);
    f.Q.value = o.q || 1;
    const v = o.vol == null ? 0.12 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.bus || sfxBus);
    src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const arp = (notes, step, o) => notes.forEach((n, i) => tone(note(n), o.dur || step * 1.6, Object.assign({}, o, { at: i * step })));

  /* ---------- effects ---------- */
  const EFFECTS = {
    blip: () => tone(note(74 + Math.floor(Math.random() * 5)), 0.035, { vol: 0.035 }),
    click: () => tone(note(81), 0.045, { vol: 0.06 }),
    select: () => { tone(note(76), 0.06, { vol: 0.07 }); tone(note(83), 0.09, { vol: 0.07, at: 0.05 }); },
    page: () => noise(0.18, { freq: 900, sweep: 3200, vol: 0.06, q: 0.7 }),
    codex: () => arp([84, 88, 91, 96], 0.07, { type: 'triangle', vol: 0.11, dur: 0.22 }),
    item: () => { tone(note(79), 0.07, { vol: 0.08 }); tone(note(86), 0.14, { vol: 0.08, at: 0.06 }); },
    up: () => tone(note(72), 0.14, { type: 'triangle', slide: note(79), vol: 0.09 }),
    down: () => tone(note(62), 0.18, { type: 'triangle', slide: note(55), vol: 0.09 }),
    correct: () => { tone(note(79), 0.08, { vol: 0.08 }); tone(note(84), 0.16, { vol: 0.08, at: 0.07 }); },
    wrong: () => tone(note(57), 0.22, { type: 'sawtooth', slide: note(50), vol: 0.06 }),
    success: () => arp([79, 83, 86, 91], 0.06, { vol: 0.08, dur: 0.16 }),
    fail: () => { noise(0.25, { filter: 'lowpass', freq: 400, vol: 0.18 }); tone(note(45), 0.3, { type: 'sawtooth', slide: note(38), vol: 0.07 }); },
    cut: () => { noise(0.06, { filter: 'highpass', freq: 3000, vol: 0.1 }); tone(note(96), 0.04, { vol: 0.04 }); },
    chapter: () => { arp([72, 76, 79], 0.11, { vol: 0.07, dur: 0.12 }); tone(note(84), 0.45, { vol: 0.08, at: 0.33 }); tone(note(60), 0.6, { type: 'triangle', vol: 0.1, at: 0.33 }); },
    lens: () => { tone(note(88), 0.5, { type: 'triangle', vol: 0.08 }); tone(note(95), 0.7, { type: 'triangle', vol: 0.06, at: 0.12 }); },
    ending: () => {
      [[72, 0], [76, 0.16], [79, 0.32], [84, 0.48], [83, 0.72], [84, 0.88]].forEach(([n, at]) => tone(note(n), 0.2, { vol: 0.07, at }));
      tone(note(48), 1.4, { type: 'triangle', vol: 0.1, at: 0.48 });
    },
    open: () => tone(note(67), 0.08, { type: 'triangle', slide: note(74), vol: 0.07 }),
    close: () => tone(note(74), 0.08, { type: 'triangle', slide: note(67), vol: 0.07 })
  };
  function play(name) {
    if (!state.sfx) return;
    unlock();
    const fx = EFFECTS[name];
    if (fx && ready()) try { fx(); } catch (e) { /* audio is optional */ }
  }

  /** Rising tone while a press-and-hold button is held. */
  function hold(ms = 2500) {
    if (!state.sfx || !ready()) return { stop() {} };
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(note(55), t);
    osc.frequency.exponentialRampToValueAtTime(note(79), t + ms / 1000);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035, t + 0.05);
    osc.connect(g); g.connect(sfxBus); osc.start(t);
    return { stop() { try { g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02); osc.stop(ctx.currentTime + 0.1); } catch (e) { /* already stopped */ } } };
  }

  /* ---------- music ----------
     Each world has a mode, tempo and voice. A 32-step melody is generated
     once from a fixed seed, so every world always plays the same tune. */
  const THEMES = {
    oedipus: { root: 57, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 78, lead: 'triangle', bass: 'sine', rest: 0.35, seed: 7 },   // A harmonic minor: tragic, ancient
    gawain:  { root: 62, scale: [0, 2, 3, 5, 7, 9, 10], bpm: 92, lead: 'triangle', bass: 'triangle', rest: 0.25, seed: 11 }, // D dorian: medieval
    gulliver:{ root: 67, scale: [0, 2, 4, 5, 7, 9, 11], bpm: 118, lead: 'square', bass: 'triangle', rest: 0.3, seed: 3, staccato: true }, // G major: comic
    oldman:  { root: 60, scale: [0, 2, 4, 7, 9], bpm: 66, lead: 'triangle', bass: 'sine', rest: 0.45, seed: 5, waves: true } // C pentatonic: the sea
  };
  function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function compose(th) {
    const r = rng(th.seed * 9973 + 1), mel = [];
    let deg = 7;
    for (let i = 0; i < 32; i++) {
      if (i % 8 !== 0 && r() < th.rest) { mel.push(null); continue; }
      deg = Math.max(0, Math.min(13, deg + Math.round((r() - 0.5) * 4)));
      if (i % 8 === 0) deg = [7, 9, 5, 7][(i / 8) % 4]; // anchor each bar
      mel.push(deg);
    }
    return mel;
  }
  const pitch = (th, deg) => th.root + Math.floor(deg / th.scale.length) * 12 + th.scale[deg % th.scale.length] - 12;
  let timer = null, current = null, pendingTheme = null, step = 0, nextTime = 0, fadeT = null;
  function startMusic(id) {
    const th = THEMES[id];
    if (!th) return;
    pendingTheme = id;
    if (!state.music || !ready()) return;
    clearTimeout(fadeT);
    if (current === id && timer) { musicBus.gain.setTargetAtTime(0.55, ctx.currentTime, 0.5); return; }
    stopTimer();
    current = id; step = 0; nextTime = ctx.currentTime + 0.1;
    const mel = th.mel || (th.mel = compose(th));
    const stepDur = 60 / th.bpm / 2; // eighth notes
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(0.55, ctx.currentTime, 0.8);
    timer = setInterval(() => {
      while (nextTime < ctx.currentTime + 0.25) {
        const at = nextTime - ctx.currentTime, i = step % 32, deg = mel[i];
        if (deg != null) tone(note(pitch(th, deg) + 12), stepDur * (th.staccato ? 0.6 : 1.7), { type: th.lead, vol: 0.05, at, attack: 0.02, bus: musicBus });
        if (i % 8 === 0) {
          const b = [0, 5, 3, 4][(i / 8) % 4];
          tone(note(pitch(th, b) - 12), stepDur * 7.5, { type: th.bass, vol: 0.07, at, attack: 0.05, bus: musicBus });
        }
        if (th.waves && step % 16 === 0) noise(stepDur * 14, { filter: 'lowpass', freq: 500, vol: 0.05, attack: stepDur * 6, at, bus: musicBus });
        nextTime += stepDur; step++;
      }
    }, 90);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } current = null; }
  function stopMusic() {
    pendingTheme = null;
    if (!ctx) return;
    musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
    clearTimeout(fadeT);
    fadeT = setTimeout(stopTimer, 900);
  }
  function set(opts) {
    Object.assign(state, opts);
    if (!state.music && ctx) { const keep = pendingTheme; stopMusic(); pendingTheme = keep; }
    if (state.music && pendingTheme) startMusic(pendingTheme);
  }

  window.SFX = { play, hold, music: startMusic, stopMusic, set, unlock, state, supported: !!AC };
})();
