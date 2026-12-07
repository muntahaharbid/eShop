const productList = document.querySelector('#productList');

function renderProducts() {
  // تعرض الرئيسية المنتجات المميزة فقط من قائمة المنتجات المشتركة.
  const featuredProducts = products.filter(product => product.featured && product.status === 'active');
  document.querySelector('#featuredEmpty').hidden = featuredProducts.length > 0;
  productList.innerHTML = featuredProducts.map(product => `
    <div class="col-sm-6 col-lg-4">
      <article class="product-card">
        <a class="product-visual text-decoration-none" href="pages/product.html?id=${encodeURIComponent(product.id)}" aria-label="تفاصيل ${escapeHTML(product.name)}" style="--product-bg:${product.color || '#f5f1e9'}"><img src="${escapeHTML(productImagePath(product))}" alt="${escapeHTML(product.name)}" loading="lazy" width="640" height="440"></a>
        <div class="product-info">
          <h3><a class="text-decoration-none text-dark" href="pages/product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a></h3>
          <p class="small text-secondary">${escapeHTML(product.description)}</p>
          <div class="d-flex justify-content-between align-items-center">
            <span class="product-price">${product.price} ر.س</span>
            <button class="btn btn-outline-dark btn-sm rounded-pill px-3" data-add-to-cart="${product.id}" ${getProductStock(product) > 0 ? '' : 'disabled'}>${getProductStock(product) > 0 ? 'أضيفي للسلة' : 'غير متوفر'}</button>
          </div>
        </div>
      </article>
    </div>`).join('');
}

// الإضافة تستخدم وظيفة مشتركة تمنع تجاوز المخزون وتجمع الكميات.
productList.addEventListener('click', event => {
  const button = event.target.closest('[data-add-to-cart]');
  if (!button) return;
  const result = addProductToCart(button.dataset.addToCart, 1);
  document.querySelector('#toastMessage').textContent = result.message;
  const toastElement = document.querySelector('#cartToast');
  if (window.bootstrap) bootstrap.Toast.getOrCreateInstance(toastElement).show();
  updateCartBadge();
});

renderProducts();
updateCartBadge();
window.addEventListener('nuqta-data-change', event => {
  if ([productsStorageKey, inventoryStorageKey, cartStorageKey, null].includes(event.detail.key)) {
    renderProducts();
    updateCartBadge();
  }
});
