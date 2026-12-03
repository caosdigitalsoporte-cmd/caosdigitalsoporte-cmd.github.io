/* ==========================================================================
   TALLER NORTE — Interacciones
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------------------
     Header con sombra al hacer scroll
     ---------------------------------------------------------------------- */
  const header = $('#header');
  if (header) {
    const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ----------------------------------------------------------------------
     Menú móvil
     ---------------------------------------------------------------------- */
  const menuToggle = $('.menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const behindElements = [$('.topbar'), $('#contenido'), $('.site-footer')].filter(Boolean);

  function setMenu(open, restoreFocus = false) {
    if (!menuToggle || !mobileMenu) return;
    document.body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileMenu.setAttribute('aria-hidden', String(!open));

    if (open) {
      mobileMenu.removeAttribute('inert');
      behindElements.forEach((el) => { el.inert = true; });
      window.setTimeout(() => {
        const firstLink = $('.mobile-menu__list a', mobileMenu);
        if (firstLink) firstLink.focus();
      }, 180);
    } else {
      mobileMenu.setAttribute('inert', '');
      behindElements.forEach((el) => { el.inert = false; });
      if (restoreFocus) menuToggle.focus();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = document.body.classList.contains('menu-open');
      setMenu(!isOpen, isOpen);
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
    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleDesktop);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleDesktop);
    }
  }

  /* ----------------------------------------------------------------------
     Navegación activa según la sección visible
     ---------------------------------------------------------------------- */
  const navLinks = $$('.nav__link');
  const navSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.getElementById(id.slice(1)) : null;
    })
    .filter(Boolean);

  if (navLinks.length && navSections.length) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };

    const clearActive = () => {
      navLinks.forEach((link) => {
        link.classList.remove('is-active');
        link.removeAttribute('aria-current');
      });
    };

    const trackedSections = navSections
      .slice()
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    const bookingSection = document.getElementById('cita');
    if (bookingSection) trackedSections.push(bookingSection);

    let currentId = null;
    let ticking = false;

    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.42;
      let current = null;
      trackedSections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) current = section;
      });
      const id = current ? current.id : null;
      if (id === currentId) return;
      currentId = id;

      /* La reserva no tiene enlace en el menú: al llegar, se desmarca todo. */
      if (!id || id === 'cita') clearActive();
      else setActive(id);
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  /* ----------------------------------------------------------------------
     Aparición de elementos al hacer scroll
     ---------------------------------------------------------------------- */
  const revealElements = $$('[data-reveal]');
  if (revealElements.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -55px 0px', threshold: 0.08 }
      );
      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ----------------------------------------------------------------------
     Contadores de estadísticas
     ---------------------------------------------------------------------- */
  const counters = $$('[data-counter]');
  const formatNumber = (value, decimals) =>
    value.toLocaleString('es-ES', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  function animateCounter(element) {
    const target = Number(element.dataset.counter);
    const decimals = Number(element.dataset.decimals || 0);
    if (!Number.isFinite(target)) return;

    if (reduceMotion) {
      element.textContent = formatNumber(target, decimals);
      return;
    }

    const duration = 1500;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = formatNumber(target * eased, decimals);
      if (progress < 1) requestAnimationFrame(tick);
      else element.textContent = formatNumber(target, decimals);
    }
    requestAnimationFrame(tick);
  }

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach((el) => (el.textContent = formatNumber(Number(el.dataset.counter), Number(el.dataset.decimals || 0))));
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ----------------------------------------------------------------------
     Preseleccionar servicio desde los CTAs
     ---------------------------------------------------------------------- */
  const serviceSelect = $('#servicio');
  $$('[data-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!serviceSelect) return;
      const requested = trigger.dataset.service;
      const matchingOption = $$('option', serviceSelect).find((option) => option.value === requested);
      if (matchingOption) {
        serviceSelect.value = requested;
        serviceSelect.classList.add('is-prefilled');
        window.setTimeout(() => serviceSelect.classList.remove('is-prefilled'), 1200);
      }
    });
  });

  /* ----------------------------------------------------------------------
     Acordeón FAQ
     ---------------------------------------------------------------------- */
  $$('[data-accordion]').forEach((accordion) => {
    const items = $$('.accordion__item', accordion);

    const syncA11y = () => {
      items.forEach((item) => {
        const trigger = $('.accordion__trigger', item);
        const panel = $('.accordion__panel', item);
        const isOpen = item.classList.contains('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
        if (panel) panel.setAttribute('aria-hidden', String(!isOpen));
      });
    };

    items.forEach((item) => {
      const trigger = $('.accordion__trigger', item);
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        items.forEach((other) => other.classList.remove('is-open'));
        if (!wasOpen) item.classList.add('is-open');
        syncA11y();
      });
    });

    syncA11y();
  });

  /* ----------------------------------------------------------------------
     Carrusel de opiniones
     ---------------------------------------------------------------------- */
  $$('[data-slider]').forEach((slider) => {
    const track = $('[data-slider-track]', slider);
    const slides = track ? $$('.review', track) : [];
    const dotsWrap = $('[data-slider-dots]', slider);
    const prevButton = $('[data-slider-prev]', slider);
    const nextButton = $('[data-slider-next]', slider);
    const counter = $('[data-slider-count]', slider);
    if (!track || slides.length < 2) return;

    let index = 0;
    const pad = (number) => String(number).padStart(2, '0');

    const dots = slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Ir a la reseña ' + (i + 1));
      dot.addEventListener('click', () => goTo(i));
      if (dotsWrap) dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + index * 100 + '%)';
      slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== index)));
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (counter) counter.textContent = pad(index + 1) + ' / ' + pad(slides.length);
    }

    prevButton?.addEventListener('click', () => goTo(index - 1));
    nextButton?.addEventListener('click', () => goTo(index + 1));
    goTo(0);

    slider.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(index - 1);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(index + 1);
      }
    });

    let touchStart = null;
    slider.addEventListener('touchstart', (event) => {
      touchStart = event.touches[0].clientX;
    }, { passive: true });
    slider.addEventListener('touchend', (event) => {
      if (touchStart === null) return;
      const distance = event.changedTouches[0].clientX - touchStart;
      if (Math.abs(distance) > 45) goTo(index + (distance < 0 ? 1 : -1));
      touchStart = null;
    }, { passive: true });
  });

  /* ----------------------------------------------------------------------
     Galería con lightbox
     ---------------------------------------------------------------------- */
  const galleryTriggers = $$('[data-lightbox]');
  const lightbox = $('[data-lightbox-modal]');
  if (galleryTriggers.length && lightbox) {
    const lightboxImage = $('[data-lightbox-img]', lightbox);
    const lightboxCaption = $('[data-lightbox-caption]', lightbox);
    const lightboxCounter = $('[data-lightbox-counter]', lightbox);
    const closeButton = $('[data-lightbox-close]', lightbox);
    const prevButton = $('[data-lightbox-prev]', lightbox);
    const nextButton = $('[data-lightbox-next]', lightbox);
    const items = galleryTriggers.map((trigger) => ({
      src: trigger.dataset.lightbox,
      caption: trigger.dataset.caption || '',
      alt: $('img', trigger)?.alt || '',
    }));
    let current = 0;
    let lastFocus = null;
    const pad = (number) => String(number).padStart(2, '0');

    function render() {
      const item = items[current];
      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt;
      lightboxCaption.textContent = item.caption;
      lightboxCounter.textContent = pad(current + 1) + ' / ' + pad(items.length);
    }

    function openLightbox(index) {
      current = index;
      lastFocus = document.activeElement;
      render();
      lightbox.hidden = false;
      document.body.classList.add('lightbox-open');
      closeButton.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove('lightbox-open');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    function moveLightbox(direction) {
      current = (current + direction + items.length) % items.length;
      render();
    }

    galleryTriggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => openLightbox(index));
    });
    closeButton?.addEventListener('click', closeLightbox);
    prevButton?.addEventListener('click', () => moveLightbox(-1));
    nextButton?.addEventListener('click', () => moveLightbox(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') moveLightbox(-1);
      if (event.key === 'ArrowRight') moveLightbox(1);
      if (event.key === 'Tab') {
        const focusables = [closeButton, prevButton, nextButton].filter(Boolean);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ----------------------------------------------------------------------
     Formulario de cita (demostración sin backend)
     ---------------------------------------------------------------------- */
  const form = $('[data-form]');
  if (form) {
    const successPanel = $('[data-form-success]');
    const submitButton = $('button[type="submit"]', form);
    const originalButtonMarkup = submitButton ? submitButton.innerHTML : '';
    const dateInput = form.querySelector('#fecha');
    const phoneRegex = /^[6789]\d{8}$/;

    const getField = (name) => form.elements.namedItem(name);

    const localToday = () => {
      const now = new Date();
      const offset = now.getTimezoneOffset() * 60000;
      return new Date(now.getTime() - offset).toISOString().slice(0, 10);
    };

    if (dateInput) dateInput.min = localToday();

    function clearError(name) {
      const field = getField(name);
      const error = $('[data-error-for="' + name + '"]');
      if (error) error.textContent = '';
      if (!field) return;
      field.removeAttribute('aria-invalid');
      const wrapper = field.closest('.field') || field.closest('.checkbox');
      if (wrapper) wrapper.classList.remove('field--invalid');
    }

    function setError(name, message) {
      const field = getField(name);
      const error = $('[data-error-for="' + name + '"]');
      if (error) error.textContent = message;
      if (!field) return;
      field.setAttribute('aria-invalid', 'true');
      const wrapper = field.closest('.field') || field.closest('.checkbox');
      if (wrapper) wrapper.classList.add('field--invalid');
      return field;
    }

    function validate() {
      ['nombre', 'telefono', 'coche', 'servicio', 'fecha', 'privacidad'].forEach(clearError);

      let firstInvalid = null;
      const mark = (name, message) => {
        const field = setError(name, message);
        if (field && !firstInvalid) firstInvalid = field;
      };

      const name = String(getField('nombre').value || '').trim();
      const phone = String(getField('telefono').value || '').trim();
      const car = String(getField('coche').value || '').trim();
      const service = String(getField('servicio').value || '');
      const date = String(getField('fecha')?.value || '');
      const privacy = getField('privacidad');

      if (name.length < 2) mark('nombre', 'Dinos cómo te llamas.');
      if (!phoneRegex.test(phone.replace(/[\s.\-()]/g, '').replace(/^(\+34|0034)/, ''))) {
        mark('telefono', 'Escribe un teléfono válido de 9 dígitos.');
      }
      if (car.length < 2) mark('coche', 'Indica la marca y el modelo de tu coche.');
      if (!service) mark('servicio', 'Elige el servicio que necesitas.');
      if (date && date < localToday()) mark('fecha', 'La fecha no puede ser anterior a hoy.');
      if (!privacy.checked) mark('privacidad', 'Necesitamos tu consentimiento para contactarte.');

      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: false });
        return false;
      }
      return true;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!validate() || !successPanel) return;

      const data = new FormData(form);
      const firstName = String(data.get('nombre') || '').trim().split(/\s+/)[0] || 'vecino';
      const service = String(data.get('servicio') || '');
      const car = String(data.get('coche') || '').trim();
      const date = String(data.get('fecha') || '');

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando…';
      }

      window.setTimeout(() => {
        const successName = $('[data-success-name]', successPanel);
        if (successName) successName.textContent = firstName;

        const waLink = $('[data-success-wa]', successPanel);
        if (waLink) {
          let message = 'Hola, soy ' + firstName + '. Acabo de pedir cita en Taller Norte';
          if (service) message += ' para ' + service.toLowerCase();
          if (car) message += ' (coche: ' + car + ')';
          if (date) message += '. Fecha orientativa: ' + date;
          message += '.';
          waLink.href = 'https://wa.me/34655219044?text=' + encodeURIComponent(message);
        }

        form.hidden = true;
        successPanel.hidden = false;
        successPanel.focus();

        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonMarkup;
        }
        form.reset();
      }, 550);
    });

    const resetButton = $('[data-form-reset]');
    resetButton?.addEventListener('click', () => {
      if (!successPanel) return;
      successPanel.hidden = true;
      form.hidden = false;
      form.reset();
      ['nombre', 'telefono', 'coche', 'servicio', 'fecha', 'privacidad'].forEach(clearError);
      const nameField = getField('nombre');
      if (nameField) nameField.focus();
    });
  }

  /* ----------------------------------------------------------------------
     Aviso de cookies + año actual
     ---------------------------------------------------------------------- */
  const cookieBanner = $('[data-cookie-banner]');
  const cookieKey = 'tn_cookie_consent_v1';
  if (cookieBanner) {
    let storedChoice = null;
    try {
      storedChoice = window.localStorage.getItem(cookieKey);
    } catch (error) {
      storedChoice = null;
    }
    if (!storedChoice) cookieBanner.hidden = false;

    $$('[data-cookie]', cookieBanner).forEach((button) => {
      button.addEventListener('click', () => {
        try {
          window.localStorage.setItem(cookieKey, button.dataset.cookie);
        } catch (error) {
          /* El aviso se oculta igualmente si el navegador bloquea el almacenamiento. */
        }
        cookieBanner.hidden = true;
      });
    });
  }

  const currentYear = new Date().getFullYear();
  $$('[data-year]').forEach((element) => {
    element.textContent = String(currentYear);
  });
})();
