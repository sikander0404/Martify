/* cart.js – shopping cart page */
function renderCart() {
  const prods = DB.get('products');
  const cart = getCart().filter(i => prods.some(p => p.id === i.productId));
  cart.forEach(i => { const m = maxFor(prods.find(p => p.id === i.productId)); if (m > 0 && i.qty > m) i.qty = m; });   // never more than 20 or than what is in stock
  saveCart(cart);
  if (!cart.length) {
    cartBox.innerHTML = `<div class="panel text-center p-5"><i class="bi bi-cart-x display-3 text-muted"></i><h4 class="mt-3">Your cart is empty</h4><p class="text-muted">Add a few products and they will show up here.</p><a href="shop.html#products" class="btn btn-accent">Browse products</a></div>`;
    return refreshBadge();
  }
  let total = 0, items = 0, oos = 0; const live = [];
  const rows = cart.map(i => {
    const p = prods.find(x => x.id === i.productId), avail = stockOf(p), cap = maxFor(p), out = avail === 0, sub = out ? 0 : salePrice(p) * i.qty;
    if (out) oos++; else { total += sub; items += i.qty; live.push({ price: salePrice(p), qty: i.qty }); }
    const note = out ? `<div class="small text-danger fw-semibold">Out of stock. Remove it to continue.</div>`
      : i.qty >= cap ? `<div class="small text-danger">${avail < MAX_QTY ? `Only ${avail} in stock` : `Maximum ${MAX_QTY} pieces per item`}</div>`
      : avail <= LOW_STOCK ? `<div class="small" style="color:#b45309">Only ${avail} left</div>` : '';
    const qtyBox = out ? `<span class="badge text-bg-danger">Out of stock</span>`
      : `<div class="btn-group btn-group-sm"><button class="btn btn-soft" onclick="chg('${p.id}',-1)" aria-label="Decrease quantity">−</button><span class="btn btn-soft disabled px-3 text-body">${i.qty}</span><button class="btn btn-soft" onclick="chg('${p.id}',1)" aria-label="Increase quantity" ${i.qty >= cap ? 'disabled' : ''}>+</button></div>`;
    return `<tr class="${out ? 'opacity-75' : ''}"><td><div class="d-flex align-items-center gap-3"><img class="thumb-sm" src="${esc(IMG(p.image))}" alt="" onerror="fbImg(this)"><div><div class="fw-semibold">${esc(p.title)}</div><small class="text-muted">${esc(catName(p.category))}</small>${note}</div></div></td>
      <td>${priceHTML(p)}</td>
      <td>${qtyBox}</td>
      <td class="fw-bold">${out ? '-' : money(sub)}</td><td><button class="btn btn-sm text-danger" onclick="del('${p.id}')" aria-label="Remove item"><i class="bi bi-trash3"></i></button></td></tr>`;
  }).join('');
  cartBox.innerHTML = `<div class="row g-4"><div class="col-lg-8"><div class="panel p-3 table-responsive"><table class="table mb-0"><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>
    <div class="col-lg-4"><div class="panel p-4"><h5 class="mb-3">Order total</h5><div class="d-flex justify-content-between mb-2"><span class="text-muted">Total items</span><strong>${items}</strong></div>
    <div id="couponBox" class="mt-3"></div><div class="mt-3 pt-3 border-top">${totalsHTML(calcTotals(live))}</div>
    ${oos || !items ? `<button class="btn btn-accent w-100 mt-4" disabled>Remove out-of-stock items to continue</button>` : `<a href="checkout.html" class="btn btn-accent w-100 mt-4">Proceed to checkout</a>`}<a href="shop.html#products" class="btn btn-soft w-100 mt-2">Continue shopping</a></div></div></div>`;
  refreshBadge();
  if (window.couponBox) drawCoupon();
}
/* coupon box: enter a code, see the one applied, remove it */
function drawCoupon() {
  const code = getApplied(), c = findCoupon(code);
  if (code && !c) setApplied(null);   // coupon was switched off or deleted meanwhile
  couponBox.innerHTML = c ? `<div class="d-flex justify-content-between align-items-center border rounded-3 p-2 px-3"><div><span class="coupon-chip">${esc(c.code)}</span><div class="small text-success">${c.type === 'percent' ? c.value + '% off your items' : 'Free delivery'}</div></div><button class="btn btn-sm text-danger" onclick="removeCoupon()">Remove</button></div>`
    : `<label class="form-label small text-muted mb-1" for="cpIn">Have a coupon code?</label><div class="input-group"><input id="cpIn" class="form-control text-uppercase" placeholder="Enter code" onkeydown="if(event.key==='Enter')applyCoupon()"><button class="btn btn-accent" onclick="applyCoupon()">Apply</button></div>`;
}
function applyCoupon() {
  const v = cpIn.value.trim().toUpperCase(); if (!v) return toast('Type a coupon code first', 'warning');
  if (!findCoupon(v)) return toast('That coupon code is not valid.', 'danger');
  setApplied(v); toast('Coupon applied'); renderCart();
}
function removeCoupon() { setApplied(null); toast('Coupon removed', 'secondary'); renderCart(); }
function chg(id, d) {
  const c = getCart(), i = c.find(x => x.productId === id); if (!i) return renderCart();
  const p = DB.get('products').find(x => x.id === id), cap = p ? maxFor(p) : 0;
  if (d > 0 && i.qty >= cap) { toast(p && stockOf(p) < MAX_QTY ? `Only ${stockOf(p)} in stock.` : `You can not add more than ${MAX_QTY} pieces of the same item.`, 'warning'); return renderCart(); }
  i.qty += d; saveCart(c.filter(x => x.qty > 0)); renderCart();
}
function del(id) { saveCart(getCart().filter(x => x.productId !== id)); toast('Item removed', 'secondary'); renderCart(); }
document.addEventListener('DOMContentLoaded', renderCart);
window.addEventListener('storage', e => { if (e.key === 'products') renderCart(); });
