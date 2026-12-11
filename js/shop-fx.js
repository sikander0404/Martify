/* shop-fx.js – extra shop page animation: stagger, fly-to-cart, bubbles, back to top */
(function () {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  /* stagger index for the product grid (cards animate in sequence after each filter) */
  const grid = document.getElementById('grid');
  const stagger = () => { [...grid.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 12))); };
  new MutationObserver(stagger).observe(grid, { childList: true });
  stagger();

  /* bubbles floating up behind the hero */
  document.addEventListener('DOMContentLoaded', () => {
    const host = document.getElementById('heroCarousel');
    if (host) {
      host.style.position = 'relative';
      const b = document.createElement('div'); b.className = 'shop-bubbles';
      for (let i = 0; i < 14; i++) {
        const el = document.createElement('i'), s = 8 + Math.random() * 26;
        el.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;--sx:${(Math.random() - .5) * 90}px;animation-duration:${6 + Math.random() * 8}s;animation-delay:${Math.random() * 8}s`;
        b.appendChild(el);
      }
      host.appendChild(b);
    }
  });

  /* fly-to-cart: wrap addToCart so the product image flies into the cart icon */
  function fly(btn) {
    const card = btn.closest('.pcard, .modal-content'); const img = card && card.querySelector('.pimg img'); const cart = document.getElementById('cartBadge');
    if (!img || !cart) return;
    const target = (cart.closest('a,button') || cart).getBoundingClientRect(), r = img.getBoundingClientRect();
    const f = document.createElement('img'); f.src = img.currentSrc || img.src; f.className = 'fly-img';
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.appendChild(f);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      f.style.left = target.left + target.width / 2 - 20 + 'px'; f.style.top = target.top + target.height / 2 - 20 + 'px';
      f.style.width = f.style.height = '40px'; f.style.opacity = '.2'; f.style.transform = 'rotate(540deg)';
    }));
    setTimeout(() => {
      f.remove(); const holder = cart.closest('a,button') || cart; holder.classList.remove('cart-bump'); void holder.offsetWidth; holder.classList.add('cart-bump');
      const cx = target.left + target.width / 2, cy = target.top + target.height / 2, cols = ['#ff5a1f', '#ff8a4c', '#a832ff', '#ec22d8', '#4f2bff'];
      for (let i = 0; i < 12; i++) { const s = document.createElement('i'), a = Math.PI * 2 * i / 12, d = 30 + Math.random() * 30;
        s.className = 'fx-spark'; s.style.cssText = `left:${cx}px;top:${cy}px;background:${cols[i % 5]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`; document.body.appendChild(s); setTimeout(() => s.remove(), 850); }
    }, 850);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button[onclick^="addToCart"]'); if (!b) return;
    if (!(window.getUser && getUser()) ) return;           // not logged in: no animation
    fly(b);
  }, true);

  /* back-to-top button */
  const t = document.createElement('button'); t.className = 'to-top'; t.setAttribute('aria-label', 'Back to top'); t.innerHTML = '<i class="bi bi-rocket-takeoff-fill"></i>';
  t.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(t);
  addEventListener('scroll', () => t.classList.toggle('show', scrollY > 700), { passive: true });
})();
