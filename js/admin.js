const adminProducts = document.querySelector('#adminProducts');
const adminOrders = document.querySelector('#adminOrders');
const adminMessage = document.querySelector('#adminMessage');
const noAdminOrders = document.querySelector('#noAdminOrders');
const adminMoney = amount => `${new Intl.NumberFormat('ar').format(amount)} ر.س`;
const orderStatusLabels = { Pending:'قيد الانتظار', Confirmed:'مؤكد', Shipped:'تم الشحن', Delivered:'تم التسليم', Cancelled:'ملغي' };

function showAdminMessage(message, isError = false) {
  adminMessage.textContent = message;
  adminMessage.className = `alert ${isError ? 'alert-danger' : 'alert-success'}`;
  adminMessage.hidden = false;
}

function updateMetrics(orders) {
  document.querySelector('#metricProducts').textContent = products.length;
  document.querySelector('#metricActive').textContent = products.filter(product => product.status === 'active' && getProductStock(product) > 0).length;
  document.querySelector('#metricLowStock').textContent = products.filter(product => product.status === 'active' && getProductStock(product) <= 5).length;
  document.querySelector('#metricPending').textContent = orders.filter(order => order.status === 'Pending').length;
  document.querySelector('#metricOrders').textContent = orders.length;
  const orderValue = orders.filter(order => order.status !== 'Cancelled').reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  document.querySelector('#metricOrderValue').textContent = adminMoney(orderValue);
  renderOrderStatusChart(orders);
}

function renderOrderStatusChart(orders) {
  const statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  const counts = statuses.map(status => orders.filter(order => order.status === status).length);
  const maxCount = Math.max(1, ...counts);
  const labels = statuses.map(status => orderStatusLabels[status]);
  const bars = counts.map((count, index) => {
    const height = Math.round((count / maxCount) * 132);
    const x = 52 + index * 116;
    const y = 176 - height;
    return `<g><rect x="${x}" y="${y}" width="54" height="${height}" rx="10" fill="${index === 4 ? '#d87555' : '#9eb49c'}"/><text x="${x + 27}" y="${Math.max(28, y - 10)}" text-anchor="middle" font-size="16" font-weight="700" fill="#242620">${count}</text><text x="${x + 27}" y="210" text-anchor="middle" direction="rtl" font-size="12" fill="#55584f">${labels[index]}</text></g>`;
  }).join('');
  document.querySelector('#orderStatusChart').innerHTML = `<svg viewBox="0 0 640 240" class="status-chart" aria-hidden="true"><line x1="32" y1="176" x2="620" y2="176" stroke="#deded7"/>${bars}</svg>`;
}

function renderAdminProducts() {
  adminProducts.innerHTML = products.map(product => `<tr data-product-row="${escapeHTML(product.id)}">
    <th scope="row"><div class="d-flex align-items-center gap-2"><img class="admin-product-thumb" src="${escapeHTML(productImagePath(product))}" alt="" width="48" height="42"><span><span class="d-block fw-bold">${escapeHTML(product.name)}</span><span class="small text-secondary">${escapeHTML(product.id)}</span></span></div></th>
    <td>${escapeHTML(categories.find(category => category.id === product.category)?.name || 'أخرى')}</td>
    <td><label class="visually-hidden" for="price-${escapeHTML(product.id)}">سعر ${escapeHTML(product.name)}</label><input id="price-${escapeHTML(product.id)}" class="form-control form-control-sm admin-number" type="number" min="1" max="1000000" step="1" value="${Number(product.price) || 0}" data-price></td>
    <td><label class="visually-hidden" for="stock-${escapeHTML(product.id)}">مخزون ${escapeHTML(product.name)}</label><input id="stock-${escapeHTML(product.id)}" class="form-control form-control-sm admin-number" type="number" min="0" max="9999" step="1" value="${getProductStock(product)}" data-stock></td>
    <td><label class="visually-hidden" for="status-${escapeHTML(product.id)}">حالة ${escapeHTML(product.name)}</label><select id="status-${escapeHTML(product.id)}" class="form-select form-select-sm" data-status><option value="active" ${product.status === 'active' ? 'selected' : ''}>متاح</option><option value="inactive" ${product.status === 'inactive' ? 'selected' : ''}>مخفي</option><option value="deleted" ${product.status === 'deleted' ? 'selected' : ''}>مؤرشف</option></select></td>
    <td class="d-flex gap-2"><button class="btn btn-dark btn-sm rounded-pill" type="button" data-save-product="${escapeHTML(product.id)}">حفظ</button><button class="btn btn-outline-danger btn-sm rounded-pill" type="button" data-delete-product="${escapeHTML(product.id)}" ${product.status === 'deleted' ? 'disabled' : ''}>حذف</button></td>
  </tr>`).join('');
}

