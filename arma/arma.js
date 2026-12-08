import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';
import { SUPABASE_URL, SUPABASE_KEY, APP_URL, PAGO } from '../js/config.js';
import * as FX from '../js/efectos.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (id) => document.getElementById(id);
const GUARDADO = 'knova-arma-v1';

// ---------- Catálogos ----------
const TITULOS = ['Cuéntanos de tu negocio', 'Tu logo', 'Tus colores', 'Tipo de menú', 'Efectos', 'Módulos y plan', 'Revisa y activa'];
const RUBROS = {
  'Panadería':     { plantilla: 'bakery', reco: ['caja', 'mermas', 'lotes', 'costos', 'proveedores', 'codigos', 'conteo', 'por_cobrar', 'gastos', 'reabastecer', 'metas', 'lealtad', 'cotizaciones'] },
  'Tienda':        { plantilla: 'retail', reco: ['caja', 'codigos', 'conteo', 'reabastecer', 'mermas', 'por_cobrar', 'gastos', 'descuentos', 'costos', 'lealtad', 'metas', 'lotes', 'cotizaciones'] },
  'Ferretería':    { plantilla: 'retail', reco: ['codigos', 'cotizaciones', 'conteo', 'mermas', 'por_cobrar', 'caja', 'reabastecer', 'garantias', 'costos', 'gastos', 'por_pagar', 'crm', 'descuentos'] },
  'Ropa':          { plantilla: 'retail', reco: ['caja', 'codigos', 'por_cobrar', 'descuentos', 'catalogo', 'conteo', 'costos', 'gastos', 'metas', 'crm', 'reabastecer', 'cotizaciones', 'mermas'] },
  'Belleza':       { plantilla: 'retail', reco: ['citas', 'caja', 'asistencia', 'descuentos', 'crm', 'costos', 'gastos', 'metas', 'conteo', 'por_cobrar', 'catalogo', 'mermas', 'codigos'] },
  'Restaurante':   { plantilla: 'bakery', reco: ['caja', 'mermas', 'costos', 'proveedores', 'gastos', 'asistencia', 'lotes', 'conteo', 'descuentos', 'reabastecer', 'metas', 'por_pagar', 'catalogo'] },
  'Distribuidora': { plantilla: 'retail', reco: ['cotizaciones', 'proveedores', 'por_cobrar', 'codigos', 'conteo', 'lotes', 'por_pagar', 'caja', 'reabastecer', 'metas', 'gastos', 'costos', 'mermas'] },
  'Servicios':     { plantilla: 'retail', reco: ['citas', 'cotizaciones', 'evidencias', 'garantias', 'por_cobrar', 'caja', 'crm', 'gastos', 'asistencia', 'costos', 'metas', 'por_pagar', 'conteo'] },
  'Otro':          { plantilla: 'retail', reco: ['caja', 'codigos', 'conteo', 'por_cobrar', 'gastos', 'reabastecer', 'costos', 'descuentos', 'metas', 'crm', 'cotizaciones', 'catalogo', 'mermas'] }
};
// Si eligió "Otro", usamos lo que escribió (ej. "Veterinaria")
const rubroTexto = () => (s.rubro === 'Otro' ? (s.rubroOtro || '').trim() || 'tu negocio' : s.rubro);
const PALETAS = {
  boton:  { nombre: 'Botones',           colores: ['#5A3825', '#0B1F3A', '#1F4D3A', '#6B2147', '#C2410C', '#0F766E'] },
  menu:   { nombre: 'Menú y encabezado', colores: ['#5A3825', '#0B1F3A', '#1F4D3A', '#6B2147', '#15171C', '#FFFFFF'] },
  fondo:  { nombre: 'Fondo',             colores: ['#F6F5F2', '#FFFFFF', '#FFF8EE', '#EEF3F8', '#15171C'] },
  acento: { nombre: 'Detalles',          colores: ['#E8B04B', '#C9A227', '#7FC8A9', '#F2A7C3', '#93C5FD'] }
};
const ESTILOS = [
  ['clasico', 'Clásico', 'Menú con pestañas a un lado, arriba o abajo, como un sistema de siempre.'],
  ['tarjetas', 'Tarjetas', 'Botones grandes en la pantalla de inicio. El más fácil para el mostrador.'],
  ['buscador', 'Buscador', 'Escribes lo que necesitas y llegas directo. Moderno y rápido.']
];
const DETALLES = {
  caja: 'Abre y cierra caja por turno', sucursales: 'Más de un local', costos: 'Cuánto te cuesta cada cosa',
  cotizaciones: 'Envía precios en un toque', crm: 'Seguimiento de clientes', proveedores: 'Lo que compras y a quién',
  lotes: 'Avisa antes de que algo se venza', mermas: 'Lo que se pierde o se daña', conteo: 'Cuenta tu inventario real',
  codigos: 'Vende escaneando', recetas: 'Costo real de cada producto', servicios: 'Agenda y seguimiento',
  lealtad: 'Tus clientes juntan puntos', catalogo: 'Para compartir por WhatsApp', evidencias: 'Fotos por servicio o pedido',
  asistente: 'Pregúntale lo que sea a tu app', whatsapp: 'Pedido listo, recordatorios', fel: 'Factura electrónica de la SAT',
  por_cobrar: 'Fiado, apartados y abonos', gastos: 'Lo que sale de caja cada día', por_pagar: 'Lo que debes y cuándo vence',
  citas: 'Agenda con recordatorio por WhatsApp', reabastecer: 'Qué pedir antes de que se acabe', asistencia: 'Entradas, salidas y comisiones',
  metas: 'Cuánto quieres vender al mes', descuentos: 'Descuentos y promociones al cobrar', garantias: 'Quién tiene garantía y hasta cuándo'
};
// Respaldo por si no carga el catálogo (mismos precios que la base)
let MODULOS = [
  ['inventario', 'Inventario', 'incluido', 0], ['clientes', 'Clientes', 'incluido', 0], ['ventas', 'Ventas y pedidos', 'incluido', 0],
  ['reportes', 'Reportes y automatizaciones', 'incluido', 0], ['usuarios', 'Usuarios', 'incluido', 0],
  ['caja', 'Corte de caja', 'unico', 150], ['recetas', 'Recetas, producción y costeo', 'unico', 300], ['lotes', 'Lotes y vencimientos', 'unico', 200],
  ['codigos', 'Código de barras y QR', 'unico', 150], ['proveedores', 'Proveedores y compras', 'unico', 200], ['cotizaciones', 'Cotizaciones en PDF', 'unico', 150],
  ['lealtad', 'Puntos de lealtad', 'unico', 200], ['servicios', 'Servicios por fases', 'unico', 250], ['crm', 'CRM', 'unico', 200],
  ['mermas', 'Mermas', 'unico', 100], ['conteo', 'Conteo físico', 'unico', 100], ['costos', 'Calculadora de costos', 'unico', 150],
  ['sucursales', 'Sucursales', 'unico', 300], ['catalogo', 'Catálogo tipo revista', 'mensual', 30], ['evidencias', 'Fotos de evidencia', 'mensual', 30],
  ['asistente', 'Asistente con IA', 'mensual', 50], ['whatsapp', 'Avisos por WhatsApp', 'mensual', 50], ['fel', 'Factura electrónica FEL', 'mensual', 80],
  ['por_cobrar', 'Créditos y apartados', 'unico', 150], ['gastos', 'Gastos y caja chica', 'unico', 100], ['por_pagar', 'Cuentas por pagar', 'unico', 150],
  ['citas', 'Agenda de citas', 'unico', 200], ['reabastecer', 'Pedido sugerido', 'unico', 100], ['asistencia', 'Asistencia y comisiones', 'unico', 200],
  ['metas', 'Metas de venta', 'unico', 100], ['descuentos', 'Descuentos y promociones', 'unico', 150], ['garantias', 'Garantías', 'unico', 100]
].map(([id, nombre, cobro, precio]) => ({ id, nombre, cobro, precio, usa_servicio_externo: ['asistente', 'whatsapp', 'fel'].includes(id) }));
let PLANES = [
  { id: 'cloud', nombre: 'Cloud', precio_creacion: 300, precio_mensual: 150, max_usuarios: 3, plataformas: ['web', 'android'], espacios: 6,
    modulos_incluidos: ['caja', 'codigos', 'conteo', 'mermas', 'costos', 'cotizaciones'] },
  { id: 'multi', nombre: 'Multiplataforma', precio_creacion: 300, precio_mensual: 250, max_usuarios: 8, plataformas: ['web', 'android', 'windows'], espacios: 11,
    modulos_incluidos: ['caja', 'codigos', 'conteo', 'mermas', 'costos', 'cotizaciones', 'proveedores', 'lotes', 'lealtad', 'crm', 'catalogo'] }
];
// El módulo clave de cada giro va de regalo (si el plan no lo trae ya)
let REGALOS = { 'Panadería': 'recetas', 'Restaurante': 'recetas', 'Tienda': 'proveedores', 'Ferretería': 'proveedores',
  'Ropa': 'lealtad', 'Belleza': 'lealtad', 'Distribuidora': 'crm', 'Servicios': 'servicios' };
