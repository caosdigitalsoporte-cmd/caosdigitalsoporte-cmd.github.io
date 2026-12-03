import fs from 'node:fs';
import { buildModel, formatGs, formatNumber } from './build-precios.mjs';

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

for (const plan of model.plans) {
  check(index.includes(`<span class="currency">Gs.</span> ${formatNumber(plan.monthly)}`), `index: falta el precio de ${plan.nombre}`);
  check(index.includes(`Activación única: ${formatGs(plan.activation)}`), `index: falta la activación de ${plan.nombre}`);
  check(index.includes(`Por separado: ${formatGs(plan.monthlySeparateDisplay)}/mes`), `index: falta el "por separado" de ${plan.nombre}`);
  check(catalog.includes(formatGs(plan.monthly)), `catalogo: falta el mensual de ${plan.nombre}`);
  check(catalog.includes(formatGs(plan.activation)), `catalogo: falta la activación de ${plan.nombre}`);
  check(catalog.includes(formatGs(plan.monthlySeparateDisplay)), `catalogo: falta el "por separado" de ${plan.nombre}`);
  check(catalog.includes(formatGs(plan.activationSeparateDisplay)), `catalogo: falta la activación separada de ${plan.nombre}`);
  if (plan.founderPrice !== null) {
    check(catalog.includes(formatGs(plan.founderPrice)), `catalogo: falta el precio fundador de ${plan.nombre}`);
  }
}

check(catalog.includes(`${model.monthlySpan.between} por mes`), 'catalogo: falta el rango de ahorro mensual');
check(catalog.includes(`${model.activationSpan.between} en la activación`), 'catalogo: falta el rango de ahorro de activación');

if (model.comparison) {
  check(catalog.includes(`en ${model.comparison.meses} meses`), 'catalogo: falta la comparación con los meses de la base');
  for (const row of model.comparison.rows) {
    check(catalog.includes(formatGs(row.total)), `catalogo: falta el total de la fila "${row.etiqueta}"`);
  }
}

const serviceSections = model.sections.filter((section) =>
  model.services.some((service) => service.seccion === section.id)
);
const expectedBlocks = serviceSections.length + 1 + (model.comparison ? 1 : 0);
check(
  (catalog.match(/class="catalog-block"/g) || []).length === expectedBlocks,
  `catalogo: se esperaban ${expectedBlocks} bloques`
);

const catalogLd = JSON.parse(
  catalog.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]
);
check(catalogLd.itemListElement.length === model.plans.length, 'catalogo: el JSON-LD no tiene todos los planes');
for (let index = 0; index < model.plans.length; index++) {
  const offer = catalogLd.itemListElement[index];
  check(offer.name === `Paquete ${model.plans[index].nombre}`, `catalogo: el JSON-LD no coincide con ${model.plans[index].nombre}`);
  check(Number(offer.price) === model.plans[index].monthly, `catalogo: el JSON-LD tiene un precio viejo de ${model.plans[index].nombre}`);
}

const indexLd = JSON.parse(
  index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]
);
const monthlyValues = model.plans.map((plan) => plan.monthly);
const min = Math.min(...monthlyValues);
const max = Math.max(...monthlyValues);
const expectedRange = min === max ? `Gs. ${formatNumber(min)}` : `Gs. ${formatNumber(min)}–${formatNumber(max)}`;
check(indexLd.priceRange === expectedRange, `index: priceRange "${indexLd.priceRange}" no coincide con "${expectedRange}"`);

console.log(errors ? `${errors} errores` : '✓ HTML, JSON-LD y base de precios consistentes');
process.exitCode = errors ? 1 : 0;
