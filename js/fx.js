/* fx.js – shared motion for every page except the cinematic home */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement;
  if (reduce) return;

  /* ambient orbs + scroll progress */
  const orbs = document.createElement('div'); orbs.className = 'fx-orbs'; orbs.setAttribute('aria-hidden', 'true'); orbs.innerHTML = '<i></i><i></i><i></i>';
  const bar = document.createElement('div'); bar.className = 'fx-progress';
  document.body.prepend(orbs); document.body.appendChild(bar);
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => {
    const h = root.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; ticking = false; }); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* scroll reveal for cards, panels, rows, headings (also catches content rendered later by JS) */
  const SEL = '.pcard, .panel, .promo, .shell > .row > *, .cat-side, .stat, .kpi, tbody tr, main h1, main h2, .auth-form-side .field, .alert, .accordion-item, .list-group-item, .order-card, .cart-item';
  const skip = el => el.closest('.modal, .dropdown-menu, #nav, .toast, .carousel, .fx-orbs');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('fx-in'); io.unobserve(e.target);
  }), { threshold: .08, rootMargin: '0px 0px -4% 0px' });
  const seen = new WeakSet();
  function scan(scope) {
    const nodes = [...scope.querySelectorAll(SEL)].filter(el => !seen.has(el) && !skip(el) && !el.closest('.fx-rv'));
    nodes.forEach((el, i) => {
      seen.add(el);
      if (el.matches('main h1, main h2')) el.classList.add('fx-title');
      el.classList.add('fx-rv');
      el.style.setProperty('--fx-d', Math.min(i % 8, 7) * 70 + 'ms');
      io.observe(el);
    });
  }
  scan(document);
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => scan(document), 30); }).observe(document.body, { childList: true, subtree: true });

  /* button ripple */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn'); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, d = document.createElement('span');
    d.className = 'fx-ripple'; d.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(d); setTimeout(() => d.remove(), 700);
  });

  /* cart badge pops when the count changes */
  const watch = () => { const b = document.getElementById('cartBadge'); if (!b) return setTimeout(watch, 300);
    let last = b.textContent; new MutationObserver(() => { if (b.textContent !== last) { last = b.textContent; b.classList.remove('fx-pop'); void b.offsetWidth; b.classList.add('fx-pop'); } }).observe(b, { childList: true, characterData: true, subtree: true }); };
  watch();

  /* toasts slide in */
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('toast')) n.classList.add('showing'); }))).observe(document.body, { childList: true, subtree: true });

  /* page leave transition on normal internal links */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const h = a.getAttribute('href'); if (!h || h[0] === '#' || a.target === '_blank' || /^(mailto:|tel:|javascript:)/.test(h) || a.hasAttribute('download') || a.hasAttribute('data-bs-toggle')) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); root.classList.add('fx-leave'); setTimeout(() => { location.href = u.href; }, 380);
  });
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('fx-leave'); });
})();