const NOMBRE_PLAT = { web: 'Web', android: 'Android', windows: 'Windows' };
const plataformas = (l) => { const n = l.map((x) => NOMBRE_PLAT[x] || x); return n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n.at(-1) : n.join(''); };
const planActual = () => PLANES.find((p) => p.id === s.plan) || PLANES[0];
// ---------- La caja (como armar un sándwich) ----------
// Cada plan da espacios libres; el cliente los llena con lo que quiera. Lo que pase de ahí se cobra aparte.
// Los de servicio externo (IA, WhatsApp, FEL) siempre van aparte. El regalo del rubro no ocupa espacio.
const esBase = (id) => MODULOS.some((m) => m.id === id && m.cobro === 'incluido');
const externo = (m) => !!m.usa_servicio_externo;
const enCaja = (m) => m.cobro !== 'incluido' && !externo(m);
const espacios = (plan = planActual()) => Number(plan.espacios ?? (plan.modulos_incluidos || []).length);
const regalo = () => REGALOS[s.rubro] || null;
// Lo sugerido: primero lo que usa su giro, luego lo que el plan ya ofrecía, hasta llenar sus espacios
function sugeridos(plan = planActual()) {
  const ids = MODULOS.filter(enCaja).map((m) => m.id), g = regalo();
  const orden = [...(RUBROS[s.rubro]?.reco || []), ...(plan.modulos_incluidos || [])].filter((id, i, a) => a.indexOf(id) === i && id !== g && ids.includes(id));
  return orden.slice(0, espacios(plan));
}
const enLaCaja = () => s.tocado ? MODULOS.filter((m) => enCaja(m) && m.id !== regalo() && s.mods[m.id]).map((m) => m.id) : sugeridos();
const aparte = () => MODULOS.filter((m) => externo(m) && s.mods[m.id]).map((m) => m.id);
// Igual que la base de datos: los más caros de lo elegido entran gratis
function reparto(plan = planActual()) {
  const elegidos = MODULOS.filter((m) => enLaCaja().includes(m.id)).sort((a, b) => Number(b.precio) - Number(a.precio) || (a.id < b.id ? -1 : 1));
  const n = espacios(plan);
  return { gratis: elegidos.slice(0, n).map((m) => m.id), cobrados: elegidos.slice(n), usados: Math.min(elegidos.length, n), n };
}
const incluido = (id) => esBase(id) || regalo() === id || reparto().gratis.includes(id);
const seleccion = () => [...enLaCaja(), ...aparte(), ...(regalo() ? [regalo()] : [])];
function tocarCaja(id) {
  const mods = { ...s.mods };
  if (!s.tocado) { MODULOS.filter(enCaja).forEach((m) => { delete mods[m.id]; }); sugeridos().forEach((x) => { mods[x] = true; }); }
  mods[id] = !mods[id];
  set({ mods, tocado: true });
}

// ---------- Estado ----------
const inicial = {
  paso: 0, nombre: '', rubro: 'Panadería', rubroOtro: '', logo: null, sinLogo: false,
  c: { boton: '#5A3825', menu: '#5A3825', fondo: '#F6F5F2', acento: '#E8B04B' }, fondoImg: 'liso',
  estilo: 'tarjetas', pos: 'arriba', efecto: 'suaves', sonidos: true, confeti: true, ef: { ...FX.normalizar({}), fondo: { tipo: 'aurora' } }, mudo: false, intro: false,
  plan: 'cloud', mods: {}, tocado: false, correo: '', telefono: '', enviado: false, creado: null
};
let s = { ...inicial, ...leer() };
function leer() { try { return JSON.parse(localStorage.getItem(GUARDADO)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(GUARDADO, JSON.stringify(s)); } catch { /* sin espacio: seguimos */ } }
function set(cambios) { s = { ...s, ...cambios }; guardar(); pintar(); }
// Efectos elegidos (formato detallado). Los borradores viejos traen { efecto, sonidos, confeti }.
const efx = () => (s.ef ||= FX.normalizar({ nivel: s.efecto, sonidos: s.sonidos, confeti: s.confeti }));
function setEf(grupo, cambios) { const e = efx(); set({ ef: { ...e, [grupo]: { ...e[grupo], ...cambios } } }); }

// ---------- Sonidos de la experiencia (pasos, toques) ----------
let ctx = null;
function tono(notas, vol = 0.07, tipo = 'sine') {
  if (s.mudo) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    notas.forEach(([f, t, d = 0.22, f2]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.currentTime + t;
      o.type = tipo; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d);
      g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, a + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
      o.connect(g).connect(ctx.destination); o.start(a); o.stop(a + d + 0.05);
    });
  } catch { /* sin audio */ }
}
const SON = {
  adelante: () => tono([[392, 0, 0.35, 784], [988, 0.12, 0.3]], 0.05, 'triangle'),
  atras: () => tono([[660, 0, 0.3, 330]], 0.045, 'triangle'),
  toque: () => tono([[1200, 0, 0.07]], 0.03),
  listo: () => tono([[523, 0, 0.5], [659, 0.1, 0.5], [784, 0.2, 0.5], [1047, 0.32, 0.8]], 0.06, 'triangle')
};

