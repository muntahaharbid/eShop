const cartItemsContainer = document.querySelector('#cartItems');
const cartContent = document.querySelector('#cartContent');
const emptyCart = document.querySelector('#emptyCart');
const cartMessage = document.querySelector('#cartMessage');
const money = amount => `${new Intl.NumberFormat('ar').format(amount)} ر.س`;

function saveCart(cart) {
  localStorage.setItem(cartStorageKey, JSON.stringify(cart));
}

function getCartProduct(item) {
  return products.find(product => product.id === item.id);
}

function renderCart() {
  let cart = getSavedCart().filter(item => getCartProduct(item) && Number(item.quantity) > 0);
  // تحديث الاسم والسعر من بيانات المنتج الحالية حتى لا تبقى الأسعار القديمة في السلة.
  cart = cart.map(item => {
    const product = getCartProduct(item);
    return { id:product.id, name:product.name, price:product.price, quantity:Math.min(Math.floor(Number(item.quantity)), getProductStock(product)) };
  }).filter(item => item.quantity > 0);
  saveCart(cart);
  updateCartBadge();

  const hasItems = cart.length > 0;
  emptyCart.hidden = hasItems;
  cartContent.hidden = !hasItems;
  if (!hasItems) return;

  cartItemsContainer.innerHTML = cart.map(item => {
    const product = getCartProduct(item);
    return `<article class="cart-item rounded-4 p-3 p-md-4">
      <div class="row align-items-center g-3">
        <div class="col-auto"><img class="cart-product-image rounded-3" src="${escapeHTML(productImagePath(product))}" alt="" width="84" height="72"></div>
        <div class="col"><h2 class="h6 fw-bold mb-1">${escapeHTML(product.name)}</h2><p class="small text-secondary mb-1">${money(product.price)} للقطعة</p><span class="small text-secondary">المتاح: ${getProductStock(product)}</span></div>
        <div class="col-12 col-md-auto"><div class="quantity-control" role="group" aria-label="تعديل كمية ${escapeHTML(product.name)}">
          <button type="button" class="quantity-button" data-decrease="${product.id}" aria-label="تقليل كمية ${escapeHTML(product.name)}">−</button>
          <output class="quantity-value" aria-live="polite">${item.quantity}</output>
          <button type="button" class="quantity-button" data-increase="${product.id}" aria-label="زيادة كمية ${escapeHTML(product.name)}" ${item.quantity >= getProductStock(product) ? 'disabled' : ''}>+</button>
        </div></div>
        <div class="col-12 col-md-auto text-md-end"><strong class="d-block">${money(product.price * item.quantity)}</strong><button class="btn btn-link text-danger p-0 small mt-2" type="button" data-remove="${product.id}">إزالة</button></div>
      </div>
    </article>`;
  }).join('');

  const subtotalValue = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountValue = subtotalValue >= 200 ? Math.round(subtotalValue * 0.10) : 0;
  document.querySelector('#subtotal').textContent = money(subtotalValue);
  document.querySelector('#discount').textContent = discountValue ? `− ${money(discountValue)}` : money(0);
  document.querySelector('#total').textContent = money(subtotalValue - discountValue);
}

function changeQuantity(productId, difference, controlSelector) {
  const cart = getSavedCart();
  const item = cart.find(row => row.id === productId);
  const product = products.find(row => row.id === productId);
  if (!item || !product) return;
  const nextQuantity = Number(item.quantity) + difference;
  if (nextQuantity < 1 || nextQuantity > getProductStock(product)) return;
  item.quantity = nextQuantity;
  saveCart(cart);
  renderCart();
  document.querySelector(controlSelector)?.focus();
}

cartItemsContainer.addEventListener('click', event => {
  const increase = event.target.closest('[data-increase]');
  const decrease = event.target.closest('[data-decrease]');
  const remove = event.target.closest('[data-remove]');
  if (increase) changeQuantity(increase.dataset.increase, 1, `[data-increase="${increase.dataset.increase}"]`);
  if (decrease) changeQuantity(decrease.dataset.decrease, -1, `[data-decrease="${decrease.dataset.decrease}"]`);
  if (remove) {
    const product = products.find(row => row.id === remove.dataset.remove);
    if (!window.confirm(`هل تريدين إزالة ${product?.name || 'هذا المنتج'} من السلة؟`)) return;
    saveCart(getSavedCart().filter(row => row.id !== remove.dataset.remove));
    cartMessage.textContent = 'تمت إزالة المنتج من السلة.';
    cartMessage.className = 'alert alert-success';
    cartMessage.hidden = false;
    renderCart();
  }
});

document.querySelector('#clearCart').addEventListener('click', () => {
  if (!getSavedCart().length) return;
  if (!window.confirm('هل تريدين تفريغ السلة بالكامل؟ لا يمكن التراجع عن هذا الإجراء.')) return;
  saveCart([]);
  cartMessage.textContent = 'تم تفريغ السلة.';
  cartMessage.className = 'alert alert-success';
  cartMessage.hidden = false;
  renderCart();
});

renderCart();
window.addEventListener('nuqta-data-change', event => {
  if ([productsStorageKey, inventoryStorageKey, cartStorageKey, null].includes(event.detail.key)) renderCart();
});
