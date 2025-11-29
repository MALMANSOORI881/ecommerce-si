const PRODUCTS_KEY = "ecom_products_v1";
const CART_KEY = "ecom_cart_v1";
const ORDERS_KEY = "ecom_orders_v1";

// قوالب المنتجات المحلية (25 منتج افتراضي)
const baseProducts = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `اسم المنتج ${i + 1}`,
  price: 10 + i * 2,
  sales: 0,
  image: "", // يمكن إضافة رابط صورة لاحقاً
}));

function loadProducts() {
  const raw = localStorage.getItem(PRODUCTS_KEY);
  if (!raw) return baseProducts;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return baseProducts;
    // دمج المبيعات المحفوظة مع القوالب الأساسية
    return baseProducts.map((bp) => {
      const found = parsed.find((p) => p.id === bp.id);
      return {
        ...bp,
        sales: found && typeof found.sales === "number" ? found.sales : 0,
      };
    });
  } catch {
    return baseProducts;
  }
}

function saveProducts(productsToSave) {
  const minimal = productsToSave.map((p) => ({ id: p.id, sales: p.sales }));
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(minimal));
}

function loadCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

let products = loadProducts();
let cart = loadCart();

function loadOrders() {
  const raw = localStorage.getItem(ORDERS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

const productsGrid = document.getElementById("productsGrid");
const cartSidebar = document.getElementById("cartSidebar");
const cartOverlay = document.getElementById("cartOverlay");
const cartToggleBtn = document.getElementById("cartToggleBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const checkoutBtn = document.getElementById("checkoutBtn");
const langToggleBtn = document.getElementById("langToggleBtn");

function renderProducts() {
  productsGrid.innerHTML = "";
  products.forEach((product) => {
    const displayName =
      currentLang === "en" ? `Product ${product.id}` : product.name;

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-image">
        ${
          product.image
            ? `<img src="${product.image}" alt="${product.name}" />`
            : `<div class="product-image-placeholder">صورة المنتج</div>`
        }
      </div>
      <div class="product-meta">
        <div>
          <h3 class="product-name">${displayName}</h3>
          <div class="product-sales">المبيعات: <span data-sales-id="${product.id}">${product.sales}</span></div>
        </div>
        <div class="product-price">${product.price.toFixed(2)} $</div>
      </div>
      <div class="product-actions">
        <div class="qty-controls">
          <button class="qty-btn" data-qty-minus="${product.id}">-</button>
          <div class="qty-value" data-qty-value="${product.id}">1</div>
          <button class="qty-btn" data-qty-plus="${product.id}">+</button>
        </div>
        <button class="add-to-cart-btn" data-add-to-cart="${product.id}">${
          i18nMap[currentLang]?.add_to_cart || "أضف إلى السلة"
        }</button>
      </div>
    `;
    productsGrid.appendChild(card);
  });
}

function getCartSummary() {
  let total = 0;
  let count = 0;
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return;
    total += product.price * item.quantity;
    count += item.quantity;
  });
  return { total, count };
}

function renderCart() {
  cartItemsEl.innerHTML = "";
  if (cart.length === 0) {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.textContent = i18nMap[currentLang]?.cart_empty || "السلة فارغة حالياً";
    cartItemsEl.appendChild(li);
  } else {
    cart.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return;
      const displayName =
        currentLang === "en" ? `Product ${product.id}` : product.name;
      const li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML = `
        <div class="cart-item-top">
          <div class="cart-item-name">${displayName}</div>
          <div class="cart-item-price">${product.price.toFixed(2)} $</div>
        </div>
        <div class="cart-item-bottom">
          <div class="cart-item-qty">
            <button class="qty-btn" data-cart-minus="${product.id}">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" data-cart-plus="${product.id}">+</button>
          </div>
          <button class="cart-remove-btn" data-remove-from-cart="${product.id}">حذف</button>
        </div>
      `;
      cartItemsEl.appendChild(li);
    });
  }

  const { total, count } = getCartSummary();
  cartTotalEl.textContent = total.toFixed(2);
  cartCountEl.textContent = count;
  checkoutBtn.disabled = cart.length === 0;
}

function addToCart(productId, qty) {
  if (qty <= 0) return;
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({ productId, quantity: qty });
  }
  saveCart(cart);
  renderCart();
}

function updateCartItem(productId, delta) {
  const existing = cart.find((item) => item.productId === productId);
  if (!existing) return;
  existing.quantity += delta;
  if (existing.quantity <= 0) {
    cart = cart.filter((item) => item.productId !== productId);
  }
  saveCart(cart);
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.productId !== productId);
  saveCart(cart);
  renderCart();
}

function openCart() {
  cartSidebar.classList.add("open");
  cartOverlay.classList.add("visible");
}

function closeCart() {
  cartSidebar.classList.remove("open");
  cartOverlay.classList.remove("visible");
}

async function checkout() {
  if (cart.length === 0) return;

  // تحديث عداد المبيعات محلياً لكل منتج في السلة
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return;
    product.sales += item.quantity;
    const span = document.querySelector(`[data-sales-id="${product.id}"]`);
    if (span) span.textContent = product.sales;
  });

  // حساب إجمالي الطلب وإنشاء سجل طلب مبسط
  const orders = loadOrders();
  const orderItemsSnapshot = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return {
      productId: item.productId,
      name: product ? product.name : `منتج ${item.productId}`,
      price: product ? product.price : 0,
      quantity: item.quantity,
    };
  });

  const total = orderItemsSnapshot.reduce(
    (sum, it) => sum + it.price * it.quantity,
    0
  );

  const newOrder = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    items: orderItemsSnapshot,
    total,
  };

  orders.push(newOrder);
  saveOrders(orders);

  saveProducts(products);
  cart = [];
  saveCart(cart);
  renderCart();
  alert("تم إتمام الطلب بنجاح! (محفوظ محلياً ضمن سجل الطلبات).");
}

productsGrid.addEventListener("click", (e) => {
  const plusBtn = e.target.closest("[data-qty-plus]");
  const minusBtn = e.target.closest("[data-qty-minus]");
  const addBtn = e.target.closest("[data-add-to-cart]");

  if (plusBtn) {
    const id = Number(plusBtn.getAttribute("data-qty-plus"));
    const valueEl = document.querySelector(`[data-qty-value="${id}"]`);
    let current = Number(valueEl.textContent) || 1;
    valueEl.textContent = String(current + 1);
  }

  if (minusBtn) {
    const id = Number(minusBtn.getAttribute("data-qty-minus"));
    const valueEl = document.querySelector(`[data-qty-value="${id}"]`);
    let current = Number(valueEl.textContent) || 1;
    current = Math.max(1, current - 1);
    valueEl.textContent = String(current);
  }

  if (addBtn) {
    const id = Number(addBtn.getAttribute("data-add-to-cart"));
    const valueEl = document.querySelector(`[data-qty-value="${id}"]`);
    const qty = Number(valueEl.textContent) || 1;
    addToCart(id, qty);
    openCart();
  }
});

cartItemsEl.addEventListener("click", (e) => {
  const plusBtn = e.target.closest("[data-cart-plus]");
  const minusBtn = e.target.closest("[data-cart-minus]");
  const removeBtn = e.target.closest("[data-remove-from-cart]");

  if (plusBtn) {
    const id = Number(plusBtn.getAttribute("data-cart-plus"));
    updateCartItem(id, 1);
  }

  if (minusBtn) {
    const id = Number(minusBtn.getAttribute("data-cart-minus"));
    updateCartItem(id, -1);
  }

  if (removeBtn) {
    const id = Number(removeBtn.getAttribute("data-remove-from-cart"));
    removeFromCart(id);
  }
});

cartToggleBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
checkoutBtn.addEventListener("click", checkout);

document.getElementById("year").textContent = new Date().getFullYear();

// تبديل بسيط بين العربية والإنجليزية (تغيير اتجاه الصفحة وبعض النصوص الرئيسية)
const htmlEl = document.documentElement;
const i18nMap = {
  ar: {
    nav_home: "الصفحة الرئيسية",
    nav_products: "المنتجات",
    hero_title: "RoyalShop",
    hero_subtitle: "منصّة تجارة إلكترونية جاهزة للتخصيص بجودة عالية، متجاوبة مع كل الأجهزة.",
    products_title: "المنتجات",
    cart_title: "سلة التسوق",
    cart_total_label: "الإجمالي:",
    checkout_button: "إتمام الطلب",
    add_to_cart: "أضف إلى السلة",
    cart_empty: "السلة فارغة حالياً",
    footer_rights: "جميع الحقوق محفوظة لمتجرك الإلكتروني.",
    footer_note: "هذا قالب احترافي جاهز للتخصيص والبيع.",
  },
  en: {
    nav_home: "Home",
    nav_products: "Products",
    hero_title: "RoyalShop",
    hero_subtitle: "A high-quality, fully responsive ecommerce template ready to customize.",
    products_title: "Products",
    cart_title: "Shopping Cart",
    cart_total_label: "Total:",
    checkout_button: "Checkout",
    add_to_cart: "Add to cart",
    cart_empty: "Cart is empty",
    footer_rights: "All rights reserved for your ecommerce store.",
    footer_note: "This is a professional template ready for customization and sale.",
  },
};

let currentLang = htmlEl.lang === "en" ? "en" : "ar";

function applyLang(lang) {
  currentLang = lang;
  htmlEl.lang = lang;
  htmlEl.dir = lang === "ar" ? "rtl" : "ltr";

  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const value = i18nMap[lang]?.[key];
      if (value) el.textContent = value;
    });

  langToggleBtn.textContent = lang === "ar" ? "AR / EN" : "EN / AR";

  // إعادة رسم المنتجات والسلة بالنصوص المناسبة للغة الحالية
  renderProducts();
  renderCart();
}

if (langToggleBtn) {
  langToggleBtn.addEventListener("click", () => {
    const next = currentLang === "ar" ? "en" : "ar";
    applyLang(next);
  });
}

applyLang(currentLang);

// عرض المنتجات والقوالب المحلية مباشرة
renderProducts();
renderCart();
