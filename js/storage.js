/* storage.js – LocalStorage helpers, seed data, shared utilities */
const DB = {
  get(k, d = []) {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      if (v == null) return d;
      if (Array.isArray(d) && !Array.isArray(v)) return d;   // corrupted value: fall back to the default
      return v;
    } catch { return d; }
  },
  set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch { if (window.toast) window.toast('Browser storage is full. Remove some data or use a smaller image.', 'danger'); return false; }
  },
  remove(k) { localStorage.removeItem(k); }
};
const uid = p => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
const money = n => 'Rs. ' + Number(n).toLocaleString('en-PK');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IMG_FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9c7"/><stop offset="1" stop-color="#d9d6ff"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><g fill="none" stroke="#ff5a1f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="translate(160 100)"><path d="M10 30h60l-6 50H16z"/><path d="M28 30a12 12 0 0 1 24 0"/></g></svg>');
const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=70`;

/* ---- Seed data: small curated catalogue, every product has a real matching photo ---- */
const SEED_VERSION = '5';
const CAT_LIST = [['CAT-1','Electronics'],['CAT-2','Computers'],['CAT-3','Clothes'],['CAT-4','Shoes'],['CAT-5','Accessories'],['CAT-6','Bags'],['CAT-7','Furniture'],['CAT-8','Sports'],['CAT-9','Beauty & Care'],['CAT-10','Books'],['CAT-11','Mobile Phones']];
const SEED_PRODUCTS = [
  ['photo-1505740420928-5e560c06d30e','Aero Wireless Headphones','Noise cancelling over-ear headphones with 40 hour battery life.',18500,'CAT-1'],
  ['photo-1496181133206-80ce9b88a853','UltraSlim Laptop 14"','Light, fast and built for work on the move. 16GB RAM, 512GB SSD.',189000,'CAT-2'],
  ['photo-1521572163474-6864f9cf17ab','Classic Cotton T-Shirt','Soft breathable cotton tee in a relaxed everyday fit.',1500,'CAT-3'],
  ['photo-1542291026-7eec264c27ff','Red Runner Shoes','Lightweight running shoes with extra cushioning.',4000,'CAT-4'],
  ['photo-1523275335684-37898b6baf30','Minimal Analog Watch','Clean dial, sapphire glass and a leather strap.',2000,'CAT-5'],
  ['photo-1593305841991-05c297ba4575','Pro Game Controller','Wireless controller with haptic triggers and 20 hour battery.',9800,'CAT-1'],
  ['photo-1584917865442-de89df76afd3','Red Leather Handbag','Structured handbag in glossy leather with a secure clasp.',6200,'CAT-6'],
  ['photo-1567538096630-e0c55bd6374c','Mid-Century Armchair','Orange accent armchair with solid wood legs.',32000,'CAT-7'],
  ['photo-1517836357463-d25dfeac3438','Training Dumbbell Set','Adjustable dumbbells for a complete home workout.',12500,'CAT-8'],
  ['photo-1526170375885-4d8ecf77b99f','Instant Film Camera','Retro instant camera that prints your memories in seconds.',14900,'CAT-1'],
  ['photo-1546435770-a3e426bf472b','Studio Over-ear Headphones','Comfortable studio headphones with deep, clear sound.',12900,'CAT-1'],
  ['photo-1517336714731-489689fd1ca8','Aluminium Pro Laptop','Thin aluminium laptop with a bright display and all-day battery.',249000,'CAT-2'],
  ['photo-1587829741301-dc798b83add3','Mechanical Keyboard','Tactile mechanical keys with full RGB backlight.',8900,'CAT-2'],
  ['photo-1527864550417-7fd91fc51a46','Wireless Mouse','Quiet, precise wireless mouse with a rechargeable battery.',2900,'CAT-2'],
  ['photo-1583743814966-8936f5b7be1a','Black Crew Neck Tee','Heavyweight cotton crew neck that keeps its shape.',1600,'CAT-3'],
  ['photo-1556821840-3a63f95609a7','Everyday Hoodie','Warm fleece-lined hoodie for cool evenings.',4500,'CAT-3'],
  ['photo-1491553895911-0055eca6402d','Street Sneakers','Everyday sneakers with a grippy sole and breathable upper.',7500,'CAT-4'],
  ['photo-1560343090-f0409e92791a','Classic Trainers','Clean, comfortable trainers that go with everything.',6800,'CAT-4'],
  ['photo-1546868871-7041f2a55e12','White Smart Watch','Smart watch with heart-rate tracking and a soft silicone strap.',15900,'CAT-5'],
  ['photo-1572635196237-14b3f281503f','Round Sunglasses','UV400 round sunglasses with a lightweight frame.',3500,'CAT-5'],
  ['photo-1553062407-98eeb64c6a62','Daily Backpack','Roomy backpack with a padded laptop sleeve.',5400,'CAT-6'],
  ['photo-1555041469-a586c61ea9bc','Modern Sofa','Deep, comfortable three-seater with soft fabric.',78000,'CAT-7'],
  ['photo-1503602642458-232111445657','Wooden Chair','Solid wood chair with a smooth, hand-finished seat.',9800,'CAT-7'],
  ['photo-1596462502278-27bfdc403348','Makeup Brush and Palette Set','Soft brushes and a blendable colour palette for everyday looks.',4800,'CAT-9'],
  ['photo-1556228720-195a672e8a03','Skincare Serum Set','Gentle daily serum set for glowing, hydrated skin.',6500,'CAT-9'],
  ['photo-1512820790803-83ca734da794','Readers Book Collection','A hand-picked stack of bestselling reads.',3200,'CAT-10'],
  ['photo-1511707171634-5f897ff02aa9','Smartphone 128GB','Fast smartphone with a sharp camera and a bright display.',119000,'CAT-11']
];

/* Images are normal photo URLs. If one cannot load, fbImg() shows a neutral placeholder. */
const IMG = src => src;
function fbImg(el) { el.onerror = null; el.src = IMG_FALLBACK; }

function seedData() {
  if (localStorage.getItem('seedV') !== SEED_VERSION) {
    const custom = DB.get('products').filter(p => !/^PRD-\d+$/.test(p.id));
    const customCats = DB.get('categories').filter(c => !/^CAT-\d+$/.test(c.id));
    DB.set('categories', CAT_LIST.map(([id, name]) => ({ id, name })).concat(customCats));
    DB.set('products', SEED_PRODUCTS.map(([img, title, description, price, category], i) => ({ id: 'PRD-' + (i + 1), image: U(img), title, description, price, category })).concat(custom));
    localStorage.setItem('seedV', SEED_VERSION);
  }
  const users = DB.get('users');
  // Keep the documented demo-admin credentials available even if an older
  // or partially edited LocalStorage record already contains an admin.
  const admin = users.find(u => u.role === 'admin')
    || users.find(u => String(u.email || '').toLowerCase() === 'admin@shopio.com')
    || users.find(u => String(u.email || '').toLowerCase() === 'admin@martify.com');

  if (admin) {
    admin.email = 'admin@martify.com';
    admin.password = 'admin123';
    admin.role = 'admin';
    if (!admin.id) admin.id = 'USR-ADMIN';
    if (!admin.name) admin.name = 'Store Admin';
  } else {
    users.push({ id: 'USR-ADMIN', name: 'Store Admin', email: 'admin@martify.com', password: 'admin123', role: 'admin' });
  }
  DB.set('users', users);
}
seedData();

const getUser = () => DB.get('currentUser', null);
const getCart = () => DB.get('cart').filter(i => i && i.userId === (getUser() || {}).id);
function saveCart(items) { const me = (getUser() || {}).id; DB.set('cart', DB.get('cart').filter(i => i.userId !== me).concat(items)); }
const cartCount = () => { const ids = new Set(DB.get('products').map(p => p.id)); return getCart().filter(i => ids.has(i.productId)).reduce((s, i) => s + i.qty, 0); };
const catName = id => (DB.get('categories').find(c => c.id === id) || { name: 'Uncategorized' }).name;

const MAX_QTY = 20;                                   // max pieces of one product a customer can order
const CANCELLABLE = ['Pending', 'Approved'];          // customer can cancel only while the order is in these statuses
const STATUS = { Pending: 'warning', Approved: 'info', Rejected: 'danger', Processing: 'primary', Completed: 'success', Cancelled: 'secondary' };
const statusBadge = s => `<span class="badge rounded-pill text-bg-${STATUS[s] || 'secondary'}">${s}</span>`;

/* ---- discounts, delivery fee, coupons ---- */
const DELIVERY_FEE = 200;                                   // flat delivery charge (Rs.), removed by a free-delivery coupon
const discOf = p => Math.min(90, Math.max(0, Math.floor(Number(p && p.discount) || 0)));   // product discount %, 0 to 90
const salePrice = p => Math.round(Number(p.price) * (100 - discOf(p)) / 100);               // price the customer pays
const priceHTML = p => discOf(p) ? `<span class="price">${money(salePrice(p))}</span> <s class="text-muted small">${money(p.price)}</s>` : `<span class="price">${money(p.price)}</span>`;
const discTag = p => discOf(p) ? `<span class="disc-tag">-${discOf(p)}%</span>` : '';
const COUPON_TYPES = { percent: 'Percentage off', freeship: 'Free delivery' };
(function seedCoupons() {
  if (localStorage.getItem('coupons') === null) DB.set('coupons', [
    { id: 'CPN-1', code: 'SAVE5', type: 'percent', value: 5, active: true, used: 0 },
    { id: 'CPN-2', code: 'FREESHIP', type: 'freeship', value: 0, active: true, used: 0 }
  ]);
})();
const findCoupon = code => DB.get('coupons').find(c => c.active && c.code === String(code || '').trim().toUpperCase());
const getApplied = () => { const u = getUser(); return u ? DB.get('appliedCoupon_' + u.id, null) : null; };   // code saved for this customer
const setApplied = code => { const u = getUser(); if (!u) return; code ? DB.set('appliedCoupon_' + u.id, code) : DB.remove('appliedCoupon_' + u.id); };
/* one place that works out every number, used by the cart, the checkout and the order */
function calcTotals(lines) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0), c = findCoupon(getApplied());
  const discount = c && c.type === 'percent' ? Math.round(subtotal * c.value / 100) : 0;
  const delivery = c && c.type === 'freeship' ? 0 : DELIVERY_FEE;
  return { subtotal, coupon: c || null, discount, delivery, total: subtotal - discount + delivery };
}
const totalsHTML = t => `<div class="d-flex justify-content-between mb-2"><span class="text-muted">Subtotal</span><span>${money(t.subtotal)}</span></div>
  ${t.coupon && t.coupon.type === 'percent' ? `<div class="d-flex justify-content-between mb-2 text-success"><span>Coupon ${esc(t.coupon.code)} (${t.coupon.value}% off)</span><span>- ${money(t.discount)}</span></div>` : ''}
  <div class="d-flex justify-content-between mb-2"><span class="text-muted">Delivery${t.coupon && t.coupon.type === 'freeship' ? ` (${esc(t.coupon.code)})` : ''}</span>${t.delivery ? `<span>${money(t.delivery)}</span>` : '<span class="text-success fw-semibold">FREE</span>'}</div>
  <div class="d-flex justify-content-between fs-5 border-top pt-3 mt-3"><span>Grand total</span><strong class="price">${money(t.total)}</strong></div>`;

/* ---- stock (quantity in hand), out-of-stock alerts for the admin ---- */
const DEFAULT_STOCK = 50, LOW_STOCK = 5;            // products saved before stock existed get DEFAULT_STOCK
const stockOf = p => Math.max(0, Math.floor(Number(p && p.stock) || 0));
const maxFor = p => Math.min(MAX_QTY, stockOf(p));  // most pieces one customer may hold: 20, or less if stock is lower
(function ensureStock() {
  const l = DB.get('products'); let ch = false;
  l.forEach(p => { if (typeof p.stock !== 'number') { p.stock = DEFAULT_STOCK; ch = true; } });
  if (ch) DB.set('products', l);
})();
/* open an alert when a product hits 0, close it when the product is back in stock */
function syncStockAlert(p) {
  const n = DB.get('notifications'), open = n.filter(x => x.productId === p.id && !x.resolved);
  if (stockOf(p) === 0 && !open.length) { n.push({ id: uid('NTF'), type: 'out_of_stock', productId: p.id, title: p.title, date: new Date().toISOString(), resolved: false }); DB.set('notifications', n); }
  else if (stockOf(p) > 0 && open.length) { open.forEach(x => { x.resolved = true; x.resolvedAt = new Date().toISOString(); }); DB.set('notifications', n); }
}
/* give the pieces of a cancelled / rejected order back to stock (once). Caller saves the order afterwards. */
function returnStock(o) {
  if (!o || o.stockReturned) return;
  const list = DB.get('products');
  o.items.forEach(i => { const p = list.find(x => x.id === i.productId); if (p) { p.stock = stockOf(p) + i.qty; syncStockAlert(p); } });
  DB.set('products', list); o.stockReturned = true;
}
