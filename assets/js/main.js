/* ==========================================================================
   Digital Caos — interacciones
   Sin dependencias. Si JS falla, el contenido sigue visible.
   ========================================================================== */

(function () {
  "use strict";

  /* Número de WhatsApp en formato internacional, sin + ni espacios.
     Reemplazar el placeholder por el número real antes de publicar. */
  var WHATSAPP = "595987870785";

  /* Header con borde al hacer scroll ------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 6);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* Menú mobile ----------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");

  if (toggle && nav) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    };

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* Aparición al hacer scroll -------------------------------------------- */
  var revealItems = document.querySelectorAll("[data-reveal]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!revealItems.length) {
    /* nada */
  } else if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* Etiquetas de las tablas de precios para el modo tarjeta en mobile ---- */
  document.querySelectorAll(".price-table").forEach(function (table) {
    var headers = Array.prototype.map.call(
      table.querySelectorAll("thead th"),
      function (th) {
        var clone = th.cloneNode(true);
        var tag = clone.querySelector(".plan-tag");
        if (tag) tag.remove();
        return clone.textContent.trim();
      }
    );

    table.querySelectorAll("tbody tr").forEach(function (row) {
      Array.prototype.forEach.call(row.children, function (cell, index) {
        if (index > 0 && headers[index]) {
          cell.setAttribute("data-label", headers[index]);
        }
      });
    });
  });

  /* Tabs de la demo de chat ---------------------------------------------- */
  var tablist = document.querySelector("[data-chat-tabs]");
  if (tablist) {
    var tabs = Array.prototype.slice.call(
      tablist.querySelectorAll('[role="tab"]')
    );
    var panels = Array.prototype.slice.call(
      document.querySelectorAll("[data-chat-panel]")
    );
    var chatName = document.querySelector("[data-chat-name]");

    var activateTab = function (tab, focus) {
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
      });

      panels.forEach(function (panel) {
        panel.hidden = panel.id !== tab.getAttribute("aria-controls");
      });

      var title = tab.getAttribute("data-chat-title");
      if (chatName && title) chatName.textContent = title;

      if (focus) tab.focus();
    };

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
      });

      tab.addEventListener("keydown", function (event) {
        var next = null;

        if (event.key === "ArrowRight") {
          next = tabs[(index + 1) % tabs.length];
        } else if (event.key === "ArrowLeft") {
          next = tabs[(index - 1 + tabs.length) % tabs.length];
        } else if (event.key === "Home") {
          next = tabs[0];
        } else if (event.key === "End") {
          next = tabs[tabs.length - 1];
        }

        if (next) {
          event.preventDefault();
          activateTab(next, true);
        }
      });
    });

    var initialTab =
      tabs.filter(function (tab) {
        return tab.getAttribute("aria-selected") === "true";
      })[0] || tabs[0];

    if (initialTab) activateTab(initialTab, false);
  }

  /* Formulario de diagnóstico -------------------------------------------- */
  var form = document.querySelector("[data-diag-form]");
  if (form) {
    var status = document.querySelector("[data-form-status]");
    var statusLink = status ? status.querySelector("a") : null;

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var intereses = Array.prototype.slice
        .call(form.querySelectorAll('input[name="interes"]:checked'))
        .map(function (input) {
          return input.value;
        });

      var lines = [
        "Hola Digital Caos, quiero un diagnóstico digital gratis.",
        "",
        "Nombre: " + (data.get("nombre") || "-"),
        "Negocio: " + (data.get("negocio") || "-"),
        "Rubro: " + (data.get("rubro") || "-"),
        "WhatsApp: " + (data.get("telefono") || "-"),
        "Web actual: " + (data.get("web") || "No tiene / no la sé"),
        "Me interesa: " +
          (intereses.length ? intereses.join(", ") : "Todavía no sé"),
        "",
        "Mensaje: " + (data.get("mensaje") || "-"),
      ];

      var url =
        "https://wa.me/" +
        WHATSAPP +
        "?text=" +
        encodeURIComponent(lines.join("\n"));

      if (status && statusLink) {
        statusLink.href = url;
        status.hidden = false;
        status.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  /* Año del footer -------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });

  /* Aviso para el fallback de aparición: el JS cargó y corrió. */
  window.__dcReady = true;
})();
