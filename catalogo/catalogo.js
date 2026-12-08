import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from '../js/config.js';
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const slug = new URLSearchParams(location.search).get('n');
const $ = (id) => document.getElementById(id);
const q = (n) => 'Q' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const el = (t, a = {}, h = []) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (v == null) continue; if (k === 'text') e.textContent = v; else if (k === 'on') e.addEventListener('click', v); else e.setAttribute(k, v); } [].concat(h).forEach((x) => x != null && x !== false && e.append(x)); return e; };
const iniciales = (t) => String(t || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const TODO = 'Todo', OTROS = 'Otros';
// Carrito: id -> cantidad. Se guarda en este teléfono para no perderlo si cierra la página.
const CLAVE = 'carrito:' + slug, DATOS = 'cliente-catalogo';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };
const pedido = leer(CLAVE, {});
const guardarCarrito = () => escribir(CLAVE, pedido);
let prods = [], neg = null, cat = decodeURIComponent((location.hash.match(/c=([^&]+)/) || [])[1] || '') || TODO;

const telWa = () => { const t = String(neg?.whatsapp || '').replace(/\D/g, ''); return t ? (t.length === 8 ? '502' + t : t) : ''; };
const categorias = () => { const vistas = []; prods.forEach((p) => { const c = p.categoria || OTROS; if (!vistas.includes(c)) vistas.push(c); }); return vistas; };
const portada = (c) => prods.find((p) => (p.categoria || OTROS) === c && p.foto)?.foto;

const lineas = () => Object.entries(pedido).filter(([, n]) => n > 0).map(([id, n]) => [prods.find((p) => p.id === id), n]).filter(([p]) => p);
const sumar = (xs) => ({ total: xs.reduce((t, [p, n]) => t + n * Number(p.precio || 0), 0), piezas: xs.reduce((t, [, n]) => t + n, 0) });

function pintarPedido() {
  const xs = lineas();
  for (const id of Object.keys(pedido)) if (!prods.some((p) => p.id === id)) delete pedido[id];   // productos que ya no están
  guardarCarrito();
  if (!xs.length || !telWa()) { $('pedido').hidden = true; return; }
  const { total, piezas } = sumar(xs);
  $('pedido').replaceChildren(el('span', { class: 'bolsa', text: String(piezas) }), el('span', { text: 'Ver mi carrito' }), el('b', { text: q(total) }));
  $('pedido').hidden = false;
}

