/* layout.js – navbar, footer, theme switch, toasts, 3D tilt, route guards */
(function () {
  const root = document.body.dataset.root || '';
  const page = document.body.dataset.page || '';
  const role = document.body.dataset.role || '';
  const user = getUser();

  const applyTheme = t => { document.documentElement.setAttribute('data-theme', t); localStorage.setItem('theme', t); };
  applyTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'));
  window.toggleTheme = () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

  if (role === 'customer' && !user) location.replace(root + 'login.html');
  if (role === 'admin' && (!user || user.role !== 'admin')) location.replace(root + 'login.html');

  window.toast = (msg, type = 'success') => {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toast-container position-fixed bottom-0 end-0 p-3'; box.style.zIndex = 2000; box.style.marginBottom = '56px'; document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = `toast align-items-center text-bg-${type} border-0`;
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${esc(msg)}</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    box.appendChild(el); new bootstrap.Toast(el, { delay: 2800 }).show(); el.addEventListener('hidden.bs.toast', () => el.remove());
  };
  window.logout = () => { DB.remove('currentUser'); location.href = root + 'index.html'; };
  window.refreshBadge = () => { const b = document.getElementById('cartBadge'); if (b) { const n = cartCount(); b.textContent = n; b.style.display = n ? 'flex' : 'none'; } };

  const MORE = [['shop.html#products', 'grid', 'All products'], ['about.html', 'info-circle', 'About us'], ['contact.html', 'chat-dots', 'Contact']];
  function nav() {
    const a = p => page === p ? 'active' : '';
    const authArea = user
      ? `<div class="dropdown"><button class="btn btn-soft d-flex align-items-center gap-2" data-bs-toggle="dropdown"><i class="bi bi-person-circle fs-5"></i><span class="d-none d-md-inline">${esc(user.name.split(' ')[0])}</span></button>
         <ul class="dropdown-menu dropdown-menu-end p-2">
           ${user.role === 'admin' ? `<li><a class="dropdown-item rounded" href="${root}admin/dashboard.html"><i class="bi bi-speedometer2 me-2"></i>Admin Dashboard</a></li>` : `<li><a class="dropdown-item rounded" href="${root}my-orders.html"><i class="bi bi-bag-check me-2"></i>My Orders</a></li>`}
           <li><button class="dropdown-item rounded text-danger" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Logout</button></li></ul></div>`
      : `<a href="${root}login.html" class="btn btn-soft px-3">Login</a><a href="${root}signup.html" class="btn btn-accent px-3">Sign up</a>`;
    document.getElementById('nav').innerHTML = `
    <header class="topbar"><div class="container-xl py-2 d-flex align-items-center gap-3 flex-wrap">
      <a href="${root}index.html" class="navbar-brand d-flex align-items-center gap-2 me-2 p-0"><img src="${root}assets/logo.png" alt="Martify Store" class="brand-logo logo-light"><img src="${root}assets/logo-dark.png" alt="Martify Store" class="brand-logo logo-dark"></a>
      <form class="search-box" id="navSearch" role="search"><i class="bi bi-search text-muted"></i><input id="navSearchInput" placeholder="Search for products..." aria-label="Search products"></form>
      <nav class="navbar navbar-expand-lg p-0 d-none d-lg-flex"><div class="navbar-nav flex-row gap-1 align-items-center">
        <a class="nav-link-x ${a('home')}" href="${root}index.html">Home</a>
        <a class="nav-link-x ${a('shop')}" href="${root}shop.html">Shop</a>
        ${user && user.role === 'customer' ? `<a class="nav-link-x ${a('orders')}" href="${root}my-orders.html">My Orders</a>` : ''}
        ${user && user.role === 'admin' ? `<a class="nav-link-x ${page.startsWith('admin') ? 'active' : ''}" href="${root}admin/dashboard.html">Admin</a>` : ''}
        <div class="dropdown"><button class="nav-link-x border-0 bg-transparent ${['about','contact'].includes(page) ? 'active' : ''}" data-bs-toggle="dropdown" aria-expanded="false">More <i class="bi bi-chevron-down small"></i></button>
          <ul class="dropdown-menu p-2">${MORE.map(([h, i, t]) => `<li><a class="dropdown-item rounded" href="${root}${h}"><i class="bi bi-${i} me-2"></i>${t}</a></li>`).join('')}</ul></div>
      </div></nav>
      <div class="ms-auto d-flex align-items-center gap-2">
        <div class="dropdown d-lg-none"><button class="icon-btn" data-bs-toggle="dropdown" aria-label="Menu"><i class="bi bi-list fs-5"></i></button><ul class="dropdown-menu dropdown-menu-end p-2"><li><a class="dropdown-item rounded" href="${root}index.html">Home</a></li><li><a class="dropdown-item rounded" href="${root}shop.html">Shop</a></li>${MORE.map(([h, i, t]) => `<li><a class="dropdown-item rounded" href="${root}${h}">${t}</a></li>`).join('')}</ul></div>
        ${user && user.role === 'admin' ? `<div class="dropdown"><button class="icon-btn" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-label="Stock alerts"><i class="bi bi-bell"></i><span class="badge-dot" id="bellBadge" style="display:none">0</span></button><div class="dropdown-menu dropdown-menu-end p-2" id="bellMenu" style="min-width:300px"></div></div>` : ''}
        <button class="icon-btn theme-toggle" onclick="toggleTheme()" aria-label="Switch light or dark theme"><i class="bi bi-sun-fill"></i><i class="bi bi-moon-stars-fill"></i></button>
        <a href="${root}cart.html" class="icon-btn" aria-label="Cart"><i class="bi bi-cart3"></i><span class="badge-dot" id="cartBadge" style="display:none">0</span></a>
        ${authArea}
      </div></div></header>`;
    document.getElementById('navSearch').addEventListener('submit', e => {
      e.preventDefault(); const q = document.getElementById('navSearchInput').value.trim();
      if (page === 'shop' && window.setSearch) window.setSearch(q); else location.href = `${root}shop.html?q=${encodeURIComponent(q)}#products`;
    });
    refreshBadge(); refreshBell();
  }

  /* admin: bell with out-of-stock messages */
  const openAlerts = () => { const prods = DB.get('products'); return DB.get('notifications').filter(n => !n.resolved && prods.some(p => p.id === n.productId)); };
  let knownAlerts = new Set(openAlerts().map(n => n.id));
  window.refreshBell = () => {
    const menu = document.getElementById('bellMenu'); if (!menu) return;
    const prods = DB.get('products'), list = openAlerts().sort((a, b) => b.date.localeCompare(a.date)), badge = document.getElementById('bellBadge');
    badge.textContent = list.length; badge.style.display = list.length ? 'flex' : 'none';
    menu.innerHTML = `<div class="px-2 py-1 fw-bold small">Stock alerts</div>` + (list.length ? list.map(n => { const p = prods.find(x => x.id === n.productId);
      return `<a class="dropdown-item rounded d-flex gap-2 align-items-start text-wrap" href="${root}admin/products.html?restock=${esc(p.id)}"><i class="bi bi-exclamation-triangle-fill text-danger mt-1"></i><div><div class="fw-semibold small">${esc(p.title)} is out of stock</div><small class="text-muted">${new Date(n.date).toLocaleString()} · tap to restock</small></div></a>`; }).join('')
      : `<div class="px-3 py-2 text-muted small">No alerts. Every item is in stock.</div>`);
  };
  /* tell the admin when an item sells out while they are on the site */
  window.addEventListener('storage', e => {
    if (e.key !== 'notifications' && e.key !== 'products') return;
    if (!document.getElementById('bellMenu')) return;
    refreshBell();
    const now = openAlerts(); now.filter(n => !knownAlerts.has(n.id)).forEach(n => { const p = DB.get('products').find(x => x.id === n.productId); toast(`${p.title} is now out of stock!`, 'danger'); });
    knownAlerts = new Set(now.map(n => n.id));
  });

  window.initTilt = (scope = document) => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    scope.querySelectorAll('.tilt:not([data-t])').forEach(el => {
      el.dataset.t = 1;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(8px)`;
      });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });
  };

  const adminSide = active => {
    const L = [['dashboard', 'speedometer2', 'Dashboard'], ['products', 'box-seam', 'Products'], ['categories', 'tags', 'Categories'], ['coupons', 'ticket-perforated', 'Coupons'], ['orders', 'receipt', 'Orders']];
    return `<aside class="admin-side panel">${L.map(([p, i, t]) => `<a class="admin-link ${active === p ? 'active' : ''}" href="${p}.html"><i class="bi bi-${i}"></i>${t}</a>`).join('')}
      <a class="admin-link" href="../index.html"><i class="bi bi-shop"></i>View store</a></aside>`;
  };

  document.addEventListener('DOMContentLoaded', () => {
    nav();
    const f = document.getElementById('foot');
    if (f) f.innerHTML = `<footer class="text-center text-muted py-4 small">© ${new Date().getFullYear()} Martify · Mini E-Commerce built with HTML, CSS, Bootstrap 5 and JavaScript</footer>`;
    const s = document.getElementById('adminSide'); if (s) s.outerHTML = adminSide(page.replace('admin-', ''));
    initTilt();
    if (user && user.role === 'admin') { const n = openAlerts().length, k = 'alertSeen'; if (n && sessionStorage.getItem(k) !== String(n)) { sessionStorage.setItem(k, String(n)); toast(`${n} item${n > 1 ? 's are' : ' is'} out of stock. Check the bell icon.`, 'danger'); } }
    /* back to top button */
    const up = document.createElement('button');
    up.className = 'to-top'; up.setAttribute('aria-label', 'Back to top'); up.title = 'Back to top'; up.innerHTML = '<i class="bi bi-arrow-up"></i>';
    up.onclick = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    document.body.appendChild(up);
    const onScroll = () => up.classList.toggle('show', window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  });
})();
