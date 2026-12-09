import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from '../js/config.js';
// Lo que viene vacío (null, undefined o false) no se pinta: evita que en pantalla aparezca la palabra "null"
// cuando un botón se oculta por permisos o por estar en solo lectura.
for (const m of ['append', 'prepend', 'replaceChildren']) {
  const original = Element.prototype[m];
  if (!original.__knova) { Element.prototype[m] = function (...hijos) { return original.apply(this, hijos.filter((h) => h != null && h !== false)); }; Element.prototype[m].__knova = true; }
}

// KNOVA · Central: clientes, pagos, módulos y solicitudes (solo personal de KNOVA)

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const raiz = document.getElementById('raiz');
const q = (n) => 'Q' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fecha = (d) => d ? new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('es-GT', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const mensajeError = (e) => (e && e.message) ? e.message : 'Algo salió mal. Intenta de nuevo.';
function el(tag, attrs = {}, hijos = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'on') e.addEventListener('click', async (ev) => { if (e.dataset.ocupado) return; e.dataset.ocupado = '1'; try { await v(ev); } finally { delete e.dataset.ocupado; } });
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'text') e.textContent = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  [].concat(hijos).forEach((h) => h != null && h !== false && e.append(h));
  return e;
}
let avisoT;
function aviso(t) { const a = document.getElementById('aviso'); a.textContent = t; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { a.hidden = true; }, 2800); }
function hoja(titulo, hijos) {
  const cerrar = () => { fondo.remove(); document.removeEventListener('keydown', tecla); };
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
  const fondo = el('div', { class: 'hoja-fondo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, el('div', { class: 'hoja' }, [
    el('div', { class: 'hoja-cabeza' }, [el('h3', { text: titulo }), el('button', { class: 'icono-btn', style: 'background:var(--tarjeta);color:var(--tinta)', 'aria-label': 'Cerrar', on: cerrar, text: '✕' })]), ...hijos]));
  fondo.addEventListener('click', (e) => { if (e.target === fondo) cerrar(); });
  document.addEventListener('keydown', tecla);
  document.body.append(fondo);
  return cerrar;
}
const ESTADOS = {
  pendiente_pago: ['alerta', 'Esperando pago'], activo: ['ok', 'Activa'], en_gracia: ['alerta', 'En gracia'],
  suspendido: ['mal', 'Solo lectura'], bloqueado: ['mal', 'Bloqueada'], cancelado: ['', 'Cancelada']
};
const chip = (estado) => { const [c, t] = ESTADOS[estado] || ['', estado]; return el('span', { class: 'chip ' + c, text: t }); };

const S = { sesion: null, rol: null, vista: 'clientes', filtro: 'todos', busca: '', negocios: [], mensual: {}, planes: {}, modulos: [], solicitudes: [], cargos: [] };
const esSuper = () => S.rol === 'superadmin';
// Los cargos extra (exceso de IA, etc.) los maneja superadmin o admin, igual que en la base
const puedeCargos = () => ['superadmin', 'admin'].includes(S.rol);
const cargosDe = (id) => S.cargos.filter((x) => x.negocio_id === id);
const sumaCargos = (cs) => cs.reduce((t, x) => t + Number(x.monto || 0), 0);
const CARGO_ESTADO = { pendiente: ['alerta', 'Pendiente'], cobrado: ['ok', 'Cobrado'], perdonado: ['', 'Perdonado'] };
const CONCEPTOS = { ia_exceso: 'Exceso del Asistente con IA' };
const mesTexto = (d) => d ? new Date(d + 'T12:00:00').toLocaleDateString('es-GT', { month: 'long', year: 'numeric' }) : '';

// ---------- Arranque ----------
let arrancando = null;
function arrancar() { return (arrancando ||= arrancarYa().finally(() => { arrancando = null; })); }
async function arrancarYa() {
  const { data: { session } } = await sb.auth.getSession();
  S.sesion = session;
  if (recuperando || /type=recovery/.test(location.hash)) { if (session && !recuperando) pantallaContrasena(false); return; }
  if (!session) return pantallaEntrar();
  const { data: staff } = await sb.from('knova_staff').select('rol').eq('usuario_id', session.user.id).maybeSingle();
  if (!staff) return pantallaSinPermiso();
  S.rol = staff.rol;
  await cargar();
  pintar();
}
async function cargar() {
  const [neg, vista, pl, mods, sol, car] = await Promise.all([
    sb.from('negocios').select('id,slug,nombre,estado,plan_id,plantilla_id,estilo,rubro,ajustes,correo_dueno,telefono,proximo_cobro,gracia_hasta,bloqueo_motivo,es_demo,creado_en,cancelado_en').order('creado_en', { ascending: false }).limit(1000),
    sb.from('v_central_clientes').select('id,mensualidad,solicitudes_nuevas').limit(1000),
    sb.from('planes').select('id,nombre,precio_creacion,precio_mensual'),
    sb.from('modulos').select('id,nombre,cobro,precio').order('nombre'),
    sb.from('solicitudes').select('id,negocio_id,tipo,referencia,detalle,estado,creado_en').in('estado', ['nueva', 'en_proceso']).order('creado_en', { ascending: false }).limit(200),
    sb.from('cargos_extra').select('id,negocio_id,concepto,mes,cantidad,monto,estado,detalle').eq('estado', 'pendiente').order('mes', { ascending: false }).limit(500)
  ]);
  const err = neg.error || vista.error || pl.error;
  if (err) throw err;
  S.negocios = neg.data || [];
  S.mensual = Object.fromEntries((vista.data || []).map((v) => [v.id, v]));
  S.planes = Object.fromEntries((pl.data || []).map((p) => [p.id, p]));
  S.modulos = mods.data || [];
  S.solicitudes = sol.data || [];
  S.cargos = car.error ? [] : (car.data || []); // si el rol no los puede ver, la lista queda vacía
}