// ---------- Utilidades ----------
const q = (n) => 'Q' + Number(n).toFixed(2);
const oscuro = (hex) => { const h = hex.replace('#', ''); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (r * 299 + g * 587 + b * 114) / 1000 < 150; };
const iniciales = () => (s.nombre || 'Mi negocio').trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'MN';
const el = (tag, attrs = {}, hijos = []) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'on') e.addEventListener('click', v); else if (k === 'text') e.textContent = v; else e.setAttribute(k, v); } [].concat(hijos).forEach((h) => h && e.append(h)); return e; };
const precioTxt = (m) => m.cobro === 'unico' ? `Q${Number(m.precio)} una vez` : `Q${Number(m.precio)}/mes`;
function totales() {
  const plan = planActual();
  const elegidos = [...reparto(plan).cobrados, ...MODULOS.filter((m) => aparte().includes(m.id))];
  const unicos = elegidos.filter((m) => m.cobro === 'unico').reduce((t, m) => t + Number(m.precio), 0);
  const mensual = Number(plan.precio_mensual) + elegidos.filter((m) => m.cobro === 'mensual').reduce((t, m) => t + Number(m.precio), 0);
  return { plan, elegidos, unicos, hoy: Number(plan.precio_creacion) + unicos, mensual };
}
function error(msg) { const e = $('error'); e.textContent = msg || ''; e.hidden = !msg; }

// ---------- Vista previa ----------
function pintarVista() {
  const t = $('telefono'), fondoOsc = oscuro(s.c.fondo);
  const e = efx();
  t.className = 'telefono ' + (e.animaciones.velocidad === 'ninguna' ? 'ef-ninguno' : e.fondo.tipo !== 'ninguno' ? 'ef-llamativos' : 'ef-suaves') + ' fx-' + e.fondo.tipo;
  t.style.setProperty('--vel', { lento: 1.6, normal: 1, rapido: 0.6, ninguna: 0 }[e.animaciones.velocidad] ?? 1);
  t.style.setProperty('--boton', s.c.boton);
  t.style.setProperty('--acento', s.c.acento);
  t.style.backgroundColor = s.c.fondo;
  t.style.backgroundImage = s.fondoImg === 'patron' ? `radial-gradient(${fondoOsc ? 'rgba(255,255,255,.12)' : 'rgba(21,23,28,.10)'} 1px, transparent 1.5px)`
    : s.fondoImg === 'foto' ? 'linear-gradient(rgba(255,255,255,.75),rgba(255,255,255,.75)),repeating-linear-gradient(135deg,#D8C3A5 0 6px,#CBB291 6px 12px)' : 'none';
  t.style.backgroundSize = s.fondoImg === 'patron' ? '8px 8px' : '';
  const cab = $('t-cabeza'); cab.style.background = s.c.menu; cab.style.color = oscuro(s.c.menu) ? '#fff' : '#15171C';
  const logo = $('t-logo');
  if (s.logo) { logo.style.backgroundImage = `url(${s.logo})`; logo.style.backgroundColor = '#fff'; logo.textContent = ''; }
  else { logo.style.backgroundImage = ''; logo.style.background = oscuro(s.c.menu) ? '#fff' : s.c.boton; logo.style.color = oscuro(s.c.menu) ? s.c.menu : '#fff'; logo.textContent = iniciales(); }
  $('t-nombre').textContent = s.nombre || 'Mi negocio';

  const linea = fondoOsc ? 'rgba(255,255,255,.22)' : 'rgba(21,23,28,.12)';
  const clara = fondoOsc ? 'rgba(255,255,255,.14)' : '#fff';
  const cuerpo = $('t-cuerpo'); cuerpo.replaceChildren();
  const area = el('div', { class: 't-area' });
  if (s.estilo === 'clasico') {
    const lado = s.pos === 'lado';
    cuerpo.style.flexDirection = lado ? 'row' : s.pos === 'arriba' ? 'column' : 'column-reverse';
    const menu = el('div', { class: 't-menu' }, [el('i'), el('i'), el('i'), el('i')]);
    menu.style.background = s.c.menu; menu.style.flexDirection = lado ? 'column' : 'row';
    cuerpo.append(menu);
    const pri = el('i', { class: 't-pri' }); Object.assign(pri.style, { height: '22px', borderRadius: '5px', background: s.c.boton, display: 'block' });
    area.append(pri);
    [100, 75, 100, 60].forEach((w) => { const l = el('i', { class: 't-linea' }); Object.assign(l.style, { width: w + '%', background: linea, display: 'block' }); area.append(l); });
  } else if (s.estilo === 'tarjetas') {
    cuerpo.style.flexDirection = 'column';
    const g = el('div', { class: 't-grid' });
    [s.c.boton, s.c.acento, clara, clara, clara].forEach((c, i) => { const x = el('i', { class: i === 0 ? 't-pri' : '' }); x.style.background = c; g.append(x); });
    area.append(g);
  } else {
    cuerpo.style.flexDirection = 'column';
    const orbe = el('canvas', { class: 't-orbe', 'data-orbe': 'breathing', 'data-tinta': fondoOsc ? s.c.acento : s.c.boton, 'data-fondo': s.c.fondo, 'aria-hidden': 'true' });
    orbe.style.width = '30px'; orbe.style.height = '30px';
    const b = el('i', { class: 't-busca' }); Object.assign(b.style, { background: clara, border: `1px solid ${linea}`, display: 'block' });
    const g = el('div', { class: 't-grid' }); g.style.gridAutoRows = '18px';
    [s.c.boton, clara].forEach((c, i) => { const x = el('i', { class: i === 0 ? 't-pri' : '' }); x.style.background = c; x.style.gridRow = 'auto'; g.append(x); });
    area.append(orbe, b, g);
  }
  cuerpo.append(area);
  window.KnovaOrbe?.montarTodos(document);
  // El teléfono "se arma": la pieza que cambió brilla y entra de nuevo
  const firma = { cab: [s.c.menu, s.nombre, s.logo ? 1 : 0].join(), logo: [s.logo?.length, s.c.boton].join(), cuerpo: [s.estilo, s.pos, s.c.boton, s.c.acento, s.c.fondo, s.fondoImg].join(), fx: JSON.stringify(e.fondo) };
  if (vistaPrev) {
    if (firma.cab !== vistaPrev.cab) pulso(cab);
    if (firma.logo !== vistaPrev.logo) pulso(logo);
    if (firma.cuerpo !== vistaPrev.cuerpo) cuerpo.querySelectorAll('.t-area > *, .t-grid > i, .t-menu').forEach((x, i) => { x.style.animationDelay = i * 45 + 'ms'; x.classList.add('arma'); });
    if (firma.fx !== vistaPrev.fx) pulso(t);
  }
  vistaPrev = firma;
}
let vistaPrev = null;
function pulso(x) { x.classList.remove('pulso'); void x.offsetWidth; x.classList.add('pulso'); }

