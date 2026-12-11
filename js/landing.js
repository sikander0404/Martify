/* landing.js – cinematic home page: intro, hero, scroll-driven sequence, horizontal rail, parallax, counters */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = id => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pad = n => String(n).padStart(2, '0');

  /* ---------- data: fashion first ---------- */
  const ALL = DB.get('products');
  const FASH = ['Clothes', 'Shoes', 'Accessories', 'Bags'];
  let fashion = ALL.filter(p => FASH.includes(catName(p.category)));
  if (fashion.length < 6) fashion = ALL;
  const order = { Clothes: 0, Shoes: 1, Accessories: 2, Bags: 3 };
  fashion = fashion.slice().sort((a, b) => (order[catName(a.category)] ?? 9) - (order[catName(b.category)] ?? 9));
  const seq = fashion.slice(0, 6);
  const arrivals = fashion.slice(0, 8);
  const price = p => money(salePrice(p));

  /* counters that read real store data */
  const cn = document.querySelectorAll('[data-count]');
  if (cn[0]) cn[0].dataset.count = ALL.length;
  if (cn[1]) cn[1].dataset.count = DB.get('categories').length;
  $('tProducts').textContent = String(ALL.length).padStart(3, '0');

  /* ---------- intro ---------- */
  const intro = $('intro');
  function start() { intro.classList.add('out'); document.body.classList.add('ready'); }
  if (reduce || sessionStorage.getItem('introSeen')) { intro.remove(); document.body.classList.add('ready'); }
  else {
    const t0 = performance.now(), dur = 1500;
    (function tick(t) {
      const k = clamp((t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      $('introN').textContent = String(Math.round(e * 100)).padStart(3, '0');
      $('introBar').style.width = e * 100 + '%';
      if (k < 1) requestAnimationFrame(tick); else { sessionStorage.setItem('introSeen', 1); setTimeout(start, 150); }
    })(t0);
  }

  /* ---------- marquee ---------- */
  const words = ['New collection', 'Clothes', 'Shoes', 'Bags', 'Accessories', 'Wear the future'];
  $('mq').innerHTML = words.concat(words).concat(words).map(w => `<span>${w}</span>`).join('');
  const mq = $('mq');

  /* ---------- statement words ---------- */
  const st = $('statement');
  st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  const stWords = [...st.querySelectorAll('.w')];

  /* ---------- drop countdown (next Friday 20:00 local) ---------- */
  const dropAt = (() => { const d = new Date(); d.setHours(20, 0, 0, 0); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7)); if (d < new Date()) d.setDate(d.getDate() + 7); return d; })();
  const dropEl = $('drop');
  const drop = () => { let s = Math.max(0, Math.floor((dropAt - Date.now()) / 1000)); const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; dropEl.textContent = `${pad(d)}:${pad(h)}:${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  drop(); setInterval(drop, 1000);

  /* ---------- pinned sequence ---------- */
  const seqEl = $('sequence'), stage = $('seqStage'), info = $('seqInfo');
  stage.innerHTML = seq.map(p => `<div class="seq-layer"><img src="${esc(IMG(p.image))}" alt="${esc(p.title)}" onerror="fbImg(this)"></div>`).join('');
  info.innerHTML = seq.map((p, i) => `<div class="seq-item"><div class="mono cat">${pad(i + 1)} &mdash; ${esc(catName(p.category))}</div><h3>${esc(p.title)}</h3><p>${esc(p.description || '')}</p>
    <div class="pr">${price(p)}${discOf(p) ? `<s>${money(p.price)}</s>` : ''}</div><a href="shop.html" class="btn-x ghost">Shop now <i class="bi bi-arrow-up-right"></i></a></div>`).join('');
  $('seqTicks').innerHTML = seq.map(() => '<i></i>').join('');
  const layers = [...stage.children], items = [...info.children];
  const N = seq.length;

  /* ---------- horizontal rail ---------- */
  const railEl = $('rail'), track = $('railTrack'), railProg = $('railProg');
  track.innerHTML = arrivals.map((p, i) => `<a href="shop.html" class="rcd"><div class="im"><img src="${esc(IMG(p.image))}" alt="${esc(p.title)}" loading="lazy" onerror="fbImg(this)"><span class="mono tag">${esc(catName(p.category))}</span><div class="mono add">View in shop &rarr;</div></div>
    <div class="meta"><span class="nm">${esc(p.title)}</span><span class="pr">${price(p)}</span></div></a>`).join('');
  let railMax = 0;
  function sizeRail() {
    railMax = Math.max(0, track.scrollWidth - innerWidth);
    railEl.style.height = (railMax + innerHeight * 1.1) + 'px';
  }

  /* ---------- split panels ---------- */
  const PANELS = [
    ['Clothes', 'Built to<br>move.', 'Heavyweight cotton, clean cuts, fits that hold their shape wash after wash.', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2000&q=70'],
    ['Shoes', 'Ground<br>control.', 'Cushioned runners and street sneakers made for every kilometre.', 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=2000&q=70']
  ];
  $('splits').innerHTML = PANELS.map(([c, h, t, img], i) => `<div class="pnl"><div class="bg"><img src="${img}" alt="" loading="lazy" onerror="this.style.opacity=0"></div>
    <div class="mono num">0${i + 1} / 0${PANELS.length}</div>
    <div class="wrap in rv"><div class="mono label">${esc(c)}</div><h2 class="mega">${h}</h2><p class="lead-x" style="opacity:1;transform:none;animation:none">${esc(t)}</p>
    <div class="cta-row"><a href="shop.html#products" class="btn-x solid">Shop ${esc(c.toLowerCase())} <i class="bi bi-arrow-up-right"></i></a></div></div></div>`).join('');
  const pnls = [...document.querySelectorAll('.pnl')];

  /* ---------- hero stage: floating live products (replaces the old photo) ---------- */
  const heroPicks = (() => { const n = Math.min(5, fashion.length), step = Math.max(1, Math.floor(fashion.length / n)); return Array.from({ length: n }, (_, i) => fashion[(i * step) % fashion.length]); })();
  $('heroStage').innerHTML = heroPicks.map((p, i) => `<div class="hc hc${i + 1}" data-depth="${[26, 44, 34, 18, 52][i]}"><a href="shop.html" class="hc-in" style="--d:${i * 0.18 + 0.9}s;--f:${6 + i * 0.9}s" tabindex="-1">
    <img src="${esc(IMG(p.image))}" alt="" onerror="fbImg(this)"><span class="hc-tag mono"><b>${esc(p.title.length > 22 ? p.title.slice(0, 21) + '…' : p.title)}</b>${price(p)}</span></a></div>`).join('');
  const heroCards = [...document.querySelectorAll('#heroStage .hc')];

  /* ---------- add to cart from the home page ---------- */
  window.addToCart = id => {
    const u = getUser();
    if (!u) { toast('Please log in to add items to your cart.', 'warning'); return setTimeout(() => location.href = 'login.html', 900); }
    if (u.role === 'admin') return toast('Admins cannot shop. Use a customer account.', 'warning');
    const p = DB.get('products').find(x => x.id === id); if (!p) return;
    if (stockOf(p) === 0) return toast('Sorry, this item is out of stock.', 'danger');
    const cart = getCart(), it = cart.find(i => i.productId === id);
    if (it && it.qty >= maxFor(p)) return toast(stockOf(p) < MAX_QTY ? `Only ${stockOf(p)} in stock, and you already have them in your cart.` : `You can not add more than ${MAX_QTY} pieces of the same item.`, 'warning');
    it ? it.qty++ : cart.push({ userId: u.id, productId: id, qty: 1 });
    saveCart(cart); refreshBadge(); toast('Added to cart');
  };

  /* ---------- trending products with category chips ---------- */
  const tCats = ['All'].concat(FASH.filter(c => fashion.some(p => catName(p.category) === c)));
  const tGrid = $('trendGrid'), tChips = $('trendChips');
  tChips.innerHTML = tCats.map((c, i) => `<button class="chip mono${i ? '' : ' on'}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  let io; // reveal observer, created below
  function renderTrend(c) {
    const list = (c === 'All' ? fashion.filter((_, i) => i % Math.max(1, Math.floor(fashion.length / 8)) === 0) : fashion.filter(p => catName(p.category) === c)).slice(0, 8);
    tGrid.innerHTML = list.map((p, i) => `<article class="tcd" style="--d:${(i % 4) * 90}ms"><div class="im"><img src="${esc(IMG(p.image))}" alt="${esc(p.title)}" loading="lazy" onerror="fbImg(this)">
      ${discOf(p) ? `<span class="mono tag hot">-${discOf(p)}%</span>` : `<span class="mono tag">${esc(catName(p.category))}</span>`}
      ${stockOf(p) ? `<button class="add mono" onclick="addToCart('${p.id}')"><i class="bi bi-bag-plus"></i> Add to cart</button>` : `<span class="add mono off">Sold out</span>`}</div>
      <div class="meta"><span class="nm">${esc(p.title)}</span><span class="pr">${price(p)}${discOf(p) ? `<s>${money(p.price)}</s>` : ''}</span></div></article>`).join('');
    if (io) tGrid.querySelectorAll('.tcd').forEach(el => io.observe(el));
  }
  tChips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    tChips.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); renderTrend(b.dataset.c);
  });

  /* ---------- reveal + counters ---------- */
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
  renderTrend('All');
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io2.unobserve(e.target);
    e.target.querySelectorAll('[data-count]').forEach(c => {
      const to = +c.dataset.count, suf = c.dataset.suffix || '', t0 = performance.now();
      (function step(t) { const k = Math.min(1, (t - t0) / 1800); c.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))) + (k === 1 ? suf : ''); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }), { threshold: .4 });
  document.querySelectorAll('.stats').forEach(el => io2.observe(el));

  /* ---------- hero: pointer parallax ---------- */
  let tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5); }, { passive: true });
  const heroMedia = $('heroMedia'), hero = $('top'), bar = document.querySelector('.topbar');

  /* ---------- main loop ---------- */
  const stRect = () => st.getBoundingClientRect();
  function frame() {
    const sy = scrollY, vh = innerHeight;
    bar && bar.classList.toggle('solid', sy > 40);

    // hero
    if (sy < vh * 1.2) {
      cx += (tx - cx) * .05; cy += (ty - cy) * .05;
      heroMedia.style.transform = `translate3d(${-cx * 28}px,${sy * .25 - cy * 18}px,0)`;
      hero.style.setProperty('--o', 1);
      heroCards.forEach(c => { const d = +c.dataset.depth; c.style.transform = `translate3d(${-cx * d * 2}px,${-cy * d * 2 - sy * d * .004}px,0)`; });
    }

    // marquee drifts with scroll
    mq.style.transform = `translate3d(${-(sy * .35) % (mq.scrollWidth / 3)}px,0,0)`;

    // statement words
    const r = stRect(), sp = clamp((vh * .85 - r.top) / (r.height + vh * .35));
    const lit = Math.floor(sp * (stWords.length + 4));
    for (let i = 0; i < stWords.length; i++) stWords[i].classList.toggle('on', i < lit);

    // pinned sequence
    const sr = seqEl.getBoundingClientRect(), total = seqEl.offsetHeight - vh;
    if (sr.bottom > -50 && sr.top < vh + 50) {
      const p = clamp(-sr.top / total), x = p * N * .9999;
      $('seqFill').style.width = p * 100 + '%';
      const idx = Math.min(N - 1, Math.floor(x));
      $('seqNum').textContent = pad(idx + 1); $('seqCount').textContent = `${pad(idx + 1)} / ${pad(N)}`;
      for (let i = 0; i < N; i++) {
        const t = x - i, inK = i === 0 ? 1 : clamp(t / .3), outK = i === N - 1 ? 1 : clamp((1 - t) / .3);
        const vis = t >= -.02 && t <= 1.02, o = Math.min(inK, outK), outt = 1 - outK;
        const L = layers[i], I = items[i];
        L.style.opacity = vis ? 1 : 0;
        if (vis) {
          const ins = (1 - inK) * 50;
          L.style.clipPath = `inset(${ins}% ${ins * .4}% ${ins}% ${ins * .4}%)`;
          L.style.transform = `translate3d(0,${(1 - inK) * 40 - outt * 60}px,0) scale(${1 - outt * .08})`;
          L.firstElementChild.style.transform = `scale(${1.25 - inK * .15 + clamp(t) * .08})`;
          L.style.zIndex = Math.round(t * 100) >= 0 ? i : 0;
        }
        I.style.opacity = vis ? o : 0;
        I.style.transform = `translate3d(0,${(1 - inK) * 50 - outt * 50}px,0)`;
        I.style.pointerEvents = o > .8 ? 'auto' : 'none';
      }
    }

    // horizontal rail
    const rr = railEl.getBoundingClientRect(), rtot = railEl.offsetHeight - vh;
    if (rr.bottom > -50 && rr.top < vh + 50) {
      const p = clamp(-rr.top / rtot);
      track.style.transform = `translate3d(${-p * railMax}px,0,0)`;
      railProg.style.width = p * 100 + '%';
    }

    // split panel parallax
    pnls.forEach(el => {
      const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) return;
      el.firstElementChild.style.transform = `translate3d(0,${(b.top / vh) * -9}%,0)`;
    });

    // finale glow
    const fb = $('finaleBg'), fr = fb.parentElement.getBoundingClientRect();
    if (fr.bottom > 0 && fr.top < vh) fb.style.transform = `translate3d(0,${(fr.top / vh) * 8}%,0) scale(${1 + (1 - clamp(fr.top / vh)) * .15})`;

    requestAnimationFrame(frame);
  }
  sizeRail(); addEventListener('resize', sizeRail); addEventListener('load', sizeRail);
  track.querySelectorAll('img').forEach(i => i.addEventListener('load', sizeRail));
  if (reduce) { /* still drive the pinned layouts, just once per scroll */ }
  requestAnimationFrame(frame);

  /* smooth in-page anchors */
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault();
    scrollTo({ top: t.offsetTop, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* logged-in visitors: swap the sign-up call to action */
  const u = getUser();
  if (u) {
    $('ctaSignup')?.remove();
    $('ctaTitle').innerHTML = `Welcome back,<br><em>${esc(u.name.split(' ')[0])}.</em>`;
    $('ctaText').innerHTML = '( 06 ) &mdash; PICK UP WHERE YOU LEFT OFF';
  }
})();
