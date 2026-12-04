/* ==========================================================================
   VOLTIA — Interacciones
   Carrito demo con localStorage · Filtros · Vista rápida
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formatPrice = (value) => money.format(Number(value) || 0);
  const normalize = (text) => String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const escapeHtml = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const CART_KEY = 'voltia_cart_v1';
  const COOKIE_KEY = 'voltia_cookie_consent_v1';
  const FREE_SHIPPING = 49;
  const SHIPPING_COST = 4.95;

  /* Sinónimos para que la búsqueda entienda lo que la gente escribe. */
  const SEARCH_SYNONYMS = {
    audio: 'audio auriculares auricular altavoz altavoces sonido cascos altavoz bluetooth inalambricos',
    moviles: 'movil moviles movil smartphone telefonia telefono iphone galaxy samsung',
    portatiles: 'ordenador ordenadores portatil portatiles macbook laptop',
    tablets: 'tablet tablets ipad',
    wearables: 'reloj relojes smartwatch wearable pulsera watch',
    gaming: 'gaming juego juegos mando mandos consola playstation xbox',
    teclados: 'teclado teclados mecanico inalambrico logitech',
    monitores: 'monitor monitores pantalla 4k lg',
  };

  /* ----------------------------------------------------------------------
     Datos ampliados para la vista rápida
     ---------------------------------------------------------------------- */
  const PRODUCT_META = {
    'sony-wh1000xm4': {
      desc: 'Los over-ear que siguen siendo la referencia en cancelación de ruido. Sonido cálido y detallado, 30 horas de autonomía y un modo ambiente que deja pasar lo que te interesa. Incluye estuche rígido y cable USB-C.',
      specs: [['Tipo', 'Over-ear ANC'], ['Autonomía', '30 h con ANC'], ['Bluetooth', '5.0 · LDAC'], ['Peso', '254 g'], ['Carga', 'USB-C · 10 min = 5 h']],
    },
    'airpods-pro-2': {
      desc: 'In-ear con cancelación activa, audio espacial personalizado y estuche con altavoz para encontrarlos. La opción más cómoda si vives dentro del ecosistema Apple y quieres aislarte de verdad.',
      specs: [['Tipo', 'In-ear ANC'], ['Autonomía', '6 h + 30 h estuche'], ['Chip', 'Apple H2'], ['Resistencia', 'IP54'], ['Carga', 'USB-C · MagSafe']],
    },
    'iphone-16': {
      desc: 'El iPhone de 6,1 pulgadas con chip A18, botón de Control de Cámara y cámara Fusion de 48 MP. El tamaño que cabe en cualquier bolsillo sin renunciar a nada importante.',
      specs: [['Pantalla', '6,1" Super Retina XDR'], ['Chip', 'A18'], ['Almacenamiento', '128 GB'], ['Cámara', '48 MP Fusion'], ['Autonomía', 'Hasta 22 h']],
    },
    'dualsense': {
      desc: 'El mando de PS5 con respuesta háptica y gatillos adaptativos. Se siente sólido, los acabados aguantan y la batería llega a una sesión larga sin sustos. Compatible con PC por USB-C o Bluetooth.',
      specs: [['Tipo', 'Mando inalámbrico'], ['Háptica', 'Sí'], ['Gatillos', 'Adaptativos'], ['Autonomía', '12 h'], ['Conexión', 'USB-C · Bluetooth']],
    },
    'bose-qc45': {
      desc: 'Cancelación de ruido muy efectiva y un perfil de sonido equilibrado que no cansa. 24 horas de batería, modo transparencia y una diadema ligera para llevarlos toda la jornada.',
      specs: [['Tipo', 'Over-ear ANC'], ['Autonomía', '24 h'], ['Modo', 'Transparencia'], ['Peso', '238 g'], ['Carga', 'USB-C · 2,5 h']],
    },
    'beats-studio3': {
      desc: 'Graves contundentes, cancelación activa y un diseño plegable que aguanta el ritmo. Con chip Apple W1 para emparejarse al instante y 22 horas de reproducción.',
      specs: [['Tipo', 'Over-ear ANC'], ['Autonomía', '22 h'], ['Chip', 'Apple W1'], ['Plegable', 'Sí'], ['Incluye', 'Estuche y cable']],
    },
    'jbl-charge-5': {
      desc: 'El altavoz portátil que aguanta playa, terraza y mudanza. 30 W de sonido, 20 horas de batería, resistencia al agua y polvo IP67 y función powerbank para cargar el móvil.',
      specs: [['Potencia', '30 W'], ['Autonomía', '20 h'], ['Resistencia', 'IP67'], ['Powerbank', 'Sí'], ['Bluetooth', '5.1']],
    },
    'sonos-era-100': {
      desc: 'Altavoz de estantería con WiFi, AirPlay 2 y calibración Trueplay. Suena mucho más grande de lo que parece y se integra en un sistema multiroom sin complicaciones.',
      specs: [['Conectividad', 'WiFi · AirPlay 2'], ['Calibración', 'Trueplay'], ['Estéreo', 'Dos unidades'], ['Entrada', 'Ethernet · USB-C'], ['Voz', 'Asistentes compatibles']],
    },
    'jbl-partybox-110': {
      desc: '160 W, luces LED sincronizadas y 12 horas de fiesta. Tiene entrada de micrófono y guitarra, ruedas y asa para moverlo, y un sonido que llena cualquier patio sin distorsionar.',
      specs: [['Potencia', '160 W'], ['Autonomía', '12 h'], ['Resistencia', 'IPX4'], ['Luces', 'LED sincronizadas'], ['Extras', 'Karaoke · Guitarra']],
    },
    'jbl-flip-6': {
      desc: 'Pequeño, resistente y con un sonido que sorprende para su tamaño. 12 horas de batería, IP67 y PartyBoost para emparejar varios altavoces. Cabe en cualquier mochila.',
      specs: [['Potencia', '30 W'], ['Autonomía', '12 h'], ['Resistencia', 'IP67'], ['Bluetooth', '5.1'], ['Extras', 'PartyBoost']],
    },
    'iphone-16-plus': {
      desc: 'La versión grande del iPhone 16: pantalla de 6,7 pulgadas, chip A18 y hasta 27 horas de autonomía. Para quien consume vídeo, juega o simplemente no quiere quedarse sin batería.',
      specs: [['Pantalla', '6,7" Super Retina XDR'], ['Chip', 'A18'], ['Almacenamiento', '256 GB'], ['Cámara', '48 MP Fusion'], ['Autonomía', 'Hasta 27 h']],
    },
    'galaxy-s25': {
      desc: 'Compacto, rápido y con siete años de actualizaciones. Pantalla de 6,2 pulgadas a 120 Hz, Snapdragon 8 Elite y cámara de 50 MP con Galaxy AI. Un Android que envejece bien.',
      specs: [['Pantalla', '6,2" AMOLED 120 Hz'], ['Procesador', 'Snapdragon 8 Elite'], ['Almacenamiento', '256 GB'], ['Cámara', '50 MP + 12 MP'], ['Updates', '7 años']],
    },
    'macbook-air-m4': {
      desc: 'El portátil que recomendamos a casi todo el mundo. Chip M4, 16 GB de memoria, pantalla Liquid Retina de 13,6 pulgadas y 18 horas de batería reales. Silencioso y ligero.',
      specs: [['Pantalla', '13,6" Liquid Retina'], ['Chip', 'Apple M4'], ['Memoria', '16 GB · 256 GB SSD'], ['Autonomía', 'Hasta 18 h'], ['Peso', '1,24 kg']],
    },
    'ipad-air-m3': {
      desc: 'Tablet de 11 pulgadas con chip M3, compatible con Apple Pencil Pro y teclado Magic Keyboard. Para apuntes, dibujo, edición ligera y series sin cargar con un portátil.',
      specs: [['Pantalla', '11" Liquid Retina'], ['Chip', 'Apple M3'], ['Almacenamiento', '128 GB'], ['Conectividad', 'WiFi 6E'], ['Cámara', '12 MP frontal y trasera']],
    },
    'apple-watch-s10': {
      desc: 'El reloj de Apple más equilibrado: pantalla grande, ECG, oxígeno en sangre y GPS. 18 horas de batería que dan para el día completo con entrenamiento incluido.',
      specs: [['Tamaño', '42 mm'], ['Pantalla', 'OLED siempre activa'], ['Salud', 'ECG · SpO2 · sueño'], ['GPS', 'Integrado'], ['Autonomía', '18 h']],
    },
    'apple-watch-ultra-2': {
      desc: 'Titanio, 100 metros de resistencia al agua y hasta 36 horas de batería. Para montaña, buceo y entrenamientos largos. La pantalla más brillante que hemos probado.',
      specs: [['Caja', '49 mm titanio'], ['Autonomía', '36 h · 72 h ahorro'], ['GPS', 'Doble banda'], ['Resistencia', '100 m · EN13319'], ['Brillo', '3.000 nits']],
    },
    'xbox-elite': {
      desc: 'Mando pro con sticks ajustables, cuatro paletas traseras y 40 horas de batería. Se nota la diferencia en shooters y juegos de precisión. Incluye estuche y accesorios.',
      specs: [['Modelo', 'Elite Series 2'], ['Autonomía', '40 h'], ['Paletas', '4 traseras'], ['Sticks', 'Ajustables'], ['Incluye', 'Estuche y cable USB-C']],
    },
    'mx-keys-s': {
      desc: 'Teclado inalámbrico de perfil bajo con retroiluminación inteligente y conexión a tres equipos. Layout español, teclas cómodas y batería para meses. El escritorio gana en todo.',
      specs: [['Tipo', 'Inalámbrico'], ['Equipos', 'Hasta 3'], ['Retroiluminación', 'Sí'], ['Layout', 'Español'], ['Carga', 'USB-C']],
    },
    'lg-ultrafine-27': {
      desc: 'Monitor 4K de 27 pulgadas con USB-C de 96 W para cargar el portátil con un solo cable. Panel IPS, HDR10 y una base que regula altura e inclinación. Ideal para trabajar.',
      specs: [['Panel', '27" IPS 4K'], ['USB-C', '96 W'], ['Color', '99 % sRGB'], ['HDR', 'HDR10'], ['Altavoces', '5 W estéreo']],
    },
    'airpods-4': {
      desc: 'Los AirPods abiertos con chip H2, audio espacial y estuche USB-C. Cómodos para todo el día, con 30 horas totales y resistencia al sudor. La puerta de entrada al ecosistema.',
      specs: [['Tipo', 'Abiertos'], ['Autonomía', '5 h + 30 h estuche'], ['Chip', 'Apple H2'], ['Resistencia', 'IP54'], ['Carga', 'USB-C']],
    },
  };

  /* ----------------------------------------------------------------------
     Header y navegación
     ---------------------------------------------------------------------- */
  const header = $('#header');
  if (header) {
    const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  const navLinks = $$('.nav__link');
  const navSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      const section = id && id.startsWith('#') ? document.getElementById(id.slice(1)) : null;
      return section ? { link, section, id: section.id } : null;
    })
    .filter(Boolean);

  if (navSections.length) {
    let ticking = false;
    const updateActiveNav = () => {
      ticking = false;
      const line = window.innerHeight * 0.38;
      let currentId = null;
      navSections.forEach(({ id, section }) => {
        if (section.getBoundingClientRect().top <= line) currentId = id;
      });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
      if (atBottom) currentId = navSections[navSections.length - 1].id;

      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === '#' + currentId;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActiveNav);
    };
    updateActiveNav();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
  }

  /* ----------------------------------------------------------------------
     Utilidades de diálogos
     ---------------------------------------------------------------------- */
  const getPageRegions = () => [
    $('.topbar'),
    $('.site-header'),
    $('main'),
    $('.site-footer'),
    $('#cookie-banner'),
  ].filter(Boolean);

  function setPageInert(value) {
    getPageRegions().forEach((element) => {
      element.inert = value;
    });
  }

  function focusableIn(container) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
      .filter((element) => element.getClientRects().length > 0);
  }

  function trapTab(event, container) {
    const items = focusableIn(container);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ----------------------------------------------------------------------
     Menú móvil
     ---------------------------------------------------------------------- */
  const menuToggle = $('.menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const menuRegions = [$('.topbar'), $('main'), $('.site-footer')].filter(Boolean);
  let lastMenuFocus = null;

  function setMenu(open, restoreFocus = false) {
    if (!menuToggle || !mobileMenu) return;
    if (open) closeCart(false);
    if (open) closeQuickView(false);
    document.body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileMenu.setAttribute('aria-hidden', String(!open));

    if (open) {
      lastMenuFocus = document.activeElement;
      mobileMenu.removeAttribute('inert');
      menuRegions.forEach((element) => { element.inert = true; });
      window.setTimeout(() => {
        const firstLink = $('.mobile-menu__list a', mobileMenu);
        if (firstLink) firstLink.focus();
      }, reduceMotion ? 0 : 180);
    } else {
      mobileMenu.setAttribute('inert', '');
      menuRegions.forEach((element) => { element.inert = false; });
      if (restoreFocus && lastMenuFocus && typeof lastMenuFocus.focus === 'function') {
        lastMenuFocus.focus();
      }
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      setMenu(!document.body.classList.contains('menu-open'), true);
    });
    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setMenu(false, true);
      }
    });
    const desktopQuery = window.matchMedia('(min-width: 1081px)');
    const handleDesktop = (event) => {
      if (event.matches && document.body.classList.contains('menu-open')) setMenu(false);
    };
    if (typeof desktopQuery.addEventListener === 'function') desktopQuery.addEventListener('change', handleDesktop);
    else if (typeof desktopQuery.addListener === 'function') desktopQuery.addListener(handleDesktop);
  }

  /* ----------------------------------------------------------------------
     Carrito
     ---------------------------------------------------------------------- */
  const drawer = $('#cart-drawer');
  const cartItemsList = $('[data-cart-items]');
  const cartEmpty = $('[data-cart-empty]');
  const cartSummary = $('[data-cart-summary]');
  const cartShippingWrap = $('[data-shipping-wrap]');
  const cartLive = $('[data-cart-live]');
  const cartTriggers = $$('[data-cart-open]');
  let cartState = loadCart();
  let lastCartFocus = null;

  function loadCart() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && Number.isFinite(Number(item.price)))
        .map((item) => ({
          id: item.id,
          name: item.name,
          price: Math.max(0, Number(item.price)),
          image: typeof item.image === 'string' ? item.image : '',
          qty: Math.min(99, Math.max(1, parseInt(item.qty, 10) || 1)),
        }));
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cartState));
    } catch (error) {
      /* Sin persistencia si el navegador la bloquea. */
    }
  }

  function cartTotals() {
    const subtotal = cartState.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal > 0 && subtotal < FREE_SHIPPING ? SHIPPING_COST : 0;
    return { subtotal, shipping, total: subtotal + shipping };
  }

  function cartCount() {
    return cartState.reduce((sum, item) => sum + item.qty, 0);
  }

  function setCartCount() {
    const count = cartCount();
    $$('[data-cart-count]').forEach((element) => { element.textContent = String(count); });
    $$('[data-cart-title-count]').forEach((element) => { element.textContent = '(' + count + ')'; });
    cartTriggers.forEach((trigger) => {
      trigger.setAttribute('aria-label', 'Abrir carrito, ' + count + (count === 1 ? ' producto' : ' productos'));
    });
  }

  function renderCart(announce = false) {
    if (!drawer) return;
    setCartCount();
    const isEmpty = cartState.length === 0;
    const { subtotal, shipping, total } = cartTotals();

    if (cartItemsList) {
      cartItemsList.hidden = isEmpty;
      cartItemsList.innerHTML = cartState.map((item) => `
        <li class="cart__item" data-cart-item="${escapeHtml(item.id)}">
          <div class="cart__item-img">
            ${item.image ? `<img src="${escapeHtml(item.image)}" width="600" height="480" alt="">` : ''}
          </div>
          <div class="cart__item-info">
            <p class="cart__item-name">${escapeHtml(item.name)}</p>
            <p class="cart__item-unit">${formatPrice(item.price)} / ud.</p>
            <div class="cart__item-controls">
              <button class="qty-btn" type="button" data-cart-action="dec" data-id="${escapeHtml(item.id)}" aria-label="Quitar una unidad de ${escapeHtml(item.name)}">−</button>
              <span class="qty-value" aria-label="Cantidad: ${item.qty}">${item.qty}</span>
              <button class="qty-btn" type="button" data-cart-action="inc" data-id="${escapeHtml(item.id)}" aria-label="Añadir una unidad de ${escapeHtml(item.name)}">+</button>
              <button class="cart__remove" type="button" data-cart-action="remove" data-id="${escapeHtml(item.id)}">Eliminar</button>
            </div>
          </div>
          <p class="cart__item-price">${formatPrice(item.price * item.qty)}</p>
        </li>
      `).join('');
    }

    if (cartEmpty) cartEmpty.hidden = !isEmpty;
    if (cartSummary) cartSummary.hidden = isEmpty;
    if (cartShippingWrap) cartShippingWrap.hidden = isEmpty;

    if (!isEmpty) {
      const remaining = Math.max(0, FREE_SHIPPING - subtotal);
      const shippingText = $('[data-shipping-text]');
      const shippingFill = $('[data-shipping-fill]');
      if (shippingText) {
        shippingText.textContent = remaining > 0
          ? 'Te faltan ' + formatPrice(remaining) + ' para el envío gratis.'
          : 'Envío gratis conseguido. Tu pedido sale hoy.';
      }
      if (shippingFill) {
        shippingFill.style.width = Math.min(100, (subtotal / FREE_SHIPPING) * 100) + '%';
      }
    }

    const subtotalEl = $('[data-cart-subtotal]');
    const shippingEl = $('[data-cart-shipping]');
    const totalEl = $('[data-cart-total]');
    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Gratis' : formatPrice(shipping);
    if (totalEl) totalEl.textContent = formatPrice(total);

    if (announce && cartLive) {
      cartLive.textContent = isEmpty
        ? 'El carrito está vacío.'
        : 'Carrito actualizado: ' + cartCount() + (cartCount() === 1 ? ' producto' : ' productos') + ', total ' + formatPrice(total) + '.';
    }
  }

  function addToCart(payload) {
    if (!payload || !payload.id) return;
    const price = Number(payload.price);
    if (!Number.isFinite(price)) return;
    const existing = cartState.find((item) => item.id === payload.id);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + 1);
    } else {
      cartState.push({
        id: String(payload.id),
        name: String(payload.name || 'Producto'),
        price: Math.max(0, price),
        image: String(payload.image || ''),
        qty: 1,
      });
    }
    saveCart();
    renderCart(true);
    const count = $('[data-cart-count]');
    if (count) {
      count.classList.remove('is-bump');
      void count.offsetWidth;
      count.classList.add('is-bump');
    }
    showToast((payload.name || 'Producto') + ' añadido al carrito.', true);
  }

  function updateQuantity(id, action) {
    const item = cartState.find((entry) => entry.id === id);
    if (!item) return;
    if (action === 'inc') item.qty = Math.min(99, item.qty + 1);
    if (action === 'dec') item.qty = Math.max(0, item.qty - 1);
    if (action === 'remove' || item.qty <= 0) {
      cartState = cartState.filter((entry) => entry.id !== id);
    }
    saveCart();
    renderCart(true);
  }

  function openCart() {
    if (!drawer) return;
    setMenu(false);
    closeQuickView(false);
    hideToast();
    lastCartFocus = document.activeElement;
    drawer.hidden = false;
    document.body.classList.add('cart-open');
    setPageInert(true);
    renderCart();
    const closeButton = $('.drawer__head [data-cart-close]', drawer);
    window.setTimeout(() => {
      if (closeButton) closeButton.focus();
    }, reduceMotion ? 0 : 40);
  }

  function closeCart(restoreFocus = true) {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    document.body.classList.remove('cart-open');
    setPageInert(false);
    if (restoreFocus && lastCartFocus && typeof lastCartFocus.focus === 'function') {
      lastCartFocus.focus();
    }
  }

  if (drawer) {
    renderCart();
    cartTriggers.forEach((trigger) => trigger.addEventListener('click', openCart));
    $$('[data-cart-close]', drawer).forEach((button) => {
      button.addEventListener('click', () => closeCart(true));
    });
    $('[data-cart-browse]', drawer)?.addEventListener('click', () => {
      closeCart(false);
      const target = document.getElementById('productos');
      if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    $('[data-checkout]', drawer)?.addEventListener('click', () => {
      showToast('Esto es una demo: no se ha procesado ningún pago.');
    });
    cartItemsList?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-cart-action]');
      if (!button) return;
      updateQuantity(button.dataset.id, button.dataset.cartAction);
    });
  }

  /* ----------------------------------------------------------------------
     Vista rápida
     ---------------------------------------------------------------------- */
  const quickview = $('#quickview');
  const qvDialog = quickview ? $('.quickview__dialog', quickview) : null;
  const qvAdd = quickview ? $('[data-qv-add]', quickview) : null;
  let lastQvFocus = null;

  function buildQuickView(card) {
    if (!quickview || !card) return;
    const id = card.dataset.id;
    const meta = PRODUCT_META[id] || { desc: '', specs: [] };
    const image = $('img', card);
    const badge = $('.badge', card);
    const category = $('.product-card__cat', card);

    const qvImage = $('[data-qv-image]', quickview);
    if (qvImage) {
      qvImage.src = card.dataset.image || image?.getAttribute('src') || '';
      qvImage.alt = card.dataset.alt || image?.getAttribute('alt') || '';
    }
    const qvBadge = $('[data-qv-badge]', quickview);
    if (qvBadge) {
      if (badge && badge.textContent.trim()) {
        qvBadge.textContent = badge.textContent.trim();
        qvBadge.hidden = false;
      } else {
        qvBadge.hidden = true;
      }
    }
    const qvCategory = $('[data-qv-category]', quickview);
    if (qvCategory) qvCategory.textContent = category ? category.textContent.trim() : '';
    const qvName = $('[data-qv-name]', quickview);
    if (qvName) qvName.textContent = card.dataset.name || 'Producto';

    const rating = Number(card.dataset.rating) || 0;
    const reviews = Number(card.dataset.reviews) || 0;
    const qvRating = $('[data-qv-rating]', quickview);
    if (qvRating) qvRating.setAttribute('aria-label', rating.toFixed(1).replace('.', ',') + ' de 5 · ' + reviews + ' valoraciones');
    const qvRatingValue = $('[data-qv-rating-value]', quickview);
    if (qvRatingValue) qvRatingValue.textContent = rating.toFixed(1).replace('.', ',');
    const qvReviews = $('[data-qv-reviews]', quickview);
    if (qvReviews) qvReviews.textContent = '(' + reviews + ')';

    const qvDesc = $('[data-qv-desc]', quickview);
    if (qvDesc) qvDesc.textContent = meta.desc;
    const qvSpecs = $('[data-qv-specs]', quickview);
    if (qvSpecs) {
      qvSpecs.innerHTML = meta.specs.map(([label, value]) => '<li><span>' + escapeHtml(label) + '</span><strong>' + escapeHtml(value) + '</strong></li>').join('');
    }

    const price = Number(card.dataset.price) || 0;
    const oldPrice = Number(card.dataset.oldPrice) || 0;
    const qvPrice = $('[data-qv-price]', quickview);
    if (qvPrice) {
      qvPrice.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = formatPrice(price);
      qvPrice.appendChild(strong);
      if (oldPrice > price) {
        const old = document.createElement('s');
        old.textContent = formatPrice(oldPrice);
        qvPrice.appendChild(old);
      }
    }

    if (qvAdd) {
      qvAdd.dataset.add = '';
      qvAdd.dataset.id = id;
      qvAdd.dataset.name = card.dataset.name || 'Producto';
      qvAdd.dataset.price = String(price);
      qvAdd.dataset.image = card.dataset.image || '';
    }
  }

  function openQuickView(card) {
    if (!quickview || !card) return;
    setMenu(false);
    closeCart(false);
    hideToast();
    lastQvFocus = document.activeElement;
    buildQuickView(card);
    quickview.hidden = false;
    document.body.classList.add('qv-open');
    setPageInert(true);
    const closeButton = $('.quickview__close', quickview);
    window.setTimeout(() => {
      if (closeButton) closeButton.focus();
    }, reduceMotion ? 0 : 50);
  }

  function closeQuickView(restoreFocus = true) {
    if (!quickview || quickview.hidden) return;
    quickview.hidden = true;
    document.body.classList.remove('qv-open');
    setPageInert(false);
    if (restoreFocus && lastQvFocus && typeof lastQvFocus.focus === 'function') {
      lastQvFocus.focus();
    }
  }

  if (quickview) {
    $$('[data-qv-close]', quickview).forEach((button) => {
      button.addEventListener('click', () => closeQuickView(true));
    });
  }

  /* ----------------------------------------------------------------------
     Acciones de producto (delegación)
     ---------------------------------------------------------------------- */
  document.addEventListener('click', (event) => {
    const addTrigger = event.target.closest('[data-add]');
    if (addTrigger) {
      event.preventDefault();
      const card = addTrigger.closest('[data-product]');
      if (addTrigger.dataset.id) {
        addToCart(addTrigger.dataset);
      } else if (card) {
        addToCart({
          id: card.dataset.id,
          name: card.dataset.name,
          price: card.dataset.price,
          image: card.dataset.image,
        });
      }
      if (!quickview || quickview.hidden === false) {
        closeQuickView(false);
      }
      return;
    }

    const quickTrigger = event.target.closest('[data-quick-view]');
    if (quickTrigger) {
      event.preventDefault();
      const card = quickTrigger.closest('[data-product]');
      if (card) openQuickView(card);
      return;
    }

    const quickIdTrigger = event.target.closest('[data-quick-view-id]');
    if (quickIdTrigger) {
      event.preventDefault();
      const id = quickIdTrigger.dataset.quickViewId;
      const card = $('[data-product][data-id="' + id + '"]');
      if (card) openQuickView(card);
    }
  });

  /* ----------------------------------------------------------------------
     Teclado en diálogos
     ---------------------------------------------------------------------- */
  document.addEventListener('keydown', (event) => {
    if (drawer && !drawer.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCart(true);
      } else if (event.key === 'Tab') {
        trapTab(event, $('.drawer__panel', drawer));
      }
      return;
    }
    if (quickview && !quickview.hidden && qvDialog) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeQuickView(true);
      } else if (event.key === 'Tab') {
        trapTab(event, qvDialog);
      }
    }
  });

  /* ----------------------------------------------------------------------
     Catálogo: filtros, búsqueda y orden
     ---------------------------------------------------------------------- */
  const grid = $('[data-product-grid]');
  const cards = grid ? $$('[data-product]', grid) : [];
  const filterButtons = $$('[data-filter]');
  const filterLinks = $$('[data-filter-link]');
  const searchInputs = $$('[data-search]');
  const sortSelect = $('[data-sort]');
  const resultsText = $('[data-results]');
  const noResults = $('[data-no-results]');
  const resetButtons = $$('[data-reset]');
  let activeFilter = 'all';
  let searchTerm = '';

  if (cards.length) {
    cards.forEach((card, index) => {
      card.dataset.order = String(index);
      const meta = PRODUCT_META[card.dataset.id];
      card.dataset.haystack = normalize([
        card.dataset.name,
        card.dataset.category,
        SEARCH_SYNONYMS[card.dataset.category] || '',
        $('.product-card__cat', card)?.textContent,
        $('.product-card__spec', card)?.textContent,
        meta ? meta.desc : '',
        meta ? meta.specs.map(([, value]) => value).join(' ') : '',
      ].join(' '));
    });
  }

  function matchesFilter(card) {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'ofertas') return card.dataset.offer === 'true';
    return card.dataset.category === activeFilter;
  }

  function applyCatalog() {
    if (!grid) return;
    const term = normalize(searchTerm.trim());
    const sorted = cards.slice().sort((a, b) => {
      if (sortSelect && sortSelect.value === 'price-asc') return Number(a.dataset.price) - Number(b.dataset.price);
      if (sortSelect && sortSelect.value === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
      if (sortSelect && sortSelect.value === 'rating') return Number(b.dataset.rating) - Number(a.dataset.rating);
      return Number(a.dataset.order) - Number(b.dataset.order);
    });

    sorted.forEach((card) => grid.appendChild(card));

    let visible = 0;
    sorted.forEach((card) => {
      const matchesTerm = !term || card.dataset.haystack.includes(term);
      const show = matchesFilter(card) && matchesTerm;
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (resultsText) resultsText.textContent = visible + (visible === 1 ? ' producto' : ' productos');
    if (noResults) noResults.hidden = visible !== 0;
    const canReset = activeFilter !== 'all' || searchTerm.trim() !== '';
    resetButtons.forEach((button) => { button.hidden = !canReset; });
  }

  function setSearch(value, source) {
    searchTerm = value;
    searchInputs.forEach((input) => {
      if (input !== source) input.value = value;
    });
  }

  function scrollToCatalog() {
    const catalog = document.getElementById('productos');
    if (catalog) catalog.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function setFilter(value, scroll = false) {
    activeFilter = value;
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === value;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    applyCatalog();
    if (scroll) scrollToCatalog();
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });

  filterLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      setFilter(link.dataset.filterLink, true);
      if (document.body.classList.contains('menu-open')) setMenu(false);
    });
  });

  searchInputs.forEach((input) => {
    input.addEventListener('input', () => {
      setSearch(input.value, input);
      applyCatalog();
    });
  });

  const searchForm = $('[data-search-form]');
  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const headerInput = $('[data-search]', searchForm);
      setSearch(headerInput ? headerInput.value : '', headerInput);
      setFilter('all');
      scrollToCatalog();
      if (document.body.classList.contains('menu-open')) setMenu(false);
    });
  }

  if (sortSelect) sortSelect.addEventListener('change', applyCatalog);

  function resetCatalog() {
    setSearch('', null);
    if (sortSelect) sortSelect.value = 'featured';
    setFilter('all');
    applyCatalog();
  }

  resetButtons.forEach((button) => button.addEventListener('click', resetCatalog));

  if (grid) applyCatalog();

  const catalogSearch = $('.catalog__search [data-search]');
  const searchOpen = $('[data-search-open]');
  if (searchOpen && catalogSearch) {
    searchOpen.addEventListener('click', () => {
      scrollToCatalog();
      window.setTimeout(() => catalogSearch.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
    });
  }

  /* ----------------------------------------------------------------------
     Oferta: cuenta atrás hasta medianoche
     ---------------------------------------------------------------------- */
  const countdown = $('[data-countdown]');
  if (countdown) {
    const hoursEl = $('[data-countdown-hours]', countdown);
    const minutesEl = $('[data-countdown-minutes]', countdown);
    const secondsEl = $('[data-countdown-seconds]', countdown);
    let end = new Date();
    end.setHours(23, 59, 59, 999);

    const pad = (value) => String(value).padStart(2, '0');
    const tick = () => {
      let remaining = end.getTime() - Date.now();
      if (remaining <= 0) {
        end = new Date();
        end.setDate(end.getDate() + 1);
        end.setHours(23, 59, 59, 999);
        remaining = end.getTime() - Date.now();
      }
      const totalSeconds = Math.floor(remaining / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minutesEl) minutesEl.textContent = pad(minutes);
      if (secondsEl) secondsEl.textContent = pad(seconds);
    };
    tick();
    window.setInterval(tick, 1000);
  }

  /* ----------------------------------------------------------------------
     Newsletter (demostración sin backend)
     ---------------------------------------------------------------------- */
  const newsletter = $('[data-newsletter]');
  if (newsletter) {
    const email = $('#newsletter-email', newsletter);
    const consent = $('input[name="privacidad"]', newsletter);
    const error = $('[data-newsletter-error]', newsletter);
    const success = $('[data-newsletter-success]');

    const showError = (message, field) => {
      if (error) error.textContent = message;
      if (field) {
        field.setAttribute('aria-invalid', 'true');
        field.focus();
      }
    };

    const clearError = () => {
      if (error) error.textContent = '';
      if (email) email.removeAttribute('aria-invalid');
      if (consent) consent.removeAttribute('aria-invalid');
    };

    email?.addEventListener('input', clearError);
    consent?.addEventListener('change', clearError);

    newsletter.addEventListener('submit', (event) => {
      event.preventDefault();
      clearError();
      const value = email ? email.value.trim() : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        showError('Escribe un correo electrónico válido.', email);
        return;
      }
      if (consent && !consent.checked) {
        showError('Necesitamos que aceptes la política de privacidad.', consent);
        return;
      }
      newsletter.hidden = true;
      if (success) {
        success.hidden = false;
        success.tabIndex = -1;
        success.focus();
      }
    });
  }

  /* ----------------------------------------------------------------------
     Toast
     ---------------------------------------------------------------------- */
  const toast = $('[data-toast]');
  const toastText = $('[data-toast-text]');
  const toastCartButton = $('[data-toast-cart]');
  let toastTimer = null;
  let toastHideTimer = null;

  function hideToast() {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastHideTimer);
    toast.classList.remove('is-visible');
    toastHideTimer = window.setTimeout(() => { toast.hidden = true; }, reduceMotion ? 0 : 220);
  }

  function showToast(message, withCart = false) {
    if (!toast || !toastText) return;
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastHideTimer);
    toastText.textContent = message;
    if (toastCartButton) toastCartButton.hidden = !withCart;
    toast.hidden = false;
    window.requestAnimationFrame(() => toast.classList.add('is-visible'));
    toastTimer = window.setTimeout(hideToast, 4200);
  }

  toastCartButton?.addEventListener('click', () => {
    hideToast();
    openCart();
  });

  /* ----------------------------------------------------------------------
     Cookies / almacenamiento técnico
     ---------------------------------------------------------------------- */
  const cookieBanner = $('#cookie-banner');
  if (cookieBanner) {
    let stored = null;
    try {
      stored = window.localStorage.getItem(COOKIE_KEY);
    } catch (error) {
      stored = null;
    }
    if (!stored) {
      window.setTimeout(() => { cookieBanner.hidden = false; }, reduceMotion ? 0 : 700);
    }
    const dismiss = (value) => {
      try {
        window.localStorage.setItem(COOKIE_KEY, value);
      } catch (error) {
        /* Sin persistencia disponible. */
      }
      cookieBanner.hidden = true;
    };
    $('[data-cookie-accept]', cookieBanner)?.addEventListener('click', () => dismiss('accepted'));
    $('[data-cookie-essential]', cookieBanner)?.addEventListener('click', () => dismiss('essential'));
  }

  /* ----------------------------------------------------------------------
     Año del pie
     ---------------------------------------------------------------------- */
  $$('[data-year]').forEach((element) => { element.textContent = String(new Date().getFullYear()); });
})();