// Hoja del carrito: cambiar cantidades, datos de entrega y mandar el pedido al WhatsApp del negocio
function abrirCarrito() {
  const yo = leer(DATOS, {});
  const op = neg.opciones || {};
  const formas = [op.recoger !== false && ['recoger', 'Recoger en tienda'], op.domicilio !== false && ['domicilio', 'Envío a domicilio']].filter(Boolean);
  let forma = formas.some(([k]) => k === yo.forma) ? yo.forma : formas[0]?.[0];
  const lista = el('div', { class: 'carrito-lista' }), totalTxt = el('b'), err = el('p', { class: 'error', hidden: true });
  const nombre = el('input', { id: 'c-nombre', autocomplete: 'name', value: yo.nombre || '', placeholder: 'Tu nombre' });
  const dir = el('textarea', { id: 'c-dir', rows: '2', autocomplete: 'street-address', placeholder: 'Dirección, zona y referencias' }); dir.value = yo.direccion || '';
  const nota = el('textarea', { id: 'c-nota', rows: '2', placeholder: 'Ej. color, talla, hora en que lo quieres' });
  const campoDir = el('label', { class: 'campo', for: 'c-dir' }, ['Dirección de entrega', dir]);
  const opciones = el('div', { class: 'formas', role: 'radiogroup', 'aria-label': 'Entrega' });
  const pintarFormas = () => {
    opciones.replaceChildren(...formas.map(([k, t]) => el('button', { type: 'button', role: 'radio', 'aria-checked': String(forma === k), text: t, on: () => { forma = k; pintarFormas(); } })));
    campoDir.hidden = forma !== 'domicilio';
  };
  const pintarLista = () => {
    const xs = lineas();
    if (!xs.length) { cerrar(); pintar(); pintarPedido(); return; }
    lista.replaceChildren(...xs.map(([p, n]) => el('div', { class: 'linea' }, [
      p.foto ? el('img', { src: p.foto, alt: '' }) : el('span', { class: 'mini', text: iniciales(p.nombre) }),
      el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: `${q(p.precio)} c/u · ${q(n * Number(p.precio || 0))}` })]),
      el('div', { class: 'cantidad chica' }, [
        el('button', { 'aria-label': n === 1 ? 'Quitar ' + p.nombre : 'Menos', text: n === 1 ? '×' : '−', on: () => { pedido[p.id] = n - 1; if (!pedido[p.id]) delete pedido[p.id]; pintarLista(); pintar(); pintarPedido(); } }),
        el('b', { text: String(n) }),
        el('button', { 'aria-label': 'Más', text: '+', on: () => { pedido[p.id] = n + 1; pintarLista(); pintar(); pintarPedido(); } })])])));
    totalTxt.textContent = q(sumar(xs).total);
  };
  const enviar = el('a', { class: 'agregar enviar', href: '#', target: '_blank', rel: 'noopener', text: 'Enviar pedido por WhatsApp' });
  enviar.addEventListener('click', (e) => {
    const n = nombre.value.trim(), d = dir.value.trim();
    if (n.length < 2) { e.preventDefault(); err.textContent = 'Escribe tu nombre para que sepan de quién es el pedido.'; err.hidden = false; nombre.focus(); return; }
    if (forma === 'domicilio' && d.length < 5) { e.preventDefault(); err.textContent = 'Escribe la dirección de entrega.'; err.hidden = false; dir.focus(); return; }
    err.hidden = true;
    escribir(DATOS, { nombre: n, direccion: d, forma });
    const xs = lineas(), { total } = sumar(xs);
    const folio = Math.random().toString(36).slice(2, 6).toUpperCase();
    const texto = [`Hola ${neg.negocio}, quiero hacer este pedido (#${folio}):`, '',
      ...xs.map(([p, k]) => `• ${k} × ${p.nombre} — ${q(k * Number(p.precio || 0))}`), '',
      `Total: ${q(total)}`, `Nombre: ${n}`,
      forma ? `Entrega: ${forma === 'domicilio' ? 'a domicilio, ' + d : 'recojo en tienda'}` : '',
      nota.value.trim() ? `Nota: ${nota.value.trim()}` : '', '', 'Pedido hecho desde su catálogo.'].join('\n').replace(/\n{3,}/g, '\n\n');
    enviar.href = `https://wa.me/${telWa()}?text=${encodeURIComponent(texto)}`;
    // Después de mandarlo: ofrecer vaciar el carrito
    setTimeout(() => {
      cuerpo.replaceChildren(
        el('h3', { text: '¡Listo! Tu pedido se abrió en WhatsApp' }),
        el('p', { text: `Solo falta tocar "Enviar" en WhatsApp. ${neg.negocio} te confirma por ahí.` }),
        el('button', { class: 'agregar', text: 'Ya lo envié, vaciar carrito', on: () => { for (const k of Object.keys(pedido)) delete pedido[k]; cerrar(); pintar(); pintarPedido(); } }),
        el('button', { class: 'secundario', text: 'Volver a mi carrito', on: () => { cerrar(); abrirCarrito(); } }));
    }, 400);
  });
  const cuerpo = el('div', { class: 'cuerpo' }, [
    el('h3', { text: 'Mi carrito' }), lista,
    el('div', { class: 'total' }, [el('span', { text: 'Total' }), totalTxt]),
    el('label', { class: 'campo', for: 'c-nombre' }, ['Tu nombre', nombre]),
    formas.length ? opciones : null, campoDir,
    el('label', { class: 'campo', for: 'c-nota' }, ['Nota (opcional)', nota]),
    op.nota ? el('p', { class: 'cat', text: op.nota }) : null,
    err, enviar,
    el('p', { class: 'cat', text: 'Se abre WhatsApp con tu pedido listo. El negocio te confirma precio final y entrega.' })]);
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
  const cerrar = () => { velo.remove(); document.removeEventListener('keydown', tecla); };
  const velo = el('div', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Mi carrito' }, el('article', { class: 'detalle carrito', style: 'position:relative' }, [
    el('button', { class: 'cerrar', 'aria-label': 'Cerrar', text: '×', on: cerrar }), cuerpo]));
  velo.addEventListener('click', (e) => { if (e.target === velo) cerrar(); });
  document.addEventListener('keydown', tecla);
  document.body.append(velo);
  pintarFormas(); pintarLista();
}

function pintarDestacadas() {
  const cs = categorias();
  $('destacadas').hidden = cs.length < 2;
  $('destacadas').replaceChildren(...[TODO, ...cs].map((c) => {
    const foto = c === TODO ? (neg?.tema?.logo || prods.find((p) => p.foto)?.foto) : portada(c);
    return el('button', { class: 'destacada', 'aria-pressed': String(cat === c), on: () => elegir(c) }, [
      el('div', { class: 'aro' }, foto ? el('img', { src: foto, alt: '', loading: 'lazy' }) : el('span', { text: iniciales(c) })),
      el('span', { text: c })]);
  }));
}

