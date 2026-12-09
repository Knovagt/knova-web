import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';
import { SUPABASE_URL, SUPABASE_KEY, PAGO } from '../js/config.js';
import { modulosBase, escanear } from './modulos1.js';
import { modulosExtra } from './modulos2.js';
import { modulosNuevos } from './modulos3.js';
import { instalarTutorial } from './tutorial.js';
import * as FX from '../js/efectos.js';

// KNOVA · app de los clientes (v1)
// Entrar con correo · estados de pago · 3 estilos · Inicio, Vender, Productos, Ventas, Clientes, Ajustes

const sb = window.__sbFalso || createClient(SUPABASE_URL, SUPABASE_KEY);
// Lo que viene vacío (null, undefined o false) no se pinta: evita que en pantalla aparezca la palabra "null"
// cuando un botón se oculta por permisos o por estar en solo lectura.
for (const m of ['append', 'prepend', 'replaceChildren']) {
  const original = Element.prototype[m];
  if (!original.__knova) { Element.prototype[m] = function (...hijos) { return original.apply(this, hijos.filter((h) => h != null && h !== false)); }; Element.prototype[m].__knova = true; }
}
const raiz = document.getElementById('raiz');
const q = (n) => 'Q' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hoyISO = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); };
const oscuro = (hex) => { const h = String(hex || '#000000').replace('#', ''); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (r * 299 + g * 587 + b * 114) / 1000 < 150; };
const iniciales = (t) => (t || 'KN').trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

function el(tag, attrs = {}, hijos = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'on') e.addEventListener('click', v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'text') e.textContent = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  [].concat(hijos).forEach((h) => h != null && h !== false && e.append(h));
  return e;
}
const ICONOS = {
  inicio: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  vender: 'M3 4h2l2.4 11h10.2L20 7H6.2M9 20.5a1 1 0 1 0 0-.01M17 20.5a1 1 0 1 0 0-.01',
  productos: 'M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10',
  ventas: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',
  clientes: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  ajustes: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-3.5-3.5',
  cerrar: 'M6 6l12 12M18 6L6 18',
  atras: 'M15 18l-6-6 6-6',
  mas: 'M12 5v14M5 12h14',
  cuadricula: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  codigo: 'M4 6v12M7 6v12M10 6v12M14 6v12M16 6v12M20 6v12'
};
function icono(nombre, tam = 22) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', tam); s.setAttribute('height', tam); s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8');
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONOS[nombre]); s.append(p);
  return s;
}
let avisoT;
function aviso(texto) { const a = document.getElementById('aviso'); a.textContent = texto; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { a.hidden = true; }, 2800); }
const mensajeError = (e) => {
  const m = String(e?.message || '');
  if (/stock insuficiente/i.test(m)) return 'No hay suficientes existencias de uno de los productos. Revisa las cantidades.';
  if (/jwt|session|not authenticated|no autenticado/i.test(m)) return 'Tu sesión se venció. Cierra sesión y vuelve a entrar.';
  return m ? m.replace(/^.*?:\s(?=[A-ZÁÉÍÓÚ¿])/, '') : 'Algo salió mal. Intenta de nuevo.';
};

// ---------- Sin internet: caché local y cola de ventas ----------
// Si no hay señal, la app abre con lo último que vio y guarda las ventas en una cola.
// Al volver el internet las sube con su mismo id (registrar_venta no las duplica).
const esRed = (e) => !navigator.onLine || /fetch|network|load failed|timeout|abort/i.test(String(e?.message || e || ''));
const guardarLocal = (k, v) => { try { localStorage.setItem('knova:' + k, JSON.stringify(v)); } catch { /* sin espacio */ } };
const leerLocal = (k, def = null) => { try { const v = localStorage.getItem('knova:' + k); return v == null ? def : JSON.parse(v); } catch { return def; } };
const claveNeg = (k) => `${E.negocio?.id || 'x'}:${k}`;
const cola = () => leerLocal(claveNeg('cola'), []);
const guardarCola = (c) => guardarLocal(claveNeg('cola'), c);
function pendientesPorProducto() {
  const m = {};
  cola().filter((v) => !v.error).forEach((v) => v.items.forEach((i) => { m[i.producto_id] = (m[i.producto_id] || 0) + i.cantidad; }));
  return m;
}
let sincronizando = false;
async function sincronizar() {
  if (sincronizando || !navigator.onLine || !E.negocio) return;
  const pendientes = cola().filter((v) => !v.error);
  if (!pendientes.length) return;
  sincronizando = true; pintarBandas();
  let subidas = 0;
  try { for (const v of pendientes) {
    const { error } = await sb.rpc('registrar_venta', { p_items: v.items.map(({ nombre, ...i }) => i), p_pagos: v.pagos, p_id: v.id, p_nit: v.nit, p_offline: true, p_creado_en: v.creado_en, p_cliente_id: v.cliente_id || null, p_descuento: v.descuento || 0 });
    if (error && esRed(error)) break;
    const resto = cola().map((x) => x.id === v.id ? (error ? { ...x, error: mensajeError(error) } : null) : x).filter(Boolean);
    guardarCola(resto);
    if (!error) subidas++;
  } } finally { sincronizando = false; }
  if (subidas) { E.cargado.productos = false; aviso(subidas === 1 ? 'Se subió 1 venta hecha sin internet' : `Se subieron ${subidas} ventas hechas sin internet`); if (raiz.querySelector('.app') && ['inicio', 'ventas'].includes(E.pantalla)) pintarApp(); else pintarBandas(); }
  else pintarBandas();
}

// ---------- Estado ----------
const E = {
  sesion: null, negocio: null, modulos: [], rol: null,
  pantalla: 'inicio', productos: [], stock: {}, clientes: [], ventas: [],
  carrito: [], busca: '', cargado: {}
};

