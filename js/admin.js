/* admin.js – dashboard, categories, products, orders */
const page = document.body.dataset.page;
const modal = id => bootstrap.Modal.getOrCreateInstance(document.getElementById(id));

function dashboard() {
  const o = DB.get('orders'), S = [
    ['Total Products', DB.get('products').length, 'box-seam'], ['Total Categories', DB.get('categories').length, 'tags'],
    ['Total Customers', DB.get('users').filter(u => u.role === 'customer').length, 'people'], ['Total Orders', o.length, 'receipt'],
    ['Pending Orders', o.filter(x => x.status === 'Pending').length, 'hourglass-split'], ['Completed Orders', o.filter(x => x.status === 'Completed').length, 'bag-check'],
    ['Out of Stock Items', DB.get('products').filter(p => stockOf(p) === 0).length, 'exclamation-triangle'], ['Low Stock Items (' + LOW_STOCK + ' or less)', DB.get('products').filter(p => stockOf(p) > 0 && stockOf(p) <= LOW_STOCK).length, 'box-seam'], ['Cancelled Orders', o.filter(x => x.status === 'Cancelled').length, 'x-circle']];
  stats.innerHTML = S.map(([t, n, i]) => `<div class="col-6 col-xl-4"><div class="stat tilt"><div class="d-flex justify-content-between"><span class="text-muted">${t}</span><span class="feature-ico" style="width:38px;height:38px"><i class="bi bi-${i}"></i></span></div><div class="num">${n}</div></div></div>`).join('');
  initTilt(); renderAlerts();
}
function renderAlerts() {
  const prods = DB.get('products'), list = DB.get('notifications').filter(n => !n.resolved && prods.some(p => p.id === n.productId)).sort((a, b) => b.date.localeCompare(a.date));
  alertsBox.innerHTML = list.length ? list.map(n => { const p = prods.find(x => x.id === n.productId);
    return `<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 border-bottom"><div><div class="fw-semibold">${esc(p.title)} is out of stock</div><small class="text-muted">Sold out on ${new Date(n.date).toLocaleString()}</small></div><a class="btn btn-sm btn-accent" href="products.html?restock=${esc(p.id)}"><i class="bi bi-box-arrow-in-down"></i> Restock</a></div>`; }).join('')
    : '<div class="text-muted">No alerts. Every item is in stock.</div>';
}

function renderCats() {
  const c = DB.get('categories'), p = DB.get('products');
  catRows.innerHTML = c.length ? c.map(x => `<tr><td>${x.id}</td><td>${esc(x.name)}</td><td>${p.filter(y => y.category === x.id).length}</td>
    <td class="text-end"><button class="btn btn-sm btn-soft" onclick="editCat('${x.id}')" aria-label="Edit"><i class="bi bi-pencil"></i></button> <button class="btn btn-sm btn-soft text-danger" onclick="delCat('${x.id}')" aria-label="Delete"><i class="bi bi-trash3"></i></button></td></tr>`).join('')
    : `<tr><td colspan="4" class="text-center text-muted py-4">No categories yet. Add your first one.</td></tr>`;
}
function newCat() { catId.value = ''; catNameIn.value = ''; catTitle.textContent = 'Add category'; modal('catModal').show(); }
function editCat(id) { const c = DB.get('categories').find(x => x.id === id); catId.value = id; catNameIn.value = c.name; catTitle.textContent = 'Edit category'; modal('catModal').show(); }
function saveCat() {
  const name = catNameIn.value.trim(); if (!name) return toast('Category name is required', 'danger');
  const list = DB.get('categories');
  if (list.some(c => c.name.toLowerCase() === name.toLowerCase() && c.id !== catId.value)) return toast('That category already exists', 'danger');
  if (catId.value) list.find(c => c.id === catId.value).name = name; else list.push({ id: uid('CAT'), name });
  DB.set('categories', list); modal('catModal').hide(); renderCats(); toast('Category saved');
}
function delCat(id) {
  if (DB.get('products').some(p => p.category === id)) return toast('Move or delete the products in this category first', 'warning');
  if (!confirm('Delete this category?')) return;
  DB.set('categories', DB.get('categories').filter(c => c.id !== id)); renderCats(); toast('Category deleted', 'secondary');
}

