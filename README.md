# Web de Digital Caos

Sitio estático (HTML + CSS + JavaScript) para `digitalcaos.com.py`. Los precios viven en `data/precios.json`; un build de Node regenera el HTML antes de publicar, así GitHub Pages sigue sirviendo solo archivos estáticos.

**Estado:** construido y probado en desktop y mobile. Número de WhatsApp actualizado, catálogo de precios publicado. Vista previa en GitHub Pages: `https://mchavezvillalba732-svg.github.io/`. Falta conectar el dominio propio.

## Ver en local

```powershell
cd C:\Agencia\web
python -m http.server 8090
```

Abrí `http://127.0.0.1:8090`. No abras los `.html` con doble clic: algunas rutas y el formulario funcionan mejor con un servidor local.

## Base de precios

Los precios viven en un solo archivo: `data/precios.json`. La web no calcula nada en el navegador: un script lee esa base, hace las cuentas y reescribe el HTML estático antes de publicar.

```powershell
cd C:\Agencia\web
node scripts/build-precios.mjs
node scripts/check-build.mjs
```

### Qué se calcula solo

- **Mensualidad de cada plan**: si el modo es `fijo`, usa `precioFijo`; si es `descuento`, suma los servicios de `mensual.items`, aplica `descuentoPorcentaje` y redondea a `meta.redondeo` (hoy 1.000).
- **Activación**: igual, pero con `activacion.items`.
- **Precio por separado**: suma los servicios sin descuento. De ahí salen los porcentajes de ahorro, aunque el precio final sea fijo.
- **Fundadores**: aplica `meta.fundadores.descuentoPorcentaje` a la mensualidad de cada plan.
- **Comparación con la competencia**: suma los items de cada fila y muestra el total a `comparacion.meses`.
- **JSON-LD, sitemap y textos**: el rango de precios, las ofertas estructuradas, la fecha de `lastmod` y las frases con números se regeneran desde la misma base.

### Cómo cambiar un precio

1. Editá `data/precios.json` (desde GitHub, con el lápiz, o en tu editor).
2. Cambiá el número. Por ejemplo, `hosting.mensual` de `69000` a `79000`.
3. Hacé commit. El workflow **Actualizar precios** corre solo, regenera `index.html`, `catalogo.html` y `sitemap.xml`, y los commitea. GitHub Pages publica el resultado.
4. Si trabajás local, corré `node scripts/build-precios.mjs` antes de subir.

Los importes van en guaraníes, sin puntos ni símbolos. `null` significa "no se vende así". `mensualTexto` reemplaza el precio por un texto, por ejemplo "Incluido con cualquier servicio mensual".

Los tres planes están en modo `fijo`: el precio comercial es el que ponés en `precioFijo`. El porcentaje de ahorro se calcula solo comparando con la suma de servicios. Si preferís que el precio del plan siga automáticamente a los servicios, cambiá `modo` a `descuento` y poné el porcentaje en `descuentoPorcentaje`.

### Campos que manda la base

| Campo | Para qué |
|---|---|
| `meta.redondeo` | Redondeo de los precios calculados (hoy 1.000). |
| `meta.minimoMensual` / `meta.minimoPaquete` | Plazos que aparecen en los textos. |
| `meta.avisoCancelacionDias` | Días de aviso para cancelar. |
| `meta.fundadores` | Cupos, porcentaje y meses de la oferta. |
| `servicios` | Precios sueltos, únicos y mensuales. |
| `planes[].mensual` / `planes[].activacion` | Items, modo (`descuento` o `fijo`) y porcentaje. |
| `tablaPaquetes` | Filas de la comparación de planes. |
| `comparacion` | Competidor, meses, filas y nota. |

### Si agregás un servicio o un plan

- **Servicio nuevo**: agregalo a `servicios` con un `id` único y su `seccion`. Aparece solo en la tabla de esa sección.
- **Plan nuevo**: agregalo a `planes`, ponele `orden`, `mensual`, `activacion` y `caracteristicas`. La home, la tabla de paquetes, los fundadores y el JSON-LD se generan solos.
- **Sección nueva**: agregala a `secciones` con `nombre`, `descripcion`, `icono` y `aria`. Los iconos disponibles son `web`, `whatsapp`, `google`, `informes`, `soporte` y `extras`; si no coincide, usa uno genérico.

El build falla con un mensaje claro si falta un precio, si un item apunta a un servicio inexistente o si un porcentaje está fuera de rango. Así no se publica una web con cuentas rotas.

## Estructura