function fillImageChoices() {
  const imageSelect = document.querySelector('#newProductImage');
  while (imageSelect.options.length > 1) imageSelect.remove(1);
  products.forEach(product => {
    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = `صورة: ${product.name}`;
    imageSelect.append(option);
  });
}

function persistProductsAndInventory(updatedProducts, inventory) {
  const oldProducts = localStorage.getItem(productsStorageKey);
  const oldInventory = localStorage.getItem(inventoryStorageKey);
  try {
    saveProducts(updatedProducts);
    if (inventory) saveInventory(inventory);
    products.splice(0, products.length, ...updatedProducts);
    return true;
  } catch {
    if (oldProducts === null) localStorage.removeItem(productsStorageKey); else localStorage.setItem(productsStorageKey, oldProducts);
    if (oldInventory === null) localStorage.removeItem(inventoryStorageKey); else localStorage.setItem(inventoryStorageKey, oldInventory);
    return false;
  }
}

function allowedStatuses(status) {
  const transitions = {
    Pending:['Confirmed', 'Cancelled'],
    Confirmed:['Shipped', 'Cancelled'],
    Shipped:['Delivered'],
    Delivered:[],
    Cancelled:[]
  };
  return transitions[status] || [];
}

function renderAdminOrders(orders = getSavedOrders()) {
  const query = document.querySelector('#adminOrderSearch').value.trim().toLocaleLowerCase('ar');
  const statusFilter = document.querySelector('#adminOrderStatus').value;
  const filteredOrders = orders.filter(order => {
    const searchable = [order.id, order.customer?.name, order.customer?.phone, ...(order.items || []).map(item => item.name)].join(' ').toLocaleLowerCase('ar');
    return (statusFilter === 'all' || order.status === statusFilter) && searchable.includes(query);
  });
  noAdminOrders.hidden = orders.length > 0;
  noFilteredOrders.hidden = filteredOrders.length > 0 || orders.length === 0;
  adminOrders.innerHTML = filteredOrders.map(order => {
    const status = Object.prototype.hasOwnProperty.call(orderStatusLabels, order.status) ? order.status : 'Pending';
    const options = [status, ...allowedStatuses(status)].map(value => `<option value="${value}" ${value === status ? 'selected' : ''}>${orderStatusLabels[value]}</option>`).join('');
    const itemSummary = (order.items || []).map(item => `${escapeHTML(item.name)} × ${Number(item.quantity) || 0}`).join('، ');
    const itemDetails = (order.items || []).map(item => `<li class="d-flex justify-content-between gap-3 py-1"><span>${escapeHTML(item.name)} × ${Number(item.quantity) || 0}</span><strong>${adminMoney((Number(item.price) || 0) * (Number(item.quantity) || 0))}</strong></li>`).join('');
    const date = new Date(order.createdAt);
    const dateLabel = Number.isNaN(date.getTime()) ? 'تاريخ غير معروف' : date.toLocaleString('ar');
    return `<article class="admin-order-card rounded-4 p-3 p-md-4">
      <div class="row g-3 align-items-center">
        <div class="col-md"><span class="small text-secondary">رقم الطلب</span><h3 class="h6 fw-bold mt-1">${escapeHTML(order.id)}</h3><span class="small text-secondary">${escapeHTML(dateLabel)}</span></div>
        <div class="col-md-4"><span class="small text-secondary">العميل</span><p class="mb-1 fw-bold">${escapeHTML(order.customer?.name || '—')}</p><span class="small text-secondary">${escapeHTML(itemSummary)}</span></div>
        <div class="col-6 col-md-2"><span class="small text-secondary">الإجمالي</span><p class="mb-0 fw-bold">${adminMoney(Number(order.total) || 0)}</p></div>
        <div class="col-6 col-md-3"><label class="form-label small" for="order-${escapeHTML(order.id)}">حالة الطلب</label><select class="form-select form-select-sm" id="order-${escapeHTML(order.id)}" data-order-status="${escapeHTML(order.id)}">${options}</select></div>
      </div>
      <details class="mt-3"><summary class="details-summary">عرض تفاصيل الطلب</summary><ul class="list-unstyled mt-2 mb-3">${itemDetails}</ul><p class="small mb-1">الهاتف: ${escapeHTML(order.customer?.phone || '—')}</p><p class="small mb-1">العنوان: ${escapeHTML(order.customer?.address || '—')}</p><p class="small mb-0">المجموع: ${adminMoney(Number(order.subtotal) || 0)} — الخصم: ${adminMoney(Number(order.discount) || 0)}</p></details>
    </article>`;
  }).join('');
}

