/* ==========================================================================
   Great Books — story.js
   The Story Mode engine: a full-screen, visual-novel style player that runs
   the chapter scripts in stories.js (window.STORIES).

   It is content-agnostic: every scene, line, choice and ending comes from
   stories.js, and every Codex entry is looked up in books.js so the literary
   text is never duplicated.

   app.js calls StoryMode.mount(root, work, story, helpers) for #/play/<id>
   and passes in its shared helpers (escaping, storage, meters and the four
   mini-games, which run here as "challenge" scenes).
   ========================================================================== */
(function () {
  'use strict';

  const END = '__end_of_chapter__';
  const SETTINGS_KEY = 'gb-story-settings';
  const SPEEDS = [
    { id: 'slow', label: 'Slow', cps: 28 },
    { id: 'normal', label: 'Normal', cps: 55 },
    { id: 'fast', label: 'Fast', cps: 120 },
    { id: 'instant', label: 'Instant', cps: 0 }
  ];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const asList = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

  /* ---------- Codex: references into books.js ---------- */
  function codexRefs(story) {
    const set = new Set();
    const add = (v) => asList(v).forEach((r) => set.add(r));
    story.chapters.forEach((ch) => {
      if (ch.lens) add(ch.lens.ref);
      ch.nodes.forEach((n) => {
        add(n.codex);
        asList(n.options).forEach((o) => add(o.codex));
        asList(n.places).forEach((p) => add(p.codex));
      });
    });
    return Array.from(set);
  }
  function resolveRef(work, ref) {
    const i = ref.indexOf(':'), kind = ref.slice(0, i), key = ref.slice(i + 1);
    if (kind === 'theme') { const t = work.themes.find((x) => x.name === key); return t && { kind: 'Theme', title: t.name, text: t.text }; }
    if (kind === 'symbol') { const s = work.symbols.find((x) => x.symbol === key); return s && { kind: 'Symbol', title: s.symbol, text: s.meaning }; }
    if (kind === 'character') { const c = work.characters.find((x) => x.name === key); return c && { kind: 'Character', title: c.name, text: c.role }; }
    if (kind === 'quote') { const q = work.quotes[+key]; return q && { kind: 'Quote', title: q.text, gloss: q.gloss, speaker: q.speaker, text: q.analysis }; }
    if (kind === 'plot') { const p = work.plot[+key]; return p && { kind: 'Plot', title: p.heading, text: p.text }; }
    return null;
  }
  const KIND_ORDER = ['Character', 'Theme', 'Symbol', 'Quote', 'Plot'];

  const keys = (id) => ({ save: 'gb-story-' + id, prog: 'gb-story-progress-' + id, endings: 'gb-endings-story-' + id });

  /** Progress summary for the launch card on the world page. */
  function summary(work, story, store) {
    const k = keys(story.id);
    const prog = store.get(k.prog) || {}, save = store.get(k.save), ends = store.get(k.endings) || [];
    const refs = codexRefs(story);
    return {
      chapters: story.chapters.map((c) => ({ id: c.id, title: c.title, done: (prog.done || []).includes(c.id) })),
      hasSave: !!(save && !save.over && save.ch != null),
      endingsFound: ends.length, endingsTotal: story.endings.length,
      codexFound: (prog.codex || []).filter((r) => refs.includes(r)).length, codexTotal: refs.length
    };
  }

  /* ======================================================================
     MOUNT
     ====================================================================== */
  function mount(root, work, story, H, opts = {}) {
    const { esc, store, VX } = H;
    const $ = (s, r = root) => r.querySelector(s);
    const $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
    const K = keys(story.id);
    const chapters = story.chapters;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const settings = Object.assign({ speed: reduce ? 'instant' : 'normal', relaxed: false, sfx: true, music: true }, store.get(SETTINGS_KEY) || {});
    // Sound (sound.js). Every call is a no-op if audio is unavailable.
    const SND = window.SFX || { play() {}, hold() { return { stop() {} }; }, music() {}, stopMusic() {}, set() {} };
    SND.set({ sfx: settings.sfx, music: settings.music });
    const allRefs = codexRefs(story);
    const statDef = Object.fromEntries(story.stats.map((s) => [s.id, s]));
    const names = Object.assign({ narrator: '' }, story.names || {});
    const nameOf = (who) => (who in names ? names[who] : who.charAt(0).toUpperCase() + who.slice(1));
    const timers = new Set(), intervals = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

    // Index every node by id (auto ids for unnamed nodes).
    const index = {};
    chapters.forEach((ch, ci) => ch.nodes.forEach((n, i) => {
      if (!n.id) n.id = `${ch.id}.${i}`;
      index[n.id] = { n, ci, i };
    }));
    const nextId = (ref) => {
      if (ref.n.next) return ref.n.next;
      const list = chapters[ref.ci].nodes;
      return ref.i + 1 < list.length ? list[ref.i + 1].id : END;
    };

    const freshState = () => ({
      ch: 0, node: null, scene: null, cast: [],
      stats: Object.fromEntries(story.stats.map((s) => [s.id, s.start || 0])),
      flags: {}, codex: [], items: [], log: [], results: {}, over: false
    });
    const saved = store.get(K.save);
    let st = !opts.fresh && saved && !saved.over && saved.ch != null ? saved : freshState();
    const prog = Object.assign({ done: [], snaps: {}, codex: [] }, store.get(K.prog) || {});
    const save = () => store.set(K.save, st);
    const saveProg = () => store.set(K.prog, prog);

    /* ---------- skeleton ---------- */
    const opener = document.activeElement;
    root.innerHTML = `
      <div class="pl" style="--accent:${esc(work.accent)}" role="dialog" aria-modal="true" aria-labelledby="pl-title">
        <header class="pl-top">
          <button class="pl-btn" type="button" data-exit><span aria-hidden="true">←</span> Exit</button>
          <div class="pl-heading">
            <p class="pl-book">${esc(story.title)} · <span>${esc(work.title)}</span></p>
            <h1 class="pl-chapter" id="pl-title" tabindex="-1"></h1>
          </div>
          <div class="pl-tools">
            <button class="pl-btn pl-icon-btn" type="button" data-mute aria-label="Sound" aria-pressed="${settings.sfx || settings.music}">
              <svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="M2 6h3l4-3h1v10H9L5 10H2z" fill="currentColor"/><path data-waves d="M11 6h1v4h-1zM13 4h1v8h-1z" fill="currentColor"/><path data-x d="M11 5h1v1h1v1h1v-1h1v-1h1v1h-1v1h-1v1h1v1h1v1h-1v-1h-1v-1h-1v1h-1v1h-1v-1h1v-1h1v-1h-1v-1h-1z" fill="currentColor"/></svg></button>
            ${H.help ? '<button class="pl-btn pl-icon-btn pl-help-btn" type="button" data-help aria-label="How to play">?</button>' : ''}
            <button class="pl-btn" type="button" data-journal aria-expanded="false" aria-controls="pl-drawer">
              <span class="pl-btn-icon" aria-hidden="true">${VX.icon('book')}</span>Journal <span class="pl-count" data-codex-count></span></button>
            <button class="pl-btn pl-icon-btn" type="button" data-settings aria-expanded="false" aria-controls="pl-settings" aria-label="Settings">
              <svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="M7 1h2v2h2v1h1v1h2v2h-1v2h1v2h-2v1h-1v1H9v2H7v-2H5v-1H4v-1H2V9h1V7H2V5h2V4h1V3h2zm0 5v1H6v2h1v1h2V9h1V7H9V6z" fill="currentColor"/></svg></button>
          </div>
        </header>
        <div class="pl-body">
          <div class="pl-stage">
            <div class="pl-backdrop" data-backdrop></div>
            <div class="pl-cast" data-cast></div>
            <div class="pl-hud" data-hud></div>
          </div>
          <div class="pl-dialog" data-dialog></div>
          <div class="pl-panel" data-panel hidden></div>
        </div>
        <aside class="pl-drawer" id="pl-drawer" data-drawer hidden aria-label="Journal">
          <div class="pl-drawer-head">
            <h2 class="pl-drawer-title">Journal</h2>
            <button class="pl-btn" type="button" data-drawer-close>Close</button>
          </div>
          <div class="pl-tabs" role="tablist" aria-label="Journal sections">
            <button role="tab" type="button" aria-selected="true" data-dtab="codex">Codex</button>
            <button role="tab" type="button" aria-selected="false" data-dtab="items" tabindex="-1">${esc(story.itemsLabel || 'Items')}</button>
            <button role="tab" type="button" aria-selected="false" data-dtab="log" tabindex="-1">Story so far</button>
          </div>
          <div class="pl-drawer-body" data-drawer-body role="tabpanel"></div>
        </aside>
        <div class="pl-pop" id="pl-settings" data-settings-pop hidden>
          <fieldset><legend>Text speed</legend>
            ${SPEEDS.map((s) => `<label><input type="radio" name="pl-speed" value="${s.id}"${settings.speed === s.id ? ' checked' : ''}> ${s.label}</label>`).join('')}
          </fieldset>
          <fieldset><legend>Sound</legend>
            <label><input type="checkbox" data-sfx${settings.sfx ? ' checked' : ''}> Sound effects</label>
            <label><input type="checkbox" data-music${settings.music ? ' checked' : ''}> Music</label>
          </fieldset>
          <label class="pl-check"><input type="checkbox" data-relaxed${settings.relaxed ? ' checked' : ''}> Relaxed timing <small>(no time limits; one click instead of press-and-hold)</small></label>
        </div>
        <div class="pl-confirm" data-confirm hidden role="alertdialog" aria-labelledby="pl-confirm-t">
          <div class="pl-card">
            <p class="pl-card-title" id="pl-confirm-t">Leave the story?</p>
            <p>Your progress is saved. You can continue from this scene later.</p>
            <div class="pl-row"><button class="btn btn-secondary btn-sm" type="button" data-stay>Stay</button>
              <button class="btn btn-primary btn-sm" type="button" data-leave>Leave</button></div>
          </div>
        </div>
        ${H.help ? `<div class="pl-confirm pl-help-layer" data-help-layer hidden role="dialog" aria-modal="true" aria-labelledby="pl-help-t">
          <div class="pl-card pl-help">
            <h2 class="pl-card-title" id="pl-help-t" tabindex="-1"><span class="pl-help-q" aria-hidden="true">?</span>${esc(H.help.title)}</h2>
            <p class="pl-intro">${esc(H.help.intro)}</p>
            <ul class="pl-help-rows">${H.help.rows.map((r) => `<li><span class="pl-help-key" aria-hidden="true">${esc(r.key)}</span><div><p class="pl-entry-title">${esc(r.title)}</p><p>${esc(r.text)}</p></div></li>`).join('')}</ul>
            <div class="pl-help-foot"><button class="btn btn-primary" type="button" data-help-close><span data-help-label></span><span aria-hidden="true">→</span></button></div>
          </div>
        </div>` : ''}
        <div class="pl-toast" data-toast aria-live="polite"></div>
        <p class="visually-hidden" aria-live="polite" data-live></p>
      </div>`;
    const pl = $('.pl'), dlg = $('[data-dialog]'), panel = $('[data-panel]'), hud = $('[data-hud]');
    const live = (t) => { $('[data-live]').textContent = t; };

    /* ---------- stage: backdrop, cast, HUD ---------- */
    function setScene(name) {
      if (!name) return;
      st.scene = name;
      let svg;
      if (name.startsWith('fishing:')) { const [, d, t, s] = name.split(':'); svg = VX.fishing(+d, +t, s || 'play'); }
      else svg = VX.backdrop(name);
      const back = $('[data-backdrop]');
      back.innerHTML = svg;
      back.dataset.scene = name.split(':')[0];
    }
    function setCast(list) {
      st.cast = asList(list);
      // "name:small" draws a character at Lilliputian scale.
      $('[data-cast]').innerHTML = st.cast.map((c, i) => {
        const [name, size] = c.split(':');
        const pos = st.cast.length === 1 ? 'center' : ['left', 'right', 'mid'][i] || 'mid';
        return `<div class="pl-actor pos-${pos}${size ? ' size-' + esc(size) : ''}" data-actor="${esc(name)}">${VX.figure(name)}</div>`;
      }).join('');
    }
    function highlight(who) {
      const inCast = who && st.cast.some((c) => c.split(':')[0] === who);
      $$('.pl-actor').forEach((a) => {
        a.classList.toggle('is-speaking', inCast && a.dataset.actor === who);
        a.classList.toggle('is-quiet', inCast && a.dataset.actor !== who);
      });
    }
    function pentangleSVG() {
      const P = story.pentangle;
      if (!P) return '';
      const pts = P.map((_, i) => { const a = -Math.PI / 2 + i * (2 * Math.PI / 5); return [50 + 38 * Math.cos(a), 52 + 38 * Math.sin(a)]; });
      const order = [0, 2, 4, 1, 3, 0].map((i) => pts[i].map((v) => v.toFixed(1)).join(',')).join(' ');
      const dots = P.map((id, i) => {
        const v = st.stats[id] || 0, c = v > 0 ? '#E9B949' : v < 0 ? '#C0392B' : '#B5A58A';
        const [x, y] = pts[i];
        return `<rect x="${(x - 7).toFixed(1)}" y="${(y - 7).toFixed(1)}" width="14" height="14" fill="${c}" stroke="#2B2B2B" stroke-width="3"/>` +
          (v < 0 ? `<path d="M${(x - 5).toFixed(1)} ${(y - 5).toFixed(1)}l10 10" stroke="#2B2B2B" stroke-width="2"/>` : '');
      }).join('');
      const label = P.map((id) => `${statDef[id].label}: ${st.stats[id] > 0 ? 'kept' : st.stats[id] < 0 ? 'broken' : 'untested'}`).join(', ');
      return `<figure class="pl-penta"><svg viewBox="0 0 100 100" role="img" aria-label="Pentangle. ${esc(label)}"><polyline points="${order}" fill="none" stroke="#B8862F" stroke-width="4" stroke-linejoin="bevel"/>${dots}</svg>
        <figcaption>${P.map((id) => `<span class="${st.stats[id] > 0 ? 'is-kept' : st.stats[id] < 0 ? 'is-broken' : ''}">${esc(statDef[id].label)}</span>`).join('')}</figcaption></figure>`;
    }
    // A stat with `showIf: "flag"` stays off the HUD until that flag is set.
    const hudStats = () => story.stats.filter((s) => s.hud && (!s.showIf || st.flags[s.showIf]));
    let hudKey = '';
    function renderHud() {
      const shown = hudStats();
      hudKey = shown.map((s) => s.id).join();
      hud.innerHTML = shown.map((s) => H.meter({ label: s.label, value: st.stats[s.id], max: s.max || 100, suffix: s.suffix || '', cls: s.cls || '' })).join('') + pentangleSVG();
      H.animateBars(hud);
    }
    function updateHud() {
      if (hudStats().map((s) => s.id).join() !== hudKey) return renderHud();
      hudStats().forEach((s) => H.setMeter(hud, s.label, st.stats[s.id], s.max || 100, s.suffix || ''));
      const p = $('.pl-penta', hud);
      if (p) p.outerHTML = pentangleSVG();
    }

    /* ---------- effects ---------- */
    function toast(html) {
      const t = $('[data-toast]');
      const el = document.createElement('div');
      el.className = 'pl-toast-item';
      el.innerHTML = html;
      t.appendChild(el);
      later(() => el.classList.add('is-out'), 2600);
      later(() => el.remove(), 3100);
    }
    function unlock(refs) {
      let found = false;
      asList(refs).forEach((r) => {
        if (st.codex.includes(r)) return;
        const e = resolveRef(work, r);
        if (!e) return;
        if (!found) { found = true; later(() => SND.play('codex'), 60); }
        st.codex.push(r);
        if (!prog.codex.includes(r)) { prog.codex.push(r); saveProg(); }
        toast(`<span class="pl-toast-icon" aria-hidden="true">${VX.icon('book')}</span><span><b>Codex · ${esc(e.kind)}</b>${esc(e.kind === 'Quote' ? e.speaker : e.title)}</span>`);
      });
      $('[data-codex-count]').textContent = `${st.codex.length}/${allRefs.length}`;
    }
    function addItems(items) {
      asList(items).forEach((it) => {
        if (st.items.some((x) => x.id === it.id)) return;
        st.items.push(it);
        later(() => SND.play('item'), 320);
        toast(`<span class="pl-toast-icon" aria-hidden="true">${VX.icon(it.icon || 'scroll')}</span><span><b>${esc(story.itemsLabel || 'Item')} added</b>${esc(it.name)}</span>`);
      });
    }
    function apply(o) {
      if (!o) return;
      if (o.add) {
        Object.keys(o.add).forEach((k) => { const d = statDef[k]; st.stats[k] = clamp((st.stats[k] || 0) + o.add[k], d ? d.min || 0 : -999, d ? d.max || 100 : 999); });
        // A rising or falling chirp when the visible meters move.
        const net = Object.keys(o.add).filter((k) => statDef[k] && (statDef[k].hud || story.pentangle)).reduce((s, k) => s + Math.sign(o.add[k]), 0);
        if (net) later(() => SND.play(net > 0 ? 'up' : 'down'), 160);
      }
      if (o.setStat) Object.assign(st.stats, o.setStat);
      if (o.set) Object.assign(st.flags, o.set);
      if (o.item) addItems(o.item);
      if (o.codex) unlock(o.codex);
      if (o.log) st.log.push({ ch: chapters[st.ch].title, text: o.log });
      if (o.add || o.setStat || o.set) updateHud();
    }
    function test(cond) {
      const m = String(cond).match(/^\s*(!?)([\w.]+)\s*(>=|<=|==|!=|>|<)?\s*(.*?)\s*$/);
      if (!m) return false;
      const [, neg, path, op, rhsRaw] = m;
      let v;
      if (path.startsWith('res.')) v = path.slice(4).split('.').reduce((o, k) => (o == null ? undefined : o[k]), st.results);
      else if (path in st.stats) v = st.stats[path];
      else v = st.flags[path];
      if (!op) return neg ? !v : !!v;
      const rhs = rhsRaw.replace(/^['"]|['"]$/g, '');
      const r = rhs !== '' && !isNaN(rhs) ? +rhs : rhs;
      const out = { '>=': v >= r, '<=': v <= r, '>': v > r, '<': v < r, '==': v == r, '!=': v != r }[op]; // eslint-disable-line eqeqeq
      return neg ? !out : out;
    }

    /* ---------- dialogue ---------- */
    let typing = null;
    function stopTyping() { if (typing) { clearInterval(typing.timer); typing.el.textContent = typing.text; typing = null; } }
    function typeInto(el, text) {
      stopTyping();
      const cps = (SPEEDS.find((s) => s.id === settings.speed) || SPEEDS[1]).cps;
      if (!cps || reduce) { el.textContent = text; return; }
      let i = 0;
      el.textContent = '';
      typing = { el, text, timer: setInterval(() => {
        i += Math.max(1, Math.round(cps / 30));
        el.textContent = text.slice(0, i);
        if (i % 3 === 0 && text[i] && text[i] !== ' ') SND.play('blip');
        if (i >= text.length) stopTyping();
      }, 1000 / 30) };
    }
    function nameplate(who) {
      return who && who !== 'narrator' ? `<p class="pl-name">${esc(nameOf(who))}</p>` : '<p class="pl-name is-narrator">Narrator</p>';
    }
    function sayLine(who, text, done) {
      highlight(who);
      dlg.innerHTML = `${nameplate(who)}<p class="pl-text${who === 'narrator' || !who ? ' is-narration' : ''}" aria-hidden="true"></p>
        <div class="pl-actions"><button class="btn btn-primary btn-sm pl-next" type="button" data-next>Continue<span class="pl-caret" aria-hidden="true">▼</span></button></div>`;
      live(`${who && who !== 'narrator' ? nameOf(who) + ': ' : ''}${text}`);
      typeInto($('.pl-text', dlg), text);
      const go = () => { if (typing) stopTyping(); else { SND.play('click'); done(); } };
      $('[data-next]', dlg).addEventListener('click', go);
      $('.pl-text', dlg).addEventListener('click', go);
      $('[data-next]', dlg).focus({ preventScroll: true });
    }

    /* ---------- panels ---------- */
    function showPanel(html, focusSel) {
      stopTyping();
      dlg.innerHTML = '';
      panel.innerHTML = html;
      panel.hidden = false;
      panel.scrollTop = 0;
      const f = focusSel ? $(focusSel, panel) : $('.pl-card-title', panel);
      if (f) f.focus({ preventScroll: true });
    }
    const hidePanel = () => { panel.hidden = true; panel.innerHTML = ''; };
    function codexCard(e) {
      if (!e) return '';
      return `<div class="pl-codex-entry"><p class="pl-kind">${esc(e.kind)}</p>
        ${e.kind === 'Quote' ? `<blockquote>“${esc(e.title)}”</blockquote>${e.gloss ? `<p class="pl-gloss">${esc(e.gloss)}</p>` : ''}<p class="pl-speaker">— ${esc(e.speaker)}</p>` : `<p class="pl-entry-title">${esc(e.title)}</p>`}
        <p>${esc(e.text)}</p></div>`;
    }

    /* ---------- flow ---------- */
    function setTitle() {
      const ch = chapters[st.ch];
      $('#pl-title').textContent = `Chapter ${st.ch + 1} of ${chapters.length} · ${ch.title}`;
    }
    function go(id) {
      if (id === END || id === '@end') return chapterEnd();
      const ref = index[id];
      if (!ref) { console.error('Story node not found:', id); return; }
      if (ref.ci !== st.ch) { st.ch = ref.ci; setTitle(); }
      st.node = id;
      save();
      run(ref);
    }
    function run(ref) {
      const n = ref.n, next = () => go(nextId(ref));
      if (n.scene) setScene(n.scene);
      if (n.cast) setCast(n.cast);
      hidePanel();
      switch (n.type || 'say') {
        case 'say': apply(n); return sayLine(n.who || 'narrator', n.text, next);
        case 'choice': return choice(n, ref);
        case 'hub': return hub(n, ref);
        case 'check': return go(test(n.if) ? n.then : n.else);
        case 'challenge': return challenge(n, ref);
        case 'hold': return hold(n);
        case 'tap': return tap(n);
        case 'scene': apply(n); return next();
        case 'ending': apply(n); return ending(n);
        default: console.error('Unknown node type', n.type); return next();
      }
    }

    function choice(n, ref) {
      highlight(n.who);
      dlg.innerHTML = `${n.who ? nameplate(n.who) : '<p class="pl-name is-narrator">Your choice</p>'}<p class="pl-text pl-prompt">${esc(n.prompt || '')}</p>${H.optionList(n.options.map((o) => o.text))}`;
      live(n.prompt || 'Make a choice.');
      $$('.opt', dlg).forEach((b) => b.addEventListener('click', () => {
        const o = n.options[+b.dataset.i];
        H.markChoice(b, 'is-chosen');
        $$('.opt', dlg).forEach((x) => { x.disabled = true; });
        apply(o);
        st.log.push({ ch: chapters[st.ch].title, text: o.text });
        const after = () => go(o.next || nextId(ref));
        if (o.reply) later(() => sayLine(o.replyWho || n.replyWho || 'narrator', o.reply, after), 250);
        else later(after, 250);
      }));
      const first = $('.opt', dlg);
      if (first) first.focus({ preventScroll: true });
    }

    function hub(n) {
      highlight(n.who);
      const seen = (p) => !!st.flags[`hub:${n.id}:${p.id}`];
      const count = n.places.filter(seen).length;
      const need = n.need == null ? n.places.length : n.need;
      const canExit = count >= need;
      dlg.innerHTML = `${n.who ? nameplate(n.who) : '<p class="pl-name is-narrator">Explore</p>'}
        <p class="pl-text pl-prompt">${esc(n.prompt)}</p>
        <ol class="options pl-places">${n.places.map((p, i) => `<li><button class="opt pl-place${seen(p) ? ' is-seen' : ''}" type="button" data-p="${i}"${seen(p) ? ' aria-describedby="pl-seen"' : ''}>
          <span class="opt-key" aria-hidden="true">${seen(p) ? '✓' : i + 1}</span><span class="opt-text">${esc(p.label)}</span></button></li>`).join('')}
          <li><button class="opt pl-exit-opt" type="button" data-exit-hub${canExit ? '' : ' disabled'}>
            <span class="opt-key" aria-hidden="true">→</span><span class="opt-text">${esc(n.exit.label)}${canExit ? '' : ` <small>(explore ${need - count} more first)</small>`}</span></button></li></ol>
        <span class="visually-hidden" id="pl-seen">already explored</span>`;
      live(n.prompt);
      $$('[data-p]', dlg).forEach((b) => b.addEventListener('click', () => {
        const p = n.places[+b.dataset.p];
        st.flags[`hub:${n.id}:${p.id}`] = true;
        SND.play('select');
        apply(p);
        go(p.next);
      }));
      const ex = $('[data-exit-hub]', dlg);
      ex.addEventListener('click', () => { SND.play('select'); apply(n.exit); go(n.exit.next); });
      const first = $$('.opt', dlg).find((b) => !b.disabled && !b.classList.contains('is-seen')) || ex;
      first.focus({ preventScroll: true });
    }

    function challenge(n, ref) {
      const init = {};
      Object.keys(n.init || {}).forEach((k) => { init[k] = st.stats[n.init[k]]; });
      showPanel(`<div class="pl-card pl-game-card">
        <p class="eyebrow">${esc(n.label || 'Challenge')}</p>
        <h2 class="pl-card-title" tabindex="-1">${esc(n.title || work.game.title)}</h2>
        <p class="pl-intro">${esc(n.intro || '')}</p>
        <div class="game-stage" data-stage></div></div>`);
      const stage = $('[data-stage]', panel);
      const start = H.GAMES[n.game](stage, work, {
        pick: n.pick, init, doneLabel: 'Continue the story',
        onDone(res) {
          st.results[n.id] = res;
          Object.keys(n.map || {}).forEach((k) => { if (res[k] != null) st.stats[n.map[k]] = res[k]; });
          // byChoice: effects keyed by the option picked inside the mini-game.
          if (n.byChoice && res.choice != null) apply(n.byChoice[res.choice]);
          updateHud();
          go(n.next || nextId(ref));
        }
      });
      start();
      $('.pl-card-title', panel).focus({ preventScroll: true });
    }

    function hold(n) {
      highlight(n.who);
      const relaxed = settings.relaxed;
      dlg.innerHTML = `${n.who ? nameplate(n.who) : '<p class="pl-name is-narrator">Narrator</p>'}
        <p class="pl-text">${esc(n.text)}</p>
        <div class="pl-hold-wrap">
          <button class="pl-hold" type="button" data-hold><span class="pl-hold-fill" data-fill></span><span class="pl-hold-label">${esc(n.label || 'Hold')}</span></button>
          <p class="pl-hint">${relaxed ? 'Click once to hold steady.' : 'Press and hold (mouse, touch, Space or Enter) until the bar fills. Letting go early counts as a flinch.'}</p>
        </div>`;
      live(`${n.text} ${relaxed ? 'Activate the button.' : 'Press and hold the button until it fills.'}`);
      const btn = $('[data-hold]', dlg), fill = $('[data-fill]', dlg), ms = n.ms || 2500;
      let t0 = 0, timer = 0, done = false, hum = null;
      const finish = (ok) => {
        if (done) return; done = true;
        clearInterval(timer);
        if (hum) hum.stop();
        SND.play(ok ? 'success' : 'fail');
        btn.disabled = true;
        btn.classList.add(ok ? 'is-pass' : 'is-fail');
        apply(ok ? n.onPass : n.onFail);
        later(() => go(ok ? n.pass : n.fail), 450);
      };
      // A clock-based interval (not requestAnimationFrame) so the timing is
      // exact even when frames are throttled.
      const tick = () => {
        const p = Math.min(1, (performance.now() - t0) / ms);
        fill.style.width = (p * 100) + '%';
        if (p >= 1) finish(true);
      };
      const begin = () => { t0 = performance.now(); hum = SND.hold(ms); timer = setInterval(tick, 30); intervals.add(timer); };
      const start = () => { if (done || t0) return; btn.classList.add('is-holding'); begin(); };
      const stop = () => { if (done || !t0) return; tick(); if (!done) finish(false); };
      if (relaxed) btn.addEventListener('click', () => { if (!t0) begin(); });
      else {
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); start(); });
        ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((ev) => btn.addEventListener(ev, stop));
        btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
        btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
        btn.addEventListener('click', (e) => e.preventDefault());
      }
      btn.focus({ preventScroll: true });
    }

    function tap(n) {
      const relaxed = settings.relaxed, ms = n.ms || 9000, total = n.count || 5;
      let left = total, done = false, t0 = performance.now(), timer = 0;
      showPanel(`<div class="pl-card pl-tap-card">
        <p class="eyebrow">${esc(n.label || 'Quick!')}</p>
        <h2 class="pl-card-title" tabindex="-1">${esc(n.title)}</h2>
        <p class="pl-intro">${esc(n.text)}</p>
        ${relaxed ? '<p class="pl-hint">Relaxed timing is on: there is no time limit.</p>' : `<div class="pixel-bar pl-timer" role="progressbar" aria-label="Time left" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span data-timer style="width:100%"></span></div>`}
        <ul class="pl-targets">${Array.from({ length: total }, (_, i) => `<li><button class="pl-target" type="button" data-t="${i}" aria-label="${esc(n.targetLabel || 'Target')} ${i + 1}">${VX.icon(n.icon || 'anchor')}</button></li>`).join('')}</ul>
        <p class="pl-hint" data-left aria-live="polite">${left} left</p></div>`);
      const end = (ok) => {
        if (done) return; done = true;
        clearInterval(timer);
        SND.play(ok ? 'success' : 'fail');
        $$('.pl-target', panel).forEach((b) => { b.disabled = true; });
        apply(ok ? n.onPass : n.onFail);
        later(() => go(ok ? n.pass : n.fail), 600);
      };
      $$('.pl-target', panel).forEach((b) => b.addEventListener('click', () => {
        if (b.classList.contains('is-cut') || done) return;
        b.classList.add('is-cut'); b.disabled = true;
        SND.play('cut');
        left--;
        $('[data-left]', panel).textContent = left ? `${left} left` : 'All cut!';
        const nxt = $$('.pl-target', panel).find((x) => !x.disabled);
        if (nxt) nxt.focus();
        if (!left) end(true);
      }));
      if (!relaxed) {
        const bar = $('[data-timer]', panel);
        const tick = () => {
          const p = 1 - Math.min(1, (performance.now() - t0) / ms);
          bar.style.width = (p * 100) + '%';
          bar.parentElement.setAttribute('aria-valuenow', Math.round(p * 100));
          if (p <= 0) end(false);
        };
        timer = setInterval(tick, 50);
        intervals.add(timer);
      }
      $('.pl-target', panel).focus({ preventScroll: true });
    }

    function startChapter(ci) {
      st.ch = ci; st.node = null;
      const ch = chapters[ci];
      prog.snaps[ch.id] = Object.assign(clone(st), { node: null, over: false });
      saveProg(); save();
      setTitle();
      setScene(ch.scene); setCast(ch.cast || []);
      highlight(null);
      const epi = ch.epigraph ? resolveRef(work, ch.epigraph) : null;
      showPanel(`<div class="pl-card pl-chapter-card">
        <p class="pl-kicker">Chapter ${ci + 1} of ${chapters.length}</p>
        <h2 class="pl-card-title pl-big" tabindex="-1">${esc(ch.title)}</h2>
        ${ch.summary ? `<p class="pl-intro">${esc(ch.summary)}</p>` : ''}
        ${epi ? `<figure class="pl-epigraph"><blockquote>“${esc(epi.title)}”</blockquote>${epi.gloss ? `<p class="pl-gloss">${esc(epi.gloss)}</p>` : ''}<figcaption>— ${esc(epi.speaker)}</figcaption></figure>` : ''}
        <button class="btn btn-primary" type="button" data-begin>Begin<span aria-hidden="true">→</span></button></div>`, '[data-begin]');
      live(`Chapter ${ci + 1}: ${ch.title}`);
      SND.play('chapter');
      $('[data-begin]', panel).addEventListener('click', () => { SND.play('click'); SND.music(work.id); go(ch.nodes[0].id); });
    }

    function chapterEnd() {
      const ch = chapters[st.ch];
      if (!prog.done.includes(ch.id)) prog.done.push(ch.id);
      saveProg();
      const nextCh = st.ch + 1 < chapters.length ? st.ch + 1 : null;
      if (ch.lens) unlock(ch.lens.ref);
      SND.play('lens');
      st.node = END; save();
      showPanel(`<div class="pl-card pl-lens-card">
        <p class="pl-kicker">Chapter ${st.ch + 1} complete · ${esc(ch.title)}</p>
        <h2 class="pl-card-title" tabindex="-1"><span class="pl-lens-icon" aria-hidden="true">${VX.icon('book')}</span>Literary Lens</h2>
        ${ch.lens ? `<p class="pl-lens-text">${esc(ch.lens.text)}</p>${codexCard(resolveRef(work, ch.lens.ref))}` : ''}
        ${nextCh != null ? `<button class="btn btn-primary" type="button" data-nextch>Chapter ${nextCh + 1}: ${esc(chapters[nextCh].title)}<span aria-hidden="true">→</span></button>` : ''}
      </div>`);
      const b = $('[data-nextch]', panel);
      if (b) b.addEventListener('click', () => startChapter(nextCh));
    }

    function ending(n) {
      const e = story.endings.find((x) => x.id === n.ending);
      const ch = chapters[st.ch];
      if (!prog.done.includes(ch.id)) prog.done.push(ch.id);
      saveProg();
      st.over = true; save();
      SND.play('ending');
      const shown = story.stats.filter((s) => s.hud);
      showPanel(`<div class="pl-card pl-end-card">
        <p class="pl-kicker">The End · ${esc(story.title)}</p>
        <h2 class="pl-card-title pl-big" tabindex="-1">${esc(e.title)}</h2>
        <p class="pl-end-text">${esc(e.text)}</p>
        ${e.book ? `<div class="pl-book-box"><p class="pl-kind">What happens in the book</p><p>${esc(e.book)}</p></div>` : ''}
        ${shown.length ? `<div class="meters">${shown.map((s) => H.meter({ label: s.label, value: st.stats[s.id], from: 0, max: s.max || 100, suffix: s.suffix || '', cls: s.cls || '' })).join('')}</div>` : ''}
        ${pentangleSVG()}
        <p class="pl-codex-sum"><span aria-hidden="true">${VX.icon('book')}</span> Codex entries discovered this run: <strong>${st.codex.length} of ${allRefs.length}</strong>. Open the Journal to reread them.</p>
        ${H.endingsList('story-' + story.id, story.endings.map((x) => ({ id: x.id, title: x.title })), e.id)}
        <div class="pl-row">
          <button class="btn btn-primary btn-sm" type="button" data-again>Play again</button>
          <button class="btn btn-secondary btn-sm" type="button" data-chapters>Chapter select</button>
          <button class="btn btn-secondary btn-sm" type="button" data-world>Back to the world</button>
        </div>
        <div data-chlist></div></div>`);
      H.animateBars(panel);
      live(`Ending: ${e.title}`);
      $('[data-again]', panel).addEventListener('click', () => { st = freshState(); renderHud(); unlock([]); startChapter(0); });
      $('[data-world]', panel).addEventListener('click', () => H.onExit());
      $('[data-chapters]', panel).addEventListener('click', () => chapterSelect($('[data-chlist]', panel)));
    }

    function chapterSelect(where) {
      where.innerHTML = `<ol class="pl-chlist">${chapters.map((c, i) => {
        const ok = prog.snaps[c.id] && (prog.done.includes(c.id) || i === 0);
        return `<li><button class="opt" type="button" data-ch="${i}"${ok ? '' : ' disabled'}><span class="opt-key" aria-hidden="true">${i + 1}</span><span class="opt-text">${esc(c.title)}${ok ? '' : ' <small>(locked)</small>'}</span></button></li>`;
      }).join('')}</ol>`;
      $$('[data-ch]', where).forEach((b) => b.addEventListener('click', () => {
        const c = chapters[+b.dataset.ch];
        st = Object.assign(clone(prog.snaps[c.id]), { over: false });
        renderHud(); unlock([]);
        startChapter(+b.dataset.ch);
      }));
      const f = $('[data-ch]:not([disabled])', where);
      if (f) f.focus();
    }

    /* ---------- journal drawer ---------- */
    const drawer = $('[data-drawer]');
    let dtab = 'codex';
    function renderDrawer() {
      const body = $('[data-drawer-body]', drawer);
      $$('[data-dtab]', drawer).forEach((t) => { const on = t.dataset.dtab === dtab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      if (dtab === 'codex') {
        const groups = {};
        allRefs.forEach((r) => { const e = resolveRef(work, r); if (e) (groups[e.kind] = groups[e.kind] || []).push({ r, e }); });
        body.innerHTML = `<p class="pl-drawer-note">${st.codex.length} of ${allRefs.length} entries discovered. Each entry comes from this world’s Literary Database.</p>` +
          KIND_ORDER.filter((k) => groups[k]).map((k) => `<h3 class="pl-group">${k}s</h3><ul class="pl-codex-list">${groups[k].map(({ r, e }) =>
            st.codex.includes(r)
              ? `<li><details><summary>${esc(e.kind === 'Quote' ? `“${e.title.length > 60 ? e.title.slice(0, 57) + '…' : e.title}”` : e.title)}</summary>${codexCard(e)}</details></li>`
              : '<li class="is-locked"><span aria-hidden="true">▒▒▒</span> Not yet discovered</li>').join('')}</ul>`).join('');
      } else if (dtab === 'items') {
        body.innerHTML = st.items.length ? `<ul class="pl-items">${st.items.map((it) => `<li><span class="pl-item-icon" aria-hidden="true">${VX.icon(it.icon || 'scroll')}</span><div><p class="pl-entry-title">${esc(it.name)}</p><p>${esc(it.text || '')}</p></div></li>`).join('')}</ul>`
          : `<p class="pl-drawer-note">Nothing yet. ${esc(story.itemsHint || 'Items you collect will appear here.')}</p>`;
      } else {
        body.innerHTML = st.log.length ? `<ol class="pl-log">${st.log.map((l) => `<li><span>${esc(l.ch)}</span>${esc(l.text)}</li>`).join('')}</ol>` : '<p class="pl-drawer-note">Your choices will be recorded here.</p>';
      }
    }
    let drawerOpener = null;
    function openDrawer(open) {
      SND.play(open ? 'page' : 'close');
      drawer.hidden = !open;
      $('[data-journal]').setAttribute('aria-expanded', String(open));
      if (open) { drawerOpener = document.activeElement; renderDrawer(); $('[data-dtab][aria-selected="true"]', drawer).focus(); }
      else if (drawerOpener) drawerOpener.focus();
    }
    $('[data-journal]').addEventListener('click', () => openDrawer(drawer.hidden));
    $('[data-drawer-close]').addEventListener('click', () => openDrawer(false));
    $$('[data-dtab]', drawer).forEach((t, i, all) => {
      t.addEventListener('click', () => { dtab = t.dataset.dtab; renderDrawer(); });
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const nt = all[(i + d + all.length) % all.length];
        dtab = nt.dataset.dtab; renderDrawer(); nt.focus();
      });
    });

    /* ---------- settings ---------- */
    const pop = $('[data-settings-pop]');
    $('[data-settings]').addEventListener('click', () => {
      pop.hidden = !pop.hidden;
      $('[data-settings]').setAttribute('aria-expanded', String(!pop.hidden));
      if (!pop.hidden) $('input:checked, input', pop).focus();
    });
    pop.addEventListener('change', (e) => {
      if (e.target.name === 'pl-speed') settings.speed = e.target.value;
      if (e.target.matches('[data-relaxed]')) settings.relaxed = e.target.checked;
      if (e.target.matches('[data-sfx]')) settings.sfx = e.target.checked;
      if (e.target.matches('[data-music]')) settings.music = e.target.checked;
      store.set(SETTINGS_KEY, settings);
      syncSound();
    });

    /* ---------- sound on/off ---------- */
    const muteBtn = $('[data-mute]');
    function syncSound() {
      SND.set({ sfx: settings.sfx, music: settings.music });
      if (settings.music) SND.music(work.id);
      const on = settings.sfx || settings.music;
      muteBtn.setAttribute('aria-pressed', String(on));
      muteBtn.setAttribute('aria-label', on ? 'Sound on (click to mute)' : 'Sound off (click to unmute)');
      muteBtn.classList.toggle('is-muted', !on);
      $('[data-sfx]', pop).checked = settings.sfx;
      $('[data-music]', pop).checked = settings.music;
    }
    muteBtn.addEventListener('click', () => {
      const on = !(settings.sfx || settings.music);
      settings.sfx = on; settings.music = on;
      store.set(SETTINGS_KEY, settings);
      syncSound();
      if (on) SND.play('select');
    });
    syncSound();

    /* ---------- exit, keyboard, focus trap ---------- */
    const confirmBox = $('[data-confirm]');
    let confirmOpener = null;
    function askExit() { SND.play('open'); confirmOpener = document.activeElement; confirmBox.hidden = false; $('[data-stay]', confirmBox).focus(); }
    const closeConfirm = () => { confirmBox.hidden = true; if (confirmOpener) confirmOpener.focus(); };
    $('[data-exit]').addEventListener('click', askExit);
    $('[data-stay]').addEventListener('click', closeConfirm);
    $('[data-leave]').addEventListener('click', () => H.onExit());

    /* ---------- How to Play card (first play, and the "?" button) ---------- */
    const helpLayer = $('[data-help-layer]');
    let helpOpener = null;
    function openHelp(first) {
      if (!helpLayer) return;
      helpOpener = document.activeElement;
      $('[data-help-label]', helpLayer).textContent = first ? H.help.begin : H.help.resume;
      helpLayer.hidden = false;
      $('#pl-help-t').focus();
    }
    function closeHelp() {
      helpLayer.hidden = true;
      store.set('gb-story-help-seen', true);
      const back = helpOpener && document.contains(helpOpener) && helpOpener !== document.body ? helpOpener
        : $('.pl-panel:not([hidden]) button, .pl-dialog button');
      if (back) back.focus();
    }
    if (helpLayer) {
      $('[data-help]').addEventListener('click', () => openHelp(false));
      $('[data-help-close]').addEventListener('click', closeHelp);
    }

    pl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (helpLayer && !helpLayer.hidden) return closeHelp();
        if (!confirmBox.hidden) return closeConfirm();
        if (!pop.hidden) { pop.hidden = true; $('[data-settings]').setAttribute('aria-expanded', 'false'); return $('[data-settings]').focus(); }
        if (!drawer.hidden) return openDrawer(false);
        return askExit();
      }
      if (e.key === 'Tab') {
        const layer = helpLayer && !helpLayer.hidden ? helpLayer : !confirmBox.hidden ? confirmBox : pl;
        const f = $$('button:not([disabled]), input, summary, [href], [tabindex="0"]', layer).filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      // 1–9 pick the matching visible option.
      if (/^[1-9]$/.test(e.key) && !e.target.matches('input') && drawer.hidden && confirmBox.hidden && (!helpLayer || helpLayer.hidden)) {
        const scope = panel.hidden ? dlg : panel;
        const opts = $$('.opt:not([disabled])', scope).filter((b) => b.closest('.options'));
        const b = $$('.opt', scope).filter((x) => x.closest('.options'))[+e.key - 1];
        if (b && !b.disabled && opts.includes(b)) { e.preventDefault(); b.click(); }
      }
    });

    /* ---------- start ---------- */
    renderHud();
    unlock([]);
    if (st.node && st.node !== END && index[st.node]) {
      setTitle();
      setScene(st.scene || chapters[st.ch].scene);
      setCast(st.cast && st.cast.length ? st.cast : chapters[st.ch].cast || []);
      go(st.node);
    } else if (st.node === END) {
      setTitle(); setScene(st.scene || chapters[st.ch].scene); setCast(st.cast || []);
      chapterEnd();
    } else {
      startChapter(st.ch || 0);
    }
    // First story ever played: explain the controls before Chapter 1.
    if (helpLayer && !store.get('gb-story-help-seen')) openHelp(true);

    return {
      destroy() {
        SND.stopMusic();
        stopTyping();
        timers.forEach(clearTimeout);
        intervals.forEach(clearInterval);
        root.innerHTML = '';
        if (opener && document.contains(opener)) opener.focus();
      }
    };
  }

  window.StoryMode = { mount, summary, codexRefs, resolveRef };
})();
