# Voltia Electrónica — Tecnología que se elige con criterio

Tienda de electrónica de demostración (marca y datos ficticios) con una estética
de comercio real: fondo claro, azul marino y naranja, tipografías Inter e Inter
Tight, catálogo denso y fotografía de producto de marcas conocidas.

**Cliente:** demostración de Digital Caos.
**Publicada en:** <https://caosdigitalsoporte-cmd.github.io/demos/voltia-electronica/>

---

## Ver la web

No necesita instalación ni compilación. Basta con abrir `index.html` en el
navegador o servir la carpeta:

```bash
cd C:\Agencia\web\demos\voltia-electronica
python -m http.server 8200
# http://127.0.0.1:8200
```

Para una experiencia completa (rutas y almacenamiento local) se recomienda
servirla por HTTP en lugar de abrir el archivo directamente.

## Estructura

```text
voltia-electronica/
├── index.html              Página principal
├── aviso-legal.html        Aviso legal
├── privacidad.html         Política de privacidad
├── cookies.html            Política de cookies
├── 404.html                Página de error
├── favicon.svg             Marca en formato vectorial
├── robots.txt
├── sitemap.xml
└── assets/
    ├── css/
    │   ├── styles.css      Sistema de diseño y todas las secciones
    │   └── legal.css       Páginas legales y 404
    ├── js/
    │   └── main.js         Catálogo, carrito e interacciones
    └── img/
        ├── products/       Packshots de producto
        ├── mapa-voltia.jpg    (respaldo; el mapa visible es un SVG en index.html)
        ├── og-cover.jpg
        └── apple-touch-icon.png
```

## Secciones

- **Portada** con oferta principal, buscador, categorías y productos destacados.
- **Lo más vendido** y **compra por categoría**.
- **Bloques editoriales** de audio, gaming y escritorio.
- **Catálogo completo** con 20 productos, filtros, búsqueda y orden.
- **Showroom** con mapa, horarios y servicios de tienda.
- **Opiniones**, **preguntas frecuentes** y **newsletter** simulada.
- **Páginas legales** y **404** propias.

## Interacciones

- **Catálogo:** 20 productos (audio, móviles, portátiles, tablets, wearables,
  gaming, teclados y monitores) con precios en guaraníes (Gs.) con IVA incluido, stock, plazos de
  entrega, filtros por categoría y oferta, búsqueda con sinónimos, orden por
  precio/valoración y estado vacío.
- **Compra demo:** vista rápida, carrito persistente en `localStorage`
  (`voltia_cart_v2`), control de cantidades, envío gratis desde Gs. 330.000, umbral de
  envío visible y checkout simulado.
- **Oferta relámpago:** precio con descuento, cuenta atrás hasta medianoche y
  unidad de oferta independiente en el carrito.
- **Navegación:** menú móvil, buscador, filtros y diálogos accesibles.
- **Accesibilidad:** navegación por teclado, foco atrapado en diálogos,
  `prefers-reduced-motion`, textos alternativos y contraste revisado con axe
  (sin violaciones WCAG A/AA).

No hay servidor, pagos ni envío de formularios: todo es una demostración. El
carrito y el consentimiento se guardan solo en el navegador (`voltia_cart_v2` y
`voltia_cookie_consent_v1`).

## Diseño

- **Paleta:** azul marino, naranja y fondo claro.
- **Tipografías:** Inter e Inter Tight.
- **Fotografía:** packshots de producto de marcas conocidas, usados solo como
  demostración.
- **Sin frameworks:** HTML, CSS y JavaScript vanilla. Sin dependencias, sin
  build y sin cookies de seguimiento.

## Datos ficticios

La marca, la dirección, los precios y las opiniones son
inventados. El checkout no procesa pagos reales. La web se publica únicamente
como demostración de diseño y desarrollo.

---

© 2026 Voltia Electrónica · Diseño y desarrollo: [Digital Caos](https://caosdigitalsoporte-cmd.github.io/) · Demostración
