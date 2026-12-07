// KNOVA · Módulos (tanda 1): corte de caja, reportes, usuarios, sucursales,
// códigos de barras, mermas, conteo físico y calculadora de costos.
// Todo usa tablas que ya existen en la base (esquema v3).

const fechaCorta = (d) => new Date(d).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const diaCorto = (d) => new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('es-GT', { weekday: 'short', day: 'numeric', month: 'short' });

// ---------- Escáner (cámara con BarcodeDetector; en iPhone y otros sin él, usamos un lector propio) ----------
let K0, lectorExtra = null;
const FORMATOS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'];
async function claseLector() {
  if ('BarcodeDetector' in window) {
    try { const f = await window.BarcodeDetector.getSupportedFormats?.(); if (!f || f.includes('ean_13')) return window.BarcodeDetector; } catch { /* usa el propio */ }
  }
  lectorExtra ||= import('https://cdn.jsdelivr.net/npm/barcode-detector@3.2.5/dist/es/ponyfill.js/+esm').then((m) => m.BarcodeDetector);
  return lectorExtra;
}
export async function escanear(alLeer) {
  const { el, hoja, aviso } = K0;
  const manual = el('input', { inputmode: 'numeric', placeholder: 'O escribe el código', autocomplete: 'off' });
  const video = el('video', { playsinline: true, muted: true, style: 'width:100%;border-radius:14px;background:#000;aspect-ratio:4/3;object-fit:cover' });
  let flujo = null, vivo = true;
  const terminar = (cod) => { vivo = false; flujo?.getTracks().forEach((t) => t.stop()); cerrar(); if (cod) alLeer(String(cod).trim()); };
  const usar = el('button', { class: 'btn ancho', text: 'Usar este código', on: () => manual.value.trim() && terminar(manual.value) });
  manual.addEventListener('keydown', (e) => { if (e.key === 'Enter' && manual.value.trim()) terminar(manual.value); });
  const hayCamara = !!navigator.mediaDevices?.getUserMedia;
  const nota = el('p', { class: 'ayuda', text: hayCamara ? 'Apunta la cámara al código de barras.' : 'Este teléfono no deja usar la cámara aquí. Usa un lector USB o escribe el código.' });
  const cerrar0 = hoja('Escanear código', [hayCamara ? video : null, nota, el('label', { class: 'campo' }, ['Código', manual]), usar]);
  const cerrar = () => { vivo = false; flujo?.getTracks().forEach((t) => t.stop()); cerrar0(); };
  if (!hayCamara) return;
  try {
    flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.srcObject = flujo; await video.play();
    nota.textContent = 'Preparando el lector…';
    const Lector = await claseLector();
    const det = new Lector({ formats: FORMATOS });
    nota.textContent = 'Apunta la cámara al código de barras.';
    const mirar = async () => {
      if (!vivo || !video.isConnected) { flujo?.getTracks().forEach((t) => t.stop()); return; }
      try { const r = await det.detect(video); if (r[0]?.rawValue) return terminar(r[0].rawValue); } catch { /* sigue */ }
      setTimeout(mirar, 250);
    };
    mirar();
  } catch { lectorExtra = null; flujo?.getTracks().forEach((x) => x.stop()); video.remove(); nota.textContent = 'No pudimos usar la cámara. Escribe el código o usa un lector USB.'; }
}