// ---------- Tema del negocio ----------
function aplicarTema(n) {
  const t = n?.tema || {};
  const boton = t.boton || t.primario || '#0B1F3A', menu = t.menu || boton, fondo = t.fondo || '#F6F5F2', acento = t.acento || '#C9A227';
  const r = document.documentElement.style;
  r.setProperty('--boton', boton); r.setProperty('--menu', menu); r.setProperty('--fondo', fondo); r.setProperty('--acento', acento);
  r.setProperty('--tinta-boton', oscuro(boton) ? '#FFFFFF' : '#15171C');
  r.setProperty('--tinta-menu', oscuro(menu) ? '#FFFFFF' : '#15171C');
  const f = oscuro(fondo);
  r.setProperty('--tinta', f ? '#F4F5F7' : '#15171C'); r.setProperty('--suave', f ? '#A3A9B4' : '#5F6470');
  r.setProperty('--tarjeta', f ? '#1E2127' : '#FFFFFF'); r.setProperty('--borde', f ? '#2E323A' : '#E4E2DC');
  document.querySelector('meta[name=theme-color]').setAttribute('content', menu);
  if (n?.nombre) document.title = n.nombre;
  identidadPWA(n);
  FX.estilos(); FX.aplicar(n?.ajustes?.efectos);
  FX.fondo(n?.ajustes?.efectos, { ...t, fondo });
  document.body.style.backgroundImage = ''; document.body.style.backgroundSize = '';
  if (t.imagen_fondo === 'foto') { const velo = f ? 'rgba(0,0,0,.6),rgba(0,0,0,.6)' : 'rgba(255,255,255,.82),rgba(255,255,255,.82)'; document.body.style.backgroundImage = `linear-gradient(${velo}),` + (t.foto_fondo ? `url(${JSON.stringify(t.foto_fondo)})` : `repeating-linear-gradient(135deg,${acento}33 0 6px,transparent 6px 12px)`); document.body.style.backgroundSize = t.foto_fondo ? 'cover' : ''; }
  if (t.imagen_fondo === 'patron') { document.body.style.backgroundImage = `radial-gradient(${f ? 'rgba(255,255,255,.08)' : 'rgba(21,23,28,.07)'} 1px, transparent 1.5px)`; document.body.style.backgroundSize = '14px 14px'; }
}
// ---------- Identidad de la app instalada: nombre e ícono de cada negocio ----------
// El manifiesto sale de la función "pwa" (uno por negocio). El ícono se dibuja aquí con el logo
// o las iniciales; iPhone lo toma de apple-touch-icon y Android/Windows del manifiesto.
const PWA_URL = SUPABASE_URL + '/functions/v1/pwa';
const firmaTexto = (txt) => { let h = 5381; for (let i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
function coloresIcono(n) {
  const t = n?.tema || {}, boton = t.boton || t.primario || '#0B1F3A';
  return { menu: t.menu || boton, boton, logo: t.logo || '' };
}
const firmaIcono = (n) => { const c = coloresIcono(n); return 'v1' + firmaTexto([c.logo, c.menu, c.boton, n?.nombre || ''].join('|')); };
const iconosHechos = new Map();
function dibujarIconos(n) {
  const f = firmaIcono(n);
  if (iconosHechos.has(f)) return iconosHechos.get(f);
  const c = coloresIcono(n);
  const tarea = new Promise((listo) => {
    if (!c.logo) return listo(null);
    const i = new Image(); i.onload = () => listo(i); i.onerror = () => listo(null); i.src = c.logo;
  }).then((img) => {
    const hacer = (tam, zona) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = tam;
      const x = cv.getContext('2d');
      if (img) {
        x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, tam, tam);
        const lado = tam * zona, k = Math.min(lado / img.width, lado / img.height), w = img.width * k, h = img.height * k;
        x.imageSmoothingQuality = 'high'; x.drawImage(img, (tam - w) / 2, (tam - h) / 2, w, h);
      } else {
        x.fillStyle = c.menu; x.fillRect(0, 0, tam, tam);
        x.fillStyle = oscuro(c.menu) ? '#FFFFFF' : '#15171C';
        x.font = `700 ${Math.round(tam * zona * 0.46)}px Manrope, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(iniciales(n?.nombre), tam / 2, tam / 2 + tam * 0.02);
      }
      return cv.toDataURL('image/png');
    };
    return { firma: f, i192: hacer(192, 0.8), i512: hacer(512, 0.8), m512: hacer(512, 0.58) };
  }).catch(() => null);
  iconosHechos.set(f, tarea);
  return tarea;
}
function ponEnHead(selector, crear, attr, valor) {
  let x = document.head.querySelector(selector);
  if (!x) { x = crear(); document.head.append(x); }
  if (x.getAttribute(attr) !== valor) x.setAttribute(attr, valor);
}
function identidadPWA(n, slug) {
  slug = slug || n?.slug || new URLSearchParams(location.search).get('n');
  if (!n?.nombre) return;
  const link = (rel) => () => { const l = document.createElement('link'); l.rel = rel; return l; };
  const meta = (name) => () => { const m = document.createElement('meta'); m.name = name; return m; };
  if (slug && /^[a-z0-9][a-z0-9-]*$/i.test(slug)) ponEnHead('link[rel=manifest]', link('manifest'), 'href', `${PWA_URL}?n=${encodeURIComponent(slug.toLowerCase())}`);
  ponEnHead('meta[name="apple-mobile-web-app-title"]', meta('apple-mobile-web-app-title'), 'content', n.nombre);
  ponEnHead('meta[name="application-name"]', meta('application-name'), 'content', n.nombre);
  ponEnHead('meta[name="apple-mobile-web-app-capable"]', meta('apple-mobile-web-app-capable'), 'content', 'yes');
  dibujarIconos(n).then((ic) => {
    if (!ic || ic.firma !== firmaIcono(n)) return;
    ponEnHead('link[rel="apple-touch-icon"]', link('apple-touch-icon'), 'href', ic.i192);
    ponEnHead('link[rel="icon"]', link('icon'), 'href', ic.i192);
    document.head.querySelector('link[rel="icon"]')?.setAttribute('type', 'image/png');
  });
}
// Sube el ícono para que la app instalada (Android, Windows) lo use. Solo cuando cambió.
async function subirIcono(n) {
  if (!n?.slug || !navigator.onLine) return;
  const ic = await dibujarIconos(n);
  if (!ic || leerLocal('icono:' + n.slug) === ic.firma) return;
  const { error } = await sb.rpc('guardar_icono', { p_firma: ic.firma, p_192: ic.i192, p_512: ic.i512, p_m512: ic.m512 });
  if (!error) guardarLocal('icono:' + n.slug, ic.firma);
}
function logo(n, clase = 'logo') {
  const t = n?.tema || {};
  const d = el('div', { class: clase, 'aria-hidden': 'true' });
  if (t.logo) { d.style.backgroundImage = `url(${t.logo})`; d.style.backgroundColor = '#fff'; } else d.textContent = iniciales(n?.nombre);
  return d;
}
function efectoVenta() {
  const t = E.negocio?.tema || {};
  FX.sonar('cobrar', E.negocio?.ajustes?.efectos);
  FX.celebrar(E.negocio?.ajustes?.efectos, [t.acento || '#E8B04B', t.boton || '#0B1F3A', '#7FC8A9', '#F2A7C3']);
}

// ---------- Arranque ----------
let arrancando = null;
function arrancar() { return (arrancando ||= arrancarYa().finally(() => { arrancando = null; })); }
async function arrancarYa() {
  const { data: { session } } = await sb.auth.getSession();
  E.sesion = session;
  if (!session) {
    const guardada = leerLocal('sesion-usuario');
    if (!navigator.onLine && guardada) E.sesion = { user: guardada };   // sin internet: la última cuenta que entró
    else return pantallaEntrar();
  } else guardarLocal('sesion-usuario', { id: session.user.id, email: session.user.email });
  const uid = E.sesion.user.id;
  const ultimo = leerLocal('ultimo:' + uid);
  try {
    if (navigator.onLine) await sb.rpc('aceptar_invitaciones');   // si alguien lo invitó a su negocio
    const { data: perfil, error: pe } = await sb.from('perfiles').select('negocio_activo').eq('id', uid).maybeSingle();
    if (pe) throw pe;
    if (!perfil?.negocio_activo) return pantallaSinNegocio();
    const [{ data: neg, error }, { data: mods }, { data: mem }] = await Promise.all([
      sb.from('negocios').select('id,slug,nombre,estado,estilo,disposicion,tema,textos,ajustes,plan_id,correo_dueno,telefono').eq('id', perfil.negocio_activo).maybeSingle(),
      sb.from('negocio_modulos').select('modulo_id'),
      sb.from('miembros').select('rol,permisos').eq('usuario_id', uid).eq('negocio_id', perfil.negocio_activo).maybeSingle()
    ]);
    if (error) throw error;
    if (!neg) return pantallaSinNegocio();
    E.negocio = neg; E.modulos = (mods || []).map((m) => m.modulo_id); E.rol = mem?.rol || 'empleado'; E.permisos = mem?.permisos || {};
    guardarLocal('ultimo:' + uid, { negocio: neg, modulos: E.modulos, rol: E.rol, permisos: E.permisos });
  } catch (e) {
    if (!esRed(e) || !ultimo) throw e;
    E.negocio = ultimo.negocio; E.modulos = ultimo.modulos; E.rol = ultimo.rol; E.permisos = ultimo.permisos || {};   // sin internet: lo último que vimos
  }
  const neg = E.negocio;
  aplicarTema(neg);
  subirIcono(neg).catch(() => {});
  if (neg.estado === 'pendiente_pago') return pantallaPago();
  if (neg.estado === 'bloqueado' || neg.estado === 'cancelado') return pantallaBloqueado();
  const inicio = new URLSearchParams(location.hash.slice(1)).get('p');
  E.pantalla = (visibles().includes(inicio) || inicio === 'mas') ? inicio : 'inicio';
  pintarApp();
  sincronizar();
}

// ---------- Pantallas sueltas ----------
async function pantallaEntrar() {
  const slug = new URLSearchParams(location.search).get('n');
  let marca = null;
  if (slug) {
    const { data, error } = await sb.rpc('marca_publica', { p_slug: slug });
    marca = data?.[0] || null;
    if (!error && !marca) return pantallaNoExiste(slug);   // enlace mal escrito o app borrada
  }
  if (marca) aplicarTema(marca);
  if (marca?.estado === 'pendiente_pago' && !pantallaEntrar.dueno) return pantallaConstruccion(marca, slug);
  const correo = el('input', { type: 'email', id: 'correo', autocomplete: 'email', inputmode: 'email', placeholder: 'tu@correo.com', required: true });
  const err = el('p', { class: 'error', hidden: true });
  const listo = el('div', { class: 'sola-tarjeta', hidden: true }, [el('strong', { text: 'Revisa tu correo' }), el('p', { class: 'ayuda', text: 'Te mandamos un enlace para entrar. Ábrelo en este mismo teléfono o computadora.' })]);
  const btn = el('button', { class: 'btn acento ancho', type: 'submit', text: 'Mandarme el enlace' });
  const form = el('form', { class: 'sola-caja', onsubmit: async (ev) => {
    ev.preventDefault(); err.hidden = true; btn.disabled = true; btn.textContent = 'Enviando…';
    const { data: invitado } = await sb.rpc('hay_invitacion', { p_correo: correo.value.trim() });
    const { error } = await sb.auth.signInWithOtp({ email: correo.value.trim(), options: { emailRedirectTo: location.origin + location.pathname + location.search, shouldCreateUser: invitado === true } });
    btn.disabled = false; btn.textContent = 'Mandarme el enlace';
    if (error) { err.textContent = /signups|not found|not allowed/i.test(error.message) ? 'Ese correo no tiene una app todavía. Revisa que esté bien escrito.' : /rate|seconds/i.test(error.message) ? 'Espera un minuto antes de pedir otro enlace.' : 'No pudimos mandar el correo. Intenta de nuevo.'; err.hidden = false; return; }
    form.querySelector('.campo').hidden = true; btn.hidden = true; listo.hidden = false;
  } }, [
    marca ? logo(marca) : el('canvas', { 'data-orbe': 'breathing', 'data-tinta': '#C9A227', 'data-fondo': '#0B1F3A', style: 'width:88px;height:88px', 'aria-hidden': 'true' }),
    el('h1', { text: marca ? marca.nombre : 'Entra a tu app' }),
    el('p', { text: 'Escribe el correo con el que creaste tu app y te mandamos un enlace para entrar. Sin contraseñas.' }),
    el('label', { class: 'campo' }, ['Tu correo', correo]), err, btn, listo,
    el('a', { href: 'arma/', style: 'color:inherit;opacity:.8;font-size:14px', text: '¿Todavía no tienes app? Ármala aquí' })
  ]);
  raiz.replaceChildren(el('main', { class: 'sola' }, form));
  window.KnovaOrbe?.montarTodos(document);
}
function pantallaNoExiste(slug) {
  raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [
    el('canvas', { 'data-orbe': 'breathing', 'data-tinta': '#C9A227', 'data-fondo': '#0B1F3A', style: 'width:88px;height:88px', 'aria-hidden': 'true' }),
    el('h1', { text: 'No encontramos esta app' }),
    el('p', { text: `No hay ninguna app con el nombre "${slug}". Revisa que el enlace esté bien escrito o pídele el enlace correcto a quien te lo mandó.` }),
    el('a', { class: 'btn acento ancho', href: location.pathname, text: 'Entrar con mi correo' }),
    el('a', { class: 'btn sec ancho', style: 'color:inherit;border-color:rgba(255,255,255,.3)', href: 'arma/', text: 'Armar mi app' })
  ])));
  window.KnovaOrbe?.montarTodos(document);
}
function pantallaSinNegocio() {
  raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [
    el('h1', { text: 'Todavía no tienes una app' }),
    el('p', { text: `Entraste como ${E.sesion?.user?.email || 'este correo'} y no está ligado a ningún negocio. Si tu app es con otro correo, entra con ese. Si no, arma la tuya en unos minutos.` }),
    el('a', { class: 'btn acento ancho', href: 'arma/', text: 'Armar mi app' }),
    /@knovagt\.com$/i.test(E.sesion?.user?.email || '') ? el('a', { class: 'btn sec ancho', style: 'color:inherit;border-color:rgba(255,255,255,.3)', href: 'central/', text: 'Ir a la Central' }) : null,
    el('button', { class: 'btn sec ancho', style: 'color:inherit;border-color:rgba(255,255,255,.3)', on: salir, text: 'Entrar con otro correo' })
  ])));
}
// Quien abre el enlace de una app que aún no aprobamos
function pantallaConstruccion(marca, slug) {
  raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [
    logo(marca),
    el('canvas', { 'data-orbe': 'shaping', 'data-tinta': marca.tema?.acento || '#C9A227', 'data-fondo': marca.tema?.menu || marca.tema?.boton || '#0B1F3A', style: 'width:120px;height:120px;margin:6px auto', 'aria-hidden': 'true' }),
    el('h1', { text: 'Tu app sigue en construcción' }),
    el('p', { text: `Estamos terminando la app de ${marca.nombre}. La tendremos lo antes posible y te avisaremos por correo${PAGO.whatsapp ? ' y WhatsApp' : ''} con el enlace para entrar.` }),
    PAGO.whatsapp ? el('a', { class: 'btn acento ancho', href: `https://wa.me/${PAGO.whatsapp}?text=${encodeURIComponent('Hola, quiero saber cómo va mi app ' + slug)}`, target: '_blank', rel: 'noopener', text: 'Preguntar por WhatsApp' }) : null,
    el('button', { class: 'btn sec ancho', style: 'color:inherit;border-color:rgba(255,255,255,.3)', on: () => { pantallaEntrar.dueno = true; pantallaEntrar(); }, text: 'Soy el dueño: entrar' })
  ])));
  window.KnovaOrbe?.montarTodos?.(raiz);
}
function pantallaPago() {
  const n = E.negocio, t = PAGO.transferencia || {};
  const wa = (txt) => `https://wa.me/${PAGO.whatsapp}?text=${encodeURIComponent(txt)}`;
  const datos = el('div', { class: 'sola-tarjeta' }, [
    el('strong', { text: 'Para activarla, paga y te avisamos' }),
    t.cuenta ? el('p', { class: 'ayuda', text: `Depósito o transferencia: ${t.banco}, cuenta ${t.tipo ? t.tipo.toLowerCase() + ' ' : ''}${t.cuenta}${t.nombre ? ', a nombre de ' + t.nombre : ''}. Referencia: ${n.slug}` }) : null,
    PAGO.whatsapp ? el('a', { class: 'btn ancho', href: wa(`Hola, quiero pagar mi app ${n.slug} con tarjeta. ¿Me mandan el enlace?`), target: '_blank', rel: 'noopener', text: 'Pagar con tarjeta (por WhatsApp)' }) : null,
    PAGO.whatsapp ? el('a', { class: 'btn sec ancho', href: wa(`Hola, ya pagué mi app ${n.slug}. Les mando el comprobante.`), target: '_blank', rel: 'noopener', text: 'Ya pagué: mandar comprobante' }) : null
  ]);
  raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [
    logo(n), el('h1', { text: 'Tu app sigue en construcción' }),
    el('p', { text: `${n.nombre} ya está armada con tus colores y tus módulos. La tendremos lista lo antes posible: se activa en cuanto confirmemos tu pago y te avisamos por correo${PAGO.whatsapp ? ' y WhatsApp' : ''}.` }),
    datos,
    el('button', { class: 'btn sec ancho', style: 'color:inherit;border-color:rgba(255,255,255,.3)', on: () => location.reload(), text: 'Ya me confirmaron: revisar' }),
    el('button', { class: 'btn sec ancho', style: 'color:inherit;border:0;opacity:.75', on: salir, text: 'Salir' })
  ])));
}
function pantallaBloqueado() {
  raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [
    logo(E.negocio), el('h1', { text: 'Tu app está en pausa' }),
    el('p', { text: 'Escríbenos para reactivarla. Tus datos están guardados.' }),
    PAGO.whatsapp ? el('a', { class: 'btn acento ancho', href: `https://wa.me/${PAGO.whatsapp}?text=${encodeURIComponent('Hola, mi app ' + E.negocio.slug + ' está en pausa.')}`, target: '_blank', rel: 'noopener', text: 'Escribir por WhatsApp' }) : null,
    el('button', { class: 'btn sec ancho', style: 'color:inherit;border-color:rgba(255,255,255,.3)', on: salir, text: 'Salir' })
  ])));
}
async function salir() {
  if (cola().length && !confirm('Tienes ventas sin subir. Si cierras sesión se quedan en este teléfono hasta que vuelvas a entrar. ¿Cerrar sesión?')) return;
  try { localStorage.removeItem('knova:sesion-usuario'); } catch { /* nada */ }
  try { await sb.auth.signOut({ scope: 'local' }); } catch { /* sin internet */ }
  location.href = location.pathname + location.search;
}

// ---------- Marco de la app ----------
const PANTALLAS = {
  inicio:    { nombre: 'Inicio',    icono: 'inicio',    desc: 'Cómo va el día', pintar: pInicio },
  vender:    { nombre: 'Vender',    icono: 'vender',    desc: 'Cobra en segundos', modulo: 'ventas', pintar: pVender },
  productos: { nombre: 'Productos', icono: 'productos', desc: 'Inventario y precios', modulo: 'inventario', pintar: pProductos },
  ventas:    { nombre: 'Ventas',    icono: 'ventas',    desc: 'Lo que has vendido', modulo: 'ventas', pintar: pVentas },
  clientes:  { nombre: 'Clientes',  icono: 'clientes',  desc: 'Tu cartera', modulo: 'clientes', pintar: pClientes },
  ajustes:   { nombre: 'Ajustes',   icono: 'ajustes',   desc: 'Tu negocio y tu cuenta', pintar: pAjustes },
  mas:       { nombre: 'Más',       icono: 'cuadricula',       desc: 'Todas tus herramientas', pintar: pMas }
};
// Lo mismo que revisa el servidor (función puede): cada rol solo ve las pantallas que puede usar
const BASE_EMPLEADO = ['ventas', 'clientes', 'caja', 'asistencia', 'citas', 'garantias', 'inventario'];
function puedeVer(mod) {
  if (!mod || E.rol === 'dueno') return true;
  if (E.rol === 'encargado') return mod !== 'usuarios';
  const p = E.permisos?.[mod];
  if (p != null) return Array.isArray(p) ? p.includes('leer') || p.includes('escribir') : typeof p === 'object' ? !!(p.leer || p.escribir) : !!p;
  return BASE_EMPLEADO.includes(mod);
}
const visibles = () => Object.keys(PANTALLAS).filter((k) => k !== 'mas' && (!PANTALLAS[k].modulo || E.modulos.includes(PANTALLAS[k].modulo)) && puedeVer(PANTALLAS[k].modulo));
const extras = () => visibles().filter((k) => PANTALLAS[k].extra);
// Menú: lo de todos los días; el resto vive en "Más"
const enMenu = () => { const base = visibles().filter((k) => !PANTALLAS[k].extra); return extras().length ? [...base.filter((k) => k !== 'ajustes'), 'mas'] : base; };
function pMas(c) {
  const grupos = {};
  for (const k of [...extras(), 'ajustes']) (grupos[PANTALLAS[k].grupo || 'Tu cuenta'] ||= []).push(k);
  for (const [g, ks] of Object.entries(grupos)) {
    c.append(el('h2', { text: g }), el('div', { class: 'tarjetas' }, ks.map((k) =>
      el('button', { class: 'tarjeta-modulo', on: () => ir(k) }, [icono(PANTALLAS[k].icono, 28), el('div', {}, [el('strong', { text: texto(k) }), el('br'), el('span', { text: PANTALLAS[k].desc })])]))));
  }
}
const texto = (k) => E.negocio?.textos?.[k] || PANTALLAS[k].nombre;
const puedeEscribir = () => ['activo', 'en_gracia'].includes(E.negocio.estado);
function ir(p) {
  if (E.pantalla === 'ajustes' && p !== 'ajustes') aplicarTema(E.negocio);   // quita la vista previa de efectos que no se guardó
  E.pantalla = p; E.busca = ''; history.replaceState(null, '', '#p=' + p); pintarApp(); window.scrollTo(0, 0); }

