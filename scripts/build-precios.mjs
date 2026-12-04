#!/usr/bin/env node
/**
 * Genera las partes de la web que dependen de los precios.
 *
 * Fuente única: data/precios.json
 * Salida: index.html, catalogo.html y sitemap.xml (todo estático).
 * Además sincroniza el dominio público (SITIO) en canonical, Open Graph,
 * JSON-LD y sitemap de todas las páginas.
 *
 * Uso:
 *   node scripts/build-precios.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_PATH = path.join(ROOT, 'data', 'precios.json');
const DEFAULT_STEP = 1000;

/* Dominio público del sitio. Se usa en canonical, Open Graph, JSON-LD y sitemap.
   Mientras digitalcaos.com.py no esté registrado y apuntando a GitHub Pages, la
   web vive en la URL de Pages. Cuando el dominio esté activo, cambiar solo esta
   línea y correr `node scripts/build-precios.mjs`. */
const SITIO = 'https://caosdigitalsoporte-cmd.github.io';

const numberFormat = new Intl.NumberFormat('es-PY');

const CHECK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

const ARROW_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function fail(message) {
  throw new Error(message);
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatNumber(value) {
  return numberFormat.format(Math.round(Number(value)));
}

function formatGs(value) {
  return `Gs. ${formatNumber(value)}`;
}

function roundTo(value, step) {
  return Math.round(Number(value) / step) * step;
}

function validateAmount(value, label, allowNull = true) {
  if (value === null || value === undefined || value === '') {
    if (allowNull) return null;
    fail(`${label}: falta el precio.`);
  }
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    fail(`${label}: precio inválido (${value}).`);
  }
  return number;
}

function whatsappLink(meta, text) {
  return `https://wa.me/${meta.whatsapp}?text=${encodeURIComponent(text)}`;
}