let prodLimit = 50;
const stockCell = x => stockOf(x) === 0 ? '<span class="badge rounded-pill text-bg-danger">Out of stock</span>' : stockOf(x) <= LOW_STOCK ? `<span class="badge rounded-pill text-bg-warning">${stockOf(x)} left</span>` : `<span class="fw-semibold">${stockOf(x)}</span>`;
function renderProds() {
  const q = (document.getElementById('prodSearch').value || '').toLowerCase();
  const all = DB.get('products').filter(x => !q || x.title.toLowerCase().includes(q) || x.id.toLowerCase().includes(q)), p = all.slice(0, prodLimit);
  prodCount.textContent = `Showing ${p.length} of ${all.length}`;
  prodMore.innerHTML = all.length > p.length ? '<button class="btn btn-soft" onclick="prodLimit+=50;renderProds()">Show 50 more</button>' : '';
  prodRows.innerHTML = p.length ? p.map(x => `<tr><td><img class="thumb-sm" src="${esc(IMG(x.image))}" alt="" onerror="fbImg(this)"></td><td><div class="fw-semibold">${esc(x.title)}</div><small class="text-muted">${x.id}</small></td>
    <td>${esc(catName(x.category))}</td><td>${priceHTML(x)}${discOf(x) ? ` <span class="badge text-bg-success">-${discOf(x)}%</span>` : ''}</td><td>${stockCell(x)}</td>
    <td class="text-end text-nowrap"><button class="btn btn-sm ${stockOf(x) ? 'btn-soft' : 'btn-accent'}" onclick="openRestock('${x.id}')" title="Receive stock" aria-label="Receive stock"><i class="bi bi-box-arrow-in-down"></i>${stockOf(x) ? '' : ' Restock'}</button> <button class="btn btn-sm btn-soft" onclick="editProd('${x.id}')" aria-label="Edit"><i class="bi bi-pencil"></i></button> <button class="btn btn-sm btn-soft text-danger" onclick="delProd('${x.id}')" aria-label="Delete"><i class="bi bi-trash3"></i></button></td></tr>`).join('')
    : `<tr><td colspan="6" class="text-center text-muted py-4">No products yet. Add your first one.</td></tr>`;
}
function fillCatSelect() { pCat.innerHTML = '<option value="">Select category</option>' + DB.get('categories').map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join(''); }
function newProd() { prodForm.reset(); pId.value = ''; prodTitle.textContent = 'Add product'; fillCatSelect(); modal('prodModal').show(); }
function editProd(id) { const p = DB.get('products').find(x => x.id === id); fillCatSelect(); pId.value = id; pImg.value = p.image; pTitle.value = p.title; pDesc.value = p.description; pPrice.value = p.price; pStock.value = stockOf(p); pDisc.value = discOf(p); pCat.value = p.category; prodTitle.textContent = 'Edit product'; modal('prodModal').show(); }
function saveProd() {
  const d = { image: pImg.value.trim(), title: pTitle.value.trim(), description: pDesc.value.trim(), price: Number(pPrice.value), category: pCat.value };
  const stock = Number(pStock.value);
  if (pStock.value.trim() === '' || !Number.isInteger(stock) || stock < 0 || stock > 1000000) return toast('Stock must be a whole number, 0 or more.', 'danger');
  d.stock = stock;
  const disc = pDisc.value.trim() === '' ? 0 : Number(pDisc.value);
  if (!Number.isInteger(disc) || disc < 0 || disc > 90) return toast('Discount must be a whole number from 0 to 90.', 'danger');
  d.discount = disc;
  if (!d.image || !d.title || !d.description || !d.category || !(d.price > 0)) return toast('Fill in all fields. Price must be above 0.', 'danger');
  if (d.price > 10000000) return toast('Price is too large (maximum Rs. 10,000,000).', 'danger');
  if (!/^(https?:\/\/|data:image|kw:|art:|assets\/|\.\.\/assets\/)/i.test(d.image)) return toast('Image must be a valid URL', 'danger');
  const list = DB.get('products');
  let t; if (pId.value) { t = list.find(p => p.id === pId.value); Object.assign(t, d); } else { t = { id: uid('PRD'), ...d }; list.push(t); }
  if (!DB.set('products', list)) return; if (pId.value) syncStockAlert(t); if (window.refreshBell) refreshBell(); modal('prodModal').hide(); renderProds(); toast('Product saved');
}
function delProd(id) { if (!confirm('Delete this product?')) return; DB.set('products', DB.get('products').filter(p => p.id !== id)); DB.set('notifications', DB.get('notifications').filter(n => n.productId !== id)); if (window.refreshBell) refreshBell(); renderProds(); toast('Product deleted', 'secondary'); }

