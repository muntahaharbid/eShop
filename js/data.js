// بيانات المنتجات المشتركة بين الرئيسية وصفحتي التصفح والتفاصيل.
const categories = [
  { id: 'home', name: 'المنزل' },
  { id: 'tech', name: 'الإلكترونيات' },
  { id: 'style', name: 'الأزياء' },
  { id: 'stationery', name: 'القرطاسية' }
];

const defaultProducts = [
  { id:'mug', name:'كوب الصباح', category:'home', price:48, description:'كوب سيراميك عملي بلمسة يدوية وألوان هادئة. مناسب للقهوة والشاي.', icon:'☕', image:'assets/products/mug.svg', stock:12, status:'active', featured:true },
  { id:'plant', name:'نبتة صغيرة', category:'home', price:65, description:'نبتة زينة صغيرة تضيف لمسة خضراء إلى مكتبك أو رفك.', icon:'🪴', image:'assets/products/plant.svg', stock:8, status:'active', featured:true },
  { id:'notebook', name:'دفتر يومي', category:'stationery', price:32, description:'دفتر أنيق لتدوين الأفكار والخطط اليومية.', icon:'📔', image:'assets/products/notebook.svg', stock:20, status:'active', featured:true },
  { id:'lamp', name:'مصباح مكتب', category:'home', price:125, description:'مصباح مكتبي بتصميم بسيط وإضاءة مناسبة للقراءة.', icon:'💡', image:'assets/products/lamp.svg', stock:5, status:'active', featured:true },
  { id:'bottle', name:'قارورة ماء', category:'home', price:54, description:'قارورة قابلة لإعادة الاستخدام وخفيفة للحمل اليومي.', icon:'🧴', image:'assets/products/bottle.svg', stock:0, status:'active', featured:true },
  { id:'headphones', name:'سماعات لاسلكية', category:'tech', price:189, description:'سماعات لاسلكية للاستماع اليومي مع علبة شحن مدمجة.', icon:'🎧', image:'assets/products/headphones.svg', stock:7, status:'active', featured:true },
  { id:'speaker', name:'مكبر صوت صغير', category:'tech', price:145, description:'مكبر صوت محمول بحجم صغير للاستخدام في المنزل.', icon:'🔊', image:'assets/products/speaker.svg', stock:6, status:'active' },
  { id:'mouse', name:'فأرة لاسلكية', category:'tech', price:79, description:'فأرة مريحة للاستخدام مع الحاسوب المحمول أو المكتبي.', icon:'🖱️', image:'assets/products/mouse.svg', stock:14, status:'active' },
  { id:'keyboard', name:'لوحة مفاتيح', category:'tech', price:210, description:'لوحة مفاتيح عملية بتصميم هادئ للكتابة والعمل.', icon:'⌨️', image:'assets/products/keyboard.svg', stock:3, status:'active' },
  { id:'charger', name:'شاحن سريع', category:'tech', price:95, description:'شاحن جداري صغير للاستخدام اليومي.', icon:'🔌', image:'assets/products/charger.svg', stock:0, status:'active' },
  { id:'scarf', name:'وشاح ناعم', category:'style', price:88, description:'وشاح خفيف وناعم بألوان سهلة التنسيق.', icon:'🧣', image:'assets/products/scarf.svg', stock:11, status:'active' },
  { id:'tote', name:'حقيبة قماش', category:'style', price:42, description:'حقيبة قماش متعددة الاستخدامات للمشاوير اليومية.', icon:'👜', image:'assets/products/tote.svg', stock:18, status:'active' },
  { id:'cap', name:'قبعة قطنية', category:'style', price:59, description:'قبعة قطنية خفيفة بمقاس قابل للتعديل.', icon:'🧢', image:'assets/products/cap.svg', stock:9, status:'active' },
  { id:'wallet', name:'محفظة صغيرة', category:'style', price:115, description:'محفظة صغيرة لحمل البطاقات والنقود الأساسية.', icon:'👛', image:'assets/products/wallet.svg', stock:4, status:'active' },
  { id:'socks', name:'جوارب يومية', category:'style', price:28, description:'جوارب قطنية مريحة للاستخدام اليومي.', icon:'🧦', image:'assets/products/socks.svg', stock:25, status:'active' },
  { id:'pens', name:'مجموعة أقلام', category:'stationery', price:24, description:'مجموعة أقلام للكتابة والرسم في المدرسة أو المكتب.', icon:'🖊️', image:'assets/products/pens.svg', stock:30, status:'active' },
  { id:'planner', name:'مخطط أسبوعي', category:'stationery', price:46, description:'مخطط أسبوعي يساعدك على تنظيم المهام والمواعيد.', icon:'🗓️', image:'assets/products/planner.svg', stock:13, status:'active' },
  { id:'sticky', name:'ملاحظات لاصقة', category:'stationery', price:16, description:'ملاحظات ملونة لتذكيرك بالأفكار والمهام المهمة.', icon:'🗒️', image:'assets/products/sticky.svg', stock:40, status:'active' },
  { id:'pencilcase', name:'مقلمة بسيطة', category:'stationery', price:38, description:'مقلمة قماشية صغيرة لترتيب أقلامك وأدواتك.', icon:'✏️', image:'assets/products/pencilcase.svg', stock:0, status:'active' },
  { id:'clock', name:'ساعة مكتبية', category:'home', price:99, description:'ساعة صغيرة بتصميم هادئ تناسب المكتب أو غرفة النوم.', icon:'⏰', image:'assets/products/clock.svg', stock:2, status:'active' }
];