// ---------- Pasos ----------
function boton(texto, activo, on, clase = 'opcion') { return el('button', { type: 'button', class: clase, 'aria-pressed': String(!!activo), on, text: texto }); }

function pintarPaso0() {
  if (document.activeElement !== $('nombre')) $('nombre').value = s.nombre;
  $('rubros').replaceChildren(...Object.keys(RUBROS).map((r) => boton(r, s.rubro === r, () => {
    const mods = {}; RUBROS[r].reco.forEach((id) => { mods[id] = true; });
    set({ rubro: r, mods });
    if (r === 'Otro') setTimeout(() => $('rubro-otro').focus(), 50);
  })));
  $('campo-otro').hidden = s.rubro !== 'Otro';
  if (document.activeElement !== $('rubro-otro')) $('rubro-otro').value = s.rubroOtro || '';
}
function pintarPaso1() {
  $('subir-vacio').hidden = !!s.logo; $('subir-lleno').hidden = !s.logo;
  if (s.logo) $('logo-img').src = s.logo;
  const b = $('usar-iniciales'); b.textContent = `No tengo logo: usar mis iniciales (${iniciales()})`; b.setAttribute('aria-pressed', String(!s.logo && s.sinLogo));
}
function pintarPaso2() {
  $('filas-color').replaceChildren(...Object.entries(PALETAS).map(([k, p]) => {
    const fila = el('div', { class: 'muestras' });
    p.colores.forEach((hex) => { const m = el('button', { type: 'button', class: 'muestra', 'aria-label': hex, 'aria-pressed': String(s.c[k].toUpperCase() === hex), on: () => set({ c: { ...s.c, [k]: hex } }) }); m.style.background = hex; fila.append(m); });
    const libre = el('label', { class: 'muestra libre', title: 'Otro color' });
    const inp = el('input', { type: 'color', value: s.c[k], 'aria-label': 'Otro color para ' + p.nombre.toLowerCase() });
    inp.addEventListener('input', (e) => set({ c: { ...s.c, [k]: e.target.value.toUpperCase() } }));
    libre.append(inp); fila.append(libre);
    return el('div', { class: 'fila-color' }, [el('span', { class: 'etiqueta', text: p.nombre.toUpperCase() }), fila]);
  }));
  $('fondos-img').replaceChildren(...[['liso', 'Liso'], ['patron', 'Patrón'], ['foto', 'Foto']].map(([id, n]) => boton(n, s.fondoImg === id, () => set({ fondoImg: id }))));
}
function pintarPaso3() {
  $('estilos').replaceChildren(...ESTILOS.map(([id, n, d]) => el('button', { type: 'button', class: 'opcion alta', 'aria-pressed': String(s.estilo === id), on: () => set({ estilo: id }) }, [el('strong', { text: n }), el('span', { text: d })])));
  $('pos-clasico').hidden = s.estilo !== 'clasico';
  $('posiciones').replaceChildren(...[['lado', 'A un lado'], ['arriba', 'Arriba'], ['abajo', 'Abajo']].map(([id, n]) => boton(n, s.pos === id, () => set({ pos: id }))));
}
function pastillas(opciones, actual, on) {
  return el('div', { class: 'pastillas' }, opciones.map(([id, n]) => el('button', { type: 'button', class: 'pastilla', 'aria-pressed': String(actual === id), on: () => { SON.toque(); on(id); } , text: n })));
}
function interruptor(texto, valor, on, extra) {
  return el('div', { class: 'fila-int' }, [
    el('button', { type: 'button', class: 'interruptor', role: 'switch', 'aria-checked': String(!!valor), on }, [el('span', { text: texto }), el('span', { class: 'pista' })]),
    ...(extra ? [extra] : [])
  ]);
}
function grupoEf(icono, titulo, desc, hijos) {
  return el('div', { class: 'grupo-ef' }, [el('div', { class: 'grupo-cab' }, [el('strong', { text: titulo }), el('span', { text: desc })]), ...hijos]);
}
function pintarPaso4() {
  const e = efx(), so = e.sonidos;
  const probar = (tipo) => el('button', { type: 'button', class: 'mini', 'aria-label': 'Escuchar este sonido', on: () => FX.sonar(tipo, { ...e, sonidos: { ...so, [tipo]: true } }), text: 'Oír' });
  const vol = el('input', { type: 'range', min: '0', max: '1', step: '0.1', value: String(so.volumen), 'aria-label': 'Volumen' });
  vol.addEventListener('change', (ev) => { setEf('sonidos', { volumen: Number(ev.target.value) }); FX.sonar('cobrar', efx()); });
  $('efectos').replaceChildren(
    grupoEf('', 'Fondo animado', 'Lo que se mueve detrás de tu app. Míralo en el teléfono.', [pastillas(FX.OPCIONES.fondo, e.fondo.tipo, (id) => setEf('fondo', { tipo: id }))]),
    grupoEf('', 'Animaciones', 'Qué tan rápido se mueve todo al cambiar de pantalla.', [
      pastillas(FX.OPCIONES.velocidad, e.animaciones.velocidad, (id) => setEf('animaciones', { velocidad: id })),
      interruptor('Las pantallas entran deslizándose', e.animaciones.entrada, () => setEf('animaciones', { entrada: !e.animaciones.entrada })),
      interruptor('Los botones se hunden al tocarlos', e.animaciones.toque, () => setEf('animaciones', { toque: !e.animaciones.toque }))
    ]),
    grupoEf('', 'Sonidos por acción', 'Escoge en qué momentos suena tu app.', [
      interruptor('Al agregar un producto', so.agregar, () => setEf('sonidos', { agregar: !so.agregar }), probar('agregar')),
      interruptor('Al cobrar una venta', so.cobrar, () => setEf('sonidos', { cobrar: !so.cobrar }), probar('cobrar')),
      interruptor('Cuando algo sale mal', so.error, () => setEf('sonidos', { error: !so.error }), probar('error')),
      el('label', { class: 'fila-vol' }, [el('span', { text: 'Volumen' }), vol])
    ]),
    grupoEf('', 'Celebraciones', 'Lo que pasa en la pantalla cuando cierras una venta.', [
      pastillas(FX.OPCIONES.celebracion, e.celebracion.tipo, (id) => { setEf('celebracion', { tipo: id }); if (id !== 'ninguna') FX.celebrar(efx(), [s.c.acento, s.c.boton, '#7FC8A9', '#F2A7C3']); }),
      interruptor('Que el teléfono vibre', e.celebracion.vibracion, () => setEf('celebracion', { vibracion: !e.celebracion.vibracion }))
    ])
  );
  $('interruptores').replaceChildren();
}
function resumenEf() {
  const e = efx(), n = (lista, id) => lista.find((x) => x[0] === id)?.[1];
  const sons = ['agregar', 'cobrar', 'error'].filter((k) => e.sonidos[k]).length;
  const partes = [n(FX.OPCIONES.fondo, e.fondo.tipo), e.celebracion.tipo === 'ninguna' ? 'sin celebración' : n(FX.OPCIONES.celebracion, e.celebracion.tipo), sons ? `${sons} sonido${sons > 1 ? 's' : ''}` : 'sin sonidos'];
  return partes.map((x, i) => (i ? x.toLowerCase() : x)).join(', ');
}
function pintarPaso5() {
  $('planes').replaceChildren(...PLANES.map((p) => el('button', { type: 'button', class: 'plan', 'aria-pressed': String(s.plan === p.id), on: () => set({ plan: p.id }) }, [
    el('strong', { text: p.nombre }), el('span', { text: `${q(p.precio_mensual)} al mes` }),
    el('span', { class: 'plan-mods', text: `${espacios(p)} módulos a tu gusto, más los 5 básicos` }),
    el('span', { text: `Hasta ${p.max_usuarios} usuarios. ${plataformas(p.plataformas)}.` })
  ])));
  const g = regalo();
  $('incluidos').replaceChildren(
    ...MODULOS.filter((m) => esBase(m.id)).map((m) => el('span', { text: '✓ ' + m.nombre })),
    ...(g ? [el('span', { class: 'chip-regalo', text: `${MODULOS.find((m) => m.id === g)?.nombre || g} va de regalo por ser ${rubroTexto().toLowerCase()}.` })] : []));
  const r = reparto(), caja = enLaCaja(), reco = RUBROS[s.rubro]?.reco || [];
  const libres = r.n - r.usados;
  $('caja-cuenta').replaceChildren(
    el('div', { class: 'caja-barra', style: `--lleno:${r.n ? Math.min(1, caja.length / r.n) : 0}` }, [el('i')]),
    el('p', { class: 'caja-texto' }, r.cobrados.length
      ? `Llenaste tus ${r.n} espacios y agregaste ${r.cobrados.length} más: ${r.cobrados.length === 1 ? 'ese se cobra' : 'esos se cobran'} aparte.`
      : `Usas ${r.usados} de ${r.n} espacios.` + (libres ? ` Te ${libres === 1 ? 'queda 1 libre' : 'quedan ' + libres + ' libres'}.` : ' Tu caja está llena.')));
  const lista = MODULOS.filter((m) => enCaja(m) && m.id !== g).sort((a, b) => {
    const ra = reco.indexOf(a.id), rb = reco.indexOf(b.id);
    return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb) || a.nombre.localeCompare(b.nombre);
  });
  $('extras').replaceChildren(...lista.map((m) => {
    const dentro = caja.includes(m.id), gratis = r.gratis.includes(m.id);
    const etiqueta = dentro ? (gratis ? 'Incluido' : '+' + precioTxt(m)) : (libres > 0 ? 'Entra gratis' : '+' + precioTxt(m));
    return el('button', { type: 'button', class: 'modulo' + (dentro && !gratis ? ' cobrado' : ''), 'aria-pressed': String(dentro), on: () => tocarCaja(m.id) }, [
      el('span', { class: 'marcar', text: '✓' }),
      el('span', { class: 'info' }, [el('strong', { text: m.nombre }), el('span', { text: DETALLES[m.id] || '' })]),
      el('span', { class: 'precio' }, [etiqueta, reco.slice(0, 6).includes(m.id) ? el('span', { class: 'reco', text: 'Para ' + rubroTexto().toLowerCase() }) : null])
    ]);
  }));
  $('aparte').replaceChildren(...MODULOS.filter(externo).map((m) => el('button', { type: 'button', class: 'modulo', 'aria-pressed': String(!!s.mods[m.id]), on: () => set({ mods: { ...s.mods, [m.id]: !s.mods[m.id] } }) }, [
    el('span', { class: 'marcar', text: '✓' }),
    el('span', { class: 'info' }, [el('strong', { text: m.nombre }), el('span', { text: DETALLES[m.id] || '' })]),
    el('span', { class: 'precio' }, ['+' + precioTxt(m)])
  ])));
}
function filas(caja, pares) { caja.replaceChildren(...pares.map((p) => p === '—' ? el('hr') : el('div', { class: p[2] || '' }, [el('span', { text: p[0] }), el('strong', { text: p[1] })]))); }
function pintarPaso6() {
  const t = totales(), fase = s.creado ? 'lista' : s.enviado ? 'correo' : 'resumen';
  ['resumen', 'correo', 'creando', 'lista'].forEach((f) => { $('fase-' + f).hidden = f !== fase; });
  const nombres = { clasico: 'Clásico', tarjetas: 'Tarjetas', buscador: 'Buscador' };
  filas($('resumen'), [
    ['Negocio', `${s.nombre || 'Mi negocio'} (${rubroTexto().toLowerCase()})`], ['Logo', s.logo ? 'Subido' : 'Iniciales ' + iniciales()],
    ['Menú', nombres[s.estilo] + (s.estilo === 'clasico' ? ', ' + { lado: 'a un lado', arriba: 'arriba', abajo: 'abajo' }[s.pos] : '')],
    ['Efectos', resumenEf()], ['Plan', `${t.plan.nombre}, ${MODULOS.filter((m) => incluido(m.id)).length} módulos incluidos`],
    ['Tu caja', MODULOS.filter((m) => reparto().gratis.includes(m.id)).map((m) => m.nombre).join(', ') || 'Solo lo básico'],
    ...(regalo() ? [['De regalo', MODULOS.find((m) => m.id === regalo())?.nombre || regalo()]] : []),
    ['Extras que se cobran', t.elegidos.length ? t.elegidos.map((m) => m.nombre).join(', ') : 'Ninguno']
  ]);
  filas($('totales'), [['Creación de tu app', q(t.plan.precio_creacion)], ...(t.unicos ? [['Módulos de pago único', q(t.unicos)]] : []), '—', ['Hoy pagas', q(t.hoy), 'hoy'], ['Desde el próximo mes', q(t.mensual) + ' al mes']]);
  if (document.activeElement !== $('correo')) $('correo').value = s.correo;
  if (document.activeElement !== $('telefono-wa')) $('telefono-wa').value = s.telefono;
  $('texto-correo').textContent = `Te mandamos un enlace a ${s.correo}. Ábrelo para crear tu app.`;
  if (s.creado) {
    $('lista-titulo').textContent = `¡${s.creado.nombre} ya tiene su app!`;
    $('lista-direccion').textContent = `${APP_URL.replace('https://', '')}/?n=${s.creado.slug}`;
    const tel = String(s.telefono || '').replace(/\D/g, ''), wa = $('lista-wa');
    wa.hidden = !tel;
    if (tel) wa.href = `https://wa.me/${tel.length === 8 ? '502' + tel : tel}?text=${encodeURIComponent(`Mi app ${s.creado.nombre}: ${APP_URL}/?n=${s.creado.slug}\n(Se activa en cuanto KNOVA confirme el pago.)`)}`;
    filas($('lista-totales'), [['Para activarla pagas', q(s.creado.hoy), 'hoy'], ['Luego', q(s.creado.mensual) + ' al mes']]);
    $('lista-pago').textContent = 'Tu app queda guardada. En cuanto confirmemos tu pago se activa y te avisamos por correo' + (s.telefono ? ' y WhatsApp.' : '.');
    pintarPago();
  }
}