function pintarApp() {
  const n = E.negocio, estilo = n.estilo || 'tarjetas', pos = n.disposicion?.menu || 'abajo';
  const conMenu = estilo === 'clasico' || E.pantalla !== 'inicio';
  const posMenu = estilo === 'clasico' ? pos : 'abajo';
  const cab = el('header', { class: 'cabeza' }, [
    estilo !== 'clasico' && E.pantalla !== 'inicio' ? el('button', { class: 'icono-btn', 'aria-label': 'Volver al inicio', on: () => ir('inicio') }, icono('atras')) : logo(n, 'logo chico'),
    el('div', { class: 'titulo' }, [el('strong', { text: E.pantalla === 'inicio' ? n.nombre : texto(E.pantalla) }), el('small', { text: E.pantalla === 'inicio' ? new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' }) : n.nombre })]),
    estilo === 'buscador' ? el('canvas', { 'data-orbe': E.trabajando ? 'working' : 'breathing', 'data-tinta': n.tema?.acento || '#C9A227', 'data-fondo': n.tema?.menu || n.tema?.boton || '#0B1F3A', style: 'width:36px;height:36px', 'aria-hidden': 'true' }) : null,
    tuto?.tiene(E.pantalla) ? el('button', { class: 'icono-btn ayuda-btn', 'aria-label': 'Guía de esta pantalla', title: 'Guía de esta pantalla', on: () => tuto.abrir(E.pantalla) }, '?') : null
  ]);
  const bandas = [el('div', { id: 'bandas' })];

  const contenido = el('main', { class: 'contenido pantalla-' + E.pantalla, id: 'contenido' });
  const menu = conMenu && (estilo === 'clasico' || E.pantalla !== 'inicio') ? el('nav', { class: 'menu ' + posMenu, 'aria-label': 'Menú' },
    enMenu().map((k) => el('button', { 'aria-current': (E.pantalla === k || (k === 'mas' && PANTALLAS[E.pantalla]?.extra)) ? 'page' : null, on: () => ir(k) }, [icono(PANTALLAS[k].icono), texto(k)]))) : null;

  const cuerpo = el('div', { class: 'cuerpo' }, posMenu === 'lado' && menu ? [menu, contenido] : [contenido]);
  const partes = [cab, ...bandas];
  if (menu && posMenu === 'arriba') partes.push(menu);
  partes.push(cuerpo);
  if (menu && posMenu === 'abajo') partes.push(menu);
  // En computadora: menú lateral fijo con la marca (en el celular no se ve)
  const lateral = el('nav', { class: 'lateral', 'aria-label': 'Menú principal' }, [
    el('div', { class: 'marca' }, [logo(n, 'logo chico'), el('div', {}, [el('strong', { text: n.nombre }), el('small', { text: new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' }) })])]),
    ...enMenu().map((k) => el('button', { 'aria-current': (E.pantalla === k || (k === 'mas' && PANTALLAS[E.pantalla]?.extra)) ? 'page' : null, on: () => ir(k) }, [icono(PANTALLAS[k].icono, 20), texto(k)])),
    el('div', { style: 'flex:1' }),
    !enMenu().includes('ajustes') ? el('button', { 'aria-current': E.pantalla === 'ajustes' ? 'page' : null, on: () => ir('ajustes') }, [icono('ajustes', 20), texto('ajustes')]) : null
  ]);
  raiz.replaceChildren(el('div', { class: 'app estilo-' + estilo + (menu && posMenu === 'abajo' ? ' con-menu-abajo' : '') }, [lateral, el('div', { class: 'columna' }, partes)]));
  pintarBandas();
  PANTALLAS[E.pantalla].pintar(contenido);
  window.KnovaOrbe?.montarTodos(document);
  tuto?.alEntrar(E.pantalla);
}
function pintarBandas() {
  const caja = document.getElementById('bandas'), n = E.negocio;
  if (!caja || !n) return;
  const b = [];
  if (n.estado === 'en_gracia') b.push(el('div', { class: 'banda gracia', text: 'Tu pago está pendiente. Tienes unos días de gracia antes de que la app pase a solo lectura.' }));
  if (n.estado === 'suspendido') b.push(el('div', { class: 'banda solo-lectura', text: 'App en solo lectura por falta de pago. Puedes ver tus datos, pero no registrar cambios.' }));
  const pend = cola(), ok = pend.filter((v) => !v.error).length, mal = pend.filter((v) => v.error).length;
  const orbe = (estado) => el('canvas', { 'data-orbe': estado, 'data-tinta': '#FFFFFF', 'data-fondo': '#15171C', style: 'width:20px;height:20px;flex:0 0 auto', 'aria-hidden': 'true' });
  if (!navigator.onLine) b.push(el('div', { class: 'banda offline' }, [orbe('connecting'), `Sin internet: puedes seguir vendiendo.${ok ? ` ${ok} ${ok === 1 ? 'venta se subirá sola' : 'ventas se subirán solas'} al volver la señal.` : ''}`]));
  else if (ok) b.push(el('div', { class: 'banda offline' }, [orbe('connecting'), sincronizando ? `Subiendo ${ok} ${ok === 1 ? 'venta hecha' : 'ventas hechas'} sin internet…` : `${ok} ${ok === 1 ? 'venta' : 'ventas'} por subir.`]));
  if (mal) b.push(el('button', { class: 'banda solo-lectura', style: 'border:0;width:100%;text-align:left;cursor:pointer', on: () => hojaRechazadas() }, `${mal} ${mal === 1 ? 'venta hecha sin internet no se pudo guardar' : 'ventas hechas sin internet no se pudieron guardar'}. Toca para revisar.`));
  caja.replaceChildren(...b);
  window.KnovaOrbe?.montarTodos(caja);
}
function hojaRechazadas() {
  const malas = cola().filter((v) => v.error);
  const cerrar = hoja('Ventas sin subir', [
    el('p', { class: 'ayuda', text: 'Estas ventas se hicieron sin internet y el sistema no las aceptó (por ejemplo, un producto que se borró). Revísalas y vuelve a registrarlas si hace falta.' }),
    el('div', { class: 'lista' }, malas.map((v) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: `${q(v.total)} · ${new Date(v.creado_en).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` }), el('span', { text: `${v.items.map((i) => `${fmtCant(i.cantidad)} ${i.nombre}`).join(', ')} · ${v.error}` })])]))),
    el('button', { class: 'btn sec ancho', on: () => { guardarCola(cola().filter((v) => !v.error)); cerrar(); pintarBandas(); aviso('Listo, se quitaron de la lista'); }, text: 'Ya las revisé: quitarlas de la lista' })
  ]);
}

// ---------- Datos ----------
async function cargarProductos(forzar) {
  if (E.cargado.productos && !forzar) return;
  const [{ data: ps, error: e1 }, { data: st, error: e2 }] = await Promise.all([
    sb.from('productos').select('id,nombre,precio,costo,stock_minimo,sku,codigo_barras,unidad,categoria_id,extra,foto').is('borrado_en', null).eq('activo', true).order('nombre').limit(1000),
    sb.from('v_stock').select('producto_id,cantidad').limit(5000)
  ]);
  const error = e1 || e2;
  if (error) {
    const c = leerLocal(claveNeg('productos'));
    if (!esRed(error) || !c) throw error;
    E.productos = c.productos; E.stock = c.stock;
  } else {
    E.productos = ps || []; E.stock = {};
    (st || []).forEach((r) => { E.stock[r.producto_id] = (E.stock[r.producto_id] || 0) + Number(r.cantidad || 0); });
    guardarLocal(claveNeg('productos'), { productos: E.productos, stock: E.stock });
  }
  const pend = pendientesPorProducto();   // lo vendido sin internet todavía no está en la base
  for (const [id, cant] of Object.entries(pend)) descontarLocal(id, cant);
  calcularGrupos();
  E.cargado.productos = true;
}
// Grupos (un servicio que lleva otros productos) y productos que no se cuentan
const partes = (p) => (Array.isArray(p?.extra?.componentes) ? p.extra.componentes : []).filter((c) => c && c.id);
const esGrupo = (p) => partes(p).length > 0;
const sinConteo = (p) => !!p?.extra?.sin_conteo;
const seCuenta = (p) => !esGrupo(p) && !sinConteo(p);
const prodPorId = (id) => E.productos.find((x) => x.id === id);
function descontarLocal(id, cant) {
  const p = prodPorId(id);
  if (esGrupo(p)) { partes(p).forEach((c) => { const h = prodPorId(c.id); if (seCuenta(h)) E.stock[c.id] = (E.stock[c.id] || 0) - cant * Number(c.cant || 1); }); return; }
  if (!sinConteo(p)) E.stock[id] = (E.stock[id] || 0) - cant;
}
// Lo que no se cuenta nunca se acaba; un grupo alcanza para lo que alcancen sus partes
function calcularGrupos() {
  E.productos.forEach((p) => { if (sinConteo(p)) E.stock[p.id] = Infinity; });
  E.productos.forEach((p) => {
    if (!esGrupo(p)) return;
    const alcances = partes(p).map((c) => { const h = prodPorId(c.id); return !h ? 0 : seCuenta(h) ? Math.floor((E.stock[c.id] || 0) / Number(c.cant || 1)) : Infinity; });
    E.stock[p.id] = alcances.length ? Math.max(0, Math.min(...alcances)) : 0;
  });
}
const etiquetaStock = (p) => sinConteo(p) ? 'No se cuenta' : esGrupo(p) ? (E.stock[p.id] === Infinity ? 'Grupo' : `Alcanza para ${fmtCant(E.stock[p.id])}`) : null;
async function cargarClientes(forzar) {
  if (E.cargado.clientes && !forzar) return;
  const { data, error } = await sb.from('clientes').select('id,nombre,telefono,nit,correo').is('borrado_en', null).order('nombre').limit(1000);
  if (error) {
    const c = leerLocal(claveNeg('clientes'));
    if (!esRed(error) || !c) throw error;
    E.clientes = c;
  } else { E.clientes = data || []; guardarLocal(claveNeg('clientes'), E.clientes); }
  E.cargado.clientes = true;
}
const filtrar = (lista, texto, campos) => { const t = texto.trim().toLowerCase(); return t ? lista.filter((x) => campos.some((c) => String(x[c] || '').toLowerCase().includes(t))) : lista; };
function cajaBusca(placeholder, alEscribir) {
  const inp = el('input', { type: 'search', placeholder, value: E.busca, 'aria-label': placeholder });
  inp.addEventListener('input', () => { E.busca = inp.value; alEscribir(); });
  return { caja: el('label', { class: 'caja-busca' }, [icono('buscar', 20), inp]), inp };
}
function enCarga(c) { c.append(el('div', { class: 'vacio', text: 'Cargando…' })); }
function falla(c, e) { c.replaceChildren(el('p', { class: 'error', text: mensajeError(e) })); }

// ---------- Inicio ----------
async function pInicio(c) {
  const n = E.negocio, estilo = n.estilo || 'tarjetas';
  const opciones = enMenu().filter((k) => k !== 'inicio');
  if (estilo === 'tarjetas') {
    const orden = n.disposicion?.orden || opciones;
    const tamanos = n.disposicion?.tamanos || { vender: 'grande', productos: 'media' };
    c.append(el('div', { class: 'tarjetas' }, orden.filter((k) => opciones.includes(k)).map((k) =>
      el('button', { class: 'tarjeta-modulo ' + (tamanos[k] || ''), on: () => ir(k) }, [icono(PANTALLAS[k].icono, 28), el('div', {}, [el('strong', { text: texto(k) }), el('br'), el('span', { text: PANTALLAS[k].desc })])]))));
  } else if (estilo === 'buscador') {
    const res = el('div', { class: 'resultados' });
    const conIA = iaDisponible();
    const zonaIA = el('div', { class: 'ia-en-busqueda' });
    // Con IA: Enter (o la fila "Preguntar a la IA") responde ahí mismo, debajo de la búsqueda
    const preguntarIA = (t) => {
      t = (t || '').trim(); if (!t) return;
      res.replaceChildren();
      const conv = K.chatIA({ compacto: true, cabeza: false, uso: false, sugerencias: false, alto: 'min(46vh,420px)', inicial: t });
      zonaIA.replaceChildren(el('div', { class: 'ia-tarjeta' }, [
        el('div', { class: 'ia-tarjeta-cabeza' }, [el('span', { class: 'ia-chispa', text: '✦' }), el('strong', { text: 'Respuesta de tu asistente' }),
          el('button', { class: 'icono-btn', style: 'background:transparent;color:var(--suave)', 'aria-label': 'Cerrar respuesta', on: () => zonaIA.replaceChildren() }, icono('cerrar', 18))]),
        conv.nodo]));
    };
    const { caja, inp } = cajaBusca(conIA ? 'Busca o pregúntale a la IA…' : '¿Qué necesitas? Ej. harina, vender, clientes', () => buscarGlobal(res, conIA ? preguntarIA : null));
    if (conIA) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); preguntarIA(inp.value); } });
    c.append(el('section', { class: 'buscador-inicio' + (conIA ? ' con-ia' : '') }, [
      el('canvas', { 'data-orbe': 'breathing', 'data-tinta': n.tema?.boton || '#0B1F3A', 'data-fondo': n.tema?.fondo || '#F6F5F2', style: 'width:96px;height:96px', 'aria-hidden': 'true' }),
      el('h2', { text: '¿Qué necesitas hoy?' }), caja,
      conIA ? el('p', { class: 'ayuda', text: 'Escribe tu pregunta y presiona Enter para que te responda la IA con tus datos.' }) : null,
      el('div', { class: 'atajos' }, opciones.map((k) => el('button', { on: () => ir(k), text: texto(k) }))), zonaIA, res
    ]));
    setTimeout(() => inp.focus(), 50);
  }
  // Otros estilos: botón flotante para preguntarle a la IA
  if (estilo !== 'buscador' && iaDisponible()) {
    const fab = el('button', { class: 'ia-fab', 'aria-label': 'Preguntar a la IA', on: () => K.hojaIA() }, [
      el('canvas', { 'data-orbe': 'breathing', 'data-tinta': n.tema?.acento || '#C9A227', 'data-fondo': n.tema?.menu || n.tema?.boton || '#0B1F3A', style: 'width:26px;height:26px', 'aria-hidden': 'true' }),
      el('span', { text: 'Pregúntale a la IA' })]);
    c.append(fab);
  }
  const resumen = el('section', { class: 'cifras' }, [cifra('Vendido hoy', '…'), cifra('Ventas hoy', '…'), cifra('Productos', '…'), cifra('Por acabarse', '…')]);
  const ult = el('section', { class: 'lista' });
  c.append(el('h2', { text: 'Hoy' }), resumen, el('h2', { text: 'Últimas ventas' }), ult);
  try {
    const [{ data: vs }] = await Promise.all([
      sb.from('ventas').select('id,folio,total,creado_en,estado,cliente_id').neq('estado', 'anulado').gte('creado_en', hoyISO()).order('creado_en', { ascending: false }).limit(200),
      E.modulos.includes('inventario') ? cargarProductos() : Promise.resolve()
    ]);
    const pendHoy = cola().filter((v) => !v.error && v.creado_en >= hoyISO());
    const total = (vs || []).reduce((t, v) => t + Number(v.total), 0) + pendHoy.reduce((t, v) => t + v.total, 0);
    const bajos = E.productos.filter((p) => (E.stock[p.id] || 0) <= Number(p.stock_minimo || 0)).length;
    resumen.replaceChildren(cifra('Vendido hoy', q(total)), cifra('Ventas hoy', String((vs || []).length + pendHoy.length)), cifra('Productos', String(E.productos.length)), cifra('Por acabarse', String(bajos)));
    ult.replaceChildren(...pendHoy.slice().reverse().map(renglonPendiente), ...((vs || []).slice(0, 5).map(renglonVenta)));
    if (!vs?.length && !pendHoy.length) ult.append(el('div', { class: 'vacio', text: 'Todavía no hay ventas hoy.' }));
  } catch (e) { ult.replaceChildren(el('p', { class: 'error', text: mensajeError(e) })); }
}
const cifra = (k, v) => el('div', { class: 'cifra' }, [el('span', { text: k }), el('strong', { text: v })]);
let turnoBusca = 0;
const iaDisponible = () => visibles().includes('asistente');
async function buscarGlobal(res, preguntarIA) {
  const turno = ++turnoBusca;
  const t = E.busca.trim().toLowerCase();
  if (!t) return res.replaceChildren();
  const filaIA = preguntarIA ? el('button', { class: 'renglon fila-ia', on: () => preguntarIA(E.busca) }, [el('span', { class: 'ia-chispa', text: '✦' }), el('div', { class: 'info' }, [el('strong', { text: 'Preguntar a la IA' }), el('span', { text: `“${E.busca.trim()}”` })]), el('span', { class: 'num', text: 'Enter' })]) : null;
  const acciones = visibles().filter((k) => k !== 'inicio' && (texto(k).toLowerCase().includes(t) || PANTALLAS[k].desc.toLowerCase().includes(t)))
    .map((k) => el('button', { class: 'renglon', on: () => ir(k) }, [icono(PANTALLAS[k].icono), el('div', { class: 'info' }, [el('strong', { text: texto(k) }), el('span', { text: PANTALLAS[k].desc })])]));
  if (E.modulos.includes('inventario')) { try { await cargarProductos(); } catch { /* sin productos */ } }
  if (turno !== turnoBusca) return;   // ya escribió otra cosa
  const prods = filtrar(E.productos, t, ['nombre', 'sku', 'codigo_barras']).slice(0, 8).map((p) =>
    el('button', { class: 'renglon', on: () => { E.carrito = []; if (agregar(p)) ir('vender'); } }, [icono('productos'), el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: `Quedan ${fmtCant(E.stock[p.id])} · toca para venderlo` })]), el('span', { class: 'num', text: q(p.precio) })]));
  res.replaceChildren(...(filaIA ? [filaIA] : []), ...acciones, ...prods);
  if (!acciones.length && !prods.length && !filaIA) res.append(el('div', { class: 'vacio', text: `No encontré "${E.busca}".` }));
}
const fmtCant = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 3 });