/* ---- receive new stock ---- */
function openRestock(id) {
  const p = DB.get('products').find(x => x.id === id); if (!p) return;
  rId.value = id; rName.textContent = p.title; rCur.textContent = stockOf(p); rQty.value = ''; rNew.textContent = stockOf(p);
  modal('restockModal').show(); setTimeout(() => rQty.focus(), 300);
}
function restockPreview() { const p = DB.get('products').find(x => x.id === rId.value), q = Math.floor(Number(rQty.value)) || 0; rNew.textContent = stockOf(p) + (q > 0 ? q : 0); }
function doRestock() {
  const q = Number(rQty.value);
  if (!Number.isInteger(q) || q < 1 || q > 1000000) return toast('Enter how many pieces you received (a whole number, 1 or more).', 'danger');
  const list = DB.get('products'), p = list.find(x => x.id === rId.value); if (!p) return;
  p.stock = stockOf(p) + q;
  if (!DB.set('products', list)) return;
  syncStockAlert(p); if (window.refreshBell) refreshBell();
  modal('restockModal').hide(); renderProds();
  toast(`${p.title}: ${q} added. ${p.stock} now in stock for every customer.`);
}

const NEXT = { Pending: ['Approved', 'Rejected'], Approved: ['Processing', 'Completed'], Processing: ['Completed'], Rejected: [], Completed: [], Cancelled: [] };
const BTN = { Approved: ['success', 'check2', 'Approve'], Rejected: ['danger', 'x-lg', 'Reject'], Processing: ['primary', 'gear', 'Processing'], Completed: ['dark', 'bag-check', 'Complete'] };
function renderOrders() {
  const list = DB.get('orders').sort((a, b) => b.date.localeCompare(a.date));
  orderRows.innerHTML = list.length ? list.map(o => `<tr><td class="fw-semibold">${o.id}</td><td>${esc(o.customerName)}</td><td>${esc(o.customerEmail)}</td><td>${new Date(o.date).toLocaleDateString()}</td>
    <td class="small">${o.items.map(i => `${esc(i.title)} × ${i.qty}`).join('<br>')}</td><td>${money(o.total)}</td><td>${statusBadge(o.status)}</td>
    <td class="text-nowrap"><button class="btn btn-sm btn-soft" onclick="viewOrder('${o.id}')" title="View details"><i class="bi bi-eye"></i></button> ${NEXT[o.status].map(s => `<button class="btn btn-sm btn-${BTN[s][0]}" onclick="setStatus('${o.id}','${s}')" title="${BTN[s][2]}"><i class="bi bi-${BTN[s][1]}"></i> ${BTN[s][2]}</button>`).join(' ')}</td></tr>`).join('')
    : `<tr><td colspan="8" class="text-center text-muted py-4">No orders yet.</td></tr>`;
}
function setStatus(id, s) {
  const l = DB.get('orders'), o = l.find(x => x.id === id);
  if (!NEXT[o.status].includes(s)) { toast(`This order is now ${o.status}, so it can not be marked ${s}.`, 'warning'); return renderOrders(); }   // e.g. customer cancelled meanwhile
  if (s === 'Rejected') returnStock(o);
  o.status = s; DB.set('orders', l); if (window.refreshBell) refreshBell(); renderOrders(); toast(`Order ${id} marked ${s}`);
}
function viewOrder(id) {
  const o = DB.get('orders').find(x => x.id === id);
  orderDetail.innerHTML = `<div class="d-flex justify-content-between mb-3"><div><h5 class="mb-0">${o.id}</h5><small class="text-muted">${new Date(o.date).toLocaleString()}</small></div>${statusBadge(o.status)}</div>
    <div class="row small mb-3"><div class="col-sm-6"><b>Customer</b><br>${esc(o.customerName)}<br>${esc(o.customerEmail)}<br>${esc(o.phone)}</div><div class="col-sm-6"><b>Delivery address</b><br>${esc(o.address)}</div></div>
    <table class="table table-sm"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th class="text-end">Subtotal</th></tr></thead><tbody>${o.items.map(i => `<tr><td>${esc(i.title)}</td><td>${money(i.price)}</td><td>${i.qty}</td><td class="text-end">${money(i.price * i.qty)}</td></tr>`).join('')}</tbody></table>
    ${o.subtotal !== undefined ? `<div class="text-end small mb-1">Subtotal: ${money(o.subtotal)}${o.discount ? `<br>Coupon ${esc(o.coupon)}: - ${money(o.discount)}` : ''}<br>Delivery${o.coupon && !o.delivery ? ` (${esc(o.coupon)})` : ''}: ${o.delivery ? money(o.delivery) : 'FREE'}</div>` : ''}<div class="text-end fs-5">Total: <strong class="price">${money(o.total)}</strong></div>`;
  modal('orderModal').show();
}