let pasoPrev = null;
function pintar() {
  $('contador-paso').textContent = `Paso ${s.paso + 1} de 7`;
  $('titulo').textContent = s.paso === 6 && s.creado ? 'Todo listo' : TITULOS[s.paso];
  $('barra').replaceChildren(...TITULOS.map((_, i) => el('span', { class: i <= s.paso ? 'lleno' : '' })));
  const cambio = pasoPrev !== null && pasoPrev !== s.paso, dir = s.paso > pasoPrev ? 'adelante' : 'atras';
  document.querySelectorAll('.paso').forEach((p) => {
    const ver = Number(p.dataset.paso) === s.paso; p.hidden = !ver;
    if (ver && cambio) { p.classList.remove('entra-adelante', 'entra-atras'); void p.offsetWidth; p.classList.add('entra-' + dir); }
  });
  if (cambio) { pulso($('titulo')); SON[dir](); }
  pasoPrev = s.paso;
  document.body.dataset.paso = s.paso;
  $('intro').hidden = s.intro || s.paso > 0 || !!s.creado || s.enviado;
  $('sonido').setAttribute('aria-pressed', String(!s.mudo));
  $('vista').hidden = s.paso >= 5;
  [pintarPaso0, pintarPaso1, pintarPaso2, pintarPaso3, pintarPaso4, pintarPaso5, pintarPaso6][s.paso]();
  pintarVista();
  const ult = s.paso === 6, sig = $('siguiente');
  $('atras').hidden = s.paso === 0 || !!s.creado || s.enviado;
  sig.classList.toggle('final', ult);
  sig.textContent = !ult ? 'Siguiente' : s.creado ? 'Ir a mi app' : s.enviado ? 'Volver a mandar el enlace' : 'Crear mi app';
}