// Cambia el estado de un cargo extra (cobrado, perdonado o de vuelta a pendiente)
async function marcarCargo(cargo, estado) {
  const { error } = await sb.rpc('central_cargo_extra', { p_cargo: cargo.id, p_estado: estado });
  if (error) { aviso(mensajeError(error)); return false; }
  return true;
}
function renglonCargo(x, alCambiar, conNegocio = false) {
  const [c, t] = CARGO_ESTADO[x.estado] || ['', x.estado];
  const nombre = conNegocio ? (S.negocios.find((n) => n.id === x.negocio_id)?.nombre || 'Negocio') + ' · ' : '';
  const botones = !puedeCargos() ? null : x.estado === 'pendiente'
    ? el('div', { style: 'display:flex;gap:6px' }, [
        el('button', { class: 'btn', style: 'height:40px', on: async () => { if (await marcarCargo(x, 'cobrado')) alCambiar('Cargo marcado como cobrado'); }, text: 'Cobrado' }),
        el('button', { class: 'btn sec', style: 'height:40px', on: () => {
          const cerrar = hoja('Perdonar cargo', [
            el('p', { class: 'ayuda', text: `${S.negocios.find((n) => n.id === x.negocio_id)?.nombre || 'Este negocio'} ya no pagará ${q(x.monto)} de ${mesTexto(x.mes)}. Puedes deshacerlo desde la ficha del cliente.` }),
            el('button', { class: 'btn peligro ancho', on: async () => { if (await marcarCargo(x, 'perdonado')) { cerrar(); alCambiar('Cargo perdonado'); } }, text: 'Perdonar' }),
            el('button', { class: 'btn sec ancho', on: () => cerrar(), text: 'Cancelar' })]);
        }, text: 'Perdonar' })])
    : el('button', { class: 'btn sec', style: 'height:40px', on: async () => { if (await marcarCargo(x, 'pendiente')) alCambiar('El cargo volvió a pendiente'); }, text: 'Deshacer' });
  return el('div', { class: 'renglon', style: 'flex-wrap:wrap' }, [
    el('div', { class: 'info' }, [
      el('strong', { text: `${nombre}${CONCEPTOS[x.concepto] || x.concepto} · ${mesTexto(x.mes)}` }),
      el('span', { text: x.detalle || `${x.cantidad} de más` })]),
    el('div', { style: 'display:flex;align-items:center;gap:8px;margin-left:auto' }, [
      el('span', { class: 'chip ' + c, text: t }), el('span', { class: 'num', text: q(x.monto) }), botones])
  ]);
}

const ERRORES_AUTH = (e) => /invalid login|invalid credentials/i.test(e.message) ? 'Correo o contraseña incorrectos.'
  : /rate|seconds|too many/i.test(e.message) ? 'Espera un minuto y vuelve a intentar.'
  : /not confirmed/i.test(e.message) ? 'Ese correo aún no está confirmado.'
  : 'No pudimos entrar. Revisa tu conexión e inténtalo otra vez.';
