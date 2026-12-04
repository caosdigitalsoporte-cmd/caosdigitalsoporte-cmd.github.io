# Web de Digital Caos

Sitio estático (HTML + CSS + JavaScript) para `digitalcaos.com.py`. Los precios viven en `data/precios.json`; un build de Node regenera el HTML antes de publicar, así GitHub Pages sigue sirviendo solo archivos estáticos.

**Estado:** construido y probado en desktop y mobile. Número de WhatsApp actualizado, catálogo de precios publicado. Publicado en GitHub Pages: `https://caosdigitalsoporte-cmd.github.io/`. Falta conectar el dominio propio.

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

- **Precio de fundadores**: aplica `meta.fundadores.descuentoPorcentaje` a la mensualidad de cada plan y kit, y redondea a `meta.redondeo` (hoy 1.000).
- **Alta inicial**: toma la alta más barata marcada con `esInicial: true` y la usa en los planes.
- **Ahorro de combos**: suma las altas incluidas en `incluyeAltas` y calcula el ahorro contra el precio del combo, tanto en altas como en kits.
- **Precio por separado de los kits**: suma las altas que incluye el kit para mostrar la comparación "suelto".
- **Rango de precios**: toma el mínimo y el máximo de los planes para el JSON-LD de la home.
- **JSON-LD, sitemap y textos**: las ofertas estructuradas del catálogo, la fecha de `lastmod` y las frases con números se regeneran desde la misma base.

### Cómo cambiar un precio

1. Editá `data/precios.json` (desde GitHub, con el lápiz, o en tu editor).
2. Cambiá el número. Por ejemplo, `planes[0].mensual` de `149000` a `159000`.
3. Actualizá `meta.actualizado` con la fecha del cambio.
4. Hacé commit. El workflow **Actualizar precios** corre solo, regenera `index.html`, `catalogo.html` y `sitemap.xml`, y los commitea. GitHub Pages publica el resultado.
5. Si trabajás local, corré `node scripts/build-precios.mjs` antes de subir.

Los importes van en guaraníes, sin puntos ni símbolos. `null` significa "no se vende así" (por ejemplo, un producto de crecimiento sin mensualidad).

La base tiene cinco grupos comerciales:

- `planes`: mensualidades con alta aparte.
- `altas`: trabajos que se pagan una sola vez.
- `kits`: alta + mensualidad armadas para un rubro.
- `extras`: adicionales mensuales o por hora.
- `crecimiento`: productos de mayor ticket, con alta y mensualidad opcional.

Cada plan, alta, kit, extra y producto de crecimiento tiene un `id` único y un `orden` que define cómo aparece en la web.

### Campos que manda la base

| Campo | Para qué |
|---|---|
| `meta.redondeo` | Redondeo de los precios calculados (hoy 1.000). |
| `meta.minimoPlan` / `meta.minimoKit` | Plazos mínimos que aparecen en los textos. |
| `meta.avisoCancelacionDias` | Días de aviso para cancelar. |
| `meta.fundadores` | Cupos, porcentaje, meses y cuotas sin interés de la oferta. |
| `planes` | Nombre, propuesta, ideal de ventas, mensualidad, incluye y destacado. |
| `altas` | Trabajos únicos: precio, descripción, `esInicial` y combos. |
| `kits` | Rubro, alta, mensualidad, altas incluidas y features. |
| `extras` | Nombre, descripción, precio y `tipo` (`mensual` o `hora`). |
| `crecimiento` | Alta, mensualidad opcional, `desde`, incluye y nota. |

### Si agregás un plan, un alta o un kit

- **Plan nuevo**: agregalo a `planes` con `id`, `nombre`, `para`, `ideal`, `mensual`, `incluye`, `orden` y `destacado`. Aparece en la home, el catálogo y el JSON-LD.
- **Alta nueva**: agregala a `altas` con `id`, `nombre`, `descripcion`, `precio`, `esInicial` y `orden`. Si es un combo, sumá `incluyeAltas` con los IDs que incluye y el build calcula el ahorro.
- **Kit nuevo**: agregalo a `kits` con `id`, `nombre`, `para`, `alta`, `mensual`, `incluyeAltas`, `incluye`, `orden` y `destacado`. El build calcula el precio suelto y el ahorro.
- **Extra nuevo**: agregalo a `extras` con `id`, `nombre`, `descripcion`, `precio`, `tipo` y `orden`.
- **Producto de crecimiento**: agregalo a `crecimiento` con `id`, `nombre`, `descripcion`, `alta`, `mensual` (o `null`), `desde`, `incluye`, `nota` y `orden`.

El build falla con un mensaje claro si falta un precio, si un combo apunta a un alta inexistente o si un importe quedó en cero. Así no se publica una web con cuentas rotas.

## Estructura

| Archivo | Qué es |
|---|---|
| `index.html` | Home: propuesta, problema, servicios, proceso, planes, demo, FAQ y contacto |
| `catalogo.html` | Catálogo completo: planes, altas únicas, kits por rubro, extras, crecimiento y fundadores |
| `data/precios.json` | Base única de precios, planes, altas, kits, extras y productos de crecimiento |
| `scripts/build-precios.mjs` | Lee la base, calcula y regenera el HTML estático |
| `scripts/check-build.mjs` | Verifica que el HTML generado coincida con la base y que no haya enlaces internos rotos |
| `.github/workflows/precios.yml` | Regenera y commitea la web cuando cambia la base |
| `diagnostico.html` | Formulario que arma un mensaje y abre WhatsApp (sin backend) |
| `privacidad.html` | Política de privacidad (revisar con abogado antes de publicar) |
| `404.html` | Página de error |
| `demos/` | Webs de ejemplo terminadas, publicadas en `/demos/` y enlazadas desde la home |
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
- El dominio público se define una sola vez: la constante `SITIO` al inicio de `scripts/build-precios.mjs`. El build la aplica a `canonical`, Open Graph, JSON-LD y `sitemap.xml` de todas las páginas. Mientras `digitalcaos.com.py` no esté registrado, apunta a la URL de GitHub Pages. Cuando el dominio esté activo, cambiá esa línea y corré el build.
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