// ---------- Pago manual (tarjeta por enlace o transferencia) ----------
const wa = (texto) => `https://wa.me/${PAGO.whatsapp}?text=${encodeURIComponent(texto)}`;
function pintarPago() {
  const c = s.creado, t = PAGO.transferencia || {}, caja = $('pago');
  const ref = `${c.slug} · ${q(c.hoy)}`;
  const partes = [el('span', { class: 'etiqueta', text: '¿Cómo quieres pagar?' })];
  if (PAGO.enlaceTarjeta) partes.push(el('a', { class: 'opcion alta', href: PAGO.enlaceTarjeta, target: '_blank', rel: 'noopener' }, [el('strong', { text: 'Tarjeta (VisaLink)' }), el('span', { text: `Paga ${q(c.hoy)} con tu tarjeta. En la descripción pon: ${c.slug}` })]));
  else if (PAGO.whatsapp) partes.push(el('a', { class: 'opcion alta', href: wa(`Hola, quiero pagar mi app ${ref} con tarjeta. ¿Me mandan el enlace de pago?`), target: '_blank', rel: 'noopener' }, [el('strong', { text: 'Tarjeta' }), el('span', { text: 'Te mandamos un enlace de pago seguro por WhatsApp.' })]));
  if (t.cuenta) partes.push(el('div', { class: 'caja' }, [
    el('strong', { text: 'Depósito o transferencia' }),
    ...[['Banco', t.banco], ['Cuenta', `${t.cuenta}${t.tipo ? ' (' + t.tipo + ')' : ''}`], ['A nombre de', t.nombre], ['Monto', q(c.hoy)], ['Referencia', c.slug]]
      .filter((x) => x[1]).map(([k, v]) => el('div', {}, [el('span', { text: k }), el('strong', { text: v })]))
  ]));
  if (PAGO.whatsapp) partes.push(el('a', { class: 'opcion', href: wa(`Hola, ya pagué mi app ${ref}. Les mando el comprobante.`), target: '_blank', rel: 'noopener', text: 'Ya pagué: mandar comprobante por WhatsApp' }));
  if (partes.length === 1) partes.push(el('p', { class: 'ayuda', text: 'Te escribimos en breve para coordinar el pago.' }));
  caja.replaceChildren(...partes);
}