// ---------- Vender ----------
const negativoPermitido = () => E.negocio?.ajustes?.permitir_stock_negativo === true;
function hayPara(id, cantidad) {
  if (negativoPermitido() || cantidad <= (E.stock[id] || 0)) return true;
  const p = E.productos.find((x) => x.id === id);
  FX.sonar('error', E.negocio?.ajustes?.efectos);
  aviso((E.stock[id] || 0) <= 0 ? `${p?.nombre || 'Ese producto'} está agotado` : `Solo quedan ${fmtCant(E.stock[id])} de ${p?.nombre || 'ese producto'}`);
  return false;
}
function agregar(p) {
  const i = E.carrito.find((x) => x.id === p.id);
  if (!hayPara(p.id, (i ? i.cantidad : 0) + 1)) return false;
  if (i) i.cantidad += 1; else E.carrito.push({ id: p.id, nombre: p.nombre, precio: Number(p.precio), cantidad: 1 });
  FX.sonar('agregar', E.negocio?.ajustes?.efectos);
  return true;
}
async function pVender(c) {
  enCarga(c);
  try { await cargarProductos(); } catch (e) { return falla(c, e); }
  c.replaceChildren();
  const rejilla = el('div', { class: 'productos-venta' });
  const pintarRejilla = () => {
    const lista = filtrar(E.productos, E.busca, ['nombre', 'sku', 'codigo_barras']);
    rejilla.replaceChildren(...lista.map((p) => {
      const st = E.stock[p.id] || 0;
      return el('button', { class: 'prod' + (st <= 0 ? ' agotado' : ''), on: () => { agregar(p); pintarCarrito(); } }, [
        el('strong', { text: p.nombre }), el('div', { class: 'pie-prod' }, [el('small', { text: st <= 0 ? 'Agotado' : `Quedan ${fmtCant(st)}` }), el('span', { class: 'precio', text: q(p.precio) })])]);
    }));
    if (!lista.length) rejilla.append(el('div', { class: 'vacio', style: 'grid-column:1/-1', text: E.productos.length ? 'Ningún producto coincide.' : 'Aún no tienes productos. Agrégalos en Productos.' }));
  };
  const { caja, inp } = cajaBusca('Buscar producto o código', pintarRejilla);
  const escaner = E.modulos.includes('codigos') ? el('button', { class: 'btn sec', 'aria-label': 'Escanear código', on: () => escanear((cod) => {
    const p = E.productos.find((x) => [x.codigo_barras, x.sku].includes(cod));
    if (!p) { inp.value = cod; E.busca = cod; pintarRejilla(); return aviso(`No hay producto con el código ${cod}`); }
    if (agregar(p)) { pintarCarrito(); aviso(`${p.nombre} agregado`); }
  }) }, [icono('codigo', 20), 'Escanear']) : null;
  c.append(el('div', { class: 'barra-acciones' }, [caja, escaner]), rejilla);
  pintarRejilla();
  const carrito = el('div', { class: 'carrito', id: 'carrito' });
  c.append(carrito);
  function pintarCarrito() {
    const total = E.carrito.reduce((t, i) => t + i.precio * i.cantidad, 0), piezas = E.carrito.reduce((t, i) => t + i.cantidad, 0);
    carrito.classList.toggle('vacia', !E.carrito.length);
    // En computadora el carrito vive a la derecha con sus renglones; en el celular es la barra de abajo
    const renglones = el('div', { class: 'carrito-items' }, E.carrito.length ? E.carrito.map((i) => el('div', { class: 'renglon' }, [
      el('div', { class: 'info' }, [el('strong', { text: i.nombre }), el('span', { text: `${q(i.precio)} c/u · ${q(i.precio * i.cantidad)}` })]),
      el('div', { class: 'cantidad' }, [
        el('button', { 'aria-label': 'Quitar uno', on: () => { i.cantidad -= 1; if (i.cantidad <= 0) E.carrito = E.carrito.filter((x) => x !== i); pintarCarrito(); } }, '−'),
        el('span', { text: fmtCant(i.cantidad) }),
        el('button', { 'aria-label': 'Agregar uno', on: () => { if (!hayPara(i.id, i.cantidad + 1)) return; i.cantidad += 1; pintarCarrito(); } }, '+')])])) : [el('p', { class: 'ayuda', text: 'Toca un producto para agregarlo a la venta.' })]);
    carrito.replaceChildren(
      el('h3', { class: 'carrito-titulo', text: 'Venta actual' }), renglones,
      el('button', { class: 'resumen', style: 'border:0;background:transparent;text-align:left;padding:0', on: () => E.carrito.length && hojaCarrito(pintarCarrito) }, [el('strong', { text: q(total) }), el('span', { text: `${fmtCant(piezas)} ${piezas === 1 ? 'producto' : 'productos'} · ver detalle` })]),
      el('button', { class: 'btn cobrar', disabled: (!puedeEscribir() || !E.carrito.length) || null, on: () => hojaCobrar(total, () => { pintarCarrito(); pintarRejilla(); }) }, 'Cobrar'));
  }
  pintarCarrito();
}
function hoja(titulo, hijos) {
  const cerrar = () => { fondo.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = (e) => { if (e.key === 'Escape') cerrar(); };
  const fondo = el('div', { class: 'hoja-fondo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, el('div', { class: 'hoja' }, [
    el('div', { class: 'hoja-cabeza' }, [el('h3', { text: titulo }), el('button', { class: 'icono-btn', style: 'background:var(--tarjeta);color:var(--tinta)', 'aria-label': 'Cerrar', on: cerrar }, icono('cerrar'))]), ...hijos]));
  fondo.addEventListener('click', (e) => { if (e.target === fondo) cerrar(); });
  document.addEventListener('keydown', esc_);
  document.body.append(fondo);
  setTimeout(() => fondo.querySelector('input,select,textarea,button.btn')?.focus(), 30);
  return cerrar;
}
function hojaCarrito(alCambiar) {
  const lista = el('div', { class: 'lista' });
  const pintar = () => {
    lista.replaceChildren(...E.carrito.map((i) => el('div', { class: 'renglon' }, [
      el('div', { class: 'info' }, [el('strong', { text: i.nombre }), el('span', { text: q(i.precio) + ' c/u' })]),
      el('div', { class: 'cantidad' }, [
        el('button', { 'aria-label': 'Quitar uno', on: () => { i.cantidad -= 1; if (i.cantidad <= 0) E.carrito = E.carrito.filter((x) => x !== i); pintar(); alCambiar(); } }, '−'),
        el('span', { text: fmtCant(i.cantidad) }),
        el('button', { 'aria-label': 'Agregar uno', on: () => { if (!hayPara(i.id, i.cantidad + 1)) return; i.cantidad += 1; pintar(); alCambiar(); } }, '+')])])));
    if (!E.carrito.length) { cerrar(); }
  };
  const cerrar = hoja('Tu venta', [lista, el('button', { class: 'btn sec ancho', on: () => { E.carrito = []; alCambiar(); cerrar(); }, text: 'Vaciar venta' })]);
  pintar();
}
function hojaCobrar(subtotal, alTerminar) {
  let metodo = 'efectivo', descuento = 0, total = subtotal;
  const conDesc = E.modulos.includes('descuentos'), conApartado = E.modulos.includes('por_cobrar');
  const totalTxt = el('p', { class: 'total-grande', text: q(total) });
  const anticipo = el('input', { type: 'number', inputmode: 'decimal', min: '0', step: '0.01', placeholder: 'Q0.00' });
  const campoAnt = el('label', { class: 'campo', hidden: true }, ['Anticipo (lo que deja hoy)', anticipo]);
  const fijarDesc = (d) => { descuento = Math.min(Math.max(0, Math.round(d * 100) / 100), subtotal); total = subtotal - descuento; totalTxt.textContent = descuento ? `${q(total)}` : q(total); notaDesc.textContent = descuento ? `Subtotal ${q(subtotal)} · descuento ${q(descuento)}` : ''; recibido.placeholder = q(total); recibido.dispatchEvent(new Event('input')); };
  const notaDesc = el('p', { class: 'ayuda', style: 'text-align:center' });
  let promoSel = 'ninguno';
  const promos = el('div', { class: 'metodos' });
  const libre = el('input', { type: 'number', inputmode: 'decimal', min: '0', step: '0.01', placeholder: 'Otro descuento en Q', style: 'flex:1;min-width:120px' });
  const pintarPromos = () => promos.replaceChildren(
    el('button', { type: 'button', 'aria-pressed': String(promoSel === 'ninguno'), on: () => { promoSel = 'ninguno'; libre.value = ''; fijarDesc(0); pintarPromos(); } }, 'Sin descuento'),
    ...(E.negocio.ajustes?.descuentos?.promos || []).map((p, i) => el('button', { type: 'button', 'aria-pressed': String(promoSel === i), on: () => { promoSel = i; libre.value = ''; fijarDesc(p.tipo === 'pct' ? subtotal * p.valor / 100 : p.valor); pintarPromos(); } }, p.nombre)),
    libre);
  libre.addEventListener('input', () => { promoSel = 'libre'; fijarDesc(Number(libre.value) || 0); pintarPromos(); libre.focus(); });
  const metodos = el('div', { class: 'metodos' });
  const recibido = el('input', { type: 'number', inputmode: 'decimal', min: '0', step: '0.01', placeholder: q(total) });
  const vuelto = el('p', { class: 'ayuda', style: 'text-align:center;font-size:15px' });
  const campoRec = el('label', { class: 'campo' }, ['Con cuánto paga', recibido]);
  const nit = el('input', { placeholder: 'CF', value: 'CF', autocomplete: 'off' });
  const err = el('p', { class: 'error', hidden: true });
  // Cliente (opcional): para el crédito y para juntar puntos
  const conLealtad = E.modulos.includes('lealtad');
  const cliente = E.modulos.includes('clientes') ? el('select', {}, [el('option', { value: '', text: 'Sin cliente' })]) : null;
  if (cliente) cargarClientes().then(() => { cliente.append(...E.clientes.map((x) => el('option', { value: x.id, text: x.nombre }))); }).catch(() => {});
  cliente?.addEventListener('change', () => { const x = E.clientes.find((y) => y.id === cliente.value); if (x?.nit) nit.value = x.nit; });
  const pintarMetodos = () => metodos.replaceChildren(...[['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta'], ['transferencia', 'Transferencia'], ['credito', 'Al crédito'], ...(conApartado ? [['apartado', 'Apartado']] : [])].map(([id, n]) =>
    el('button', { type: 'button', 'aria-pressed': String(metodo === id), on: () => { metodo = id; campoRec.hidden = metodo !== 'efectivo'; campoAnt.hidden = metodo !== 'apartado'; pintarMetodos(); } }, n)));
  recibido.addEventListener('input', () => { const r = Number(recibido.value); vuelto.textContent = r >= total ? `Vuelto: ${q(r - total)}` : ''; });
  pintarMetodos();
  const btn = el('button', { class: 'btn acento ancho', text: 'Confirmar cobro' });
  btn.addEventListener('click', async () => {
    err.hidden = true; btn.disabled = true; btn.textContent = 'Guardando…';
    const venta = {
      id: crypto.randomUUID(), creado_en: new Date().toISOString(), total: Number(total.toFixed(2)), nit: nit.value.trim() || 'CF',
      items: E.carrito.map((i) => ({ producto_id: i.id, cantidad: i.cantidad, precio: i.precio, nombre: i.nombre })),
      pagos: metodo === 'credito' ? [] : metodo === 'apartado' ? (Number(anticipo.value) > 0 ? [{ monto: Number(Number(anticipo.value).toFixed(2)), metodo: 'efectivo' }] : []) : [{ monto: Number(total.toFixed(2)), metodo }],
      cliente_id: cliente?.value || null, descuento: Number(descuento.toFixed(2)), tipo: metodo === 'apartado' ? 'pedido' : 'venta'
    };
    if (metodo === 'apartado' && (!venta.cliente_id || !navigator.onLine)) { err.textContent = !navigator.onLine ? 'Para apartar necesitas internet.' : 'Para apartar elige el cliente.'; err.hidden = false; btn.disabled = false; btn.textContent = 'Confirmar cobro'; return; }
    if (metodo === 'apartado' && Number(anticipo.value) > total) { err.textContent = 'El anticipo es mayor que el total.'; err.hidden = false; btn.disabled = false; btn.textContent = 'Confirmar cobro'; return; }
    if (metodo === 'credito' && !venta.cliente_id && cliente) { err.textContent = 'Para vender al crédito elige el cliente.'; err.hidden = false; btn.disabled = false; btn.textContent = 'Confirmar cobro'; return; }
    let sinRed = !navigator.onLine, error = null;
    if (!sinRed) {
      ({ error } = await sb.rpc('registrar_venta', { p_items: venta.items.map(({ nombre, ...i }) => i), p_pagos: venta.pagos, p_id: venta.id, p_nit: venta.nit, p_cliente_id: venta.cliente_id, p_descuento: venta.descuento, p_tipo: venta.tipo }));
      if (error && esRed(error)) { sinRed = true; error = null; }
    }
    btn.disabled = false; btn.textContent = 'Confirmar cobro';
    if (error) { err.textContent = mensajeError(error); err.hidden = false; return; }
    if (sinRed) {
      guardarCola([...cola(), venta]);
      venta.items.forEach((i) => descontarLocal(i.producto_id, i.cantidad)); calcularGrupos();
    }
    E.carrito = [];
    if (!sinRed) { E.cargado.productos = false; try { await cargarProductos(true); } catch { /* se recarga después */ } }
    let extra = '';
    const pts = Math.floor(venta.total / Number(E.negocio.ajustes?.lealtad?.cada || 10));
    if (conLealtad && venta.cliente_id && pts > 0 && !sinRed) {
      const { data: saldo, error: ep } = await sb.rpc('mover_puntos', { p_cliente: venta.cliente_id, p_puntos: pts, p_motivo: 'Compra', p_venta: venta.id });
      if (!ep) extra = ` · +${pts} puntos (${saldo})`;
    }
    cerrar(); efectoVenta(); aviso((sinRed ? 'Venta guardada sin internet: se subirá sola' : venta.tipo === 'pedido' ? 'Apartado guardado' : 'Venta guardada') + extra); pintarBandas(); alTerminar();
  });
  if (conDesc) pintarPromos();
  const cerrar = hoja('Cobrar', [totalTxt, notaDesc, conDesc ? promos : null, metodos, campoRec, campoAnt, vuelto, cliente ? el('label', { class: 'campo' }, [conLealtad ? 'Cliente (junta puntos)' : 'Cliente', cliente]) : null, el('label', { class: 'campo' }, ['NIT del cliente', nit]), err, btn]);
}

