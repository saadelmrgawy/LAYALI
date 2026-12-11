/* Layali Nights — theme script (no dependencies) */
(() => {
  'use strict';
  const L = window.Layali || (window.Layali = { routes: {}, strings: {} });
  const R = Object.assign({ root: '/', cart: '/cart', cartAdd: '/cart/add', cartChange: '/cart/change', search: '/search', predictive: '/search/suggest' }, L.routes);
  const S = L.strings || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const STAR = '<svg viewBox="0 0 100 100"><path fill="currentColor" d="M50 2 L61.5 22.3 L83.9 16.1 L77.7 38.5 L98 50 L77.7 61.5 L83.9 83.9 L61.5 77.7 L50 98 L38.5 77.7 L16.1 83.9 L22.3 61.5 L2 50 L22.3 38.5 L16.1 16.1 L38.5 22.3 Z"/></svg>';

  /* ---------- money ---------- */
  function money(cents, format) {
    format = format || L.moneyFormat || 'LE {{amount}}';
    const n = (Number(cents) || 0) / 100;
    const fmt = (dec, ts, ds) => {
      const parts = n.toFixed(dec).split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ts);
      return parts.join(ds);
    };
    return format.replace(/\{\{\s*(\w+)\s*\}\}/, (_, k) => ({
      amount: fmt(2, ',', '.'),
      amount_no_decimals: fmt(0, ',', '.'),
      amount_with_comma_separator: fmt(2, '.', ','),
      amount_no_decimals_with_comma_separator: fmt(0, '.', ','),
      amount_with_apostrophe_separator: fmt(2, "'", '.'),
      amount_with_space_separator: fmt(2, ' ', ',')
    }[k] || fmt(2, ',', '.')));
  }
  L.money = money;

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $('#Toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  /* ---------- preloader: logo grows, arched curtain lifts ---------- */
  function preloader() {
    const pre = $('#Preloader'); if (!pre) return;
    let skip = false;
    try { skip = sessionStorage.getItem('layali-pre-skip') === '1'; } catch (e) {}
    if (skip || reduce) { pre.classList.add('is-gone'); document.documentElement.classList.add('pre-seen'); startIntro(); return; }
    const t0 = performance.now();
    const finish = () => {
      pre.classList.add('is-done');
      setTimeout(startIntro, 250);
      setTimeout(() => pre.classList.add('is-gone'), 950);
    };
    const fonts = (document.fonts && document.fonts.ready) || Promise.resolve();
    Promise.race([fonts, new Promise(r => setTimeout(r, 1600))]).then(() => setTimeout(finish, Math.max(0, 1150 - (performance.now() - t0))));
  }

  let introStarted = false;
  function startIntro() {
    if (introStarted) return; introStarted = true;
    document.documentElement.classList.add('intro-go');
    document.dispatchEvent(new CustomEvent('layali:intro'));
  }

  /* ---------- reveal on scroll ---------- */
  let revealIO;
  function reveal(scope = document) {
    const els = $$('[data-reveal]:not(.is-in):not(.look), .pcard:not(.is-in)', scope);
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
    revealIO = revealIO || new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    els.forEach(e => revealIO.observe(e));
  }

  /* ---------- night skies: pre-rendered star tiles (CSS), a few sparkles on large skies only ---------- */
  function stars(scope = document) {
    const skies = $$('[data-stars]:not(.sky-ready)', scope); if (!skies.length) return;
    skies.forEach(el => {
      el.classList.add('sky', 'sky-ready');
      const dens = Math.min(1.6, Math.max(.5, (+el.dataset.stars || 100) / 140));
      const sz = v => Math.round(v / dens) + 'px';
      let tw = '';
      const big = el.offsetWidth > 560 && !reduce;
      const n = big ? (fine ? 9 : 5) : 0;
      for (let i = 0; i < n; i++) tw += `<i class="sky__tw" style="left:${(Math.random() * 96 + 2).toFixed(1)}%;top:${(Math.random() * 70 + 2).toFixed(1)}%;width:${(8 + Math.random() * 10).toFixed(0)}px;height:${(8 + Math.random() * 10).toFixed(0)}px;animation-duration:${(2.6 + Math.random() * 3).toFixed(1)}s;animation-delay:-${(Math.random() * 4).toFixed(1)}s"></i>`;
      el.innerHTML = `<i class="sky__l" style="background-size:${sz(420)},${sz(520)},${sz(360)}"></i>${tw}`;
      if (big && el.hasAttribute('data-shooting')) {
        const m = document.createElement('i'); m.className = 'sky__m';
        m.style.cssText = `left:${60 + Math.random() * 30}%;top:${8 + Math.random() * 20}%;--md:${11 + Math.random() * 6}s;--mdl:${2 + Math.random() * 3}s`;
        el.appendChild(m);
      }
    });
  }

  /* ---------- header ---------- */
  function header() {
    const h = $('[data-header]'); if (!h) return;
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      h.classList.toggle('is-scrolled', y > 30);
      h.classList.toggle('is-hidden', y > 400 && y > last + 4 && !document.querySelector('.has-sub:hover'));
      if (y < last - 4 || y < 400) h.classList.remove('is-hidden');
      last = y;
    };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

    const menu = $('#MobileMenu');
    const openBtn = $('[data-open-menu]');
    const setMenu = open => {
      if (!menu) return;
      menu.classList.toggle('is-open', open); menu.setAttribute('aria-hidden', String(!open));
      openBtn && openBtn.setAttribute('aria-expanded', String(open));
      document.documentElement.style.overflow = open ? 'hidden' : '';
    };
    openBtn && openBtn.addEventListener('click', () => setMenu(true));
    $$('[data-close-menu], .mmenu__nav a').forEach(b => b.addEventListener('click', () => setMenu(false)));

    // search overlay
    const so = $('#SearchOverlay');
    const setSearch = open => {
      if (!so) return;
      so.classList.toggle('is-open', open); so.setAttribute('aria-hidden', String(!open));
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => $('#SearchInput').focus(), 300);
    };
    $$('[data-open-search]').forEach(b => b.addEventListener('click', () => setSearch(true)));
    $$('[data-close-search]').forEach(b => b.addEventListener('click', () => setSearch(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { setSearch(false); setMenu(false); $$('.drawer.is-open').forEach(closeDrawer); } });

    // predictive search
    const input = $('[data-predictive]'); const out = $('[data-predictive-results]');
    if (input && out) {
      let t;
      input.addEventListener('input', () => {
        clearTimeout(t);
        const q = input.value.trim();
        if (q.length < 2) { out.innerHTML = ''; return; }
        t = setTimeout(async () => {
          try {
            const r = await fetch(`${R.predictive}.json?q=${encodeURIComponent(q)}&resources[type]=product&resources[limit]=8`);
            const d = await r.json();
            const ps = (d.resources && d.resources.results && d.resources.results.products) || [];
            out.innerHTML = ps.map((p, i) => `<a class="sres" href="${p.url}" style="animation-delay:${i * 50}ms"><span class="sres__img">${p.image ? `<img src="${p.image}" alt="" loading="lazy">` : ''}</span><b>${p.title}</b><span>${p.price ? money(Math.round(parseFloat(p.price) * 100)) : ''}</span></a>`).join('');
          } catch (e) {}
        }, 250);
      });
    }
  }

  /* ---------- drawers ---------- */
  let lastFocus;
  function openDrawer(d) {
    if (!d) return;
    lastFocus = document.activeElement;
    d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    const f = d.querySelector('button, a, input'); f && setTimeout(() => f.focus(), 200);
  }
  function closeDrawer(d) {
    if (!d) return;
    d.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-close-drawer]');
    if (c) closeDrawer(c.closest('.drawer'));
    if (e.target.closest('[data-open-size]')) openDrawer($('#SizeDrawer'));
    if (e.target.closest('[data-open-filters]')) openDrawer($('#FilterDrawer'));
  });

  /* ---------- cart ---------- */
  const cartEls = () => ({ drawer: $('#CartDrawer'), items: $('[data-cart-items]'), total: $('[data-cart-total]'), counts: $$('[data-cart-count]'), bar: $('[data-ship-bar]') });
  async function getCart() { const r = await fetch(`${R.cart}.js`, { headers: { Accept: 'application/json' } }); return r.json(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function renderCart(cart) {
    const el = cartEls();
    el.counts.forEach(c => { c.textContent = cart.item_count; c.hidden = cart.item_count === 0 && c.classList.contains('hdr__count'); c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump'); });
    if (el.total) el.total.textContent = money(cart.total_price);
    if (el.items) {
      if (!cart.items.length) {
        el.items.innerHTML = `<div class="drawer__empty"><svg class="lantern" viewBox="0 0 90 260"><line x1="45" y1="0" x2="45" y2="62" stroke="#c9a063" stroke-width="1.4"/><path d="M24 104 C24 90 34 82 45 82 C56 82 66 90 66 104 Z" fill="#c9a063"/><path d="M22 112 H68 L64 186 H26 Z" fill="#f3b45a" stroke="#5d3013" stroke-width="2.4"/><rect x="20" y="186" width="50" height="9" rx="2" fill="#c9a063"/></svg><p>${esc(S.empty || '')}</p><a class="btn btn--gold" href="${R.root}collections/all">${esc(S.add || '')}</a></div>`;
      } else {
        el.items.innerHTML = cart.items.map((it, i) => `
          <div class="ditem" style="animation-delay:${i * 60}ms">
            <a class="ditem__img" href="${it.url}">${it.image ? `<img src="${it.image + (it.image.includes('?') ? '&' : '?') + 'width=300'}" alt="" loading="lazy">` : ''}</a>
            <div>
              <a class="ditem__title" href="${it.url}">${esc(it.product_title)}</a>
              ${it.variant_title ? `<div class="ditem__var">${esc(it.variant_title)}</div>` : ''}
              <div class="ditem__row">
                <div class="qty qty--sm">
                  <button type="button" data-line-qty="${i + 1}" data-q="${it.quantity - 1}" aria-label="-"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14"/></svg></button>
                  <input type="number" value="${it.quantity}" min="0" data-line-input="${i + 1}" aria-label="qty">
                  <button type="button" data-line-qty="${i + 1}" data-q="${it.quantity + 1}" aria-label="+"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg></button>
                </div>
                <b>${money(it.final_line_price)}</b>
              </div>
              <button type="button" class="ditem__rm" data-line-qty="${i + 1}" data-q="0">${esc(S.remove || 'x')}</button>
            </div>
          </div>`).join('');
      }
    }
    if (el.bar) {
      const th = +L.freeShipping || 0;
      if (!th) { el.bar.hidden = true; }
      else {
        const p = Math.min(100, cart.total_price / th * 100);
        $('[data-ship-fill]', el.bar).style.width = p + '%';
        el.bar.style.setProperty('--p', p + '%');
        const done = cart.total_price >= th;
        el.bar.classList.toggle('is-done', done);
        $('[data-ship-text]', el.bar).innerHTML = done ? esc(S.freeDone || '') : esc(S.freeLeft || '').replace('[amount]', `<b>${money(th - cart.total_price)}</b>`);
      }
    }
  }
  async function refreshCart(open) {
    try { const cart = await getCart(); renderCart(cart); if (open && L.cartType !== 'page') openDrawer($('#CartDrawer')); return cart; } catch (e) {}
  }
  async function addToCart(id, qty = 1, fromEl) {
    const r = await fetch(`${R.cartAdd}.js`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: +id, quantity: +qty }] }) });
    const d = await r.json();
    if (!r.ok) { toast(d.description || d.message || 'Error'); throw d; }
    if (fromEl) burst(fromEl);
    if (L.cartType === 'page') { window.location.href = R.cart; return; }
    document.dispatchEvent(new CustomEvent('layali:cart'));
    await refreshCart(true);
    toast(S.added || '✓');
  }
  L.addToCart = addToCart;
  async function changeLine(line, q) {
    const r = await fetch(`${R.cartChange}.js`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ line: +line, quantity: Math.max(0, +q) }) });
    renderCart(await r.json());
  }
  function cart() {
    if ($('#CartDrawer')) refreshCart(false);
    document.addEventListener('click', async e => {
      const open = e.target.closest('[data-open-cart]');
      if (open && L.cartType !== 'page' && $('#CartDrawer') && !$('[data-cart-page]')) { e.preventDefault(); refreshCart(true); }
      const lq = e.target.closest('[data-line-qty]');
      if (lq) { lq.disabled = true; changeLine(lq.dataset.lineQty, lq.dataset.q); }
      const qa = e.target.closest('[data-quick-add]');
      if (qa) {
        e.preventDefault(); qa.disabled = true;
        try { await addToCart(qa.dataset.quickAdd, 1, qa); } catch (err) {} finally { qa.disabled = false; }
      }
    });
    document.addEventListener('change', e => { const i = e.target.closest('[data-line-input]'); if (i) changeLine(i.dataset.lineInput, i.value); });
  }

  /* ---------- burst ---------- */
  function burst(el) {
    if (reduce || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    const b = document.createElement('div'); b.className = 'burst';
    b.style.left = r.left + r.width / 2 + 'px'; b.style.top = r.top + r.height / 2 + 'px';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, d = 50 + Math.random() * 60;
      const s = document.createElement('i');
      s.innerHTML = STAR;
      s.style.setProperty('--x', Math.cos(a) * d + 'px'); s.style.setProperty('--y', Math.sin(a) * d + 'px');
      s.style.animationDelay = Math.random() * 80 + 'ms';
      if (i % 3 === 0) s.style.color = '#ecd3a0';
      b.appendChild(s);
    }
    document.body.appendChild(b); setTimeout(() => b.remove(), 1200);
  }

  /* ---------- wishlist ---------- */
  function wishlist() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('layali-wish') || '[]'); } catch (e) {}
    const sync = () => $$('[data-wish]').forEach(b => b.classList.toggle('is-on', list.includes(b.dataset.wish)));
    sync();
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-wish]'); if (!b) return;
      const h = b.dataset.wish; const on = !list.includes(h);
      list = on ? [...list, h] : list.filter(x => x !== h);
      try { localStorage.setItem('layali-wish', JSON.stringify(list)); } catch (err) {}
      sync(); if (on) burst(b);
      toast(on ? S.wishAdded : S.wishRemoved);
    });
  }

  /* ---------- product page ---------- */
  function product() {
    const root = $('[data-product]'); if (!root) return;
    const jsonEl = $('[data-product-json]', root);
    let p; try { p = JSON.parse(jsonEl.textContent); } catch (e) { return; }
    const form = $('[data-product-form]', root) || $('#ProductForm');
    const select = $('[data-variant-select]', root);
    const atc = $('[data-atc]', root); const atcLabel = $('[data-atc-label]', root);
    const priceNow = $('[data-price-now]', root); const priceWas = $('[data-price-was]', root);
    const priceBox = $('[data-price]', root);
    const stickyPrice = $('[data-sticky-price]', root);
    const slides = $$('.pdp__slide', root); const thumbs = $$('[data-thumb]', root);

    function show(i) {
      slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
      thumbs.forEach((t, k) => t.classList.toggle('is-active', k === i));
    }
    thumbs.forEach(t => t.addEventListener('click', () => show(+t.dataset.thumb)));
    // swipe on gallery
    const track = $('[data-gallery-track]', root);
    if (track && slides.length > 1) {
      let x0 = null;
      track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend', e => {
        if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) < 40) return;
        const cur = slides.findIndex(s => s.classList.contains('is-active'));
        show((cur + (dx > 0 ? 1 : -1) + slides.length) % slides.length); // RTL: swipe right = next
      });
    }

    const fieldsets = $$('fieldset[data-option]', root);
    function current() {
      const vals = fieldsets.map(fs => { const c = $('input:checked', fs); return c ? c.value : null; });
      return p.variants.find(v => v.options.every((o, i) => o === vals[i]));
    }
    function markAvailability() {
      fieldsets.forEach((fs, idx) => {
        $$('input', fs).forEach(inp => {
          const vals = fieldsets.map(f => { const c = $('input:checked', f); return c ? c.value : null; });
          vals[idx] = inp.value;
          const v = p.variants.find(x => x.options.every((o, i) => o === vals[i]));
          inp.closest('.opt__val').classList.toggle('is-soldout', !v || !v.available);
        });
      });
    }
    function update() {
      const v = current();
      fieldsets.forEach(fs => { const c = $('input:checked', fs); const out = $('[data-option-value]', fs); if (c && out) out.textContent = c.value; });
      markAvailability();
      if (!v) { atc.disabled = true; atcLabel.textContent = S.unavailable; return; }
      select.value = v.id;
      atc.disabled = !v.available;
      atcLabel.textContent = v.available ? S.add : S.soldOut;
      if (priceNow) priceNow.textContent = money(v.price);
      if (stickyPrice) stickyPrice.textContent = money(v.price);
      if (priceWas) { const sale = v.compare_at_price > v.price; priceWas.hidden = !sale; priceWas.textContent = sale ? money(v.compare_at_price) : ''; priceBox && priceBox.classList.toggle('price--sale', sale); }
      if (v.featured_media) { const i = slides.findIndex(s => s.dataset.mediaId == v.featured_media.id); if (i > -1) show(i); }
      if (window.history.replaceState) { const u = new URL(location.href); u.searchParams.set('variant', v.id); history.replaceState({}, '', u); }
    }
    fieldsets.forEach(fs => fs.addEventListener('change', update));
    if (fieldsets.length) markAvailability();

    $$('[data-qty]', root).forEach(b => b.addEventListener('click', () => {
      const i = $('input[name="quantity"]', root); i.value = Math.max(1, (+i.value || 1) + +b.dataset.qty);
    }));

    form && form.addEventListener('submit', async e => {
      if (L.cartType === 'page') return;
      e.preventDefault();
      atc.disabled = true; const prev = atcLabel.textContent; atcLabel.textContent = S.adding;
      try {
        await addToCart(select.value, $('input[name="quantity"]', root).value, atc);
        atc.classList.remove('is-added'); void atc.offsetWidth; atc.classList.add('is-added');
      } catch (err) {} finally { atc.disabled = false; atcLabel.textContent = prev; }
    });

    const sticky = $('[data-sticky-atc]', root);
    if (sticky && atc && 'IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => sticky.classList.toggle('is-on', !en.isIntersecting && en.boundingClientRect.top < 0)).observe(atc);
      $('[data-sticky-buy]', sticky).addEventListener('click', () => form.requestSubmit ? form.requestSubmit() : form.submit());
    }
  }

  /* ---------- recommendations ---------- */
  function recs() {
    $$('[data-recs]').forEach(async el => {
      if (el.querySelector('.pcard')) return;
      try {
        const r = await fetch(el.dataset.url); const html = await r.text();
        const d = new DOMParser().parseFromString(html, 'text/html');
        const inner = d.querySelector('[data-recs]');
        if (inner && inner.querySelector('.pcard')) { el.innerHTML = inner.innerHTML; reveal(); wishlistSync(); }
      } catch (e) {}
    });
  }
  function wishlistSync() { let list = []; try { list = JSON.parse(localStorage.getItem('layali-wish') || '[]'); } catch (e) {} $$('[data-wish]').forEach(b => b.classList.toggle('is-on', list.includes(b.dataset.wish))); }

  /* ---------- collection sort ---------- */
  function collection() {
    const s = $('[data-sort]'); if (!s) return;
    s.addEventListener('change', () => { const u = new URL(location.href); u.searchParams.set('sort_by', s.value); location.href = u.toString(); });
  }

  /* ---------- size finder ---------- */
  function sizes() {
    $$('[data-sizes]').forEach(sec => {
      const chips = $$('[data-size-chip]', sec); if (!chips.length) return;
      const fig = $('[data-size-fig]', sec); const bubble = $('[data-size-bubble]', sec);
      const set = (sel, v) => { const e = $(sel, sec); if (e) e.textContent = v; };
      chips.forEach((c, i) => c.addEventListener('click', () => {
        chips.forEach(x => x.classList.toggle('is-on', x === c));
        const k = i / Math.max(1, chips.length - 1);
        const bw = .9 + k * .42;
        fig.style.setProperty('--bw', bw.toFixed(3));
        fig.style.setProperty('--ad', ((bw - 1) * 24).toFixed(2) + '%');
        fig.style.setProperty('--fs', (.95 + k * .08).toFixed(3));
        sec.style.setProperty('--mark', (60 - i * (40 / Math.max(1, chips.length - 1))) + '%');
        $('[data-size-mark]', sec).style.top = (60 - i * (40 / Math.max(1, chips.length - 1))) + '%';
        set('[data-size-big]', c.dataset.size); set('[data-size-fits]', c.dataset.fits); set('[data-size-bust]', c.dataset.bust); set('[data-size-length]', c.dataset.length);
        const rb = $('[data-row="bust"]', sec), rl = $('[data-row="length"]', sec); if (rb) rb.hidden = !c.dataset.bust; if (rl) rl.hidden = !c.dataset.length;
        bubble.textContent = c.dataset.size; bubble.classList.remove('is-pop'); void bubble.offsetWidth; bubble.classList.add('is-pop');
        const ch = $('[data-char]', sec); if (ch && L.react) L.react(ch, 'cheer');
      }));
    });
  }

  /* ---------- testimonials slider ---------- */
  function sliders() {
    $$('[data-slider]').forEach(sl => {
      const track = $('[data-slider-track]', sl); if (!track) return;
      const items = Array.from(track.children); const dots = $('[data-slider-dots]', sl);
      if (dots) dots.innerHTML = items.map((_, i) => `<button type="button" aria-label="${i + 1}"></button>`).join('');
      const dbtn = dots ? Array.from(dots.children) : [];
      const go = i => { const it = items[(i + items.length) % items.length]; if (it) track.scrollTo({ left: it.offsetLeft - (track.clientWidth - it.clientWidth) / 2, behavior: 'smooth' }); };
      const cur = () => { const mid = track.scrollLeft + track.clientWidth / 2; let best = 0, bd = 1e9; items.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.clientWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }); return best; };
      const mark = () => { const c = cur(); dbtn.forEach((b, i) => b.classList.toggle('is-on', i === c)); };
      dbtn.forEach((b, i) => b.addEventListener('click', () => go(i)));
      const prev = $('[data-slider-prev]', sl), next = $('[data-slider-next]', sl);
      prev && prev.addEventListener('click', () => go(cur() - 1));
      next && next.addEventListener('click', () => go(cur() + 1));
      track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); mark();
      let auto = !reduce && setInterval(() => { if (!sl.matches(':hover')) go(cur() + 1); }, 5200);
      track.addEventListener('pointerdown', () => { clearInterval(auto); auto = null; }, { once: true });
    });
  }

  /* ---------- video ---------- */
  function videos() {
    $$('.vid').forEach(sec => {
      const v = $('video', sec); const btn = $('[data-video-toggle]', sec); if (!btn) return;
      if (!v) { btn.hidden = true; return; }
      v.muted = true; v.playsInline = true;
      const ico = p => btn.innerHTML = p ? '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 5v14M16 5v14"/></svg>' : '<svg class="icon" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>';
      btn.addEventListener('click', () => { v.paused ? v.play() : v.pause(); });
      v.addEventListener('play', () => ico(true)); v.addEventListener('pause', () => ico(false));
      if ('IntersectionObserver' in window && !reduce) new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: .4 }).observe(v);
    });
  }

  /* ---------- scroll FX: layout is measured once (and on resize); scroll only writes transforms ---------- */
  function scrollFx() {
    const par = $$('[data-parallax]').map(el => ({ el, sp: parseFloat(el.dataset.parallax) || .1, top: 0, h: 0 }));
    const quotes = $$('[data-scrub-words]').map(q => {
      const words = q.textContent.trim().split(/\s+/);
      q.innerHTML = words.map(w => `<span class="sw">${w}</span>`).join(' ');
      return { q, ws: Array.from(q.children), top: 0, h: 0, lit: -1 };
    });
    const stories = $$('[data-story]').map(el => ({ el, top: 0, h: 0, last: -1 }));
    const vine = $('#Vine');
    let vh = innerHeight, maxScroll = 1, lut = [], leaves = [], vPath, fly, vineLen = 0;

    function measure() {
      vh = innerHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const y = scrollY;
      par.forEach(p => { p.el.style.transform = ''; const r = p.el.getBoundingClientRect(); p.top = r.top + y; p.h = r.height; });
      quotes.forEach(o => { const r = o.q.getBoundingClientRect(); o.top = r.top + y; o.h = r.height; });
      stories.forEach(o => { const r = o.el.getBoundingClientRect(); o.top = r.top + y; o.h = r.height; });
      buildVine();
    }
    function buildVine() {
      if (!vine) return;
      const svg = $('.vine__svg', vine); vPath = $('.vine__path', vine); const track = $('.vine__track', vine); fly = $('.vine__firefly', vine); const box = $('.vine__leaves', vine);
      const w = vine.clientWidth, h = vine.clientHeight; if (!h) return;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const cx = w * .5, amp = w * .28, seg = 160;
      let d = `M${cx} -10`;
      for (let y = 0; y < h + seg; y += seg) d += ` C${cx + amp} ${y + seg * .33} ${cx - amp} ${y + seg * .66} ${cx} ${y + seg}`;
      vPath.setAttribute('d', d); track.setAttribute('d', d);
      vineLen = vPath.getTotalLength();
      vPath.style.strokeDasharray = vineLen;
      lut = []; for (let i = 0; i <= 200; i++) { const pt = vPath.getPointAtLength(vineLen * i / 200); lut.push([pt.x, pt.y]); }
      box.innerHTML = ''; leaves = [];
      const n = Math.floor(h / 70);
      for (let i = 1; i <= n; i++) {
        const f = i / (n + 1), k = Math.round(f * 200), a = lut[k], b = lut[Math.min(200, k + 1)];
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + (i % 2 ? -50 : 50);
        const el = document.createElement('span'); el.className = 'vine__leaf';
        el.style.cssText = `left:${a[0]}px;top:${a[1]}px;--r:${ang}deg`;
        el.innerHTML = '<svg viewBox="0 0 16 9"><path d="M1 4.5 C5 -.5 12 -.5 15 4.5 C12 9.5 5 9.5 1 4.5 Z" fill="none" stroke="#c9a063" stroke-width="1"/><path d="M1 4.5 H13" stroke="#c9a063" stroke-width=".7"/></svg>';
        box.appendChild(el); leaves.push({ el, f, on: false });
      }
    }
    let ticking = false;
    function tick() {
      ticking = false;
      const y = scrollY;
      if (!reduce) for (const p of par) {
        const c = p.top - y + p.h / 2 - vh / 2;
        if (c > -vh * 1.5 && c < vh * 1.5) p.el.style.transform = `translate3d(0, ${(c * p.sp).toFixed(1)}px, 0)`;
      }
      for (const o of quotes) {
        const top = o.top - y; if (top > vh || top + o.h < 0) continue;
        const p = Math.min(1, Math.max(0, (vh * .85 - top) / (o.h + vh * .35)));
        const lit = Math.round(p * o.ws.length);
        if (lit !== o.lit) { o.ws.forEach((w, i) => w.classList.toggle('is-lit', i < lit)); o.lit = lit; }
      }
      for (const o of stories) {
        const top = o.top - y; const p = Math.min(1, Math.max(0, (vh - top) / (o.h + vh * .2)));
        const r = Math.round(p * 100) / 100; if (r !== o.last) { o.el.style.setProperty('--grow', r); o.last = r; }
      }
      if (vine && vineLen) {
        const p = Math.min(1, y / maxScroll);
        vPath.style.strokeDashoffset = vineLen * (1 - p);
        const k = p * 200, i = Math.floor(k), f = k - i, a = lut[i], b = lut[Math.min(200, i + 1)];
        fly.style.transform = `translate3d(${a[0] + (b[0] - a[0]) * f}px, ${a[1] + (b[1] - a[1]) * f}px, 0)`;
        for (const l of leaves) { const on = l.f <= p; if (on !== l.on) { l.el.classList.toggle('is-on', on); l.on = on; } }
      }
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
    let rt; const re = () => { clearTimeout(rt); rt = setTimeout(() => { measure(); tick(); }, 150); };
    addEventListener('resize', re);
    addEventListener('load', re);
    if (document.fonts) document.fonts.ready.then(re);
    if ('ResizeObserver' in window) new ResizeObserver(re).observe(document.body);
    measure(); tick();
  }

  /* ---------- hero depth (pointer) ---------- */
  function heroDepth() {
    const hero = $('[data-hero]'); if (!hero || !fine || reduce) return;
    const layers = $$('[data-depth]', hero);
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    function loop() {
      x += (tx - x) * .08; y += (ty - y) * .08;
      layers.forEach(l => { const d = parseFloat(l.dataset.depth) || 0; l.style.transform = `translate3d(${(x * d * 200).toFixed(1)}px, ${(y * d * 120).toFixed(1)}px, 0)`; });
      raf = (Math.abs(tx - x) > .002 || Math.abs(ty - y) > .002) ? requestAnimationFrame(loop) : 0;
    }
    const next = $('[data-scroll-next]', hero);
    next && next.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: hero.offsetTop + hero.offsetHeight - 60, behavior: 'smooth' }); });
  }

  /* ---------- cursor: dot + ring + pooled sparkles; loops only while moving ---------- */
  function cursor() {
    const c = $('.cursor'); if (!c || !fine || reduce) return;
    const dot = $('.cursor__dot', c), ring = $('.cursor__ring', c);
    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0, lastSpark = 0, si = 0;
    const pool = Array.from({ length: 10 }, () => { const s = document.createElement('span'); s.className = 'spark'; s.innerHTML = STAR; s.style.display = 'none'; document.body.appendChild(s); return s; });
    const loop = () => {
      rx += (mx - rx) * .2; ry += (my - ry) * .2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = (Math.abs(mx - rx) > .3 || Math.abs(my - ry) > .3) ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (!raf) raf = requestAnimationFrame(loop);
      const now = performance.now();
      if (now - lastSpark > 90 && Math.abs(e.movementX) + Math.abs(e.movementY) > 8) {
        lastSpark = now; const s = pool[si++ % pool.length];
        s.style.display = 'none'; void s.offsetWidth;
        s.style.cssText = `left:${mx - 5 + (Math.random() * 10 - 5)}px;top:${my - 5}px;${Math.random() < .4 ? 'color:#c9a063' : ''}`;
      }
    }, { passive: true });
    document.addEventListener('pointerover', e => c.classList.toggle('is-hover', !!e.target.closest('a, button, label, input, select, [data-char]')), { passive: true });
    document.addEventListener('pointerdown', () => c.classList.add('is-down'));
    document.addEventListener('pointerup', () => c.classList.remove('is-down'));
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate3d(${(e.clientX - r.left - r.width / 2) * .2}px, ${(e.clientY - r.top - r.height / 2) * .28}px, 0)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- living characters ---------- */
  function characters() {
    const HEART = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/></svg>';
    const list = $$('[data-char]').map(el => ({
      el, rig: $('.lf__rig', el), fx: $('.lf__fx', el), depth: el.classList.contains('lf--3d') && fine,
      head: $('.lf__head', el), pupils: $$('.lf__pupil', el),
      visible: false, base: 'idle', busy: 0, nextBlink: performance.now() + 1500 + Math.random() * 3000, greeted: false,
      bubble: el.parentElement && el.parentElement.querySelector('[data-bubble]')
    }));
    if (!list.length) return;
    const byEl = new Map(list.map(c => [c.el, c]));
    const visible = () => list.filter(c => c.visible);

    function mood(c, m, ms) {
      clearTimeout(c.moodT);
      c.el.dataset.mood = m;
      if (c.head) { if (m === 'sleep') c.head.style.rotate = '7deg'; else if (m === 'laugh') c.head.style.rotate = '-6deg'; }
      if (ms) { c.busy = performance.now() + ms; c.moodT = setTimeout(() => { c.el.dataset.mood = c.base; c.busy = 0; }, ms); }
    }
    function cls(c, name, ms) { c.el.classList.remove(name); void c.el.offsetWidth; c.el.classList.add(name); clearTimeout(c['t' + name]); c['t' + name] = setTimeout(() => c.el.classList.remove(name), ms); }
    function hearts(c, n = 6) {
      if (reduce || !c.fx) return;
      for (let i = 0; i < n; i++) {
        const h = document.createElement('i'); if (i % 3 === 2) h.className = 'star';
        h.innerHTML = i % 3 === 2 ? STAR : HEART;
        const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, d = 50 + Math.random() * 70;
        h.style.cssText = `--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--r:${((Math.random() - .5) * 60).toFixed(0)}deg;animation-delay:${i * 60}ms`;
        c.fx.appendChild(h); setTimeout(() => h.remove(), 1500 + i * 60);
      }
    }
    let bubbleT;
    function say(c, text, ms = 3200) {
      if (!c.bubble || !text) return;
      c.bubble.textContent = text; c.bubble.classList.add('is-on');
      clearTimeout(bubbleT); bubbleT = setTimeout(() => c.bubble.classList.remove('is-on'), ms);
    }
    const lines = (c) => (c.bubble && c.bubble.dataset.lines ? c.bubble.dataset.lines.split(/\n+/).map(t => t.trim()).filter(Boolean) : []);
    const cheers = ['اختيار يجنن ✦', 'ذوقك حلو أوي!', 'هتبقي قمر فيها', 'يا سلام على الشياكة'];

    function react(c, kind) {
      if (typeof c === 'object' && c.nodeType) c = byEl.get(c);
      if (!c) return;
      if (kind === 'laugh') { mood(c, 'laugh', 1500); cls(c, 'is-laugh', 1100); cls(c, 'is-hop', 750); hearts(c, 7); }
      else if (kind === 'cheer') { mood(c, 'happy', 1800); cls(c, 'is-cheer', 1500); cls(c, 'is-hop', 750); hearts(c, 6); }
      else if (kind === 'wave') { mood(c, 'happy', 2600); cls(c, 'is-wave', 2600); }
      else if (kind === 'hello') { mood(c, 'happy', 1300); cls(c, 'is-hop', 750); hearts(c, 3); }
      else if (kind === 'wow') { mood(c, 'wow', 700); }
      else if (kind === 'spin') spin(c);
    }
    // catwalk turn: she spins once so the shopper sees the whole outfit, front and back
    function spin(c) {
      if (reduce || c.spinning) return;
      c.spinning = true; mood(c, 'happy', 1900);
      clearTimeout(c.t3d); c.rig.style.transform = ''; c.el.classList.remove('is-3d');
      cls(c, 'is-spin', 1800);
      setTimeout(() => c.el.classList.add('is-back'), 430);
      setTimeout(() => c.el.classList.remove('is-back'), 1330);
      setTimeout(() => { c.spinning = false; hearts(c, 4); }, 1800);
    }
    L.react = react;

    // visibility: only on-screen characters think
    const io = new IntersectionObserver(es => es.forEach(e => {
      const c = byEl.get(e.target); c.visible = e.isIntersecting;
      if (c.visible && !c.greeted && !c.bubble) { c.greeted = true; setTimeout(() => c.visible && react(c, 'spin'), 500 + Math.random() * 600); }
    }), { threshold: .35 });
    list.forEach(c => io.observe(c.el));

    // blinking (one shared timer)
    setInterval(() => {
      const now = performance.now();
      for (const c of list) {
        if (!c.visible || now < c.nextBlink) continue;
        const m = c.el.dataset.mood;
        c.nextBlink = now + 2200 + Math.random() * 4200;
        if (m === 'idle' || m === 'wow') { cls(c, 'is-blink', 140); if (Math.random() < .2) setTimeout(() => cls(c, 'is-blink', 140), 260); }
      }
    }, 200);

    // eyes, head and body follow the pointer
    let px = innerWidth / 2, py = innerHeight / 3, raf = 0;
    const look = () => {
      raf = 0;
      for (const c of list) {
        if (!c.visible) continue;
        const r = c.el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height * .14;
        const dx = Math.max(-1, Math.min(1, (px - cx) / 420)), dy = Math.max(-1, Math.min(1, (py - cy) / 360));
        const pt = `translate(${(dx * 2.4).toFixed(1)}px, ${(dy * 1.6).toFixed(1)}px)`;
        if (pt !== c.lastPt) { c.lastPt = pt; c.pupils.forEach(p => { p.style.transform = pt; }); }
        if (c.head && c.el.dataset.mood !== 'sleep') { c.head.style.rotate = (dx * 4).toFixed(1) + 'deg'; c.head.style.translate = `${(dx * 3).toFixed(1)}px ${(dy * 2).toFixed(1)}px`; }
        if (c.depth && !c.spinning) {
          c.el.classList.add('is-3d');
          c.rig.style.transform = `rotateX(${(-dy * 5).toFixed(1)}deg) rotateY(${(dx * 11).toFixed(1)}deg)`;
          clearTimeout(c.t3d); c.t3d = setTimeout(() => { c.rig.style.transform = ''; setTimeout(() => c.el.classList.remove('is-3d'), 520); }, 1600);
        }
      }
    };
    const point = (x, y) => { px = x; py = y; if (!raf) raf = requestAnimationFrame(look); };
    addEventListener('pointermove', e => point(e.clientX, e.clientY), { passive: true });
    // touch screens: look toward the scroll direction
    let lastY = scrollY, lastDir = 0;
    addEventListener('scroll', () => {
      if (fine) return; const d = scrollY - lastY; lastY = scrollY; const dir = d > 0 ? 1 : -1;
      if (dir !== lastDir) { lastDir = dir; point(innerWidth / 2, dir > 0 ? innerHeight * 1.2 : -innerHeight * .4); }
    }, { passive: true });

    // hover = happy, tap/click = laugh
    list.forEach(c => {
      c.el.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; c.base = 'happy'; if (!c.busy) mood(c, 'happy'); });
      c.el.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; c.base = 'idle'; if (!c.busy) mood(c, 'idle'); });
      c.el.addEventListener('click', () => { react(c, c.spinning ? 'laugh' : 'spin'); const l = lines(c); say(c, l[Math.floor(Math.random() * l.length)]); });
    });
    // product cards with a character smile when the card is hovered
    $$('.pcard').forEach(card => { const ch = $('[data-char]', card); if (!ch) return; const c = byEl.get(ch);
      card.addEventListener('pointerenter', () => { c.base = 'happy'; if (!c.busy) mood(c, 'happy'); });
      card.addEventListener('pointerleave', () => { c.base = 'idle'; if (!c.busy) mood(c, 'idle'); }); });

    // runway: every few seconds one on-screen model turns to show her outfit
    setInterval(() => {
      if (document.hidden || sleeping) return;
      const v = visible().filter(c => !c.busy && !c.spinning); if (!v.length) return;
      react(v[Math.floor(Math.random() * v.length)], 'spin');
    }, 6500);
    // product page: the "on the model" slide turns when it is shown
    $$('.pdp__thumb--model').forEach(t => t.addEventListener('click', () => { const ch = $('.pdp__slide--model [data-char]'); ch && setTimeout(() => react(ch, 'spin'), 350); }));

    // the shop reacts to the shopper
    document.addEventListener('layali:cart', () => {
      visible().forEach((c, i) => setTimeout(() => react(c, 'cheer'), i * 120));
      const g = list.find(c => c.bubble); if (g) say(g, cheers[Math.floor(Math.random() * cheers.length)]);
    });

    // greeter: waves hello after the intro, then chats now and then
    const g = list.find(c => c.bubble);
    if (g) {
      let i = 0;
      const greet = () => { const l = lines(g); if (!l.length) return; react(g, 'wave'); say(g, l[0], 3600); i = 1; };
      document.addEventListener('layali:intro', () => setTimeout(greet, 1700), { once: true });
      if (introStarted) setTimeout(greet, 1700);
      setInterval(() => {
        if (!g.visible || g.busy || document.hidden || sleeping) return;
        const l = lines(g); if (!l.length) return;
        say(g, l[i++ % l.length]); react(g, i % 3 ? 'hello' : 'wave');
      }, 9000);
    }

    // doze off when the shopper goes quiet, wake up surprised
    let sleeping = false, idleT;
    const wake = () => {
      clearTimeout(idleT); idleT = setTimeout(() => { sleeping = true; visible().forEach(c => { c.base = 'sleep'; mood(c, 'sleep'); }); }, 22000);
      if (!sleeping) return; sleeping = false;
      list.forEach(c => { c.base = 'idle'; if (c.visible) { mood(c, 'wow', 600); setTimeout(() => react(c, 'hello'), 650); } else mood(c, 'idle'); });
    };
    ['pointermove', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, wake, { passive: true }));
    wake();
  }

  /* ---------- 3D runway: the WebGL model loads only when it is about to be seen ---------- */
  function model3d() {
    const els = $$('[data-3d]'); if (!els.length) return;
    let p = null;
    const load = src => p || (p = new Promise((res, rej) => { if (window.Layali3D) return res(); const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s); }));
    const start = el => {
      if (el.dataset.started) return; el.dataset.started = '1'; el.classList.add('is-loading');
      load(el.dataset.src).then(() => { const api = window.Layali3D.mount(el, el.dataset.look); el.classList.remove('is-loading'); if (!api) el.classList.add('no-3d'); }).catch(() => el.classList.remove('is-loading'));
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } }), { rootMargin: '250px' });
    els.forEach(el => {
      const slide = el.closest('.pdp__slide--model');
      if (slide) { const go = () => slide.classList.contains('is-active') && start(el); new MutationObserver(go).observe(slide, { attributes: true, attributeFilter: ['class'] }); go(); }
      else io.observe(el);
    });
    $$('[data-runway]').forEach(sec => {
      const st = $('[data-3d]', sec), chips = $$('.runway__chip', sec);
      const put = (k, v) => { const n = $('[data-r-' + k + ']', sec); if (!n) return; if (k === 'url') n.href = v; else n.textContent = v; };
      chips.forEach(ch => ch.addEventListener('click', () => {
        chips.forEach(c => { c.classList.toggle('is-on', c === ch); c.setAttribute('aria-selected', c === ch); });
        st.dataset.look = ch.dataset.look;
        if (st.__l3d) { st.__l3d.set(ch.dataset.look); st.__l3d.spin(); }
        put('title', ch.dataset.title); put('price', ch.dataset.price); put('compare', ch.dataset.compare); put('url', ch.dataset.url);
      }));
    });
  }

  /* ---------- lookbook windows: closed until you reach them, each opens as you swipe onto it ---------- */
  function lookDoors(scope = document) {
    $$('.looks__row', scope).forEach(row => {
      const looks = $$('.look', row); if (!looks.length) return;
      if (!('IntersectionObserver' in window)) { looks.forEach(l => l.classList.add('is-in')); return; }
      const ratio = new Map(looks.map(l => [l, 0]));
      let rowSeen = false, swipe = false, io, vio;
      const apply = () => looks.forEach(l => {
        const r = ratio.get(l), open = l.classList.contains('is-in');
        if (rowSeen && r >= .6 && !open) {
          l.classList.add('is-in');
          const ch = $('[data-char]', l); ch && L.react && setTimeout(() => L.react(ch, 'spin'), 900);
        } else if (open && (!rowSeen || (swipe && r < .2))) l.classList.remove('is-in');
      });
      const setup = () => {
        io && io.disconnect();
        swipe = row.scrollWidth > row.clientWidth + 4;
        row.classList.toggle('is-swipe', swipe);
        io = new IntersectionObserver(es => { es.forEach(e => ratio.set(e.target, e.intersectionRatio)); apply(); },
          { root: swipe ? row : null, threshold: [0, .2, .6, .8, 1] });
        looks.forEach(l => io.observe(l));
      };
      vio = new IntersectionObserver(([e]) => { rowSeen = e.intersectionRatio >= .45; apply(); }, { threshold: [0, .45, .7] });
      vio.observe(row);
      setup();
      let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 250); });
    });
  }

  /* ---------- WhatsApp button steps aside while scrolling down ---------- */
  function fabAway() {
    const f = $('.fab'); if (!f) return;
    let last = scrollY, t;
    addEventListener('scroll', () => {
      const y = scrollY; if (Math.abs(y - last) < 6) return;
      f.classList.toggle('is-away', y > last && y > 200); last = y;
      clearTimeout(t); t = setTimeout(() => f.classList.remove('is-away'), 900);
    }, { passive: true });
  }

  /* ---------- pause every animation in sections that are off-screen ---------- */
  function pauseOffscreen() {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '150px 0px' });
    $$('.shopify-section, .vine, .search-ov').forEach(s => io.observe(s));
  }

  /* ---------- customer login toggle ---------- */
  function account() {
    const l = $('[data-login]'), r = $('[data-recover]'); if (!l || !r) return;
    const sw = show => { l.hidden = show; r.hidden = !show; };
    $$('[data-show-recover]').forEach(b => b.addEventListener('click', () => sw(true)));
    $$('[data-show-login]').forEach(b => b.addEventListener('click', () => sw(false)));
    if (location.hash === '#recover') sw(true);
    $$('select[data-default]').forEach(s => { if (s.dataset.default) s.value = s.dataset.default; });
  }

  /* ---------- theme editor support ---------- */
  document.addEventListener('shopify:section:load', e => { reveal(e.target); lookDoors(e.target); stars(e.target); sizes(); sliders(); videos(); wishlistSync(); startIntro(); });

  function init() {
    preloader();
    if (!$('#Preloader')) startIntro();
    stars(); reveal(); header(); cart(); wishlist(); product(); recs(); collection(); sizes(); sliders(); videos(); characters(); scrollFx(); heroDepth(); cursor(); account(); pauseOffscreen(); fabAway(); lookDoors(); model3d();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
