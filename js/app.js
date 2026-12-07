// =========================================================================
// MIDUSARA IT SOLUTIONS AND CCTV - FRONTEND ENGINE (LIGHT THEME)
// Reads strictly from window.MIDUSARA_DATA (static js/site-data.js)
// =========================================================================

(function () {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('preview') === '1') {
    const draft = localStorage.getItem('MIDUSARA_ADMIN_DRAFT');
    if (draft) {
      try {
        window.MIDUSARA_DATA = JSON.parse(draft);
        showPreviewBanner();
      } catch (e) {
        console.error('Preview data parse error:', e);
      }
    }
  }

  const data = window.MIDUSARA_DATA;
  if (!data) return;

  function showPreviewBanner() {
    const bar = document.createElement('div');
    bar.className = 'fixed top-0 left-0 right-0 z-[9999] bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm py-2 px-4 text-center shadow-md';
    bar.innerHTML = '⚠️ LOCAL ADMIN LIVE PREVIEW MODE — Changes shown here are from your local Admin GUI. Click "Download site-data.js" or "Publish to GitHub" in Admin to make them live!';
    document.body.prepend(bar);
    document.body.style.paddingTop = '36px';
  }

  function waLink(message) {
    const cleanPhone = (data.company.whatsapp || '').replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  // Inject Offer Banner
  const offerBar = document.getElementById('top-offer-bar');
  if (offerBar) {
    if (data.company.offerBannerActive && data.company.offerBannerText) {
      offerBar.innerHTML = `
        <div class="bg-gradient-to-r from-sky-600 via-blue-600 to-sky-600 text-white text-xs sm:text-sm font-semibold py-2.5 px-4 text-center">
          <span>${data.company.offerBannerText}</span>
          <a href="${waLink('Hi Midusara IT! I want to claim the special CCTV offer.')}" target="_blank" class="underline ml-2 font-bold hover:text-sky-200">Claim Now &rarr;</a>
        </div>`;
    } else {
      offerBar.style.display = 'none';
    }
  }

  // Inject Shared Navbar (Light Theme)
  const navContainer = document.getElementById('main-navbar');
  if (navContainer) {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = [
      { label: 'Home', href: 'index.html' },
      { label: 'CCTV Packages', href: 'packages.html' },
      { label: 'Products & Cameras', href: 'products.html' },
      { label: 'IT & CCTV Services', href: 'services.html' },
      { label: 'About Us', href: 'about.html' },
      { label: 'Contact', href: 'contact.html' }
    ];

    const previewSuffix = urlParams.get('preview') === '1' ? '?preview=1' : '';

    navContainer.innerHTML = `
      <nav class="glass-nav sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-20">
            <!-- Brand -->
            <a href="index.html${previewSuffix}" class="flex items-center gap-3 group">
              <div class="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-sky-500/25 group-hover:scale-105 transition">
                <i class="fa-solid fa-shield-halved text-xl"></i>
              </div>
              <div>
                <div class="font-display font-bold text-xl tracking-wider text-slate-900 leading-none">${data.company.name}</div>
                <div class="text-[11px] font-bold tracking-widest text-sky-600 mt-1">${data.company.subName}</div>
              </div>
            </a>

            <!-- Desktop Menu -->
            <div class="hidden lg:flex items-center space-x-1">
              ${navItems.map(item => {
                const active = currentPage === item.href || (currentPage === '' && item.href === 'index.html');
                return `<a href="${item.href}${previewSuffix}" class="px-3.5 py-2 rounded-lg text-sm font-semibold transition ${active ? 'bg-sky-50 text-sky-700 border border-sky-200' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'}">${item.label}</a>`;
              }).join('')}
            </div>

            <!-- Right CTA -->
            <div class="hidden md:flex items-center gap-3">
              <a href="tel:${data.company.phone}" class="text-sm font-bold text-slate-700 hover:text-sky-600 transition">
                <i class="fa-solid fa-phone text-sky-600 mr-1.5"></i>${data.company.phone}
              </a>
              <a href="${waLink('Hello Midusara IT Solutions & CCTV! I would like a free quotation.')}" target="_blank" class="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-sky-500/20 transition flex items-center gap-2">
                <i class="fa-brands fa-whatsapp text-lg"></i> Free Quote
              </a>
            </div>

            <!-- Mobile Hamburger -->
            <button id="mobile-menu-btn" class="lg:hidden text-slate-800 hover:text-sky-600 p-2">
              <i class="fa-solid fa-bars text-2xl"></i>
            </button>
          </div>
        </div>

        <!-- Mobile Dropdown -->
        <div id="mobile-menu" class="hidden lg:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-6 space-y-2 shadow-xl">
          ${navItems.map(item => `
            <a href="${item.href}${previewSuffix}" class="block px-4 py-2.5 rounded-lg text-base font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700">${item.label}</a>
          `).join('')}
          <div class="pt-3 border-t border-slate-200 flex flex-col gap-2">
            <a href="tel:${data.company.phone}" class="text-center py-2.5 rounded-xl bg-slate-100 text-slate-900 font-bold"><i class="fa-solid fa-phone text-sky-600 mr-2"></i>${data.company.phone}</a>
            <a href="${waLink('Hello Midusara IT! I need a CCTV quotation.')}" target="_blank" class="text-center py-2.5 rounded-xl bg-emerald-600 text-white font-bold"><i class="fa-brands fa-whatsapp mr-2"></i>Chat on WhatsApp</a>
          </div>
        </div>
      </nav>
    `;

    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    }
  }

  // Inject Shared Footer + Floating WhatsApp (Light Theme)
  const footerContainer = document.getElementById('main-footer');
  if (footerContainer) {
    const previewSuffix = urlParams.get('preview') === '1' ? '?preview=1' : '';
    footerContainer.innerHTML = `
      <footer class="bg-slate-100 border-t border-slate-200 pt-16 pb-8 mt-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-200">
            <div>
              <div class="flex items-center gap-3 mb-4">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-sm">
                  <i class="fa-solid fa-shield-halved text-lg"></i>
                </div>
                <div>
                  <div class="font-display font-bold text-lg text-slate-900">${data.company.name}</div>
                  <div class="text-[10px] font-bold tracking-widest text-sky-600">${data.company.subName}</div>
                </div>
              </div>
              <p class="text-slate-600 text-sm leading-relaxed mb-5">${data.company.tagline}</p>
              <div class="flex gap-3">
                <a href="${data.company.facebook}" target="_blank" class="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-sky-600 hover:border-sky-300 transition shadow-sm"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="${data.company.instagram}" target="_blank" class="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-sky-600 hover:border-sky-300 transition shadow-sm"><i class="fa-brands fa-instagram"></i></a>
                <a href="${data.company.youtube}" target="_blank" class="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-sky-600 hover:border-sky-300 transition shadow-sm"><i class="fa-brands fa-youtube"></i></a>
                <a href="${data.company.tiktok}" target="_blank" class="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-sky-600 hover:border-sky-300 transition shadow-sm"><i class="fa-brands fa-tiktok"></i></a>
              </div>
            </div>

            <div>
              <h4 class="text-slate-900 font-bold mb-4">Quick Navigation</h4>
              <ul class="space-y-2.5 text-sm text-slate-600">
                <li><a href="index.html${previewSuffix}" class="hover:text-sky-600 transition">Home</a></li>
                <li><a href="packages.html${previewSuffix}" class="hover:text-sky-600 transition">CCTV Camera Packages</a></li>
                <li><a href="products.html${previewSuffix}" class="hover:text-sky-600 transition">Cameras & IT Products</a></li>
                <li><a href="services.html${previewSuffix}" class="hover:text-sky-600 transition">Installation & IT Services</a></li>
                <li><a href="about.html${previewSuffix}" class="hover:text-sky-600 transition">About Midusara IT</a></li>
                <li><a href="contact.html${previewSuffix}" class="hover:text-sky-600 transition">Request Free Site Visit</a></li>
              </ul>
            </div>

            <div>
              <h4 class="text-slate-900 font-bold mb-4">Our Solutions</h4>
              <ul class="space-y-2.5 text-sm text-slate-600">
                <li>4K ColorVu Night Vision CCTV</li>
                <li>360° Smart PTZ & WiFi Cameras</li>
                <li>4G SIM Solar Off-Grid Cameras</li>
                <li>Biometric Fingerprint & Face Access</li>
                <li>Enterprise Networking & Server Racks</li>
                <li>Annual Maintenance Contracts (AMC)</li>
              </ul>
            </div>

            <div>
              <h4 class="text-slate-900 font-bold mb-4">Contact & Showroom</h4>
              <ul class="space-y-3 text-sm text-slate-600">
                <li class="flex items-start gap-3"><i class="fa-solid fa-location-dot text-sky-600 mt-1"></i><span>${data.company.address}</span></li>
                <li class="flex items-center gap-3"><i class="fa-solid fa-phone text-sky-600"></i><a href="tel:${data.company.phone}" class="hover:text-slate-950 font-medium">${data.company.phone}</a></li>
                <li class="flex items-center gap-3"><i class="fa-brands fa-whatsapp text-emerald-600"></i><a href="${waLink('Hi Midusara IT!')}" target="_blank" class="hover:text-slate-950 font-medium">+${data.company.whatsapp}</a></li>
                <li class="flex items-center gap-3"><i class="fa-solid fa-envelope text-sky-600"></i><a href="mailto:${data.company.email}" class="hover:text-slate-950">${data.company.email}</a></li>
                <li class="flex items-center gap-3"><i class="fa-solid fa-clock text-sky-600"></i><span>${data.company.workingHours}</span></li>
              </ul>
            </div>
          </div>

          <div class="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>&copy; ${new Date().getFullYear()} ${data.company.name} ${data.company.subName}. All Rights Reserved.</p>
            <p class="flex items-center gap-2 font-medium text-slate-600"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> Static Hardened Architecture • Zero Server Vulnerability</p>
          </div>
        </div>
      </footer>

      <!-- Floating WhatsApp CTA -->
      <a href="${waLink('Hello Midusara IT Solutions & CCTV! I would like to inquire about CCTV packages.')}" target="_blank" aria-label="Chat on WhatsApp" class="whatsapp-float bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-5 py-3.5 rounded-full flex items-center gap-2.5">
        <i class="fa-brands fa-whatsapp text-2xl"></i>
        <span class="hidden sm:inline text-sm">WhatsApp Us</span>
      </a>
    `;
  }

  // Populate Hero Elements
  const setHtml = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined) el.innerHTML = val; };
  const setAttr = (id, attr, val) => { const el = document.getElementById(id); if (el && val !== undefined) el.setAttribute(attr, val); };

  setHtml('hero-badge', data.company.heroBadge);
  setHtml('hero-title', data.company.heroTitle);
  setHtml('hero-subtitle', data.company.heroSubtitle);
  setAttr('hero-image', 'src', data.company.heroImage);
  setAttr('hero-wa-btn', 'href', waLink('Hello Midusara IT! I want to get a CCTV package quotation.'));

  // Populate Stats
  const statsContainer = document.getElementById('stats-grid');
  if (statsContainer && data.company.stats) {
    statsContainer.innerHTML = data.company.stats.map(s => `
      <div class="glass-card rounded-2xl p-6 text-center">
        <div class="font-display text-3xl sm:text-4xl font-bold text-gradient mb-1">${s.value}</div>
        <div class="text-xs sm:text-sm text-slate-600 font-semibold">${s.label}</div>
      </div>
    `).join('');
  }

  // Render Packages
  const renderPackages = (containerId, limit) => {
    const el = document.getElementById(containerId);
    if (!el || !data.packages) return;
    const list = limit ? data.packages.slice(0, limit) : data.packages;
    el.innerHTML = list.map(pkg => `
      <div class="glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative ${pkg.popular ? 'border-sky-500 ring-2 ring-sky-500/20' : ''}">
        ${pkg.badge ? `<span class="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full text-xs font-extrabold tracking-wider shadow-sm ${pkg.popular ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white' : 'bg-sky-50 text-sky-700 border border-sky-200'}">${pkg.badge}</span>` : ''}
        <div>
          <div class="h-44 rounded-2xl bg-slate-100 border border-slate-200/80 mb-5 overflow-hidden flex items-center justify-center p-3">
            <img src="${pkg.image}" alt="${pkg.name}" class="max-h-full max-w-full object-contain hover:scale-105 transition duration-500"/>
          </div>
          <div class="text-xs font-bold text-sky-600 uppercase tracking-wider mb-1">${pkg.cameraCount}</div>
          <h3 class="text-xl font-bold text-slate-900 mb-2">${pkg.name}</h3>
          <p class="text-slate-600 text-sm mb-4">${pkg.description}</p>
          <div class="flex items-baseline gap-3 mb-5 pb-5 border-b border-slate-200">
            <span class="font-display text-3xl font-extrabold text-slate-900">${pkg.price}</span>
            ${pkg.oldPrice ? `<span class="text-sm text-slate-400 line-through">${pkg.oldPrice}</span>` : ''}
          </div>
          <ul class="space-y-2.5 mb-7">
            ${(pkg.features || []).map(f => `
              <li class="flex items-start gap-2.5 text-sm text-slate-700">
                <i class="fa-solid fa-circle-check text-sky-600 mt-1 shrink-0"></i>
                <span>${f}</span>
              </li>
            `).join('')}
          </ul>
        </div>
        <a href="${waLink(`Hello Midusara IT! I am interested in the *${pkg.name}* (${pkg.price}). Please send more details.`)}" target="_blank" class="w-full py-3.5 px-5 rounded-xl font-bold text-sm text-center transition flex items-center justify-center gap-2 ${pkg.popular ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white hover:opacity-95 shadow-md shadow-sky-500/25' : 'bg-slate-900 hover:bg-sky-600 text-white'}">
          <i class="fa-brands fa-whatsapp text-lg"></i> Order via WhatsApp
        </a>
      </div>
    `).join('');
  };

  renderPackages('home-packages-grid', 3);
  renderPackages('all-packages-grid', null);

  // Render Products
  const renderProducts = (containerId, category = 'ALL', limit = null) => {
    const el = document.getElementById(containerId);
    if (!el || !data.products) return;
    let list = data.products;
    if (category !== 'ALL') {
      list = list.filter(p => p.category === category);
    }
    if (limit) list = list.slice(0, limit);

    el.innerHTML = list.map(prod => `
      <div class="glass-card rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <div class="relative h-48 rounded-xl bg-slate-100 border border-slate-200/80 mb-4 overflow-hidden flex items-center justify-center p-3">
            <img src="${prod.image}" alt="${prod.name}" class="max-h-full max-w-full object-contain hover:scale-105 transition duration-500"/>
            <span class="absolute top-3 left-3 bg-white/95 border border-slate-200 text-sky-700 text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm">${prod.category}</span>
            <span class="absolute top-3 right-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-md">${prod.stock}</span>
          </div>
          <h3 class="text-lg font-bold text-slate-900 mb-1.5">${prod.name}</h3>
          <p class="text-xs text-slate-600 mb-4">${prod.specs}</p>
        </div>
        <div class="pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
          <div class="font-display text-xl font-extrabold text-sky-700">${prod.price}</div>
          <a href="${waLink(`Hello Midusara IT! I want to buy: *${prod.name}* (${prod.price}). Is it available?`)}" target="_blank" class="px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-600 text-sky-700 hover:text-white border border-sky-200 font-bold text-xs transition flex items-center gap-1.5">
            <i class="fa-brands fa-whatsapp"></i> Inquire
          </a>
        </div>
      </div>
    `).join('');
  };

  renderProducts('home-products-grid', 'ALL', 4);
  renderProducts('all-products-grid', 'ALL', null);

  // Setup Category Filter Buttons on products.html
  const filterContainer = document.getElementById('product-category-filters');
  if (filterContainer && data.products) {
    const categories = ['ALL', ...new Set(data.products.map(p => p.category))];
    filterContainer.innerHTML = categories.map((cat, idx) => `
      <button data-cat="${cat}" class="cat-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${idx === 0 ? 'bg-sky-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:border-sky-400'}">${cat}</button>
    `).join('');

    filterContainer.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        filterContainer.querySelectorAll('.cat-btn').forEach(b => {
          b.className = 'cat-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition bg-white text-slate-700 border border-slate-200 hover:border-sky-400';
        });
        btn.className = 'cat-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition bg-sky-600 text-white shadow-sm';
        renderProducts('all-products-grid', btn.getAttribute('data-cat'), null);
      });
    });
  }

  // Render Services
  const renderServices = (containerId) => {
    const el = document.getElementById(containerId);
    if (!el || !data.services) return;
    el.innerHTML = data.services.map(srv => `
      <div class="glass-card rounded-3xl p-7">
        <div class="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 text-2xl mb-5">
          <i class="fa-solid ${srv.icon}"></i>
        </div>
        <h3 class="text-xl font-bold text-slate-900 mb-3">${srv.title}</h3>
        <p class="text-slate-600 text-sm leading-relaxed mb-5">${srv.description}</p>
        <ul class="space-y-2 mb-6">
          ${(srv.highlights || []).map(h => `
            <li class="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <span class="w-1.5 h-1.5 rounded-full bg-sky-600"></span> ${h}
            </li>
          `).join('')}
        </ul>
        <a href="${waLink(`Hello Midusara IT! I would like to book a consultation for *${srv.title}*.`)}" target="_blank" class="inline-flex items-center gap-2 text-sm font-bold text-sky-600 hover:text-sky-700">
          Book Service <i class="fa-solid fa-arrow-right"></i>
        </a>
      </div>
    `).join('');
  };

  renderServices('home-services-grid');
  renderServices('all-services-grid');

  // Render Testimonials
  const testContainer = document.getElementById('testimonials-grid');
  if (testContainer && data.testimonials) {
    testContainer.innerHTML = data.testimonials.map(t => `
      <div class="glass-card rounded-2xl p-6">
        <div class="flex text-amber-400 text-sm mb-3">
          <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
        </div>
        <p class="text-slate-700 text-sm italic leading-relaxed mb-5">"${t.text}"</p>
        <div>
          <div class="font-bold text-slate-900 text-sm">${t.name}</div>
          <div class="text-xs font-semibold text-sky-600">${t.role}</div>
        </div>
      </div>
    `).join('');
  }

  // Contact Page Dynamic Info & WhatsApp Form Handler
  setHtml('contact-address', data.company.address);
  setHtml('contact-phone', data.company.phone);
  setHtml('contact-phone2', data.company.phone2);
  setHtml('contact-whatsapp', '+' + data.company.whatsapp);
  setHtml('contact-email', data.company.email);
  setHtml('contact-hours', data.company.workingHours);

  const quoteForm = document.getElementById('whatsapp-quote-form');
  if (quoteForm) {
    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('q-name').value;
      const phone = document.getElementById('q-phone').value;
      const location = document.getElementById('q-location').value;
      const service = document.getElementById('q-service').value;
      const notes = document.getElementById('q-notes').value;

      const msg = `*NEW WEBSITE QUOTATION REQUEST*
` +
                  `------------------------------
` +
                  `👤 *Name:* ${name}
` +
                  `📞 *Phone:* ${phone}
` +
                  `📍 *City/Location:* ${location}
` +
                  `📹 *Requirement:* ${service}
` +
                  `📝 *Details:* ${notes || 'Please contact me for site visit.'}`;

      window.open(waLink(msg), '_blank');
    });
  }
})();