// ---------- Productos ----------
async function pProductos(c) {
  enCarga(c);
  try { await cargarProductos(); } catch (e) { return falla(c, e); }
  c.replaceChildren();
  const lista = el('div', { class: 'lista' });
  const pintar = () => {
    const ps = filtrar(E.productos, E.busca, ['nombre', 'sku', 'codigo_barras']);
    lista.replaceChildren(...ps.map((p) => {
      const st = E.stock[p.id] || 0, bajo = st <= Number(p.stock_minimo || 0);
      return el('button', { class: 'renglon', on: () => hojaProducto(p, recargar) }, [
        el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: `${q(p.precio)}${p.sku ? ' · ' + p.sku : ''}` })]),
        etiquetaStock(p) && (sinConteo(p) || st === Infinity) ? el('span', { class: 'chip', text: etiquetaStock(p) })
          : el('span', { class: 'chip ' + (st <= 0 ? 'mal' : bajo ? 'alerta' : 'ok'), text: etiquetaStock(p) || `${fmtCant(st)} ${p.unidad && p.unidad !== 'unidad' ? p.unidad : ''}`.trim() })]);
    }));
    if (!ps.length) lista.append(el('div', { class: 'vacio', text: E.productos.length ? 'Ningún producto coincide.' : 'Agrega tu primer producto con el botón de arriba.' }));
  };
  const recargar = async () => { await cargarProductos(true); pintar(); };
  const { caja } = cajaBusca('Buscar producto', pintar);
  c.append(el('div', { class: 'barra-acciones' }, [caja, puedeEscribir() ? el('button', { class: 'btn sec', 'aria-label': 'Escanear para agregar', title: 'Escanear para agregar', on: () => agregarEscaneando(recargar) }, icono('codigo', 20)) : null, puedeEscribir() ? el('button', { class: 'btn', on: () => hojaProducto(null, recargar) }, [icono('mas', 20), 'Nuevo']) : null]), lista);
  pintar();
}
// Busca el nombre de un producto por su código en la base abierta de Open Food Facts (gratis, sin llave)
async function nombrePorCodigo(cod) {
  if (!/^\d{8,14}$/.test(cod)) return null;
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 5000);
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${cod}.json?fields=product_name,product_name_es,brands,quantity`, { signal: ctl.signal });
    const j = await r.json(); const x = j?.product;
    const n = (x?.product_name_es || x?.product_name || '').trim();
    if (!n) return null;
    const marca = (x.brands || '').split(',')[0].trim();
    return [n, marca && !n.toLowerCase().includes(marca.toLowerCase()) ? marca : '', x.quantity || ''].filter(Boolean).join(' ').slice(0, 120);
  } catch { return null; }
}
// Escanear para agregar: si ya existe lo abre, si no abre "Nuevo producto" con el código puesto
function agregarEscaneando(alGuardar) {
  escanear((cod) => {
    const ya = E.productos.find((x) => x.codigo_barras === cod);
    if (ya) { aviso('Ya lo tienes: ' + ya.nombre); hojaProducto(ya, alGuardar); }
    else hojaProducto(null, alGuardar, { codigo: cod });
  });
}
function hojaProducto(p, alGuardar, pre = {}) {
  const nuevo = !p;
  const f = {
    nombre: el('input', { value: p?.nombre || '', required: true, maxlength: '120' }),
    precio: el('input', { type: 'number', inputmode: 'decimal', min: '0', step: '0.01', value: p ? p.precio : '' }),
    costo: el('input', { type: 'number', inputmode: 'decimal', min: '0', step: '0.01', value: p ? p.costo : '' }),
    sku: el('input', { value: p?.sku || '', placeholder: 'Opcional' }),
    codigo: el('input', { value: p?.codigo_barras || pre.codigo || '', placeholder: 'Escanéalo o escríbelo', inputmode: 'numeric' }),
    minimo: el('input', { type: 'number', inputmode: 'decimal', min: '0', step: '1', value: p ? p.stock_minimo : '0' }),
    cantidad: el('input', { type: 'number', inputmode: 'decimal', step: '1', placeholder: nuevo ? '0' : 'Ej. 10 o -2' }),
    cuenta: el('input', { type: 'checkbox', role: 'switch', ...(sinConteo(p) ? {} : { checked: '' }) }),
    grupo: el('input', { type: 'checkbox', role: 'switch', ...(esGrupo(p) ? { checked: '' } : {}) }),
    descripcion: el('textarea', { rows: '2', maxlength: '300', placeholder: 'Opcional. Se ve en tu catálogo.' }, p?.extra?.descripcion || ''),
    catalogo: el('input', { type: 'checkbox', role: 'switch', ...(p?.extra?.catalogo === false ? {} : { checked: '' }) }),
    categoria: el('select', { 'aria-label': 'Categoría' }, [el('option', { value: '', text: 'Sin categoría' })])
  };
  // Categoría (ej. "Uñas navideñas"): se puede crear una nueva aquí mismo
  const pintarCategorias = () => {
    f.categoria.replaceChildren(el('option', { value: '', text: 'Sin categoría' }),
      ...(E.categorias || []).map((c) => el('option', { value: c.id, text: c.nombre, ...(c.id === (f.categoria.dataset.v ?? p?.categoria_id) ? { selected: '' } : {}) })),
      el('option', { value: '__nueva', text: '+ Nueva categoría…' }));
  };
  f.categoria.addEventListener('change', async () => {
    if (f.categoria.value !== '__nueva') { f.categoria.dataset.v = f.categoria.value; return; }
    const nombre = (prompt('Nombre de la categoría (ej. Uñas navideñas)') || '').trim();
    if (nombre.length < 2) { pintarCategorias(); return; }
    const { data, error } = await sb.from('categorias').insert({ nombre }).select('id,nombre').single();
    if (error) { aviso(mensajeError(error)); pintarCategorias(); return; }
    E.categorias = [...(E.categorias || []), data]; f.categoria.dataset.v = data.id; pintarCategorias();
  });
  (E.categorias ? Promise.resolve() : sb.from('categorias').select('id,nombre').is('borrado_en', null).order('orden').order('nombre').then(({ data }) => { E.categorias = data || []; })).then(pintarCategorias);
  // Foto: se ve en Vender y en el catálogo
  let fotoNueva = null;
  const vistaFoto = el('div', { class: 'foto-producto' });
  const pintarFoto = () => vistaFoto.replaceChildren(
    (fotoNueva || p?.foto) ? el('img', { src: fotoNueva || p.foto, alt: '' }) : el('span', { text: 'Sin foto' }),
    el('button', { type: 'button', class: 'btn sec', text: (fotoNueva || p?.foto) ? 'Cambiar foto' : 'Agregar foto', on: () => {
      const i = el('input', { type: 'file', accept: 'image/*', hidden: true });
      i.addEventListener('change', async () => { try { if (i.files[0]) { fotoNueva = await comprimirImagen(i.files[0], 900, 0.78); pintarFoto(); } } catch (e) { aviso(e.message); } i.remove(); });
      document.body.append(i); i.click();
    } }));
  pintarFoto();
  // Partes del grupo: qué productos lleva y cuánto de cada uno
  let comps = partes(p).map((c) => ({ id: c.id, cant: Number(c.cant || 1) }));
  const listaPartes = el('div', { class: 'lista' });
  const opcionesPartes = () => E.productos.filter((x) => x.id !== p?.id && !esGrupo(x));
  const pintarPartes = () => listaPartes.replaceChildren(
    ...comps.map((c, i) => {
      const sel = el('select', { 'aria-label': 'Producto que lleva' }, opcionesPartes().map((x) => el('option', { value: x.id, text: x.nombre + (sinConteo(x) ? ' (no se cuenta)' : ''), ...(x.id === c.id ? { selected: '' } : {}) })));
      sel.addEventListener('change', () => { c.id = sel.value; });
      const cant = el('input', { type: 'number', inputmode: 'decimal', min: '0', step: 'any', value: String(c.cant), style: 'width:80px', 'aria-label': 'Cuánto lleva' });
      cant.addEventListener('input', () => { c.cant = Number(cant.value) || 1; });
      return el('div', { class: 'renglon' }, [sel, cant, el('button', { type: 'button', class: 'btn sec', style: 'height:40px', text: 'Quitar', on: () => { comps.splice(i, 1); pintarPartes(); } })]);
    }),
    opcionesPartes().length ? el('button', { type: 'button', class: 'btn sec ancho', text: '+ Agregar producto que lleva', on: () => { const x = opcionesPartes()[0]; comps.push({ id: x.id, cant: 1 }); pintarPartes(); } })
      : el('p', { class: 'ayuda', text: 'Primero crea los productos que lleva (por ejemplo la base, el color y el top).' }));
  const cajaPartes = el('div', { class: 'grupo-partes' }, [el('p', { class: 'ayuda', text: 'Al vender este grupo se descuentan sus partes. Las que no se cuentan solo quedan anotadas.' }), listaPartes]);
  const camposStock = [];
  const ajustarVista = () => {
    cajaPartes.hidden = !f.grupo.checked;
    const cuenta = f.cuenta.checked && !f.grupo.checked;
    camposStock.forEach((x) => { x.hidden = !cuenta; });
    filaCuenta.hidden = f.grupo.checked;
  };
  f.cuenta.addEventListener('change', ajustarVista);
  f.grupo.addEventListener('change', () => { if (f.grupo.checked && !comps.length && opcionesPartes().length) comps.push({ id: opcionesPartes()[0].id, cant: 1 }); pintarPartes(); ajustarVista(); });
  const filaCuenta = el('label', { class: 'campo-switch' }, [f.cuenta, el('span', {}, [el('strong', { text: 'Contar existencias' }), el('small', { text: 'Apágalo si no se puede medir cuánto se usa (ej. el gel por servicio).' })])]);
  const filaGrupo = el('label', { class: 'campo-switch' }, [f.grupo, el('span', {}, [el('strong', { text: 'Es un grupo' }), el('small', { text: 'Un servicio o combo que lleva otros productos (ej. Gelish lleva base, color y top).' })])]);
  const err = el('p', { class: 'error', hidden: true });
  const btn = el('button', { class: 'btn ancho', text: nuevo ? 'Guardar producto' : 'Guardar cambios' });
  btn.addEventListener('click', async () => {
    err.hidden = true;
    const nombre = f.nombre.value.trim(), precio = Number(f.precio.value || 0), costo = Number(f.costo.value || 0), cant = Number(f.cantidad.value || 0);
    if (nombre.length < 2) { err.textContent = 'Escribe el nombre del producto.'; err.hidden = false; return; }
    if (!navigator.onLine) { err.textContent = 'Necesitas internet para guardar productos. Puedes seguir vendiendo mientras tanto.'; err.hidden = false; return; }
    if (!nuevo && cant < 0 && (E.stock[p.id] || 0) + cant < 0 && !negativoPermitido()) { err.textContent = `Solo tienes ${fmtCant(E.stock[p.id])}: no puedes restar ${fmtCant(-cant)}.`; err.hidden = false; return; }
    if (nuevo && cant < 0) { err.textContent = 'La existencia inicial no puede ser negativa.'; err.hidden = false; return; }
    btn.disabled = true;
    if (f.grupo.checked && !comps.length) { err.textContent = 'Agrega al menos un producto que lleve el grupo, o apaga "Es un grupo".'; err.hidden = false; return; }
    const extra = { ...(p?.extra || {}) };
    if (f.grupo.checked) extra.componentes = comps.filter((c) => c.id).map((c) => ({ id: c.id, cant: Number(c.cant) || 1 })); else delete extra.componentes;
    if (!f.grupo.checked && !f.cuenta.checked) extra.sin_conteo = true; else delete extra.sin_conteo;
    const desc = f.descripcion.value.trim(); if (desc) extra.descripcion = desc; else delete extra.descripcion;
    if (f.catalogo.checked) delete extra.catalogo; else extra.catalogo = false;
    const catSel = f.categoria.value && f.categoria.value !== '__nueva' ? f.categoria.value : null;
    const datos = { nombre, precio, costo, sku: f.sku.value.trim() || null, stock_minimo: Number(f.minimo.value || 0), extra, categoria_id: catSel };
    const conStock = !extra.sin_conteo && !extra.componentes;
    datos.codigo_barras = f.codigo.value.trim() || null;
    let id = p?.id, error;
    if (nuevo) { const r = await sb.from('productos').insert(datos).select('id').single(); id = r.data?.id; error = r.error; }
    else ({ error } = await sb.from('productos').update(datos).eq('id', id));
    if (!error && fotoNueva) {
      try {
        const blob = await (await fetch(fotoNueva)).blob(), ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
        const ruta = `${E.negocio.id}/${id}-${Date.now()}.${ext}`;
        const up = await sb.storage.from('catalogo').upload(ruta, blob, { contentType: blob.type, upsert: true });
        if (up.error) throw up.error;
        const url = sb.storage.from('catalogo').getPublicUrl(ruta).data.publicUrl;
        ({ error } = await sb.from('productos').update({ foto: url }).eq('id', id));
      } catch (e) { error = e; }
    }
    if (!error && cant && conStock) ({ error } = await sb.from('movimientos_inventario').insert({ producto_id: id, tipo: nuevo ? 'entrada' : 'ajuste', cantidad: cant, nota: nuevo ? 'Existencia inicial' : 'Ajuste desde la app' }));
    btn.disabled = false;
    if (error) { err.textContent = /duplicate|unique/i.test(error.message) ? 'Ya tienes otro producto con ese SKU.' : mensajeError(error); err.hidden = false; return; }
    cerrar(); aviso(nuevo ? 'Producto agregado' : 'Producto actualizado'); alGuardar();
  });
  const borrar = !nuevo && puedeEscribir() ? el('button', { class: 'btn peligro ancho', text: 'Mandar a la papelera' }) : null;
  borrar?.addEventListener('click', async () => {
    const { error } = await sb.from('productos').update({ borrado_en: new Date().toISOString() }).eq('id', p.id);
    if (error) { err.textContent = mensajeError(error); err.hidden = false; return; }
    cerrar(); aviso('Producto en la papelera (30 días para recuperarlo)'); alGuardar();
  });
  async function leerCodigo(cod) {
    f.codigo.value = cod;
    const otro = E.productos.find((x) => x.codigo_barras === cod && x.id !== p?.id);
    if (otro) { aviso(`Ese código ya es de "${otro.nombre}"`); return; }
    if (nuevo && !f.nombre.value.trim()) {
      f.nombre.placeholder = 'Buscando el nombre…';
      const n = await nombrePorCodigo(cod);
      f.nombre.placeholder = '';
      if (n && !f.nombre.value.trim()) { f.nombre.value = n; f.precio.focus(); aviso('Encontramos el nombre. Revísalo y ponle precio.'); } else if (!f.nombre.value.trim()) f.nombre.focus();
    }
  }
  const cerrar = hoja(nuevo ? 'Nuevo producto' : p.nombre, [
    el('div', { class: 'fila-boton' }, [el('label', { class: 'campo' }, ['Código de barras', f.codigo]), el('button', { type: 'button', class: 'btn sec', 'aria-label': 'Escanear código de barras', on: () => escanear(leerCodigo) }, icono('codigo', 20))]),
    el('label', { class: 'campo' }, ['Nombre', f.nombre]),
    el('div', { class: 'fila2' }, [el('label', { class: 'campo' }, ['Precio de venta', f.precio]), el('label', { class: 'campo' }, ['Costo', f.costo])]),
    el('label', { class: 'campo' }, ['SKU o código', f.sku]),
    vistaFoto,
    el('label', { class: 'campo' }, ['Categoría', f.categoria]),
    el('label', { class: 'campo' }, ['Descripción', f.descripcion]),
    E.modulos.includes('catalogo') ? el('label', { class: 'campo-switch' }, [f.catalogo, el('span', {}, [el('strong', { text: 'Mostrar en el catálogo' }), el('small', { text: 'Apágalo para insumos que no vendes.' })])]) : null,
    filaGrupo, cajaPartes, filaCuenta,
    camposStock[camposStock.push(el('label', { class: 'campo' }, ['Avisar cuando queden', f.minimo])) - 1],
    camposStock[camposStock.push(el('label', { class: 'campo' }, [nuevo ? 'Cuántos tienes ahora' : `Sumar o restar existencias (hoy: ${fmtCant(E.stock[p.id])})`, f.cantidad])) - 1],
    err, puedeEscribir() ? btn : el('p', { class: 'ayuda', text: 'Solo lectura mientras la app esté suspendida.' }), borrar
  ]);
  pintarPartes(); ajustarVista();
  if (pre.codigo) leerCodigo(pre.codigo);
}

// ---------- Ventas ----------
function renglonVenta(v) {
  const hora = new Date(v.creado_en).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return el('button', { class: 'renglon', on: () => hojaVenta(v) }, [
    el('div', { class: 'info' }, [el('strong', { text: `Venta #${v.folio}` }), el('span', { text: hora + (v.estado === 'anulado' ? ' · anulada' : '') })]),
    el('span', { class: 'num', style: v.estado === 'anulado' ? 'text-decoration:line-through;opacity:.6' : null, text: q(v.total) })]);
}
function renglonPendiente(v) {
  const hora = new Date(v.creado_en).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return el('div', { class: 'renglon' }, [
    el('div', { class: 'info' }, [el('strong', { text: v.error ? 'No se pudo subir' : 'Sin subir todavía' }), el('span', { text: `${hora} · ${v.items.map((i) => `${fmtCant(i.cantidad)} ${i.nombre}`).join(', ')}` })]),
    el('span', { class: 'chip ' + (v.error ? 'mal' : 'alerta'), text: q(v.total) })]);
}
async function pVentas(c) {
  enCarga(c);
  let { data, error } = await sb.from('ventas').select('id,folio,total,creado_en,estado,nit').order('creado_en', { ascending: false }).limit(100);
  if (error) { if (!esRed(error)) return falla(c, error); data = leerLocal(claveNeg('ventas'), []); }
  else guardarLocal(claveNeg('ventas'), data);
  const pend = cola().slice().reverse();
  const lista = el('div', { class: 'lista' }, [...pend.map(renglonPendiente), ...data.map(renglonVenta)]);
  if (!pend.length && !data.length) lista.append(el('div', { class: 'vacio', text: 'Todavía no hay ventas.' }));
  c.replaceChildren(lista);
}
async function hojaVenta(v) {
  const lista = el('div', { class: 'lista' }, el('div', { class: 'vacio', text: 'Cargando…' }));
  const cerrar = hoja(`Venta #${v.folio}`, [el('p', { class: 'total-grande', text: q(v.total) }), lista]);
  const { data, error } = await sb.from('venta_items').select('descripcion,cantidad,precio_unitario,total').eq('venta_id', v.id);
  if (error) { lista.replaceChildren(el('p', { class: 'error', text: esRed(error) ? 'Sin internet: el detalle se verá cuando vuelva la señal.' : mensajeError(error) })); return; }
  lista.replaceChildren(...data.map((i) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: i.descripcion }), el('span', { text: `${fmtCant(i.cantidad)} × ${q(i.precio_unitario)}` })]), el('span', { class: 'num', text: q(i.total) })])));
  if (v.estado !== 'anulado' && E.rol !== 'empleado' && puedeEscribir() && navigator.onLine) {
    const b = el('button', { class: 'btn peligro ancho', text: 'Anular venta (regresa el inventario)' });
    b.addEventListener('click', async () => {
      if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = 'Toca otra vez para confirmar'; return; }
      const { error: e } = await sb.rpc('anular_venta', { p_venta: v.id, p_motivo: 'Anulada desde la app' });
      if (e) { aviso(mensajeError(e)); return; }
      cerrar(); E.cargado.productos = false; aviso('Venta anulada'); pintarApp();
    });
    lista.after(b);
  }
}

