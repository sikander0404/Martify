/* checkout.js – checkout + order placement */
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let placed = false;
const validPhone = v => /^[+0-9\s-]+$/.test(v) && v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 15;
document.addEventListener('DOMContentLoaded', () => {
  const u = getUser(), prods = DB.get('products'), cart = getCart().filter(i => prods.some(p => p.id === i.productId));
  if (!cart.length) { checkoutBox.innerHTML = `<div class="panel text-center p-5"><h4>Nothing to check out</h4><a href="shop.html#products" class="btn btn-accent mt-2">Browse products</a></div>`; return; }
  const lines = cart.map(i => { const p = prods.find(x => x.id === i.productId); return { productId: p.id, title: p.title, image: p.image, price: salePrice(p), originalPrice: p.price, qty: Math.min(i.qty, MAX_QTY) }; });
  const T = calcTotals(lines), total = T.total;
  /* stock check: reads the latest stock, so two customers can never buy the last piece */
  const stockProblems = () => {
    const fresh = DB.get('products');
    return lines.map(l => { const p = fresh.find(x => x.id === l.productId), have = stockOf(p);
      if (have === 0) return `"${esc(l.title)}" is out of stock.`;
      if (have < l.qty) return `Only ${have} of "${esc(l.title)}" left in stock (you have ${l.qty}).`;
      return ''; }).filter(Boolean);
  };
  const showStockErr = bad => { formErr.innerHTML = bad.join('<br>') + ' <a href="cart.html" class="alert-link">Go back to your cart to fix it.</a>'; formErr.classList.remove('d-none'); };
  const early = stockProblems(); if (early.length) showStockErr(early);
  cName.value = u.name; cEmail.value = u.email;
  summary.innerHTML = lines.map(l => `<div class="d-flex justify-content-between small mb-2"><span>${esc(l.title)} × ${l.qty}</span><span>${money(l.price * l.qty)}</span></div>`).join('') +
    `<div class="border-top pt-3 mt-3">${totalsHTML(T)}</div><a href="cart.html" class="small">Change coupon in cart</a>`;

  checkoutForm.addEventListener('submit', e => {
    e.preventDefault();
    if (placed) return;                       // block double submit
    const name = cName.value.trim(), email = cEmail.value.trim(), addr = cAddr.value.trim(), phone = cPhone.value.trim();
    if (!name || !emailRe.test(email) || addr.length < 8 || !validPhone(phone)) {
      formErr.textContent = 'Check your details: name, valid email, delivery address (8+ characters) and a 10–15 digit phone number are required.'; formErr.classList.remove('d-none'); return;
    }
    const bad = stockProblems(); if (bad.length) return showStockErr(bad);
    const order = { id: uid('ORD'), userId: u.id, customerName: name, customerEmail: email, address: addr, phone, items: lines, subtotal: T.subtotal, discount: T.discount, delivery: T.delivery, coupon: T.coupon ? T.coupon.code : null, total, status: 'Pending', date: new Date().toISOString() };
    placed = true; checkoutForm.querySelector('button[type=submit]').disabled = true;
    if (!DB.set('orders', [...DB.get('orders'), order])) { placed = false; checkoutForm.querySelector('button[type=submit]').disabled = false; return; }
    const fresh = DB.get('products');                     // take the bought pieces out of stock
    lines.forEach(l => { const p = fresh.find(x => x.id === l.productId); if (p) p.stock = Math.max(0, stockOf(p) - l.qty); });
    DB.set('products', fresh);
    lines.forEach(l => { const p = fresh.find(x => x.id === l.productId); if (p) syncStockAlert(p); });   // sold out? tell the admin
    if (T.coupon) { const cl = DB.get('coupons'), cc = cl.find(x => x.id === T.coupon.id); if (cc) { cc.used = (cc.used || 0) + 1; DB.set('coupons', cl); } }
    setApplied(null); saveCart([]); refreshBadge();
    orderIdText.textContent = order.id;
    new bootstrap.Modal(doneModal).show();
  });
});
