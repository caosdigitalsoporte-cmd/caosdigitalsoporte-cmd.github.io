#!/usr/bin/env node
/**
 * Genera las partes de la web que dependen de los precios.
 *
 * Fuente única: data/precios.json
 * Salida: index.html, catalogo.html y sitemap.xml (todo estático).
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

const numberFormat = new Intl.NumberFormat('es-PY');

const CHECK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

const ARROW_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

const ICONS = {
  web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  whatsapp:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 9 9 0 0 1-3.8-.8L3 21l1.9-5.1a8.4 8.4 0 0 1-.9-3.9A8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5Z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg>',
  google:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  informes:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  soporte:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
  extras:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11v2a1 1 0 0 0 1 1h2l4 3V7L6 10H4a1 1 0 0 0-1 1Z"/><path d="M14 7.5a6 6 0 0 1 0 9M17 5a10 10 0 0 1 0 14"/></svg>',
  default:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5"/></svg>'
};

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

function pctSpan(values) {
  const rounded = values.map((value) => Math.round(value));
  const min = Math.min(...rounded);
  const max = Math.max(...rounded);
  return {
    min,
    max,
    between: min === max ? `${min}%` : `entre ${min}% y ${max}%`
  };
}

function fill(template, values) {
  return String(template ?? '').replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match
  );
}

function joinNames(names) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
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

function buildModel(raw) {
  if (!raw || typeof raw !== 'object') fail('La base de precios está vacía o no es un objeto JSON.');
  const meta = raw.meta;
  if (!meta) fail('Falta "meta" en data/precios.json.');
  if (!meta.empresa) fail('Falta "meta.empresa".');
  if (!meta.whatsapp) fail('Falta "meta.whatsapp".');

  const step = Number(meta.redondeo ?? DEFAULT_STEP);
  if (!Number.isFinite(step) || step <= 0) fail('"meta.redondeo" tiene que ser un número mayor que cero.');

  const minimoMensual = Number(meta.minimoMensual ?? 0);
  const minimoPaquete = Number(meta.minimoPaquete ?? 0);
  const avisoCancelacionDias = Number(meta.avisoCancelacionDias ?? 30);
  if (!Number.isFinite(minimoMensual) || minimoMensual < 0) fail('"meta.minimoMensual" inválido.');
  if (!Number.isFinite(minimoPaquete) || minimoPaquete < 0) fail('"meta.minimoPaquete" inválido.');
  if (!Number.isFinite(avisoCancelacionDias) || avisoCancelacionDias < 0) fail('"meta.avisoCancelacionDias" inválido.');

  const fundadores = {
    cupos: Number(meta.fundadores?.cupos ?? 0),
    descuentoPorcentaje: Number(meta.fundadores?.descuentoPorcentaje ?? 0),
    meses: Number(meta.fundadores?.meses ?? 0)
  };
  if (!Number.isFinite(fundadores.cupos) || fundadores.cupos < 0) fail('"meta.fundadores.cupos" inválido.');
  if (!Number.isFinite(fundadores.descuentoPorcentaje) || fundadores.descuentoPorcentaje < 0 || fundadores.descuentoPorcentaje > 100) {
    fail('"meta.fundadores.descuentoPorcentaje" tiene que estar entre 0 y 100.');
  }
  if (!Number.isFinite(fundadores.meses) || fundadores.meses < 0) fail('"meta.fundadores.meses" inválido.');
  if (fundadores.cupos > 0 && fundadores.meses === 0) fail('La oferta de fundadores tiene cupos pero no tiene meses.');

  if (!Array.isArray(raw.secciones) || !raw.secciones.length) fail('Falta "secciones" en data/precios.json.');
  const sections = raw.secciones.map((section, index) => {
    if (!section.id) fail(`La sección #${index + 1} no tiene "id".`);
    if (!section.nombre) fail(`La sección "${section.id}" no tiene "nombre".`);
    return {
      ...section,
      orden: Number(section.orden ?? index * 10)
    };
  });
  const sectionIds = new Set();
  for (const section of sections) {
    if (sectionIds.has(section.id)) fail(`La sección "${section.id}" está repetida.`);
    sectionIds.add(section.id);
  }

  if (!Array.isArray(raw.servicios) || !raw.servicios.length) fail('Falta "servicios" en data/precios.json.');
  const services = raw.servicios.map((service, index) => {
    if (!service.id) fail(`El servicio #${index + 1} no tiene "id".`);
    if (!service.nombre) fail(`El servicio "${service.id}" no tiene "nombre".`);
    if (!service.incluye) fail(`El servicio "${service.nombre}" no tiene "incluye".`);
    if (!sectionIds.has(service.seccion)) fail(`El servicio "${service.nombre}" apunta a la sección inexistente "${service.seccion}".`);
    const normalized = {
      ...service,
      unico: validateAmount(service.unico, `Servicio "${service.nombre}" (pago único)`),
      mensual: validateAmount(service.mensual, `Servicio "${service.nombre}" (mensual)`),
      orden: Number(service.orden ?? index * 10)
    };
    if (normalized.unico === null && normalized.mensual === null && !normalized.mensualTexto) {
      fail(`El servicio "${service.nombre}" no tiene precio ni texto de incluido.`);
    }
    return normalized;
  });
  const serviceById = new Map();
  for (const service of services) {
    if (serviceById.has(service.id)) fail(`El servicio "${service.id}" está repetido.`);
    serviceById.set(service.id, service);
  }

  function totalFor(items, mode, label) {
    if (!Array.isArray(items)) fail(`${label}: falta la lista de "items".`);
    let total = 0;
    for (const item of items) {
      const service = serviceById.get(item.servicio);
      if (!service) fail(`${label}: el servicio "${item.servicio}" no existe.`);
      const quantity = Number(item.cantidad ?? 1);
      const factor = Number(item.factor ?? 1);
      if (!Number.isFinite(quantity) || quantity < 0) fail(`${label}: cantidad inválida para "${service.nombre}".`);
      if (!Number.isFinite(factor) || factor < 0) fail(`${label}: factor inválido para "${service.nombre}".`);

      let price;
      if (mode === 'mensual') {
        price = item.soloUnico ? service.unico : service.mensual;
      } else if (mode === 'unico') {
        price = item.soloMensual ? service.mensual : service.unico;
      } else {
        if (item.soloMensual) price = service.mensual;
        else if (item.soloUnico) price = service.unico;
        else price = service.unico ?? service.mensual;
      }

      if (price === null || price === undefined) {
        fail(`${label}: el servicio "${service.nombre}" no tiene precio para el cálculo (${mode}).`);
      }
      total += price * quantity * factor;
    }
    return total;
  }

  if (!Array.isArray(raw.planes) || !raw.planes.length) fail('Falta "planes" en data/precios.json.');
  const plans = raw.planes.map((plan, index) => {
    if (!plan.id) fail(`El plan #${index + 1} no tiene "id".`);
    if (!plan.nombre) fail(`El plan "${plan.id}" no tiene "nombre".`);
    if (!plan.descripcion) fail(`El plan "${plan.nombre}" no tiene "descripcion".`);
    if (!Array.isArray(plan.caracteristicas)) fail(`El plan "${plan.nombre}" no tiene "caracteristicas".`);
    if (!plan.mensual || !plan.activacion) fail(`El plan "${plan.nombre}" necesita "mensual" y "activacion".`);

    const monthlySeparate = totalFor(plan.mensual.items, 'mensual', `Plan ${plan.nombre} · mensual`);
    const activationSeparate = totalFor(plan.activacion.items, 'unico', `Plan ${plan.nombre} · activación`);

    const monthly = resolvePrice(plan.mensual, monthlySeparate, `Plan ${plan.nombre} · mensual`, step);
    const activation = resolvePrice(plan.activacion, activationSeparate, `Plan ${plan.nombre} · activación`, step);

    if (monthly <= 0) fail(`El plan "${plan.nombre}" quedó con mensualidad cero.`);
    if (activation <= 0) fail(`El plan "${plan.nombre}" quedó con activación cero.`);

    const founderPrice =
      fundadores.cupos > 0 && fundadores.descuentoPorcentaje > 0
        ? roundTo(monthly * (1 - fundadores.descuentoPorcentaje / 100), step)
        : null;

    return {
      ...plan,
      orden: Number(plan.orden ?? index * 10),
      monthly,
      monthlySeparate,
      monthlySeparateDisplay: roundTo(monthlySeparate, step),
      monthlySavingsPct: monthlySeparate > 0 ? (1 - monthly / monthlySeparate) * 100 : 0,
      activation,
      activationSeparate,
      activationSeparateDisplay: roundTo(activationSeparate, step),
      activationSavingsPct: activationSeparate > 0 ? (1 - activation / activationSeparate) * 100 : 0,
      founderPrice
    };
  });

  plans.sort((a, b) => a.orden - b.orden);
  const planById = new Map();
  for (const plan of plans) {
    if (planById.has(plan.id)) fail(`El plan "${plan.id}" está repetido.`);
    planById.set(plan.id, plan);
  }

  for (const plan of plans) {
    if (!plan.heredaDe) continue;
    if (plan.heredaDe === plan.id) fail(`El plan "${plan.nombre}" no puede heredar de sí mismo.`);
    if (!planById.has(plan.heredaDe)) fail(`El plan "${plan.nombre}" hereda del plan inexistente "${plan.heredaDe}".`);
  }

  const tableRows = Array.isArray(raw.tablaPaquetes) ? raw.tablaPaquetes : [];

  let comparison = null;
  if (raw.comparacion) {
    if (!raw.comparacion.competidor) fail('La comparación no tiene "competidor".');
    const months = Number(raw.comparacion.meses ?? 0);
    if (!Number.isFinite(months) || months <= 0) fail('La comparación no tiene "meses" válidos.');
    if (!Array.isArray(raw.comparacion.filas)) fail('La comparación no tiene "filas".');
    comparison = {
      ...raw.comparacion,
      meses: months,
      titulo: raw.comparacion.titulo ?? 'Más servicios por menos, en {meses} meses.',
      lead: raw.comparacion.lead ?? 'Comparación de costos a {meses} meses con {competidor}.',
      nota: raw.comparacion.nota ?? '',
      rows: raw.comparacion.filas.map((row, index) => {
        if (!row.etiqueta) fail(`La fila #${index + 1} de la comparación no tiene "etiqueta".`);
        return {
          ...row,
          total: roundTo(totalFor(row.items, 'auto', `Comparación · fila "${row.etiqueta}"`), step)
        };
      })
    };
  }

  const monthlySpan = pctSpan(plans.map((plan) => plan.monthlySavingsPct));
  const activationSpan = pctSpan(plans.map((plan) => plan.activationSavingsPct));

  return {
    meta: {
      ...meta,
      minimoMensual,
      minimoPaquete,
      avisoCancelacionDias,
      fundadores,
      step
    },
    sections: sections.sort((a, b) => a.orden - b.orden),
    services,
    serviceById,
    plans,
    planById,
    tableRows,
    comparison,
    notaPaquetes: raw.notaPaquetes ?? '',
    monthlySpan,
    activationSpan
  };
}

function resolvePrice(block, separate, label, step) {
  const mode = block.modo;
  if (mode === 'fijo') {
    const fixed = validateAmount(block.precioFijo ?? block.precio, `${label} (precio fijo)`, false);
    return fixed;
  }
  if (mode === 'descuento') {
    const percentage = Number(block.descuentoPorcentaje);
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      fail(`${label}: "descuentoPorcentaje" tiene que estar entre 0 y 100.`);
    }
    if (separate <= 0) fail(`${label}: la suma de servicios es cero y no se puede aplicar el descuento.`);
    return roundTo(separate * (1 - percentage / 100), step);
  }
  fail(`${label}: modo "${mode}" desconocido. Usá "fijo" o "descuento".`);
}

function priceCell(value, unit, text) {
  if (text) return `<td class="included cell-wrap">${esc(text)}</td>`;
  if (value === null || value === undefined) return '<td class="na">—</td>';
  const suffix = unit ? ` <small>${esc(unit)}</small>` : '';
  return `<td class="price">${formatGs(value)}${suffix}</td>`;
}

function planFeatures(plan, planById) {
  const features = [];
  if (plan.heredaDe) {
    const parent = planById.get(plan.heredaDe);
    features.push(`Todo lo del Plan ${parent.nombre}`);
  }
  features.push(...plan.caracteristicas);
  return features;
}

function whatsappLink(meta, text) {
  return `https://wa.me/${meta.whatsapp}?text=${encodeURIComponent(text)}`;
}

function generateIndexLead(model) {
  const { meta } = model;
  return `<p>Precios con IVA incluido. Los paquetes tienen mínimo de ${meta.minimoPaquete} meses y una activación única; los servicios sueltos, mínimo de ${meta.minimoMensual} meses pagados por adelantado. Elegí el que se ajuste a tu negocio; si no sabés, te ayudamos en el diagnóstico.</p>`;
}

function generateIndexFounder(model) {
  const { meta } = model;
  const offer = meta.fundadores;
  if (!offer || offer.cupos <= 0 || offer.descuentoPorcentaje <= 0) {
    return '<!-- Oferta de fundadores desactivada en data/precios.json -->';
  }
  const clients = offer.cupos === 1 ? 'cliente' : 'clientes';
  const months = offer.meses === 1 ? 'mes' : 'meses';
  return [
    '<div class="founder-banner" data-reveal>',
    `  <p><span class="founder-badge">Fundadores</span> <strong>Primeros ${offer.cupos} ${clients}: ${offer.descuentoPorcentaje}% de descuento los primeros ${offer.meses} ${months}.</strong></p>`,
    `  <a class="link-arrow" href="${whatsappLink(meta, 'Hola Digital Caos, quiero reservar un cupo fundador.')}" target="_blank" rel="noopener">`,
    '    Reservar mi cupo',
    `    ${ARROW_ICON}`,
    '  </a>',
    '</div>'
  ].join('\n');
}

function generateIndexPlans(model) {
  const { meta, plans, planById } = model;
  const lines = ['<div class="plans">'];

  plans.forEach((plan, index) => {
    const delay = index > 0 ? ` style="--d: ${index * 80}ms"` : '';
    const buttonClass = plan.destacado ? 'btn btn--primary' : 'btn btn--ghost';
    const message = `Hola Digital Caos, me interesa el Plan ${plan.nombre} (${formatGs(plan.monthly)}/mes). ¿Me contás cómo empezar?`;

    lines.push(`  <article class="plan${plan.destacado ? ' plan--featured' : ''}" data-reveal${delay}>`);
    if (plan.insignia) lines.push(`    <span class="plan-badge">${esc(plan.insignia)}</span>`);
    lines.push(`    <h3 class="plan-name">${esc(plan.nombre)}</h3>`);
    lines.push(`    <p class="plan-desc">${esc(plan.descripcion)}</p>`);
    lines.push(
      `    <p class="plan-price"><span class="currency">Gs.</span> ${formatNumber(plan.monthly)} <span class="period">/mes</span></p>`
    );
    lines.push(`    <p class="plan-setup">Activación única: ${formatGs(plan.activation)}</p>`);
    lines.push(`    <p class="plan-compare">Por separado: ${formatGs(plan.monthlySeparateDisplay)}/mes</p>`);
    lines.push('    <ul class="plan-features">');
    for (const feature of planFeatures(plan, planById)) {
      lines.push(`      <li>${CHECK_ICON}${esc(feature)}</li>`);
    }
    lines.push('    </ul>');
    if (plan.nota) lines.push(`    <p class="plan-compare">${esc(plan.nota)}</p>`);
    lines.push(
      `    <a class="${buttonClass}" href="${whatsappLink(meta, message)}" target="_blank" rel="noopener">Empezar con ${esc(plan.nombre)}</a>`
    );
    lines.push('  </article>');
    if (index < plans.length - 1) lines.push('');
  });

  lines.push('</div>');
  return lines.join('\n');
}

function generateIndexFaqActivation(model) {
  const { meta } = model;
  const offer = meta.fundadores;
  if (!offer || offer.cupos <= 0 || offer.descuentoPorcentaje <= 0) {
    return '<p>Es el pago único por armar la web, configurar el bot y dejar todo funcionando.</p>';
  }
  const clients = offer.cupos === 1 ? 'cliente' : 'clientes';
  const months = offer.meses === 1 ? 'mes' : 'meses';
  return `<p>Es el pago único por armar la web, configurar el bot y dejar todo funcionando. Los primeros ${offer.cupos} ${clients} fundadores tienen ${offer.descuentoPorcentaje}% de descuento en la mensualidad durante los primeros ${offer.meses} ${months}.</p>`;
}

function generateIndexFaqPlazos(model) {
  const { meta } = model;
  return `<p>Los paquetes tienen mínimo de ${meta.minimoPaquete} meses; los servicios sueltos, mínimo de ${meta.minimoMensual} meses pagados por adelantado. Después se renuevan mes a mes y podés cancelar con ${meta.avisoCancelacionDias} días de aviso.</p>`;
}

function generateCatalogLead(model) {
  const { meta } = model;
  return `<p class="lead">Precios en guaraníes, IVA incluido. Cada servicio se contrata por separado o dentro de un paquete. Las mensualidades tienen mínimo de ${meta.minimoMensual} meses y se pagan por adelantado.</p>`;
}

function generateCatalogIntro(model) {
  const { meta } = model;
  return [
    '<div class="catalog-intro">',
    '  <div class="catalog-fact">',
    '    <strong>IVA incluido</strong>',
    '    <span>Todos los precios están en guaraníes y ya incluyen IVA.</span>',
    '  </div>',
    '  <div class="catalog-fact">',
    `    <strong>Mínimo ${meta.minimoMensual} meses</strong>`,
    '    <span>En servicios mensuales sueltos, pagados por adelantado.</span>',
    '  </div>',
    '  <div class="catalog-fact">',
    `    <strong>Mínimo ${meta.minimoPaquete} meses</strong>`,
    '    <span>En paquetes, con una activación única al inicio.</span>',
    '  </div>',
    '</div>'
  ].join('\n');
}

function generateCatalogServices(model) {
  const { sections, services } = model;
  const web = model.serviceById.get('web-1');
  const hosting = model.serviceById.get('hosting');
  const intro =
    web && hosting && web.unico !== null && hosting.mensual !== null
      ? `La web sola cuesta ${formatGs(web.unico)} una vez más ${formatGs(hosting.mensual)} al mes; el resto se suma solo si el negocio lo necesita.`
      : 'Cada servicio se contrata por separado y se suma solo si el negocio lo necesita.';

  const lines = [
    '<!-- Servicios por separado -->',
    '<section class="section catalog-section" id="servicios">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Servicios por separado</p>',
    '      <h2>Armá tu combo.</h2>',
    `      <p>${esc(intro)}</p>`,
    '    </div>'
  ];

  for (const section of sections) {
    const items = services
      .filter((service) => service.seccion === section.id)
      .sort((a, b) => a.orden - b.orden);
    if (!items.length) continue;

    const label = section.aria ?? `Precios de ${section.nombre}`;
    lines.push('');
    lines.push(`    <article class="catalog-block" id="${esc(section.id)}" data-reveal>`);
    lines.push('      <div class="catalog-block-head">');
    lines.push('        <div class="catalog-block-icon">');
    lines.push(`          ${ICONS[section.icono] ?? ICONS.default}`);
    lines.push('        </div>');
    lines.push('        <div>');
    lines.push(`          <h3>${esc(section.nombre)}</h3>`);
    lines.push(`          <p>${esc(section.descripcion ?? '')}</p>`);
    lines.push('        </div>');
    lines.push('      </div>');
    lines.push(`      <div class="table-wrap" role="region" aria-label="${esc(label)}" tabindex="0">`);
    lines.push('        <table class="price-table services-table">');
    lines.push(`          <caption>${esc(label)}</caption>`);
    lines.push('          <thead>');
    lines.push('            <tr>');
    lines.push('              <th scope="col">Servicio</th>');
    lines.push('              <th scope="col">Incluye</th>');
    lines.push('              <th scope="col">Pago único</th>');
    lines.push('              <th scope="col">Mensual</th>');
    lines.push('            </tr>');
    lines.push('          </thead>');
    lines.push('          <tbody>');
    for (const service of items) {
      lines.push('            <tr>');
      lines.push(`              <th scope="row">${esc(service.nombre)}</th>`);
      lines.push(`              <td>${esc(service.incluye)}</td>`);
      lines.push(`              ${priceCell(service.unico, service.unidad)}`);
      lines.push(`              ${priceCell(service.mensual, service.unidad, service.mensualTexto)}`);
      lines.push('            </tr>');
    }
    lines.push('          </tbody>');
    lines.push('        </table>');
    lines.push('      </div>');
    lines.push('    </article>');
  }

  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogPackages(model) {
  const { meta, plans, tableRows, monthlySpan, activationSpan } = model;
  const names = plans.map((plan) => plan.nombre);
  const lines = [
    '<!-- Paquetes -->',
    '<section class="section section--paper catalog-section" id="paquetes">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Paquetes</p>',
    '      <h2>Más servicios, menos precio.</h2>',
    `      <p>Juntar los servicios en un paquete ahorra ${monthlySpan.between} por mes y ${activationSpan.between} en la activación. Mínimo de ${meta.minimoPaquete} meses.</p>`,
    '    </div>',
    '',
    '    <div class="catalog-block" data-reveal>',
    '      <div class="table-wrap" role="region" aria-label="Comparación de paquetes" tabindex="0">',
    '        <table class="price-table package-table">',
    `          <caption>Comparación de paquetes ${esc(joinNames(names))}</caption>`,
    '          <thead>',
    '            <tr>',
    '              <th scope="col">Incluye</th>'
  ];

  for (const plan of plans) {
    const tag = plan.insignia ? `<span class="plan-tag">${esc(plan.insignia)}</span>` : '';
    lines.push(`              <th scope="col">${esc(plan.nombre)}${tag}</th>`);
  }

  lines.push('            </tr>');
  lines.push('          </thead>');
  lines.push('          <tbody>');

  for (const row of tableRows) {
    lines.push('            <tr>');
    lines.push(`              <th scope="row">${esc(row.etiqueta)}</th>`);
    for (const plan of plans) {
      const value = row.valores?.[plan.id];
      lines.push(value === undefined || value === null || value === '—' ? '              <td class="na">—</td>' : `              <td>${esc(value)}</td>`);
    }
    lines.push('            </tr>');
  }

  const priceRows = [
    ['Precio mensual del paquete', plans.map((plan) => formatGs(plan.monthly))],
    ['Mensual si se compra por separado', plans.map((plan) => formatGs(plan.monthlySeparateDisplay))],
    ['Activación del paquete (única)', plans.map((plan) => formatGs(plan.activation))],
    ['Activación si se compra por separado', plans.map((plan) => formatGs(plan.activationSeparateDisplay))]
  ];

  for (const [label, values] of priceRows) {
    lines.push('            <tr class="price-row">');
    lines.push(`              <th scope="row">${label}</th>`);
    for (const value of values) {
      lines.push(`              <td>${value}</td>`);
    }
    lines.push('            </tr>');
  }

  lines.push('          </tbody>');
  lines.push('        </table>');
  lines.push('      </div>');
  lines.push('    </div>');

  if (model.notaPaquetes) {
    lines.push('');
    lines.push(`    <p class="catalog-note">${esc(model.notaPaquetes)}</p>`);
  }

  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogFounders(model) {
  const { meta, plans } = model;
  const offer = meta.fundadores;
  if (!offer || offer.cupos <= 0 || offer.descuentoPorcentaje <= 0) {
    return '<span id="fundadores" hidden></span>';
  }

  const months = offer.meses === 1 ? 'mes' : 'meses';
  const lines = [
    '<!-- Oferta de fundadores -->',
    '<section class="section" id="fundadores">',
    '  <div class="wrap">',
    '    <div class="founder-offer" data-reveal>',
    '      <p class="eyebrow">Oferta de fundadores</p>',
    `      <h2>Los primeros ${offer.cupos} tienen ${offer.descuentoPorcentaje}% de descuento.</h2>`,
    `      <p class="lead">En la mensualidad, durante los primeros ${offer.meses} ${months}. Desde el mes ${offer.meses + 1} pagan el precio normal.</p>`,
    '',
    '      <div class="table-wrap" role="region" aria-label="Precios de la oferta de fundadores" tabindex="0">',
    '        <table class="price-table founder-table">',
    '          <caption>Precios de la oferta de fundadores</caption>',
    '          <thead>',
    '            <tr>',
    '              <th scope="col">Paquete</th>',
    '              <th scope="col">Precio normal</th>',
    `              <th scope="col">Primeros ${offer.meses} ${months}</th>`,
    '            </tr>',
    '          </thead>',
    '          <tbody>'
  ];

  for (const plan of plans) {
    lines.push('            <tr>');
    lines.push(`              <th scope="row">${esc(plan.nombre)}</th>`);
    lines.push(`              <td>${formatGs(plan.monthly)}</td>`);
    lines.push(`              <td class="price">${formatGs(plan.founderPrice)}</td>`);
    lines.push('            </tr>');
  }

  lines.push('          </tbody>');
  lines.push('        </table>');
  lines.push('      </div>');
  lines.push('');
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

function competitorCell(value) {
  if (value === null || value === undefined || value === '') return '<td class="na">—</td>';
  if (typeof value === 'number') return `<td>${formatGs(value)}</td>`;
  return `<td>${esc(value)}</td>`;
}

function generateCatalogComparison(model) {
  const comparison = model.comparison;
  if (!comparison) return '<!-- Comparación desactivada en data/precios.json -->';

  const values = {
    competidor: comparison.competidor,
    meses: comparison.meses,
    fecha: comparison.fechaConsulta ?? ''
  };
  const title = fill(comparison.titulo, values);
  const lead = fill(comparison.lead, values);
  const note = fill(comparison.nota, values);

  const lines = [
    '<!-- Comparación con el mercado local -->',
    '<section class="section section--paper" id="comparacion">',
    '  <div class="wrap">',
    '    <div class="section-head" data-reveal>',
    '      <p class="eyebrow">Comparación con el mercado local</p>',
    `      <h2>${esc(title)}</h2>`,
    `      <p>${esc(lead)}</p>`,
    '    </div>',
    '',
    '    <div class="catalog-block" data-reveal>',
    `      <div class="table-wrap" role="region" aria-label="Comparación de costos a ${comparison.meses} meses" tabindex="0">`,
    '        <table class="price-table market-table">',
    `          <caption>Comparación de costos a ${comparison.meses} meses con ${esc(comparison.competidor)}</caption>`,
    '          <thead>',
    '            <tr>',
    `              <th scope="col">Caso (costo total en ${comparison.meses} meses)</th>`,
    `              <th scope="col">${esc(comparison.competidor)}</th>`,
    '              <th scope="col">Este catálogo</th>',
    '            </tr>',
    '          </thead>',
    '          <tbody>'
  ];

  for (const row of comparison.rows) {
    lines.push('            <tr>');
    lines.push(`              <th scope="row">${esc(row.etiqueta)}</th>`);
    lines.push(`              ${competitorCell(row.competidor)}`);
    lines.push(`              <td>${formatGs(row.total)}</td>`);
    lines.push('            </tr>');
  }

  lines.push('          </tbody>');
  lines.push('        </table>');
  lines.push('      </div>');
  lines.push('    </div>');

  if (note) {
    lines.push('');
    lines.push(`    <p class="catalog-note">${esc(note)}</p>`);
  }

  lines.push('  </div>');
  lines.push('</section>');
  return lines.join('\n');
}

function generateCatalogJsonLd(model) {
  const object = {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Catálogo de servicios y precios de Digital Caos',
    url: 'https://digitalcaos.com.py/catalogo',
    itemListElement: model.plans.map((plan) => ({
      '@type': 'Offer',
      name: `Paquete ${plan.nombre}`,
      price: String(plan.monthly),
      priceCurrency: 'PYG',
      description: plan.schemaDescripcion ?? plan.descripcion,
      url: 'https://digitalcaos.com.py/catalogo#paquetes'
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
  const prices = model.plans.map((plan) => plan.monthly);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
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

function main() {
  const raw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const model = buildModel(raw);

  const indexSource = readFile('index.html');
  const catalogSource = readFile('catalogo.html');
  const sitemapSource = readFile('sitemap.xml');

  let index = indexSource;
  index = replaceRegion(index, 'index-lead', generateIndexLead(model));
  index = replaceRegion(index, 'index-fundadores', generateIndexFounder(model));
  index = replaceRegion(index, 'index-planes', generateIndexPlans(model));
  index = replaceRegion(index, 'index-faq-activacion', generateIndexFaqActivation(model));
  index = replaceRegion(index, 'index-faq-plazos', generateIndexFaqPlazos(model));
  index = updateIndexJsonLd(index, model);

  let catalog = catalogSource;
  catalog = replaceRegion(catalog, 'catalogo-lead', generateCatalogLead(model));
  catalog = replaceRegion(catalog, 'catalogo-intro', generateCatalogIntro(model));
  catalog = replaceRegion(catalog, 'catalogo-servicios', generateCatalogServices(model));
  catalog = replaceRegion(catalog, 'catalogo-paquetes', generateCatalogPackages(model));
  catalog = replaceRegion(catalog, 'catalogo-fundadores', generateCatalogFounders(model));
  catalog = replaceRegion(catalog, 'catalogo-comparacion', generateCatalogComparison(model));
  catalog = replaceRegion(catalog, 'catalogo-jsonld', generateCatalogJsonLd(model));

  if (!/^\d{4}-\d{2}-\d{2}$/.test(model.meta.actualizado ?? '')) {
    fail('"meta.actualizado" tiene que tener el formato AAAA-MM-DD.');
  }
  const sitemap = sitemapSource.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${model.meta.actualizado}</lastmod>`);

  const changed = [
    writeFile('index.html', index, detectEol(indexSource)),
    writeFile('catalogo.html', catalog, detectEol(catalogSource)),
    writeFile('sitemap.xml', sitemap, detectEol(sitemapSource))
  ];

  console.log('Precios · Digital Caos');
  console.log(`Base: data/precios.json (${model.meta.actualizado})`);
  console.log('');
  for (const plan of model.plans) {
    console.log(
      `${plan.nombre.padEnd(6)} ${formatGs(plan.monthly).padEnd(12)}/mes  ·  ${formatGs(plan.monthlySeparateDisplay).padEnd(12)} por separado  ·  ${Math.round(plan.monthlySavingsPct)}% ahorro`
    );
  }
  console.log('');
  console.log(`Ahorro mensual: ${model.monthlySpan.between} · Activación: ${model.activationSpan.between}`);
  console.log(
    changed.some(Boolean)
      ? `Actualizado: ${changed.map((value, index) => (value ? ['index.html', 'catalogo.html', 'sitemap.xml'][index] : null)).filter(Boolean).join(', ')}`
      : 'Sin cambios: la web ya estaba al día.'
  );
}

export { buildModel, formatGs, formatNumber, roundTo };

const entry = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entry && path.resolve(fileURLToPath(import.meta.url)) === entry) {
  main();
}
