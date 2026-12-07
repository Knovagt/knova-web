import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from '../js/config.js';
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const slug = new URLSearchParams(location.search).get('n');
const $ = (id) => document.getElementById(id);
const q = (n) => 'Q' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const el = (t, a = {}, h = []) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (v == null) continue; if (k === 'text') e.textContent = v; else if (k === 'on') e.addEventListener('click', v); else e.setAttribute(k, v); } [].concat(h).forEach((x) => x != null && x !== false && e.append(x)); return e; };
const iniciales = (t) => String(t || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const TODO = 'Todo', OTROS = 'Otros';
const pedido = {};          // id -> cantidad
let prods = [], neg = null, cat = decodeURIComponent((location.hash.match(/c=([^&]+)/) || [])[1] || '') || TODO;

const telWa = () => { const t = String(neg?.whatsapp || '').replace(/\D/g, ''); return t ? (t.length === 8 ? '502' + t : t) : ''; };
const categorias = () => { const vistas = []; prods.forEach((p) => { const c = p.categoria || OTROS; if (!vistas.includes(c)) vistas.push(c); }); return vistas; };
const portada = (c) => prods.find((p) => (p.categoria || OTROS) === c && p.foto)?.foto;

function pintarPedido() {
  const items = Object.entries(pedido).filter(([, n]) => n > 0).map(([id, n]) => [prods.find((p) => p.id === id), n]).filter(([p]) => p);
  if (!items.length || !telWa()) { $('pedido').hidden = true; return; }
  const total = items.reduce((t, [p, n]) => t + n * Number(p.precio || 0), 0), piezas = items.reduce((t, [, n]) => t + n, 0);
  const texto = `Hola ${neg.negocio}, quiero pedir:\n` + items.map(([p, n]) => `• ${n} × ${p.nombre}`).join('\n') + `\nTotal aprox.: ${q(total)}`;
  $('pedido').href = `https://wa.me/${telWa()}?text=${encodeURIComponent(texto)}`;
  $('pedido').textContent = `Pedir por WhatsApp · ${piezas} · ${q(total)}`; $('pedido').hidden = false;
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
      telWa() ? el('button', { class: 'agregar', text: pedido[p.id] ? 'Actualizar mi pedido' : 'Agregar a mi pedido', on: () => { pedido[p.id] = n; cerrar(); pintar(); pintarPedido(); } })
        : el('p', { class: 'cat', text: 'Pregunta por este producto directamente en el negocio.' })
    ])]));
  velo.addEventListener('click', (e) => { if (e.target === velo) cerrar(); });
  document.addEventListener('keydown', tecla);
  document.body.append(velo);
}

const { data, error } = slug ? await sb.rpc('catalogo_publico', { p_slug: slug }) : { data: [] };
prods = data || [];
neg = prods[0] ? { negocio: prods[0].negocio, tema: prods[0].tema || {}, whatsapp: prods[0].whatsapp } : null;
if (neg) {
  const t = neg.tema, r = document.documentElement.style;
  if (t.boton) r.setProperty('--boton', t.boton); if (t.acento) r.setProperty('--acento', t.acento);
  document.title = `${neg.negocio} · Catálogo`;
  if (!categorias().includes(cat)) cat = TODO;
  $('perfil').replaceChildren(
    el('div', { class: 'avatar' }, t.logo ? el('img', { src: t.logo, alt: '' }) : el('span', { text: iniciales(neg.negocio) })),
    el('div', {}, [el('p', { class: 'nombre', text: neg.negocio }),
      el('div', { class: 'cuentas' }, [el('span', {}, [el('b', { text: String(prods.length) }), 'publicaciones']), el('span', {}, [el('b', { text: String(categorias().length) }), categorias().length === 1 ? 'categoría' : 'categorías'])])]),
    el('p', { class: 'bio', text: telWa() ? 'Toca una foto para verla y armar tu pedido por WhatsApp.' : 'Nuestro catálogo.' }),
    el('div', { class: 'acciones' }, [
      telWa() ? el('a', { class: 'wa', href: `https://wa.me/${telWa()}?text=${encodeURIComponent('Hola ' + neg.negocio + ', vi su catálogo.')}`, target: '_blank', rel: 'noopener', text: 'Mensaje' }) : null,
      el('button', { text: 'Compartir', on: async (ev) => { const u = location.href, b = ev.currentTarget; try { if (navigator.share) await navigator.share({ title: neg.negocio, url: u }); else { await navigator.clipboard.writeText(u); b.textContent = 'Enlace copiado'; setTimeout(() => { b.textContent = 'Compartir'; }, 1800); } } catch { /* cancelado */ } } })]));
} else {
  $('perfil').replaceChildren(el('div', {}, [el('p', { class: 'nombre', text: 'Catálogo' }), el('p', { class: 'bio', text: error ? 'No pudimos cargarlo. Intenta de nuevo.' : 'Este catálogo no está disponible.' })]));
}
$('q').addEventListener('input', pintar);
pintarDestacadas(); pintar();