| Archivo | Qué es |
|---|---|
| `index.html` | Home: propuesta, problema, servicios, proceso, planes, demo, FAQ y contacto |
| `catalogo.html` | Catálogo completo: servicios sueltos, paquetes, fundadores y comparación |
| `data/precios.json` | Base única de precios, descuentos, planes y comparación |
| `scripts/build-precios.mjs` | Lee la base, calcula y regenera el HTML estático |
| `scripts/check-build.mjs` | Verifica que el HTML generado coincida con la base |
| `.github/workflows/precios.yml` | Regenera y commitea la web cuando cambia la base |
| `diagnostico.html` | Formulario que arma un mensaje y abre WhatsApp (sin backend) |
| `privacidad.html` | Política de privacidad (revisar con abogado antes de publicar) |
| `404.html` | Página de error |
| `assets/css/styles.css` | Sistema visual completo, responsive y accesible |
| `assets/js/main.js` | Menú, tabs de la demo, animaciones, formulario y tablas de precios en mobile |
| `assets/fonts/` | Sora e Inter self-hosted (sin pedidos a Google) |
| `assets/img/` | Logo, isotipo, favicon y `og-image.png` (1200×630) |
| `robots.txt`, `sitemap.xml` | SEO básico |
| `_headers` | Cabeceras de seguridad para Netlify / Cloudflare Pages |
| `.htaccess` | URLs limpias, HTTPS, 404 y cabeceras para hosting Apache / cPanel |
| `.nojekyll` | Evita el procesamiento de Jekyll en GitHub Pages |

## Antes de publicar: obligatorio

### 1. Número de WhatsApp

El sitio usa **+595 987 870 785**. El número internacional para los links es `595987870785` y aparece en:

- `index.html`
- `catalogo.html`
- `diagnostico.html`
- `privacidad.html`
- `404.html`
- `assets/js/main.js` (constante `WHATSAPP`)

Los links de los planes, la oferta de fundadores y el JSON-LD de ofertas usan `meta.whatsapp` de `data/precios.json`. El resto de los botones sigue escrito en el HTML.

Si cambia, actualizá `meta.whatsapp` en la base y buscá/reemplazá en toda la carpeta `web`:

| Buscar | Reemplazar por |
|---|---|
| `595987870785` | el nuevo número con código de país, sin `+` ni espacios |
| `+595 987 870 785` | el nuevo número visible |

Después abrí la home en un celular real y probá los botones de WhatsApp, los links de los planes, el catálogo y el formulario.

### 2. Email y dominio

- `hola@digitalcaos.com.py` se usa en el sitio, en el JSON-LD y en la política. Creá el correo antes de publicar.
- `digitalcaos.com.py` aparece en `canonical`, Open Graph, `sitemap.xml`, `robots.txt` y JSON-LD. Si el dominio final es otro, reemplazalo en todos los archivos.
- El teléfono ya está en el JSON-LD de la home como `"telephone": "+595987870785"`. Si cambia, actualizalo también ahí.

### 3. Legal

- Hacé revisar `privacidad.html` y `CONTRATO-BASE.md` por un abogado.
- Actualizá la fecha de “Última actualización” en `privacidad.html` cuando cambies la política.
- Si el sitio pasa a usar Google Analytics, Meta Pixel o formularios con backend, actualizá la política de privacidad y el aviso de cookies.

### 4. Contenido pendiente

- Casos de estudio y testimonios reales (hoy no hay; no inventar).
- Links a Instagram/TikTok/Facebook cuando las cuentas estén reservadas.
- Demos reales de bot cuando estén armadas. La home muestra una demo ilustrativa de chat, aclarada como ejemplo.
- Fotos reales de negocios/clientes.
- Dirección exacta o mapa, si se quiere mostrar.
- Precios y banner de fundadores: se editan en `data/precios.json` y se regeneran con `node scripts/build-precios.mjs`. Revisar la oferta cuando terminen los 5 cupos. El catálogo completo está en `catalogo.html`.

## Publicar

El HTML se genera desde `data/precios.json`. Antes de subir, corré `node scripts/build-precios.mjs` para que los precios y todo lo que depende de ellos queden actualizados. Después subí **el contenido de la carpeta `web`** (no la carpeta `web` adentro de otra) a la raíz del hosting.

### GitHub Pages (vista previa)

Publicado en `https://mchavezvillalba732-svg.github.io/` desde el repositorio `mchavezvillalba732-svg/mchavezvillalba732-svg.github.io` (rama `main`, raíz del repo). El archivo `.nojekyll` hace que GitHub Pages sirva el sitio tal cual.