function buildModel(raw) {
  if (!raw || typeof raw !== 'object') fail('La base de precios está vacía o no es un objeto JSON.');
  const meta = raw.meta;
  if (!meta) fail('Falta "meta" en data/precios.json.');
  if (!meta.empresa) fail('Falta "meta.empresa".');
  if (!meta.whatsapp) fail('Falta "meta.whatsapp".');

  const step = Number(meta.redondeo ?? DEFAULT_STEP);
  if (!Number.isFinite(step) || step <= 0) fail('"meta.redondeo" tiene que ser un número mayor que cero.');

  const minimoPlan = Number(meta.minimoPlan ?? 3);
  const minimoKit = Number(meta.minimoKit ?? 6);
  const avisoCancelacionDias = Number(meta.avisoCancelacionDias ?? 30);
  if (!Number.isFinite(minimoPlan) || minimoPlan < 0) fail('"meta.minimoPlan" inválido.');
  if (!Number.isFinite(minimoKit) || minimoKit < 0) fail('"meta.minimoKit" inválido.');
  if (!Number.isFinite(avisoCancelacionDias) || avisoCancelacionDias < 0) fail('"meta.avisoCancelacionDias" inválido.');

  const fundadores = {
    cupos: Number(meta.fundadores?.cupos ?? 0),
    descuentoPorcentaje: Number(meta.fundadores?.descuentoPorcentaje ?? 0),
    meses: Number(meta.fundadores?.meses ?? 0),
    cuotasSinInteres: Number(meta.fundadores?.cuotasSinInteres ?? 0)
  };
  if (!Number.isFinite(fundadores.cupos) || fundadores.cupos < 0) fail('"meta.fundadores.cupos" inválido.');
  if (!Number.isFinite(fundadores.descuentoPorcentaje) || fundadores.descuentoPorcentaje < 0 || fundadores.descuentoPorcentaje > 100) {
    fail('"meta.fundadores.descuentoPorcentaje" tiene que estar entre 0 y 100.');
  }
  if (!Number.isFinite(fundadores.meses) || fundadores.meses < 0) fail('"meta.fundadores.meses" inválido.');
  if (!Number.isFinite(fundadores.cuotasSinInteres) || fundadores.cuotasSinInteres < 0) fail('"meta.fundadores.cuotasSinInteres" inválido.');
  if (fundadores.cupos > 0 && fundadores.meses === 0) fail('La oferta de fundadores tiene cupos pero no tiene meses.');

  if (!Array.isArray(raw.planes) || !raw.planes.length) fail('Falta "planes" en data/precios.json.');
  const plans = raw.planes.map((plan, index) => {
    if (!plan.id) fail(`El plan #${index + 1} no tiene "id".`);
    if (!plan.nombre) fail(`El plan "${plan.id}" no tiene "nombre".`);
    if (!plan.para) fail(`El plan "${plan.nombre}" no tiene "para".`);
    if (!plan.ideal) fail(`El plan "${plan.nombre}" no tiene "ideal".`);
    if (!Array.isArray(plan.incluye) || !plan.incluye.length) fail(`El plan "${plan.nombre}" no tiene "incluye".`);

    const mensual = validateAmount(plan.mensual, `Plan "${plan.nombre}" (mensual)`, false);
    if (mensual <= 0) fail(`El plan "${plan.nombre}" quedó con mensualidad cero.`);

    const founderPrice =
      fundadores.cupos > 0 && fundadores.descuentoPorcentaje > 0
        ? roundTo(mensual * (1 - fundadores.descuentoPorcentaje / 100), step)
        : null;

    return {
      ...plan,
      orden: Number(plan.orden ?? index * 10),
      mensual,
      founderPrice
    };
  });

  plans.sort((a, b) => a.orden - b.orden);
  const planById = new Map();
  for (const plan of plans) {
    if (planById.has(plan.id)) fail(`El plan "${plan.id}" está repetido.`);
    planById.set(plan.id, plan);
  }

  if (!Array.isArray(raw.altas) || !raw.altas.length) fail('Falta "altas" en data/precios.json.');
  const altas = raw.altas.map((alta, index) => {
    if (!alta.id) fail(`La alta #${index + 1} no tiene "id".`);
    if (!alta.nombre) fail(`La alta "${alta.id}" no tiene "nombre".`);
    if (!alta.descripcion) fail(`La alta "${alta.nombre}" no tiene "descripcion".`);
    const precio = validateAmount(alta.precio, `Alta "${alta.nombre}"`, false);
    if (precio <= 0) fail(`La alta "${alta.nombre}" quedó con precio cero.`);
    return {
      ...alta,
      orden: Number(alta.orden ?? index * 10),
      precio,
      esInicial: Boolean(alta.esInicial),
      separado: null,
      ahorro: 0,
      ahorroPct: 0
    };
  });

  altas.sort((a, b) => a.orden - b.orden);
  const altaById = new Map();
  for (const alta of altas) {
    if (altaById.has(alta.id)) fail(`La alta "${alta.id}" está repetida.`);
    altaById.set(alta.id, alta);
  }

  for (const alta of altas) {
    if (!Array.isArray(alta.incluyeAltas) || !alta.incluyeAltas.length) continue;
    let separado = 0;
    for (const id of alta.incluyeAltas) {
      const included = altaById.get(id);
      if (!included) fail(`La alta "${alta.nombre}" incluye la alta inexistente "${id}".`);
      if (included.id === alta.id) fail(`La alta "${alta.nombre}" no puede incluirse a sí misma.`);
      separado += included.precio;
    }
    alta.separado = separado;
    alta.ahorro = Math.max(0, separado - alta.precio);
    alta.ahorroPct = separado > 0 ? (1 - alta.precio / separado) * 100 : 0;
  }

  const initialAltas = altas.filter((alta) => alta.esInicial);
  if (!initialAltas.length) fail('No hay ninguna alta marcada con "esInicial": true.');
  const altaDesde = Math.min(...initialAltas.map((alta) => alta.precio));

  if (!Array.isArray(raw.kits) || !raw.kits.length) fail('Falta "kits" en data/precios.json.');
  const kits = raw.kits.map((kit, index) => {
    if (!kit.id) fail(`El kit #${index + 1} no tiene "id".`);
    if (!kit.nombre) fail(`El kit "${kit.id}" no tiene "nombre".`);
    if (!kit.para) fail(`El kit "${kit.nombre}" no tiene "para".`);
    if (!Array.isArray(kit.incluye) || !kit.incluye.length) fail(`El kit "${kit.nombre}" no tiene "incluye".`);
    if (!Array.isArray(kit.incluyeAltas) || !kit.incluyeAltas.length) fail(`El kit "${kit.nombre}" no tiene "incluyeAltas".`);

    const alta = validateAmount(kit.alta, `Kit "${kit.nombre}" (alta)`, false);
    const mensual = validateAmount(kit.mensual, `Kit "${kit.nombre}" (mensual)`, false);
    if (alta <= 0) fail(`El kit "${kit.nombre}" quedó con alta cero.`);
    if (mensual <= 0) fail(`El kit "${kit.nombre}" quedó con mensualidad cero.`);

    const founderPrice =
      fundadores.cupos > 0 && fundadores.descuentoPorcentaje > 0
        ? roundTo(mensual * (1 - fundadores.descuentoPorcentaje / 100), step)
        : null;

    let separado = 0;
    for (const id of kit.incluyeAltas) {
      const included = altaById.get(id);
      if (!included) fail(`El kit "${kit.nombre}" incluye la alta inexistente "${id}".`);
      separado += included.precio;
    }

    return {
      ...kit,
      orden: Number(kit.orden ?? index * 10),
      alta,
      mensual,
      founderPrice,
      separado,
      ahorro: Math.max(0, separado - alta),
      ahorroPct: separado > 0 ? (1 - alta / separado) * 100 : 0
    };
  });

  kits.sort((a, b) => a.orden - b.orden);

  if (!Array.isArray(raw.extras) || !raw.extras.length) fail('Falta "extras" en data/precios.json.');
  const extras = raw.extras.map((extra, index) => {
    if (!extra.id) fail(`El extra #${index + 1} no tiene "id".`);
    if (!extra.nombre) fail(`El extra "${extra.id}" no tiene "nombre".`);
    if (!extra.descripcion) fail(`El extra "${extra.nombre}" no tiene "descripcion".`);
    if (!['mensual', 'hora'].includes(extra.tipo)) fail(`El extra "${extra.nombre}" tiene un "tipo" inválido.`);
    const precio = validateAmount(extra.precio, `Extra "${extra.nombre}"`, false);
    if (precio <= 0) fail(`El extra "${extra.nombre}" quedó con precio cero.`);
    return {
      ...extra,
      orden: Number(extra.orden ?? index * 10),
      precio
    };
  });

  extras.sort((a, b) => a.orden - b.orden);

  if (!Array.isArray(raw.crecimiento) || !raw.crecimiento.length) fail('Falta "crecimiento" en data/precios.json.');
  const growth = raw.crecimiento.map((item, index) => {
    if (!item.id) fail(`El producto de crecimiento #${index + 1} no tiene "id".`);
    if (!item.nombre) fail(`El producto "${item.id}" no tiene "nombre".`);
    if (!item.descripcion) fail(`El producto "${item.nombre}" no tiene "descripcion".`);
    if (!Array.isArray(item.incluye) || !item.incluye.length) fail(`El producto "${item.nombre}" no tiene "incluye".`);
    const alta = validateAmount(item.alta, `Producto "${item.nombre}" (alta)`, false);
    const mensual = validateAmount(item.mensual, `Producto "${item.nombre}" (mensual)`);
    if (alta <= 0) fail(`El producto "${item.nombre}" quedó con alta cero.`);
    if (mensual !== null && mensual <= 0) fail(`El producto "${item.nombre}" quedó con mensualidad cero.`);
    return {
      ...item,
      orden: Number(item.orden ?? index * 10),
      alta,
      mensual,
      desde: Boolean(item.desde)
    };
  });

  growth.sort((a, b) => a.orden - b.orden);

  const planMin = Math.min(...plans.map((plan) => plan.mensual));
  const planMax = Math.max(...plans.map((plan) => plan.mensual));

  return {
    meta: {
      ...meta,
      step,
      minimoPlan,
      minimoKit,
      avisoCancelacionDias,
      fundadores
    },
    plans,
    planById,
    altas,
    altaById,
    altaDesde,
    kits,
    extras,
    growth,
    planMin,
    planMax
  };
}