// ---------- Acciones ----------
async function siguiente() {
  error('');
  if (s.paso === 0 && s.nombre.trim().length < 2) { error('Escribe el nombre de tu negocio.'); $('nombre').focus(); return; }
  if (s.paso === 0 && s.rubro === 'Otro' && (s.rubroOtro || '').trim().length < 3) { error('Cuéntanos a qué se dedica tu negocio.'); $('rubro-otro').focus(); return; }
  if (s.paso < 6) { set({ paso: s.paso + 1 }); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (s.creado) {
    location.href = `${APP_URL}/?n=${s.creado.slug}`;
    return;
  }
  const correo = s.correo.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { error('Revisa tu correo, parece que le falta algo.'); $('correo').focus(); return; }
  const sig = $('siguiente'); sig.disabled = true; sig.textContent = 'Enviando…';
  // El diseño se guarda también en el servidor: así se crea aunque el enlace se abra en otro navegador o teléfono
  const borrador = { nombre: s.nombre, rubro: s.rubro, rubroOtro: s.rubroOtro, logo: s.logo, sinLogo: s.sinLogo, c: s.c, fondoImg: s.fondoImg, estilo: s.estilo, pos: s.pos,
    efecto: s.efecto, sonidos: s.sonidos, confeti: s.confeti, ef: efx(), plan: s.plan, mods: s.mods, tocado: s.tocado, telefono: s.telefono, correo, ref: new URLSearchParams(location.search).get('ref') };
  await sb.rpc('guardar_borrador', { p_correo: correo, p_borrador: borrador }).then(() => {}, () => {});
  const { error: e } = await sb.auth.signInWithOtp({ email: correo, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
  sig.disabled = false;
  if (e) { error(/rate|seconds/i.test(e.message) ? 'Espera un minuto antes de pedir otro enlace.' : 'No pudimos mandar el correo. Intenta de nuevo en un momento.'); pintar(); return; }
  set({ enviado: true, enviadoEn: Date.now() });
}

// Si quien entró ya tiene app, se lo decimos arriba en vez de dejarlo con un borrador viejo
async function avisarMiApp() {
  if (new URLSearchParams(location.search).has('nuevo') || document.getElementById('mi-app')) return;
  const { data } = await sb.rpc('mis_apps');
  const app = data?.[0];
  if (!app) return;
  const txt = app.estado === 'pendiente_pago' ? ' (sigue en construcción, se activa al confirmar tu pago)' : '';
  const barra = el('div', { id: 'mi-app', role: 'status' }, [
    el('span', { text: `Ya tienes tu app ${app.nombre}${txt}.` }),
    el('a', { href: `${APP_URL}/?n=${app.slug}`, text: 'Ir a mi app' }),
    el('a', { href: '?nuevo', class: 'sec', text: 'Armar otra' })
  ]);
  document.body.prepend(barra);
}
let creando = false;
async function crearSiHaySesion() {
  if (creando || s.creado) return;
  creando = true;   // antes de cualquier espera: el aviso de sesión llega dos veces seguidas
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { creando = false; return; }
  // ¿Viene del enlace que pidió en este navegador? (no de una sesión vieja)
  const entro = Date.parse(session.user?.last_sign_in_at || 0);
  const local = s.enviado && s.enviadoEn && entro >= s.enviadoEn - 120000;
  // ¿O armó su app en otro navegador y abrió el enlace aquí? El borrador está en el servidor.
  const { data: remoto } = await sb.rpc('tomar_borrador');
  if (!local && !remoto) { creando = false; avisarMiApp(); return; }
  if (!local) s = { ...s, ...remoto, enviado: true, enviadoEn: Date.now() };
  if (s.paso !== 6) set({ paso: 6 });
  ['resumen', 'correo', 'lista'].forEach((f) => { $('fase-' + f).hidden = true; }); $('fase-creando').hidden = false;
  $('siguiente').disabled = true;
  const tema = { primario: s.c.boton, boton: s.c.boton, menu: s.c.menu, fondo: s.c.fondo, acento: s.c.acento, imagen_fondo: s.fondoImg, ...(s.logo ? { logo: s.logo } : {}) };
  const ajustes = { efectos: efx(), ...(s.rubro === 'Otro' ? { rubro_otro: (s.rubroOtro || '').trim() } : {}) };   // el giro que escribió (no está en la lista)
  const disposicion = s.estilo === 'clasico' ? { menu: s.pos } : {};
  const mods = seleccion();
  const { data, error: e } = await sb.rpc('registrar_mi_negocio', {
    p_nombre: s.nombre.trim(), p_plantilla: RUBROS[s.rubro]?.plantilla || 'retail', p_plan: s.plan, p_estilo: s.estilo,
    p_disposicion: disposicion, p_tema: tema, p_ajustes: ajustes, p_modulos: mods,
    p_telefono: (s.telefono || '').trim() || null, p_codigo_referido: s.ref || new URLSearchParams(location.search).get('ref'), p_rubro: s.rubro === 'Otro' ? null : s.rubro
  });
  creando = false; $('siguiente').disabled = false;
  if (e) {
    set({ enviado: false });
    // Ya la había creado (por ejemplo, desde la pestaña que abrió el enlace del correo): no es un error para el cliente
    if (/esperando el pago|Ya tienes una app llamada/i.test(e.message || '')) { pintar(); avisarMiApp(); return; }
    error(e.message || 'No se pudo crear tu app. Escríbenos y te ayudamos.'); avisarMiApp(); return;
  }
  set({ creado: { ...data, nombre: s.nombre.trim() } });
  SON.listo(); confeti();
}

function confeti() {
  const e = efx();
  FX.celebrar(e.celebracion.tipo === 'ninguna' ? { ...e, celebracion: { ...e.celebracion, tipo: 'confeti' } } : e, [s.c.acento, s.c.boton, '#E8B04B', '#7FC8A9', '#F2A7C3']);
  if (!s.mudo) FX.sonar('cobrar', e);
}

function cargarLogo(archivo) {
  if (!archivo) return;
  if (archivo.size > 8 * 1024 * 1024) { error('Esa imagen pesa más de 8 MB. Prueba con otra.'); return; }
  const img = new Image(), url = URL.createObjectURL(archivo);
  img.onload = () => {
    const lado = 256, k = Math.min(1, lado / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k) || lado; cv.height = Math.round(img.height * k) || lado;
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    let datos = cv.toDataURL('image/webp', 0.85); if (!datos.startsWith('data:image/webp')) datos = cv.toDataURL('image/png');
    URL.revokeObjectURL(url); error(''); set({ logo: datos, sinLogo: false });
  };
  img.onerror = () => { URL.revokeObjectURL(url); error('No pudimos abrir esa imagen.'); };
  img.src = url;
}

// ---------- Eventos ----------
// Si el enlace del correo se abrió en otra pestaña y ahí se creó la app, esta pestaña se pone al día
window.addEventListener('storage', (ev) => {
  if (ev.key !== GUARDADO) return;
  const otro = leer();
  if (otro.creado && !s.creado) { s = { ...s, ...otro }; pintar(); }
});
$('nombre').addEventListener('input', (e) => set({ nombre: e.target.value }));
$('rubro-otro').addEventListener('input', (e) => set({ rubroOtro: e.target.value }));
$('correo').addEventListener('input', (e) => { s.correo = e.target.value; guardar(); });
$('telefono-wa').addEventListener('input', (e) => { s.telefono = e.target.value; guardar(); });
$('archivo-logo').addEventListener('change', (e) => cargarLogo(e.target.files[0]));
$('usar-iniciales').addEventListener('click', () => set({ logo: null, sinLogo: true }));
$('probar-efecto').addEventListener('click', () => {
  const e = efx(); pulso($('telefono'));
  if (e.celebracion.tipo !== 'ninguna') FX.celebrar(e, [s.c.acento, s.c.boton, '#7FC8A9', '#F2A7C3']);
  FX.sonar('cobrar', e);
});
$('empezar').addEventListener('click', () => { SON.listo(); $('intro').classList.add('saliendo'); setTimeout(() => { set({ intro: true }); $('nombre').focus(); }, 520); });
$('sonido').addEventListener('click', () => { set({ mudo: !s.mudo }); SON.toque(); });
// Teléfono en 3D: sigue al puntero en computadora y flota solo en el celular
const escenario = document.querySelector('.escenario');
window.addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'mouse' || !escenario) return;
  const x = ev.clientX / innerWidth - 0.5, y = ev.clientY / innerHeight - 0.5;
  escenario.style.setProperty('--ry', (x * 26).toFixed(1) + 'deg'); escenario.style.setProperty('--rx', (-y * 16).toFixed(1) + 'deg');
}, { passive: true });
document.addEventListener('click', (ev) => { if (ev.target.closest('.opcion, .muestra, .modulo, .plan, .interruptor')) SON.toque(); });
$('siguiente').addEventListener('click', siguiente);
$('atras').addEventListener('click', () => { error(''); set({ paso: Math.max(0, s.paso - 1) }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'file') siguiente(); });

