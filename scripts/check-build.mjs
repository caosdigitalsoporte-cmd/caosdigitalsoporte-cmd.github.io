import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildModel, formatGs, formatNumber, SITIO } from './build-precios.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const raw = JSON.parse(fs.readFileSync(new URL('../data/precios.json', import.meta.url), 'utf8'));
const model = buildModel(raw);

let errors = 0;
function check(condition, message) {
  if (!condition) {
    console.error(`✗ ${message}`);
    errors++;
  }
}

for (const file of ['index.html', 'catalogo.html']) {
  const html = fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  check(!/undefined|NaN/.test(html), `${file}: contiene undefined/NaN`);

  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  check(scripts.length === 1, `${file}: se esperaba 1 JSON-LD, hay ${scripts.length}`);
  for (const [, body] of scripts) {
    try {
      JSON.parse(body);
    } catch (error) {
      check(false, `${file}: JSON-LD inválido (${error.message})`);
    }
  }

  const starts = [...html.matchAll(/<!-- PRECIOS:INICIO ([^ ]+) -->/g)].map((match) => match[1]);
  for (const name of starts) {
    check(html.includes(`<!-- PRECIOS:FIN ${name} -->`), `${file}: falta el cierre de ${name}`);
  }
  const ends = [...html.matchAll(/<!-- PRECIOS:FIN ([^ ]+) -->/g)].map((match) => match[1]);
  for (const name of ends) {
    check(html.includes(`<!-- PRECIOS:INICIO ${name} -->`), `${file}: falta la apertura de ${name}`);
  }
}

const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const catalog = fs.readFileSync(new URL('../catalogo.html', import.meta.url), 'utf8');