const volverA = location.origin + location.pathname;
function pantallaEntrar() {
  const correo = el('input', { type: 'email', autocomplete: 'username', inputmode: 'email', placeholder: 'tu@knovagt.com', required: true });
  const clave = el('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Tu contraseña', required: true });
  const err = el('p', { class: 'error', hidden: true });
  const ok = el('p', { class: 'ayuda', hidden: true });
  const btn = el('button', { class: 'btn acento ancho', type: 'submit', text: 'Entrar' });
  const falla = (t) => { err.textContent = t; err.hidden = false; ok.hidden = true; };
  const necesitaCorreo = () => { const c = correo.value.trim(); if (!c) { falla('Escribe tu correo primero.'); correo.focus(); } return c; };
  // Para crear la contraseña la primera vez, o si se olvidó: llega un enlace para ponerla
  const olvide = el('button', { class: 'btn sec ancho', type: 'button', text: 'Crear u olvidé mi contraseña', on: async () => {
    const c = necesitaCorreo(); if (!c) return;
    err.hidden = true; olvide.disabled = true;
    const { error } = await sb.auth.resetPasswordForEmail(c, { redirectTo: volverA });
    olvide.disabled = false;
    if (error) return falla(ERRORES_AUTH(error));
    ok.textContent = 'Te mandamos un enlace para crear tu contraseña. Ábrelo y escríbela; después ya entras solo con correo y contraseña.'; ok.hidden = false;
  } });
  const form = el('form', { class: 'sola-caja', onsubmit: async (ev) => {
    ev.preventDefault(); err.hidden = true; ok.hidden = true; btn.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: correo.value.trim(), password: clave.value });
    btn.disabled = false;
    if (error) return falla(ERRORES_AUTH(error));
  } }, [
    el('canvas', { 'data-orbe': 'working', 'data-tinta': '#C9A227', 'data-fondo': '#0B1F3A', style: 'width:88px;height:88px', 'aria-hidden': 'true' }),
    el('h1', { text: 'Central KNOVA' }), el('p', { text: 'Solo para el equipo de KNOVA.' }),
    el('label', { class: 'campo' }, ['Correo', correo]), el('label', { class: 'campo' }, ['Contraseña', clave]), err, ok, btn, olvide
  ]);
  raiz.replaceChildren(el('main', { class: 'sola' }, form));
  window.KnovaOrbe?.montarTodos(document);
}
// Llega desde el enlace de "crear u olvidé mi contraseña", o desde el botón 🔑 ya adentro
function pantallaContrasena(dentro = false) {
  const nueva = el('input', { type: 'password', autocomplete: 'new-password', minlength: '8', placeholder: 'Mínimo 8 caracteres', required: true });
  const otra = el('input', { type: 'password', autocomplete: 'new-password', minlength: '8', placeholder: 'Repítela', required: true });
  const err = el('p', { class: 'error', hidden: true });
  const btn = el('button', { class: 'btn acento ancho', type: 'submit', text: 'Guardar contraseña' });
  const cuerpo = [el('label', { class: 'campo' }, ['Nueva contraseña', nueva]), el('label', { class: 'campo' }, ['Repite la contraseña', otra]), err, btn];
  let cerrar = null;
  const form = el('form', { class: dentro ? '' : 'sola-caja', style: dentro ? 'display:flex;flex-direction:column;gap:12px' : null, onsubmit: async (ev) => {
    ev.preventDefault(); err.hidden = true;
    if (nueva.value.length < 8) { err.textContent = 'Usa al menos 8 caracteres.'; err.hidden = false; return; }
    if (nueva.value !== otra.value) { err.textContent = 'Las dos contraseñas no son iguales.'; err.hidden = false; return; }
    btn.disabled = true;
    const { error } = await sb.auth.updateUser({ password: nueva.value });
    btn.disabled = false;
    if (error) { err.textContent = /different|same/i.test(error.message) ? 'Escribe una contraseña distinta a la anterior.' : /weak|short|characters/i.test(error.message) ? 'Esa contraseña es muy débil; usa una más larga.' : 'No pudimos guardarla. Inténtalo otra vez.'; err.hidden = false; return; }
    aviso('Contraseña guardada. Ya puedes entrar con correo y contraseña desde cualquier lugar.');
    if (cerrar) cerrar(); else { history.replaceState(null, '', volverA); arrancar().catch(mostrarFalla); }
  } }, dentro ? cuerpo : [el('h1', { text: 'Crea tu contraseña' }), el('p', { text: 'Con ella entras a la Central desde cualquier lugar, sin esperar enlaces.' }), ...cuerpo]);
  if (dentro) { cerrar = hoja('Cambiar contraseña', [form]); return; }
  raiz.replaceChildren(el('main', { class: 'sola' }, form));
}
function pantallaSinPermiso() {
  raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [
    el('h1', { text: 'Sin acceso a la Central' }),
    el('p', { text: `${S.sesion.user.email} no es parte del equipo de KNOVA.` }),
    el('button', { class: 'btn acento ancho', on: async () => { await sb.auth.signOut({ scope: 'local' }).catch(() => {}); location.reload(); }, text: 'Entrar con otro correo' })
  ])));
}

// ---------- Marco ----------
function pintar() {
  const nuevas = S.solicitudes.filter((s) => s.estado === 'nueva').length;
  const vistas = [['clientes', 'Clientes'], ['cobros', 'Cobros'], ['solicitudes', `Solicitudes${nuevas ? ' (' + nuevas + ')' : ''}`]];
  const contenido = el('main', { class: 'contenido' });
  raiz.replaceChildren(el('div', { class: 'app' }, [
    el('header', { class: 'cabeza' }, [
      el('canvas', { 'data-orbe': 'breathing', 'data-tinta': '#C9A227', 'data-fondo': '#0B1F3A', style: 'width:36px;height:36px', 'aria-hidden': 'true' }),
      el('div', { class: 'titulo' }, [el('strong', { text: 'Central KNOVA' }), el('small', { text: `${S.sesion.user.email}${S.rol ? ' · ' + S.rol : ''}` })]),
      el('button', { class: 'icono-btn', 'aria-label': 'Actualizar', title: 'Actualizar', on: async () => { await cargar(); pintar(); aviso('Actualizado'); }, text: '↻' }),
      el('button', { class: 'icono-btn', 'aria-label': 'Cambiar contraseña', title: 'Cambiar contraseña', on: () => pantallaContrasena(true), text: '🔑' }),
      el('button', { class: 'icono-btn', 'aria-label': 'Salir', title: 'Salir', on: async () => { await sb.auth.signOut({ scope: 'local' }).catch(() => {}); location.reload(); }, text: '⎋' })
    ]),
    el('nav', { class: 'pestanas', 'aria-label': 'Secciones' }, vistas.map(([id, t]) => el('button', { 'aria-current': S.vista === id ? 'page' : null, on: () => { S.vista = id; pintar(); }, text: t }))),
    contenido
  ]));
  ({ clientes: vClientes, cobros: vCobros, solicitudes: vSolicitudes })[S.vista](contenido);
  window.KnovaOrbe?.montarTodos(document);
}
const cifra = (k, v) => el('div', { class: 'cifra' }, [el('span', { text: k }), el('strong', { text: v })]);

