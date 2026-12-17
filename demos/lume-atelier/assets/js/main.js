/* ============================================================
   Lume Atelier — main.js
   Interacciones de tienda (demostración)
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const money = (n) => `Gs. ${new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0))}`;
  const root = document.documentElement;

  /* ---------- Catálogo de datos ---------- */
  const PRODUCTS = {
    "abrigo-bruma": {
      name: "Abrigo Bruma",
      category: "Abrigos",
      price: 1935000,
      meta: "Lana virgen reciclada · Crudo",
      image: "assets/img/products/abrigo-bruma.webp",
      badge: "Nuevo",
      desc: "Abrigo largo de lana virgen reciclada con cinturón de la misma tela y forro de cupro. Cae recto, abriga sin pesar y envejece bien. Un abrigo para diez inviernos, no para uno.",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: [
        { name: "Crudo", hex: "#e7dfcf" },
        { name: "Arena", hex: "#c9b69a" }
      ],
      composition: "80 % lana virgen reciclada, 20 % poliamida reciclada. Forro: 100 % cupro. Limpieza en seco.",
      made: "Taller de Encarnación, Paraguay. Serie de 120 unidades."
    },
    "blazer-sombra": {
      name: "Blazer Sombra",
      category: "Sastrería",
      price: 1575000,
      meta: "Lana fría premium · Arena",
      image: "assets/img/products/blazer-sombra.webp",
      badge: "Últimas unidades",
      desc: "Blazer de hombro suave en lana fría premium. Forrada solo en la espalda para que respire, con dos botones de corozo y bolsillos de plastrón. Formal sin rigidez.",
      sizes: ["XS", "S", "M", "L"],
      colors: [
        { name: "Arena", hex: "#c9b69a" },
        { name: "Tinta", hex: "#2b2925" }
      ],
      composition: "98 % lana virgen, 2 % elastano. Forro parcial: 100 % viscosa. Limpieza en seco.",
      made: "Taller de Itauguá, Paraguay. Serie de 90 unidades."
    },
    "cardigan-duna": {
      name: "Cárdigan Duna",
      category: "Punto",
      price: 1000000,
      meta: "Merino extrafino · Crudo",
      image: "assets/img/products/cardigan-duna.webp",
      badge: "Nuevo",
      desc: "Cárdigan de merino extrafino de punto fino, con botones de corozo. Ligero para capas de entretiempo y suave para llevarlo directamente sobre la piel.",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: [
        { name: "Crudo", hex: "#e7dfcf" },
        { name: "Arena", hex: "#c9b69a" },
        { name: "Niebla", hex: "#9aa0a6" }
      ],
      composition: "100 % lana merino extrafina (RWS). Lavar a mano en frío y secar en horizontal.",
      made: "Taller de Encarnación, Paraguay. Serie de 150 unidades."
    },
    "camisa-alba": {
      name: "Camisa Alba",
      category: "Camisas",
      price: 655000,
      meta: "Lino lavado · Crudo",
      image: "assets/img/products/camisa-alba.webp",
      badge: "",
      desc: "Camisa túnica de lino lavado, cuello mao y manga larga con puño. Se arruga, claro. Es lino. Y cuanto más se arruga, mejor nos parece.",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: [
        { name: "Crudo", hex: "#efe8db" },
        { name: "Terracota", hex: "#d8a88f" }
      ],
      composition: "100 % lino natural. Lavar a 30° y secar al aire.",
      made: "Taller de Yataity, Paraguay. Serie de 140 unidades."
    },
    "pantalon-vega": {
      name: "Pantalón Vega",
      category: "Pantalones",
      price: 795000,
      meta: "Algodón orgánico · Arena",
      image: "assets/img/products/pantalon-vega.webp",
      badge: "",
      desc: "Pantalón de talle alto y pierna ancha en algodón orgánico. Cintura con cordón interno, bolsillos laterales y caída limpia. El que te pones y ya no te quitas.",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: [
        { name: "Arena", hex: "#c9b69a" },
        { name: "Tinta", hex: "#2b2925" }
      ],
      composition: "98 % algodón orgánico (GOTS), 2 % elastano reciclado. Lavar a 30°.",
      made: "Taller de Asunción, Paraguay. Serie de 130 unidades."
    },
    "vestido-marea": {
      name: "Vestido Marea",
      category: "Vestidos y faldas",
      price: 1305000,
      meta: "Lino y viscosa · Oliva",
      image: "assets/img/products/vestido-marea.webp",
      badge: "Edición limitada",
      desc: "Vestido midi de lino y viscosa con escote cruzado y falda con vuelo. Pensado para una boda de día, una cena de verano y todo lo que quede en medio.",
      sizes: ["XS", "S", "M", "L"],
      colors: [{ name: "Oliva", hex: "#6b7055" }],
      composition: "55 % lino natural, 45 % viscosa LENZING™ ECOVERO™. Lavar a mano o en frío.",
      made: "Taller de Yataity, Paraguay. Serie de 90 unidades."
    },
    "falda-lienzo": {
      name: "Falda Lienzo",
      category: "Vestidos y faldas",
      price: 595000,
      meta: "Lino natural · Arena",
      image: "assets/img/products/falda-lienzo.webp",
      badge: "",
      desc: "Falda midi de lino natural con tabla frontal y cierre lateral invisible. Cae limpia, no se pega y combina con todo lo que ya tienes en el armario.",
      sizes: ["XS", "S", "M", "L"],
      colors: [
        { name: "Arena", hex: "#c9b69a" },
        { name: "Crudo", hex: "#efe8db" }
      ],
      composition: "100 % lino natural. Lavar a 30° y planchar ligeramente húmeda.",
      made: "Taller de Yataity, Paraguay. Serie de 110 unidades."
    },
    "bufanda-sierra": {
      name: "Bufanda Sierra",
      category: "Accesorios",
      price: 435000,
      meta: "Lana merino · Arcilla",
      image: "assets/img/products/bufanda-sierra.webp",
      badge: "",
      desc: "Bufanda de lana merino con flecos anudados a mano. Tejida en pequeñas series en Itauguá, lo bastante larga para dos vueltas y lo bastante ligera para no agobiar.",
      sizes: ["Única"],
      colors: [
        { name: "Arcilla", hex: "#b56a4b" },
        { name: "Malva", hex: "#c7b0bb" }
      ],
      composition: "100 % lana merino (RWS). Lavar a mano en frío con jabón neutro.",
      made: "Taller de Itauguá, Paraguay. Serie de 150 unidades."
    },
    "bolso-tierra": {
      name: "Bolso Tierra",
      category: "Accesorios",
      price: 1265000,
      meta: "Piel vegetal · Arcilla",
      image: "assets/img/products/bolso-tierra.webp",
      badge: "Edición limitada",
      desc: "Bolso bandolera de piel de curtido vegetal, con cierre magnético y bolsillo interior. Hecho en Luque, en una serie corta. La correa se ajusta para cruzarlo o llevarlo al hombro.",
      sizes: ["Única"],
      colors: [
        { name: "Arcilla", hex: "#b56a4b" },
        { name: "Tinta", hex: "#2b2925" }
      ],
      composition: "100 % piel de vacuno de curtido vegetal. Tratar con cera neutra dos veces al año.",
      made: "Taller de Luque, Paraguay. Serie de 80 unidades."
    }
  };

  /* ---------- Almacenamiento seguro ---------- */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        /* almacenamiento no disponible */
      }
    }
  };

  let cart = store.get("lume-bag", []);
  let wishlist = store.get("lume-wishlist", []);
  if (!Array.isArray(cart)) cart = [];
  if (!Array.isArray(wishlist)) wishlist = [];

  const FREE_SHIPPING = 805000;

  /* ---------- Utilidades de interfaz ---------- */
  const allDialogs = $$("dialog");
  function closeAll() {
    allDialogs.forEach((d) => { if (d.open) d.close(); });
  }
  function openDialog(dialog) {
    if (!dialog) return;
    closeAll();
    dialog.showModal();
    document.body.classList.add("is-locked");
  }
  allDialogs.forEach((dialog) => {
    dialog.addEventListener("close", () => {
      if (!$("dialog[open]")) document.body.classList.remove("is-locked");
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  document.addEventListener("click", (event) => {
    const closer = event.target.closest("[data-close]");
    if (!closer) return;
    const dialog = closer.closest("dialog");
    if (dialog) dialog.close();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("dialog[open]")) {
      $("dialog[open]").close();
    }
  });

  /* ---------- Avisos flotantes ---------- */
  const toastRegion = $("[data-toast-region]");
  function toast(message) {
    if (!toastRegion) return;
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    toastRegion.appendChild(item);
    window.setTimeout(() => {
      item.classList.add("is-out");
      item.addEventListener("animationend", () => item.remove(), { once: true });
    }, 3200);
  }

  /* ---------- Cabecera ---------- */
  const header = $("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Movimiento al hacer scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 5, 4) * 60}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Menú móvil ---------- */
  const menuDialog = $("#menu-dialog");
  $("[data-menu-open]")?.addEventListener("click", () => openDialog(menuDialog));
  $$("[data-menu-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const hash = link.getAttribute("href");
      const target = hash && hash.startsWith("#") ? $(hash) : null;
      if (!target) return;
      event.preventDefault();
      menuDialog.close();
      window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    });
  });

  /* ---------- Buscador ---------- */
  const searchDialog = $("#search-dialog");
  const searchInput = $("#search-input");
  const searchResults = $("[data-search-results]");

  function renderSearch(query) {
    const q = query.trim().toLowerCase();
    if (!searchResults) return;
    searchResults.innerHTML = "";
    if (!q) {
      searchResults.innerHTML = '<p class="search-empty">Escribe una prenda o un tejido para empezar.</p>';
      return;
    }
    const results = Object.entries(PRODUCTS).filter(([, product]) => {
      const haystack = `${product.name} ${product.category} ${product.meta} ${product.desc}`.toLowerCase();
      return haystack.includes(q);
    });
    if (!results.length) {
      searchResults.innerHTML = '<p class="search-empty">No encontramos nada con esa palabra. Prueba con «lino», «abrigo» o «punto».</p>';
      return;
    }
    results.forEach(([id, product]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-result";
      button.dataset.quick = id;
      button.innerHTML = `
        <img src="${product.image}" width="58" height="72" alt="" loading="lazy">
        <span><small>${product.category}</small><strong>${product.name}</strong></span>
        <span>${money(product.price)}</span>`;
      searchResults.appendChild(button);
    });
  }

  $("[data-search-open]")?.addEventListener("click", () => {
    openDialog(searchDialog);
    renderSearch(searchInput?.value || "");
    window.setTimeout(() => searchInput?.focus(), 120);
  });
  $("[data-search-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    renderSearch(searchInput?.value || "");
  });
  searchInput?.addEventListener("input", () => renderSearch(searchInput.value));
  $$("[data-suggest]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!searchInput) return;
      searchInput.value = btn.dataset.suggest;
      renderSearch(searchInput.value);
      searchInput.focus();
    });
  });

  /* ---------- Favoritos ---------- */
  const wishDialog = $("#wish-dialog");
  const wishList = $("[data-wish-list]");
  const wishEmpty = $("[data-wish-empty]");

  const isWished = (id) => wishlist.includes(id);

  function updateWishCounts() {
    $$("[data-wish-count]").forEach((el) => { el.textContent = wishlist.length; });
    $$("[data-wish-drawer-count]").forEach((el) => { el.textContent = wishlist.length; });
    const trigger = $("[data-wish-open]");
    if (trigger) trigger.setAttribute("aria-label", `Abrir guardados, ${wishlist.length} ${wishlist.length === 1 ? "prenda" : "prendas"}`);
    $$("[data-wish]").forEach((btn) => {
      const id = btn.dataset.wish;
      btn.setAttribute("aria-pressed", String(isWished(id)));
      btn.setAttribute("aria-label", `${isWished(id) ? "Quitar" : "Guardar"} ${PRODUCTS[id]?.name || "prenda"} ${isWished(id) ? "de" : "en"} guardados`);
    });
    const quickWish = $("[data-quick-wish]");
    if (quickWish && currentQuick) {
      quickWish.setAttribute("aria-pressed", String(isWished(currentQuick)));
      quickWish.setAttribute("aria-label", `${isWished(currentQuick) ? "Quitar" : "Guardar"} ${PRODUCTS[currentQuick].name} ${isWished(currentQuick) ? "de" : "en"} guardados`);
    }
  }

  function renderWishlist() {
    if (!wishList) return;
    wishList.innerHTML = "";
    if (!wishlist.length) {
      if (wishEmpty) wishEmpty.hidden = false;
      return;
    }
    if (wishEmpty) wishEmpty.hidden = true;
    wishlist.forEach((id) => {
      const product = PRODUCTS[id];
      if (!product) return;
      const li = document.createElement("li");
      li.innerHTML = `
        <img src="${product.image}" width="78" height="98" alt="${product.name}" loading="lazy">
        <div class="mini-list__info">
          <h3>${product.name}</h3>
          <p>${product.meta}</p>
          <span class="mini-list__price">${money(product.price)}</span>
        </div>
        <div class="mini-list__actions">
          <button class="mini-list__add" type="button" data-wish-add="${id}">Elegir talla</button>
          <button class="mini-list__remove" type="button" data-wish-remove="${id}">Quitar</button>
        </div>`;
      wishList.appendChild(li);
    });
  }

  function toggleWish(id) {
    if (!PRODUCTS[id]) return;
    if (isWished(id)) {
      wishlist = wishlist.filter((item) => item !== id);
      toast(`${PRODUCTS[id].name} fuera de guardados.`);
    } else {
      wishlist.push(id);
      toast(`${PRODUCTS[id].name} guardado para después.`);
    }
    store.set("lume-wishlist", wishlist);
    $$(`[data-wish="${id}"]`).forEach((btn) => {
      btn.classList.remove("is-bumped");
      void btn.offsetWidth;
      btn.classList.add("is-bumped");
    });
    updateWishCounts();
    renderWishlist();
  }

  document.addEventListener("click", (event) => {
    const wishBtn = event.target.closest("[data-wish]");
    if (wishBtn) {
      event.preventDefault();
      toggleWish(wishBtn.dataset.wish);
      return;
    }
    const wishAdd = event.target.closest("[data-wish-add]");
    if (wishAdd) {
      openQuick(wishAdd.dataset.wishAdd);
      return;
    }
    const wishRemove = event.target.closest("[data-wish-remove]");
    if (wishRemove) toggleWish(wishRemove.dataset.wishRemove);
  });

  $("[data-wish-open]")?.addEventListener("click", () => {
    renderWishlist();
    openDialog(wishDialog);
  });

  /* ---------- Bolsa ---------- */
  const cartDialog = $("#cart-dialog");
  const cartList = $("[data-cart-list]");
  const cartEmpty = $("[data-cart-empty]");
  const cartFoot = $("[data-cart-foot]");
  const shippingBar = $("[data-shipping-bar]");
  const subtotalEl = $("[data-cart-subtotal]");

  const cartKey = (item) => `${item.id}::${item.size}::${item.color}`;
  const cartCount = () => cart.reduce((total, item) => total + item.qty, 0);
  const cartSubtotal = () => cart.reduce((total, item) => total + item.qty * PRODUCTS[item.id].price, 0);

  function updateCartCounts() {
    const count = cartCount();
    $$("[data-cart-count]").forEach((el) => { el.textContent = count; });
    $$("[data-cart-drawer-count]").forEach((el) => { el.textContent = count; });
    const trigger = $("[data-cart-open]");
    if (trigger) trigger.setAttribute("aria-label", `Abrir bolsa, ${count} ${count === 1 ? "producto" : "productos"}`);
  }

  function updateShipping() {
    if (!shippingBar) return;
    const subtotal = cartSubtotal();
    const remaining = Math.max(0, FREE_SHIPPING - subtotal);
    const text = $("[data-shipping-text]");
    const fill = $("[data-shipping-fill]");
    if (text) {
      text.textContent = remaining > 0
        ? `Te faltan ${money(remaining)} para el envío gratis.`
        : "Envío gratis desbloqueado. Bien.";
    }
    if (fill) fill.style.width = `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%`;
    shippingBar.classList.toggle("is-complete", remaining === 0);
  }

  function renderCart() {
    if (!cartList) return;
    cartList.innerHTML = "";
    const empty = cart.length === 0;
    if (cartEmpty) cartEmpty.hidden = !empty;
    if (cartFoot) cartFoot.hidden = empty;
    if (shippingBar) shippingBar.hidden = empty;
    if (subtotalEl) subtotalEl.textContent = money(cartSubtotal());
    updateCartCounts();
    updateShipping();
    cart.forEach((item) => {
      const product = PRODUCTS[item.id];
      if (!product) return;
      const li = document.createElement("li");
      li.dataset.key = cartKey(item);
      li.innerHTML = `
        <img src="${product.image}" width="82" height="102" alt="${product.name}" loading="lazy">
        <div>
          <div class="cart-item__top">
            <button class="cart-item__name" type="button" data-quick="${item.id}">${product.name}</button>
            <span class="cart-item__price">${money(product.price * item.qty)}</span>
          </div>
          <p class="cart-item__meta">${item.color} · Talla ${item.size}</p>
          <div class="cart-item__bottom">
            <div class="qty">
              <button type="button" data-cart-dec="${li.dataset.key}" aria-label="Quitar una unidad de ${product.name}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-inc="${li.dataset.key}" aria-label="Añadir una unidad de ${product.name}">+</button>
            </div>
            <button class="cart-item__remove" type="button" data-cart-remove="${li.dataset.key}">Eliminar</button>
          </div>
        </div>`;
      cartList.appendChild(li);
    });
    store.set("lume-bag", cart);
  }

  function addToCart(id, size, color, qty = 1, open = true) {
    const product = PRODUCTS[id];
    if (!product) return;
    const existing = cart.find((item) => item.id === id && item.size === size && item.color === color);
    if (existing) existing.qty = Math.min(9, existing.qty + qty);
    else cart.push({ id, size, color, qty });
    renderCart();
    const countEl = $("[data-cart-count]");
    if (countEl) {
      countEl.classList.remove("is-bumped");
      void countEl.offsetWidth;
      countEl.classList.add("is-bumped");
    }
    toast(`${product.name} · ${size} añadido a la bolsa.`);
    if (open) {
      closeAll();
      openDialog(cartDialog);
    }
  }

  function changeQty(key, delta) {
    const item = cart.find((line) => cartKey(line) === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((line) => cartKey(line) !== key);
    else item.qty = Math.min(9, item.qty);
    renderCart();
  }

  document.addEventListener("click", (event) => {
    const inc = event.target.closest("[data-cart-inc]");
    if (inc) { changeQty(inc.dataset.cartInc, 1); return; }
    const dec = event.target.closest("[data-cart-dec]");
    if (dec) { changeQty(dec.dataset.cartDec, -1); return; }
    const remove = event.target.closest("[data-cart-remove]");
    if (remove) {
      cart = cart.filter((line) => cartKey(line) !== remove.dataset.cartRemove);
      renderCart();
      toast("Prenda eliminada de la bolsa.");
    }
  });

  $("[data-cart-open]")?.addEventListener("click", () => {
    renderCart();
    openDialog(cartDialog);
  });

  /* ---------- Catálogo: filtros y orden ---------- */
  const productGrid = $("#product-grid");
  const countEl = $("#product-count");
  const sortSelect = $("#sort-select");
  const chips = $$("[data-filter]");
  let activeFilter = "all";

  function applyCatalog() {
    if (!productGrid) return;
    const cards = $$(".product-card", productGrid);
    cards.forEach((card) => {
      card.hidden = activeFilter !== "all" && card.dataset.category !== activeFilter;
    });
    const visible = cards.filter((card) => !card.hidden);
    const mode = sortSelect?.value || "featured";
    const sorted = [...visible].sort((a, b) => {
      if (mode === "price-asc") return Number(a.dataset.price) - Number(b.dataset.price);
      if (mode === "price-desc") return Number(b.dataset.price) - Number(a.dataset.price);
      if (mode === "name") return a.dataset.name.localeCompare(b.dataset.name, "es");
      return Number(a.dataset.order) - Number(b.dataset.order);
    });
    sorted.forEach((card) => productGrid.appendChild(card));
    if (countEl) countEl.textContent = `${visible.length} ${visible.length === 1 ? "prenda" : "prendas"}`;
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter;
      chips.forEach((other) => {
        const active = other === chip;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      applyCatalog();
    });
  });
  sortSelect?.addEventListener("change", applyCatalog);

  /* ---------- Vista rápida ---------- */
  const quickDialog = $("#quick-dialog");
  let currentQuick = null;
  let quickSize = null;
  let quickColor = null;
  let quickQty = 1;

  const quickImage = $("[data-quick-img]");
  const quickBadge = $("[data-quick-badge]");
  const quickCat = $("[data-quick-cat]");
  const quickTitle = $("[data-quick-title]");
  const quickPrice = $("[data-quick-price]");
  const quickDesc = $("[data-quick-desc]");
  const quickColors = $("[data-quick-colors]");
  const quickSizes = $("[data-quick-sizes]");
  const quickError = $("[data-quick-error]");
  const quickAddBtn = $("[data-quick-add]");
  const quickTotal = $("[data-quick-total]");
  const quickQtyValue = $("[data-qty-value]");
  const quickWish = $("[data-quick-wish]");
  const quickComposition = $("[data-quick-composition]");
  const quickMade = $("[data-quick-made]");
  const quickColorName = $("[data-quick-color-name]");

  function updateQuickTotal() {
    if (!currentQuick) return;
    if (quickTotal) quickTotal.textContent = money(PRODUCTS[currentQuick].price * quickQty);
    if (quickQtyValue) quickQtyValue.textContent = quickQty;
  }

  function paintQuickChoices() {
    if (!currentQuick) return;
    const product = PRODUCTS[currentQuick];
    $$("[data-quick-color]", quickColors).forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.quickColor === quickColor));
    });
    $$("[data-quick-size]", quickSizes).forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.quickSize === quickSize));
    });
    if (quickColorName) quickColorName.textContent = quickColor || "";
    updateQuickTotal();
  }

  function openQuick(id) {
    const product = PRODUCTS[id];
    if (!product) return;
    currentQuick = id;
    quickSize = null;
    quickColor = product.colors[0].name;
    quickQty = 1;

    if (quickImage) {
      quickImage.src = product.image;
      quickImage.alt = product.name;
    }
    if (quickBadge) {
      quickBadge.textContent = product.badge || "";
      quickBadge.hidden = !product.badge;
    }
    if (quickCat) quickCat.textContent = product.category;
    if (quickTitle) quickTitle.textContent = product.name;
    if (quickPrice) quickPrice.textContent = money(product.price);
    if (quickDesc) quickDesc.textContent = product.desc;
    if (quickComposition) quickComposition.textContent = product.composition;
    if (quickMade) quickMade.textContent = product.made;
    if (quickError) quickError.hidden = true;
    if (quickColors) {
      quickColors.innerHTML = product.colors.map((color) => `
        <button class="color-opt" type="button" style="--swatch:${color.hex}" data-quick-color="${color.name}" aria-label="Color ${color.name}" aria-pressed="false"></button>`).join("");
    }
    if (quickSizes) {
      quickSizes.innerHTML = product.sizes.map((size) => `
        <button class="size-opt" type="button" data-quick-size="${size}" aria-pressed="false">${size}</button>`).join("");
    }
    updateWishCounts();
    paintQuickChoices();
    openDialog(quickDialog);
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-quick]");
    if (!trigger) return;
    event.preventDefault();
    openQuick(trigger.dataset.quick);
  });

  quickColors?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-quick-color]");
    if (!btn) return;
    quickColor = btn.dataset.quickColor;
    paintQuickChoices();
  });
  quickSizes?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-quick-size]");
    if (!btn) return;
    quickSize = btn.dataset.quickSize;
    if (quickError) quickError.hidden = true;
    paintQuickChoices();
  });
  $("[data-quick-qty]")?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-qty]");
    if (!btn) return;
    quickQty = Math.min(9, Math.max(1, quickQty + Number(btn.dataset.qty)));
    updateQuickTotal();
  });
  quickWish?.addEventListener("click", () => {
    if (currentQuick) toggleWish(currentQuick);
  });
  quickAddBtn?.addEventListener("click", () => {
    if (!currentQuick) return;
    if (!quickSize) {
      if (quickError) quickError.hidden = false;
      $("[data-quick-size]", quickSizes)?.focus();
      return;
    }
    addToCart(currentQuick, quickSize, quickColor, quickQty);
  });

  /* ---------- Guía de tallas ---------- */
  const sizeDialog = $("#size-dialog");
  $$("[data-size-guide]").forEach((btn) => {
    btn.addEventListener("click", () => openDialog(sizeDialog));
  });

  /* ---------- Checkout ---------- */
  const checkoutDialog = $("#checkout-dialog");
  const checkoutForm = $("[data-checkout-form]");
  const checkoutBody = $(".checkout__body");
  const checkoutSuccess = $("[data-checkout-success]");
  const checkoutList = $("[data-checkout-list]");
  const checkoutSubtotal = $("[data-checkout-subtotal]");
  const checkoutShipping = $("[data-checkout-shipping]");
  const checkoutTotal = $("[data-checkout-total]");
  const checkoutStatus = $("[data-checkout-status]");

  function checkoutTotals() {
    const subtotal = cartSubtotal();
    const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : 33000;
    return { subtotal, shipping, total: subtotal + shipping };
  }

  function renderCheckout() {
    if (!checkoutList) return;
    checkoutList.innerHTML = cart.map((item) => {
      const product = PRODUCTS[item.id];
      return `<li>
        <img src="${product.image}" width="54" height="68" alt="${product.name}" loading="lazy">
        <p>${product.name}<small>${item.color} · ${item.size} · ${item.qty} ud.</small></p>
        <span>${money(product.price * item.qty)}</span>
      </li>`;
    }).join("");
    const totals = checkoutTotals();
    if (checkoutSubtotal) checkoutSubtotal.textContent = money(totals.subtotal);
    if (checkoutShipping) checkoutShipping.textContent = totals.shipping === 0 ? "Gratis" : money(totals.shipping);
    if (checkoutTotal) checkoutTotal.textContent = money(totals.total);
  }

  $("[data-checkout-open]")?.addEventListener("click", () => {
    if (!cart.length) {
      toast("Tu bolsa está vacía.");
      return;
    }
    if (checkoutBody) checkoutBody.hidden = false;
    if (checkoutSuccess) checkoutSuccess.hidden = true;
    if (checkoutForm) checkoutForm.reset();
    if (checkoutStatus) checkoutStatus.textContent = "";
    $$(".is-invalid", checkoutForm).forEach((input) => input.classList.remove("is-invalid"));
    renderCheckout();
    openDialog(checkoutDialog);
    const first = $("input", checkoutForm);
    if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 120);
  });

  checkoutForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const required = $$("[required]", checkoutForm);
    let valid = true;
    required.forEach((input) => {
      const emailOk = input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      const ok = Boolean(input.value.trim()) && emailOk;
      input.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) {
      if (checkoutStatus) checkoutStatus.textContent = "Revisa los campos marcados para continuar.";
      $(".is-invalid", checkoutForm)?.focus();
      return;
    }
    if (!cart.length) {
      if (checkoutStatus) checkoutStatus.textContent = "Tu bolsa ya está vacía.";
      return;
    }
    const data = new FormData(checkoutForm);
    const firstName = String(data.get("name") || "").trim().split(" ")[0];
    const order = `LM-${String(Math.floor(1000 + Math.random() * 9000))}`;
    $$("[data-order-number]").forEach((el) => { el.textContent = order; });
    $$("[data-order-name]").forEach((el) => { el.textContent = firstName; });
    if (checkoutBody) checkoutBody.hidden = true;
    if (checkoutSuccess) checkoutSuccess.hidden = false;
    if (checkoutStatus) checkoutStatus.textContent = "";
    cart = [];
    renderCart();
    toast("Pedido de demostración registrado.");
  });

  $("[data-checkout-done]")?.addEventListener("click", () => {
    checkoutDialog?.close();
    if (checkoutForm) checkoutForm.reset();
    if (checkoutBody) checkoutBody.hidden = false;
    if (checkoutSuccess) checkoutSuccess.hidden = true;
  });
  checkoutDialog?.addEventListener("close", () => {
    if (checkoutForm) checkoutForm.reset();
    if (checkoutStatus) checkoutStatus.textContent = "";
    $$(".is-invalid", checkoutForm).forEach((input) => input.classList.remove("is-invalid"));
    if (checkoutBody) checkoutBody.hidden = false;
    if (checkoutSuccess) checkoutSuccess.hidden = true;
  });

  /* ---------- Carta ---------- */
  const newsletter = $("[data-newsletter]");
  const newsletterStatus = $("#newsletter-status");
  newsletter?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#newsletter-email");
    if (!input || !newsletterStatus) return;
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newsletterStatus.textContent = "Escribe un correo válido, por favor.";
      input.focus();
      return;
    }
    newsletterStatus.textContent = "Gracias. Te hemos apuntado a la próxima carta.";
    newsletter.reset();
    toast("Suscripción de demostración guardada.");
  });

  /* ---------- Cookies ---------- */
  const cookieBanner = $("[data-cookie-banner]");
  const cookieChoice = store.get("lume-cookies", null);
  if (cookieBanner && !cookieChoice) {
    window.setTimeout(() => { cookieBanner.hidden = false; }, 1600);
  }
  $$("[data-cookie]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.set("lume-cookies", btn.dataset.cookie);
      if (cookieBanner) cookieBanner.hidden = true;
      toast(btn.dataset.cookie === "all" ? "Preferencias guardadas." : "Solo lo necesario. Hecho.");
    });
  });

  /* ---------- Acordeón de preguntas ---------- */
  const faqItems = $$(".faq__item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Estado inicial ---------- */
  renderWishlist();
  updateWishCounts();
  renderCart();
  applyCatalog();
})();
