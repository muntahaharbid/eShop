const detailContainer = document.querySelector('#productDetails');
const productId = new URLSearchParams(window.location.search).get('id');

function renderProductDetails() {
  const selectedProduct = products.find(item => item.id === productId && item.status === 'active');
  if (!selectedProduct) {
    detailContainer.innerHTML = '<div class="empty-state rounded-4 p-5 text-center"><h1 class="h4">لم نعثر على هذا المنتج أو لم يعد متاحًا</h1><a class="btn btn-dark rounded-pill mt-3" href="products.html">العودة إلى المنتجات</a></div>';
    return;
  }

  const categoryName = categories.find(item => item.id === selectedProduct.category)?.name || 'أخرى';
  const stock = getProductStock(selectedProduct);
  const available = stock > 0;
  detailContainer.innerHTML = `<div class="row g-5 align-items-center">
    <div class="col-md-6"><img class="detail-photo rounded-5" src="${escapeHTML(productImagePath(selectedProduct))}" alt="${escapeHTML(selectedProduct.name)}" width="640" height="440"></div>
    <div class="col-md-6"><span class="eyebrow">${escapeHTML(categoryName)}</span><h1 class="display-5 fw-bold mt-2">${escapeHTML(selectedProduct.name)}</h1>
      <p class="lead text-secondary">${escapeHTML(selectedProduct.description)}</p><p class="display-6 fw-bold">${selectedProduct.price} ر.س</p>
      <p class="${available ? 'text-success' : 'text-danger'}">${available ? `متوفر — الكمية المتاحة: ${stock}` : 'غير متوفر حاليًا'}</p>
      <div class="row g-3 align-items-end mt-2"><div class="col-auto"><label for="quantity" class="form-label">الكمية</label><input id="quantity" class="form-control" type="number" min="1" max="${stock}" step="1" value="1" aria-describedby="quantityError" ${available ? '' : 'disabled'}><div id="quantityError" class="small text-danger mt-1" role="alert" hidden></div></div>
      <div class="col-auto"><button id="addDetail" class="btn btn-accent rounded-pill px-4" ${available ? '' : 'disabled'}>أضيفي للسلة</button></div></div>
      <p class="small text-secondary mt-3">لا يمكن إضافة كمية أكبر من المخزون المتاح.</p></div></div>`;

  const quantityInput = document.querySelector('#quantity');
  const quantityError = document.querySelector('#quantityError');
  function isQuantityValid() {
    const quantity = Number(quantityInput.value);
    const valid = quantityInput.value !== '' && Number.isInteger(quantity) && quantity >= 1 && quantity <= getProductStock(selectedProduct);
    quantityInput.setAttribute('aria-invalid', String(!valid));
    quantityInput.setCustomValidity(valid ? '' : `أدخلي عددًا صحيحًا من 1 إلى ${getProductStock(selectedProduct)}.`);
    quantityError.textContent = valid ? '' : `أدخلي عددًا صحيحًا من 1 إلى ${getProductStock(selectedProduct)}.`;
    quantityError.hidden = valid;
    return valid;
  }
  quantityInput.addEventListener('input', isQuantityValid);
  document.querySelector('#addDetail').addEventListener('click', () => {
    if (!isQuantityValid()) {
      quantityInput.reportValidity();
      quantityInput.focus();
      return;
    }
    const result = addProductToCart(selectedProduct.id, Number(quantityInput.value));
    showStoreMessage(result.message, !result.ok);
    updateCartBadge();
  });
}

renderProductDetails();
window.addEventListener('nuqta-data-change', event => {
  if ([productsStorageKey, inventoryStorageKey, null].includes(event.detail.key)) renderProductDetails();
  if ([cartStorageKey, null].includes(event.detail.key)) updateCartBadge();
});