adminProducts.addEventListener('click', event => {
  const deleteButton = event.target.closest('[data-delete-product]');
  if (deleteButton) {
    const product = products.find(item => item.id === deleteButton.dataset.deleteProduct);
    if (!product || product.status === 'deleted') return;
    if (!window.confirm(`هل تريدين حذف «${product.name}» من المتجر؟ سيُؤرشف المنتج حتى تبقى تفاصيل الطلبات السابقة محفوظة.`)) return;
    const updatedProducts = products.map(item => item.id === product.id ? { ...item, status:'deleted' } : item);
    if (!persistProductsAndInventory(updatedProducts)) {
      showAdminMessage('تعذّر حذف المنتج في المتصفح. حاولي مرة أخرى.', true);
      return;
    }
    showAdminMessage(`تمت أرشفة ${product.name}. يمكنك إعادته إلى المتجر باختيار «متاح».`);
    renderAdminProducts();
    updateMetrics(getSavedOrders());
    return;
  }
  const button = event.target.closest('[data-save-product]');
  if (!button) return;
  const row = button.closest('[data-product-row]');
  const product = products.find(item => item.id === button.dataset.saveProduct);
  const price = Number(row.querySelector('[data-price]').value);
  const stock = Number(row.querySelector('[data-stock]').value);
  const status = row.querySelector('[data-status]').value;
  if (!product || !Number.isInteger(price) || price < 1 || price > 1000000 || !Number.isInteger(stock) || stock < 0 || stock > 9999) {
    const message = 'تحققي من السعر والمخزون: السعر من 1 إلى 1,000,000، والمخزون عدد صحيح من 0 إلى 9,999.';
    showAdminMessage(message, true);
    return;
  }
  if (status === 'deleted' && product.status !== 'deleted' && !window.confirm(`أرشفة «${product.name}» وإخفاؤه من المتجر؟`)) {
    row.querySelector('[data-status]').value = product.status;
    return;
  }
  const updatedProducts = products.map(item => item.id === product.id ? { ...item, price, stock, status } : item);
  const inventory = getSavedInventory();
  inventory[product.id] = stock;
  if (persistProductsAndInventory(updatedProducts, inventory)) {
    showAdminMessage(`تم حفظ التغييرات على ${product.name}.`);
    renderAdminProducts();
    updateMetrics(getSavedOrders());
  } else {
    showAdminMessage('تعذّر الحفظ في المتصفح. حاولي مرة أخرى.', true);
  }
});

