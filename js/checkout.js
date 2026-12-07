const checkoutForm = document.querySelector('#checkoutForm');
const checkoutMessage = document.querySelector('#checkoutMessage');
const checkoutItems = document.querySelector('#checkoutItems');
const checkoutLayout = document.querySelector('#checkoutLayout');
const emptyCheckout = document.querySelector('#emptyCheckout');
const money = amount => `${new Intl.NumberFormat('ar').format(amount)} ر.س`;
let submittingOrder = false;

function getCheckoutCart() {
  return getSavedCart().map(item => {
    const product = products.find(row => row.id === item.id);
    return product ? { product, quantity:Number(item.quantity) } : null;
  }).filter(Boolean);
}
function calculateCheckoutTotals(items) {
  const subtotal = items.reduce((sum, row) => sum + row.product.price * row.quantity, 0);
  const discount = subtotal >= 200 ? Math.round(subtotal * 0.10) : 0;
  return { subtotal, discount, total:subtotal - discount };
}
function showCheckoutError(message) {
  checkoutMessage.textContent = message;
  checkoutMessage.className = 'alert alert-danger';
  checkoutMessage.hidden = false;
}
function renderCheckout() {
  const items = getCheckoutCart();
  const hasItems = items.length > 0;
  checkoutLayout.hidden = !hasItems;
  emptyCheckout.hidden = hasItems;
  if (!hasItems) return;
  checkoutItems.innerHTML = items.map(row => `<div class="d-flex justify-content-between gap-2 small"><span>${escapeHTML(row.product.name)} × ${row.quantity}</span><strong>${money(row.product.price * row.quantity)}</strong></div>`).join('');
  const totals = calculateCheckoutTotals(items);
  document.querySelector('#checkoutSubtotal').textContent = money(totals.subtotal);
  document.querySelector('#checkoutDiscount').textContent = totals.discount ? `− ${money(totals.discount)}` : money(0);
  document.querySelector('#checkoutTotal').textContent = money(totals.total);
}
function makeOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const existingIds = new Set(getSavedOrders().map(order => order.id));
  let orderId;
  do { orderId = `NQ-${datePart}-${Math.floor(100000 + Math.random() * 900000)}`; }
  while (existingIds.has(orderId));
  return orderId;
}
function showArabicPhone(value) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit) >= 0 ? '٠١٢٣٤٥٦٧٨٩'.indexOf(digit) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)));
}

