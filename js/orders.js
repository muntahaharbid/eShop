const ordersList = document.querySelector('#ordersList');
const emptyOrders = document.querySelector('#emptyOrders');
const ordersMessage = document.querySelector('#ordersMessage');
const statusNames = { Pending:'قيد الانتظار', Confirmed:'مؤكد', Shipped:'تم الشحن', Delivered:'تم التسليم', Cancelled:'ملغي' };
const orderMoney = amount => `${new Intl.NumberFormat('ar').format(amount)} ر.س`;

function saveOrders(orders) {
  localStorage.setItem(ordersStorageKey, JSON.stringify(orders));
}
function renderOrders() {
  const orders = getSavedOrders();
  emptyOrders.hidden = orders.length > 0;
  if (!orders.length) { ordersList.innerHTML = ''; updateCartBadge(); return; }
  ordersList.innerHTML = orders.map(order => {
    const date = new Date(order.createdAt);
    const dateText = Number.isNaN(date.getTime()) ? 'تاريخ غير معروف' : date.toLocaleString('ar');
    const status = Object.hasOwn(statusNames, order.status) ? order.status : 'Pending';
    const itemRows = (order.items || []).map(item => `<li class="d-flex justify-content-between gap-3 py-1"><span>${escapeHTML(item.name)} × ${Number(item.quantity) || 0}</span><strong>${orderMoney((Number(item.price) || 0) * (Number(item.quantity) || 0))}</strong></li>`).join('');
    const canCancel = order.status === 'Pending' && !order.stockRestored;
    return `<article class="order-card rounded-4 p-4">
      <div class="d-flex flex-column flex-md-row justify-content-between gap-3">
        <div><p class="small text-secondary mb-1">رقم الطلب</p><h2 class="h5 fw-bold">${escapeHTML(order.id)}</h2><p class="small text-secondary mb-0">${escapeHTML(dateText)}</p></div>
        <div class="text-md-end"><span class="status-badge status-${status}">${statusNames[status]}</span><p class="fw-bold mt-2 mb-0">الإجمالي: ${orderMoney(Number(order.total) || 0)}</p></div>
      </div>
      <details class="mt-3"><summary class="details-summary">تفاصيل الطلب</summary>
        <ul class="list-unstyled mt-3 mb-2">${itemRows}</ul><hr>
        <p class="small mb-1">الاسم: ${escapeHTML(order.customer?.name || '—')}</p><p class="small mb-1">الهاتف: ${escapeHTML(order.customer?.phone || '—')}</p><p class="small mb-0">العنوان: ${escapeHTML(order.customer?.address || '—')}</p>
      </details>
      ${canCancel ? `<button class="btn btn-outline-danger btn-sm rounded-pill mt-3" type="button" data-cancel="${escapeHTML(order.id)}">إلغاء الطلب</button>` : ''}
    </article>`;
  }).join('');
  updateCartBadge();
}

ordersList.addEventListener('click', event => {
  const button = event.target.closest('[data-cancel]');
  if (!button) return;
  const orders = getSavedOrders();
  const order = orders.find(item => item.id === button.dataset.cancel);
  if (!order || order.status !== 'Pending' || order.stockRestored) return;
  if (!window.confirm(`هل تريدين إلغاء الطلب ${order.id}؟ ستُعاد كمياته إلى المخزون.`)) return;
  const inventory = getSavedInventory();
  (order.items || []).forEach(item => {
    const product = products.find(row => row.id === item.id);
    if (product) inventory[item.id] = getProductStock(product) + Number(item.quantity);
  });
  order.status = 'Cancelled';
  order.stockRestored = true;
  const oldInventory = localStorage.getItem(inventoryStorageKey);
  const oldOrders = localStorage.getItem(ordersStorageKey);
  try {
    saveInventory(inventory);
    saveOrders(orders);
    ordersMessage.textContent = 'أُلغي الطلب وأُعيدت الكميات إلى المخزون.';
    ordersMessage.className = 'alert alert-success';
    ordersMessage.hidden = false;
    renderOrders();
  } catch {
    if (oldInventory === null) localStorage.removeItem(inventoryStorageKey); else localStorage.setItem(inventoryStorageKey, oldInventory);
    if (oldOrders === null) localStorage.removeItem(ordersStorageKey); else localStorage.setItem(ordersStorageKey, oldOrders);
    ordersMessage.textContent = 'تعذّر حفظ التغيير. حاولي مرة أخرى.';
    ordersMessage.className = 'alert alert-danger';
    ordersMessage.hidden = false;
  }
});

renderOrders();
window.addEventListener('nuqta-data-change', event => {
  if ([ordersStorageKey, inventoryStorageKey, cartStorageKey, null].includes(event.detail.key)) renderOrders();
});
