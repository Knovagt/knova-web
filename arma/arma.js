import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';
import { SUPABASE_URL, SUPABASE_KEY, APP_URL, PAGO } from '../js/config.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (id) => document.getElementById(id);
const GUARDADO = 'knova-arma-v1';

// ---------- Catálogos ----------
const TITULOS = ['Cuéntanos de tu negocio', 'Tu logo', 'Tus colores', 'Tipo de menú', 'Efectos', 'Módulos y plan', 'Revisa y activa'];
const RUBROS = {
  'Panadería':     { plantilla: 'bakery', reco: ['recetas', 'caja', 'lotes'] },
  'Tienda':        { plantilla: 'retail', reco: ['caja', 'codigos', 'proveedores'] },
  'Ferretería':    { plantilla: 'retail', reco: ['cotizaciones', 'codigos', 'proveedores'] },
  'Ropa':          { plantilla: 'retail', reco: ['catalogo', 'lealtad'] },
  'Belleza':       { plantilla: 'retail', reco: ['lealtad', 'whatsapp'] },
  'Restaurante':   { plantilla: 'bakery', reco: ['recetas', 'caja', 'mermas'] },
  'Distribuidora': { plantilla: 'retail', reco: ['cotizaciones', 'proveedores', 'crm'] },
  'Servicios':     { plantilla: 'retail', reco: ['servicios', 'evidencias', 'whatsapp'] }
};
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
const EFECTOS = [
  ['ninguno', 'Sin efectos', 'Todo quieto. Ideal para computadoras viejas.'],
  ['suaves', 'Suaves', 'Los botones responden al tocarlos, sin distraer.'],
  ['llamativos', 'Llamativos', 'Brillos y animaciones en lo más importante.']
];
const DETALLES = {
  caja: 'Abre y cierra caja por turno', sucursales: 'Más de un local', costos: 'Cuánto te cuesta cada cosa',
  cotizaciones: 'Envía precios en un toque', crm: 'Seguimiento de clientes', proveedores: 'Lo que compras y a quién',
  lotes: 'Avisa antes de que algo se venza', mermas: 'Lo que se pierde o se daña', conteo: 'Cuenta tu inventario real',
  codigos: 'Vende escaneando', recetas: 'Costo real de cada producto', servicios: 'Agenda y seguimiento',
  lealtad: 'Tus clientes juntan puntos', catalogo: 'Para compartir por WhatsApp', evidencias: 'Fotos por servicio o pedido',
  asistente: 'Pregúntale lo que sea a tu app', whatsapp: 'Pedido listo, recordatorios', fel: 'Factura electrónica de la SAT'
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
  ['asistente', 'Asistente con IA', 'mensual', 50], ['whatsapp', 'Avisos por WhatsApp', 'mensual', 50], ['fel', 'Factura electrónica FEL', 'mensual', 80]
].map(([id, nombre, cobro, precio]) => ({ id, nombre, cobro, precio }));
let PLANES = [
  { id: 'cloud', nombre: 'Cloud', precio_creacion: 300, precio_mensual: 150, max_usuarios: 3, plataformas: ['web', 'android'] },
  { id: 'multi', nombre: 'Multiplataforma', precio_creacion: 300, precio_mensual: 250, max_usuarios: 8, plataformas: ['web', 'android', 'windows'] }
];

// ---------- Estado ----------
const inicial = {
  paso: 0, nombre: '', rubro: 'Panadería', logo: null, sinLogo: false,
  c: { boton: '#5A3825', menu: '#5A3825', fondo: '#F6F5F2', acento: '#E8B04B' }, fondoImg: 'liso',
  estilo: 'tarjetas', pos: 'arriba', efecto: 'suaves', sonidos: true, confeti: true,
  plan: 'cloud', mods: { recetas: true, caja: true }, correo: '', telefono: '', enviado: false, creado: null
};
let s = { ...inicial, ...leer() };
function leer() { try { return JSON.parse(localStorage.getItem(GUARDADO)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(GUARDADO, JSON.stringify(s)); } catch { /* sin espacio: seguimos */ } }
function set(cambios) { s = { ...s, ...cambios }; guardar(); pintar(); }

// ---------- Utilidades ----------
const q = (n) => 'Q' + Number(n).toFixed(2);
const oscuro = (hex) => { const h = hex.replace('#', ''); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (r * 299 + g * 587 + b * 114) / 1000 < 150; };
const iniciales = () => (s.nombre || 'Mi negocio').trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'MN';
const el = (tag, attrs = {}, hijos = []) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'on') e.addEventListener('click', v); else if (k === 'text') e.textContent = v; else e.setAttribute(k, v); } [].concat(hijos).forEach((h) => h && e.append(h)); return e; };
const precioTxt = (m) => m.cobro === 'unico' ? `Q${Number(m.precio)} una vez` : `Q${Number(m.precio)}/mes`;
function totales() {
  const plan = PLANES.find((p) => p.id === s.plan) || PLANES[0];
  const elegidos = MODULOS.filter((m) => m.cobro !== 'incluido' && s.mods[m.id]);
  const unicos = elegidos.filter((m) => m.cobro === 'unico').reduce((t, m) => t + Number(m.precio), 0);
  const mensual = Number(plan.precio_mensual) + elegidos.filter((m) => m.cobro === 'mensual').reduce((t, m) => t + Number(m.precio), 0);
  return { plan, elegidos, unicos, hoy: Number(plan.precio_creacion) + unicos, mensual };
}
function error(msg) { const e = $('error'); e.textContent = msg || ''; e.hidden = !msg; }