check(
  (index.match(/<article class="plan/g) || []).length === model.plans.length,
  `index: se esperaban ${model.plans.length} planes`
);
check(
  (catalog.match(/<article class="plan/g) || []).length === model.plans.length,
  `catalogo: se esperaban ${model.plans.length} planes`
);
check(
  (index.match(/<article class="kit/g) || []).length === model.kits.length,
  `index: se esperaban ${model.kits.length} kits`
);
check(
  (catalog.match(/<article class="kit/g) || []).length === model.kits.length,
  `catalogo: se esperaban ${model.kits.length} kits`
);

for (const plan of model.plans) {
  check(index.includes(`<h3 class="plan-name">${plan.nombre}</h3>`), `index: falta el plan ${plan.nombre}`);
  check(
    index.includes(`<span class="currency">Gs.</span> ${formatNumber(plan.mensual)}`),
    `index: falta el precio de ${plan.nombre}`
  );
  check(index.includes(plan.ideal), `index: falta el ideal de ${plan.nombre}`);
  check(catalog.includes(`<h3 class="plan-name">${plan.nombre}</h3>`), `catalogo: falta el plan ${plan.nombre}`);
  check(
    catalog.includes(`<span class="currency">Gs.</span> ${formatNumber(plan.mensual)}`),
    `catalogo: falta el precio de ${plan.nombre}`
  );
  check(catalog.includes(formatGs(plan.mensual)), `catalogo: falta el mensual de ${plan.nombre}`);
  if (plan.founderPrice !== null) {
    check(catalog.includes(formatGs(plan.founderPrice)), `catalogo: falta el precio fundador de ${plan.nombre}`);
  }
}

for (const alta of model.altas) {
  check(catalog.includes(`<th scope="row">${alta.nombre}</th>`), `catalogo: falta el alta ${alta.nombre}`);
  check(catalog.includes(formatGs(alta.precio)), `catalogo: falta el precio de ${alta.nombre}`);
  if (alta.separado !== null) {
    check(catalog.includes(formatGs(alta.separado)), `catalogo: falta el suelto de ${alta.nombre}`);
    check(catalog.includes(formatGs(alta.ahorro)), `catalogo: falta el ahorro de ${alta.nombre}`);
  }
}

for (const kit of model.kits) {
  check(index.includes(`<h3 class="kit-name">${kit.nombre}</h3>`), `index: falta el kit ${kit.nombre}`);
  check(catalog.includes(`<h3 class="kit-name">${kit.nombre}</h3>`), `catalogo: falta el kit ${kit.nombre}`);
  check(
    catalog.includes(`<span class="currency">Gs.</span> ${formatNumber(kit.alta)}`),
    `catalogo: falta el alta de ${kit.nombre}`
  );
  check(catalog.includes(formatGs(kit.mensual)), `catalogo: falta el mensual de ${kit.nombre}`);
  check(catalog.includes(formatGs(kit.separado)), `catalogo: falta el suelto de ${kit.nombre}`);
  check(catalog.includes(formatGs(kit.ahorro)), `catalogo: falta el ahorro de ${kit.nombre}`);
  if (kit.founderPrice !== null) {
    check(catalog.includes(formatGs(kit.founderPrice)), `catalogo: falta el precio fundador de ${kit.nombre}`);
  }
}

for (const extra of model.extras) {
  check(catalog.includes(`<th scope="row">${extra.nombre}</th>`), `catalogo: falta el extra ${extra.nombre}`);
  check(catalog.includes(formatGs(extra.precio)), `catalogo: falta el precio de ${extra.nombre}`);
}

for (const item of model.growth) {
  check(catalog.includes(`<th scope="row">${item.nombre}</th>`), `catalogo: falta el producto ${item.nombre}`);
  check(catalog.includes(formatGs(item.alta)), `catalogo: falta el alta de ${item.nombre}`);
  if (item.mensual !== null) {
    check(catalog.includes(formatGs(item.mensual)), `catalogo: falta el mensual de ${item.nombre}`);
  }
}

if (model.meta.fundadores.cupos > 0 && model.meta.fundadores.descuentoPorcentaje > 0) {
  check(
    index.includes(`${model.meta.fundadores.descuentoPorcentaje}% de descuento`),
    'index: falta el descuento de fundadores'
  );
  check(
    catalog.includes(`${model.meta.fundadores.descuentoPorcentaje}% de descuento`),
    'catalogo: falta el descuento de fundadores'
  );
  if (model.meta.fundadores.cuotasSinInteres > 1) {
    check(
      index.includes(`${model.meta.fundadores.cuotasSinInteres} cuotas sin interés`),
      'index: faltan las cuotas sin interés'
    );
    check(
      catalog.includes(`${model.meta.fundadores.cuotasSinInteres} cuotas sin interés`),
      'catalogo: faltan las cuotas sin interés'
    );
  }
}

for (const old of ['Presencia', 'Crecimiento', 'Plus', 'Pro', 'Max']) {
  check(!new RegExp(`Plan ${old}\\b`).test(index), `index: quedó el plan viejo ${old}`);
  check(!new RegExp(`Plan ${old}\\b`).test(catalog), `catalogo: quedó el plan viejo ${old}`);
}

// Los enlaces internos y las anclas del catálogo también son parte del contrato
// con los clientes: si se renombra una sección, ninguna página debe quedar rota.
const htmlFiles = fs.readdirSync(ROOT).filter((file) => file.endsWith('.html'));
const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
  }
  return idCache.get(file);
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const match of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = match[1];
    if (/^(?:https?:|mailto:|tel:|javascript:)/i.test(href) || href === '#') continue;
    const [rawPath, hash = ''] = href.split('#');
    const targetPath = rawPath.startsWith('/') ? rawPath.slice(1) : rawPath;
    const target = targetPath ? path.normalize(targetPath) : file;
    if (!fs.existsSync(path.join(ROOT, target))) {
      check(false, `${file}: el enlace ${href} apunta a un archivo que no existe`);
      continue;
    }
    if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) {
      check(false, `${file}: el enlace ${href} apunta a un ancla que no existe`);
    }
  }
}

// El dominio público es uno solo: canonical, Open Graph y sitemap tienen que
// coincidir con SITIO, o Google indexa una URL y los enlaces muestran otra.
for (const file of ['index.html', 'catalogo.html', 'diagnostico.html', 'privacidad.html']) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  check(canonical !== null, `${file}: falta la canonical`);
  if (canonical) check(canonical[1].startsWith(`${SITIO}/`), `${file}: la canonical apunta a ${canonical[1]}`);
  const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/);
  check(ogUrl !== null, `${file}: falta og:url`);
  if (ogUrl) check(ogUrl[1].startsWith(`${SITIO}/`), `${file}: og:url apunta a ${ogUrl[1]}`);
}

const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const match of sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  check(match[1].startsWith(`${SITIO}/`), `sitemap: ${match[1]} no apunta a ${SITIO}`);
}

const catalogLd = JSON.parse(
  catalog.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]
);
check(catalogLd.itemListElement.length === model.plans.length, 'catalogo: el JSON-LD no tiene todos los planes');
for (let index = 0; index < model.plans.length; index++) {
  const offer = catalogLd.itemListElement[index];
  check(offer.name === `Plan ${model.plans[index].nombre}`, `catalogo: el JSON-LD no coincide con ${model.plans[index].nombre}`);
  check(Number(offer.price) === model.plans[index].mensual, `catalogo: el JSON-LD tiene un precio viejo de ${model.plans[index].nombre}`);
}

const indexLd = JSON.parse(
  index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]
);
const expectedRange =
  model.planMin === model.planMax
    ? `Gs. ${formatNumber(model.planMin)}`
    : `Gs. ${formatNumber(model.planMin)}–${formatNumber(model.planMax)}`;
check(indexLd.priceRange === expectedRange, `index: priceRange "${indexLd.priceRange}" no coincide con "${expectedRange}"`);

console.log(errors ? `${errors} errores` : '✓ HTML, JSON-LD y base de precios consistentes');
process.exitCode = errors ? 1 : 0;
