/* ==========================================================================
   Great Books — app.js
   Hash router (#/ and #/world/<id>), landing page (search, era filter,
   world portals, comparative matrix, rotating quotes), world pages
   (literary database + mini-game) and the four games.
   Content comes from data.js (window.SITE) and books.js (window.ARCHIVE).
   ========================================================================== */
(function () {
  'use strict';

  const SITE = window.SITE || {};
  const A = window.ARCHIVE || { works: [], eras: [], comparison: [], members: [], quoteBanner: [] };
  const VX = window.VX;
  const works = A.works;
  const byId = Object.fromEntries(works.map((w) => [w.id, w]));

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const get = (path, obj = SITE) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => (reduceMotion.matches ? 'auto' : 'smooth');
  const eraLabel = (key) => (A.eras.find((e) => e.key === key) || {}).label || key;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="M9 2h1v2h2v2h2v4h-2v2h-2v2H9V9H2V7h7z" fill="currentColor"/></svg>';
  const scene = (name, alt, decorative) => (VX ? VX.render(name, alt, decorative) : '');
  const icon = (name, pal) => (VX ? VX.icon(name, pal) : '');
  function artHTML(img, decorative) {
    if (!img) return '';
    if (img.src) return `<img src="${esc(img.src)}" alt="${decorative ? '' : esc(img.alt)}" loading="lazy" decoding="async">`;
    return scene(img.art, img.alt, decorative);
  }
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ======================================================================
     STATIC CONTENT
     ====================================================================== */
  $$('[data-bind]').forEach((el) => { const v = get(el.dataset.bind); if (v != null) el.textContent = v; });
  $$('[data-bind-href]').forEach((el) => { const v = get(el.dataset.bindHref); if (v) el.setAttribute('href', v); });
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  $$('[data-art]').forEach((el) => { el.innerHTML = artHTML(get(el.dataset.art)); });
  $$('[data-art-scene]').forEach((el) => { el.innerHTML = scene(el.dataset.artScene, '', true); });
  $$('[data-sprite]').forEach((el) => { el.innerHTML = icon(el.dataset.sprite); });
  const backdrop = $('[data-backdrop]');
  if (backdrop) backdrop.innerHTML = scene('panorama', '', true);
  const searchInput = $('[data-search]');
  if (searchInput) searchInput.placeholder = get('worlds.searchPlaceholder') || '';

  // Hero headline
  const headline = $('[data-headline]');
  if (headline && SITE.hero) {
    headline.innerHTML = SITE.hero.headline.map((t, i) => i === SITE.hero.accentIndex
      ? `<span class="line"><span class="accent">${esc(t)}<span class="sprout" aria-hidden="true">${icon('sprout')}</span></span></span>`
      : `<span class="line">${esc(t)}</span>`).join(' ');
  }

  // About text + timeline
  const aboutText = $('[data-about-text]');
  if (aboutText) aboutText.innerHTML = (get('about.paragraphs') || []).map((p) => `<p>${esc(p)}</p>`).join('');
  const timeline = $('[data-timeline]');
  if (timeline) {
    timeline.innerHTML = (get('about.timeline') || []).map((t) => {
      const w = byId[t.workId];
      return w ? `<li style="--accent:${esc(w.accent)}"><span class="span-year">${esc(t.year)}</span><a href="#/world/${esc(w.id)}">${esc(w.title)}</a></li>` : '';
    }).join('');
  }

  // How It Works band (under the hero)
  const howSteps = $('[data-how-steps]');
  if (howSteps) howSteps.innerHTML = (get('howItWorks.steps') || []).map((s, i) => `
    <li class="how-step"><span class="how-num" aria-hidden="true">${i + 1}</span>
      <span class="how-icon" aria-hidden="true">${icon(s.icon)}</span>
      <strong>${esc(s.title)}</strong><span>${esc(s.text)}</span></li>`).join('');

  // Credits + swatches
  const members = $('[data-members]');
  if (members) {
    members.innerHTML = A.members.map((m, i) => {
      const w = byId[m.workId];
      return `<li class="member" style="--accent:${esc(w ? w.accent : '#6BAF5D')}">
        <span class="member-avatar" aria-hidden="true">${i + 1}</span>
        <span class="member-text"><strong>${esc(m.name)}</strong><span>${esc(m.role)}</span>
        ${w ? `<a class="text-link" href="#/world/${esc(w.id)}">Visit ${esc(w.title)}<span class="arrow" aria-hidden="true">→</span></a>` : ''}</span>
      </li>`;
    }).join('');
  }
  // References (APA 7th) with links to the works
  const refs = $('[data-refs]');
  if (refs) {
    const newTab = '<span aria-hidden="true"> ↗</span><span class="visually-hidden"> (opens in a new tab)</span>';
    refs.innerHTML = (A.references || []).map((g) => {
      const w = byId[g.workId];
      return `<li class="ref-group" style="--accent:${esc(w ? w.accent : '#6BAF5D')}"><details class="ref-details">
        <summary class="ref-summary">
          <span class="ref-work"><h3>${w ? esc(w.title) : ''}</h3><span>${w ? esc(w.author) : ''} · ${g.sources.map((r) => esc(r.kind)).join(', ')}</span></span>
          <span class="ref-toggle" aria-hidden="true">▼</span>
        </summary>
        <ul class="ref-sources">${g.sources.map((r) => `
          <li class="ref">
            <span class="ref-kind">${esc(r.kind)}</span>
            <p class="ref-cite">${esc(r.before)}<em>${esc(r.title)}</em>${esc(r.after)} <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a></p>
            ${r.note ? `<p class="ref-note">${esc(r.note)}</p>` : ''}
            <a class="chip ref-action" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.action)}${newTab}</a>
          </li>`).join('')}</ul>
      </details></li>`;
    }).join('');
  }
  const swatches = $('[data-swatches]');
  if (swatches) {
    swatches.innerHTML = (get('styleGuide.palette') || []).map((c) => `
      <li class="swatch"><span class="swatch-chip" style="background:${esc(c.hex)}" aria-hidden="true"></span>
      <span class="swatch-name">${esc(c.name)}</span><code>${esc(c.hex.toUpperCase())}</code></li>`).join('');
  }

  /* ======================================================================
     NAVIGATION + DIALOG
     ====================================================================== */
  const nav = $('[data-nav]');
  const navList = $('[data-nav-list]');
  const toggle = $('[data-nav-toggle]');
  navList.innerHTML = (get('nav.links') || []).map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('');
  function setMenu(open, refocus) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    $('[data-nav-toggle-label]').textContent = open ? 'Close menu' : 'Open menu';
    if (open) { const first = $('#site-menu a'); if (first) first.focus(); }
    if (!open && refocus) toggle.focus();
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $('#site-menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true); });
  document.addEventListener('click', (e) => { if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false); });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  // Skip link: focus main without touching the route.
  $('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); $('#main').focus(); });

  /* ---------- Welcome Tour (How to Play) ----------
     Opens every time the site loads or refreshes, and from every "How to Play"
     button, the nav link and the #/guide route. Text lives in data.js → tour. */
  const howto = $('[data-howto]');
  const T = SITE.tour || { pages: [] };
  let howtoOpener = null, tourPage = 0;
  const pagesEl = $('[data-tour-pages]'), dotsEl = $('[data-tour-dots]');
  const lastPage = () => T.pages.length - 1;

  const worldThumbs = () => `<ul class="tour-worlds">${works.map((w) => `
    <li style="--accent:${esc(w.accent)}"><span class="tw-art">${scene(w.art, '', true)}</span><span class="tw-title">${esc(w.title)}</span></li>`).join('')}</ul>`;
  // A miniature of the Story Mode screen with numbered callouts (1–4).
  const storyMock = () => !VX || !VX.backdrop ? '' : `
    <div class="story-mock" aria-hidden="true">
      <div class="sm-top"><span class="sm-pill">← Exit</span><span class="sm-title">Chapter 2 · The Prophet</span>
        <span class="sm-pill">Journal <b>3/22</b><i class="sm-n">4</i></span></div>
      <div class="sm-stage">${VX.backdrop('palace')}
        <span class="sm-actor sm-l">${VX.figure('oedipus')}</span><span class="sm-actor sm-r">${VX.figure('tiresias')}</span>
        <span class="sm-hud"><span>Temper</span><span class="sm-bar"><span></span></span><i class="sm-n">3</i></span></div>
      <div class="sm-dialog"><span class="sm-name">Tiresias</span>
        <p>Alas, how dreadful to have wisdom where it profits not the wise!<i class="sm-n">1</i></p>
        <span class="sm-opt"><b>1</b> Kneel and beg him to speak</span>
        <span class="sm-opt"><b>2</b> Threaten him<i class="sm-n">2</i></span></div>
    </div>`;

  if (pagesEl) {
    pagesEl.innerHTML = T.pages.map((p, i) => `
      <section class="tour-page${p.show === 'story' ? ' is-story' : ''}" data-page="${i}" aria-labelledby="tour-p${i}" hidden>
        <div class="tour-art">${p.show === 'worlds' ? worldThumbs() : p.show === 'story' ? storyMock() : `<div class="tour-scene">${scene(p.art, '', true)}</div>`}</div>
        <div class="tour-copy">
          <p class="eyebrow">${esc(p.kicker)}</p>
          <h3 class="tour-title" id="tour-p${i}" tabindex="-1">${esc(p.title)}</h3>
          ${p.members ? `<ol class="tour-members">${A.members.map((m, k) => { const w = byId[m.workId]; return `
            <li style="--accent:${esc(w ? w.accent : '#6BAF5D')}"><span class="tm-num" aria-hidden="true">${k + 1}</span>
              <span><strong>${esc(m.name)}</strong>${w ? `<span class="tm-work">${esc(w.title)}</span>` : ''}</span></li>`; }).join('')}</ol>` : ''}
          <p class="tour-text">${esc(p.text)}</p>
          ${p.points ? `<ul class="tour-points">${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          ${p.show === 'story' ? `<ol class="tour-callouts">${(T.storyCallouts || []).map((c) => `<li><strong>${esc(c.title)}</strong> ${esc(c.text)}</li>`).join('')}</ol>` : ''}
          ${i === T.pages.length - 1 ? `<p class="tour-jump-label">${esc(T.jumpLabel)}</p><div class="tour-jump">${works.map((w) => `
            <a class="btn btn-secondary btn-sm" href="#/play/${esc(w.id)}/new" data-tour-leave>${esc(w.title)}</a>`).join('')}</div>` : ''}
        </div>
      </section>`).join('');
    dotsEl.innerHTML = T.pages.map((p, i) => `<button class="dot" type="button" data-tour-dot="${i}" aria-label="Page ${i + 1}: ${esc(p.title)}"></button>`).join('');
  }
  function goToPage(n, focus = true) {
    tourPage = clamp(n, 0, lastPage());
    $$('.tour-page', howto).forEach((p) => { p.hidden = +p.dataset.page !== tourPage; });
    $$('[data-tour-dot]', howto).forEach((d) => d.setAttribute('aria-current', String(+d.dataset.tourDot === tourPage)));
    $('[data-tour-back]', howto).disabled = tourPage === 0;
    $('[data-tour-next-label]', howto).textContent = tourPage === lastPage() ? T.finish : 'Next';
    $('.tour-pages', howto).scrollTop = 0;
    if (focus) { const t = $(`#tour-p${tourPage}`); if (t) t.focus(); }
  }
  function openTour(page = 0, opener) {
    if (!howto || howto.open) return;
    howtoOpener = opener || document.activeElement;
    if (typeof howto.showModal === 'function') howto.showModal(); else howto.setAttribute('open', '');
    goToPage(page);
  }
  const closeHowto = () => { if (howto.open && howto.close) howto.close(); else howto.removeAttribute('open'); };
  $$('[data-howto-open]').forEach((b) => b.addEventListener('click', (e) => openTour(0, e.currentTarget)));
  $('[data-howto-close]').addEventListener('click', closeHowto);
  $('[data-tour-skip]').addEventListener('click', closeHowto);
  $('[data-tour-back]').addEventListener('click', () => goToPage(tourPage - 1));
  $('[data-tour-next]').addEventListener('click', () => {
    if (tourPage < lastPage()) return goToPage(tourPage + 1);
    howtoOpener = null; closeHowto(); location.hash = '#/worlds';
  });
  dotsEl.addEventListener('click', (e) => { const d = e.target.closest('[data-tour-dot]'); if (d) goToPage(+d.dataset.tourDot); });
  howto.addEventListener('click', (e) => {
    if (e.target === howto) closeHowto();
    if (e.target.closest('[data-tour-leave]')) { howtoOpener = null; closeHowto(); }
  });
  howto.addEventListener('keydown', (e) => {
    if (e.target.matches('input')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goToPage(tourPage + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goToPage(tourPage - 1); }
  });
  howto.addEventListener('close', () => {
    if (howtoOpener && document.contains(howtoOpener)) howtoOpener.focus();
  });

  /* ======================================================================
     WORLD PORTALS, SEARCH & FILTER
     ====================================================================== */
  const track = $('[data-carousel-track]');
  const prevBtn = $('[data-carousel-prev]');
  const nextBtn = $('[data-carousel-next]');
  const dotsWrap = $('[data-carousel-dots]');
  track.innerHTML = works.map((w) => `
    <li class="portal-item" data-work="${esc(w.id)}">
      <article class="portal" style="--accent:${esc(w.accent)}" aria-labelledby="portal-${esc(w.id)}">
        <div class="portal-art">${scene(w.art, w.artAlt)}</div>
        <div class="portal-body">
          <p class="portal-era">${esc(eraLabel(w.eraKey))} · ${esc(w.date)}</p>
          <h3 class="portal-title" id="portal-${esc(w.id)}">${esc(w.title)}</h3>
          <p class="portal-author">${esc(w.author)}</p>
          <p class="portal-hook">${esc(w.hook)}</p>
          <a class="btn btn-primary btn-sm portal-btn" href="#/world/${esc(w.id)}" aria-describedby="portal-${esc(w.id)}">
            ${esc(get('worlds.cardButton'))}<span class="btn-arrow" aria-hidden="true">→</span></a>
        </div>
      </article>
    </li>`).join('');

  const eraChips = $('[data-era-chips]');
  eraChips.innerHTML = A.eras.map((e) => `<button class="chip" type="button" data-era="${esc(e.key)}" aria-pressed="${e.key === 'all'}">${esc(e.label)}</button>`).join('');

  const filter = { q: '', era: 'all' };
  const haystack = Object.fromEntries(works.map((w) => [w.id, [
    w.title, w.altTitle, w.author, w.era, eraLabel(w.eraKey), w.date, w.genre, w.hook,
    ...(w.keywords || []), ...w.themes.map((t) => t.name), ...w.characters.map((c) => c.name)
  ].join(' ').toLowerCase()]));
  const matches = (w) => (filter.era === 'all' || w.eraKey === filter.era) &&
    filter.q.split(/\s+/).filter(Boolean).every((tok) => haystack[w.id].includes(tok));

  function applyFilter() {
    let shown = 0;
    $$('.portal-item', track).forEach((li) => {
      const ok = matches(byId[li.dataset.work]);
      li.hidden = !ok;
      if (ok) shown++;
    });
    $$('[data-col]', $('[data-matrix]')).forEach((cell) => cell.classList.toggle('is-dim', !matches(byId[cell.dataset.col])));
    const filtered = filter.q || filter.era !== 'all';
    $('[data-results]').textContent = filtered ? `Showing ${shown} of ${works.length} worlds.` : '';
    $('[data-empty]').hidden = shown > 0;
    $('.carousel').hidden = shown === 0;
    $('[data-search-clear]').hidden = !filter.q;
    track.scrollLeft = 0;
    buildDots(); updateCarousel();
  }
  let searchTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { filter.q = searchInput.value.trim().toLowerCase(); applyFilter(); }, 120);
  });
  $('[data-search-clear]').addEventListener('click', () => { searchInput.value = ''; filter.q = ''; applyFilter(); searchInput.focus(); });
  eraChips.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-era]');
    if (!chip) return;
    filter.era = chip.dataset.era;
    $$('[data-era]', eraChips).forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    applyFilter();
  });
  $('[data-reset]').addEventListener('click', () => {
    searchInput.value = ''; filter.q = ''; filter.era = 'all';
    $$('[data-era]', eraChips).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.era === 'all')));
    applyFilter(); searchInput.focus();
  });

  /* ---------- carousel ---------- */
  const visibleItems = () => $$('.portal-item', track).filter((li) => !li.hidden);
  function step() {
    const v = visibleItems();
    return v.length > 1 ? v[1].offsetLeft - v[0].offsetLeft : track.clientWidth || 1;
  }
  const perView = () => Math.max(1, Math.round((track.clientWidth + 1) / step()));
  const pageCount = () => Math.max(1, visibleItems().length - perView() + 1);
  const currentIndex = () => Math.round(track.scrollLeft / step());
  const goTo = (i) => track.scrollTo({ left: clamp(i, 0, pageCount() - 1) * step(), behavior: behavior() });
  function buildDots() {
    const n = pageCount();
    dotsWrap.innerHTML = n < 2 ? '' : Array.from({ length: n }, (_, i) =>
      `<button class="dot" type="button" aria-label="Show world ${i + 1}" data-dot="${i}"></button>`).join('');
  }
  function updateCarousel() {
    const max = track.scrollWidth - track.clientWidth;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = track.scrollLeft >= max - 4;
    const idx = Math.min(currentIndex(), pageCount() - 1);
    $$('.dot', dotsWrap).forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
  }
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateCarousel(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', () => { buildDots(); updateCarousel(); });
  prevBtn.addEventListener('click', () => goTo(currentIndex() - 1));
  nextBtn.addEventListener('click', () => goTo(currentIndex() + 1));
  dotsWrap.addEventListener('click', (e) => { const d = e.target.closest('[data-dot]'); if (d) goTo(+d.dataset.dot); });
  // Arrow keys move between portal buttons.
  track.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const btns = visibleItems().map((li) => $('.portal-btn', li));
    let i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    if (e.key === 'ArrowLeft') i--; if (e.key === 'ArrowRight') i++;
    if (e.key === 'Home') i = 0; if (e.key === 'End') i = btns.length - 1;
    i = clamp(i, 0, btns.length - 1);
    btns[i].focus({ preventScroll: true });
    btns[i].closest('.portal-item').scrollIntoView({ behavior: behavior(), block: 'nearest', inline: 'nearest' });
  });

  /* ======================================================================
     COMPARATIVE MATRIX
     ====================================================================== */
  $('[data-matrix]').innerHTML = `
    <caption class="visually-hidden">Comparison of the four works across ${A.comparison.length} aspects</caption>
    <thead><tr><th scope="col" class="corner">Aspect</th>${works.map((w) => `
      <th scope="col" data-col="${esc(w.id)}" style="--accent:${esc(w.accent)}">
        <a href="#/world/${esc(w.id)}">${esc(w.title)}</a><span>${esc(w.author)}</span></th>`).join('')}
    </tr></thead>
    <tbody>${A.comparison.map((row) => `
      <tr><th scope="row">${esc(row.label)}</th>${row.values.map((v, i) => `<td data-col="${esc(works[i].id)}">${esc(v)}</td>`).join('')}</tr>`).join('')}
    </tbody>`;

  /* ======================================================================
     QUOTE BANNER (rotates; pausable; still under reduced motion)
     ====================================================================== */
  const QB = A.quoteBanner || [];
  let qIndex = 0, qTimer = null, qPaused = reduceMotion.matches, qHover = false;
  const qLive = $('[data-quote-live]');
  function showQuote(i, user) {
    qIndex = (i + QB.length) % QB.length;
    const q = QB[qIndex], w = byId[q.workId];
    const swap = () => {
      $('[data-quote-text]').textContent = q.text;
      $('[data-quote-gloss]').textContent = q.gloss ? `“${q.gloss}”` : '';
      $('[data-quote-gloss]').hidden = !q.gloss;
      $('[data-quote-speaker]').textContent = q.speaker;
      const link = $('[data-quote-link]');
      link.href = `#/world/${w.id}`;
      link.firstElementChild.textContent = `Enter ${w.title}`;
      $('[data-quote]').classList.toggle('is-long', q.text.length > 90);
      qLive.classList.remove('is-fading');
    };
    qLive.setAttribute('aria-live', user ? 'polite' : 'off');
    if (reduceMotion.matches) swap();
    else { qLive.classList.add('is-fading'); setTimeout(swap, 250); }
  }
  function schedule() {
    clearInterval(qTimer);
    if (!qPaused && !qHover && QB.length > 1) qTimer = setInterval(() => showQuote(qIndex + 1, false), 9000);
  }
  function setPaused(p) {
    qPaused = p;
    const btn = $('[data-quote-pause]');
    btn.setAttribute('aria-label', p ? 'Play quote rotation' : 'Pause quote rotation');
    $('[data-icon-pause]', btn).hidden = p;
    $('[data-icon-play]', btn).hidden = !p;
    schedule();
  }
  if (QB.length) {
    showQuote(0, false);
    setPaused(qPaused);
    $('[data-quote-prev]').addEventListener('click', () => { showQuote(qIndex - 1, true); schedule(); });
    $('[data-quote-next]').addEventListener('click', () => { showQuote(qIndex + 1, true); schedule(); });
    $('[data-quote-pause]').addEventListener('click', () => setPaused(!qPaused));
    const qs = $('[data-quote]');
    qs.addEventListener('mouseenter', () => { qHover = true; schedule(); });
    qs.addEventListener('mouseleave', () => { qHover = false; schedule(); });
    qs.addEventListener('focusin', () => { qHover = true; schedule(); });
    qs.addEventListener('focusout', (e) => { if (!qs.contains(e.relatedTarget)) { qHover = false; schedule(); } });
  }

  /* ======================================================================
     SHARED GAME UI
     ====================================================================== */
  const KEYS = 'ABCDEF';
  const optionList = (opts) => `<ol class="options">${opts.map((o, i) => `
    <li><button class="opt" type="button" data-i="${i}"><span class="opt-key" aria-hidden="true">${KEYS[i]}</span><span class="opt-text">${esc(o)}</span><span class="visually-hidden" data-sr></span></button></li>`).join('')}</ol>`;

  function meter({ label, value, from = value, max = 100, suffix = '%', cls = '', marker = null, markerLabel = '' }) {
    const pct = clamp((value / max) * 100), fromPct = clamp((from / max) * 100);
    return `<div class="meter ${cls}" data-meter="${esc(label)}">
      <div class="meter-top"><span class="meter-label">${esc(label)}</span><span class="meter-value" data-meter-value>${value}${suffix}</span></div>
      <div class="pixel-bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}" aria-valuetext="${value}${suffix}">
        <span style="width:${fromPct}%" data-to="${pct}"></span>
        ${marker != null ? `<i class="bar-marker" style="left:${marker}%"><b>${esc(markerLabel)}</b></i>` : ''}
      </div></div>`;
  }
  function setMeter(root, label, value, max = 100, suffix = '%') {
    const m = $$('[data-meter]', root).find((el) => el.dataset.meter === label);
    if (!m) return;
    $('[data-meter-value]', m).textContent = value + suffix;
    const bar = $('.pixel-bar', m);
    bar.setAttribute('aria-valuenow', value);
    bar.setAttribute('aria-valuetext', value + suffix);
    $('.pixel-bar > span', m).style.width = clamp((value / max) * 100) + '%';
    m.classList.add('is-bump');
    setTimeout(() => m.classList.remove('is-bump'), 400);
  }
  const animateBars = (root) => requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('[data-to]', root).forEach((s) => { s.style.width = s.dataset.to + '%'; });
  }));
  // `quiet` skips the sound (used when revealing the right answer after a miss).
  function markChoice(btn, kind, quiet) {
    btn.classList.add(kind);
    if (!quiet && window.SFX) window.SFX.play(kind === 'is-correct' ? 'correct' : kind === 'is-wrong' ? 'wrong' : 'select');
    const sr = $('[data-sr]', btn);
    if (sr) sr.textContent = kind === 'is-correct' ? ' (correct)' : kind === 'is-wrong' ? ' (incorrect)' : ' (your choice)';
  }
  const lockOptions = (root) => $$('.opt', root).forEach((b) => { b.disabled = true; });
  const focusEl = (el) => { if (el) el.focus({ preventScroll: false }); };
  const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

  function endingsList(gameId, all, reached) {
    const key = 'gb-endings-' + gameId;
    const found = new Set(store.get(key) || []);
    found.add(reached);
    store.set(key, Array.from(found));
    return `<div class="endings-found"><p class="mini-label">Endings found: ${found.size} of ${all.length}</p>
      <ul>${all.map((e) => `<li class="${found.has(e.id) ? 'is-found' : ''}${e.id === reached ? ' is-current' : ''}">
        <span aria-hidden="true">${found.has(e.id) ? '■' : '□'}</span> ${found.has(e.id) ? esc(e.title) : 'Not yet found'}${e.id === reached ? ' <em>(this run)</em>' : ''}</li>`).join('')}</ul></div>`;
  }

  /* ---------- 1. Oedipus: The Riddle of the Sphinx ---------- */
  function riddleGame(stage, work, opts = {}) {
    const g = work.game, Q = opts.pick ? opts.pick.map((k) => g.questions[k]) : g.questions;
    let i = 0, wrong = 0;
    function show(focus) {
      const q = Q[i];
      stage.innerHTML = `
        <div class="game-progress">
          <span class="game-step">Riddle ${i + 1} of ${Q.length}</span>
          <span class="segs" aria-hidden="true">${Q.map((_, k) => `<span class="${k < i ? 'done' : k === i ? 'now' : ''}"></span>`).join('')}</span>
        </div>
        <div class="riddle-row"><span class="riddle-sprite" aria-hidden="true">${icon('sphinx')}</span>
          <h4 class="game-q" tabindex="-1">${esc(q.q)}</h4></div>
        ${optionList(q.options)}
        <div data-fb></div>`;
      $$('.opt', stage).forEach((b) => b.addEventListener('click', () => pick(+b.dataset.i, b)));
      if (focus) focusEl($('.game-q', stage));
    }
    function pick(k, btn) {
      const q = Q[i], fb = $('[data-fb]', stage);
      if (k === q.answer) {
        markChoice(btn, 'is-correct'); lockOptions(stage);
        const last = i === Q.length - 1;
        fb.innerHTML = `<div class="feedback good" tabindex="-1"><p class="fb-title">The Sphinx yields.</p><p>${esc(q.explain)}</p>
          <button class="btn btn-primary btn-sm" type="button" data-next>${last ? (opts.onDone ? opts.doneLabel : 'Claim your title') : 'Next riddle'}<span aria-hidden="true">→</span></button></div>`;
        $('[data-next]', fb).addEventListener('click', () => {
          if (!last) { i++; show(true); } else if (opts.onDone) opts.onDone({ wrong, total: Q.length }); else finish();
        });
      } else {
        markChoice(btn, 'is-wrong'); btn.disabled = true; wrong++;
        fb.innerHTML = `<div class="feedback hint" tabindex="-1"><span class="hint-sprite" aria-hidden="true">${icon('tiresias')}</span>
          <div><p class="fb-title">Not quite. Tiresias whispers a hint:</p><p>${esc(q.hint)}</p></div></div>`;
      }
      focusEl($('.feedback', fb));
    }
    function finish() {
      stage.innerHTML = `<div class="ending" tabindex="-1">
        <span class="badge-sprite" aria-hidden="true">${icon('badge')}</span>
        <p class="mini-label">Badge unlocked</p>
        <h4 class="ending-title">${esc(g.badge.name)}</h4>
        <p>${esc(g.badge.text)}</p>
        <p class="ending-stats">${Q.length} riddles answered with ${wrong} wrong ${wrong === 1 ? 'guess' : 'guesses'}${wrong === 0 ? ': a flawless reading.' : '.'}</p>
        <button class="btn btn-secondary btn-sm" type="button" data-again>Play again</button></div>`;
      $('[data-again]', stage).addEventListener('click', () => { i = 0; wrong = 0; show(true); });
      focusEl($('.ending', stage));
    }
    return () => { i = 0; wrong = 0; show(true); };
  }

  /* ---------- 2. Gawain: The Chivalry Trial ---------- */
  function branchingGame(stage, work, opts = {}) {
    const g = work.game;
    const inStory = (c) => opts.onDone && (c.ending || (opts.pick && !opts.pick.includes(c.next)));
    let key, score, history;
    function show(focus) {
      const s = g.stages[key];
      stage.innerHTML = `
        <div class="meter-row">${meter({ label: 'Chivalry Score', value: score, suffix: '', cls: 'meter-gold' })}
          <span class="star-sprite" aria-hidden="true">${icon('star')}</span></div>
        <p class="game-step">${esc(s.label)}</p>
        <h4 class="game-q" tabindex="-1">${esc(s.title)}</h4>
        <p class="game-text">${esc(s.text)}</p>
        ${optionList(s.choices.map((c) => c.text))}
        <div data-fb></div>`;
      animateBars(stage);
      $$('.opt', stage).forEach((b) => b.addEventListener('click', () => pick(+b.dataset.i, b)));
      if (focus) focusEl($('.game-q', stage));
    }
    function pick(k, btn) {
      const s = g.stages[key], c = s.choices[k];
      score = clamp(score + c.delta);
      history.push({ stage: s.title, choice: c.text, delta: c.delta });
      markChoice(btn, 'is-chosen'); lockOptions(stage);
      setMeter(stage, 'Chivalry Score', score, 100, '');
      const fb = $('[data-fb]', stage);
      fb.innerHTML = `<div class="feedback ${c.delta >= 0 ? 'good' : 'bad'}" tabindex="-1">
        <p class="fb-title"><span class="delta">${signed(c.delta)}</span> ${esc(c.virtue)}</p><p>${esc(c.feedback)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-next>${inStory(c) ? opts.doneLabel : c.ending ? 'See your ending' : 'Continue'}<span aria-hidden="true">→</span></button></div>`;
      $('[data-next]', fb).addEventListener('click', () => {
        if (inStory(c)) opts.onDone({ score, next: c.next || null, ending: !!c.ending, choice: k, delta: c.delta, virtue: c.virtue });
        else if (c.ending) finish(); else { key = c.next; show(true); }
      });
      focusEl($('.feedback', fb));
    }
    function finish() {
      const sorted = g.endings.slice().sort((a, b) => b.min - a.min);
      const e = sorted.find((x) => score >= x.min) || sorted[sorted.length - 1];
      stage.innerHTML = `<div class="ending" tabindex="-1">
        <span class="badge-sprite" aria-hidden="true">${icon('star')}</span>
        <p class="mini-label">Final Chivalry Score: ${score}</p>
        <h4 class="ending-title">${esc(e.title)}</h4><p>${esc(e.text)}</p>
        ${meter({ label: 'Chivalry Score', value: score, from: 0, suffix: '', cls: 'meter-gold' })}
        <details class="recap"><summary>Your path</summary><ol>${history.map((h) => `<li><strong>${esc(h.stage)}:</strong> ${esc(h.choice)} <span class="delta">${signed(h.delta)}</span></li>`).join('')}</ol></details>
        <p class="poem-note">In the poem, Gawain takes the challenge, answers the lady courteously, hides the girdle and then confesses it. That path ends as <strong>Knight of the Green Girdle</strong>: flawed, but honest about the flaw.</p>
        ${endingsList(work.id, sorted.map((x) => ({ id: x.title, title: x.title })), e.title)}
        <button class="btn btn-secondary btn-sm" type="button" data-again>Play again</button></div>`;
      animateBars(stage);
      $('[data-again]', stage).addEventListener('click', start);
      focusEl($('.ending', stage));
    }
    function start() {
      key = opts.pick ? opts.pick[0] : g.start;
      score = opts.init && opts.init.score != null ? opts.init.score : g.startScore;
      history = []; show(true);
    }
    return start;
  }

  /* ---------- 3. Gulliver: Diplomat in Lilliput ---------- */
  function diplomacyGame(stage, work, opts = {}) {
    const g = work.game, R = opts.pick ? opts.pick.map((k) => g.rounds[k]) : g.rounds;
    let r, favor, integrity, history;
    const meters = (fromF = favor, fromI = integrity) =>
      meter({ label: 'Imperial Favor', value: favor, from: fromF, cls: 'meter-blue', marker: g.freedomThreshold, markerLabel: 'Freedom' }) +
      meter({ label: 'Integrity', value: integrity, from: fromI, cls: 'meter-green', marker: 50, markerLabel: 'Honor' });
    function show(focus) {
      const rd = R[r];
      stage.innerHTML = `
        <div class="meters">${meters()}</div>
        <div class="game-progress"><span class="game-step">Round ${r + 1} of ${R.length}</span>
          <span class="segs" aria-hidden="true">${R.map((_, k) => `<span class="${k < r ? 'done' : k === r ? 'now' : ''}"></span>`).join('')}</span></div>
        <h4 class="game-q" tabindex="-1">${esc(rd.item)}</h4>
        <blockquote class="inventory"><p>${esc(rd.inventory)}</p><footer>From Swift’s text, Part I</footer></blockquote>
        <p class="game-text">${esc(rd.prompt)}</p>
        ${optionList(rd.choices.map((c) => c.text))}
        <div data-fb></div>`;
      animateBars(stage);
      $$('.opt', stage).forEach((b) => b.addEventListener('click', () => pick(+b.dataset.i, b)));
      if (focus) focusEl($('.game-q', stage));
    }
    function pick(k, btn) {
      const c = R[r].choices[k];
      favor = clamp(favor + c.favor); integrity = clamp(integrity + c.integrity);
      history.push({ item: R[r].item, choice: c.text, favor: c.favor, integrity: c.integrity });
      markChoice(btn, 'is-chosen'); lockOptions(stage);
      setMeter(stage, 'Imperial Favor', favor); setMeter(stage, 'Integrity', integrity);
      const last = r === R.length - 1;
      const fb = $('[data-fb]', stage);
      fb.innerHTML = `<div class="feedback" tabindex="-1">
        <p class="fb-title"><span class="delta">Favor ${signed(c.favor)}</span> <span class="delta">Integrity ${signed(c.integrity)}</span></p>
        <p>${esc(c.response)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-next>${last ? (opts.onDone ? opts.doneLabel : 'Hear the council’s verdict') : 'Next round'}<span aria-hidden="true">→</span></button></div>`;
      $('[data-next]', fb).addEventListener('click', () => {
        if (!last) { r++; show(true); } else if (opts.onDone) opts.onDone({ favor, integrity, choice: k }); else finish();
      });
      focusEl($('.feedback', fb));
    }
    function finish() {
      const free = favor >= g.freedomThreshold, honest = integrity >= 50;
      const id = free ? (honest ? 'freedom' : 'freedomCompromised') : (honest ? 'escape' : 'impeached');
      const e = g.endings[id];
      stage.innerHTML = `<div class="ending" tabindex="-1">
        <span class="badge-sprite" aria-hidden="true">${icon('ship')}</span>
        <p class="mini-label">The Emperor’s council has decided</p>
        <h4 class="ending-title">${esc(e.title)}</h4><p>${esc(e.text)}</p>
        <div class="meters">${meters(0, 0)}</div>
        <p class="poem-note">Endings depend on both meters: Imperial Favor of ${g.freedomThreshold} or more wins your freedom, and Integrity of 50 or more keeps your honor.</p>
        <details class="recap"><summary>Your choices</summary><ol>${history.map((h) => `<li><strong>${esc(h.item)}:</strong> ${esc(h.choice)} <span class="delta">Favor ${signed(h.favor)}</span> <span class="delta">Integrity ${signed(h.integrity)}</span></li>`).join('')}</ol></details>
        ${endingsList(work.id, Object.keys(g.endings).map((k) => ({ id: k, title: g.endings[k].title })), id)}
        <button class="btn btn-secondary btn-sm" type="button" data-again>Play again</button></div>`;
      animateBars(stage);
      $('[data-again]', stage).addEventListener('click', start);
      focusEl($('.ending', stage));
    }
    function start() {
      const init = opts.init || {};
      r = 0; favor = init.favor != null ? init.favor : g.startFavor; integrity = init.integrity != null ? init.integrity : g.startIntegrity;
      history = []; show(true);
    }
    return start;
  }

  /* ---------- 4. Old Man: Battle in the Gulf Stream ---------- */
  function tensionGame(stage, work, opts = {}) {
    const g = work.game;
    let dist, tension, order, qi, right, wrong;
    const seaHTML = (state) => (VX ? VX.fishing(dist, tension, state) : '');
    const meters = () =>
      meter({ label: 'Distance to marlin', value: dist, max: g.startDistance, suffix: ' m', cls: 'meter-blue' }) +
      meter({ label: 'Line Tension', value: tension, cls: 'meter-red' });
    function show(focus) {
      const q = g.questions[order[qi]];
      stage.innerHTML = `
        <div class="sea" data-sea>${seaHTML('play')}</div>
        <div class="meters">${meters()}</div>
        <p class="game-step">Question ${qi + 1} · ${right} reeled in, ${wrong} strained</p>
        <h4 class="game-q" tabindex="-1">${esc(q.q)}</h4>
        ${optionList(q.options)}
        <div data-fb></div>`;
      animateBars(stage);
      $$('.opt', stage).forEach((b) => b.addEventListener('click', () => pick(+b.dataset.i, b)));
      if (focus) focusEl($('.game-q', stage));
    }
    function pick(k, btn) {
      const q = g.questions[order[qi]], ok = k === q.answer;
      if (ok) { right++; dist = Math.max(0, dist - g.reelPerCorrect); tension = Math.max(0, tension - g.relaxPerCorrect); markChoice(btn, 'is-correct'); }
      else {
        wrong++; tension = Math.min(100, tension + g.tensionPerWrong); markChoice(btn, 'is-wrong');
        const good = $$('.opt', stage)[q.answer]; if (good) markChoice(good, 'is-correct', true);
      }
      lockOptions(stage);
      $('[data-sea]', stage).innerHTML = seaHTML('play');
      setMeter(stage, 'Distance to marlin', dist, g.startDistance, ' m'); setMeter(stage, 'Line Tension', tension);
      const done = dist <= 0 ? 'caught' : tension >= 100 ? 'snapped' : qi + 1 >= order.length ? (dist <= 40 ? 'caught' : 'snapped') : null;
      const fb = $('[data-fb]', stage);
      fb.innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}" tabindex="-1">
        <p class="fb-title">${ok ? `Reeled in ${g.reelPerCorrect} m!` : `The line strains: tension +${g.tensionPerWrong}%`}</p>
        <p>${esc(q.note)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-next>${done === 'caught' ? 'Land the marlin' : done === 'snapped' ? 'Hold on…' : 'Next question'}<span aria-hidden="true">→</span></button></div>`;
      $('[data-next]', fb).addEventListener('click', () => {
        if (done && opts.onDone) opts.onDone({ state: done, dist, tension, right, wrong });
        else if (done) finish(done); else { qi++; show(true); }
      });
      focusEl($('.feedback', fb));
    }
    function finish(state) {
      const e = g.endings[state];
      stage.innerHTML = `<div class="ending" tabindex="-1">
        <div class="sea">${seaHTML(state)}</div>
        <p class="mini-label">${right} correct · ${wrong} wrong</p>
        <h4 class="ending-title">${esc(e.title)}</h4><p>${esc(e.text)}</p>
        ${endingsList(work.id, Object.keys(g.endings).map((k) => ({ id: k, title: g.endings[k].title })), state)}
        <button class="btn btn-secondary btn-sm" type="button" data-again>Cast again</button></div>`;
      $('[data-again]', stage).addEventListener('click', start);
      focusEl($('.ending', stage));
    }
    function start() {
      const init = opts.init || {};
      dist = init.dist != null ? init.dist : g.startDistance;
      tension = init.tension != null ? init.tension : 0;
      order = shuffle(opts.pick || g.questions.map((_, i) => i)); qi = 0; right = 0; wrong = 0; show(true);
    }
    return start;
  }

  const GAMES = { riddle: riddleGame, branching: branchingGame, diplomacy: diplomacyGame, tension: tensionGame };
  const GAME_ICON = { riddle: 'sphinx', branching: 'star', diplomacy: 'ship', tension: 'marlin' };

  function mountGame(root, work) {
    const g = work.game;
    root.innerHTML = `<div class="game-card">
      <div class="game-head"><span class="game-icon" aria-hidden="true">${icon(GAME_ICON[g.type])}</span>
        <div><p class="eyebrow">Mini-game</p><h3 class="game-title">${esc(g.title)}</h3></div></div>
      <div class="game-stage" data-stage>
        <p class="game-intro">${esc(g.intro)}</p>
        <button class="btn btn-primary" type="button" data-start>Start the game<span aria-hidden="true">→</span></button>
      </div></div>`;
    const stage = $('[data-stage]', root);
    const start = GAMES[g.type](stage, work);
    $('[data-start]', root).addEventListener('click', start);
  }

  /* ---------- Story Mode launch card (replaces the inline game) ---------- */
  const STORIES = window.STORIES || {};
  const SM = window.StoryMode;
  function mountStoryCard(root, w) {
    const story = STORIES[w.id];
    if (!story || !SM) return mountGame(root, w);
    const s = SM.summary(w, story, store), id = esc(w.id);
    const play = s.hasSave
      ? `<a class="btn btn-primary" href="#/play/${id}">Continue the story<span class="btn-arrow" aria-hidden="true">→</span></a>
         <a class="btn btn-secondary btn-sm" href="#/play/${id}/new">Start a new game</a>`
      : `<a class="btn btn-primary" href="#/play/${id}/new">${s.chapters.some((c) => c.done) ? 'Play again' : 'Play the story'}<span class="btn-arrow" aria-hidden="true">→</span></a>`;
    root.innerHTML = `<div class="game-card story-card">
      <div class="story-art">${scene(w.art, '', true)}<span class="story-ribbon">Story Mode</span></div>
      <div class="game-head"><span class="game-icon" aria-hidden="true">${icon(GAME_ICON[w.game.type])}</span>
        <div><p class="eyebrow">Play the tale</p><h3 class="game-title">${esc(story.title)}</h3></div></div>
      <p class="game-intro">${esc(story.blurb)}</p>
      <ul class="story-meta">
        <li><strong>${story.chapters.length}</strong> chapters</li>
        <li>about <strong>${esc(story.minutes)}</strong> min</li>
        <li><strong>${s.endingsFound}/${s.endingsTotal}</strong> endings found</li>
        <li><strong>${s.codexFound}/${s.codexTotal}</strong> codex entries</li>
      </ul>
      <ol class="story-chapters" aria-label="Chapters">${s.chapters.map((c, i) => `<li class="${c.done ? 'is-done' : ''}">
        <span class="story-ch-num" aria-hidden="true">${c.done ? '✓' : i + 1}</span>${esc(c.title)}${c.done ? '<span class="visually-hidden"> (completed)</span>' : ''}</li>`).join('')}</ol>
      <p class="story-includes">Includes the challenge <strong>${esc(w.game.title)}</strong>, plus a Journal that collects themes, symbols and quotes from Section A as you play.</p>
      <div class="story-actions">${play}</div>
    </div>`;
  }

  /* ======================================================================
     WORLD VIEW
     ====================================================================== */
  const worldView = $('[data-view="world"]');
  const landingView = $('[data-view="landing"]');
  const W = SITE.world || {};
  const WG = SITE.worldGuide || {};
  const wide = window.matchMedia('(min-width: 1100px)');
  const SECTIONS = ['context', 'plot', 'characters', 'themes', 'symbols', 'quotes'];

  function databaseHTML(w) {
    const S = W.sections;
    const head = (id, n) => `<h3 class="chest-title" id="${id}-h" tabindex="-1"><span class="chest-num">${n}</span>${esc(S[id])}</h3>`;
    return `
      <nav class="jump" aria-label="Jump to a section">${SECTIONS.map((id) => `<button class="chip" type="button" data-jump="${id}">${esc(S[id])}</button>`).join('')}</nav>

      <section class="chest" id="context" aria-labelledby="context-h">${head('context', 1)}
        <h4 class="sub">The author</h4><p>${esc(w.context.author)}</p>
        <h4 class="sub">Historical context</h4><p>${esc(w.context.historical)}</p>
        <table class="facts"><caption>Quick facts</caption><tbody>
          ${w.context.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
        </tbody></table>
      </section>

      <section class="chest" id="plot" aria-labelledby="plot-h">${head('plot', 2)}
        <ol class="timeline">${w.plot.map((p) => `<li><h4>${esc(p.heading)}</h4><p>${esc(p.text)}</p></li>`).join('')}</ol>
      </section>

      <section class="chest" id="characters" aria-labelledby="characters-h">${head('characters', 3)}
        <ul class="char-grid">${w.characters.map((c) => `<li class="char-card">
          <span class="char-avatar" aria-hidden="true">${esc(c.name.replace(/^(The|Sir|King|Queen|Lady|Don)\s+/, '').charAt(0))}</span>
          <div><h4>${esc(c.name)}</h4><p>${esc(c.role)}</p></div></li>`).join('')}</ul>
      </section>

      <section class="chest" id="themes" aria-labelledby="themes-h">${head('themes', 4)}
        <div class="accordion">${w.themes.map((t, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(t.name)}</summary><p>${esc(t.text)}</p></details>`).join('')}</div>
      </section>

      <section class="chest" id="symbols" aria-labelledby="symbols-h">${head('symbols', 5)}
        <table class="symbols"><caption class="visually-hidden">Key symbols in ${esc(w.title)} and their meanings</caption>
          <thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th></tr></thead>
          <tbody>${w.symbols.map((s) => `<tr><th scope="row">${esc(s.symbol)}</th><td>${esc(s.meaning)}</td></tr>`).join('')}</tbody></table>
      </section>

      <section class="chest" id="quotes" aria-labelledby="quotes-h">${head('quotes', 6)}
        <ul class="quote-list">${w.quotes.map((q) => `<li><figure>
          <blockquote><p>${esc(q.text)}</p></blockquote>
          ${q.gloss ? `<p class="gloss"><span class="visually-hidden">Modern English: </span>“${esc(q.gloss)}”</p>` : ''}
          <figcaption>— ${esc(q.speaker)}</figcaption></figure>
          <p class="analysis"><strong>Analysis.</strong> ${esc(q.analysis)}</p></li>`).join('')}</ul>
        <p class="source-note">${esc(w.quoteSource)}</p>
      </section>`;
  }

  function renderWorld(w) {
    const i = works.indexOf(w), prev = works[(i - 1 + works.length) % works.length], next = works[(i + 1) % works.length];
    worldView.innerHTML = `
      <a class="btn btn-secondary btn-sm back-btn" href="#/worlds"><span aria-hidden="true">←</span>${esc(W.back)}</a>
      <section class="world-hero" style="--accent:${esc(w.accent)}" aria-labelledby="world-title">
        <div class="world-hero-copy">
          <p class="eyebrow">${esc(w.era)} · ${esc(w.date)}</p>
          <h1 class="world-title" id="world-title" tabindex="-1">${esc(w.title)}</h1>
          <p class="world-alt">${esc(w.altTitle)}</p>
          <p class="world-author">by <strong>${esc(w.author)}</strong></p>
          <p class="world-hook">${esc(w.hook)}</p>
          <ul class="tags"><li>${esc(eraLabel(w.eraKey))}</li><li>${esc(w.genre)}</li></ul>
        </div>
        <div class="world-art"><div class="art-slot">${scene(w.art, w.artAlt)}</div></div>
      </section>

      <div class="world-guide" style="--accent:${esc(w.accent)}">
        <span class="wg-step"><b>A</b>${esc(WG.a || '')}</span><span class="wg-arrow" aria-hidden="true">→</span>
        <span class="wg-step"><b>B</b>${esc(WG.b || '')}</span>
        <span class="wg-note">${esc(WG.note || '')}</span>
        <button class="text-link wg-link" type="button" data-tour-at="3"><span class="howto-q" aria-hidden="true">?</span>${esc(WG.link || 'How to play')}</button>
      </div>

      <div class="tabs" role="tablist" aria-label="${esc(w.title)} sections" data-tabs>
        <button class="tab" role="tab" type="button" id="tab-db" aria-controls="panel-db" aria-selected="true">${esc(W.tabDatabase)}</button>
        <button class="tab" role="tab" type="button" id="tab-game" aria-controls="panel-game" aria-selected="false" tabindex="-1">${esc(W.tabGame)}</button>
      </div>
      <div class="world-body">
        <div class="panel panel-db" id="panel-db" role="tabpanel" aria-labelledby="tab-db">
          <h2 class="panel-heading">${esc(W.tabDatabase)}</h2>
          ${databaseHTML(w)}
        </div>
        <div class="panel panel-game" id="panel-game" role="tabpanel" aria-labelledby="tab-game">
          <h2 class="panel-heading">${esc(W.tabGame)}</h2>
          <div data-game></div>
        </div>
      </div>

      <nav class="pager" aria-label="More worlds">
        <a class="pager-link" href="#/world/${esc(prev.id)}" style="--accent:${esc(prev.accent)}"><span class="pager-dir">← Previous world</span><strong>${esc(prev.title)}</strong></a>
        <a class="pager-link next" href="#/world/${esc(next.id)}" style="--accent:${esc(next.accent)}"><span class="pager-dir">Next world →</span><strong>${esc(next.title)}</strong></a>
      </nav>`;

    mountStoryCard($('[data-game]', worldView), w);
    $('[data-tour-at]', worldView).addEventListener('click', (e) => openTour(+e.currentTarget.dataset.tourAt, e.currentTarget));

    // Tabs (narrow screens) / side by side (≥1100px)
    const tabs = $$('[role="tab"]', worldView);
    const panels = [$('#panel-db', worldView), $('#panel-game', worldView)];
    function select(idx, focus) {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === idx)); t.tabIndex = k === idx ? 0 : -1; });
      if (!wide.matches) panels.forEach((p, k) => { p.hidden = k !== idx; });
      if (focus) tabs[idx].focus();
    }
    function layout() {
      const tablist = $('[data-tabs]', worldView);
      if (!tablist) return;
      tablist.hidden = wide.matches;
      if (wide.matches) panels.forEach((p) => { p.hidden = false; p.removeAttribute('tabindex'); });
      else select(tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'), false);
    }
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => select(k, false));
      t.addEventListener('keydown', (e) => {
        const map = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 };
        if (e.key in map) { e.preventDefault(); select((map[e.key] + tabs.length) % tabs.length, true); }
      });
    });
    wide.onchange = layout;
    layout();

    // Jump chips
    $$('[data-jump]', worldView).forEach((b) => b.addEventListener('click', () => {
      if (!wide.matches) select(0, false);
      const h = $(`#${b.dataset.jump}-h`, worldView);
      h.scrollIntoView({ behavior: behavior(), block: 'start' });
      h.focus({ preventScroll: true });
    }));
  }

  /* ======================================================================
     ROUTER
     ====================================================================== */
  const SECTION_IDS = { worlds: 'worlds', compare: 'compare', credits: 'credits' };
  let current = null, landingScroll = 0;

  function setNavCurrent(section) {
    $$('a', navList).forEach((a) => {
      if (section && a.getAttribute('href') === `#/${section}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  const playView = $('[data-view="play"]');
  let player = null;
  function closePlayer() {
    if (player) { player.destroy(); player = null; }
    if (playView) playView.hidden = true;
    document.body.classList.remove('is-playing');
  }

  function route() {
    const hash = location.hash || '#/';
    if (!hash.startsWith('#/')) return;
    if (hash === '#/guide') {
      history.replaceState(null, '', '#/');
      route();
      openTour(0);
      return;
    }
    const [first, second, third] = hash.slice(2).split('/');
    if (first === 'play' && byId[second] && STORIES[second] && SM && playView) {
      const w = byId[second], fresh = third === 'new';
      if (howto.open) { howtoOpener = null; closeHowto(); }
      closePlayer();
      if (current === 'landing') landingScroll = window.scrollY;
      if (fresh) history.replaceState(null, '', `#/play/${w.id}`);
      document.body.classList.add('is-playing');
      playView.hidden = false;
      player = SM.mount(playView, w, STORIES[w.id], {
        esc, store, VX, meter, setMeter, animateBars, optionList, markChoice, endingsList, GAMES, help: SITE.storyHelp,
        onExit: () => { location.hash = `#/world/${w.id}`; }
      }, { fresh });
      document.title = `${STORIES[w.id].title} | ${w.title}`;
      current = 'play:' + w.id;
      setNavCurrent(null);
      window.scrollTo(0, 0);
      return;
    }
    closePlayer();
    if (first === 'world' && byId[second]) {
      if (current === 'landing') landingScroll = window.scrollY;
      const w = byId[second];
      landingView.hidden = true; worldView.hidden = false;
      renderWorld(w);
      document.title = `${w.title} | ${SITE.name}`;
      current = 'world:' + w.id;
      setNavCurrent(null);
      window.scrollTo(0, 0);
      $('#world-title').focus({ preventScroll: true });
      return;
    }
    const wasWorld = current && (current.startsWith('world') || current.startsWith('play'));
    worldView.hidden = true; worldView.innerHTML = ''; landingView.hidden = false;
    wide.onchange = null;
    document.title = SITE.title;
    current = 'landing';
    buildDots(); updateCarousel();
    const id = SECTION_IDS[first];
    setNavCurrent(id ? first : null);
    if (id) {
      const el = document.getElementById(id);
      el.scrollIntoView({ behavior: wasWorld ? 'auto' : behavior(), block: 'start' });
      el.focus({ preventScroll: true });
    } else if (wasWorld) {
      window.scrollTo(0, landingScroll);
    }
  }
  window.addEventListener('hashchange', route);
  // Re-run the route when a link points at the hash we are already on.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); route(); }
  });

  applyFilter();
  route();
  // The How to Play tour opens every time the site loads or is refreshed
  // (except on a Story Mode link, so a refresh mid-story isn't interrupted).
  if (!location.hash.startsWith('#/play') && !howto.open) openTour(0);
})();