// ---------- Vista previa ----------
function pintarVista() {
  const t = $('telefono'), fondoOsc = oscuro(s.c.fondo);
  t.className = 'telefono ef-' + s.efecto;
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
}

// ---------- Pasos ----------
function boton(texto, activo, on, clase = 'opcion') { return el('button', { type: 'button', class: clase, 'aria-pressed': String(!!activo), on, text: texto }); }

function pintarPaso0() {
  if (document.activeElement !== $('nombre')) $('nombre').value = s.nombre;
  $('rubros').replaceChildren(...Object.keys(RUBROS).map((r) => boton(r, s.rubro === r, () => {
    const mods = {}; RUBROS[r].reco.forEach((id) => { mods[id] = true; });
    set({ rubro: r, mods });
  })));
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
function pintarPaso4() {
  $('efectos').replaceChildren(...EFECTOS.map(([id, n, d]) => el('button', { type: 'button', class: 'opcion alta', 'aria-pressed': String(s.efecto === id), on: () => set({ efecto: id }) }, [el('strong', { text: n }), el('span', { text: d })])));
  $('interruptores').replaceChildren(...[['sonidos', 'Sonido al cobrar'], ['confeti', 'Confeti al cerrar una venta']].map(([k, n]) =>
    el('button', { type: 'button', class: 'interruptor', role: 'switch', 'aria-checked': String(!!s[k]), on: () => set({ [k]: !s[k] }) }, [el('span', { text: n }), el('span', { class: 'pista' })])));
}
function pintarPaso5() {
  $('planes').replaceChildren(...PLANES.map((p) => el('button', { type: 'button', class: 'plan', 'aria-pressed': String(s.plan === p.id), on: () => set({ plan: p.id }) }, [
    el('strong', { text: p.nombre }), el('span', { text: `${q(p.precio_mensual)} al mes` }), el('span', { text: `Hasta ${p.max_usuarios} usuarios · ${p.plataformas.join(', ')}` })
  ])));
  $('incluidos').replaceChildren(...MODULOS.filter((m) => m.cobro === 'incluido').map((m) => el('span', { text: '✓ ' + m.nombre })));
  const reco = RUBROS[s.rubro]?.reco || [];
  const extras = MODULOS.filter((m) => m.cobro !== 'incluido').sort((a, b) => (reco.includes(b.id) ? 1 : 0) - (reco.includes(a.id) ? 1 : 0));
  $('extras').replaceChildren(...extras.map((m) => el('button', { type: 'button', class: 'modulo', 'aria-pressed': String(!!s.mods[m.id]), on: () => set({ mods: { ...s.mods, [m.id]: !s.mods[m.id] } }) }, [
    el('span', { class: 'marcar', text: '✓' }),
    el('span', { class: 'info' }, [el('strong', { text: m.nombre }), el('span', { text: DETALLES[m.id] || '' })]),
    el('span', { class: 'precio' }, [precioTxt(m), reco.includes(m.id) ? el('span', { class: 'reco', text: 'Recomendado' }) : null])
  ])));
}
function filas(caja, pares) { caja.replaceChildren(...pares.map((p) => p === '—' ? el('hr') : el('div', { class: p[2] || '' }, [el('span', { text: p[0] }), el('strong', { text: p[1] })]))); }
function pintarPaso6() {
  const t = totales(), fase = s.creado ? 'lista' : s.enviado ? 'correo' : 'resumen';
  ['resumen', 'correo', 'creando', 'lista'].forEach((f) => { $('fase-' + f).hidden = f !== fase; });
  const nombres = { clasico: 'Clásico', tarjetas: 'Tarjetas', buscador: 'Buscador' };
  filas($('resumen'), [
    ['Negocio', `${s.nombre || 'Mi negocio'} · ${s.rubro}`], ['Logo', s.logo ? 'Subido' : 'Iniciales ' + iniciales()],
    ['Menú', nombres[s.estilo] + (s.estilo === 'clasico' ? ', ' + { lado: 'a un lado', arriba: 'arriba', abajo: 'abajo' }[s.pos] : '')],
    ['Efectos', EFECTOS.find((e) => e[0] === s.efecto)[1]], ['Plan', t.plan.nombre],
    ['Módulos extra', t.elegidos.length ? t.elegidos.map((m) => m.nombre).join(', ') : 'Ninguno']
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

function pintar() {
  $('contador-paso').textContent = `Paso ${s.paso + 1} de 7`;
  $('titulo').textContent = s.paso === 6 && s.creado ? 'Todo listo' : TITULOS[s.paso];
  $('barra').replaceChildren(...TITULOS.map((_, i) => el('span', { class: i <= s.paso ? 'lleno' : '' })));
  document.querySelectorAll('.paso').forEach((p) => { p.hidden = Number(p.dataset.paso) !== s.paso; });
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
  const partes = [el('span', { class: 'etiqueta', text: '¿CÓMO QUIERES PAGAR?' })];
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
  if (s.paso < 6) { set({ paso: s.paso + 1 }); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (s.creado) {
    location.href = `${APP_URL}/?n=${s.creado.slug}`;
    return;
  }
  const correo = s.correo.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { error('Revisa tu correo, parece que le falta algo.'); $('correo').focus(); return; }
  const sig = $('siguiente'); sig.disabled = true; sig.textContent = 'Enviando…';
  // El diseño se guarda también en el servidor: así se crea aunque el enlace se abra en otro navegador o teléfono
  const borrador = { nombre: s.nombre, rubro: s.rubro, logo: s.logo, sinLogo: s.sinLogo, c: s.c, fondoImg: s.fondoImg, estilo: s.estilo, pos: s.pos,
    efecto: s.efecto, sonidos: s.sonidos, confeti: s.confeti, plan: s.plan, mods: s.mods, telefono: s.telefono, correo, ref: new URLSearchParams(location.search).get('ref') };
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
  const ajustes = { efectos: { nivel: s.efecto, sonidos: s.sonidos, confeti: s.confeti } };
  const disposicion = s.estilo === 'clasico' ? { menu: s.pos } : {};
  const mods = Object.keys(s.mods).filter((k) => s.mods[k]);
  const { data, error: e } = await sb.rpc('registrar_mi_negocio', {
    p_nombre: s.nombre.trim(), p_plantilla: RUBROS[s.rubro]?.plantilla || 'retail', p_plan: s.plan, p_estilo: s.estilo,
    p_disposicion: disposicion, p_tema: tema, p_ajustes: ajustes, p_modulos: mods,
    p_telefono: (s.telefono || '').trim() || null, p_codigo_referido: s.ref || new URLSearchParams(location.search).get('ref')
  });
  creando = false; $('siguiente').disabled = false;
  if (e) { set({ enviado: false }); error(e.message || 'No se pudo crear tu app. Escríbenos y te ayudamos.'); avisarMiApp(); return; }
  set({ creado: { ...data, nombre: s.nombre.trim() } });
  if (s.confeti && s.efecto !== 'ninguno') confeti();
}

function confeti() {
  const caja = $('confeti'), col = [s.c.acento, s.c.boton, '#E8B04B', '#7FC8A9', '#F2A7C3'];
  for (let i = 0; i < 40; i++) {
    const p = el('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = col[i % col.length];
    p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); p.style.animationDelay = Math.random() * 0.3 + 's';
    caja.append(p); setTimeout(() => p.remove(), 1800);
  }
  if (s.sonidos) try {
    const ac = (window.__knovaAudio ||= new (window.AudioContext || window.webkitAudioContext)());
    if (ac.state === 'suspended') ac.resume();
    [[1318.5, 0], [1760, 0.09]].forEach(([f, t]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(0.2, ac.currentTime + t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 0.35);
      o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.4);
    });
  } catch { /* sin audio */ }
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
$('nombre').addEventListener('input', (e) => set({ nombre: e.target.value }));
$('correo').addEventListener('input', (e) => { s.correo = e.target.value; guardar(); });
$('telefono-wa').addEventListener('input', (e) => { s.telefono = e.target.value; guardar(); });
$('archivo-logo').addEventListener('change', (e) => cargarLogo(e.target.files[0]));
$('usar-iniciales').addEventListener('click', () => set({ logo: null, sinLogo: true }));
$('probar-efecto').addEventListener('click', () => { if (s.efecto === 'ninguno') return; confeti(); });
$('siguiente').addEventListener('click', siguiente);
$('atras').addEventListener('click', () => { error(''); set({ paso: Math.max(0, s.paso - 1) }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'file') siguiente(); });

// ---------- Arranque ----------
if (new URLSearchParams(location.search).has('nuevo')) { s = { ...inicial }; guardar(); }
pintar();
Promise.all([
  sb.from('modulos').select('id,nombre,cobro,precio').order('precio'),
  sb.from('planes').select('id,nombre,precio_creacion,precio_mensual,max_usuarios,plataformas').order('precio_mensual')
]).then(([m, p]) => {
  if (m.data?.length) MODULOS = m.data;
  if (p.data?.length) PLANES = p.data;
  pintar();
}).catch(() => { /* usamos el respaldo */ });
// Supabase pide no llamar a la base dentro de este aviso: lo dejamos para el siguiente momento.
sb.auth.onAuthStateChange((evento) => { if (evento === 'SIGNED_IN' || evento === 'INITIAL_SESSION') setTimeout(crearSiHaySesion, 0); });