function elegir(c) {
  cat = c;
  history.replaceState(null, '', c === TODO ? location.pathname + location.search : `${location.pathname}${location.search}#c=${encodeURIComponent(c)}`);
  pintarDestacadas(); pintar();
  $('titulo').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function pintar() {
  const t = $('q').value.trim().toLowerCase();
  const xs = prods.filter((p) => (cat === TODO || (p.categoria || OTROS) === cat) && (!t || p.nombre.toLowerCase().includes(t) || (p.descripcion || '').toLowerCase().includes(t)));
  $('titulo').textContent = cat === TODO ? `Todo · ${xs.length}` : `${cat} · ${xs.length}`;
  $('rejilla').replaceChildren(...xs.map((p) => el('button', { class: 'celda', 'aria-label': `${p.nombre}, ${q(p.precio)}`, on: () => abrir(p) }, [
    p.foto ? el('img', { src: p.foto, alt: '', loading: 'lazy' }) : el('div', { class: 'sin-foto', text: p.nombre }),
    el('span', { class: 'precio', text: q(p.precio) }),
    pedido[p.id] ? el('span', { class: 'en-pedido', text: String(pedido[p.id]) }) : null])));
  if (!xs.length) $('rejilla').append(el('div', { class: 'vacio', style: 'grid-column:1/-1', text: prods.length ? 'Nada por aquí.' : 'Este catálogo no está disponible.' }));
}

function abrir(p) {
  let n = pedido[p.id] || 1;
  const num = el('b', { text: String(n) });
  const cambiar = (d) => { n = Math.max(1, n + d); num.textContent = String(n); };
  const cerrar = () => { velo.remove(); document.removeEventListener('keydown', tecla); };
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
  const velo = el('div', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': p.nombre }, el('article', { class: 'detalle', style: 'position:relative' }, [
    el('button', { class: 'cerrar', 'aria-label': 'Cerrar', text: '×', on: cerrar }),
    p.foto ? el('img', { src: p.foto, alt: p.nombre }) : el('div', { class: 'sin-foto', text: p.nombre }),
    el('div', { class: 'cuerpo' }, [
      p.categoria ? el('span', { class: 'cat', text: p.categoria }) : null,
      el('h3', { text: p.nombre }),
      el('span', { class: 'p', text: q(p.precio) }),
      p.descripcion ? el('p', { text: p.descripcion }) : null,
      telWa() ? el('div', { class: 'cantidad' }, [el('button', { 'aria-label': 'Menos', text: '−', on: () => cambiar(-1) }), num, el('button', { 'aria-label': 'Más', text: '+', on: () => cambiar(1) })]) : null,
      telWa() ? el('button', { class: 'agregar', text: pedido[p.id] ? 'Actualizar mi carrito' : 'Agregar al carrito', on: () => { pedido[p.id] = n; cerrar(); pintar(); pintarPedido(); } })
        : el('p', { class: 'cat', text: 'Pregunta por este producto directamente en el negocio.' })
    ])]));
  velo.addEventListener('click', (e) => { if (e.target === velo) cerrar(); });
  document.addEventListener('keydown', tecla);
  document.body.append(velo);
}

const { data, error } = slug ? await sb.rpc('catalogo_publico', { p_slug: slug }) : { data: [] };
prods = data || [];
neg = prods[0] ? { negocio: prods[0].negocio, tema: prods[0].tema || {}, whatsapp: prods[0].whatsapp, opciones: prods[0].opciones || {} } : null;
if (neg) {
  const t = neg.tema, r = document.documentElement.style;
  if (t.boton) r.setProperty('--boton', t.boton); if (t.acento) r.setProperty('--acento', t.acento);
  document.title = `${neg.negocio} · Catálogo`;
  if (!categorias().includes(cat)) cat = TODO;
  $('perfil').replaceChildren(
    el('div', { class: 'avatar' }, t.logo ? el('img', { src: t.logo, alt: '' }) : el('span', { text: iniciales(neg.negocio) })),
    el('div', {}, [el('p', { class: 'nombre', text: neg.negocio }),
      el('div', { class: 'cuentas' }, [el('span', {}, [el('b', { text: String(prods.length) }), 'publicaciones']), el('span', {}, [el('b', { text: String(categorias().length) }), categorias().length === 1 ? 'categoría' : 'categorías'])])]),
    el('p', { class: 'bio', text: telWa() ? 'Toca una foto, agrégala al carrito y manda tu pedido por WhatsApp.' : 'Nuestro catálogo.' }),
    el('div', { class: 'acciones' }, [
      telWa() ? el('a', { class: 'wa', href: `https://wa.me/${telWa()}?text=${encodeURIComponent('Hola ' + neg.negocio + ', vi su catálogo.')}`, target: '_blank', rel: 'noopener', text: 'Mensaje' }) : null,
      el('button', { text: 'Compartir', on: async (ev) => { const u = location.href, b = ev.currentTarget; try { if (navigator.share) await navigator.share({ title: neg.negocio, url: u }); else { await navigator.clipboard.writeText(u); b.textContent = 'Enlace copiado'; setTimeout(() => { b.textContent = 'Compartir'; }, 1800); } } catch { /* cancelado */ } } })]));
} else {
  $('perfil').replaceChildren(el('div', {}, [el('p', { class: 'nombre', text: 'Catálogo' }), el('p', { class: 'bio', text: error ? 'No pudimos cargarlo. Intenta de nuevo.' : 'Este catálogo no está disponible.' })]));
}
$('q').addEventListener('input', pintar);
$('pedido').addEventListener('click', (e) => { e.preventDefault(); if (neg) abrirCarrito(); });
pintarDestacadas(); pintar(); pintarPedido();