// ---------- Clientes ----------
function vClientes(c) {
  const reales = S.negocios.filter((n) => !n.es_demo);
  const activos = reales.filter((n) => ['activo', 'en_gracia'].includes(n.estado));
  const mrr = activos.reduce((t, n) => t + Number(S.mensual[n.id]?.mensualidad || 0), 0);
  c.append(el('section', { class: 'cifras' }, [
    cifra('Ingreso mensual', q(mrr)), cifra('Activas', String(activos.length)),
    cifra('Esperando pago', String(reales.filter((n) => n.estado === 'pendiente_pago').length)),
    cifra('Con problemas', String(reales.filter((n) => ['en_gracia', 'suspendido', 'bloqueado'].includes(n.estado)).length))
  ]));
  const conteo = (e) => e === 'todos' ? S.negocios.length : S.negocios.filter((n) => n.estado === e).length;
  const filtros = el('div', { class: 'filtros', role: 'group', 'aria-label': 'Filtrar por estado' },
    ['todos', 'pendiente_pago', 'activo', 'en_gracia', 'suspendido', 'bloqueado', 'cancelado'].filter((e) => e === 'todos' || conteo(e))
      .map((e) => el('button', { 'aria-pressed': String(S.filtro === e), on: () => { S.filtro = e; pintar(); }, text: `${e === 'todos' ? 'Todas' : ESTADOS[e][1]} (${conteo(e)})` })));
  const lista = el('div', { class: 'lista' });
  const pintarLista = () => {
    const t = S.busca.trim().toLowerCase();
    const ns = S.negocios.filter((n) => (S.filtro === 'todos' || n.estado === S.filtro) && (!t || [n.nombre, n.slug, n.correo_dueno, n.telefono].some((x) => String(x || '').toLowerCase().includes(t))));
    lista.replaceChildren(...ns.map((n) => el('button', { class: 'renglon', on: () => hojaNegocio(n) }, [
      el('div', { class: 'info' }, [el('strong', { text: n.nombre + (n.es_demo ? ' · demo' : '') }), el('span', { text: `${n.slug} · ${n.correo_dueno || 'sin correo'} · ${S.planes[n.plan_id]?.nombre || n.plan_id} · próximo cobro ${fecha(n.proximo_cobro)}` })]),
      el('div', { style: 'display:flex;flex-direction:column;align-items:flex-end;gap:4px' }, [chip(n.estado), el('span', { class: 'num', text: q(S.mensual[n.id]?.mensualidad) + '/mes' })])])));
    if (!ns.length) lista.append(el('div', { class: 'vacio', text: S.negocios.length ? 'Nadie coincide con ese filtro.' : 'Todavía no hay clientes. Mándales app.knovagt.com/arma' }));
  };
  const inp = el('input', { type: 'search', placeholder: 'Buscar por nombre, correo o teléfono', value: S.busca, 'aria-label': 'Buscar cliente' });
  inp.addEventListener('input', () => { S.busca = inp.value; pintarLista(); });
  c.append(el('div', { class: 'barra-acciones' }, [el('label', { class: 'caja-busca' }, [inp])]), filtros, lista);
  pintarLista();
}

async function totalCreacion(n) {
  const { data } = await sb.from('negocio_modulos').select('cobro,precio').eq('negocio_id', n.id);
  const unicos = (data || []).filter((m) => m.cobro === 'unico').reduce((t, m) => t + Number(m.precio), 0);
  return Number(S.planes[n.plan_id]?.precio_creacion || 0) + unicos;
}