function generateIndexLead(model) {
  const { meta } = model;
  return `<p>Precios con IVA incluido. Los planes tienen mínimo de ${meta.minimoPlan} meses; los kits, ${meta.minimoKit}. La alta se paga una sola vez y depende de lo que ya tengas. Si vendés menos de Gs. 10 millones al mes, no te vendemos un plan: te armamos una alta única y pagás solo los cambios que necesitás.</p>`;
}

function generateIndexFounder(model) {
  const { meta } = model;
  const offer = meta.fundadores;
  if (!offer || offer.cupos <= 0 || offer.descuentoPorcentaje <= 0) {
    return '<!-- Oferta de fundadores desactivada en data/precios.json -->';
  }
  const clients = offer.cupos === 1 ? 'cliente' : 'clientes';
  const months = offer.meses === 1 ? 'mes' : 'meses';
  const installments =
    offer.cuotasSinInteres > 1 ? ` y alta en ${offer.cuotasSinInteres} cuotas sin interés` : '';
  return [
    '<div class="founder-banner" data-reveal>',
    `  <p><span class="founder-badge">Fundadores</span> <strong>Primeros ${offer.cupos} ${clients}: ${offer.descuentoPorcentaje}% de descuento los primeros ${offer.meses} ${months}${installments}.</strong></p>`,
    `  <a class="link-arrow" href="${whatsappLink(meta, 'Hola Digital Caos, quiero reservar un cupo fundador.')}" target="_blank" rel="noopener">`,
    '    Reservar mi cupo',
    `    ${ARROW_ICON}`,
    '  </a>',
    '</div>'
  ].join('\n');
}