export function modulosBase(K) {
  K0 = K;
  const { sb, E, el, q, hoja, aviso, mensajeError, icono, ICONOS, cajaBusca, filtrar, enCarga, falla, cargarProductos, puedeEscribir, fmtCant, cifra } = K;
  Object.assign(ICONOS, {
    caja: 'M3 7h18v12H3zM3 11h18M7 15h3',
    reportes: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    usuarios: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-1a6 6 0 0 1 12 0v1M19 8v6M16 11h6',
    sucursales: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6',
    mermas: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    conteo: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2M9 13l2 2 4-4',
    costos: 'M5 3h14v18H5zM8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h8'
  });
  const vacio = (t) => el('div', { class: 'vacio', text: t });
  const err = () => el('p', { class: 'error', hidden: true });
  const mostrar = (p, e) => { p.textContent = mensajeError(e); p.hidden = false; };
  const num = (attrs = {}) => el('input', { type: 'number', inputmode: 'decimal', step: '0.01', ...attrs });
  const selProductos = () => el('select', {}, [el('option', { value: '', text: 'Elige un producto' }), ...E.productos.filter(K.seCuenta).map((p) => el('option', { value: p.id, text: `${p.nombre} (hay ${fmtCant(E.stock[p.id])})` }))]);
  const esDueno = () => E.rol === 'dueno';

  // ===================== Corte de caja =====================
  async function pCaja(c) {
    enCarga(c);
    let { data: cajas, error } = await sb.from('cajas').select('id,nombre,activa').eq('activa', true).order('nombre');
    if (error) return falla(c, error);
    if (!cajas.length && E.rol !== 'empleado' && puedeEscribir()) {
      const r = await sb.from('cajas').insert({ nombre: 'Caja 1' }).select('id,nombre,activa').single();
      if (r.error) return falla(c, r.error);
      cajas = [r.data];
    }
    const { data: turnos } = await sb.from('turnos_caja').select('id,caja_id,abierto_en,monto_inicial,cerrado_en,efectivo_esperado,efectivo_contado,diferencia').order('abierto_en', { ascending: false }).limit(30);
    c.replaceChildren();
    if (!cajas.length) return c.append(vacio('Todavía no hay cajas. Pide al dueño que abra la primera.'));
    for (const caja of cajas) {
      const abierto = (turnos || []).find((t) => t.caja_id === caja.id && !t.cerrado_en);
      const tarjeta = el('section', { class: 'panel' }, [el('h2', { text: caja.nombre })]);
      if (abierto) {
        const { data: pagos } = await sb.from('venta_pagos').select('monto,metodo').eq('turno_id', abierto.id);
        const por = {}; (pagos || []).forEach((p) => { por[p.metodo] = (por[p.metodo] || 0) + Number(p.monto); });
        const esperado = Number(abierto.monto_inicial) + (por.efectivo || 0);
        tarjeta.append(
          el('p', { class: 'ayuda', text: `Abierta desde ${fechaCorta(abierto.abierto_en)} con ${q(abierto.monto_inicial)}` }),
          el('div', { class: 'cifras' }, [cifra('Efectivo', q(por.efectivo)), cifra('Tarjeta', q(por.tarjeta)), cifra('Transferencia', q(por.transferencia)), cifra('Debe haber en caja', q(esperado))]),
          puedeEscribir() ? el('button', { class: 'btn acento ancho', text: 'Hacer corte y cerrar', on: () => hojaCerrar(abierto, esperado, () => pCaja(c)) }) : null);
      } else {
        tarjeta.append(el('p', { class: 'ayuda', text: 'Cerrada. Ábrela al empezar el turno: las ventas en efectivo se suman solas.' }),
          puedeEscribir() ? el('button', { class: 'btn ancho', text: 'Abrir caja', on: () => hojaAbrir(caja, () => pCaja(c)) }) : null);
      }
      c.append(tarjeta);
    }
    const cerrados = (turnos || []).filter((t) => t.cerrado_en);
    c.append(el('h2', { text: 'Cortes anteriores' }), el('div', { class: 'lista' }, cerrados.length ? cerrados.map((t) => el('div', { class: 'renglon' }, [
      el('div', { class: 'info' }, [el('strong', { text: fechaCorta(t.cerrado_en) }), el('span', { text: `Esperado ${q(t.efectivo_esperado)} · contado ${q(t.efectivo_contado)}` })]),
      el('span', { class: 'chip ' + (Number(t.diferencia) === 0 ? 'ok' : Number(t.diferencia) > 0 ? 'alerta' : 'mal'), text: (Number(t.diferencia) > 0 ? '+' : '') + q(t.diferencia) })])) : vacio('Aún no hay cortes.')));
  }
  function hojaAbrir(caja, listo) {
    const monto = num({ min: '0', value: '0' }); const e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Abrir caja' });
    b.addEventListener('click', async () => {
      b.disabled = true;
      const { error } = await sb.rpc('abrir_turno', { p_caja: caja.id, p_monto_inicial: Number(monto.value || 0) });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso('Caja abierta'); listo();
    });
    const cerrar = hoja(`Abrir ${caja.nombre}`, [el('label', { class: 'campo' }, ['¿Con cuánto efectivo empiezas?', monto]), e, b]);
  }
  function hojaCerrar(turno, esperado, listo) {
    const contado = num({ min: '0', placeholder: q(esperado) }); const nota = el('input', { placeholder: 'Opcional' }); const e = err();
    const dif = el('p', { class: 'total-grande', style: 'font-size:22px' });
    contado.addEventListener('input', () => { const d = Number(contado.value || 0) - esperado; dif.textContent = contado.value === '' ? '' : d === 0 ? 'Cuadra exacto' : d > 0 ? `Sobran ${q(d)}` : `Faltan ${q(-d)}`; });
    const b = el('button', { class: 'btn acento ancho', text: 'Cerrar caja' });
    b.addEventListener('click', async () => {
      if (contado.value === '') return mostrar(e, { message: 'Escribe cuánto efectivo contaste.' });
      b.disabled = true;
      const { error } = await sb.rpc('cerrar_turno', { p_turno: turno.id, p_efectivo_contado: Number(contado.value), p_nota: nota.value.trim() || null });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso('Corte guardado'); listo();
    });
    const cerrar = hoja('Corte de caja', [el('p', { class: 'ayuda', text: `Debe haber ${q(esperado)} en efectivo.` }), el('label', { class: 'campo' }, ['Efectivo que contaste', contado]), dif, el('label', { class: 'campo' }, ['Nota', nota]), e, b]);
  }

  // ===================== Reportes =====================
  async function pReportes(c) {
    let dias = 7;
    const cuerpo = el('div');
    const filtros = el('div', { class: 'filtros' });
    const pintarFiltros = () => filtros.replaceChildren(...[[1, 'Hoy'], [7, '7 días'], [30, '30 días'], [90, '3 meses']].map(([d, t]) =>
      el('button', { 'aria-pressed': String(d === dias), on: () => { dias = d; pintarFiltros(); cargar(); }, text: t })));
    c.append(filtros, cuerpo); pintarFiltros();
    async function cargar() {
      enCarga(cuerpo.replaceChildren() || cuerpo);
      const desde = new Date(); desde.setDate(desde.getDate() - (dias - 1)); const dIso = desde.toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' });
      const ini = new Date(dIso + 'T00:00:00-06:00').toISOString();
      const [porDia, items, pagos] = await Promise.all([
        sb.from('v_ventas_por_dia').select('dia,ventas,total').gte('dia', dIso).order('dia'),
        sb.from('venta_items').select('descripcion,cantidad,total,producto_id,ventas!inner(estado,creado_en)').gte('ventas.creado_en', ini).neq('ventas.estado', 'anulado').limit(5000),
        sb.from('venta_pagos').select('monto,metodo,creado_en').gte('creado_en', ini).limit(5000)
      ]);
      if (porDia.error) return falla(cuerpo, porDia.error);
      const agr = {}; (porDia.data || []).forEach((d) => { agr[d.dia] ||= { dia: d.dia, ventas: 0, total: 0 }; agr[d.dia].ventas += Number(d.ventas); agr[d.dia].total += Number(d.total); });
      porDia.data = Object.values(agr);
      try { await cargarProductos(); } catch { /* sin productos */ }
      const total = (porDia.data || []).reduce((t, d) => t + Number(d.total), 0), n = (porDia.data || []).reduce((t, d) => t + Number(d.ventas), 0);
      const costoDe = (id) => Number(E.productos.find((p) => p.id === id)?.costo || 0);
      const top = {}; let costo = 0;
      (items.data || []).forEach((i) => { const k = i.descripcion; top[k] ||= { c: 0, t: 0 }; top[k].c += Number(i.cantidad); top[k].t += Number(i.total); costo += costoDe(i.producto_id) * Number(i.cantidad); });
      const metodos = {}; (pagos.data || []).forEach((p) => { metodos[p.metodo] = (metodos[p.metodo] || 0) + Number(p.monto); });
      const max = Math.max(1, ...(porDia.data || []).map((d) => Number(d.total)));
      const bajos = E.productos.filter((p) => (E.stock[p.id] || 0) <= Number(p.stock_minimo || 0));
      cuerpo.replaceChildren(
        el('section', { class: 'cifras' }, [cifra('Vendido', q(total)), cifra('Ventas', String(n)), cifra('Ticket promedio', q(n ? total / n : 0)), cifra('Ganancia aprox.', costo ? q(total - costo) : '—')]),
        el('h2', { text: 'Por día' }),
        (porDia.data || []).length ? el('div', { class: 'barras' }, porDia.data.map((d) => el('div', { class: 'barra', title: `${diaCorto(d.dia)}: ${q(d.total)}` }, [
          el('i', { style: `height:${Math.max(4, Number(d.total) / max * 100)}%` }), el('small', { text: diaCorto(d.dia).split(' ').slice(1).join(' ') })]))) : vacio('Sin ventas en este periodo.'),
        el('h2', { text: 'Lo más vendido' }),
        el('div', { class: 'lista' }, Object.entries(top).sort((a, b) => b[1].t - a[1].t).slice(0, 10).map(([k, v], i) => el('div', { class: 'renglon' }, [
          el('div', { class: 'info' }, [el('strong', { text: `${i + 1}. ${k}` }), el('span', { text: `${fmtCant(v.c)} vendidos` })]), el('span', { class: 'num', text: q(v.t) })]))),
        el('h2', { text: 'Cómo te pagan' }),
        el('div', { class: 'lista' }, Object.entries(metodos).map(([m, v]) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: m[0].toUpperCase() + m.slice(1) })]), el('span', { class: 'num', text: q(v) })]))),
        el('h2', { text: `Por acabarse (${bajos.length})` }),
        el('div', { class: 'lista' }, bajos.length ? bajos.slice(0, 20).map((p) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: `Mínimo ${fmtCant(p.stock_minimo)}` })]), el('span', { class: 'chip mal', text: fmtCant(E.stock[p.id]) })])) : vacio('Todo en orden.'))
      );
      if (!Object.keys(top).length) cuerpo.querySelectorAll('.lista')[0].append(vacio('Sin ventas en este periodo.'));
    }
    cargar();
  }

  // ===================== Usuarios =====================
  async function pUsuarios(c) {
    enCarga(c);
    const [mi, inv] = await Promise.all([sb.rpc('miembros_del_negocio'), sb.from('invitaciones').select('id,correo,rol,creado_en').is('aceptada_en', null).order('creado_en')]);
    if (mi.error) return falla(c, mi.error);
    const roles = { dueno: 'Dueño', encargado: 'Encargado', empleado: 'Empleado' };
    c.replaceChildren(
      esDueno() && puedeEscribir() ? el('div', { class: 'barra-acciones' }, [el('button', { class: 'btn', on: () => hojaInvitar(() => pUsuarios(c)) }, [icono('mas', 20), 'Invitar persona'])]) : null,
      el('p', { class: 'ayuda', text: 'Encargado: todo menos usuarios. Empleado: vender, clientes y caja; ve el inventario pero no lo cambia.' }),
      el('div', { class: 'lista' }, (mi.data || []).map((m) => el('button', { class: 'renglon', on: () => hojaMiembro(m, () => pUsuarios(c)) }, [
        el('div', { class: 'info' }, [el('strong', { text: m.correo + (m.usuario_id === E.sesion.user.id ? ' (tú)' : '') }), el('span', { text: `${roles[m.rol]}${m.tiene_pin ? ' · con PIN' : ''}` })]),
        el('span', { class: 'chip ' + (m.activo ? 'ok' : 'mal'), text: m.activo ? 'Activo' : 'Sin acceso' })]))),
      (inv.data || []).length ? el('h2', { text: 'Invitaciones pendientes' }) : null,
      (inv.data || []).length ? el('div', { class: 'lista' }, inv.data.map((i) => el('div', { class: 'renglon' }, [
        el('div', { class: 'info' }, [el('strong', { text: i.correo }), el('span', { text: `${roles[i.rol]} · entra en app.knovagt.com/?n=${E.negocio.slug} con ese correo` })]),
        esDueno() ? el('button', { class: 'btn sec', style: 'height:40px', text: 'Cancelar', on: async () => { const { error } = await sb.from('invitaciones').delete().eq('id', i.id); if (error) return aviso(mensajeError(error)); pUsuarios(c); } }) : null]))) : null
    );
  }
  function hojaInvitar(listo) {
    const correo = el('input', { type: 'email', inputmode: 'email', placeholder: 'correo@ejemplo.com' });
    const rol = el('select', {}, [el('option', { value: 'empleado', text: 'Empleado' }), el('option', { value: 'encargado', text: 'Encargado' })]);
    const e = err(); const b = el('button', { class: 'btn acento ancho', text: 'Invitar' });
    b.addEventListener('click', async () => {
      b.disabled = true;
      const { error } = await sb.rpc('invitar_miembro', { p_correo: correo.value, p_rol: rol.value });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso('Invitación lista'); listo();
      const enlace = `https://app.knovagt.com/?n=${E.negocio.slug}`;
      navigator.share?.({ title: E.negocio.nombre, text: `Te invité a la app de ${E.negocio.nombre}. Entra con tu correo ${correo.value}:`, url: enlace }).catch(() => {});
    });
    const cerrar = hoja('Invitar persona', [el('p', { class: 'ayuda', text: 'Entra con su correo en la dirección de tu app y ya queda dentro de tu negocio.' }), el('label', { class: 'campo' }, ['Correo', correo]), el('label', { class: 'campo' }, ['Puesto', rol]), e, b]);
  }
  function hojaMiembro(m, listo) {
    const soyYo = m.usuario_id === E.sesion.user.id;
    const pin = el('input', { inputmode: 'numeric', maxlength: '4', pattern: '[0-9]*', placeholder: '4 números', autocomplete: 'off' });
    const e = err();
    const bPin = el('button', { class: 'btn ancho', text: 'Guardar PIN' });
    bPin.addEventListener('click', async () => {
      const { error } = await sb.rpc('poner_pin', { p_usuario: m.usuario_id, p_pin: pin.value });
      if (error) return mostrar(e, error);
      cerrar(); aviso('PIN guardado'); listo();
    });
    const partes = [el('p', { class: 'ayuda', text: 'El PIN sirve para cambiar de persona rápido en un teléfono compartido.' }), el('label', { class: 'campo' }, ['PIN', pin]), e, (soyYo || esDueno()) ? bPin : null];
    if (esDueno() && !soyYo && m.rol !== 'dueno') {
      const rol = el('select', {}, ['empleado', 'encargado'].map((r) => el('option', { value: r, text: r === 'empleado' ? 'Empleado' : 'Encargado', selected: r === m.rol })));
      const guardar = async (activo) => { const { error } = await sb.rpc('cambiar_miembro', { p_usuario: m.usuario_id, p_rol: rol.value, p_activo: activo }); if (error) return mostrar(e, error); cerrar(); aviso('Listo'); listo(); };
      partes.push(el('label', { class: 'campo' }, ['Puesto', rol]), el('button', { class: 'btn sec ancho', text: 'Guardar puesto', on: () => guardar(m.activo) }),
        el('button', { class: 'btn ' + (m.activo ? 'peligro' : 'acento') + ' ancho', text: m.activo ? 'Quitarle el acceso' : 'Devolverle el acceso', on: () => guardar(!m.activo) }));
    }
    const cerrar = hoja(m.correo, partes);
  }

  // ===================== Sucursales =====================
  async function pSucursales(c) {
    enCarga(c);
    const [{ data, error }, { data: perfil }] = await Promise.all([
      sb.from('sucursales').select('id,nombre,direccion,principal,activa').eq('activa', true).order('principal', { ascending: false }),
      sb.from('perfiles').select('sucursal_activa').eq('id', E.sesion.user.id).maybeSingle()
    ]);
    if (error) return falla(c, error);
    const actual = perfil?.sucursal_activa || data.find((s) => s.principal)?.id;
    c.replaceChildren(
      esDueno() && puedeEscribir() ? el('div', { class: 'barra-acciones' }, [el('button', { class: 'btn', on: () => hojaSucursal(() => pSucursales(c)) }, [icono('mas', 20), 'Nueva sucursal'])]) : null,
      el('p', { class: 'ayuda', text: 'Cada sucursal lleva su propio inventario y sus ventas. Toca una para trabajar con ella.' }),
      el('div', { class: 'lista' }, data.map((s) => el('button', { class: 'renglon', on: async () => {
        if (s.id === actual) return;
        const { error: e } = await sb.rpc('cambiar_sucursal', { p_sucursal: s.id });
        if (e) return aviso(mensajeError(e));
        E.cargado = {}; aviso(`Ahora trabajas en ${s.nombre}`); pSucursales(c.replaceChildren() || c);
      } }, [el('div', { class: 'info' }, [el('strong', { text: s.nombre + (s.principal ? ' · principal' : '') }), el('span', { text: s.direccion || 'Sin dirección' })]),
        s.id === actual ? el('span', { class: 'chip ok', text: 'Aquí estás' }) : el('span', { class: 'ayuda', text: 'Cambiar' })]))));
  }
  function hojaSucursal(listo) {
    const nombre = el('input', { placeholder: 'Ej. Zona 10' }), dir = el('input', { placeholder: 'Opcional' }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Crear sucursal' });
    b.addEventListener('click', async () => {
      if (nombre.value.trim().length < 2) return mostrar(e, { message: 'Escribe el nombre.' });
      b.disabled = true;
      const { error } = await sb.rpc('crear_sucursal', { p_nombre: nombre.value.trim(), p_direccion: dir.value.trim() || null });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso('Sucursal creada'); listo();
    });
    const cerrar = hoja('Nueva sucursal', [el('label', { class: 'campo' }, ['Nombre', nombre]), el('label', { class: 'campo' }, ['Dirección', dir]), e, b]);
  }

  // ===================== Códigos de barras =====================
  async function pCodigos(c) {
    enCarga(c);
    try { await cargarProductos(); } catch (e) { return falla(c, e); }
    const lista = el('div', { class: 'lista' });
    const pintar = () => {
      const ps = filtrar(E.productos, E.busca, ['nombre', 'sku', 'codigo_barras']);
      lista.replaceChildren(...ps.map((p) => el('div', { class: 'renglon' }, [
        el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: p.codigo_barras || p.sku || 'Sin código' })]),
        puedeEscribir() ? el('button', { class: 'btn sec', style: 'height:40px', on: () => escanear(async (cod) => {
          const { error } = await sb.from('productos').update({ codigo_barras: cod }).eq('id', p.id);
          if (error) return aviso(/duplicate|unique/i.test(error.message) ? 'Ese código ya es de otro producto' : mensajeError(error));
          p.codigo_barras = cod; aviso(`Código guardado en ${p.nombre}`); pintar();
        }) }, [icono('codigo', 18), p.codigo_barras ? 'Cambiar' : 'Asignar']) : null])));
      if (!ps.length) lista.append(vacio('Sin productos.'));
    };
    const { caja } = cajaBusca('Buscar producto', pintar);
    const sin = E.productos.filter((p) => !p.codigo_barras).length;
    c.replaceChildren(el('p', { class: 'ayuda', text: `Asigna el código a cada producto escaneándolo una vez. Luego en Vender tocas "Escanear" o usas un lector USB. ${sin} producto(s) sin código.` }),
      el('div', { class: 'barra-acciones' }, [caja]), lista);
    pintar();
  }

  // ===================== Mermas =====================
  async function pMermas(c) {
    enCarga(c);
    try { await cargarProductos(); } catch (e) { return falla(c, e); }
    const { data, error } = await sb.from('movimientos_inventario').select('producto_id,cantidad,nota,creado_en,costo_unitario').like('nota', 'Merma%').order('creado_en', { ascending: false }).limit(100);
    if (error) return falla(c, error);
    const nombre = (id) => E.productos.find((p) => p.id === id)?.nombre || 'Producto';
    const costo = (id) => Number(E.productos.find((p) => p.id === id)?.costo || 0);
    const mes = new Date(); mes.setDate(1); mes.setHours(0, 0, 0, 0);
    const delMes = data.filter((m) => new Date(m.creado_en) >= mes);
    c.replaceChildren(
      puedeEscribir() ? el('div', { class: 'barra-acciones' }, [el('button', { class: 'btn', on: () => hojaMerma(() => { E.cargado.productos = false; pMermas(c); }) }, [icono('mas', 20), 'Registrar merma'])]) : null,
      el('section', { class: 'cifras' }, [cifra('Mermas este mes', String(delMes.length)), cifra('Pérdida aprox.', q(delMes.reduce((t, m) => t + Math.abs(Number(m.cantidad)) * costo(m.producto_id), 0)))]),
      el('div', { class: 'lista' }, data.length ? data.map((m) => el('div', { class: 'renglon' }, [
        el('div', { class: 'info' }, [el('strong', { text: `${nombre(m.producto_id)} · ${fmtCant(Math.abs(m.cantidad))}` }), el('span', { text: `${m.nota.replace(/^Merma:\s*/, '')} · ${fechaCorta(m.creado_en)}` })]),
        el('span', { class: 'num', text: '-' + q(Math.abs(m.cantidad) * costo(m.producto_id)) })])) : vacio('Sin mermas registradas.')));
  }
  function hojaMerma(listo) {
    const prod = selProductos(), cant = num({ min: '0', step: '1', placeholder: 'Ej. 3' });
    const motivo = el('select', {}, ['Se venció', 'Se dañó', 'Se quemó', 'Se lo comió el personal', 'Robo', 'Otro'].map((m) => el('option', { value: m, text: m })));
    const e = err(), b = el('button', { class: 'btn acento ancho', text: 'Guardar merma' });
    b.addEventListener('click', async () => {
      const n = Number(cant.value || 0);
      if (!prod.value || !(n > 0)) return mostrar(e, { message: 'Elige el producto y la cantidad.' });
      b.disabled = true;
      const p = E.productos.find((x) => x.id === prod.value);
      const { error } = await sb.from('movimientos_inventario').insert({ producto_id: prod.value, tipo: 'salida', cantidad: -n, costo_unitario: p?.costo ?? null, nota: 'Merma: ' + motivo.value });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso('Merma registrada'); listo();
    });
    const cerrar = hoja('Registrar merma', [el('label', { class: 'campo' }, ['Producto', prod]), el('div', { class: 'fila2' }, [el('label', { class: 'campo' }, ['Cantidad', cant]), el('label', { class: 'campo' }, ['Motivo', motivo])]), e, b]);
  }

  // ===================== Conteo físico =====================
  async function pConteo(c) {
    enCarga(c);
    try { await cargarProductos(true); } catch (e) { return falla(c, e); }
    const contados = {};
    const lista = el('div', { class: 'lista' });
    const resumen = el('p', { class: 'ayuda' });
    const pintarResumen = () => { const ds = Object.entries(contados).filter(([id, v]) => v !== '' && Number(v) !== (E.stock[id] || 0)); resumen.textContent = ds.length ? `${ds.length} producto(s) con diferencia.` : 'Escribe lo que cuentas en el estante; solo se ajusta lo que no cuadra.'; };
    const pintar = () => {
      const ps = filtrar(E.productos.filter(K.seCuenta), E.busca, ['nombre', 'sku', 'codigo_barras']);
      lista.replaceChildren(...ps.map((p) => {
        const inp = num({ step: '1', min: '0', placeholder: fmtCant(E.stock[p.id]), value: contados[p.id] ?? '', style: 'width:96px;text-align:right', 'aria-label': 'Contado de ' + p.nombre });
        const d = el('small', { class: 'ayuda' });
        const marcar = () => { const v = inp.value; contados[p.id] = v; const dif = v === '' ? 0 : Number(v) - (E.stock[p.id] || 0); d.textContent = v === '' || !dif ? '' : (dif > 0 ? '+' : '') + fmtCant(dif); d.style.color = dif < 0 ? 'var(--peligro, #B42318)' : ''; pintarResumen(); };
        inp.addEventListener('input', marcar); marcar();
        return el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: `Sistema: ${fmtCant(E.stock[p.id])}` }), d]), inp]);
      }));
    };
    const { caja } = cajaBusca('Buscar producto', pintar);
    const e = err(), b = el('button', { class: 'btn acento ancho', text: 'Ajustar inventario' });
    b.addEventListener('click', async () => {
      const filas = Object.entries(contados).filter(([id, v]) => v !== '' && Number(v) !== (E.stock[id] || 0))
        .map(([id, v]) => ({ producto_id: id, tipo: 'ajuste', cantidad: Number(v) - (E.stock[id] || 0), nota: 'Conteo físico' }));
      if (!filas.length) return mostrar(e, { message: 'Nada que ajustar: todo cuadra.' });
      b.disabled = true;
      const { error } = await sb.from('movimientos_inventario').insert(filas);
      b.disabled = false; if (error) return mostrar(e, error);
      aviso(`Inventario ajustado (${filas.length})`); E.cargado.productos = false; pConteo(c.replaceChildren() || c);
    });
    c.replaceChildren(el('div', { class: 'barra-acciones' }, [caja]), resumen, lista, e, puedeEscribir() ? b : null);
    pintar(); pintarResumen();
  }

  // ===================== Calculadora de costos =====================
  async function pCostos(c) {
    enCarga(c);
    try { await cargarProductos(); } catch (e) { return falla(c, e); }
    const costo = num({ min: '0', placeholder: 'Q0.00' }), margen = num({ min: '0', max: '95', step: '1', value: '40' });
    const sugerido = el('p', { class: 'total-grande', style: 'font-size:26px' });
    const calc = () => { const co = Number(costo.value || 0), m = Math.min(95, Number(margen.value || 0)); sugerido.textContent = co ? `Véndelo a ${q(co / (1 - m / 100))}` : ''; };
    costo.addEventListener('input', calc); margen.addEventListener('input', calc);
    const lista = el('div', { class: 'lista' });
    const pintar = () => {
      const ps = filtrar(E.productos, E.busca, ['nombre', 'sku']);
      lista.replaceChildren(...ps.map((p) => {
        const co = Number(p.costo || 0), pr = Number(p.precio || 0), m = pr ? (pr - co) / pr * 100 : 0;
        return el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: `Costo ${q(co)} · precio ${q(pr)} · ganas ${q(pr - co)}` })]),
          el('span', { class: 'chip ' + (!co ? '' : m >= 30 ? 'ok' : m >= 10 ? 'alerta' : 'mal'), text: co ? Math.round(m) + '%' : 'sin costo' })]);
      }));
    };
    const { caja } = cajaBusca('Buscar producto', pintar);
    c.replaceChildren(el('section', { class: 'panel' }, [el('h2', { text: '¿A cuánto lo vendo?' }), el('div', { class: 'fila2' }, [el('label', { class: 'campo' }, ['Lo que te cuesta', costo]), el('label', { class: 'campo' }, ['Ganancia que quieres (%)', margen])]), sugerido]),
      el('h2', { text: 'Margen de tus productos' }), el('p', { class: 'ayuda', text: 'Verde: 30% o más. Amarillo: 10 a 30%. Rojo: menos de 10%. El costo se actualiza con tus compras y recetas.' }),
      el('div', { class: 'barra-acciones' }, [caja]), lista);
    pintar();
  }

  const G = 'Negocio', I = 'Inventario';
  return {
    caja:       { nombre: 'Corte de caja', icono: 'caja',       desc: 'Abre y cierra caja por turno', modulo: 'caja',       extra: true, grupo: G, pintar: pCaja },
    reportes:   { nombre: 'Reportes',      icono: 'reportes',   desc: 'Ventas, ganancia y lo que se acaba', modulo: 'reportes', extra: true, grupo: G, pintar: pReportes },
    usuarios:   { nombre: 'Usuarios',      icono: 'usuarios',   desc: 'Tu equipo y sus PIN', modulo: 'usuarios',             extra: true, grupo: G, pintar: pUsuarios },
    sucursales: { nombre: 'Sucursales',    icono: 'sucursales', desc: 'Más de un local', modulo: 'sucursales',               extra: true, grupo: G, pintar: pSucursales },
    codigos:    { nombre: 'Códigos',       icono: 'codigo',     desc: 'Vende escaneando', modulo: 'codigos',                 extra: true, grupo: I, pintar: pCodigos },
    mermas:     { nombre: 'Mermas',        icono: 'mermas',     desc: 'Lo que se pierde o se daña', modulo: 'mermas',        extra: true, grupo: I, pintar: pMermas },
    conteo:     { nombre: 'Conteo físico', icono: 'conteo',     desc: 'Cuenta tu inventario real', modulo: 'conteo',         extra: true, grupo: I, pintar: pConteo },
    costos:     { nombre: 'Costos',        icono: 'costos',     desc: 'Precio justo y margen', modulo: 'costos',             extra: true, grupo: I, pintar: pCostos }
  };
}