// ---------- Clientes ----------
async function pClientes(c) {
  enCarga(c);
  try { await cargarClientes(); } catch (e) { return falla(c, e); }
  c.replaceChildren();
  const lista = el('div', { class: 'lista' });
  const pintar = () => {
    const cs = filtrar(E.clientes, E.busca, ['nombre', 'telefono', 'nit']);
    lista.replaceChildren(...cs.map((x) => el('button', { class: 'renglon', on: () => hojaCliente(x, recargar) }, [el('div', { class: 'info' }, [el('strong', { text: x.nombre }), el('span', { text: [x.telefono, x.nit && x.nit !== 'CF' ? 'NIT ' + x.nit : ''].filter(Boolean).join(' · ') || 'Sin datos de contacto' })])])));
    if (!cs.length) lista.append(el('div', { class: 'vacio', text: E.clientes.length ? 'Ningún cliente coincide.' : 'Agrega a tus clientes frecuentes para llevar su historial.' }));
  };
  const recargar = async () => { await cargarClientes(true); pintar(); };
  const { caja } = cajaBusca('Buscar cliente', pintar);
  c.append(el('div', { class: 'barra-acciones' }, [caja, puedeEscribir() ? el('button', { class: 'btn', on: () => hojaCliente(null, recargar) }, [icono('mas', 20), 'Nuevo']) : null]), lista);
  pintar();
}
function hojaCliente(x, alGuardar) {
  const f = { nombre: el('input', { value: x?.nombre || '' }), telefono: el('input', { type: 'tel', value: x?.telefono || '' }), nit: el('input', { value: x?.nit || '', placeholder: 'CF' }), correo: el('input', { type: 'email', value: x?.correo || '' }) };
  const err = el('p', { class: 'error', hidden: true });
  const btn = el('button', { class: 'btn ancho', text: 'Guardar' });
  btn.addEventListener('click', async () => {
    const datos = { nombre: f.nombre.value.trim(), telefono: f.telefono.value.trim() || null, nit: f.nit.value.trim() || null, correo: f.correo.value.trim() || null };
    if (datos.nombre.length < 2) { err.textContent = 'Escribe el nombre.'; err.hidden = false; return; }
    if (!navigator.onLine) { err.textContent = 'Necesitas internet para guardar clientes.'; err.hidden = false; return; }
    btn.disabled = true;
    const { error } = x ? await sb.from('clientes').update(datos).eq('id', x.id) : await sb.from('clientes').insert(datos);
    btn.disabled = false;
    if (error) { err.textContent = mensajeError(error); err.hidden = false; return; }
    cerrar(); aviso('Cliente guardado'); alGuardar();
  });
  const cerrar = hoja(x ? x.nombre : 'Nuevo cliente', [el('label', { class: 'campo' }, ['Nombre', f.nombre]), el('div', { class: 'fila2' }, [el('label', { class: 'campo' }, ['Teléfono', f.telefono]), el('label', { class: 'campo' }, ['NIT', f.nit])]), el('label', { class: 'campo' }, ['Correo', f.correo]), err, puedeEscribir() ? btn : null]);
}