document.querySelector('#addProductForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const name = String(formData.get('name')).trim();
  const description = String(formData.get('description')).trim();
  const category = String(formData.get('category'));
  const price = Number(formData.get('price'));
  const stock = Number(formData.get('stock'));
  const imageProduct = products.find(product => product.id === formData.get('imageProduct'));
  if (!name || !description || !categories.some(item => item.id === category) || !imageProduct || !Number.isInteger(price) || price < 1 || !Number.isInteger(stock) || stock < 0) {
    showAdminMessage('راجعي بيانات المنتج وتأكدي من اختيار صورة صالحة.', true);
    return;
  }
  let id = `new-${Date.now().toString(36)}`;
  while (products.some(product => product.id === id)) id += '-1';
  const newProduct = { id, name, category, price, description, icon:imageProduct.icon, image:imageProduct.image, stock, status:'active', featured:false };
  const updatedProducts = [...products, newProduct];
  const inventory = getSavedInventory();
  inventory[id] = stock;
  if (!persistProductsAndInventory(updatedProducts, inventory)) {
    showAdminMessage('تعذّر حفظ المنتج في المتصفح. حاولي مرة أخرى.', true);
    return;
  }
  form.reset();
  showAdminMessage(`تمت إضافة المنتج «${name}» إلى المتجر.`);
  renderAdminProducts();
  fillImageChoices();
  updateMetrics(getSavedOrders());
});

adminOrders.addEventListener('change', event => {
  const select = event.target.closest('[data-order-status]');
  if (!select) return;
  const orders = getSavedOrders();
  const order = orders.find(item => item.id === select.dataset.orderStatus);
  const nextStatus = select.value;
  if (!order || !allowedStatuses(order.status).includes(nextStatus)) {
    select.value = order?.status || 'Pending';
    showAdminMessage('هذا الانتقال غير مسموح لحالة الطلب الحالية.', true);
    return;
  }
  const statusLabel = orderStatusLabels[nextStatus];
  if (!window.confirm(`تأكيد تغيير حالة الطلب إلى «${statusLabel}»؟${nextStatus === 'Cancelled' ? ' ستُعاد الكميات إلى المخزون.' : ''}`)) {
    select.value = order.status;
    return;
  }

  const oldInventory = localStorage.getItem(inventoryStorageKey);
  const oldOrders = localStorage.getItem(ordersStorageKey);
  const inventory = getSavedInventory();
  if (nextStatus === 'Cancelled' && !order.stockRestored) {
    (order.items || []).forEach(item => {
      const product = products.find(row => row.id === item.id);
      if (product) inventory[item.id] = getProductStock(product) + Number(item.quantity);
    });
    order.stockRestored = true;
  }
  order.status = nextStatus;
  try {
    if (nextStatus === 'Cancelled') saveInventory(inventory);
    localStorage.setItem(ordersStorageKey, JSON.stringify(orders));
    showAdminMessage(`تم تحديث حالة الطلب إلى «${statusLabel}».`);
    renderAdminOrders(orders);
    updateMetrics(orders);
  } catch {
    if (oldInventory === null) localStorage.removeItem(inventoryStorageKey); else localStorage.setItem(inventoryStorageKey, oldInventory);
    if (oldOrders === null) localStorage.removeItem(ordersStorageKey); else localStorage.setItem(ordersStorageKey, oldOrders);
    showAdminMessage('تعذّر حفظ الحالة. لم يكتمل التغيير؛ حاولي مرة أخرى.', true);
    renderAdminOrders(getSavedOrders());
  }
});

document.querySelector('#adminOrderSearch').addEventListener('input', () => renderAdminOrders());
document.querySelector('#adminOrderStatus').addEventListener('change', () => renderAdminOrders());
document.querySelector('#clearOrderFilters').addEventListener('click', () => {
  document.querySelector('#adminOrderSearch').value = '';
  document.querySelector('#adminOrderStatus').value = 'all';
  renderAdminOrders();
  document.querySelector('#adminOrderSearch').focus();
});

const currentOrders = getSavedOrders();
fillImageChoices();
renderAdminProducts();
renderAdminOrders(currentOrders);
updateMetrics(currentOrders);
updateCartBadge();
window.addEventListener('nuqta-data-change', event => {
  if ([productsStorageKey, inventoryStorageKey, cartStorageKey, ordersStorageKey, null].includes(event.detail.key)) {
    renderAdminProducts();
    renderAdminOrders();
    updateMetrics(getSavedOrders());
    updateCartBadge();
  }
});