// ---------- Arranque ----------
if (new URLSearchParams(location.search).has('nuevo')) { s = { ...inicial }; guardar(); }
// Desde la página de KNOVA: ?plan=cloud|multi deja elegido ese plan
{ const pq = new URLSearchParams(location.search).get('plan'); if (['cloud', 'multi'].includes(pq) && pq !== s.plan) { s.plan = pq; guardar(); } }
pintar();
// Si la app que se creó desde este navegador ya fue borrada, empezamos de cero (y no mandamos al enlace viejo)
if (s.creado?.slug) {
  sb.rpc('marca_publica', { p_slug: s.creado.slug }).then(({ data, error: e }) => {
    if (!e && !data?.length) { s = { ...inicial, intro: true }; guardar(); pintar(); }
  });
}
Promise.all([
  sb.from('modulos').select('id,nombre,cobro,precio,usa_servicio_externo').order('precio'),
  sb.from('planes').select('id,nombre,precio_creacion,precio_mensual,max_usuarios,plataformas,modulos_incluidos,espacios').order('precio_mensual'),
  sb.from('regalos_rubro').select('rubro,modulo_id')
]).then(([m, p, r]) => {
  if (m.data?.length) MODULOS = m.data;
  if (p.data?.length) PLANES = p.data;
  if (r.data?.length) REGALOS = Object.fromEntries(r.data.map((x) => [x.rubro, x.modulo_id]));
  pintar();
}).catch(() => { /* usamos el respaldo */ });
// Supabase pide no llamar a la base dentro de este aviso: lo dejamos para el siguiente momento.
sb.auth.onAuthStateChange((evento) => { if (evento === 'SIGNED_IN' || evento === 'INITIAL_SESSION') setTimeout(crearSiHaySesion, 0); });

// ---------- Movimiento: cielo, foco del cursor, chispas y ondas ----------
{
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cielo = (donde, orbe) => {
    if (!donde || donde.querySelector(':scope > .cielo')) return;
    const c = document.createElement('div'); c.className = 'cielo'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<span class="luz l1"></span><span class="luz l2"></span><span class="luz l3"></span><div class="estrellas"></div><span class="foco"></span>'
      + Array.from({ length: 7 }, (_, i) => `<i class="titila" style="left:${(i * 37 + 11) % 92}%;top:${(i * 53 + 7) % 88}%;animation-delay:${(i * .45).toFixed(2)}s"></i>`).join('')
      + `<canvas data-orbe="${orbe}" data-tinta="#C9A227" data-fondo="#0B1F3A" style="width:${donde.classList.contains('intro-fono') ? 520 : 420}px;height:${donde.classList.contains('intro-fono') ? 520 : 420}px"></canvas>`;
    donde.prepend(c);
    if (!quieto) window.KnovaOrbe?.montarTodos?.(c);
    donde.addEventListener('pointermove', (ev) => {
      const r = donde.getBoundingClientRect();
      c.style.setProperty('--fx', ev.clientX - r.left + 'px'); c.style.setProperty('--fy', ev.clientY - r.top + 'px');
    }, { passive: true });
  };
  cielo(document.querySelector('.intro-fono'), 'weaving');
  cielo(document.querySelector('.vista'), 'breathing');
  const fono = document.querySelector('.fono-demo'), introF = document.querySelector('.intro-fono');
  introF?.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || !fono) return;
    const r = introF.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
    fono.style.transition = "rotate .4s ease-out"; fono.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 30}deg`;
  }, { passive: true });
  if (!quieto) {
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('.btn-pri, .btn-sec');
      if (b) {
        const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), o = document.createElement('span');
        o.className = 'onda'; o.style.cssText = `width:${d}px;height:${d}px;left:${ev.clientX - r.left - d / 2}px;top:${ev.clientY - r.top - d / 2}px`;
        b.append(o); setTimeout(() => o.remove(), 650);
      }
      if (ev.target.closest('.opcion, .modulo, .plan, .pastilla, .muestra, .interruptor') && ev.clientX) {
        for (let i = 0; i < 10; i++) {
          const ch = document.createElement('i'), a = (i / 10) * Math.PI * 2 + Math.random() * .5, dist = 22 + Math.random() * 26;
          ch.className = 'chispa'; ch.style.cssText = `left:${ev.clientX - 3}px;top:${ev.clientY - 3}px;--dx:${Math.cos(a) * dist}px;--dy:${Math.sin(a) * dist}px`;
          document.body.append(ch); setTimeout(() => ch.remove(), 750);
        }
      }
    });
  }
}
