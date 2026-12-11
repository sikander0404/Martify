/* orders.js – customer order tracking */
const FLOW = ['Pending', 'Approved', 'Processing', 'Completed'];
function trackerHTML(status) {
  if (status === 'Rejected') return `<div class="tracker"><div class="tstep done"><i class="bi bi-check"></i><div>Pending</div></div><div class="tstep bad"><i class="bi bi-x-lg"></i><div>Rejected</div></div></div>`;
  if (status === 'Cancelled') return `<div class="tracker"><div class="tstep done"><i class="bi bi-check"></i><div>Pending</div></div><div class="tstep bad"><i class="bi bi-slash-circle"></i><div>Cancelled</div></div></div>`;
  const idx = FLOW.indexOf(status), icons = ['hourglass-split', 'check2', 'box-seam', 'bag-check'];
  return `<div class="tracker">${FLOW.map((s, i) => `<div class="tstep ${i <= idx ? 'done' : ''}"><i class="bi bi-${icons[i]}"></i><div>${s}</div></div>`).join('')}</div>`;
}
function renderMyOrders() {
  const u = getUser(), list = DB.get('orders').filter(o => o.userId === u.id).sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) { ordersBox.innerHTML = `<div class="panel text-center p-5"><i class="bi bi-bag display-3 text-muted"></i><h4 class="mt-3">No orders yet</h4><a href="shop.html#products" class="btn btn-accent mt-2">Start shopping</a></div>`; return; }
  ordersBox.innerHTML = list.map(o => `<div class="panel p-4 mb-3"><div class="d-flex flex-wrap justify-content-between gap-2">
    <div><h6 class="mb-0">${o.id}</h6><small class="text-muted">${new Date(o.date).toLocaleString()}</small></div>
    <div class="text-end">${statusBadge(o.status)}<div class="price mt-1">${money(o.total)}</div></div></div>
    ${trackerHTML(o.status)}
    <div class="panel-flat p-3 small">${o.items.map(i => `<div class="d-flex justify-content-between"><span>${esc(i.title)} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join('')}${o.coupon || o.delivery !== undefined ? `<div class="border-top mt-2 pt-2">${o.discount ? `<div class="d-flex justify-content-between text-success"><span>Coupon ${esc(o.coupon)}</span><span>- ${money(o.discount)}</span></div>` : ''}<div class="d-flex justify-content-between"><span>Delivery${o.coupon && !o.delivery ? ` (${esc(o.coupon)})` : ''}</span><span>${o.delivery ? money(o.delivery) : 'FREE'}</span></div></div>` : ''}</div>
    ${CANCELLABLE.includes(o.status) ? `<div class="text-end mt-3"><button class="btn btn-sm btn-outline-danger" onclick="askCancel('${o.id}')"><i class="bi bi-x-circle"></i> Cancel order</button></div>` : ''}</div>`).join('');
}
let cancelId = null;
function askCancel(id) { cancelId = id; cancelOrderId.textContent = id; bootstrap.Modal.getOrCreateInstance(cancelModal).show(); }
function confirmCancel() {
  const list = DB.get('orders'), o = list.find(x => x.id === cancelId && x.userId === (getUser() || {}).id);
  bootstrap.Modal.getOrCreateInstance(cancelModal).hide();
  if (!o) return;
  if (!CANCELLABLE.includes(o.status)) { toast(`Sorry, this order is already ${o.status} and can not be cancelled now.`, 'warning'); return renderMyOrders(); }
  returnStock(o);
  o.status = 'Cancelled'; o.cancelledAt = new Date().toISOString();
  if (DB.set('orders', list)) toast(`Order ${o.id} has been cancelled.`, 'secondary');
  renderMyOrders();
}
document.addEventListener('DOMContentLoaded', renderMyOrders);
window.addEventListener('storage', e => { if (e.key === 'orders') renderMyOrders(); });
