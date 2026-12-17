# Lume Atelier — Vestir despacio

Demostración de tienda de ropa *slow fashion* con sede ficticia en Asunción (Paraguay). El objetivo no era hacer «una web de ejemplo», sino una tienda que se sintiera real: editorial, táctil, rápida y cuidada hasta el último detalle.

**Marca:** Lume Atelier
**Concepto:** prendas atemporales de lino, lana y algodón, producidas en pequeños talleres de Paraguay.
**Precios:** en guaraníes (Gs.), con formato `Gs. 1.935.000`.
**Cliente:** demostración de Digital Caos.

---

## Ver la web

No necesita instalación ni compilación. Basta con abrir `index.html` en el navegador o servir la carpeta:

```bash
# Desde la carpeta del proyecto
python -m http.server 8100
# http://127.0.0.1:8100
```

Para una experiencia completa (tipografías, rutas y almacenamiento local) se recomienda servirla por HTTP en lugar de abrir el archivo directamente.

## Estructura

```text
lume-atelier/
├── index.html              Página principal
├── aviso-legal.html        Aviso legal
├── privacidad.html         Política de privacidad
├── cookies.html            Política de cookies
├── 404.html                Página de error editorial
├── favicon.svg             Marca en formato vectorial
├── robots.txt
├── sitemap.xml
└── assets/
    ├── css/
    │   ├── styles.css      Sistema de diseño y todas las secciones
    │   └── legal.css       Páginas legales y 404
    ├── js/
    │   └── main.js         Datos de producto e interacciones
    └── img/
        ├── editorial/      Hero, lookbook, taller, tienda y materiales
        ├── products/       Nueve fotografías de producto
        ├── og-cover.jpg
        └── apple-touch-icon.png
```

## Secciones

- **Portada editorial** con titular, collage de imágenes, datos de marca y ficha de producto flotante.
- **Marquesina** de valores y **promesas** (envío, arreglos, producción cercana).
- **Selección de la temporada** con cuatro prendas destacadas.
- **Manifiesto** sobre producir menos y mejor.
- **Lookbook** con puntos interactivos que abren la ficha de cada prenda.
- **Catálogo filtrable** de nueve productos, con ordenación, vista rápida, tallas, colores y favoritos.
- **Historia del taller** y proceso de confección en cuatro pasos.
- **Materiales** (lino, lana, algodón) con ficha técnica.
- **Opiniones** de clientas y ficha de la prenda reseñada.
- **Visita a la tienda** con mapa ilustrado, horarios y servicios.
- **Preguntas frecuentes** en acordeón y guía de tallas.
- **Newsletter** y pie de página completo.

## Interacciones

- Filtros por categoría, ordenación y contador de resultados.
- Vista rápida en diálogo nativo con selección de talla, color y cantidad.
- Bolsa lateral persistente en `localStorage`, con edición de cantidades y envío gratis a partir de Gs. 805.000.
- Lista de guardados con contador y diálogo propio.
- Buscador interno por nombre, categoría, material y descripción.
- Checkout simulado con validación, resumen y número de pedido.
- Guía de tallas, menú móvil, aviso de cookies y notificaciones *toast*.
- Animaciones de aparición al hacer scroll, respetando `prefers-reduced-motion`.
- Navegación por teclado, foco visible y diálogos nativos accesibles.

## Diseño

- **Paleta:** hueso, espresso, oliva y terracota.
- **Tipografías:** Bodoni Moda (display) y Jost (texto), vía Google Fonts.
- **Fotografía:** imágenes de [Pexels](https://www.pexels.com/license/) descargadas, recortadas y graduadas para mantener una luz y un tono coherentes. No se usan imágenes generadas.
- **Sin frameworks:** HTML, CSS y JavaScript vanilla. Sin dependencias, sin build y sin cookies de seguimiento.

## Datos ficticios

La marca, la dirección y las opiniones son inventados. La tienda no publica teléfonos ni correos de contacto: cualquier consulta se canaliza a través de las secciones de la propia web. El checkout no procesa pagos reales. La web se publica únicamente como demostración de diseño y desarrollo.

---

© 2026 Lume Atelier · Diseño y desarrollo: [Digital Caos](https://digitalcaos.es) · Demostración