function generatePlanCard(plan, model, { cta, delay = 0 }) {
  const { meta } = model;
  const message = `Hola Digital Caos, me interesa el Plan ${plan.nombre} (${formatGs(plan.mensual)}/mes). ¿Me contás cómo empezar?`;
  const buttonClass = plan.destacado ? 'btn btn--primary' : 'btn btn--ghost';
  const lines = [];

  lines.push(`<article class="plan${plan.destacado ? ' plan--featured' : ''}" data-reveal${delay ? ` style="--d: ${delay}ms"` : ''}>`);
  if (plan.insignia) lines.push(`  <span class="plan-badge">${esc(plan.insignia)}</span>`);
  lines.push(`  <h3 class="plan-name">${esc(plan.nombre)}</h3>`);
  lines.push(`  <p class="plan-desc">${esc(plan.para)}</p>`);
  lines.push(
    `  <p class="plan-price"><span class="currency">Gs.</span> ${formatNumber(plan.mensual)} <span class="period">/mes</span></p>`
  );
  lines.push(`  <p class="plan-setup">Alta única aparte · desde ${formatGs(model.altaDesde)}</p>`);
  lines.push(`  <p class="plan-ideal">${esc(plan.ideal)}</p>`);
  lines.push('  <ul class="plan-features">');
  for (const feature of plan.incluye) {
    lines.push(`    <li>${CHECK_ICON}${esc(feature)}</li>`);
  }
  lines.push('  </ul>');
  if (plan.nota) lines.push(`  <p class="plan-compare">${esc(plan.nota)}</p>`);
  lines.push(
    `  <a class="${buttonClass}" href="${whatsappLink(meta, message)}" target="_blank" rel="noopener">${cta} ${esc(plan.nombre)}</a>`
  );
  lines.push('</article>');
  return lines.join('\n');
}

function generateIndexPlans(model) {
  const lines = ['<div class="plans">'];
  model.plans.forEach((plan, index) => {
    lines.push(generatePlanCard(plan, model, { cta: 'Empezar con', delay: index * 80 }));
    if (index < model.plans.length - 1) lines.push('');
  });
  lines.push('</div>');
  return lines.join('\n');
}

function generateKitCard(kit, model, { href, cta, delay = 0, featureLimit = 5 }) {
  const lines = [];
  lines.push(`<article class="kit${kit.destacado ? ' kit--featured' : ''}" data-reveal${delay ? ` style="--d: ${delay}ms"` : ''}>`);
  if (kit.insignia) lines.push(`  <span class="kit-badge">${esc(kit.insignia)}</span>`);
  lines.push(`  <p class="kit-rubro">${esc(kit.para)}</p>`);
  lines.push(`  <h3 class="kit-name">${esc(kit.nombre)}</h3>`);
  lines.push(
    `  <p class="kit-price"><span class="currency">Gs.</span> ${formatNumber(kit.alta)} <span class="period">de alta</span></p>`
  );
  lines.push(`  <p class="kit-monthly">+ ${formatGs(kit.mensual)}/mes</p>`);
  if (kit.founderPrice !== null) {
    lines.push(`  <p class="kit-founder">Fundadores: ${formatGs(kit.founderPrice)}/mes</p>`);
  }
  lines.push(`  <p class="kit-compare">Suelto: ${formatGs(kit.separado)} · ahorrás ${formatGs(kit.ahorro)}</p>`);
  lines.push('  <ul class="plan-features kit-features">');
  for (const feature of kit.incluye.slice(0, featureLimit)) {
    lines.push(`    <li>${CHECK_ICON}${esc(feature)}</li>`);
  }
  lines.push('  </ul>');
  const external = href.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
  lines.push(`  <a class="btn btn--ghost" href="${href}"${external}>${esc(cta)}</a>`);
  lines.push('</article>');
  return lines.join('\n');
}

function generateIndexKits(model) {
  const lines = ['<div class="kits">'];
  model.kits.forEach((kit, index) => {
    lines.push(
      generateKitCard(kit, model, {
        href: 'catalogo.html#kits',
        cta: 'Ver el kit completo',
        delay: index * 70,
        featureLimit: 3
      })
    );
    if (index < model.kits.length - 1) lines.push('');
  });
  lines.push('</div>');
  return lines.join('\n');
}

function generateIndexFaqAlta(model) {
  const { meta } = model;
  const offer = meta.fundadores;
  const base =
    'La alta es el pago único por armar lo que tu negocio todavía no tiene: la web, el catálogo, la agenda, la ficha de Google o el WhatsApp ordenado. Después pagás solo la mensualidad.';
  if (!offer || offer.cupos <= 0 || offer.descuentoPorcentaje <= 0) {
    return `<p>${base}</p>`;
  }
  const months = offer.meses === 1 ? 'mes' : 'meses';
  const installments =
    offer.cuotasSinInteres > 1 ? ` y podés pagar la alta en ${offer.cuotasSinInteres} cuotas sin interés` : '';
  return `<p>${base} Los primeros ${offer.cupos} clientes fundadores tienen ${offer.descuentoPorcentaje}% de descuento en la mensualidad durante los primeros ${offer.meses} ${months}${installments}.</p>`;
}

function generateIndexFaqPlazos(model) {
  const { meta } = model;
  return `<p>Los planes tienen mínimo de ${meta.minimoPlan} meses; los kits, ${meta.minimoKit}. Después se renuevan mes a mes y podés cancelar con ${meta.avisoCancelacionDias} días de aviso. La alta se paga una sola vez.</p>`;
}