document.addEventListener('DOMContentLoaded', () => {
  if (page === 'admin-dashboard') { dashboard(); window.addEventListener('storage', e => { if (e.key === 'notifications' || e.key === 'products') { dashboard(); } }); }
  if (page === 'admin-categories') renderCats();
  if (page === 'admin-products') { renderProds(); const r = new URLSearchParams(location.search).get('restock'); if (r) openRestock(r); window.addEventListener('storage', e => e.key === 'products' && renderProds()); }
  if (page === 'admin-orders') { renderOrders(); window.addEventListener('storage', e => e.key === 'orders' && renderOrders()); }
});

/* ---- coupons ---- */
function renderCoupons() {
  feeTxt.textContent = DELIVERY_FEE.toLocaleString('en-PK');
  const l = DB.get('coupons');
  couponRows.innerHTML = l.length ? l.map(c => `<tr><td><span class="coupon-chip">${esc(c.code)}</span></td><td>${COUPON_TYPES[c.type]}</td><td>${c.type === 'percent' ? c.value + '%' : 'Free delivery'}</td><td>${c.used || 0}</td>
    <td><span class="badge rounded-pill text-bg-${c.active ? 'success' : 'secondary'}">${c.active ? 'Active' : 'Off'}</span></td>
    <td class="text-end text-nowrap"><button class="btn btn-sm btn-soft" onclick="editCoupon('${c.id}')" aria-label="Edit"><i class="bi bi-pencil"></i></button> <button class="btn btn-sm btn-soft text-danger" onclick="delCoupon('${c.id}')" aria-label="Delete"><i class="bi bi-trash3"></i></button></td></tr>`).join('')
    : '<tr><td colspan="6" class="text-center text-muted py-4">No coupons yet. Add your first one.</td></tr>';
}
function cpTypeChange() { cpValWrap.style.display = cpType.value === 'percent' ? '' : 'none'; }
function newCoupon() { cpId.value = ''; cpCode.value = ''; cpType.value = 'percent'; cpVal.value = 5; cpActive.checked = true; couponTitle.textContent = 'Add coupon'; cpTypeChange(); modal('couponModal').show(); }
function editCoupon(id) { const c = DB.get('coupons').find(x => x.id === id); cpId.value = id; cpCode.value = c.code; cpType.value = c.type; cpVal.value = c.value || 5; cpActive.checked = c.active; couponTitle.textContent = 'Edit coupon'; cpTypeChange(); modal('couponModal').show(); }
function saveCoupon() {
  const code = cpCode.value.trim().toUpperCase(), type = cpType.value, value = type === 'percent' ? Number(cpVal.value) : 0;
  if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return toast('Code must be 3 to 20 letters or numbers.', 'danger');
  if (type === 'percent' && (!Number.isInteger(value) || value < 1 || value > 90)) return toast('Discount must be a whole number from 1 to 90.', 'danger');
  const l = DB.get('coupons');
  if (l.some(c => c.code === code && c.id !== cpId.value)) return toast('That code already exists.', 'danger');
  if (cpId.value) Object.assign(l.find(c => c.id === cpId.value), { code, type, value, active: cpActive.checked });
  else l.push({ id: uid('CPN'), code, type, value, active: cpActive.checked, used: 0 });
  if (!DB.set('coupons', l)) return; modal('couponModal').hide(); renderCoupons(); toast('Coupon saved');
}
function delCoupon(id) { if (!confirm('Delete this coupon?')) return; DB.set('coupons', DB.get('coupons').filter(c => c.id !== id)); renderCoupons(); toast('Coupon deleted', 'secondary'); }
document.addEventListener('DOMContentLoaded', () => { if (page === 'admin-coupons') renderCoupons(); });