const productsStorageKey = 'nuqta-products';
const cartStorageKey = 'nuqta-cart';
const inventoryStorageKey = 'nuqta-inventory';
const ordersStorageKey = 'nuqta-orders';

// إذا كانت الإدارة قد عدلت بيانات المنتجات، نستخدم النسخة المحفوظة.
function loadProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem(productsStorageKey) || 'null');
    if (Array.isArray(saved) && saved.length) {
      const validProducts = saved.filter(product => product && typeof product.id === 'string' && typeof product.name === 'string' && Number.isFinite(Number(product.price)));
      if (!validProducts.length) return defaultProducts.map(product => ({ ...product }));
      return validProducts.map(product => {
        const seed = defaultProducts.find(item => item.id === product.id);
        const category = categories.some(item => item.id === product.category) ? product.category : seed?.category || categories[0].id;
        const status = ['active', 'inactive', 'deleted'].includes(product.status) ? product.status : 'active';
        const stock = Number.isInteger(Number(product.stock)) && Number(product.stock) >= 0 ? Number(product.stock) : seed?.stock || 0;
        return { ...(seed || {}), ...product, category, status, stock, price:Number(product.price), image:product.image || seed?.image || 'assets/products/mug.svg' };
      });
    }
  } catch { /* نعود إلى البيانات التجريبية إذا كانت القيمة غير صالحة. */ }
  return defaultProducts.map(product => ({ ...product }));
}
const products = loadProducts();
function saveProducts(updatedProducts) {
  localStorage.setItem(productsStorageKey, JSON.stringify(updatedProducts));
}
function productImagePath(product) {
  const image = product.image || 'assets/products/mug.svg';
  return `${window.location.pathname.includes('/pages/') ? '../' : ''}${image}`;
}

// تحديث الصفحات المفتوحة في تبويبات أخرى عندما تتغير البيانات المحفوظة.
window.addEventListener('storage', event => {
  if (event.key === productsStorageKey || event.key === null) {
    const latestProducts = loadProducts();
    products.splice(0, products.length, ...latestProducts);
  }
  window.dispatchEvent(new CustomEvent('nuqta-data-change', { detail:{ key:event.key } }));
});

// المخزون يبدأ بالقيم التجريبية، ثم تُحفظ أي تغييرات في هذا المتصفح.
function getSavedInventory() {
  try {
    const saved = JSON.parse(localStorage.getItem(inventoryStorageKey) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}
function getProductStock(productOrId) {
  const product = typeof productOrId === 'string' ? products.find(item => item.id === productOrId) : productOrId;
  if (!product) return 0;
  const saved = getSavedInventory()[product.id];
  return Number.isInteger(saved) && saved >= 0 ? saved : product.stock;
}
function saveInventory(inventory) {
  localStorage.setItem(inventoryStorageKey, JSON.stringify(inventory));
}
function getSavedOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem(ordersStorageKey) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(order => order && typeof order === 'object' && typeof order.id === 'string' && Array.isArray(order.items)).map(order => ({
      ...order,
      items:order.items.filter(item => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string' && Number.isFinite(Number(item.price)) && Number(item.price) >= 0 && Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0),
      customer:order.customer && typeof order.customer === 'object' ? order.customer : {},
      status:['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(order.status) ? order.status : 'Pending'
    }));
  } catch {
    return [];
  }
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[character]);
}

// قراءة السلة من المتصفح، مع التعامل مع أي بيانات تالفة.
function getSavedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartStorageKey) || '[]');
    return Array.isArray(saved) ? saved.filter(item => item && typeof item.id === 'string' && Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0) : [];
  } catch {
    return [];
  }
}

// إضافة المنتج نفسه تزيد كميته، مع منع تجاوز المخزون.
function addProductToCart(productId, quantity = 1) {
  const product = products.find(item => item.id === productId);
  if (!product || product.status !== 'active') return { ok:false, message:'هذا المنتج غير متاح.' };
  const stock = getProductStock(product);
  if (stock < 1) return { ok:false, message:'هذا المنتج غير متوفر حاليًا.' };
  const cart = getSavedCart();
  const currentItem = cart.find(item => item.id === productId);
  const currentQuantity = currentItem ? Number(currentItem.quantity) || 0 : 0;
  if (quantity < 1 || currentQuantity + quantity > stock) {
    return { ok:false, message:`المتوفر ${stock} فقط، والموجود في سلتك ${currentQuantity}.` };
  }
  if (currentItem) currentItem.quantity = currentQuantity + quantity;
  else cart.push({ id:product.id, name:product.name, price:product.price, quantity });
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  } catch {
    return { ok:false, message:'تعذّر حفظ السلة في المتصفح. تحققي من إعدادات التخزين.' };
  }
  return { ok:true, message:`أُضيف ${product.name} إلى السلة.` };
}

function updateCartBadge() {
  const badge = document.querySelector('#cartCount');
  if (badge) badge.textContent = getSavedCart().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

function showStoreMessage(message, isError = false) {
  const messageBox = document.querySelector('#storeMessage');
  if (messageBox) {
    messageBox.textContent = message;
    messageBox.className = `alert ${isError ? 'alert-danger' : 'alert-success'}`;
    messageBox.hidden = false;
  }
}
