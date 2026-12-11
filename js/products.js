/* products.js – home page: hero, categories, product grid, search, filter, details */
const state = { cat: 'all', q: '', sort: 'featured', limit: 24 };
const PAGE = 24;
const cats = () => DB.get('categories'), prods = () => DB.get('products');
const SLIDES = [
  { tag: 'BIG SALE', title: 'BIG SALE!', sub: 'Wireless headphones<br>with noise cancelling', btn: 'Shop Headphones', q: 'headphones', img: U('photo-1505740420928-5e560c06d30e') },
  { tag: 'NEW IN', title: 'LEVEL UP', sub: 'Game controllers and gear<br>for your next session', btn: 'Shop Controllers', q: 'controller', img: U('photo-1593305841991-05c297ba4575') }
];
const ICONS = { Electronics: 'headphones', Computers: 'laptop', Clothes: 'handbag', 'Toys & Games': 'controller', Accessories: 'gem', Furniture: 'lamp', Sports: 'trophy', 'Beauty & Care': 'stars', 'Home & Kitchen': 'cup-hot', Books: 'book', Shoes: 'person-walking', Watches: 'smartwatch', 'Mobile Phones': 'phone', Bags: 'bag', 'Pet Supplies': 'heart', 'Mother & Kids': 'emoji-smile' };
const imgTag = (src, cls = '', alt = '') => `<img src="${esc(IMG(src))}" alt="${esc(alt)}" class="${cls}" loading="lazy" onerror="fbImg(this)">`;