async function hojaNegocio(n) {
  const mods = el('div', { class: 'lista' }, el('div', { class: 'vacio', text: 'Cargando…' }));
  const pagos = el('div', { class: 'lista' }, el('div', { class: 'vacio', text: 'Cargando…' }));
  const cargos = el('div', { class: 'lista' }, el('div', { class: 'vacio', text: 'Cargando…' }));
  const tel = (n.telefono || '').replace(/\D/g, '');
  const wa = tel ? `https://wa.me/${tel.length === 8 ? '502' + tel : tel}` : null;
  const acciones = el('div', { class: 'acciones' });
  const cerrar = hoja(n.nombre, [
    el('div', { style: 'display:flex;gap:8px;align-items:center' }, [chip(n.estado), n.bloqueo_motivo ? el('span', { class: 'ayuda', text: 'Motivo: ' + n.bloqueo_motivo }) : null]),
    el('div', { class: 'datos' }, [
      el('span', { text: 'Dirección' }), el('strong', { text: `app.knovagt.com/?n=${n.slug}` }),
      el('span', { text: 'Correo' }), el('strong', { text: n.correo_dueno || '—' }),
      el('span', { text: 'WhatsApp' }), el('strong', { text: n.telefono || '—' }),
      el('span', { text: 'Plan' }), el('strong', { text: `${S.planes[n.plan_id]?.nombre || n.plan_id} · ${q(S.mensual[n.id]?.mensualidad)}/mes` }),
      el('span', { text: 'Giro' }), el('strong', { text: n.rubro || (n.ajustes?.rubro_otro ? 'Otro: ' + n.ajustes.rubro_otro : '—') }),
      el('span', { text: 'Estilo' }), el('strong', { text: `${n.estilo} · plantilla ${n.plantilla_id}` }),
      el('span', { text: 'Próximo cobro' }), el('strong', { text: fecha(n.proximo_cobro) }),
      n.gracia_hasta ? el('span', { text: 'Gracia hasta' }) : null, n.gracia_hasta ? el('strong', { text: fecha(n.gracia_hasta) }) : null,
      el('span', { text: 'Creada' }), el('strong', { text: fecha(n.creado_en) })
    ]),
    acciones,
    el('h3', { style: 'margin:0', text: 'Módulos' }), mods,
    el('h3', { style: 'margin:0', text: 'Pagos' }), pagos,
    puedeCargos() ? el('h3', { style: 'margin:0', text: 'Cargos extra' }) : null, puedeCargos() ? cargos : null
  ]);
  const recargar = async (msg) => { cerrar(); aviso(msg); await cargar(); pintar(); };

  if (esSuper() && !['cancelado'].includes(n.estado)) {
    acciones.append(el('button', { class: 'btn acento', on: () => hojaPago(n, recargar), text: n.estado === 'pendiente_pago' ? 'Marcar pagada y activar' : 'Registrar pago' }));
    if (n.estado === 'bloqueado') acciones.append(el('button', { class: 'btn sec', on: async () => { const { error } = await sb.rpc('central_desbloquear', { p_negocio: n.id }); if (error) return aviso(mensajeError(error)); recargar('App desbloqueada'); }, text: 'Desbloquear' }));
    else acciones.append(el('button', { class: 'btn peligro', on: () => hojaBloquear(n, recargar), text: 'Bloquear' }));
    acciones.append(el('button', { class: 'btn sec', on: () => hojaModulo(n, recargar), text: 'Activar módulo' }));
    if (n.estado === 'activo') acciones.append(el('button', { class: 'btn sec', on: () => avisarActivacion(n, true), text: 'Mandar enlace de su app' }));
  }
  if (esSuper()) acciones.append(el('button', { class: 'btn peligro', on: () => hojaEliminar(n, recargar), text: n.estado === 'cancelado' ? 'Recuperar o borrar' : 'Eliminar app' }));
  if (wa) acciones.append(el('a', { class: 'btn sec', href: wa, target: '_blank', rel: 'noopener', text: 'WhatsApp' }));
  acciones.append(el('a', { class: 'btn sec', href: `mailto:${n.correo_dueno}`, text: 'Correo' }));

  const [{ data: m }, { data: p, error: pe }] = await Promise.all([
    sb.from('negocio_modulos').select('modulo_id,cobro,precio,activo_desde').eq('negocio_id', n.id),
    sb.from('pagos').select('concepto,monto,estado,nota,creado_en').eq('negocio_id', n.id).order('creado_en', { ascending: false }).limit(50)
  ]);
  const nombreMod = (id) => S.modulos.find((x) => x.id === id)?.nombre || id;
  mods.replaceChildren(...(m || []).map((x) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: nombreMod(x.modulo_id) }), el('span', { text: x.cobro === 'incluido' ? 'Incluido' : x.cobro === 'unico' ? 'Pago único' : 'Mensual' })]), el('span', { class: 'num', text: x.cobro === 'incluido' ? '' : q(x.precio) })])));
  pagos.replaceChildren(...(pe ? [el('p', { class: 'ayuda', text: 'Tu rol no puede ver pagos.' })] : (p || []).map((x) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: `${x.concepto} · ${fecha(x.creado_en)}` }), el('span', { text: x.nota || x.estado })]), el('span', { class: 'num', text: q(x.monto) })]))));
  if (!pe && !p?.length) pagos.append(el('div', { class: 'vacio', text: 'Sin pagos registrados.' }));
  if (puedeCargos()) {
    // Aquí se ven todos (también los cobrados y perdonados), para poder deshacer
    const { data: cs, error: ce } = await sb.from('cargos_extra').select('id,negocio_id,concepto,mes,cantidad,monto,estado,detalle').eq('negocio_id', n.id).order('mes', { ascending: false }).limit(24);
    cargos.replaceChildren(...(ce ? [el('p', { class: 'ayuda', text: 'No se pudieron cargar los cargos extra.' })] : (cs || []).map((x) => renglonCargo(x, recargar))));
    if (!ce && !cs?.length) cargos.append(el('div', { class: 'vacio', text: 'Sin cargos extra.' }));
  }
}