function generateCatalogLead(model) {
  return '<p class="lead">Precios en guaraníes, IVA incluido. Podés empezar con un plan mensual, un kit por rubro o una alta única. La pauta publicitaria se paga aparte y los cambios extra tienen precio claro.</p>';
}

function generateCatalogIntro(model) {
  return [
    '<div class="catalog-intro">',
    '  <div class="catalog-fact">',
    '    <strong>IVA incluido</strong>',
    '    <span>Todos los precios están en guaraníes y ya incluyen IVA.</span>',
    '  </div>',
    '  <div class="catalog-fact">',
    `    <strong>Planes desde ${formatGs(model.planMin)}/mes</strong>`,
    '    <span>Para negocios que venden desde Gs. 10 millones al mes.</span>',
    '  </div>',
    '  <div class="catalog-fact">',
    '    <strong>Alta única</strong>',
    '    <span>Se paga una vez. Después solo la mensualidad.</span>',
    '  </div>',
    '</div>'
  ].join('\n');
}

function generateCatalogPlans(model) {
  const { meta } = model;
  const lines = [
    '<!-- Planes mensuales -->',
    '<section class="section section--paper catalog-section" id="planes">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Planes mensuales</p>',
    '      <h2>Elegí cuánto querés delegar.</h2>',
    '      <p>Cuatro niveles, un solo proveedor. Todos incluyen hosting, WhatsApp, Google y soporte; cambia cuánto hacemos por vos.</p>',
    '    </div>',
    '',
    '<div class="plans">'
  ];

  model.plans.forEach((plan, index) => {
    lines.push(generatePlanCard(plan, model, { cta: 'Quiero el plan', delay: index * 80 }));
    if (index < model.plans.length - 1) lines.push('');
  });

  lines.push('</div>');
  lines.push('');
  lines.push(
    `    <p class="catalog-note"><strong>La alta se paga una sola vez</strong> y depende de lo que ya tengas. Si vendés menos de Gs. 10 millones al mes, no te vendemos un plan: te armamos una alta única y pagás los cambios que necesitás. Los planes tienen mínimo de ${meta.minimoPlan} meses.</p>`
  );
  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogAltas(model) {
  const lines = [
    '<!-- Altas únicas -->',
    '<section class="section catalog-section" id="altas">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Altas únicas</p>',
    '      <h2>Lo que se arma una vez y queda.</h2>',
    '      <p>Se paga una sola vez. Después solo la mensualidad del plan o kit que elijas. Se pueden combinar entre sí.</p>',
    '    </div>',
    '',
    '    <div class="catalog-block" data-reveal>',
    '      <div class="table-wrap" role="region" aria-label="Precios de altas únicas" tabindex="0">',
    '        <table class="price-table services-table altas-table">',
    '          <caption>Altas únicas</caption>',
    '          <thead>',
    '            <tr>',
    '              <th scope="col">Alta</th>',
    '              <th scope="col">Qué incluye</th>',
    '              <th scope="col">Precio único</th>',
    '            </tr>',
    '          </thead>',
    '          <tbody>'
  ];

  for (const alta of model.altas) {
    const bundle =
      alta.separado !== null
        ? `<small>Suelto: ${formatGs(alta.separado)} · ahorrás ${formatGs(alta.ahorro)}</small>`
        : '';
    lines.push('            <tr>');
    lines.push(`              <th scope="row">${esc(alta.nombre)}</th>`);
    lines.push(`              <td data-label="Qué incluye">${esc(alta.descripcion)}</td>`);
    lines.push(`              <td class="price" data-label="Precio único">${formatGs(alta.precio)}${bundle}</td>`);
    lines.push('            </tr>');
  }

  lines.push('          </tbody>');
  lines.push('        </table>');
  lines.push('      </div>');
  lines.push('    </div>');
  lines.push('');
  lines.push(
    '    <p class="catalog-note">La alta inicial más económica es <strong>Que te encuentren</strong>, con la ficha de Google. Si ya tenés web y WhatsApp en orden, podés arrancar solo con la mensualidad.</p>'
  );
  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogKits(model) {
  const { meta } = model;
  const lines = [
    '<!-- Kits por rubro -->',
    '<section class="section section--paper catalog-section" id="kits">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Kits por rubro</p>',
    '      <h2>Tu negocio, con su kit puesto.</h2>',
    '      <p>La alta y la mensualidad armadas para un rubro específico. Si tu negocio no entra en ninguno, se arma un combo con altas sueltas.</p>',
    '    </div>',
    '',
    '<div class="kits">'
  ];

  model.kits.forEach((kit, index) => {
    lines.push(
      generateKitCard(kit, model, {
        href: whatsappLink(meta, `Hola Digital Caos, me interesa el kit ${kit.nombre} (${formatGs(kit.alta)} de alta + ${formatGs(kit.mensual)}/mes). ¿Me contás cómo empezar?`),
        cta: 'Quiero este kit',
        delay: index * 70,
        featureLimit: 5
      })
    );
    if (index < model.kits.length - 1) lines.push('');
  });

  lines.push('</div>');
  lines.push('');
  const installments =
    meta.fundadores.cuotasSinInteres > 1
      ? ` La alta se puede pagar en ${meta.fundadores.cuotasSinInteres} cuotas sin interés con los cupos fundadores.`
      : '';
  lines.push(
    `    <p class="catalog-note">Los kits tienen mínimo de ${meta.minimoKit} meses.${installments} La columna "suelto" suma las altas que incluye el kit, sin descuento.</p>`
  );
  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogExtras(model) {
  const lines = [
    '<!-- Extras -->',
    '<section class="section catalog-section" id="extras">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Extras</p>',
    '      <h2>Lo que se suma cuando hace falta.</h2>',
    '      <p>Precios por mes o por hora. Se agregan a cualquier plan o kit, sin renegociar todo.</p>',
    '    </div>',
    '',
    '    <div class="catalog-block" data-reveal>',
    '      <div class="table-wrap" role="region" aria-label="Precios de extras" tabindex="0">',
    '        <table class="price-table services-table extras-table">',
    '          <caption>Extras</caption>',
    '          <thead>',
    '            <tr>',
    '              <th scope="col">Extra</th>',
    '              <th scope="col">Qué es</th>',
    '              <th scope="col">Precio</th>',
    '            </tr>',
    '          </thead>',
    '          <tbody>'
  ];

  for (const extra of model.extras) {
    const unit = extra.tipo === 'mensual' ? 'por mes' : 'por hora';
    lines.push('            <tr>');
    lines.push(`              <th scope="row">${esc(extra.nombre)}</th>`);
    lines.push(`              <td data-label="Qué es">${esc(extra.descripcion)}</td>`);
    lines.push(`              <td class="price" data-label="Precio">${formatGs(extra.precio)} <small>${unit}</small></td>`);
    lines.push('            </tr>');
  }

  lines.push('          </tbody>');
  lines.push('        </table>');
  lines.push('      </div>');
  lines.push('    </div>');
  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogGrowth(model) {
  const lines = [
    '<!-- Crecimiento -->',
    '<section class="section section--paper catalog-section" id="crecimiento">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Crecimiento</p>',
    '      <h2>Para el siguiente salto.</h2>',
    '      <p>Cuando lo básico ya funciona y querés vender más, salir primero en tu zona o automatizar el seguimiento.</p>',
    '    </div>',
    '',
    '    <div class="catalog-block" data-reveal>',
    '      <div class="table-wrap" role="region" aria-label="Precios de productos de crecimiento" tabindex="0">',
    '        <table class="price-table growth-table">',
    '          <caption>Productos de crecimiento</caption>',
    '          <thead>',
    '            <tr>',
    '              <th scope="col">Producto</th>',
    '              <th scope="col">Qué incluye</th>',
    '              <th scope="col">Alta única</th>',
    '              <th scope="col">Mensual</th>',
    '            </tr>',
    '          </thead>',
    '          <tbody>'
  ];

  for (const item of model.growth) {
    lines.push('            <tr>');
    lines.push(`              <th scope="row">${esc(item.nombre)}</th>`);
    lines.push('              <td data-label="Qué incluye">');
    lines.push(`                <p class="cell-desc">${esc(item.descripcion)}</p>`);
    lines.push('                <ul class="cell-list">');
    for (const feature of item.incluye) {
      lines.push(`                  <li>${esc(feature)}</li>`);
    }
    lines.push('                </ul>');
    lines.push('              </td>');
    lines.push(
      `              <td class="price" data-label="Alta única">${item.desde ? 'Desde ' : ''}${formatGs(item.alta)}</td>`
    );
    if (item.mensual === null) {
      lines.push('              <td class="na" data-label="Mensual">—</td>');
    } else {
      lines.push(`              <td class="price" data-label="Mensual">${formatGs(item.mensual)}</td>`);
    }
    lines.push('            </tr>');
  }

  lines.push('          </tbody>');
  lines.push('        </table>');
  lines.push('      </div>');
  lines.push('    </div>');
  lines.push('');
  lines.push(
    '    <p class="catalog-note">La pauta publicitaria se paga aparte. Los sistemas a medida se presupuestan según alcance; el mantenimiento se cotiza por hora o con un plan aparte.</p>'
  );
  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogFounders(model) {
  const { meta } = model;
  const offer = meta.fundadores;
  if (!offer || offer.cupos <= 0 || offer.descuentoPorcentaje <= 0) {
    return '<span id="fundadores" hidden></span>';
  }

  const months = offer.meses === 1 ? 'mes' : 'meses';
  const installments =
    offer.cuotasSinInteres > 1
      ? ` La alta se puede pagar en ${offer.cuotasSinInteres} cuotas sin interés.`
      : '';
  const lines = [
    '<!-- Oferta de fundadores -->',
    '<section class="section" id="fundadores">',
    '  <div class="wrap">',
    '    <div class="founder-offer" data-reveal>',
    '      <p class="eyebrow">Oferta de fundadores</p>',
    `      <h2>Los primeros ${offer.cupos} tienen ${offer.descuentoPorcentaje}% de descuento.</h2>`,
    `      <p class="lead">En la mensualidad, durante los primeros ${offer.meses} ${months}. Desde el mes ${offer.meses + 1} pagan el precio normal.${installments}</p>`,
    '',
    '      <div class="table-wrap" role="region" aria-label="Precios de la oferta de fundadores" tabindex="0">',
    '        <table class="price-table founder-table">',
    '          <caption>Precios de la oferta de fundadores</caption>',
    '          <thead>',
    '            <tr>',
    '              <th scope="col">Plan o kit</th>',
    '              <th scope="col">Precio normal</th>',
    `              <th scope="col">Primeros ${offer.meses} ${months}</th>`,
    '            </tr>',
    '          </thead>',
    '          <tbody>'
  ];

  const offers = [
    ...model.plans.map((plan) => ({ nombre: plan.nombre, mensual: plan.mensual, founderPrice: plan.founderPrice })),
    ...model.kits.map((kit) => ({ nombre: `Kit ${kit.nombre}`, mensual: kit.mensual, founderPrice: kit.founderPrice }))
  ];

  for (const item of offers) {
    lines.push('            <tr>');
    lines.push(`              <th scope="row">${esc(item.nombre)}</th>`);
    lines.push(`              <td data-label="Precio normal">${formatGs(item.mensual)}</td>`);
    lines.push(`              <td class="price" data-label="Primeros ${offer.meses} ${months}">${formatGs(item.founderPrice)}</td>`);
    lines.push('            </tr>');
  }

  lines.push('          </tbody>');
  lines.push('        </table>');
  lines.push('      </div>');
  lines.push('');
  lines.push(
    '      <p class="catalog-note">El descuento aplica a planes y kits. No aplica a altas únicas, pauta ni extras.</p>'
  );
  lines.push('      <div class="catalog-actions">');
  lines.push(
    `        <a class="btn btn--primary" href="${whatsappLink(meta, 'Hola Digital Caos, quiero reservar un cupo fundador.')}" target="_blank" rel="noopener">Reservar mi cupo fundador</a>`
  );
  lines.push('      </div>');
  lines.push('    </div>');
  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogJsonLd(model) {
  const object = {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Catálogo de servicios y precios de Digital Caos',
    url: `${SITIO}/catalogo`,
    itemListElement: model.plans.map((plan) => ({
      '@type': 'Offer',
      name: `Plan ${plan.nombre}`,
      price: String(plan.mensual),
      priceCurrency: 'PYG',
      description: plan.schemaDescripcion ?? plan.incluye.join('. '),
      url: `${SITIO}/catalogo#planes`
    }))
  };
  const json = JSON.stringify(object, null, 2)
    .split('\n')
    .map((line) => `  ${line}`)
    .join('\n');
  return `<script type="application/ld+json">\n${json}\n</script>`;
}

function replaceRegion(html, name, content) {
  const start = `<!-- PRECIOS:INICIO ${name} -->`;
  const end = `<!-- PRECIOS:FIN ${name} -->`;
  const startIndex = html.indexOf(start);
  if (startIndex === -1) fail(`Falta la marca "${start}".`);
  if (html.indexOf(start, startIndex + start.length) !== -1) fail(`La marca "${start}" está repetida.`);
  const endIndex = html.indexOf(end, startIndex + start.length);
  if (endIndex === -1) fail(`Falta la marca "${end}".`);

  const lineStart = html.lastIndexOf('\n', startIndex) + 1;
  const indent = html.slice(lineStart, startIndex);
  const endLineStart = html.lastIndexOf('\n', endIndex) + 1;
  const endIndent = html.slice(endLineStart, endIndex);

  const body = content
    .replace(/\r\n/g, '\n')
    .trim()
    .split('\n')
    .map((line) => (line.trim() === '' ? '' : indent + line))
    .join('\n');

  return `${html.slice(0, startIndex + start.length)}\n${body}\n${endIndent}${html.slice(endIndex)}`;
}

function updateIndexJsonLd(html, model) {
  const min = model.planMin;
  const max = model.planMax;
  const range = min === max ? `Gs. ${formatNumber(min)}` : `Gs. ${formatNumber(min)}–${formatNumber(max)}`;
  const pattern = /("priceRange"\s*:\s*")[^"]*(")/;
  if (!pattern.test(html)) fail('No encontré "priceRange" en el JSON-LD de index.html.');
  return html.replace(pattern, (match, before, after) => `${before}${range}${after}`);
}

function readFile(file) {
  return fs.readFileSync(path.join(ROOT, file), 'utf8');
}

function writeFile(file, content, eol) {
  const absolute = path.join(ROOT, file);
  const normalized = content.replace(/\r\n/g, '\n').replace(/\n/g, eol);
  const current = fs.existsSync(absolute) ? fs.readFileSync(absolute, 'utf8') : null;
  if (current === normalized) return false;
  fs.writeFileSync(absolute, normalized, 'utf8');
  return true;
}

function detectEol(content) {
  return content.includes('\r\n') ? '\r\n' : '\n';
}

/* Host absoluto que ya usa el archivo: la canonical en el HTML, el primer <loc>
   en el sitemap. Sirve para migrar de dominio sin tocar cada página a mano. */
function siteBase(content) {
  const canonical = content.match(/<link rel="canonical" href="(https:\/\/[^/"]+)/);
  if (canonical) return canonical[1];
  const loc = content.match(/<loc>(https:\/\/[^/]+)/);
  return loc ? loc[1] : null;
}

function syncSitio(content) {
  const base = siteBase(content);
  if (!base || base === SITIO) return content;
  return content.split(base).join(SITIO);
}

function main() {
  const raw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const model = buildModel(raw);

  const indexSource = readFile('index.html');
  const catalogSource = readFile('catalogo.html');
  const diagnosticoSource = readFile('diagnostico.html');
  const privacidadSource = readFile('privacidad.html');
  const sitemapSource = readFile('sitemap.xml');

  let index = indexSource;
  index = replaceRegion(index, 'index-lead', generateIndexLead(model));
  index = replaceRegion(index, 'index-fundadores', generateIndexFounder(model));
  index = replaceRegion(index, 'index-planes', generateIndexPlans(model));
  index = replaceRegion(index, 'index-kits', generateIndexKits(model));
  index = replaceRegion(index, 'index-faq-alta', generateIndexFaqAlta(model));
  index = replaceRegion(index, 'index-faq-plazos', generateIndexFaqPlazos(model));
  index = updateIndexJsonLd(index, model);

  let catalog = catalogSource;
  catalog = replaceRegion(catalog, 'catalogo-jsonld', generateCatalogJsonLd(model));
  catalog = replaceRegion(catalog, 'catalogo-lead', generateCatalogLead(model));
  catalog = replaceRegion(catalog, 'catalogo-intro', generateCatalogIntro(model));
  catalog = replaceRegion(catalog, 'catalogo-planes', generateCatalogPlans(model));
  catalog = replaceRegion(catalog, 'catalogo-altas', generateCatalogAltas(model));
  catalog = replaceRegion(catalog, 'catalogo-kits', generateCatalogKits(model));
  catalog = replaceRegion(catalog, 'catalogo-extras', generateCatalogExtras(model));
  catalog = replaceRegion(catalog, 'catalogo-crecimiento', generateCatalogGrowth(model));
  catalog = replaceRegion(catalog, 'catalogo-fundadores', generateCatalogFounders(model));

  if (!/^\d{4}-\d{2}-\d{2}$/.test(model.meta.actualizado ?? '')) {
    fail('"meta.actualizado" tiene que tener el formato AAAA-MM-DD.');
  }
  const sitemap = sitemapSource.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${model.meta.actualizado}</lastmod>`);

  const outputs = [
    ['index.html', syncSitio(index), detectEol(indexSource)],
    ['catalogo.html', syncSitio(catalog), detectEol(catalogSource)],
    ['diagnostico.html', syncSitio(diagnosticoSource), detectEol(diagnosticoSource)],
    ['privacidad.html', syncSitio(privacidadSource), detectEol(privacidadSource)],
    ['sitemap.xml', syncSitio(sitemap), detectEol(sitemapSource)]
  ];

  const changed = outputs
    .filter(([file, content, eol]) => writeFile(file, content, eol))
    .map(([file]) => file);

  console.log('Precios · Digital Caos');
  console.log(`Base: data/precios.json (${model.meta.actualizado})`);
  console.log('');
  console.log('Planes');
  for (const plan of model.plans) {
    console.log(
      `  ${plan.nombre.padEnd(20)} ${formatGs(plan.mensual).padEnd(12)}/mes  ·  fundadores ${formatGs(plan.founderPrice)}`
    );
  }
  console.log('');
  console.log('Kits');
  for (const kit of model.kits) {
    console.log(
      `  ${kit.nombre.padEnd(20)} ${formatGs(kit.alta).padEnd(12)} + ${formatGs(kit.mensual).padEnd(12)}/mes  ·  suelto ${formatGs(kit.separado)}`
    );
  }
  console.log('');
  console.log(`Alta inicial desde ${formatGs(model.altaDesde)} · ${model.altas.length} altas · ${model.extras.length} extras · ${model.growth.length} productos de crecimiento`);
  console.log(changed.length ? `Actualizado: ${changed.join(', ')}` : 'Sin cambios: la web ya estaba al día.');
}

export { buildModel, formatGs, formatNumber, roundTo, SITIO };

const entry = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entry && path.resolve(fileURLToPath(import.meta.url)) === entry) {
  main();
}