// ---------- Ajustes ----------
function pAjustes(c) {
  const n = E.negocio, dueno = E.rol === 'dueno';
  const estados = { activo: ['ok', 'Activa'], en_gracia: ['alerta', 'Pago pendiente'], suspendido: ['mal', 'Solo lectura'] };
  const [cls, txt] = estados[n.estado] || ['', n.estado];
  c.append(
    el('div', { class: 'renglon' }, [logo(n, 'logo chico'), el('div', { class: 'info' }, [el('strong', { text: n.nombre }), el('span', { text: `app.knovagt.com/?n=${n.slug}` })]), el('span', { class: 'chip ' + cls, text: txt })]),
    el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: 'Tu cuenta' }), el('span', { text: `${E.sesion.user.email} · ${dueno ? 'Dueño' : E.rol === 'encargado' ? 'Encargado' : 'Empleado'}` })])]),
    seccionInstalar(),
    tuto ? tuto.seccion() : null,
    el('h2', { text: 'Módulos' }),
    el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: `${E.modulos.length} activos` }), el('span', { text: E.modulos.map(nombreModulo).join(', ') || 'Ninguno' })])]),
    dueno ? el('button', { class: 'btn acento ancho', on: () => tiendaModulos(), text: 'Agregar módulos a mi app' }) : null,
    dueno ? seccionMarca() : null,
    dueno ? seccionNombres() : null,
    dueno ? seccionEfectos() : null,
    PAGO.whatsapp ? el('a', { class: 'btn sec ancho', href: `https://wa.me/${PAGO.whatsapp}?text=${encodeURIComponent('Hola, necesito ayuda con mi app ' + n.slug)}`, target: '_blank', rel: 'noopener', text: 'Pedir ayuda por WhatsApp' }) : null,
    el('button', { class: 'btn peligro ancho', on: salir, text: 'Cerrar sesión' })
  );
}

// ---------- Nombres de las pantallas ----------
// Solo cambia cómo se ven (ej. "Productos" → "Servicios"); los datos no cambian.
function seccionNombres() {
  const claves = visibles().filter((k) => k !== 'inicio');
  const textos = { ...(E.negocio.textos || {}) };
  const campos = claves.map((k) => {
    const i = el('input', { value: textos[k] || '', placeholder: PANTALLAS[k].nombre, maxlength: '24', 'aria-label': 'Nombre para ' + PANTALLAS[k].nombre });
    i.addEventListener('input', () => { const v = i.value.trim(); if (v) textos[k] = v; else delete textos[k]; });
    return el('label', { class: 'campo' }, [PANTALLAS[k].nombre, i]);
  });
  const b = el('button', { class: 'btn ancho', text: 'Guardar nombres' });
  b.addEventListener('click', async () => {
    b.disabled = true;
    const { error } = await sb.rpc('actualizar_personalizacion', { p_tema: null, p_textos: textos, p_ajustes: null });
    b.disabled = false;
    if (error) return aviso(mensajeError(error));
    E.negocio.textos = textos; aviso('Nombres guardados'); pintarApp();
  });
  return el('details', { class: 'seccion-plegable' }, [
    el('summary', { text: 'Nombres de las pantallas' }),
    el('p', { class: 'ayuda', text: 'Ponle a cada pantalla el nombre que uses en tu negocio, por ejemplo "Servicios" en vez de "Productos". Déjalo vacío para usar el nombre normal.' }),
    ...campos, b]);
}

// ---------- Instalar la app (PWA) ----------
let promptInstalar = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalar = e; document.querySelectorAll('[data-instalar]').forEach((b) => { b.hidden = false; }); });
window.addEventListener('appinstalled', () => { promptInstalar = null; aviso('¡Listo! Ya tienes la app en tu pantalla de inicio'); });
function seccionInstalar() {
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const caja = el('section', { class: 'panel instalar' }, [el('h2', { text: 'Instalar en tu celular' })]);
  if (instalada) { caja.append(el('p', { class: 'ayuda', text: '✓ Ya la estás usando como app instalada.' })); return caja; }
  caja.append(el('p', { class: 'ayuda', text: 'Tenla en tu pantalla de inicio como cualquier app: abre a pantalla completa y funciona sin internet.' }));
  const boton = el('button', { class: 'btn acento ancho', 'data-instalar': '', hidden: !promptInstalar || null, text: 'Instalar app' });
  boton.addEventListener('click', async () => {
    if (!promptInstalar) return;
    promptInstalar.prompt();
    const r = await promptInstalar.userChoice.catch(() => null);
    if (r?.outcome === 'accepted') { promptInstalar = null; boton.hidden = true; }
  });
  caja.append(boton);
  const pasos = ios
    ? ['En Safari, toca el botón Compartir (el cuadro con la flecha hacia arriba).', 'Elige "Agregar a pantalla de inicio".', 'Toca "Agregar". Tu app aparece con su logo.']
    : ['Abre el menú del navegador (los tres puntos ⋮).', 'Elige "Instalar app" o "Agregar a pantalla de inicio".', 'Confirma. Tu app aparece con su logo.'];
  caja.append(el('details', { class: 'pasos-instalar', open: (ios || !promptInstalar) || null }, [el('summary', { text: ios ? 'Cómo instalarla en iPhone' : 'Si no aparece el botón' }),
    el('ol', {}, pasos.map((p) => el('li', { text: p })))]));
  return caja;
}

// ---------- Tienda de módulos ----------
function nombreModulo(id) { const k = Object.keys(PANTALLAS).find((x) => PANTALLAS[x].modulo === id); return k ? PANTALLAS[k].nombre : (TIENDA.cache?.find((m) => m.id === id)?.nombre || id); }
const TIENDA = { cache: null };
async function tiendaModulos() {
  const lista = el('div', { class: 'lista' }, [el('div', { class: 'vacio', text: 'Cargando módulos…' })]);
  const cerrar = hoja('Agregar módulos', [el('p', { class: 'ayuda', text: 'Elige lo que quieres sumar a tu app. Te decimos cómo pagar y se activa en cuanto lo confirmemos.' }), lista]);
  const [m, sol] = await Promise.all([sb.from('modulos').select('id,nombre,cobro,precio,usa_servicio_externo').order('precio'), sb.from('solicitudes').select('referencia,estado').eq('tipo', 'modulo').in('estado', ['nueva', 'en_proceso'])]);
  if (m.error) { lista.replaceChildren(el('p', { class: 'error', text: mensajeError(m.error) })); return; }
  TIENDA.cache = m.data;
  const pedidos = new Set((sol.data || []).map((x) => x.referencia));
  const faltan = m.data.filter((x) => !E.modulos.includes(x.id) && x.cobro !== 'incluido');
  if (!faltan.length) { lista.replaceChildren(el('div', { class: 'vacio', text: '¡Ya tienes todos los módulos!' })); return; }
  // ¿Le quedan espacios libres en su caja? Entonces lo que va en la caja entra gratis
  const enCaja = (x) => !x.usa_servicio_externo;
  const PROXIMAMENTE = ['whatsapp', 'fel'];   // aún no se pueden pedir
  faltan.sort((a, b) => PROXIMAMENTE.includes(a.id) - PROXIMAMENTE.includes(b.id));
  const muestra = faltan.find(enCaja);
  let libre = false;
  if (muestra) { const { data } = await sb.rpc('modulo_incluido', { p_negocio: E.negocio.id, p_modulo: muestra.id }); libre = data === true; }
  lista.replaceChildren(...faltan.map((x) => {
    const k = Object.keys(PANTALLAS).find((y) => PANTALLAS[y].modulo === x.id);
    const precio = libre && enCaja(x) ? 'Gratis: entra en un espacio libre de tu caja'
      : x.cobro === 'mensual' ? `${q(x.precio)} al mes` : `${q(x.precio)} una vez`;
    const pedido = pedidos.has(x.id), pronto = PROXIMAMENTE.includes(x.id);
    return el('div', { class: 'renglon modulo-tienda', style: pronto ? 'opacity:.65' : null }, [
      icono(k ? PANTALLAS[k].icono : 'mas', 24),
      el('div', { class: 'info' }, [el('strong', { text: x.nombre }), el('span', { text: (k ? PANTALLAS[k].desc : '') + (pronto ? '' : (k ? ' · ' : '') + precio) })]),
      pronto ? el('span', { class: 'chip', text: 'Próximamente' }) : pedido ? el('span', { class: 'chip alerta', text: 'Pedido' }) : el('button', { class: 'btn', style: 'height:40px', text: 'Lo quiero', on: () => { cerrar(); pedirModulo(x, precio); } })]);
  }));
}
function pedirModulo(m, precio) {
  const err = el('p', { class: 'error', hidden: true });
  const b = el('button', { class: 'btn acento ancho', text: `Pedir ${m.nombre}` });
  b.addEventListener('click', async () => {
    b.disabled = true;
    const { error } = await sb.rpc('solicitar', { p_tipo: 'modulo', p_referencia: m.id, p_detalle: `Quiere ${m.nombre} (${precio})` });
    b.disabled = false;
    if (error) { err.textContent = mensajeError(error); err.hidden = false; return; }
    cerrar();
    if (gratis) hoja('¡Pedido!', [el('p', { text: `Listo. Activamos ${m.nombre} sin costo en tu caja y te avisamos cuando esté.` })]);
    else hojaPagoModulo(m, precio);
  });
  const gratis = precio.startsWith('Gratis');
  const cerrar = hoja(m.nombre, [el('p', { class: 'total-grande', text: gratis ? 'Gratis' : precio }),
    el('p', { class: 'ayuda', text: gratis ? 'Entra en un espacio libre de tu caja, sin pagar nada. Lo activamos y te avisamos.' : 'Al pedirlo te mostramos cómo pagar. Lo activamos en cuanto confirmemos tu pago y te avisamos.' }), err, b]);
}
function hojaPagoModulo(m, precio) {
  const tr = PAGO.transferencia || {};
  const msj = `Hola, pedí el módulo ${m.nombre} (${precio}) para mi app ${E.negocio.slug}. Te mando el comprobante.`;
  hoja('¡Pedido!', [
    el('p', { text: `Paga ${precio} y mándanos el comprobante. Activamos ${m.nombre} en cuanto lo confirmemos.` }),
    tr.cuenta ? el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: `${tr.banco} · ${tr.tipo}` }), el('span', { text: `Cuenta ${tr.cuenta}${tr.nombre ? ' · ' + tr.nombre : ''}` })])]) : null,
    PAGO.enlaceTarjeta ? el('a', { class: 'btn sec ancho', href: PAGO.enlaceTarjeta, target: '_blank', rel: 'noopener', text: 'Pagar con tarjeta' }) : null,
    PAGO.whatsapp ? el('a', { class: 'btn acento ancho', href: `https://wa.me/${PAGO.whatsapp}?text=${encodeURIComponent(msj)}`, target: '_blank', rel: 'noopener', text: 'Mandar comprobante por WhatsApp' }) : null
  ]);
}