checkoutForm.addEventListener('submit', event => {
  event.preventDefault();
  if (submittingOrder) return;
  const customerName = document.querySelector('#customerName');
  const customerPhone = document.querySelector('#customerPhone');
  const customerAddress = document.querySelector('#customerAddress');
  // امسحي رسالة المحاولة السابقة قبل فحص الهاتف مرة أخرى.
  customerPhone.setCustomValidity('');
  const fieldChecks = [
    [customerName, 'customerNameError', customerName.value.trim().length >= 2, 'اكتبي اسمًا لا يقل عن حرفين.'],
    [customerPhone, 'customerPhoneError', customerPhone.value.trim() !== '' && customerPhone.checkValidity(), 'أدخلي رقم هاتف من 8 إلى 20 خانة.'],
    [customerAddress, 'customerAddressError', customerAddress.value.trim().length >= 6, 'اكتبي عنوانًا لا يقل عن 6 أحرف.']
  ];
  let fieldsAreValid = true;
  fieldChecks.forEach(([input, errorId, valid, message]) => {
    const error = document.querySelector(`#${errorId}`);
    input.setAttribute('aria-invalid', String(!valid));
    input.setCustomValidity(valid ? '' : message);
    error.textContent = valid ? '' : message;
    error.hidden = valid;
    if (!valid) fieldsAreValid = false;
  });
  if (!fieldsAreValid) { checkoutForm.reportValidity(); return; }
  const items = getCheckoutCart();
  if (!items.length) { renderCheckout(); return; }
  for (const row of items) {
    if (row.product.status !== 'active') {
      showCheckoutError(`${row.product.name} لم يعد متاحًا. أزيليه من السلة قبل إتمام الطلب.`);
      return;
    }
    if (!Number.isInteger(row.quantity) || row.quantity < 1 || row.quantity > getProductStock(row.product)) {
      showCheckoutError(`الكمية المتاحة من ${row.product.name} تغيّرت. راجعي السلة قبل التأكيد.`);
      return;
    }
  }

  const totals = calculateCheckoutTotals(items);
  const finalItems = items.map(row => `${row.product.name} × ${row.quantity}`).join('، ');
  if (!window.confirm(`راجعي ملخص الطلب:\n${finalItems}\nالإجمالي: ${money(totals.total)}\n\nتأكيد الطلب التجريبي؟`)) return;
  submittingOrder = true;
  const submitButton = document.querySelector('#submitOrder');
  submitButton.disabled = true;

  const formData = new FormData(checkoutForm);
  const order = {
    id:makeOrderNumber(),
    createdAt:new Date().toISOString(),
    status:'Pending',
    customer:{ name:formData.get('customerName').trim(), phone:showArabicPhone(formData.get('customerPhone').trim()), address:formData.get('customerAddress').trim() },
    items:items.map(row => ({ id:row.product.id, name:row.product.name, price:row.product.price, quantity:row.quantity })),
    subtotal:totals.subtotal, discount:totals.discount, total:totals.total,
    stockRestored:false
  };

  const oldInventory = localStorage.getItem(inventoryStorageKey);
  const oldOrders = localStorage.getItem(ordersStorageKey);
  const oldCart = localStorage.getItem(cartStorageKey);
  const inventory = getSavedInventory();
  items.forEach(row => { inventory[row.product.id] = getProductStock(row.product) - row.quantity; });
  try {
    saveInventory(inventory);
    localStorage.setItem(ordersStorageKey, JSON.stringify([order, ...getSavedOrders()]));
    localStorage.setItem(cartStorageKey, '[]');
  } catch {
    if (oldInventory === null) localStorage.removeItem(inventoryStorageKey); else localStorage.setItem(inventoryStorageKey, oldInventory);
    if (oldOrders === null) localStorage.removeItem(ordersStorageKey); else localStorage.setItem(ordersStorageKey, oldOrders);
    if (oldCart === null) localStorage.removeItem(cartStorageKey); else localStorage.setItem(cartStorageKey, oldCart);
    submittingOrder = false;
    submitButton.disabled = false;
    showCheckoutError('تعذّر حفظ الطلب في المتصفح. تأكدي من إعدادات التخزين ثم حاولي مجددًا.');
    return;
  }

  checkoutForm.hidden = true;
  const success = document.querySelector('#checkoutSuccess');
  success.innerHTML = `<h2 class="h4 fw-bold">تم تأكيد طلبك التجريبي</h2><p>رقم الطلب: <strong>${order.id}</strong></p><p>الحالة: <strong>قيد الانتظار (Pending)</strong></p><p class="text-secondary">الإجمالي: ${money(order.total)} — حُفظ الطلب والمخزون في هذا المتصفح.</p><a class="btn btn-accent rounded-pill px-4" href="orders.html">عرض طلباتي</a>`;
  success.hidden = false;
  updateCartBadge();
  checkoutMessage.textContent = 'تم حفظ الطلب بنجاح.';
  checkoutMessage.className = 'alert alert-success';
  checkoutMessage.hidden = false;
});

renderCheckout();
updateCartBadge();
window.addEventListener('nuqta-data-change', event => {
  if ([productsStorageKey, inventoryStorageKey, cartStorageKey, null].includes(event.detail.key)) renderCheckout();
  if ([cartStorageKey, null].includes(event.detail.key)) updateCartBadge();
});