async function hojaPago(n, alTerminar) {
  const base = n.estado === 'pendiente_pago' ? await totalCreacion(n) : Number(S.mensual[n.id]?.mensualidad || 0);
  const pendientes = puedeCargos() ? cargosDe(n.id) : [];
  const extra = sumaCargos(pendientes);
  const notaBase = n.estado === 'pendiente_pago' ? 'Creación de la app' : 'Mensualidad';
  const monto = el('input', { type: 'number', inputmode: 'decimal', min: '0.01', step: '0.01', value: (base + extra).toFixed(2) });
  const nota = el('input', { placeholder: 'Ej. Transferencia BI, boleta 12345', value: notaBase + (extra ? ` + cargos extra ${q(extra)}` : '') });
  // Si tiene cargos extra pendientes, van incluidos por defecto; al confirmar quedan como cobrados
  const incluye = el('input', { type: 'checkbox', checked: true, style: 'width:22px;height:22px;flex:0 0 auto' });
  incluye.addEventListener('change', () => {
    monto.value = (base + (incluye.checked ? extra : 0)).toFixed(2);
    nota.value = notaBase + (incluye.checked ? ` + cargos extra ${q(extra)}` : '');
  });
  const err = el('p', { class: 'error', hidden: true });
  const btn = el('button', { class: 'btn acento ancho', text: 'Confirmar pago' });
  btn.addEventListener('click', async () => {
    const v = Number(monto.value);
    if (!(v > 0)) { err.textContent = 'Escribe el monto que recibiste.'; err.hidden = false; return; }
    btn.disabled = true;
    const { error } = await sb.rpc('central_marcar_pagado', { p_negocio: n.id, p_monto: v, p_nota: nota.value.trim() || null });
    if (error) { btn.disabled = false; err.textContent = mensajeError(error); err.hidden = false; return; }
    if (extra && incluye.checked) {
      const fallos = (await Promise.all(pendientes.map((x) => sb.rpc('central_cargo_extra', { p_cargo: x.id, p_estado: 'cobrado' })))).filter((r) => r.error);
      if (fallos.length) aviso('El pago quedó registrado, pero no se pudieron marcar los cargos extra. Márcalos en Cobros.');
    }
    btn.disabled = false;
    cerrar();
    if (n.estado === 'pendiente_pago') { await alTerminar(`${n.nombre} ya está activa`); avisarActivacion(n); }
    else alTerminar('Pago registrado');
  });
  const cerrar = hoja('Registrar pago', [
    el('p', { class: 'ayuda', text: n.estado === 'pendiente_pago' ? `Al confirmar, ${n.nombre} se activa y su próximo cobro queda en 30 días.` : `El próximo cobro pasa de ${fecha(n.proximo_cobro)} a 30 días después (si lleva meses sin pagar, 30 días desde hoy).` }),
    extra ? el('label', { style: 'display:flex;gap:10px;align-items:center;font-size:14px;background:var(--tarjeta);border:1px solid var(--borde);border-radius:14px;padding:12px' }, [
      incluye, el('span', { text: `Incluye cargos extra pendientes: ${q(extra)} (${pendientes.map((x) => (CONCEPTOS[x.concepto] || x.concepto) + ' ' + mesTexto(x.mes)).join(', ')})` })]) : null,
    el('label', { class: 'campo' }, ['Monto recibido', monto]), el('label', { class: 'campo' }, ['Nota', nota]), err, btn]);
}
// Al aprobar: el correo sale solo (Edge Function) y el WhatsApp queda listo para mandar con un toque
const enlaceApp = (n) => `https://app.knovagt.com/?n=${n.slug}`;
function waActivacion(n) {
  const tel = String(n.telefono || '').replace(/\D/g, '');
  if (!tel) return null;
  const txt = `¡Hola! ${n.nombre} ya está lista 🎉\nEntra a tu app aquí con tu correo ${n.correo_dueno}:\n${enlaceApp(n)}\n\nTip: ábrela en tu teléfono y elige "Agregar a pantalla de inicio".\n— KNOVA`;
  return `https://wa.me/${tel.length === 8 ? '502' + tel : tel}?text=${encodeURIComponent(txt)}`;
}
async function avisarActivacion(n, reenviar = false) {
  const estado = el('p', { class: 'ayuda', text: `Mandando el correo a ${n.correo_dueno}…` });
  const wa = waActivacion(n);
  const cerrar = hoja(reenviar ? 'Aviso de activación' : `${n.nombre} ya está activa`, [
    estado,
    wa ? el('a', { class: 'btn acento ancho', href: wa, target: '_blank', rel: 'noopener', text: 'Mandar el enlace por WhatsApp' }) : el('p', { class: 'ayuda', text: 'No dejó WhatsApp: solo se avisa por correo.' }),
    el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: 'Enlace de su app' }), el('span', { text: enlaceApp(n) })])]),
    el('button', { class: 'btn sec ancho', text: 'Listo', on: () => cerrar() })
  ]);
  const { data, error } = await sb.functions.invoke('avisar-activacion', { body: { negocio_id: n.id, reenviar } });
  let msg = data?.error || (error && (await error.context?.json?.().catch(() => null))?.error) || error?.message;
  estado.textContent = data?.ok ? (data.ya_enviado ? `El correo ya se había mandado a ${n.correo_dueno}.` : `✓ Correo enviado a ${n.correo_dueno}.`) : `No se pudo mandar el correo: ${msg || 'error desconocido'}`;
  estado.style.color = data?.ok ? 'var(--ok, #1F6B45)' : 'var(--mal, #B42318)';
}
function hojaBloquear(n, alTerminar) {
  const motivo = el('input', { placeholder: 'Ej. Falta de pago desde noviembre' });
  const err = el('p', { class: 'error', hidden: true });
  const btn = el('button', { class: 'btn peligro ancho', text: 'Bloquear la app' });
  btn.addEventListener('click', async () => {
    if (motivo.value.trim().length < 3) { err.textContent = 'Escribe el motivo.'; err.hidden = false; return; }
    btn.disabled = true;
    const { error } = await sb.rpc('central_bloquear', { p_negocio: n.id, p_motivo: motivo.value.trim() });
    btn.disabled = false;
    if (error) { err.textContent = mensajeError(error); err.hidden = false; return; }
    cerrar(); alTerminar('App bloqueada');
  });
  const cerrar = hoja(`Bloquear ${n.nombre}`, [el('p', { class: 'ayuda', text: 'El cliente no podrá entrar hasta que la desbloquees. Un pago no la desbloquea sola.' }), el('label', { class: 'campo' }, ['Motivo', motivo]), err, btn]);
}
function hojaEliminar(n, alTerminar) {
  const err = el('p', { class: 'error', hidden: true });
  const confirma = el('input', { placeholder: n.slug, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const borrar = el('button', { class: 'btn peligro ancho', text: 'Borrar para siempre' });
  borrar.addEventListener('click', async () => {
    if (confirma.value.trim().toLowerCase() !== n.slug) { err.textContent = `Escribe exactamente: ${n.slug}`; err.hidden = false; return; }
    borrar.disabled = true;
    const { error } = await sb.rpc('central_borrar', { p_negocio: n.id, p_slug: confirma.value });
    borrar.disabled = false;
    if (error) { err.textContent = mensajeError(error); err.hidden = false; return; }
    cerrar(); alTerminar(`${n.nombre} (${n.slug}) se borró`);
  });
  const cancelada = n.estado === 'cancelado';
  const otra = el('button', { class: 'btn sec ancho', text: cancelada ? 'Recuperar la app' : 'Cancelar (se borra sola en 60 días)' });
  otra.addEventListener('click', async () => {
    otra.disabled = true;
    const { error } = await sb.rpc(cancelada ? 'central_recuperar' : 'central_cancelar', { p_negocio: n.id });
    otra.disabled = false;
    if (error) { err.textContent = mensajeError(error); err.hidden = false; return; }
    cerrar(); alTerminar(cancelada ? `${n.nombre} recuperada: queda bloqueada para que la revises` : `${n.nombre} cancelada`);
  });
  const cerrar = hoja(`Eliminar ${n.nombre}`, [
    el('p', { class: 'ayuda', text: cancelada
      ? `Está cancelada desde ${fecha(n.cancelado_en)} y se borra sola a los 60 días. Puedes recuperarla o borrarla ya.`
      : 'Cancelar: deja de abrir y se borra sola en 60 días; la puedes recuperar antes. Úsalo cuando dejan de pagar o se dan de baja.' }),
    otra,
    el('h3', { style: 'margin:8px 0 0', text: 'Borrar ahora' }),
    el('p', { class: 'ayuda', text: 'Se borra todo: inventario, ventas, clientes y pagos. No se puede deshacer. Escribe el nombre corto de la app para confirmar.' }),
    el('label', { class: 'campo' }, [`Escribe ${n.slug}`, confirma]), err, borrar]);
}
async function hojaModulo(n, alTerminar) {
  const { data } = await sb.from('negocio_modulos').select('modulo_id').eq('negocio_id', n.id);
  const tiene = new Set((data || []).map((x) => x.modulo_id));
  const libres = S.modulos.filter((m) => !tiene.has(m.id));
  const cerrar = hoja('Activar módulo', [
    el('p', { class: 'ayuda', text: 'Se agrega con su precio de lista. Cóbralo aparte si es de pago único.' }),
    el('div', { class: 'lista' }, libres.length ? libres.map((m) => el('button', { class: 'renglon', on: async () => {
      const { error } = await sb.rpc('central_activar_modulo', { p_negocio: n.id, p_modulo: m.id });
      if (error) return aviso(mensajeError(error));
      cerrar(); alTerminar(`${m.nombre} activado`);
    } }, [el('div', { class: 'info' }, [el('strong', { text: m.nombre }), el('span', { text: m.cobro === 'unico' ? 'Pago único' : m.cobro === 'mensual' ? 'Mensual' : 'Incluido' })]), el('span', { class: 'num', text: q(m.precio) })])) : el('div', { class: 'vacio', text: 'Ya tiene todos los módulos.' }))
  ]);
}

// ---------- Cobros ----------
function vCobros(c) {
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const en7 = new Date(hoy); en7.setDate(en7.getDate() + 7);
  const dia = (d) => d ? new Date(d + 'T12:00:00') : null;
  const grupos = [
    ['Esperando el primer pago', S.negocios.filter((n) => n.estado === 'pendiente_pago')],
    ['Atrasadas (gracia, solo lectura o bloqueadas)', S.negocios.filter((n) => ['en_gracia', 'suspendido', 'bloqueado'].includes(n.estado))],
    ['Cobran esta semana', S.negocios.filter((n) => n.estado === 'activo' && dia(n.proximo_cobro) && dia(n.proximo_cobro) <= en7)]
  ];
  for (const [titulo, ns] of grupos) {
    c.append(el('h2', { text: `${titulo} (${ns.length})` }));
    c.append(el('div', { class: 'lista' }, ns.length ? ns.map((n) => {
      const extra = sumaCargos(cargosDe(n.id));
      return el('button', { class: 'renglon', on: () => hojaNegocio(n) }, [
        el('div', { class: 'info' }, [el('strong', { text: n.nombre }), el('span', { text: `${n.telefono || n.correo_dueno} · cobro ${fecha(n.proximo_cobro)}` })]),
        el('div', { style: 'display:flex;flex-direction:column;align-items:flex-end;gap:4px' }, [chip(n.estado), el('span', { class: 'num', text: q(S.mensual[n.id]?.mensualidad) + (extra ? ` + ${q(extra)} extra` : '') })])]);
    }) : el('div', { class: 'vacio', text: 'Nada aquí.' })));
  }
  // Cargos extra por cobrar (hoy: exceso del Asistente con IA, se calcula el día 1 de cada mes)
  if (puedeCargos()) {
    const total = sumaCargos(S.cargos);
    c.append(el('h2', { text: `Cargos extra por cobrar (${S.cargos.length}${S.cargos.length ? ' · ' + q(total) : ''})` }));
    c.append(el('p', { class: 'ayuda', style: 'margin:-4px 0 4px', text: 'Se suman a la siguiente mensualidad. Al registrar el pago del cliente se marcan como cobrados.' }));
    c.append(el('div', { class: 'lista' }, S.cargos.length
      ? S.cargos.map((x) => renglonCargo(x, async (msg) => { aviso(msg); await cargar(); pintar(); }, true))
      : el('div', { class: 'vacio', text: 'No hay cargos extra pendientes.' })));
  }
}

// ---------- Solicitudes ----------
function vSolicitudes(c) {
  const nombre = (id) => S.negocios.find((n) => n.id === id)?.nombre || 'Negocio';
  const tipos = { modulo: 'Módulo', estilo_premium: 'Estilo premium', a_medida: 'A la medida', app_nativa: 'App nativa', otro: 'Otro' };
  c.append(el('div', { class: 'lista' }, S.solicitudes.length ? S.solicitudes.map((s) => {
    const neg = S.negocios.find((n) => n.id === s.negocio_id);
    return el('div', { class: 'renglon', style: 'flex-wrap:wrap' }, [
      el('div', { class: 'info' }, [el('strong', { text: `${nombre(s.negocio_id)} · ${tipos[s.tipo] || s.tipo}${s.referencia ? ': ' + s.referencia : ''}` }), el('span', { text: `${s.detalle || 'Sin detalle'} · ${fecha(s.creado_en)}` })]),
      el('div', { style: 'display:flex;gap:6px' }, [
        s.tipo === 'modulo' && s.referencia && esSuper() ? el('button', { class: 'btn', style: 'height:40px', on: async () => { const { error } = await sb.rpc('central_activar_modulo', { p_negocio: s.negocio_id, p_modulo: s.referencia, p_solicitud: s.id }); if (error) return aviso(mensajeError(error)); aviso('Módulo activado'); await cargar(); pintar(); }, text: 'Activar' }) : null,
        el('button', { class: 'btn sec', style: 'height:40px', on: async () => { const { error } = await sb.from('solicitudes').update({ estado: 'resuelta' }).eq('id', s.id); if (error) return aviso(mensajeError(error)); aviso('Marcada como resuelta'); await cargar(); pintar(); }, text: 'Resuelta' }),
        neg ? el('button', { class: 'btn sec', style: 'height:40px', on: () => hojaNegocio(neg), text: 'Ver' }) : null
      ])]);
  }) : el('div', { class: 'vacio', text: 'No hay solicitudes pendientes.' })));
}

let recuperando = false;
sb.auth.onAuthStateChange((evento) => {
  if (evento === 'PASSWORD_RECOVERY') { recuperando = true; setTimeout(() => pantallaContrasena(false), 0); return; }
  if (evento === 'SIGNED_IN' && !S.sesion && !recuperando) setTimeout(() => arrancar().catch(mostrarFalla), 0);
});
function mostrarFalla(e) { raiz.replaceChildren(el('main', { class: 'sola' }, el('div', { class: 'sola-caja' }, [el('h1', { text: 'No pudimos abrir la Central' }), el('p', { text: mensajeError(e) }), el('button', { class: 'btn acento ancho', on: () => location.reload(), text: 'Reintentar' })]))); }
arrancar().catch(mostrarFalla);