Para actualizar la vista previa, desde `C:\Agencia\web`:

```powershell
node scripts/build-precios.mjs
node scripts/check-build.mjs
git add .
git commit -m "Actualizar sitio"
git push
```

GitHub Pages reconstruye solo en uno o dos minutos. Si el cambio toca `data/precios.json`, el workflow **Actualizar precios** regenera el HTML y lo commitea antes de que Pages publique. La canonical y el sitemap siguen apuntando a `digitalcaos.com.py`; la URL de Pages es solo para revisar.

### Opción rápida: Netlify Drop

1. Entrá a `https://app.netlify.com/drop`.
2. Arrastrá la carpeta `C:\Agencia\web`.
3. Probá la URL que te da Netlify.
4. Agregá el dominio `digitalcaos.com.py` en **Domain settings** y seguí los pasos de DNS.

### Cloudflare Pages

1. Conectá el repositorio (o subí el proyecto).
2. Build command: `node scripts/build-precios.mjs` (opcional: el HTML generado ya está commiteado).
3. Output directory: `web`.
4. Dominio personalizado: `digitalcaos.com.py`.

### Hostinger / cPanel

1. Entrá al administrador de archivos.
2. Subí el contenido de `web` a `public_html` (incluí el archivo oculto `.htaccess`).
3. Activá SSL. El `.htaccess` ya fuerza HTTPS, URLs limpias y la página 404.
4. Verificá que `https://digitalcaos.com.py` cargue en la raíz del dominio.
5. Si usás nginx en lugar de Apache, configurá aparte el `try_files` y las cabeceras.

### Vercel

```powershell
cd C:\Agencia
npx vercel web --prod
```

## Releases en GitHub

Regla del proyecto: **todo cambio publicado tiene su release**. No alcanza con hacer push.

1. Commiteá y pusheá los cambios.
2. Creá el tag con versión semántica (`vMAYOR.MENOR.PARCHE`).
3. Publicá el release con notas en español.

```powershell
git add .
git commit -m "Descripcion del cambio"
git push origin main
git tag v1.0.1
git push origin v1.0.1
gh release create v1.0.1 --title "v1.0.1 — Titulo corto" --notes "Que cambio y que se puede ver."
```

- **MAYOR:** rediseño o cambio que puede romper enlaces.
- **MENOR:** página, sección o función nueva.
- **PARCHE:** textos, precios, correcciones y ajustes.

Los releases se ven en `https://github.com/mchavezvillalba732-svg/mchavezvillalba732-svg.github.io/releases`.

## Después de publicar

- [ ] Probar la home, el menú mobile y el formulario en un celular real.
- [ ] Probar todos los links de WhatsApp con mensajes precargados.
- [ ] Verificar que `https://digitalcaos.com.py` cargue con candado.
- [ ] Probar una URL inexistente y confirmar que aparezca `404.html`.
- [ ] Dar de alta el sitio en Google Search Console y enviar `sitemap.xml`.
- [ ] Crear/optimizar el Google Business Profile con la misma dirección y horario.
- [ ] Pasar Lighthouse en mobile (accesibilidad y SEO).
- [ ] Revisar que el correo `hola@` reciba mensajes.

## Notas técnicas

- **Sin dependencias npm:** no hay frameworks ni paquetes externos. El único build es `node scripts/build-precios.mjs`, que usa solo Node.
- **Tipografías locales:** Sora (títulos) e Inter (texto), archivos `.woff2` en `assets/fonts`.
- **Sin cookies ni rastreadores:** no hay analítica ni píxeles instalados.
- **Formulario:** valida los campos con HTML/JS, arma el texto y abre `wa.me`. No guarda datos en el sitio.
- **Accesibilidad:** skip link, foco visible, contraste, `prefers-reduced-motion`, navegación por teclado en tabs y menú.
- **Cabeceras:** `_headers` lo aplican Netlify y Cloudflare Pages; `.htaccess` cubre Apache/cPanel. En nginx, configurá las cabeceras y las URLs limpias desde el servidor.
- **OG image:** `assets/img/og-image.png` (1200×630). Si cambiás el número o la propuesta, podés regenerarla.

## Paleta y tipografía

| Token | Valor |
|---|---|
| Azul tinta | `#0B1B2B` |
| Coral | `#FF5A3C` |
| Blanco cálido | `#F7F3EE` |
| Gris azulado | `#5B6675` (texto secundario) |
| Verde petróleo | `#1FA69A` (checks) |
| Títulos | Sora 500–700 |
| Texto | Inter 400–600 |

Las variables están al inicio de `assets/css/styles.css`.
