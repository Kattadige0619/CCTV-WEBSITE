/**
 * Midusara IT Solutions & CCTV — Core Application Script
 * Handles Shared Header/Footer, Persistent Cart, Checkout, Quick-View & Animations
 */

(function () {
  const CART_KEY = "midusara_cctv_cart_v1";

  function formatLKR(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-LK");
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
    renderCartDrawer();
  }

  function addToCart(itemObj, qty = 1) {
    const cart = getCart();
    const existing = cart.find((c) => c.id === itemObj.id);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: itemObj.id,
        name: itemObj.name,
        price: itemObj.price,
        image: itemObj.image,
        type: itemObj.type || "Hardware",
        qty: qty
      });
    }
    saveCart(cart);
    showToast(`Added "${itemObj.name}" to your cart`);
  }

  function addItemById(id, qty = 1) {
    const data = window.MIDUSARA_DATA;
    const prod = data.products.find((p) => p.id === id);
    if (prod) {
      addToCart({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, type: prod.brand }, qty);
      return;
    }
    const pkg = data.packages.find((p) => p.id === id);
    if (pkg) {
      addToCart({ id: pkg.id, name: pkg.name, price: pkg.price, image: pkg.image, type: "Turnkey Package" }, qty);
    }
  }

  function updateCartQty(id, delta) {
    let cart = getCart();
    const item = cart.find((c) => c.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((c) => c.id !== id);
    }
    saveCart(cart);
  }

  function removeFromCart(id) {
    const cart = getCart().filter((c) => c.id !== id);
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function getCartTotals() {
    const cart = getCart();
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    return { count, subtotal };
  }

  function updateCartBadge() {
    const { count } = getCartTotals();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = count;
      el.classList.toggle("hidden", count === 0);
    });
  }

  function showToast(message) {
    let container = document.getElementById("midusara-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "midusara-toast-container";
      container.className = "fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm pointer-events-none";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900/95 border border-cyan-500/40 text-slate-100 shadow-2xl shadow-cyan-950/50 backdrop-blur-md";
    toast.innerHTML = `
      <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
      </span>
      <span class="text-sm font-medium">${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  /* ========================================================================
     Shared Header & Mobile Menu
     ======================================================================== */
  function injectHeader() {
    const mount = document.getElementById("site-header");
    if (!mount) return;
    const currentPage = document.body.dataset.page || "home";

    const navItems = [
      { key: "home", label: "Home", href: "index.html" },
      { key: "products", label: "Shop CCTV", href: "products.html" },
      { key: "packages", label: "Packages & Quote", href: "packages.html" },
      { key: "services", label: "IT & Installation", href: "services.html" },
      { key: "about", label: "About & Projects", href: "about.html" },
      { key: "contact", label: "Contact", href: "contact.html" }
    ];

    const desktopLinks = navItems
      .map((item) => {
        const active = item.key === currentPage;
        return `<a href="${item.href}" class="px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
          active
            ? "text-cyan-400 bg-cyan-500/10 border border-cyan-500/25"
            : "text-slate-300 hover:text-white hover:bg-white/5"
        }">${item.label}</a>`;
      })
      .join("");

    const mobileLinks = navItems
      .map((item) => {
        const active = item.key === currentPage;
        return `<a href="${item.href}" class="block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
          active
            ? "text-cyan-400 bg-cyan-500/15 border border-cyan-500/30"
            : "text-slate-200 hover:bg-white/5"
        }">${item.label}</a>`;
      })
      .join("");

    mount.innerHTML = `
      <!-- Top Utility Strip -->
      <div class="hidden md:block bg-slate-950/90 border-b border-white/5 text-xs text-slate-400">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between">
          <div class="flex items-center gap-6">
            <span class="flex items-center gap-1.5 text-emerald-400">
              <span class="w-2 h-2 rounded-full bg-emerald-400 live-dot"></span>
              Islandwide Installation & 24/7 Support
            </span>
            <span>Free Site Survey in Colombo & Suburbs</span>
          </div>
          <div class="flex items-center gap-5 font-mono-tech">
            <a href="tel:+94774589210" class="hover:text-cyan-400 transition-colors">Hotline: +94 77 458 9210</a>
            <span class="text-slate-600">|</span>
            <a href="mailto:sales@midusara.lk" class="hover:text-cyan-400 transition-colors">sales@midusara.lk</a>
          </div>
        </div>
      </div>

      <!-- Main Sticky Nav -->
      <header class="sticky top-0 z-40 glass-panel border-b border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
          <!-- Brand Logo -->
          <a href="index.html" class="flex items-center gap-3 group shrink-0">
            <div class="relative w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 group-hover:scale-105 transition-transform">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
              </svg>
              <span class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950"></span>
            </div>
            <div>
              <div class="font-display font-bold text-base sm:text-lg tracking-tight text-white leading-none">
                MIDUSARA
              </div>
              <div class="text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-widest text-cyan-400 mt-0.5">
                IT Solutions & CCTV
              </div>
            </div>
          </a>

          <!-- Desktop Links -->
          <nav class="hidden lg:flex items-center gap-1">${desktopLinks}</nav>

          <!-- Actions -->
          <div class="flex items-center gap-2.5">
            <a href="contact.html" class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-colors">
              <svg class="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              Free Site Survey
            </a>

            <button type="button" id="open-cart-btn" class="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-all shadow-lg shadow-cyan-500/20">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
              <span class="hidden sm:inline">Cart</span>
              <span data-cart-count class="hidden px-1.5 py-0.5 text-[11px] font-mono-tech font-bold rounded-full bg-slate-950 text-cyan-400 leading-none">0</span>
            </button>

            <button type="button" id="mobile-menu-toggle" class="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:text-white" aria-label="Toggle Menu">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Mobile Menu Panel -->
        <div id="mobile-menu-panel" class="hidden lg:hidden border-t border-white/10 bg-slate-950/95 px-4 py-4 space-y-1.5">
          ${mobileLinks}
          <div class="pt-3 mt-3 border-t border-white/10 flex flex-col gap-2">
            <a href="tel:+94774589210" class="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold">
              Call Hotline: +94 77 458 9210
            </a>
          </div>
        </div>
      </header>
    `;

    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const mobilePanel = document.getElementById("mobile-menu-panel");
    if (toggleBtn && mobilePanel) {
      toggleBtn.addEventListener("click", () => {
        mobilePanel.classList.toggle("hidden");
      });
    }

    const openCartBtn = document.getElementById("open-cart-btn");
    if (openCartBtn) {
      openCartBtn.addEventListener("click", openCartDrawer);
    }
  }

  /* ========================================================================
     Shared Footer
     ======================================================================== */
  function injectFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;

    mount.innerHTML = `
      <footer class="bg-slate-950 border-t border-white/10 pt-16 pb-8">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div>
              <div class="flex items-center gap-3 mb-4">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div>
                  <div class="font-display font-bold text-lg text-white leading-none">MIDUSARA</div>
                  <div class="text-[11px] font-mono-tech uppercase tracking-widest text-cyan-400">IT Solutions & CCTV</div>
                </div>
              </div>
              <p class="text-sm text-slate-400 leading-relaxed mb-5">
                Sri Lanka's trusted engineering partner for 4K AI CCTV surveillance, solar 4G off-grid security, structured networking, and enterprise IT maintenance.
              </p>
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs font-medium text-emerald-400">
                <span class="w-2 h-2 rounded-full bg-emerald-400 live-dot"></span>
                2-Year Replacement Warranty
              </div>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4">Quick Navigation</h4>
              <ul class="space-y-2.5 text-sm text-slate-400">
                <li><a href="index.html" class="hover:text-cyan-400 transition-colors">Home</a></li>
                <li><a href="products.html" class="hover:text-cyan-400 transition-colors">Shop CCTV Cameras</a></li>
                <li><a href="packages.html" class="hover:text-cyan-400 transition-colors">Complete CCTV Packages</a></li>
                <li><a href="services.html" class="hover:text-cyan-400 transition-colors">IT & Networking Services</a></li>
                <li><a href="about.html" class="hover:text-cyan-400 transition-colors">About & Past Projects</a></li>
                <li><a href="contact.html" class="hover:text-cyan-400 transition-colors">Book Free Site Survey</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4">Product Categories</h4>
              <ul class="space-y-2.5 text-sm text-slate-400">
                <li><a href="products.html?cat=bullet" class="hover:text-cyan-400 transition-colors">4K ColorVu Bullet Cameras</a></li>
                <li><a href="products.html?cat=dome" class="hover:text-cyan-400 transition-colors">IK10 Vandal-Proof Domes</a></li>
                <li><a href="products.html?cat=ptz" class="hover:text-cyan-400 transition-colors">Smart Wi-Fi & Dual PTZ</a></li>
                <li><a href="products.html?cat=solar" class="hover:text-cyan-400 transition-colors">4G LTE Solar Cameras</a></li>
                <li><a href="products.html?cat=nvr" class="hover:text-cyan-400 transition-colors">AI NVR / DVR & WD Purple</a></li>
                <li><a href="products.html?cat=it" class="hover:text-cyan-400 transition-colors">Gigabit PoE+ & IT Gear</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4">Head Office & Hotline</h4>
              <ul class="space-y-3 text-sm text-slate-400">
                <li class="flex items-start gap-2.5">
                  <svg class="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  <span>No. 142, High Level Road, Maharagama, Colombo</span>
                </li>
                <li class="flex items-center gap-2.5">
                  <svg class="w-4 h-4 text-cyan-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  <a href="tel:+94774589210" class="hover:text-white font-mono-tech">+94 77 458 9210</a>
                </li>
                <li class="flex items-center gap-2.5">
                  <svg class="w-4 h-4 text-cyan-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  <a href="mailto:sales@midusara.lk" class="hover:text-white">sales@midusara.lk</a>
                </li>
              </ul>
              <a href="https://wa.me/94774589210?text=Hello%20Midusara%20IT%20Solutions%20%26%20CCTV%2C%20I%20would%20like%20to%20inquire%20about%20a%20CCTV%20system." target="_blank" rel="noopener" class="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-colors">
                Chat on WhatsApp Now
              </a>
            </div>
          </div>

          <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; 2026 Midusara IT Solutions & CCTV. All rights reserved.</p>
            <p class="font-mono-tech">Authorized Partner: Hikvision • Dahua • Imou • EZVIZ • TP-Link</p>
          </div>
        </div>
      </footer>
    `;
  }

  /* ========================================================================
     Slide-Over Shopping Cart Drawer & Checkout Modal
     ======================================================================== */
  function injectCartAndModals() {
    if (document.getElementById("midusara-cart-drawer")) return;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <!-- Cart Drawer Backdrop -->
      <div id="cart-backdrop" class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm hidden opacity-0 transition-opacity duration-300"></div>

      <!-- Slide-Over Cart Drawer -->
      <aside id="midusara-cart-drawer" class="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-slate-950 border-l border-white/10 shadow-2xl transform translate-x-full transition-transform duration-300 flex flex-col">
        <div class="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 class="font-display font-bold text-lg text-white">Your Security Cart</h3>
            <p class="text-xs text-slate-400">Cash on Delivery or Pay After Installation</p>
          </div>
          <button type="button" id="close-cart-btn" class="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div id="cart-items-container" class="flex-1 overflow-y-auto p-5 space-y-4"></div>

        <div class="p-5 border-t border-white/10 bg-slate-900/60 space-y-4">
          <div class="flex items-center justify-between text-sm">
            <span class="text-slate-400">Delivery (Colombo & Suburbs)</span>
            <span class="text-emerald-400 font-medium">FREE</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="font-display font-semibold text-white">Estimated Total</span>
            <span id="cart-subtotal-el" class="font-display font-bold text-xl text-cyan-400">Rs. 0</span>
          </div>
          <div class="grid grid-cols-1 gap-2.5">
            <button type="button" id="proceed-checkout-btn" class="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors shadow-lg shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed">
              Complete Order / Request Installation
            </button>
            <button type="button" id="whatsapp-cart-btn" class="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-semibold text-sm transition-colors">
              Order via WhatsApp
            </button>
          </div>
        </div>
      </aside>

      <!-- Checkout Modal -->
      <div id="checkout-modal" role="dialog" aria-modal="true" class="fixed inset-0 z-[60] hidden items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <div class="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-white/15 shadow-2xl overflow-hidden">
          <div class="p-5 border-b border-white/10 flex items-center justify-between bg-slate-950/60">
            <div>
              <h3 class="font-display font-bold text-lg text-white">Confirm Your Order</h3>
              <p class="text-xs text-slate-400">Midusara IT Solutions & CCTV — Fast Dispatch & Setup</p>
            </div>
            <button type="button" id="close-checkout-btn" class="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <form id="checkout-form" class="p-6 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1.5">Full Name *</label>
                <input type="text" required id="chk-name" placeholder="Kasun Perera" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-sm text-white focus:border-cyan-500 outline-none"/>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1.5">Phone / WhatsApp *</label>
                <input type="tel" required id="chk-phone" placeholder="077 123 4567" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-sm text-white focus:border-cyan-500 outline-none"/>
              </div>
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-300 mb-1.5">Delivery / Installation Address *</label>
              <input type="text" required id="chk-address" placeholder="No. 45, Galle Road, Dehiwala" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-sm text-white focus:border-cyan-500 outline-none"/>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1.5">Service Option</label>
                <select id="chk-service" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-sm text-white focus:border-cyan-500 outline-none">
                  <option value="Hardware Delivery Only">Hardware Delivery Only</option>
                  <option value="Delivery + Full Installation">Delivery + Full Installation</option>
                  <option value="Store Pickup (Maharagama)">Store Pickup (Maharagama)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1.5">Payment Method</label>
                <select id="chk-payment" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-sm text-white focus:border-cyan-500 outline-none">
                  <option value="Cash on Delivery">Cash on Delivery</option>
                  <option value="Pay After Installation">Pay After Installation</option>
                  <option value="Online Bank Transfer">Online Bank Transfer</option>
                </select>
              </div>
            </div>
            <div id="checkout-summary-box" class="p-3.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-300 space-y-1"></div>
            <button type="submit" class="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors">
              Place Order Now
            </button>
          </form>
          <div id="checkout-success" class="hidden p-8 text-center space-y-4">
            <div class="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
            </div>
            <h4 class="font-display font-bold text-xl text-white">Order Confirmed!</h4>
            <p id="checkout-ref-text" class="text-sm text-slate-300 leading-relaxed"></p>
            <div class="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <a id="checkout-wa-confirm" href="#" target="_blank" rel="noopener" class="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm">
                Send Receipt on WhatsApp
              </a>
              <button type="button" id="checkout-done-btn" class="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm">
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Product Quick View Modal -->
      <div id="quickview-modal" role="dialog" aria-modal="true" class="fixed inset-0 z-[60] hidden items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <div class="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-white/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
          <button type="button" id="close-quickview-btn" class="absolute top-4 right-4 z-10 p-2 rounded-lg bg-slate-950/80 hover:bg-white/10 text-slate-300 hover:text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
          <div id="quickview-content" class="overflow-y-auto p-6"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    document.getElementById("close-cart-btn").addEventListener("click", closeCartDrawer);
    document.getElementById("cart-backdrop").addEventListener("click", closeCartDrawer);
    document.getElementById("proceed-checkout-btn").addEventListener("click", openCheckoutModal);
    document.getElementById("whatsapp-cart-btn").addEventListener("click", sendCartToWhatsApp);
    document.getElementById("close-checkout-btn").addEventListener("click", closeCheckoutModal);
    document.getElementById("checkout-done-btn").addEventListener("click", closeCheckoutModal);
    document.getElementById("close-quickview-btn").addEventListener("click", closeQuickView);
    document.getElementById("quickview-modal").addEventListener("click", (e) => {
      if (e.target.id === "quickview-modal") closeQuickView();
    });

    const form = document.getElementById("checkout-form");
    form.addEventListener("submit", handleCheckoutSubmit);
  }

  function openCartDrawer() {
    renderCartDrawer();
    const drawer = document.getElementById("midusara-cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    backdrop.classList.remove("hidden");
    requestAnimationFrame(() => {
      backdrop.classList.remove("opacity-0");
      drawer.classList.remove("translate-x-full");
    });
  }

  function closeCartDrawer() {
    const drawer = document.getElementById("midusara-cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    drawer.classList.add("translate-x-full");
    backdrop.classList.add("opacity-0");
    setTimeout(() => backdrop.classList.add("hidden"), 300);
  }

  function renderCartDrawer() {
    const container = document.getElementById("cart-items-container");
    const subtotalEl = document.getElementById("cart-subtotal-el");
    const checkoutBtn = document.getElementById("proceed-checkout-btn");
    if (!container) return;

    const cart = getCart();
    const { subtotal } = getCartTotals();
    subtotalEl.textContent = formatLKR(subtotal);
    checkoutBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4">
          <div class="w-16 h-16 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center text-slate-500 mb-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
          </div>
          <h4 class="font-display font-semibold text-white mb-1">Your cart is empty</h4>
          <p class="text-sm text-slate-400 mb-5">Browse our 4K CCTV cameras or turnkey home & office packages.</p>
          <a href="products.html" class="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400">Browse Cameras</a>
        </div>
      `;
      return;
    }

    container.innerHTML = cart
      .map(
        (item) => `
      <div class="flex gap-3.5 p-3 rounded-xl bg-slate-900/80 border border-white/10">
        <img src="${item.image}" alt="${item.name}" class="w-20 h-20 rounded-lg object-cover bg-slate-950 shrink-0 border border-white/10"/>
        <div class="flex-1 min-w-0">
          <div class="text-[11px] font-mono-tech text-cyan-400">${item.type}</div>
          <h4 class="text-sm font-semibold text-white truncate">${item.name}</h4>
          <div class="text-sm font-bold text-slate-200 mt-1">${formatLKR(item.price)}</div>
          <div class="flex items-center justify-between mt-2.5">
            <div class="inline-flex items-center rounded-lg bg-slate-950 border border-white/10">
              <button type="button" data-cart-dec="${item.id}" class="px-2.5 py-1 text-slate-300 hover:text-white text-sm font-bold">-</button>
              <span class="px-2.5 text-xs font-mono-tech text-white">${item.qty}</span>
              <button type="button" data-cart-inc="${item.id}" class="px-2.5 py-1 text-slate-300 hover:text-white text-sm font-bold">+</button>
            </div>
            <button type="button" data-cart-rem="${item.id}" class="text-xs text-rose-400 hover:text-rose-300 font-medium">Remove</button>
          </div>
        </div>
      </div>
    `
      )
      .join("");

    container.querySelectorAll("[data-cart-dec]").forEach((btn) =>
      btn.addEventListener("click", () => updateCartQty(btn.dataset.cartDec, -1))
    );
    container.querySelectorAll("[data-cart-inc]").forEach((btn) =>
      btn.addEventListener("click", () => updateCartQty(btn.dataset.cartInc, 1))
    );
    container.querySelectorAll("[data-cart-rem]").forEach((btn) =>
      btn.addEventListener("click", () => removeFromCart(btn.dataset.cartRem))
    );
  }

  function sendCartToWhatsApp() {
    const cart = getCart();
    if (cart.length === 0) {
      showToast("Add items to cart first!");
      return;
    }
    const { subtotal } = getCartTotals();
    const lines = cart.map((i) => `• ${i.name} × ${i.qty} = ${formatLKR(i.price * i.qty)}`).join("\n");
    const msg = `Hello Midusara IT Solutions & CCTV,\nI would like to order:\n${lines}\n\nTotal: ${formatLKR(subtotal)}\nPlease confirm availability.`;
    window.open(`https://wa.me/94774589210?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  function openCheckoutModal() {
    closeCartDrawer();
    const modal = document.getElementById("checkout-modal");
    const form = document.getElementById("checkout-form");
    const success = document.getElementById("checkout-success");
    const summaryBox = document.getElementById("checkout-summary-box");

    form.classList.remove("hidden");
    success.classList.add("hidden");

    const cart = getCart();
    const { subtotal } = getCartTotals();
    summaryBox.innerHTML =
      `<div class="font-semibold text-white mb-1">Order Summary (${cart.length} item types)</div>` +
      cart.map((i) => `<div class="flex justify-between"><span>${i.name} × ${i.qty}</span><span class="font-mono-tech">${formatLKR(i.price * i.qty)}</span></div>`).join("") +
      `<div class="border-t border-white/10 pt-1.5 mt-1.5 flex justify-between font-bold text-cyan-400"><span>Grand Total</span><span>${formatLKR(subtotal)}</span></div>`;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeCheckoutModal() {
    const modal = document.getElementById("checkout-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("chk-name").value.trim();
    const phone = document.getElementById("chk-phone").value.trim();
    const address = document.getElementById("chk-address").value.trim();
    const service = document.getElementById("chk-service").value;
    const payment = document.getElementById("chk-payment").value;
    const cart = getCart();
    const { subtotal } = getCartTotals();
    const refNo = "MDS-" + Math.floor(100000 + Math.random() * 900000);

    const lines = cart.map((i) => `• ${i.name} × ${i.qty} (${formatLKR(i.price * i.qty)})`).join("\n");
    const waText = `New Order ${refNo} — Midusara IT & CCTV\nName: ${name}\nPhone: ${phone}\nAddress: ${address}\nService: ${service}\nPayment: ${payment}\n\nItems:\n${lines}\nTotal: ${formatLKR(subtotal)}`;

    document.getElementById("checkout-ref-text").innerHTML = `
      Thank you, <strong class="text-white">${name}</strong>! Your order reference is
      <span class="font-mono-tech text-cyan-400 font-bold">${refNo}</span>.<br/>
      Our engineering team will contact <strong class="text-white">${phone}</strong> shortly to confirm dispatch & installation.
    `;
    document.getElementById("checkout-wa-confirm").href = `https://wa.me/94774589210?text=${encodeURIComponent(waText)}`;

    document.getElementById("checkout-form").classList.add("hidden");
    document.getElementById("checkout-success").classList.remove("hidden");
    clearCart();
  }

  /* ========================================================================
     Quick View Modal
     ======================================================================== */
  function openQuickView(productId) {
    const prod = window.MIDUSARA_DATA.products.find((p) => p.id === productId);
    if (!prod) return;
    const modal = document.getElementById("quickview-modal");
    const content = document.getElementById("quickview-content");

    const specsRows = Object.entries(prod.specs)
      .map(
        ([k, v]) => `
      <div class="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-white/10 text-xs">
        <span class="text-slate-400">${k}</span>
        <span class="text-slate-100 font-medium sm:text-right">${v}</span>
      </div>`
      )
      .join("");

    content.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div class="rounded-xl overflow-hidden bg-slate-950 border border-white/10 hud-corners">
          <img src="${prod.image}" alt="${prod.name}" class="w-full h-64 object-cover"/>
        </div>
        <div class="space-y-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-mono-tech text-cyan-400 mb-1">
              <span>${prod.brand}</span> • <span>SKU: ${prod.sku}</span>
            </div>
            <h3 class="font-display font-bold text-xl text-white">${prod.name}</h3>
          </div>
          <div class="flex items-baseline gap-3">
            <span class="font-display font-bold text-2xl text-cyan-400">${formatLKR(prod.price)}</span>
            ${prod.oldPrice ? `<span class="text-sm text-slate-500 line-through">${formatLKR(prod.oldPrice)}</span>` : ""}
          </div>
          <p class="text-sm text-slate-300 leading-relaxed">${prod.description}</p>
          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-400 font-medium">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
            ${prod.warranty}
          </div>
          <div class="pt-2 flex gap-3">
            <button type="button" id="qv-add-btn" class="flex-1 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors">
              Add to Cart
            </button>
            <a href="https://wa.me/94774589210?text=${encodeURIComponent("Hello Midusara IT & CCTV, I want to buy: " + prod.name + " (" + formatLKR(prod.price) + ")")}" target="_blank" rel="noopener" class="px-4 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-semibold text-sm">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
      <div class="mt-6 pt-5 border-t border-white/10">
        <h4 class="font-display font-semibold text-sm text-white mb-2">Technical Specifications</h4>
        <div>${specsRows}</div>
      </div>
    `;

    document.getElementById("qv-add-btn").addEventListener("click", () => {
      addItemById(prod.id, 1);
      closeQuickView();
    });

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeQuickView() {
    const modal = document.getElementById("quickview-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  /* ========================================================================
     Product Card Renderer (Reusable across Home & Products pages)
     ======================================================================== */
  function renderProductCard(prod) {
    const badgeStyles = {
      cyan: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
      emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      blue: "bg-blue-500/15 text-blue-300 border-blue-500/30"
    };
    const bStyle = badgeStyles[prod.badgeColor] || badgeStyles.cyan;
    const discountPct = prod.oldPrice ? Math.round(((prod.oldPrice - prod.price) / prod.oldPrice) * 100) : 0;

    return `
      <article class="glass-card rounded-2xl overflow-hidden flex flex-col">
        <div class="relative aspect-[4/3] bg-slate-950 overflow-hidden group cursor-pointer" data-quickview="${prod.id}">
          <img src="${prod.image}" alt="${prod.name}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg border text-[11px] font-semibold backdrop-blur-md ${bStyle}">
            ${prod.badge}
          </span>
          ${discountPct > 0 ? `<span class="absolute top-3 right-3 px-2 py-1 rounded-lg bg-rose-500/90 text-white text-[11px] font-mono-tech font-bold">-${discountPct}%</span>` : ""}
          <span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-white/10 text-[11px] font-medium text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity">
            Quick View
          </span>
        </div>
        <div class="p-5 flex-1 flex flex-col">
          <div class="flex items-center justify-between text-xs font-mono-tech text-slate-400 mb-1.5">
            <span class="text-cyan-400">${prod.brand}</span>
            <span>${prod.resolution}</span>
          </div>
          <h3 class="font-display font-bold text-base text-white leading-snug mb-2 cursor-pointer hover:text-cyan-400 transition-colors" data-quickview="${prod.id}">
            ${prod.name}
          </h3>
          <p class="text-xs text-slate-400 mb-4 line-clamp-2">${prod.shortSpec}</p>
          <div class="mt-auto pt-3 border-t border-white/10 flex items-center justify-between gap-3">
            <div>
              <div class="font-display font-bold text-lg text-white">${formatLKR(prod.price)}</div>
              ${prod.oldPrice ? `<div class="text-xs text-slate-500 line-through">${formatLKR(prod.oldPrice)}</div>` : ""}
            </div>
            <button type="button" data-add-cart="${prod.id}" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors shadow-md shadow-cyan-500/15">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
              Add
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindDynamicProductEvents(root = document) {
    root.querySelectorAll("[data-add-cart]").forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => addItemById(btn.dataset.addCart, 1));
    });
    root.querySelectorAll("[data-quickview]").forEach((el) => {
      if (el.dataset.bound) return;
      el.dataset.bound = "1";
      el.addEventListener("click", () => openQuickView(el.dataset.quickview));
    });
  }

  /* ========================================================================
     Scroll Reveal Observer
     ======================================================================== */
  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
  }

  window.MidusaraApp = {
    formatLKR,
    addToCart,
    addItemById,
    openCartDrawer,
    openQuickView,
    renderProductCard,
    bindDynamicProductEvents,
    showToast
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectHeader();
    injectFooter();
    injectCartAndModals();
    renderCartDrawer();
    updateCartBadge();
    bindDynamicProductEvents();
    initScrollReveal();
  });
})();