Publicado en `https://caosdigitalsoporte-cmd.github.io/` desde el repositorio `caosdigitalsoporte-cmd/caosdigitalsoporte-cmd.github.io` (rama `main`, raíz del repo). El archivo `.nojekyll` hace que GitHub Pages sirva el sitio tal cual.

Para actualizar la vista previa, desde `C:\Agencia\web`:

```powershell
node scripts/build-precios.mjs
node scripts/check-build.mjs
git add .
git commit -m "Actualizar sitio"
git push
```

GitHub Pages reconstruye solo en uno o dos minutos. Si el cambio toca `data/precios.json`, el workflow **Actualizar precios** regenera el HTML y lo commitea antes de que Pages publique. La canonical y el sitemap salen de `SITIO`, así que siempre coinciden con la URL publicada.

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

## Demos publicadas

Las dos webs de ejemplo terminadas se publican dentro de este mismo sitio, bajo `/demos/`:

| Ruta | Demo |
|---|---|
| `demos/lume-atelier/` | Tienda de ropa slow fashion (Lume Atelier) |
| `demos/taller-norte/` | Taller mecánico multimarca (Taller Norte) |
| `demos/voltia-electronica/` | Tienda de electrónica (Voltia Electrónica) |

Las demos publicadas viven directamente en `demos/`. Las demos nuevas se preparan en `C:\Agencia\web-ejemplo\clientes\` y se mueven acá al publicarlas. Para actualizar una demo publicada, editá su carpeta en `demos/`, corré `node scripts/build-precios.mjs` y `node scripts/check-build.mjs`, y pusheá. La home las muestra en la sección **Webs demo** (`#demos`); las capturas de las tarjetas están en `assets/img/demo-lume-atelier.jpg`, `assets/img/demo-taller-norte.jpg` y `assets/img/demo-voltia-electronica.jpg`. Si cambia la portada de una demo, regenerá su captura.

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

Los releases se ven en `https://github.com/caosdigitalsoporte-cmd/caosdigitalsoporte-cmd.github.io/releases`.

## Después de publicar

- [ ] Probar la home, el menú mobile y el formulario en un celular real.
- [ ] Probar todos los links de WhatsApp con mensajes precargados.
- [ ] Verificar que la URL de `SITIO` cargue con candado (hoy GitHub Pages; después, el dominio propio).
- [ ] Probar una URL inexistente y confirmar que aparezca `404.html`.
- [ ] Dar de alta el sitio en Google Search Console y enviar `sitemap.xml`.
- [ ] Crear/optimizar el Google Business Profile con la misma dirección y horario.
- [ ] Pasar Lighthouse en mobile (accesibilidad y SEO).
- [ ] Revisar que el correo `hola@` reciba mensajes.

## Seguridad del sitio

- **Superficie de ataque:** el sitio es 100 % estático en GitHub Pages. No hay backend, base de datos, login, pagos ni cookies, y el formulario no envía datos a ningún servidor: arma el mensaje y abre WhatsApp. No hay datos de visitantes guardados en el sitio.
- **La llave es la cuenta de GitHub:** quien entre al repo puede publicar JavaScript y afectar a los visitantes. La cuenta debe tener 2FA o passkey, y conviene revisar sesiones y apps OAuth cada tanto.
- **Rama `main` protegida** contra force push y borrado. El bot de precios puede seguir pusheando normal.
- **Dominio:** `SITIO` define la URL pública. Un dominio libre a nombre de la marca puede ser registrado por un tercero y usado para phishing: registrarlo es prioridad.
- **Cabeceras:** GitHub Pages ignora `_headers` y `.htaccess`. Para CSP, `X-Frame-Options` y `Referrer-Policy` reales hace falta Cloudflare delante o mover el sitio a Netlify/Cloudflare Pages.
- **Copias:** el remoto `respaldo` publica otra copia en `mchavezvillalba732-svg.github.io`. Conviene una sola cuenta publicada o poner la copia en privado.
- **Sin secretos:** el repo solo tiene precios públicos. Las claves (Gemini, paneles, sesiones de WhatsApp) viven fuera de `web/` y no se versionan.

## Notas técnicas

- **Sin dependencias npm:** no hay frameworks ni paquetes externos. El único build es `node scripts/build-precios.mjs`, que usa solo Node.
- **Tipografías locales:** Sora (títulos) e Inter (texto), archivos `.woff2` en `assets/fonts`.
- **Sin cookies ni rastreadores:** no hay analítica ni píxeles instalados.
- **Formulario:** valida los campos con HTML/JS, arma el texto y abre `wa.me`. No guarda datos en el sitio.
- **Accesibilidad:** skip link, foco visible, contraste, `prefers-reduced-motion`, navegación por teclado en tabs y menú.
- **Cabeceras:** `_headers` lo aplican Netlify y Cloudflare Pages; `.htaccess` cubre Apache/cPanel. En nginx, configurá las cabeceras y las URLs limpias desde el servidor.
- **Tipografías de las demos:** se sirven desde `demos/*/assets/fonts/` con su `fonts.css`. No quedan llamadas a Google Fonts.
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
