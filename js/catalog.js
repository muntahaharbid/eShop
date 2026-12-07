const productGrid = document.querySelector('#productGrid');
const searchInput = document.querySelector('#searchInput');
const categorySelect = document.querySelector('#categoryFilter');
const availabilitySelect = document.querySelector('#availabilityFilter');
const maxPriceInput = document.querySelector('#maxPrice');
const minPriceInput = document.querySelector('#minPrice');
const sortSelect = document.querySelector('#sortBy');
const pagination = document.querySelector('#catalogPagination');
const pageSize = 8;
let currentPage = 1;

function fillCategoryOptions() {
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.name;
    categorySelect.append(option);
  });
}

function makeProductCard(product) {
  const category = categories.find(item => item.id === product.category)?.name || 'أخرى';
  const available = getProductStock(product) > 0 && product.status === 'active';
  return `<div class="col-sm-6 col-xl-4">
    <article class="product-card h-100">
      <a class="product-visual text-decoration-none" href="product.html?id=${encodeURIComponent(product.id)}" aria-label="تفاصيل ${escapeHTML(product.name)}" style="--product-bg:${product.color || '#f5f1e9'}"><img src="${escapeHTML(productImagePath(product))}" alt="${escapeHTML(product.name)}" loading="lazy" width="640" height="440"></a>
      <div class="product-info">
        <div class="small text-secondary mb-2">${escapeHTML(category)}${available ? '' : ' · غير متوفر'}</div>
        <h2 class="h5"><a class="text-decoration-none text-dark" href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a></h2>
        <p class="small text-secondary">${escapeHTML(product.description)}</p>
        <div class="d-flex justify-content-between align-items-center gap-2"><strong>${product.price} ر.س</strong>
          <button class="btn btn-outline-dark btn-sm rounded-pill px-3" data-add="${product.id}" ${available ? '' : 'disabled'}>${available ? 'أضيفي للسلة' : 'غير متوفر'}</button>
        </div>
      </div>
    </article>
  </div>`;
}

function renderCatalog() {
  const query = searchInput.value.trim().toLocaleLowerCase('ar');
  const selectedCategory = categorySelect.value;
  const availability = availabilitySelect.value;
  const minPrice = minPriceInput.value === '' ? 0 : Number(minPriceInput.value);
  const maxPrice = maxPriceInput.value === '' ? Infinity : Number(maxPriceInput.value);
  const sortBy = sortSelect.value;
  const priceError = document.querySelector('#priceError');
  const invalidPrice = !Number.isFinite(minPrice) || minPrice < 0 || (maxPriceInput.value !== '' && (!Number.isFinite(maxPrice) || maxPrice < 0)) || minPrice > maxPrice;
  priceError.hidden = !invalidPrice;
  minPriceInput.setAttribute('aria-invalid', String(invalidPrice));
  maxPriceInput.setAttribute('aria-invalid', String(invalidPrice));
  if (invalidPrice) {
    priceError.textContent = 'أدخلي نطاق سعر صحيحًا، وتأكدي أن الحد الأدنى لا يتجاوز الحد الأعلى.';
    document.querySelector('#resultCount').textContent = 'راجعي نطاق السعر.';
    document.querySelector('#emptyMessage').hidden = true;
    productGrid.innerHTML = '';
    pagination.hidden = true;
    return;
  }

  let results = products.filter(product => {
    const matchesText = `${product.name} ${product.description}`.toLocaleLowerCase('ar').includes(query);
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    const inStock = getProductStock(product) > 0 && product.status === 'active';
    const matchesAvailability = availability === 'all' || (availability === 'available' ? inStock : !inStock);
    return product.status === 'active' && matchesText && matchesCategory && matchesAvailability && product.price >= minPrice && product.price <= maxPrice;
  });

  if (sortBy === 'price-low') results.sort((a,b) => a.price - b.price);
  if (sortBy === 'price-high') results.sort((a,b) => b.price - a.price);
  if (sortBy === 'name') results.sort((a,b) => a.name.localeCompare(b.name, 'ar'));

  const pageCount = Math.ceil(results.length / pageSize);
  currentPage = Math.max(1, Math.min(currentPage, pageCount || 1));
  const firstItem = (currentPage - 1) * pageSize;
  const visibleResults = results.slice(firstItem, firstItem + pageSize);
  document.querySelector('#resultCount').textContent = `عدد النتائج: ${results.length}`;
  document.querySelector('#emptyMessage').hidden = results.length > 0;
  productGrid.innerHTML = visibleResults.map(makeProductCard).join('');
  pagination.hidden = pageCount <= 1;
  document.querySelector('#pageIndicator').textContent = `الصفحة ${currentPage} من ${pageCount || 1}`;
  document.querySelector('#previousPage').disabled = currentPage <= 1;
  document.querySelector('#nextPage').disabled = currentPage >= pageCount;
}

fillCategoryOptions();
const initialCategory = new URLSearchParams(window.location.search).get('category');
if (initialCategory && categories.some(category => category.id === initialCategory)) categorySelect.value = initialCategory;
[searchInput, categorySelect, availabilitySelect, minPriceInput, maxPriceInput, sortSelect].forEach(control => {
  control.addEventListener(control === searchInput ? 'input' : 'change', () => { currentPage = 1; renderCatalog(); });
});
document.querySelector('#clearFilters').addEventListener('click', () => {
  searchInput.value = '';
  categorySelect.value = '';
  availabilitySelect.value = 'all';
  minPriceInput.value = '';
  maxPriceInput.value = '';
  sortSelect.value = 'default';
  currentPage = 1;
  renderCatalog();
  searchInput.focus();
});
document.querySelector('#previousPage').addEventListener('click', () => { currentPage -= 1; renderCatalog(); });
document.querySelector('#nextPage').addEventListener('click', () => { currentPage += 1; renderCatalog(); });
productGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const result = addProductToCart(button.dataset.add, 1);
  showStoreMessage(result.message, !result.ok);
  updateCartBadge();
});
renderCatalog();
updateCartBadge();
window.addEventListener('nuqta-data-change', event => {
  if ([productsStorageKey, inventoryStorageKey, cartStorageKey, null].includes(event.detail.key)) {
    renderCatalog();
    updateCartBadge();
  }
});