// ---------- Efectos (el dueño los elige uno por uno) ----------
// ---------- Tu marca: logo y fondo a gusto del dueño ----------
function comprimirImagen(archivo, lado, calidad) {
  return new Promise((ok, mal) => {
    if (!archivo) return mal(new Error('sin archivo'));
    if (archivo.size > 12 * 1024 * 1024) return mal(new Error('Esa imagen pesa más de 12 MB. Prueba con otra.'));
    const img = new Image(), url = URL.createObjectURL(archivo);
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k) || lado; cv.height = Math.round(img.height * k) || lado;
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      let d = cv.toDataURL('image/webp', calidad); if (!d.startsWith('data:image/webp')) d = cv.toDataURL('image/jpeg', calidad);
      URL.revokeObjectURL(url); ok(d);
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No pudimos abrir esa imagen.')); };
    img.src = url;
  });
}
const FONDOS_COLOR = ['#F6F5F2', '#FFFFFF', '#FFF7EC', '#EEF4F0', '#EDF2FA', '#F7EEF3', '#1E2127', '#0B1F3A'];
function seccionMarca() {
  const t = structuredClone(E.negocio.tema || {});
  const vista = el('div', { class: 'marca-vista' });
  const vivo = () => {
    aplicarTema({ ...E.negocio, tema: t });
    vista.replaceChildren(logo({ ...E.negocio, tema: t }, 'logo grande'), el('div', { class: 'info' }, [el('strong', { text: E.negocio.nombre }), el('span', { text: t.logo ? 'Tu logo' : 'Iniciales (sin logo)' })]));
  };
  const elegirArchivo = (alElegir) => { const i = el('input', { type: 'file', accept: 'image/*', hidden: true }); i.addEventListener('change', () => { if (i.files[0]) alElegir(i.files[0]); i.remove(); }); document.body.append(i); i.click(); };
  const subirLogo = () => elegirArchivo(async (f) => { try { t.logo = await comprimirImagen(f, 256, 0.85); vivo(); } catch (e) { aviso(e.message); } });
  const colores = el('div', { class: 'muestras' });
  const pintarColores = () => colores.replaceChildren(...FONDOS_COLOR.map((c) => {
    const b = el('button', { type: 'button', class: 'muestra', 'aria-label': 'Fondo ' + c, 'aria-pressed': String((t.fondo || '#F6F5F2').toLowerCase() === c.toLowerCase()) });
    b.style.background = c; b.addEventListener('click', () => { t.fondo = c; pintarColores(); vivo(); }); return b;
  }), (() => { const i = el('input', { type: 'color', 'aria-label': 'Otro color', value: t.fondo || '#F6F5F2', class: 'muestra otro' }); i.addEventListener('input', () => { t.fondo = i.value; vivo(); }); i.addEventListener('change', pintarColores); return i; })());
  const tipos = el('div', { class: 'filtros' });
  const pintarTipos = () => tipos.replaceChildren(...[['liso', 'Liso'], ['patron', 'Puntos'], ['foto', t.foto_fondo ? 'Mi foto' : 'Subir foto']].map(([id, txt]) => {
    const b = el('button', { type: 'button', 'aria-pressed': String((t.imagen_fondo || 'liso') === id), text: txt });
    b.addEventListener('click', () => {
      if (id === 'foto' && !t.foto_fondo) return subirFoto();
      t.imagen_fondo = id; pintarTipos(); vivo();
    });
    return b;
  }));
  const subirFoto = () => elegirArchivo(async (f) => {
    try { t.foto_fondo = await comprimirImagen(f, 1100, 0.6); t.imagen_fondo = 'foto'; pintarTipos(); vivo(); }
    catch (e) { aviso(e.message); }
  });
  const guardar = el('button', { class: 'btn acento', text: 'Guardar mi marca', on: async () => {
    if (JSON.stringify(t).length > 900000) return aviso('Las imágenes pesan demasiado. Prueba con otras más pequeñas.');
    guardar.disabled = true;
    const { error } = await sb.rpc('actualizar_personalizacion', { p_tema: t, p_textos: null, p_ajustes: null });
    guardar.disabled = false;
    if (error) return aviso(mensajeError(error));
    E.negocio.tema = structuredClone(t);
    guardarLocal('ultimo:' + E.sesion.user.id, { negocio: E.negocio, modulos: E.modulos, rol: E.rol, permisos: E.permisos });
    aviso('Listo, tu app ya tiene tu logo y tu fondo'); pintarApp(); aplicarTema(E.negocio); subirIcono(E.negocio).catch(() => {});
  } });
  pintarColores(); pintarTipos(); vivo();
  return el('section', { class: 'panel marca' }, [
    el('h2', { text: 'Tu marca' }),
    vista,
    el('div', { class: 'fila-botones' }, [el('button', { type: 'button', class: 'btn sec', text: t.logo ? 'Cambiar logo' : 'Subir logo', on: subirLogo }), el('button', { type: 'button', class: 'btn sec', text: 'Usar iniciales', on: () => { delete t.logo; vivo(); } })]),
    el('strong', { class: 'sub', text: 'Color de fondo' }), colores,
    el('strong', { class: 'sub', text: 'Imagen de fondo' }), tipos,
    t.foto_fondo ? el('button', { type: 'button', class: 'btn sec', text: 'Cambiar foto de fondo', on: subirFoto }) : null,
    el('div', { class: 'fila-botones' }, [el('button', { type: 'button', class: 'btn sec', text: 'Deshacer', on: () => { Object.keys(t).forEach((k) => delete t[k]); Object.assign(t, structuredClone(E.negocio.tema || {})); pintarColores(); pintarTipos(); vivo(); } }), guardar])
  ]);
}
function seccionEfectos() {
  const ef = structuredClone(FX.normalizar(E.negocio.ajustes?.efectos));
  const t = E.negocio.tema || {};
  const interruptor = (txt, valor, alCambiar) => { const i = el('input', { type: 'checkbox' }); i.checked = !!valor; i.addEventListener('change', () => alCambiar(i.checked)); return el('label', { class: 'interruptor' }, [el('span', { text: txt }), i]); };
  const elegir = (opciones, valor, alCambiar) => el('div', { class: 'filtros' }, opciones.map(([id, txt]) => { const b = el('button', { type: 'button', 'aria-pressed': String(id === valor), text: txt }); b.addEventListener('click', () => { b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); alCambiar(id); }); return b; }));
  const vivo = () => { FX.aplicar(ef); FX.fondo(ef, { ...t, fondo: t.fondo || '#F6F5F2' }); };
  const volumen = el('input', { type: 'range', min: '0', max: '1', step: '0.1', value: String(ef.sonidos.volumen), 'aria-label': 'Volumen' });
  volumen.addEventListener('change', () => { ef.sonidos.volumen = Number(volumen.value); FX.sonar('cobrar', ef); });
  const guardar = el('button', { class: 'btn ancho', text: 'Guardar efectos' });
  guardar.addEventListener('click', async () => {
    guardar.disabled = true;
    const ajustes = { ...(E.negocio.ajustes || {}), efectos: structuredClone(ef) };
    const { error } = await sb.rpc('actualizar_personalizacion', { p_tema: null, p_textos: null, p_ajustes: ajustes });
    guardar.disabled = false;
    if (error) return aviso(mensajeError(error));
    E.negocio.ajustes = ajustes; aviso('Efectos guardados');
    guardarLocal('ultimo:' + E.sesion.user.id, { negocio: E.negocio, modulos: E.modulos, rol: E.rol, permisos: E.permisos });   // que sin internet también abra con estos efectos
  });
  return el('section', { class: 'panel efectos' }, [
    el('h2', { text: 'Efectos' }),
    el('h3', { text: 'Sonidos' }),
    interruptor('Al agregar un producto', ef.sonidos.agregar, (v) => { ef.sonidos.agregar = v; v && FX.sonar('agregar', ef); }),
    interruptor('Al cobrar', ef.sonidos.cobrar, (v) => { ef.sonidos.cobrar = v; v && FX.sonar('cobrar', ef); }),
    interruptor('Cuando algo sale mal', ef.sonidos.error, (v) => { ef.sonidos.error = v; v && FX.sonar('error', ef); }),
    el('label', { class: 'campo' }, ['Volumen', volumen]),
    el('h3', { text: 'Animaciones' }),
    elegir(FX.OPCIONES.velocidad, ef.animaciones.velocidad, (v) => { ef.animaciones.velocidad = v; vivo(); }),
    interruptor('Las pantallas entran con movimiento', ef.animaciones.entrada, (v) => { ef.animaciones.entrada = v; vivo(); }),
    interruptor('Los botones reaccionan al tocarlos', ef.animaciones.toque, (v) => { ef.animaciones.toque = v; vivo(); }),
    el('h3', { text: 'Al cerrar una venta' }),
    elegir(FX.OPCIONES.celebracion, ef.celebracion.tipo, (v) => { ef.celebracion.tipo = v; FX.celebrar(ef, [t.acento || '#E8B04B', t.boton || '#0B1F3A', '#7FC8A9', '#F2A7C3']); }),
    interruptor('Vibrar el celular', ef.celebracion.vibracion, (v) => { ef.celebracion.vibracion = v; }),
    el('h3', { text: 'Fondo' }),
    elegir(FX.OPCIONES.fondo, ef.fondo.tipo, (v) => { ef.fondo.tipo = v; vivo(); }),
    el('div', { class: 'fila2' }, [el('button', { class: 'btn sec', text: 'Probar una venta', on: () => { FX.sonar('cobrar', ef); FX.celebrar(ef, [t.acento || '#E8B04B', t.boton || '#0B1F3A', '#7FC8A9', '#F2A7C3']); } }), guardar])
  ]);
}

// ---------- Eventos globales ----------
window.addEventListener('online', () => { pintarBandas(); sincronizar(); });
window.addEventListener('offline', () => pintarBandas());
setInterval(sincronizar, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); });
sb.auth.onAuthStateChange((evento) => { if (evento === 'SIGNED_IN' && !E.sesion) setTimeout(() => arrancar().catch(mostrarFalla), 0); });
function mostrarFalla(e) { raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [el('h1', { text: 'No pudimos abrir tu app' }), el('p', { text: mensajeError(e) }), el('button', { class: 'btn acento ancho', on: () => location.reload(), text: 'Reintentar' })]))); }
// ---------- Módulos ----------
const K = { sb, E, el, q, hoja, aviso, mensajeError, icono, ICONOS, cajaBusca, filtrar, enCarga, falla, cargarProductos, cargarClientes,
  puedeEscribir, fmtCant, ir, pintarApp, hojaProducto, agregarEscaneando, cifra, esRed, PAGO, texto, agregar, logo, hoyISO, seCuenta, guardarTextos: (t) => sb.rpc('actualizar_personalizacion', { p_tema: null, p_textos: t, p_ajustes: null }), actualizarNegocio: (cambios) => Object.assign(E.negocio, cambios) };
Object.assign(PANTALLAS, modulosBase(K), modulosExtra(K), modulosNuevos(K));
// Guías de uso por pantalla (se abren solas la primera vez; todas en Ajustes)
var tuto = instalarTutorial({ E, el, hoja, aviso, ir, PANTALLAS, visibles, abrirTienda: () => tiendaModulos() });
arrancar().catch(mostrarFalla);
