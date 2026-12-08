// KNOVA · Módulos (tanda 4): créditos y apartados, gastos, cuentas por pagar, citas,
// pedido sugerido, asistencia y comisiones, metas de venta, descuentos y garantías.
// Tablas en caja_extras_v4_7.sql.

const hoyLocal = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' });
const masDias = (n, base) => { const d = base ? new Date(base + 'T12:00:00') : new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' }); };
const diasHasta = (f) => Math.round((new Date(f + 'T12:00:00') - new Date(hoyLocal() + 'T12:00:00')) / 864e5);
const dia = (d) => d ? new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('es-GT', { day: 'numeric', month: 'short' }) : '—';
const hora = (d) => new Date(d).toLocaleTimeString('es-GT', { hour: 'numeric', minute: '2-digit' });
const inicioMes = (f = hoyLocal()) => f.slice(0, 8) + '01';
const telWa = (t) => { const d = String(t || '').replace(/\D/g, ''); return d ? (d.length === 8 ? '502' + d : d) : null; };

export function modulosNuevos(K) {
  const { sb, E, el, q, hoja, aviso, mensajeError, icono, ICONOS, enCarga, falla, cargarClientes, cargarProductos, puedeEscribir, cifra, fmtCant } = K;
  Object.assign(ICONOS, {
    por_cobrar: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
    gastos: 'M3 6h18v12H3zM3 10h18M16 15h2',
    por_pagar: 'M8 2v4M16 2v4M3 8h18M5 4h14v17H5zM9 14l2 2 4-4',
    citas: 'M8 2v4M16 2v4M3 8h18M5 4h14v17H5zM12 12v4l2 1',
    reabastecer: 'M3 3h2l2 12h11l2-8H6M9 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01M14 3v6M11 6l3 3 3-3',
    asistencia: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
    metas: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 12h.01',
    descuentos: 'M19 5L5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
    garantias: 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM9 12l2 2 4-4'
  });
  const vacio = (t) => el('div', { class: 'vacio', text: t });
  const poner = (c, ...hijos) => c.replaceChildren(...hijos.filter(Boolean));
  const err = () => el('p', { class: 'error', hidden: true });
  const mostrar = (p, e) => { p.textContent = mensajeError(e); p.hidden = false; };
  const num = (attrs = {}) => el('input', { type: 'number', inputmode: 'decimal', step: '0.01', min: '0', ...attrs });
  const campo = (t, i) => el('label', { class: 'campo' }, [t, i]);
  const boton = (t, on) => el('div', { class: 'barra-acciones' }, [el('button', { class: 'btn', on }, [icono('mas', 20), t])]);
  const chico = (texto, on, extra = {}) => el('button', { class: 'btn sec', style: 'height:40px', text: texto, on, ...extra });
  const selCliente = () => el('select', {}, [el('option', { value: '', text: 'Sin cliente / escribir nombre' }), ...E.clientes.map((x) => el('option', { value: x.id, text: x.nombre }))]);
  const pestanas = (opciones, actual, alElegir) => el('div', { class: 'filtros' }, opciones.map(([k, t]) => el('button', { 'aria-pressed': String(actual === k), on: () => alElegir(k), text: t })));
  const esJefe = () => ['dueno', 'encargado'].includes(E.rol);
  const guardarAjustes = async (parte) => {
    const ajustes = { ...(E.negocio.ajustes || {}), ...parte };
    const { error } = await sb.rpc('actualizar_personalizacion', { p_tema: null, p_textos: null, p_ajustes: ajustes });
    if (!error) E.negocio.ajustes = ajustes;
    return error;
  };
  const nombreCliente = (id, alterno) => E.clientes.find((x) => x.id === id)?.nombre || alterno || 'Sin cliente';
  const waLink = (tel, texto) => { const t = telWa(tel); return t ? `https://wa.me/${t}?text=${encodeURIComponent(texto)}` : null; };
  const botonWa = (href) => href ? el('a', { class: 'btn sec', style: 'height:40px', href, target: '_blank', rel: 'noopener', 'aria-label': 'Mandar por WhatsApp' }, icono('whatsapp', 18)) : null;

  // ===================== Créditos y apartados =====================
  async function pPorCobrar(c, filtro = 'deben') {
    enCarga(c);
    try { await cargarClientes(); } catch (e) { return falla(c, e); }
    const { data, error } = await sb.from('v_saldos').select('venta_id,folio,tipo,estado,cliente_id,total,pagado,saldo').or('saldo.gt.0,and(tipo.eq.pedido,estado.neq.entregado)').order('folio', { ascending: false }).limit(500);
    if (error) return falla(c, error);
    const recargar = (f = filtro) => pPorCobrar(c.replaceChildren() || c, f);
    const deben = data.filter((v) => Number(v.saldo) > 0), entregar = data.filter((v) => v.tipo === 'pedido' && Number(v.saldo) <= 0);
    const lista = filtro === 'deben' ? deben : entregar;
    const total = deben.reduce((s, v) => s + Number(v.saldo), 0), clientes = new Set(deben.map((v) => v.cliente_id)).size;
    poner(c, 
      el('section', { class: 'cifras' }, [cifra('Te deben', q(total)), cifra('Clientes', String(clientes)), cifra('Apartados por entregar', String(entregar.length))]),
      el('p', { class: 'ayuda' }, 'Para fiar o apartar: en Vender, al cobrar elige "Al crédito" o "Apartado" y escoge al cliente.'),
      pestanas([['deben', `Deben (${deben.length})`], ['entregar', `Listos para entregar (${entregar.length})`]], filtro, recargar),
      el('div', { class: 'lista' }, lista.length ? lista.map((v) => {
        const x = E.clientes.find((y) => y.id === v.cliente_id), saldo = Number(v.saldo);
        const msg = `Hola ${x?.nombre || ''}, te recordamos tu saldo de ${q(saldo)} en ${E.negocio.nombre} (${v.tipo === 'pedido' ? 'apartado' : 'compra'} #${v.folio}). ¡Gracias!`;
        return el('div', { class: 'renglon' }, [
          el('div', { class: 'info' }, [el('strong', { text: x?.nombre || 'Sin cliente' }),
            el('span', { text: `${v.tipo === 'pedido' ? 'Apartado' : 'Crédito'} #${v.folio} · total ${q(v.total)} · abonado ${q(v.pagado)}` })]),
          saldo > 0 ? el('span', { class: 'chip alerta', text: q(saldo) }) : el('span', { class: 'chip ok', text: 'Pagado' }),
          saldo > 0 ? botonWa(waLink(x?.telefono, msg)) : null,
          saldo > 0 && puedeEscribir() ? chico('Abonar', () => hojaAbono(v, () => recargar())) : null,
          saldo <= 0 && puedeEscribir() ? chico('Entregar', async () => { const { error: e } = await sb.rpc('entregar_apartado', { p_venta: v.venta_id }); if (e) return aviso(mensajeError(e)); aviso('Entregado'); recargar(); }) : null
        ]);
      }) : vacio(filtro === 'deben' ? 'Nadie te debe. 🎉' : 'No hay apartados listos para entregar.')));
  }
  function hojaAbono(v, listo) {
    let metodo = 'efectivo';
    const monto = num({ value: String(Number(v.saldo).toFixed(2)) }), e = err();
    const metodos = el('div', { class: 'metodos' });
    const pintarM = () => metodos.replaceChildren(...[['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta'], ['transferencia', 'Transferencia']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(metodo === k), on: () => { metodo = k; pintarM(); } }, t)));
    pintarM();
    const b = el('button', { class: 'btn acento ancho', text: 'Guardar abono' });
    b.addEventListener('click', async () => {
      const m = Number(monto.value);
      if (!(m > 0)) return mostrar(e, { message: 'Escribe cuánto abona.' });
      b.disabled = true;
      const { error } = await sb.rpc('agregar_pago', { p_venta: v.venta_id, p_monto: m, p_metodo: metodo });
      b.disabled = false;
      if (error) return mostrar(e, error);
      cerrar(); aviso(m >= Number(v.saldo) ? 'Pagado completo' : `Abono guardado. Le quedan ${q(Number(v.saldo) - m)}`); listo();
    });
    const cerrar = hoja(`Abono a #${v.folio}`, [el('p', { class: 'ayuda', text: `Debe ${q(v.saldo)}` }), campo('Cuánto abona', monto), metodos, e, b]);
  }

  // ===================== Gastos y caja chica =====================
  const CATEGORIAS = ['Compras', 'Servicios (luz, agua, internet)', 'Sueldos', 'Renta', 'Transporte', 'Mantenimiento', 'Publicidad', 'Otros'];
  async function pGastos(c) {
    enCarga(c);
    const desde = inicioMes();
    const { data, error } = await sb.from('gastos').select('id,fecha,categoria,concepto,monto,metodo').gte('fecha', desde).order('fecha', { ascending: false }).order('creado_en', { ascending: false }).limit(500);
    if (error) return falla(c, error);
    const recargar = () => pGastos(c.replaceChildren() || c);
    const hoy = data.filter((g) => g.fecha === hoyLocal()).reduce((s, g) => s + Number(g.monto), 0);
    const mes = data.reduce((s, g) => s + Number(g.monto), 0);
    const porCat = {}; data.forEach((g) => { porCat[g.categoria] = (porCat[g.categoria] || 0) + Number(g.monto); });
    poner(c, puedeEscribir() ? boton('Anotar gasto', () => hojaGasto(recargar)) : null,
      el('section', { class: 'cifras' }, [cifra('Hoy', q(hoy)), cifra('Este mes', q(mes))]),
      Object.keys(porCat).length ? el('div', { class: 'chips', style: 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px' },
        Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => el('span', { class: 'chip', text: `${k}: ${q(v)}` }))) : null,
      el('div', { class: 'lista' }, data.length ? data.map((g) => el('div', { class: 'renglon' }, [
        el('div', { class: 'info' }, [el('strong', { text: g.concepto }), el('span', { text: `${dia(g.fecha)} · ${g.categoria} · ${g.metodo}` })]),
        el('strong', { text: q(g.monto) }),
        esJefe() ? chico('Borrar', async () => { if (!confirm('¿Borrar este gasto?')) return; const { error: e } = await sb.from('gastos').delete().eq('id', g.id); if (e) return aviso(mensajeError(e)); recargar(); }) : null
      ])) : vacio('Sin gastos este mes. Anota lo que sale de caja para saber tu ganancia real.')));
  }
  function hojaGasto(listo) {
    const concepto = el('input', { placeholder: 'Ej. Bolsas, gas, pasaje' }), monto = num(), e = err();
    const cat = el('select', {}, CATEGORIAS.map((x) => el('option', { value: x, text: x })));
    const metodo = el('select', {}, [['efectivo', 'Efectivo (de caja)'], ['tarjeta', 'Tarjeta'], ['transferencia', 'Transferencia']].map(([v, t]) => el('option', { value: v, text: t })));
    const fecha = el('input', { type: 'date', value: hoyLocal() });
    const b = el('button', { class: 'btn acento ancho', text: 'Guardar gasto' });
    b.addEventListener('click', async () => {
      if (concepto.value.trim().length < 2) return mostrar(e, { message: 'Escribe en qué se gastó.' });
      if (!(Number(monto.value) > 0)) return mostrar(e, { message: 'Escribe el monto.' });
      const { error } = await sb.from('gastos').insert({ concepto: concepto.value.trim(), monto: Number(monto.value), categoria: cat.value, metodo: metodo.value, fecha: fecha.value || hoyLocal() });
      if (error) return mostrar(e, error);
      cerrar(); aviso('Gasto guardado'); listo();
    });
    const cerrar = hoja('Anotar gasto', [campo('En qué', concepto), campo('Cuánto', monto), campo('Tipo de gasto', cat), campo('Cómo se pagó', metodo), campo('Fecha', fecha), e, b]);
  }

  // ===================== Cuentas por pagar =====================
  async function pPorPagar(c, verPagadas = false) {
    enCarga(c);
    let qy = sb.from('cuentas_pagar').select('id,proveedor,concepto,monto,vence,pagado_en').order('vence', { ascending: true, nullsFirst: false }).limit(300);
    qy = verPagadas ? qy.not('pagado_en', 'is', null) : qy.is('pagado_en', null);
    const { data, error } = await qy;
    if (error) return falla(c, error);
    const recargar = (v = verPagadas) => pPorPagar(c.replaceChildren() || c, v);
    const total = data.reduce((s, x) => s + Number(x.monto), 0), vencidas = data.filter((x) => x.vence && diasHasta(x.vence) < 0).length;
    poner(c, puedeEscribir() ? boton('Nueva cuenta', () => hojaPorPagar(recargar)) : null,
      verPagadas ? null : el('section', { class: 'cifras' }, [cifra('Debes', q(total)), cifra('Vencidas', String(vencidas))]),
      pestanas([['no', 'Por pagar'], ['si', 'Pagadas']], verPagadas ? 'si' : 'no', (k) => recargar(k === 'si')),
      el('div', { class: 'lista' }, data.length ? data.map((x) => {
        const d = x.vence ? diasHasta(x.vence) : null;
        return el('div', { class: 'renglon' }, [
          el('div', { class: 'info' }, [el('strong', { text: x.proveedor }), el('span', { text: `${x.concepto || 'Sin detalle'} · ${q(x.monto)}` })]),
          verPagadas ? el('span', { class: 'chip ok', text: 'Pagada ' + dia(x.pagado_en) })
            : x.vence ? el('span', { class: 'chip ' + (d < 0 ? 'mal' : d <= 3 ? 'alerta' : ''), text: d === 0 ? 'Vence hoy' : d < 0 ? `Vencida ${-d} d` : 'Vence ' + dia(x.vence) }) : null,
          !verPagadas && puedeEscribir() ? chico('Pagada', async () => { const { error: e } = await sb.from('cuentas_pagar').update({ pagado_en: new Date().toISOString() }).eq('id', x.id); if (e) return aviso(mensajeError(e)); aviso('Marcada como pagada'); recargar(); }) : null
        ]);
      }) : vacio(verPagadas ? 'Aún no has pagado ninguna.' : 'No debes nada. Anota lo que compras al crédito para no olvidar cuándo vence.')));
  }
  function hojaPorPagar(listo) {
    const prov = el('input', { placeholder: 'Ej. Distribuidora El Pino' }), concepto = el('input', { placeholder: 'Ej. Factura 1234' }), monto = num(), vence = el('input', { type: 'date', value: masDias(15) }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Guardar' });
    b.addEventListener('click', async () => {
      if (prov.value.trim().length < 2) return mostrar(e, { message: 'Escribe a quién le debes.' });
      if (!(Number(monto.value) > 0)) return mostrar(e, { message: 'Escribe el monto.' });
      const { error } = await sb.from('cuentas_pagar').insert({ proveedor: prov.value.trim(), concepto: concepto.value.trim() || null, monto: Number(monto.value), vence: vence.value || null });
      if (error) return mostrar(e, error);
      cerrar(); aviso('Cuenta guardada'); listo();
    });
    const cerrar = hoja('Nueva cuenta por pagar', [campo('A quién', prov), campo('Detalle', concepto), campo('Monto', monto), campo('Vence', vence), e, b]);
  }

  // ===================== Agenda de citas =====================
  const ESTADO_CITA = { agendada: ['Agendada', ''], confirmada: ['Confirmada', 'ok'], atendida: ['Atendida', 'ok'], cancelada: ['Cancelada', 'mal'], no_vino: ['No vino', 'mal'] };
  async function pCitas(c, fecha = hoyLocal()) {
    enCarga(c);
    try { await cargarClientes(); } catch (e) { return falla(c, e); }
    const desde = new Date(fecha + 'T00:00:00-06:00').toISOString(), hasta = new Date(fecha + 'T23:59:59-06:00').toISOString();
    const { data, error } = await sb.from('citas').select('id,cliente_id,cliente_nombre,telefono,servicio,inicio,minutos,estado,nota').gte('inicio', desde).lte('inicio', hasta).order('inicio');
    if (error) return falla(c, error);
    const recargar = (f = fecha) => pCitas(c.replaceChildren() || c, f);
    const elegir = el('input', { type: 'date', value: fecha, 'aria-label': 'Día' });
    elegir.addEventListener('change', () => recargar(elegir.value || hoyLocal()));
    const activas = data.filter((x) => !['cancelada', 'no_vino'].includes(x.estado));
    const cambiar = async (x, estado) => { const { error: e } = await sb.from('citas').update({ estado }).eq('id', x.id); if (e) return aviso(mensajeError(e)); recargar(); };
    poner(c, puedeEscribir() ? boton('Nueva cita', () => hojaCita(fecha, recargar)) : null,
      el('div', { class: 'filtros' }, [
        ...[[hoyLocal(), 'Hoy'], [masDias(1), 'Mañana']].map(([f, t]) => el('button', { 'aria-pressed': String(fecha === f), on: () => recargar(f), text: t })),
        el('label', { class: 'campo', style: 'margin:0' }, [elegir])]),
      el('section', { class: 'cifras' }, [cifra('Citas', String(activas.length)), cifra('Atendidas', String(data.filter((x) => x.estado === 'atendida').length))]),
      el('div', { class: 'lista' }, data.length ? data.map((x) => {
        const quien = nombreCliente(x.cliente_id, x.cliente_nombre), tel = x.telefono || E.clientes.find((y) => y.id === x.cliente_id)?.telefono;
        const [et, cl] = ESTADO_CITA[x.estado] || [x.estado, ''];
        const msg = `Hola ${quien}, te recordamos tu cita de ${x.servicio} el ${dia(x.inicio)} a las ${hora(x.inicio)} en ${E.negocio.nombre}. ¿Nos confirmas?`;
        return el('div', { class: 'renglon', style: 'flex-wrap:wrap' }, [
          el('strong', { style: 'min-width:64px', text: hora(x.inicio) }),
          el('div', { class: 'info' }, [el('strong', { text: quien }), el('span', { text: `${x.servicio} · ${x.minutos} min${x.nota ? ' · ' + x.nota : ''}` })]),
          el('span', { class: 'chip ' + cl, text: et }),
          botonWa(waLink(tel, msg)),
          puedeEscribir() && x.estado === 'agendada' ? chico('Confirmó', () => cambiar(x, 'confirmada')) : null,
          puedeEscribir() && ['agendada', 'confirmada'].includes(x.estado) ? chico('Atendida', () => cambiar(x, 'atendida')) : null,
          puedeEscribir() && ['agendada', 'confirmada'].includes(x.estado) ? chico('No vino', () => cambiar(x, 'no_vino')) : null,
          puedeEscribir() && ['agendada', 'confirmada'].includes(x.estado) ? chico('Cancelar', () => cambiar(x, 'cancelada')) : null
        ]);
      }) : vacio('No hay citas este día.')));
  }
  function hojaCita(fecha, listo) {
    const cli = selCliente(), nombre = el('input', { placeholder: 'Nombre (si no está en tus clientes)' }), tel = el('input', { type: 'tel', inputmode: 'tel', placeholder: 'Teléfono (opcional)' });
    const servicio = el('input', { placeholder: 'Ej. Corte y tinte', list: 'servicios-cita' });
    const sugeridos = el('datalist', { id: 'servicios-cita' }, (E.negocio.ajustes?.citas?.servicios || []).map((x) => el('option', { value: x })));
    const f = el('input', { type: 'date', value: fecha }), h = el('input', { type: 'time', value: '09:00', step: '900' });
    const minutos = el('select', {}, [15, 30, 45, 60, 90, 120, 180].map((m) => el('option', { value: String(m), text: m < 60 ? `${m} min` : `${m / 60} h`, ...(m === 60 ? { selected: '' } : {}) })));
    const nota = el('input', { placeholder: 'Nota (opcional)' }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Agendar' });
    b.addEventListener('click', async () => {
      if (!cli.value && nombre.value.trim().length < 2) return mostrar(e, { message: 'Elige el cliente o escribe su nombre.' });
      if (servicio.value.trim().length < 2) return mostrar(e, { message: 'Escribe el servicio.' });
      const inicio = new Date(`${f.value}T${h.value || '09:00'}:00-06:00`);
      const { data: choque } = await sb.from('citas').select('id').in('estado', ['agendada', 'confirmada'])
        .lt('inicio', new Date(inicio.getTime() + Number(minutos.value) * 60000).toISOString()).gte('inicio', new Date(inicio.getTime() - 3 * 3600000).toISOString());
      if (choque?.length && !confirm('Ya hay una cita cerca de esa hora. ¿Agendar de todos modos?')) return;
      const { error } = await sb.from('citas').insert({ cliente_id: cli.value || null, cliente_nombre: cli.value ? null : nombre.value.trim(), telefono: tel.value.trim() || null,
        servicio: servicio.value.trim(), inicio: inicio.toISOString(), minutos: Number(minutos.value), nota: nota.value.trim() || null });
      if (error) return mostrar(e, error);
      const lista = [...new Set([servicio.value.trim(), ...(E.negocio.ajustes?.citas?.servicios || [])])].slice(0, 30);
      if (esJefe()) guardarAjustes({ citas: { ...(E.negocio.ajustes?.citas || {}), servicios: lista } }).catch(() => {});
      cerrar(); aviso('Cita agendada'); listo(f.value);
    });
    const cerrar = hoja('Nueva cita', [campo('Cliente', cli), nombre, tel, campo('Servicio', servicio), sugeridos, campo('Día', f), campo('Hora', h), campo('Duración', minutos), campo('Nota', nota), e, b]);
  }

  // ===================== Pedido sugerido =====================
  async function pReabastecer(c) {
    enCarga(c);
    try { await cargarProductos(); } catch (e) { return falla(c, e); }
    const bajos = E.productos.filter(K.seCuenta).map((p) => ({ p, hay: Number(E.stock[p.id] || 0), min: Number(p.stock_minimo || 0) }))
      .filter((x) => x.hay <= x.min || x.hay <= 0)
      .map((x) => ({ ...x, pedir: Math.max(Math.ceil((x.min || 1) * 2 - x.hay), 1) }))
      .sort((a, b) => (a.hay - a.min) - (b.hay - b.min));
    const cant = {};
    const filas = bajos.map((x) => {
      const inp = num({ value: String(x.pedir), step: '1', style: 'width:84px', 'aria-label': 'Cantidad a pedir de ' + x.p.nombre });
      cant[x.p.id] = inp;
      return el('div', { class: 'renglon' }, [
        el('div', { class: 'info' }, [el('strong', { text: x.p.nombre }), el('span', { text: `Hay ${fmtCant(x.hay)} · mínimo ${fmtCant(x.min)}` })]),
        el('span', { class: 'chip ' + (x.hay <= 0 ? 'mal' : 'alerta'), text: x.hay <= 0 ? 'Agotado' : 'Bajo' }), inp]);
    });
    const tel = el('input', { type: 'tel', inputmode: 'tel', placeholder: 'WhatsApp del proveedor (opcional)', value: E.negocio.ajustes?.reabastecer?.telefono || '' });
    const textoPedido = () => `Hola, le hago un pedido para ${E.negocio.nombre}:\n` + bajos.filter((x) => Number(cant[x.p.id].value) > 0).map((x) => `• ${cant[x.p.id].value} ${x.p.unidad && x.p.unidad !== 'unidad' ? x.p.unidad + ' de ' : ''}${x.p.nombre}`).join('\n') + '\nGracias.';
    const mandar = el('button', { class: 'btn acento ancho', text: 'Mandar pedido por WhatsApp' });
    mandar.addEventListener('click', () => {
      const t = telWa(tel.value);
      if (esJefe() && tel.value) guardarAjustes({ reabastecer: { telefono: tel.value.trim() } }).catch(() => {});
      window.open(t ? `https://wa.me/${t}?text=${encodeURIComponent(textoPedido())}` : `https://wa.me/?text=${encodeURIComponent(textoPedido())}`, '_blank', 'noopener');
    });
    const copiar = el('button', { class: 'btn sec ancho', text: 'Copiar lista', on: async () => { try { await navigator.clipboard.writeText(textoPedido()); aviso('Lista copiada'); } catch { aviso('No se pudo copiar'); } } });
    poner(c, 
      el('section', { class: 'cifras' }, [cifra('Por pedir', String(bajos.length)), cifra('Agotados', String(bajos.filter((x) => x.hay <= 0).length))]),
      el('p', { class: 'ayuda', text: 'Aparece lo que está en su mínimo o menos. Sugerimos pedir hasta el doble del mínimo; cambia la cantidad si quieres. El mínimo de cada producto se pone en Productos.' }),
      el('div', { class: 'lista' }, filas.length ? filas : [vacio('Todo tiene suficiente existencia. 👌')]),
      bajos.length ? el('div', { class: 'lista', style: 'margin-top:14px' }, [campo('Proveedor', tel), mandar, copiar]) : null);
  }

  // ===================== Asistencia y comisiones =====================
  async function pAsistencia(c, rango = 'semana') {
    enCarga(c);
    const uid = E.sesion?.user?.id;
    const { data: mias, error } = await sb.from('asistencias').select('id,entrada,salida').eq('usuario_id', uid).order('entrada', { ascending: false }).limit(10);
    if (error) return falla(c, error);
    const recargar = (r = rango) => pAsistencia(c.replaceChildren() || c, r);
    const abierta = mias.find((a) => !a.salida);
    const marcar = el('button', { class: 'btn acento ancho', style: 'height:64px;font-size:18px', text: abierta ? `Marcar salida (entraste ${hora(abierta.entrada)})` : 'Marcar entrada' });
    marcar.addEventListener('click', async () => {
      marcar.disabled = true;
      const { error: e } = abierta ? await sb.from('asistencias').update({ salida: new Date().toISOString() }).eq('id', abierta.id) : await sb.from('asistencias').insert({});
      marcar.disabled = false;
      if (e) return aviso(mensajeError(e));
      aviso(abierta ? 'Salida marcada. ¡Buen descanso!' : 'Entrada marcada. ¡Buen turno!'); recargar();
    });
    const partes = [marcar, el('h3', { text: 'Tus últimas marcas' }),
      el('div', { class: 'lista' }, mias.length ? mias.map((a) => el('div', { class: 'renglon' }, [
        el('div', { class: 'info' }, [el('strong', { text: dia(a.entrada) }), el('span', { text: `Entrada ${hora(a.entrada)} · ${a.salida ? 'Salida ' + hora(a.salida) : 'Aún adentro'}` })]),
        a.salida ? el('span', { class: 'chip', text: ((new Date(a.salida) - new Date(a.entrada)) / 36e5).toFixed(1) + ' h' }) : null])) : vacio('Aún no has marcado.'))];
    if (esJefe()) {
      const desde = rango === 'hoy' ? hoyLocal() : rango === 'semana' ? masDias(-6) : inicioMes();
      const { data: eq, error: e2 } = await sb.rpc('resumen_equipo', { p_desde: desde, p_hasta: hoyLocal() });
      const pct = Number(E.negocio.ajustes?.comisiones?.porcentaje || 0);
      const inPct = num({ value: String(pct), step: '0.5', style: 'width:90px', 'aria-label': 'Porcentaje de comisión' });
      inPct.addEventListener('change', async () => { const e = await guardarAjustes({ comisiones: { porcentaje: Number(inPct.value) || 0 } }); if (e) return aviso(mensajeError(e)); aviso('Comisión guardada'); recargar(); });
      partes.push(el('h3', { text: 'Tu equipo' }),
        pestanas([['hoy', 'Hoy'], ['semana', '7 días'], ['mes', 'Este mes']], rango, recargar),
        el('label', { class: 'campo' }, ['Comisión sobre lo vendido (%)', inPct]),
        e2 ? el('p', { class: 'error', text: mensajeError(e2) }) : el('div', { class: 'lista' }, (eq || []).map((p) => el('div', { class: 'renglon' }, [
          el('div', { class: 'info' }, [el('strong', { text: p.nombre || 'Sin nombre' }), el('span', { text: `${p.ventas} ventas · ${q(p.total)} · ${p.horas} h` })]),
          pct ? el('span', { class: 'chip ok', text: 'Comisión ' + q(Number(p.total) * pct / 100) }) : null]))));
    }
    poner(c, ...partes);
  }

  // ===================== Metas de venta =====================
  async function pMetas(c) {
    enCarga(c);
    const desde6 = masDias(0, inicioMes()).slice(0, 8) + '01';
    const d0 = new Date(desde6 + 'T12:00:00'); d0.setMonth(d0.getMonth() - 5);
    const inicio6 = d0.toLocaleDateString('en-CA').slice(0, 8) + '01';
    const [{ data: metas, error }, { data: dias, error: e2 }] = await Promise.all([
      sb.from('metas').select('mes,monto').gte('mes', inicio6).order('mes', { ascending: false }),
      sb.from('v_ventas_por_dia').select('dia,total').gte('dia', inicio6)
    ]);
    if (error || e2) return falla(c, error || e2);
    const recargar = () => pMetas(c.replaceChildren() || c);
    const porMes = {}; (dias || []).forEach((d) => { const m = String(d.dia).slice(0, 8) + '01'; porMes[m] = (porMes[m] || 0) + Number(d.total); });
    const mes = inicioMes(), meta = metas.find((m) => m.mes === mes), vendido = porMes[mes] || 0;
    const fin = new Date(mes + 'T12:00:00'); fin.setMonth(fin.getMonth() + 1); fin.setDate(0);
    const quedan = Math.max(1, fin.getDate() - Number(hoyLocal().slice(8)) + 1);
    const pct = meta ? Math.min(100, Math.round(vendido / Number(meta.monto) * 100)) : 0;
    const faltan = meta ? Math.max(0, Number(meta.monto) - vendido) : 0;
    const nombreMes = (m) => new Date(m + 'T12:00:00').toLocaleDateString('es-GT', { month: 'long', year: 'numeric' });
    poner(c, 
      esJefe() ? boton(meta ? 'Cambiar meta del mes' : 'Poner meta del mes', () => hojaMeta(mes, meta?.monto, recargar)) : null,
      meta ? el('section', { class: 'tarjeta-meta' }, [
        el('p', { class: 'ayuda', text: nombreMes(mes) }),
        el('p', { class: 'total-grande', text: `${pct}%` }),
        el('div', { class: 'meta-barra', style: `--p:${pct}%`, role: 'progressbar', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [el('i')]),
        el('section', { class: 'cifras' }, [cifra('Vendido', q(vendido)), cifra('Meta', q(meta.monto)), cifra(faltan ? 'Por día para llegar' : 'Meta cumplida', faltan ? q(faltan / quedan) : '🎉')])
      ]) : vacio('Pon una meta para este mes y te decimos cuánto vender cada día para llegar.'),
      metas.filter((m) => m.mes !== mes).length ? el('h3', { text: 'Meses anteriores' }) : null,
      el('div', { class: 'lista' }, metas.filter((m) => m.mes !== mes).map((m) => {
        const v = porMes[m.mes] || 0, ok = v >= Number(m.monto);
        return el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: nombreMes(m.mes) }), el('span', { text: `${q(v)} de ${q(m.monto)}` })]),
          el('span', { class: 'chip ' + (ok ? 'ok' : 'mal'), text: ok ? 'Cumplida' : Math.round(v / Number(m.monto) * 100) + '%' })]);
      })));
  }
  function hojaMeta(mes, actual, listo) {
    const monto = num({ value: actual ? String(actual) : '' }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Guardar meta' });
    b.addEventListener('click', async () => {
      if (!(Number(monto.value) > 0)) return mostrar(e, { message: 'Escribe la meta en quetzales.' });
      const { error } = await sb.from('metas').upsert({ mes, monto: Number(monto.value) }, { onConflict: 'negocio_id,mes' });
      if (error) return mostrar(e, error);
      cerrar(); aviso('Meta guardada'); listo();
    });
    const cerrar = hoja('Meta del mes', [campo('¿Cuánto quieres vender este mes?', monto), e, b]);
  }

  // ===================== Descuentos y promociones =====================
  function pDescuentos(c) {
    const promos = [...(E.negocio.ajustes?.descuentos?.promos || [{ nombre: '10% cliente frecuente', tipo: 'pct', valor: 10 }])];
    const pintar = () => poner(c, 
      el('p', { class: 'ayuda', text: 'Tus promociones aparecen como botones al cobrar en Vender. También puedes poner un descuento libre en cada venta.' }),
      el('div', { class: 'lista' }, promos.length ? promos.map((p, i) => el('div', { class: 'renglon' }, [
        el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: p.tipo === 'pct' ? `${p.valor}% de descuento` : `${q(p.valor)} menos` })]),
        esJefe() ? chico('Quitar', async () => { promos.splice(i, 1); const e = await guardarAjustes({ descuentos: { promos } }); if (e) return aviso(mensajeError(e)); pintar(); }) : null
      ])) : vacio('Sin promociones guardadas.')),
      esJefe() ? boton('Nueva promoción', () => hojaPromo(async (p) => { promos.push(p); const e = await guardarAjustes({ descuentos: { promos } }); if (e) return aviso(mensajeError(e)); aviso('Promoción guardada'); pintar(); })) : null);
    pintar();
  }
  function hojaPromo(alGuardar) {
    const nombre = el('input', { placeholder: 'Ej. Martes de 2x1, Mayoreo' }), valor = num(), e = err();
    const tipo = el('select', {}, [el('option', { value: 'pct', text: 'Porcentaje (%)' }), el('option', { value: 'monto', text: 'Monto fijo (Q)' })]);
    const b = el('button', { class: 'btn acento ancho', text: 'Guardar' });
    b.addEventListener('click', () => {
      if (nombre.value.trim().length < 2) return mostrar(e, { message: 'Ponle nombre a la promoción.' });
      const v = Number(valor.value);
      if (!(v > 0) || (tipo.value === 'pct' && v > 100)) return mostrar(e, { message: 'Revisa el valor del descuento.' });
      cerrar(); alGuardar({ nombre: nombre.value.trim(), tipo: tipo.value, valor: v });
    });
    const cerrar = hoja('Nueva promoción', [campo('Nombre', nombre), campo('Tipo', tipo), campo('Valor', valor), e, b]);
  }

  // ===================== Garantías =====================
  async function pGarantias(c, filtro = 'vigente') {
    enCarga(c);
    try { await cargarClientes(); } catch (e) { return falla(c, e); }
    let qy = sb.from('garantias').select('id,cliente_id,cliente_nombre,producto,venta_folio,inicio,vence,estado,nota').order('vence').limit(400);
    if (filtro !== 'todas') qy = qy.eq('estado', filtro);
    const { data, error } = await qy;
    if (error) return falla(c, error);
    const recargar = (f = filtro) => pGarantias(c.replaceChildren() || c, f);
    const cambiar = async (x, estado) => { const { error: e } = await sb.from('garantias').update({ estado }).eq('id', x.id); if (e) return aviso(mensajeError(e)); recargar(); };
    poner(c, puedeEscribir() ? boton('Nueva garantía', () => hojaGarantia(recargar)) : null,
      pestanas([['vigente', 'Vigentes'], ['reclamada', 'Reclamadas'], ['cerrada', 'Cerradas'], ['todas', 'Todas']], filtro, recargar),
      el('div', { class: 'lista' }, data.length ? data.map((x) => {
        const d = diasHasta(x.vence), vencida = x.estado === 'vigente' && d < 0;
        return el('div', { class: 'renglon', style: 'flex-wrap:wrap' }, [
          el('div', { class: 'info' }, [el('strong', { text: x.producto }), el('span', { text: `${nombreCliente(x.cliente_id, x.cliente_nombre)}${x.venta_folio ? ' · venta #' + x.venta_folio : ''} · desde ${dia(x.inicio)}` })]),
          el('span', { class: 'chip ' + (vencida ? 'mal' : x.estado === 'reclamada' ? 'alerta' : x.estado === 'cerrada' ? '' : 'ok'), text: vencida ? 'Venció ' + dia(x.vence) : x.estado === 'vigente' ? 'Hasta ' + dia(x.vence) : x.estado === 'reclamada' ? 'Reclamada' : 'Cerrada' }),
          puedeEscribir() && x.estado === 'vigente' && !vencida ? chico('Reclamó', () => cambiar(x, 'reclamada')) : null,
          puedeEscribir() && x.estado !== 'cerrada' ? chico('Cerrar', () => cambiar(x, 'cerrada')) : null
        ]);
      }) : vacio('No hay garantías aquí.')));
  }
  function hojaGarantia(listo) {
    const cli = selCliente(), nombre = el('input', { placeholder: 'Nombre (si no está en tus clientes)' }), prod = el('input', { placeholder: 'Ej. Taladro DeWalt 20V' });
    const folio = el('input', { type: 'number', inputmode: 'numeric', placeholder: 'Opcional' });
    const meses = el('select', {}, [1, 3, 6, 12, 24].map((m) => el('option', { value: String(m), text: m === 1 ? '1 mes' : `${m} meses`, ...(m === 6 ? { selected: '' } : {}) })));
    const nota = el('input', { placeholder: 'Ej. Número de serie' }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Guardar garantía' });
    b.addEventListener('click', async () => {
      if (!cli.value && nombre.value.trim().length < 2) return mostrar(e, { message: 'Elige el cliente o escribe su nombre.' });
      if (prod.value.trim().length < 2) return mostrar(e, { message: 'Escribe el producto.' });
      const v = new Date(hoyLocal() + 'T12:00:00'), d0 = v.getDate(); v.setDate(1); v.setMonth(v.getMonth() + Number(meses.value));
      v.setDate(Math.min(d0, new Date(v.getFullYear(), v.getMonth() + 1, 0).getDate()));   // 31 ene + 1 mes = 28/29 feb, no 3 mar
      const { error } = await sb.from('garantias').insert({ cliente_id: cli.value || null, cliente_nombre: cli.value ? null : nombre.value.trim(), producto: prod.value.trim(),
        venta_folio: folio.value ? Number(folio.value) : null, vence: v.toLocaleDateString('en-CA'), nota: nota.value.trim() || null });
      if (error) return mostrar(e, error);
      cerrar(); aviso('Garantía guardada'); listo();
    });
    const cerrar = hoja('Nueva garantía', [campo('Cliente', cli), nombre, campo('Producto', prod), campo('Número de venta', folio), campo('Cubre', meses), campo('Nota', nota), e, b]);
  }

  const D = 'Dinero', V = 'Clientes y ventas', I = 'Inventario', N = 'Negocio';
  return {
    por_cobrar:  { nombre: 'Por cobrar',   icono: 'por_cobrar',  desc: 'Fiado, apartados y abonos', modulo: 'por_cobrar', extra: true, grupo: D, pintar: (c) => pPorCobrar(c) },
    gastos:      { nombre: 'Gastos',       icono: 'gastos',      desc: 'Lo que sale de caja', modulo: 'gastos', extra: true, grupo: D, pintar: pGastos },
    por_pagar:   { nombre: 'Por pagar',    icono: 'por_pagar',   desc: 'Lo que debes y cuándo vence', modulo: 'por_pagar', extra: true, grupo: D, pintar: (c) => pPorPagar(c) },
    metas:       { nombre: 'Metas',        icono: 'metas',       desc: 'Cuánto vender este mes', modulo: 'metas', extra: true, grupo: D, pintar: pMetas },
    citas:       { nombre: 'Citas',        icono: 'citas',       desc: 'Agenda del día', modulo: 'citas', extra: true, grupo: V, pintar: (c) => pCitas(c) },
    descuentos:  { nombre: 'Promociones',  icono: 'descuentos',  desc: 'Descuentos al cobrar', modulo: 'descuentos', extra: true, grupo: V, pintar: pDescuentos },
    garantias:   { nombre: 'Garantías',    icono: 'garantias',   desc: 'Quién tiene garantía', modulo: 'garantias', extra: true, grupo: V, pintar: (c) => pGarantias(c) },
    reabastecer: { nombre: 'Por pedir',    icono: 'reabastecer', desc: 'Lo que se está acabando', modulo: 'reabastecer', extra: true, grupo: I, pintar: pReabastecer },
    asistencia:  { nombre: 'Asistencia',   icono: 'asistencia',  desc: 'Entradas, salidas y comisiones', modulo: 'asistencia', extra: true, grupo: N, pintar: (c) => pAsistencia(c) }
  };
}