function renderSide() {
  catSide.innerHTML = `<h6 class="fw-bold mb-2">Categories</h6><button class="cat-item ${state.cat === 'all' ? 'active' : ''}" data-c="all"><i class="bi bi-grid ci"></i><span class="flex-grow-1">All products</span><small class="cnt">${prods().length}</small></button>` +
    cats().map(c => `<button class="cat-item ${state.cat === c.id ? 'active' : ''}" data-c="${c.id}"><i class="bi bi-${ICONS[c.name] || 'tag'} ci"></i><span class="flex-grow-1 text-truncate">${esc(c.name)}</span><small class="cnt">${prods().filter(x => x.category === c.id).length}</small></button>`).join('');
  catSide.querySelectorAll('.cat-item').forEach(b => b.onclick = () => { state.cat = b.dataset.c; state.limit = PAGE; syncFilter(true); });
  catSelect.innerHTML = `<option value="all">All categories</option>` + cats().map(c => `<option value="${c.id}" ${state.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
}

function renderHero() {
  heroCarousel.innerHTML = `<div class="carousel-inner">${SLIDES.map((s, i) => `
    <div class="carousel-item ${i ? '' : 'active'}"><div class="hero tilt">
      <span class="tag">${s.tag}</span><h1 class="my-3">${s.title}</h1><p class="text-muted mb-4">${s.sub}</p>
      <button class="btn btn-accent" onclick="goSearch('${s.q}')">${s.btn} <i class="bi bi-arrow-right"></i></button>
      <div class="hero-pedestal"></div><div class="hero-img-wrap">${imgTag(s.img, 'hero-img', s.title)}</div></div></div>`).join('')}</div>
    <div class="carousel-indicators" style="bottom:-2px">${SLIDES.map((_, i) => `<button data-bs-target="#heroCarousel" data-bs-slide-to="${i}" class="${i ? '' : 'active'}"></button>`).join('')}</div>`;
  heroCarousel.querySelector('.carousel-indicators button').classList.add('active');
  initTilt(heroCarousel);
}
window.goSearch = q => { setSearch(q); document.getElementById('products').scrollIntoView({ behavior: 'smooth' }); };

function renderPopular() {
  const p = prods(), colors = ['c1', 'c2', 'c3', 'c4'];
  const list = cats().map(c => ({ c, items: p.filter(x => x.category === c.id) })).filter(x => x.items.length).slice(0, 4);
  popular.innerHTML = list.map((x, i) => `<div class="col-6 col-lg-3"><div class="cat-card tilt ${colors[i % 4]}" onclick="state.cat='${x.c.id}';state.limit=PAGE;syncFilter(true)">
    <div class="thumb pop">${imgTag(x.items[0].image, '', x.c.name)}</div><div class="fw-bold">${esc(x.c.name)}</div><div class="small text-muted">${x.items.length} items</div></div></div>`).join('');
  initTilt(popular);
}

const stockTag = p => stockOf(p) === 0 ? '<span class="stock-tag out">Out of stock</span>' : stockOf(p) <= LOW_STOCK ? `<span class="stock-tag low">Only ${stockOf(p)} left</span>` : '';
const stockLine = p => stockOf(p) === 0 ? '<div class="text-danger fw-semibold mb-2">Out of stock</div>' : stockOf(p) <= LOW_STOCK ? `<div class="fw-semibold mb-2" style="color:#b45309">Only ${stockOf(p)} left in stock</div>` : '<div class="text-success small mb-2">In stock</div>';
function productCard(p) {
  return `<div class="col-6 col-md-4 col-xl-3"><article class="pcard tilt ${stockOf(p) ? '' : 'oos'}">
    <div class="pimg" onclick="showProduct('${p.id}')">${imgTag(p.image, '', p.title)}${stockTag(p)}${discTag(p)}</div>
    <div class="p-3 d-flex flex-column flex-grow-1">
      <span class="badge rounded-pill align-self-start mb-2" style="background:var(--accent-soft);color:var(--accent)">${esc(catName(p.category))}</span>
      <h6 class="fw-bold mb-1 clamp-2" role="button" onclick="showProduct('${p.id}')">${esc(p.title)}</h6>
      <p class="small text-muted clamp-2 mb-2">${esc(p.description)}</p>
      <div class="d-flex justify-content-between align-items-center mt-auto"><span>${priceHTML(p)}</span>
        ${stockOf(p) ? `<button class="btn btn-accent btn-sm" onclick="addToCart('${p.id}')"><i class="bi bi-cart-plus"></i> Add</button>` : '<button class="btn btn-soft btn-sm" disabled>Out of stock</button>'}</div></div></article></div>`;
}

function renderGrid() {
  const q = state.q.toLowerCase();
  let list = prods().filter(p => (state.cat === 'all' || p.category === state.cat) && p.title.toLowerCase().includes(q));
  if (state.sort === 'low') list.sort((a, b) => salePrice(a) - salePrice(b));
  else if (state.sort === 'high') list.sort((a, b) => salePrice(b) - salePrice(a));
  else if (state.sort === 'az') list.sort((a, b) => a.title.localeCompare(b.title));
  const shown = list.slice(0, state.limit);
  grid.innerHTML = list.length ? shown.map(productCard).join('') :
    `<div class="col-12 text-center py-5 text-muted"><i class="bi bi-bag-x display-4"></i><h5 class="mt-2">No products found</h5><p>Try another search or category.</p></div>`;
  resultCount.textContent = `Showing ${shown.length} of ${list.length} product${list.length === 1 ? '' : 's'}`;
  moreWrap.innerHTML = list.length > shown.length ? `<button class="btn btn-accent px-5" onclick="state.limit+=PAGE;renderGrid()">Load ${Math.min(PAGE, list.length - shown.length)} more</button>` : '';
  initTilt(grid);
}
function syncFilter(scroll) { renderSide(); renderGrid(); if (scroll) document.getElementById('products').scrollIntoView({ behavior: 'smooth' }); }
window.setSearch = q => { state.q = q; state.limit = PAGE; searchInput.value = q; const n = document.getElementById('navSearchInput'); if (n) n.value = q; renderGrid(); };

window.addToCart = id => {
  const u = getUser();
  if (!u) { toast('Please log in to add items to your cart.', 'warning'); return setTimeout(() => location.href = 'login.html', 900); }
  if (u.role === 'admin') return toast('Admins cannot shop. Use a customer account.', 'warning');
  const p = prods().find(x => x.id === id); if (!p) return;
  if (stockOf(p) === 0) { if (document.getElementById('grid')) renderGrid(); return toast('Sorry, this item is out of stock.', 'danger'); }
  const cart = getCart(), it = cart.find(i => i.productId === id);
  if (it && it.qty >= maxFor(p)) return toast(stockOf(p) < MAX_QTY ? `Only ${stockOf(p)} in stock, and you already have them in your cart.` : `You can not add more than ${MAX_QTY} pieces of the same item.`, 'warning');
  it ? it.qty++ : cart.push({ userId: u.id, productId: id, qty: 1 });
  saveCart(cart); refreshBadge(); toast('Added to cart');
};

window.showProduct = id => {
  const p = prods().find(x => x.id === id); if (!p) return;
  pmBody.innerHTML = `<div class="row g-4"><div class="col-md-6"><div class="pimg rounded-4">${imgTag(p.image, '', p.title)}</div></div>
    <div class="col-md-6 d-flex flex-column"><span class="badge rounded-pill align-self-start mb-2" style="background:var(--accent-soft);color:var(--accent)">${esc(catName(p.category))}</span>
    <h3>${esc(p.title)}</h3><p class="text-muted">${esc(p.description)}</p><div class="fs-3 my-2">${priceHTML(p)} ${discOf(p) ? `<span class="badge text-bg-success align-middle fs-6">Save ${discOf(p)}%</span>` : ''}</div>${stockLine(p)}
    ${stockOf(p) ? `<button class="btn btn-accent mt-auto" onclick="addToCart('${p.id}')"><i class="bi bi-cart-plus"></i> Add to cart</button>` : '<button class="btn btn-soft mt-auto" disabled>Out of stock</button>'}</div></div>`;
  bootstrap.Modal.getOrCreateInstance(productModal).show();
};

document.addEventListener('DOMContentLoaded', () => {
  state.q = new URLSearchParams(location.search).get('q') || '';
  renderHero(); renderSide(); renderPopular(); renderGrid();
  searchInput.value = state.q; setTimeout(() => { const n = document.getElementById('navSearchInput'); if (n) n.value = state.q; });
  searchInput.addEventListener('input', () => { state.q = searchInput.value.trim(); state.limit = PAGE; renderGrid(); });
  sortSelect.addEventListener('change', e => { state.sort = e.target.value; state.limit = PAGE; renderGrid(); });
  catSelect.addEventListener('change', e => { state.cat = e.target.value; state.limit = PAGE; syncFilter(); });
});

/* when the admin restocks (or someone else buys) in another tab, refresh what customers see */
window.addEventListener('storage', e => { if (e.key === 'products') { renderSide(); renderGrid(); } });
