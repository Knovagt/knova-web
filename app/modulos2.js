// KNOVA · Módulos (tandas 2 y 3): proveedores y compras, recetas y producción,
// lotes, cotizaciones, lealtad, servicios por fases, CRM, evidencias, catálogo,
// asistente, avisos por WhatsApp y factura electrónica. Tablas en modulos_v4.sql.

const fechaCorta = (d) => new Date(d).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const dia = (d) => d ? new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('es-GT', { day: 'numeric', month: 'short' }) : '—';
const hoyLocal = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' });
const masDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' }); };
const diasHasta = (f) => Math.round((new Date(f + 'T12:00:00') - new Date(hoyLocal() + 'T12:00:00')) / 864e5);
const telWa = (t) => { const d = String(t || '').replace(/\D/g, ''); return d ? (d.length === 8 ? '502' + d : d) : null; };
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function modulosExtra(K) {
  const { sb, E, el, q, hoja, aviso, mensajeError, icono, ICONOS, cajaBusca, filtrar, enCarga, falla, cargarProductos, cargarClientes, puedeEscribir, fmtCant, cifra, ir, agregar, PAGO } = K;
  Object.assign(ICONOS, {
    proveedores: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
    recetas: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h3',
    lotes: 'M8 2v3M16 2v3M3 8h18M5 5h14v16H5zM12 12v3l2 1',
    cotizaciones: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4',
    lealtad: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    servicios: 'M4 6h16M4 12h10M4 18h6M18 14l2 2 3-4',
    crm: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5',
    evidencias: 'M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    catalogo: 'M4 4h7v16H4zM13 4h7v16h-7zM6 8h3M15 8h3',
    ojo: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    'ojo-no': 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
    asistente: 'M12 3v3M5 9h14v10H5zM9 13h.01M15 13h.01M9 17h6',
    whatsapp: 'M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6zM9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2z',
    fel: 'M6 2h9l5 5v15H6zM15 2v5h5M9 13l2 2 4-4'
  });
  const vacio = (t) => el('div', { class: 'vacio', text: t });
  const err = () => el('p', { class: 'error', hidden: true });
  const mostrar = (p, e) => { p.textContent = mensajeError(e); p.hidden = false; };
  const num = (attrs = {}) => el('input', { type: 'number', inputmode: 'decimal', step: '0.01', ...attrs });
  const campo = (t, i) => el('label', { class: 'campo' }, [t, i]);
  const boton = (t, on) => el('div', { class: 'barra-acciones' }, [el('button', { class: 'btn', on }, [icono('mas', 20), t])]);
  const selProducto = (vacioTxt = 'Elige un producto') => el('select', {}, [el('option', { value: '', text: vacioTxt }), ...E.productos.map((p) => el('option', { value: p.id, text: p.nombre }))]);
  const selCliente = () => el('select', {}, [el('option', { value: '', text: 'Sin cliente / escribir nombre' }), ...E.clientes.map((x) => el('option', { value: x.id, text: x.nombre }))]);
  const nombreProd = (id) => E.productos.find((p) => p.id === id)?.nombre || 'Producto';
  const guardarAjustes = async (parte) => {
    const ajustes = { ...(E.negocio.ajustes || {}), ...parte };
    const { error } = await sb.rpc('actualizar_personalizacion', { p_tema: null, p_textos: null, p_ajustes: ajustes });
    if (!error) E.negocio.ajustes = ajustes;
    return error;
  };
  // Editor de renglones (producto + cantidad + precio/costo), para compras, recetas y cotizaciones
  function renglones({ conPrecio, etiquetaPrecio = 'Precio', precioDe = (p) => p.precio, libre = false }) {
    const filas = [];
    const caja = el('div', { class: 'lista' });
    const total = el('p', { class: 'ayuda', style: 'text-align:right;font-weight:600' });
    const sumar = () => { total.textContent = conPrecio ? 'Total: ' + q(filas.reduce((t, f) => t + Number(f.cant.value || 0) * Number(f.precio.value || 0), 0)) : ''; };
    const agregarFila = (ini = {}) => {
      const prod = selProducto(libre ? 'Producto o escribe abajo' : 'Elige un producto');
      const desc = libre ? el('input', { placeholder: 'O describe (ej. Servicio de entrega)', value: ini.descripcion && !ini.producto_id ? ini.descripcion : '' }) : null;
      const cant = num({ min: '0', step: '0.001', value: ini.cantidad ?? '1', style: 'width:84px' });
      const precio = conPrecio ? num({ min: '0', value: ini.precio ?? '', style: 'width:96px', placeholder: etiquetaPrecio }) : null;
      if (ini.producto_id) prod.value = ini.producto_id;
      prod.addEventListener('change', () => { const p = E.productos.find((x) => x.id === prod.value); if (p && precio && !precio.value) precio.value = Number(precioDe(p) || 0).toFixed(2); sumar(); });
      [cant, precio].forEach((i) => i?.addEventListener('input', sumar));
      const f = { prod, desc, cant, precio };
      const fila = el('div', { class: 'renglon', style: 'flex-wrap:wrap;gap:8px' }, [el('div', { class: 'info', style: 'min-width:180px' }, [prod, desc]), cant, precio,
        el('button', { class: 'icono-btn', style: 'background:transparent;color:var(--suave)', 'aria-label': 'Quitar', on: () => { filas.splice(filas.indexOf(f), 1); fila.remove(); sumar(); } }, icono('cerrar', 18))]);
      filas.push(f); caja.append(fila); sumar();
    };
    const nodo = el('div', {}, [caja, el('button', { type: 'button', class: 'btn sec ancho', on: () => agregarFila() }, [icono('mas', 18), 'Agregar renglón']), total]);
    const valores = () => filas.map((f) => ({
      producto_id: f.prod.value || null, descripcion: f.prod.value ? nombreProd(f.prod.value) : (f.desc?.value.trim() || ''),
      cantidad: Number(f.cant.value || 0), ...(conPrecio ? { precio: Number(f.precio.value || 0) } : {})
    })).filter((v) => (v.producto_id || v.descripcion) && v.cantidad > 0);
    return { nodo, agregarFila, valores };
  }

  // ===================== Proveedores y compras =====================
  async function pProveedores(c) {
    enCarga(c);
    try { await cargarProductos(); } catch (e) { return falla(c, e); }
    const [prov, comp] = await Promise.all([
      sb.from('proveedores').select('id,nombre,telefono,correo,nit,nota').is('borrado_en', null).order('nombre'),
      sb.from('compras').select('id,folio,proveedor_id,total,items,nota,creado_en').order('creado_en', { ascending: false }).limit(50)
    ]);
    if (prov.error) return falla(c, prov.error);
    const nombreProv = (id) => prov.data.find((p) => p.id === id)?.nombre || 'Sin proveedor';
    const recargar = () => { E.cargado.productos = false; pProveedores(c.replaceChildren() || c); };
    c.replaceChildren(
      puedeEscribir() ? el('div', { class: 'barra-acciones' }, [
        el('button', { class: 'btn acento', on: () => hojaCompra(prov.data, recargar) }, [icono('mas', 20), 'Registrar compra']),
        el('button', { class: 'btn sec', on: () => hojaProveedor(null, recargar) }, 'Nuevo proveedor')]) : null,
      el('h2', { text: 'Proveedores' }),
      el('div', { class: 'lista' }, prov.data.length ? prov.data.map((p) => el('button', { class: 'renglon', on: () => hojaProveedor(p, recargar) }, [
        el('div', { class: 'info' }, [el('strong', { text: p.nombre }), el('span', { text: [p.telefono, p.nit, p.nota].filter(Boolean).join(' · ') || 'Sin datos' })])])) : vacio('Agrega a quién le compras.')),
      el('h2', { text: 'Últimas compras' }),
      el('div', { class: 'lista' }, (comp.data || []).length ? comp.data.map((x) => el('button', { class: 'renglon', on: () => hoja(`Compra #${x.folio}`, [
        el('p', { class: 'ayuda', text: `${nombreProv(x.proveedor_id)} · ${fechaCorta(x.creado_en)}${x.nota ? ' · ' + x.nota : ''}` }),
        el('div', { class: 'lista' }, x.items.map((i) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: nombreProd(i.producto_id) }), el('span', { text: `${fmtCant(i.cantidad)} × ${q(i.costo)}` })]), el('span', { class: 'num', text: q(i.cantidad * (i.costo || 0)) })]))),
        el('p', { class: 'total-grande', text: q(x.total) })]) }, [
        el('div', { class: 'info' }, [el('strong', { text: `Compra #${x.folio} · ${nombreProv(x.proveedor_id)}` }), el('span', { text: `${x.items.length} producto(s) · ${fechaCorta(x.creado_en)}` })]), el('span', { class: 'num', text: q(x.total) })])) : vacio('Aún no registras compras.')));
  }
  function hojaProveedor(p, listo) {
    const f = { nombre: el('input', { value: p?.nombre || '' }), telefono: el('input', { type: 'tel', value: p?.telefono || '' }), nit: el('input', { value: p?.nit || '' }), nota: el('input', { value: p?.nota || '', placeholder: 'Ej. Entrega martes y viernes' }) };
    const e = err(), b = el('button', { class: 'btn ancho', text: 'Guardar' });
    b.addEventListener('click', async () => {
      const d = { nombre: f.nombre.value.trim(), telefono: f.telefono.value.trim() || null, nit: f.nit.value.trim() || null, nota: f.nota.value.trim() || null };
      if (d.nombre.length < 2) return mostrar(e, { message: 'Escribe el nombre.' });
      const { error } = p ? await sb.from('proveedores').update(d).eq('id', p.id) : await sb.from('proveedores').insert(d);
      if (error) return mostrar(e, error);
      cerrar(); aviso('Proveedor guardado'); listo();
    });
    const wa = telWa(p?.telefono);
    const cerrar = hoja(p ? p.nombre : 'Nuevo proveedor', [campo('Nombre', f.nombre), el('div', { class: 'fila2' }, [campo('Teléfono', f.telefono), campo('NIT', f.nit)]), campo('Nota', f.nota), e,
      puedeEscribir() ? b : null, wa ? el('a', { class: 'btn sec ancho', href: `https://wa.me/${wa}`, target: '_blank', rel: 'noopener', text: 'Escribirle por WhatsApp' }) : null]);
  }
  function hojaCompra(provs, listo) {
    const prov = el('select', {}, [el('option', { value: '', text: 'Sin proveedor' }), ...provs.map((p) => el('option', { value: p.id, text: p.nombre }))]);
    const r = renglones({ conPrecio: true, etiquetaPrecio: 'Costo c/u', precioDe: (p) => p.costo });
    const nota = el('input', { placeholder: 'Ej. Factura 1234' }), e = err(), b = el('button', { class: 'btn acento ancho', text: 'Guardar compra (suma al inventario)' });
    b.addEventListener('click', async () => {
      const items = r.valores().filter((i) => i.producto_id).map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad, costo: i.precio }));
      if (!items.length) return mostrar(e, { message: 'Agrega al menos un producto con cantidad.' });
      b.disabled = true;
      const { data, error } = await sb.rpc('registrar_compra', { p_proveedor: prov.value || null, p_items: items, p_nota: nota.value.trim() || null });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso(`Compra #${data} guardada. Inventario y costos al día.`); listo();
    });
    r.agregarFila();
    const cerrar = hoja('Registrar compra', [campo('Proveedor', prov), r.nodo, campo('Nota', nota), e, b]);
  }

  // ===================== Recetas y producción =====================
  async function pRecetas(c) {
    enCarga(c);
    try { await cargarProductos(); } catch (e) { return falla(c, e); }
    const { data, error } = await sb.from('recetas').select('producto_id,rinde,insumos,nota');
    if (error) return falla(c, error);
    const costoDe = (rc) => rc.insumos.reduce((t, i) => t + Number(i.cantidad) * Number(E.productos.find((p) => p.id === i.producto_id)?.costo || 0), 0) / Number(rc.rinde || 1);
    const recargar = () => { E.cargado.productos = false; pRecetas(c.replaceChildren() || c); };
    c.replaceChildren(
      puedeEscribir() ? boton('Nueva receta', () => hojaReceta(null, data, recargar)) : null,
      el('p', { class: 'ayuda', text: 'Anota qué lleva cada producto y cuánto rinde. Al producir, se descuentan los insumos y se suma lo que hiciste, con su costo real.' }),
      el('div', { class: 'lista' }, data.length ? data.map((rc) => {
        const p = E.productos.find((x) => x.id === rc.producto_id), co = costoDe(rc), pr = Number(p?.precio || 0);
        return el('button', { class: 'renglon', on: () => hojaReceta(rc, data, recargar) }, [
          el('div', { class: 'info' }, [el('strong', { text: p?.nombre || 'Producto borrado' }), el('span', { text: `${rc.insumos.length} insumo(s) · rinde ${fmtCant(rc.rinde)} · cuesta ${q(co)} c/u · hay ${fmtCant(E.stock[rc.producto_id])}` })]),
          el('span', { class: 'chip ' + (pr && co ? ((pr - co) / pr >= 0.3 ? 'ok' : 'alerta') : ''), text: pr && co ? Math.round((pr - co) / pr * 100) + '%' : '—' })]);
      }) : vacio('Aún no hay recetas.')));
  }
  function hojaReceta(rc, todas, listo) {
    const prod = selProducto('¿Qué producto sale?'); if (rc) { prod.value = rc.producto_id; prod.disabled = true; }
    const rinde = num({ min: '0.001', step: '0.001', value: rc?.rinde ?? '1' });
    const r = renglones({ conPrecio: false });
    (rc?.insumos || []).forEach((i) => r.agregarFila(i)); if (!rc) r.agregarFila();
    const costo = el('p', { class: 'ayuda', style: 'font-weight:600' });
    const calc = () => { const v = r.valores().filter((i) => i.producto_id); const t = v.reduce((s, i) => s + i.cantidad * Number(E.productos.find((p) => p.id === i.producto_id)?.costo || 0), 0); costo.textContent = `Costo por unidad: ${q(t / Number(rinde.value || 1))}`; };
    r.nodo.addEventListener('input', calc); r.nodo.addEventListener('change', calc); rinde.addEventListener('input', calc);
    const e = err(), b = el('button', { class: 'btn ancho', text: 'Guardar receta' });
    b.addEventListener('click', async () => {
      const insumos = r.valores().filter((i) => i.producto_id).map(({ producto_id, cantidad }) => ({ producto_id, cantidad }));
      if (!prod.value || !insumos.length) return mostrar(e, { message: 'Elige el producto y al menos un insumo.' });
      if (insumos.some((i) => i.producto_id === prod.value)) return mostrar(e, { message: 'Un producto no puede llevarse a sí mismo.' });
      const d = { producto_id: prod.value, rinde: Number(rinde.value || 1), insumos };
      const { error } = rc ? await sb.from('recetas').update(d).eq('producto_id', rc.producto_id) : await sb.from('recetas').insert(d);
      if (error) return mostrar(e, /duplicate|unique/i.test(error.message) ? { message: 'Ese producto ya tiene receta.' } : error);
      cerrar(); aviso('Receta guardada'); listo();
    });
    const cuanto = num({ min: '1', step: '1', placeholder: 'Ej. 60' });
    const bProd = el('button', { class: 'btn acento ancho', text: 'Producir' });
    bProd.addEventListener('click', async () => {
      if (!(Number(cuanto.value) > 0)) return mostrar(e, { message: '¿Cuántos hiciste?' });
      bProd.disabled = true;
      const { data, error } = await sb.rpc('producir', { p_producto: rc.producto_id, p_cantidad: Number(cuanto.value) });
      bProd.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso(`Listo: +${cuanto.value}. Costo real ${q(data)} c/u`); listo();
    });
    const cerrar = hoja(rc ? nombreProd(rc.producto_id) : 'Nueva receta', [
      campo('Producto que sale', prod), campo('¿Cuántos salen con esta receta?', rinde), el('h3', { text: 'Lleva' }), r.nodo, costo, e, puedeEscribir() ? b : null,
      rc && puedeEscribir() ? el('h3', { text: 'Producir' }) : null, rc && puedeEscribir() ? campo('¿Cuántos hiciste?', cuanto) : null, rc && puedeEscribir() ? bProd : null]);
    calc();
  }

  // ===================== Lotes y vencimientos =====================
  async function pLotes(c) {
    enCarga(c);
    try { await cargarProductos(); } catch (e) { return falla(c, e); }
    const { data, error } = await sb.from('lotes').select('id,producto_id,numero,vence,cantidad').eq('terminado', false).order('vence');
    if (error) return falla(c, error);
    const recargar = () => pLotes(c.replaceChildren() || c);
    const vencidos = data.filter((l) => diasHasta(l.vence) < 0).length, pronto = data.filter((l) => diasHasta(l.vence) >= 0 && diasHasta(l.vence) <= 7).length;
    c.replaceChildren(
      puedeEscribir() ? boton('Nuevo lote', () => hojaLote(recargar)) : null,
      el('section', { class: 'cifras' }, [cifra('Vencidos', String(vencidos)), cifra('Vencen en 7 días', String(pronto)), cifra('Lotes activos', String(data.length))]),
      el('div', { class: 'lista' }, data.length ? data.map((l) => {
        const d = diasHasta(l.vence);
        return el('div', { class: 'renglon' }, [
          el('div', { class: 'info' }, [el('strong', { text: `${nombreProd(l.producto_id)}${l.numero ? ' · lote ' + l.numero : ''}` }), el('span', { text: `${fmtCant(l.cantidad)} · vence ${dia(l.vence)}` })]),
          el('span', { class: 'chip ' + (d < 0 ? 'mal' : d <= 7 ? 'alerta' : 'ok'), text: d < 0 ? `Venció hace ${-d} d` : d === 0 ? 'Vence hoy' : `${d} días` }),
          puedeEscribir() ? el('button', { class: 'btn sec', style: 'height:40px', text: 'Terminado', on: async () => { const { error: e } = await sb.from('lotes').update({ terminado: true }).eq('id', l.id); if (e) return aviso(mensajeError(e)); aviso('Lote cerrado'); recargar(); } }) : null]);
      }) : vacio('Sin lotes. Agrega los productos que vencen.')));
  }
  function hojaLote(listo) {
    const prod = selProducto(), numero = el('input', { placeholder: 'Opcional' }), vence = el('input', { type: 'date', value: masDias(30) }), cant = num({ min: '0', step: '1' });
    const e = err(), b = el('button', { class: 'btn acento ancho', text: 'Guardar lote' });
    b.addEventListener('click', async () => {
      if (!prod.value || !vence.value) return mostrar(e, { message: 'Elige el producto y la fecha.' });
      const { error } = await sb.from('lotes').insert({ producto_id: prod.value, numero: numero.value.trim() || null, vence: vence.value, cantidad: Number(cant.value || 0) });
      if (error) return mostrar(e, error);
      cerrar(); aviso('Lote guardado'); listo();
    });
    const cerrar = hoja('Nuevo lote', [campo('Producto', prod), el('div', { class: 'fila2' }, [campo('Vence', vence), campo('Cantidad', cant)]), campo('Número de lote', numero), e, b]);
  }

  // ===================== Cotizaciones =====================
  const ESTADOS_COT = { enviada: ['', 'Enviada'], aceptada: ['ok', 'Aceptada'], rechazada: ['mal', 'Rechazada'], vendida: ['ok', 'Vendida'] };
  async function pCotizaciones(c) {
    enCarga(c);
    try { await Promise.all([cargarProductos(), cargarClientes()]); } catch (e) { return falla(c, e); }
    const { data, error } = await sb.from('cotizaciones').select('*').order('creado_en', { ascending: false }).limit(100);
    if (error) return falla(c, error);
    const recargar = () => pCotizaciones(c.replaceChildren() || c);
    c.replaceChildren(puedeEscribir() ? boton('Nueva cotización', () => hojaCotizacion(recargar)) : null,
      el('div', { class: 'lista' }, data.length ? data.map((x) => el('button', { class: 'renglon', on: () => hojaVerCot(x, recargar) }, [
        el('div', { class: 'info' }, [el('strong', { text: `#${x.folio} · ${x.cliente_nombre || E.clientes.find((y) => y.id === x.cliente_id)?.nombre || 'Sin cliente'}` }), el('span', { text: `${dia(x.creado_en)}${x.vence ? ' · válida hasta ' + dia(x.vence) : ''}` })]),
        el('div', { style: 'display:flex;flex-direction:column;align-items:flex-end;gap:4px' }, [el('span', { class: 'num', text: q(x.total) }), el('span', { class: 'chip ' + (ESTADOS_COT[x.estado]?.[0] || ''), text: ESTADOS_COT[x.estado]?.[1] || x.estado })])])) : vacio('Aún no hay cotizaciones.')));
  }
  function hojaCotizacion(listo) {
    const cli = selCliente(), nombre = el('input', { placeholder: 'Ej. Hotel Las Flores' }), vence = el('input', { type: 'date', value: masDias(15) }), nota = el('input', { placeholder: 'Ej. Precios incluyen IVA' });
    cli.addEventListener('change', () => { nombre.value = E.clientes.find((x) => x.id === cli.value)?.nombre || ''; });
    const r = renglones({ conPrecio: true, libre: true }); r.agregarFila();
    const e = err(), b = el('button', { class: 'btn acento ancho', text: 'Guardar cotización' });
    b.addEventListener('click', async () => {
      const items = r.valores();
      if (!items.length) return mostrar(e, { message: 'Agrega al menos un renglón.' });
      if (!cli.value && nombre.value.trim().length < 2) return mostrar(e, { message: 'Elige o escribe el cliente.' });
      b.disabled = true;
      const { data, error } = await sb.rpc('crear_cotizacion', { p_cliente: cli.value || null, p_cliente_nombre: nombre.value.trim() || null, p_items: items, p_vence: vence.value || null, p_nota: nota.value.trim() || null });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso(`Cotización #${data} guardada`); listo();
    });
    const cerrar = hoja('Nueva cotización', [campo('Cliente', cli), campo('Nombre en la cotización', nombre), r.nodo, el('div', { class: 'fila2' }, [campo('Válida hasta', vence), campo('Nota', nota)]), e, b]);
  }
  function imprimirCot(x) {
    const n = E.negocio, t = n.tema || {};
    const filas = x.items.map((i) => `<tr><td>${esc(i.descripcion)}</td><td class="n">${fmtCant(i.cantidad)}</td><td class="n">${q(i.precio)}</td><td class="n">${q(i.cantidad * i.precio)}</td></tr>`).join('');
    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Cotización ${x.folio} · ${esc(n.nombre)}</title><style>
      body{font:14px system-ui,sans-serif;color:#15171C;margin:40px}h1{margin:0;color:${esc(t.boton || '#0B1F3A')}}.cab{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid ${esc(t.acento || '#C9A227')};padding-bottom:16px;margin-bottom:24px}
      table{width:100%;border-collapse:collapse}th,td{padding:8px;border-bottom:1px solid #E4E2DC;text-align:left}.n{text-align:right}tfoot td{font-weight:700;font-size:16px}img{max-height:64px}
    </style></head><body><div class="cab"><div>${t.logo ? `<img src="${esc(t.logo)}" alt="">` : ''}<h1>${esc(n.nombre)}</h1></div><div style="text-align:right"><strong>Cotización #${x.folio}</strong><br>${dia(x.creado_en)}${x.vence ? '<br>Válida hasta ' + dia(x.vence) : ''}</div></div>
    <p><strong>Para:</strong> ${esc(x.cliente_nombre || E.clientes.find((y) => y.id === x.cliente_id)?.nombre || '')}</p>
    <table><thead><tr><th>Descripción</th><th class="n">Cantidad</th><th class="n">Precio</th><th class="n">Total</th></tr></thead><tbody>${filas}</tbody><tfoot><tr><td colspan="3" class="n">Total</td><td class="n">${q(x.total)}</td></tr></tfoot></table>
    ${x.nota ? `<p>${esc(x.nota)}</p>` : ''}</body></html>`;
    const f = el('iframe', { style: 'position:fixed;width:0;height:0;border:0', title: 'Imprimir' });
    document.body.append(f);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }, 300);
  }
  function hojaVerCot(x, listo) {
    const cliente = E.clientes.find((y) => y.id === x.cliente_id), wa = telWa(cliente?.telefono);
    const texto = `Cotización #${x.folio} de ${E.negocio.nombre}:\n` + x.items.map((i) => `• ${i.descripcion}: ${fmtCant(i.cantidad)} × ${q(i.precio)}`).join('\n') + `\nTotal: ${q(x.total)}${x.vence ? `\nVálida hasta ${dia(x.vence)}` : ''}`;
    const estado = async (e) => { const { error } = await sb.from('cotizaciones').update({ estado: e }).eq('id', x.id); if (error) return aviso(mensajeError(error)); cerrar(); aviso('Listo'); listo(); };
    const vender = () => {
      const conProd = x.items.filter((i) => i.producto_id && E.productos.some((p) => p.id === i.producto_id));
      if (!conProd.length) return aviso('Esta cotización no tiene productos del inventario.');
      E.carrito = conProd.map((i) => ({ id: i.producto_id, nombre: i.descripcion, precio: Number(i.precio), cantidad: Number(i.cantidad) }));
      sb.from('cotizaciones').update({ estado: 'vendida' }).eq('id', x.id).then(() => {});
      cerrar(); ir('vender');
    };
    const cerrar = hoja(`Cotización #${x.folio}`, [
      el('div', { class: 'lista' }, x.items.map((i) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: i.descripcion }), el('span', { text: `${fmtCant(i.cantidad)} × ${q(i.precio)}` })]), el('span', { class: 'num', text: q(i.cantidad * i.precio) })]))),
      el('p', { class: 'total-grande', text: q(x.total) }),
      el('button', { class: 'btn acento ancho', on: () => imprimirCot(x), text: 'Imprimir o guardar PDF' }),
      el('a', { class: 'btn sec ancho', href: wa ? `https://wa.me/${wa}?text=${encodeURIComponent(texto)}` : `https://wa.me/?text=${encodeURIComponent(texto)}`, target: '_blank', rel: 'noopener', text: 'Mandar por WhatsApp' }),
      puedeEscribir() && x.estado !== 'vendida' ? el('div', { class: 'fila2' }, [el('button', { class: 'btn sec', on: () => estado('aceptada'), text: 'La aceptó' }), el('button', { class: 'btn sec', on: () => estado('rechazada'), text: 'No la aceptó' })]) : null,
      puedeEscribir() && x.estado !== 'vendida' && E.modulos.includes('ventas') ? el('button', { class: 'btn ancho', on: vender, text: 'Convertir en venta' }) : null]);
  }

  // ===================== Lealtad =====================
  async function pLealtad(c) {
    enCarga(c);
    try { await cargarClientes(true); } catch (e) { return falla(c, e); }
    const { data, error } = await sb.from('v_puntos').select('cliente_id,puntos');
    if (error) return falla(c, error);
    const pts = Object.fromEntries(data.map((r) => [r.cliente_id, r.puntos]));
    const cada = Number(E.negocio.ajustes?.lealtad?.cada || 10);
    const lista = el('div', { class: 'lista' });
    const pintar = () => {
      const xs = filtrar(E.clientes, E.busca, ['nombre', 'telefono', 'nit']).sort((a, b) => (pts[b.id] || 0) - (pts[a.id] || 0));
      lista.replaceChildren(...xs.map((x) => el('button', { class: 'renglon', on: () => hojaPuntos(x, pts[x.id] || 0, () => pLealtad(c.replaceChildren() || c)) }, [
        el('div', { class: 'info' }, [el('strong', { text: x.nombre }), el('span', { text: x.telefono || 'Sin teléfono' })]), el('span', { class: 'chip ' + ((pts[x.id] || 0) > 0 ? 'ok' : ''), text: `${pts[x.id] || 0} pts` })])));
      if (!xs.length) lista.append(vacio('Agrega clientes en Clientes para que junten puntos.'));
    };
    const { caja } = cajaBusca('Buscar cliente', pintar);
    const regla = num({ min: '1', step: '1', value: String(cada), style: 'width:90px' });
    const guardar = el('button', { class: 'btn sec', style: 'height:44px', text: 'Guardar', on: async () => { const e = await guardarAjustes({ lealtad: { cada: Number(regla.value || 10) } }); aviso(e ? mensajeError(e) : 'Regla guardada'); } });
    c.replaceChildren(
      el('section', { class: 'panel' }, [el('h2', { text: 'Regla' }), el('div', { class: 'fila-boton' }, [el('label', { class: 'campo' }, ['1 punto por cada Q', regla]), E.rol === 'dueno' ? guardar : null]),
        el('p', { class: 'ayuda', text: 'Al cobrar, elige al cliente y sus puntos se suman solos. Aquí los canjeas.' })]),
      el('div', { class: 'barra-acciones' }, [caja]), lista);
    pintar();
  }
  function hojaPuntos(x, saldo, listo) {
    const cant = num({ step: '1', min: '1', placeholder: 'Ej. 50' }), motivo = el('input', { placeholder: 'Ej. Pastel gratis' }), e = err();
    const mover = async (signo) => {
      const n = Math.round(Number(cant.value || 0)); if (!(n > 0)) return mostrar(e, { message: 'Escribe los puntos.' });
      const { data, error } = await sb.rpc('mover_puntos', { p_cliente: x.id, p_puntos: signo * n, p_motivo: motivo.value.trim() || (signo < 0 ? 'Canje' : 'Regalo') });
      if (error) return mostrar(e, error);
      cerrar(); aviso(`${x.nombre}: ${data} puntos`); listo();
    };
    const cerrar = hoja(x.nombre, [el('p', { class: 'total-grande', text: `${saldo} puntos` }), el('div', { class: 'fila2' }, [campo('Puntos', cant), campo('Motivo', motivo)]), e,
      puedeEscribir() ? el('div', { class: 'fila2' }, [el('button', { class: 'btn acento', on: () => mover(-1), text: 'Canjear' }), el('button', { class: 'btn sec', on: () => mover(1), text: 'Regalar' })]) : null]);
  }

  // ===================== Servicios por fases =====================
  async function pServicios(c) {
    enCarga(c);
    try { await cargarClientes(); } catch (e) { return falla(c, e); }
    let ver = 'abierta';
    const lista = el('div', { class: 'lista' }), filtros = el('div', { class: 'filtros' });
    const recargar = () => cargar();
    async function cargar() {
      filtros.replaceChildren(...[['abierta', 'En curso'], ['terminada', 'Terminados']].map(([k, t]) => el('button', { 'aria-pressed': String(ver === k), on: () => { ver = k; cargar(); }, text: t })));
      const { data, error } = await sb.from('ordenes_servicio').select('*').eq('estado', ver).order(ver === 'abierta' ? 'proxima_fecha' : 'actualizado_en', { ascending: ver === 'abierta', nullsFirst: false }).limit(200);
      if (error) return falla(lista, error);
      lista.replaceChildren(...data.map((o) => {
        const n = o.fases.length, cli = o.cliente_nombre || E.clientes.find((y) => y.id === o.cliente_id)?.nombre || '';
        return el('button', { class: 'renglon', on: () => hojaOrden(o, recargar) }, [
          el('div', { class: 'info' }, [el('strong', { text: `#${o.folio} · ${o.titulo}` }), el('span', { text: `${cli}${o.proxima_fecha ? ' · ' + dia(o.proxima_fecha) : ''}` }),
            el('div', { class: 'fases' }, o.fases.map((f, i) => el('i', { class: i < o.fase_actual ? 'hecha' : i === o.fase_actual ? 'actual' : '', title: f })))]),
          el('span', { class: 'chip ' + (o.estado === 'terminada' ? 'ok' : o.proxima_fecha && diasHasta(o.proxima_fecha) < 0 ? 'mal' : ''), text: o.estado === 'terminada' ? 'Listo' : `${o.fases[o.fase_actual]} (${o.fase_actual + 1}/${n})` })]);
      }));
      if (!data.length) lista.append(vacio(ver === 'abierta' ? 'Nada en curso.' : 'Aún no hay servicios terminados.'));
    }
    c.replaceChildren(puedeEscribir() ? boton('Nuevo servicio', () => hojaNuevaOrden(recargar)) : null, filtros, lista);
    cargar();
  }
  function hojaNuevaOrden(listo) {
    const titulo = el('input', { placeholder: 'Ej. Pastel de 3 pisos / Fumigación casa' }), cli = selCliente(), nombre = el('input', { placeholder: 'Si no está en tus clientes' });
    const fases = el('input', { value: E.negocio.ajustes?.servicios?.fases || 'Recibido, En proceso, Listo, Entregado' });
    const fecha = el('input', { type: 'date', value: masDias(3) }), precio = num({ min: '0' }), nota = el('input', { placeholder: 'Opcional' }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Crear' });
    b.addEventListener('click', async () => {
      if (titulo.value.trim().length < 2) return mostrar(e, { message: 'Escribe qué es el servicio.' });
      const lista = fases.value.split(',').map((f) => f.trim()).filter(Boolean);
      if (lista.length < 2) return mostrar(e, { message: 'Pon al menos 2 fases separadas por coma.' });
      b.disabled = true;
      const { data, error } = await sb.rpc('crear_orden', { p_titulo: titulo.value.trim(), p_cliente: cli.value || null, p_cliente_nombre: nombre.value.trim() || null, p_fases: lista, p_fecha: fecha.value || null, p_precio: precio.value ? Number(precio.value) : null, p_nota: nota.value.trim() || null });
      b.disabled = false; if (error) return mostrar(e, error);
      cerrar(); aviso(`Servicio #${data} creado`); listo();
    });
    const cerrar = hoja('Nuevo servicio', [campo('Qué es', titulo), el('div', { class: 'fila2' }, [campo('Cliente', cli), campo('O escribe el nombre', nombre)]), campo('Fases (separadas por coma)', fases), el('div', { class: 'fila2' }, [campo('Próxima fecha', fecha), campo('Precio', precio)]), campo('Nota', nota), e, b]);
  }
  function hojaOrden(o, listo) {
    const cliente = E.clientes.find((y) => y.id === o.cliente_id), wa = telWa(cliente?.telefono), ultima = o.fase_actual >= o.fases.length - 1;
    const mover = async (paso) => {
      const nueva = Math.max(0, Math.min(o.fases.length - 1, o.fase_actual + paso));
      const cambios = { fase_actual: nueva, estado: paso > 0 && ultima ? 'terminada' : 'abierta', actualizado_en: new Date().toISOString() };
      const { error } = await sb.from('ordenes_servicio').update(cambios).eq('id', o.id);
      if (error) return aviso(mensajeError(error));
      cerrar(); aviso(cambios.estado === 'terminada' ? 'Servicio terminado' : `Ahora: ${o.fases[nueva]}`); listo();
      if (wa && paso > 0) aviso(`Avísale a ${cliente.nombre} desde el botón de WhatsApp`);
    };
    const msj = `Hola ${cliente?.nombre || ''}, tu ${o.titulo} (#${o.folio}) está: ${o.fases[o.fase_actual]}. ${E.negocio.nombre}`;
    const cerrar = hoja(`#${o.folio} · ${o.titulo}`, [
      el('div', { class: 'lista' }, o.fases.map((f, i) => el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: f })]), el('span', { class: 'chip ' + (i < o.fase_actual || o.estado === 'terminada' ? 'ok' : i === o.fase_actual ? 'alerta' : ''), text: i < o.fase_actual || o.estado === 'terminada' ? 'Hecho' : i === o.fase_actual ? 'Ahora' : 'Pendiente' })]))),
      o.precio ? el('p', { class: 'ayuda', text: `Precio: ${q(o.precio)}` }) : null, o.nota ? el('p', { class: 'ayuda', text: o.nota }) : null,
      puedeEscribir() && o.estado === 'abierta' ? el('button', { class: 'btn acento ancho', on: () => mover(1), text: ultima ? 'Marcar como terminado' : `Pasar a: ${o.fases[o.fase_actual + 1]}` }) : null,
      puedeEscribir() && o.estado === 'abierta' && o.fase_actual > 0 ? el('button', { class: 'btn sec ancho', on: () => mover(-1), text: 'Regresar una fase' }) : null,
      E.modulos.includes('evidencias') ? el('button', { class: 'btn sec ancho', on: () => { cerrar(); subirEvidencia({ ref_tipo: 'servicio', ref_id: o.id, titulo: `#${o.folio} ${o.titulo}` }, () => {}); }, text: 'Agregar foto' }) : null,
      wa ? el('a', { class: 'btn sec ancho', href: `https://wa.me/${wa}?text=${encodeURIComponent(msj)}`, target: '_blank', rel: 'noopener', text: 'Avisar por WhatsApp' }) : null]);
  }

  // ===================== CRM: seguimientos =====================
  async function pCrm(c) {
    enCarga(c);
    try { await cargarClientes(); } catch (e) { return falla(c, e); }
    const { data, error } = await sb.from('seguimientos').select('id,cliente_id,nota,proximo,hecho,creado_en').eq('hecho', false).order('proximo', { ascending: true, nullsFirst: false }).limit(300);
    if (error) return falla(c, error);
    const recargar = () => pCrm(c.replaceChildren() || c);
    const hoy = data.filter((s) => s.proximo && diasHasta(s.proximo) <= 0).length;
    c.replaceChildren(puedeEscribir() ? boton('Nuevo seguimiento', () => hojaSeguimiento(recargar)) : null,
      el('section', { class: 'cifras' }, [cifra('Para hoy o atrasados', String(hoy)), cifra('Pendientes', String(data.length))]),
      el('div', { class: 'lista' }, data.length ? data.map((s) => {
        const x = E.clientes.find((y) => y.id === s.cliente_id), wa = telWa(x?.telefono), d = s.proximo ? diasHasta(s.proximo) : null;
        return el('div', { class: 'renglon' }, [
          el('div', { class: 'info' }, [el('strong', { text: x?.nombre || 'Sin cliente' }), el('span', { text: s.nota })]),
          s.proximo ? el('span', { class: 'chip ' + (d < 0 ? 'mal' : d === 0 ? 'alerta' : ''), text: d === 0 ? 'Hoy' : d < 0 ? `Atrasado ${-d} d` : dia(s.proximo) }) : null,
          wa ? el('a', { class: 'btn sec', style: 'height:40px', href: `https://wa.me/${wa}`, target: '_blank', rel: 'noopener', 'aria-label': 'WhatsApp' }, icono('whatsapp', 18)) : null,
          puedeEscribir() ? el('button', { class: 'btn sec', style: 'height:40px', text: 'Hecho', on: async () => { const { error: e } = await sb.from('seguimientos').update({ hecho: true }).eq('id', s.id); if (e) return aviso(mensajeError(e)); aviso('Listo'); recargar(); } }) : null]);
      }) : vacio('Sin pendientes. Anota a quién llamar y cuándo.')));
  }
  function hojaSeguimiento(listo) {
    const cli = selCliente(), nota = el('input', { placeholder: 'Ej. Ofrecer pedido de fin de año' }), proximo = el('input', { type: 'date', value: masDias(1) }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Guardar' });
    b.addEventListener('click', async () => {
      if (nota.value.trim().length < 2) return mostrar(e, { message: 'Escribe qué hay que hacer.' });
      const { error } = await sb.from('seguimientos').insert({ cliente_id: cli.value || null, nota: nota.value.trim(), proximo: proximo.value || null });
      if (error) return mostrar(e, error);
      cerrar(); aviso('Seguimiento guardado'); listo();
    });
    const cerrar = hoja('Nuevo seguimiento', [campo('Cliente', cli), campo('Qué hay que hacer', nota), campo('Cuándo', proximo), e, b]);
  }

  // ===================== Evidencias =====================
  async function comprimir(archivo) {
    const img = await createImageBitmap(archivo);
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return await new Promise((r) => cv.toBlob(r, 'image/webp', 0.8)) || await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.8));
  }
  function subirEvidencia(ref, listo) {
    const foto = el('input', { type: 'file', accept: 'image/*', capture: 'environment' }), titulo = el('input', { value: ref.titulo || '', placeholder: 'Ej. Entrega a Doña Rosa' }), e = err();
    const b = el('button', { class: 'btn acento ancho', text: 'Subir foto' });
    b.addEventListener('click', async () => {
      const f = foto.files[0]; if (!f) return mostrar(e, { message: 'Toma o elige una foto.' });
      b.disabled = true; b.textContent = 'Subiendo…';
      try {
        const blob = await comprimir(f), id = crypto.randomUUID(), ruta = `${E.negocio.id}/evidencias/${id}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
        const up = await sb.storage.from('negocios').upload(ruta, blob, { contentType: blob.type });
        if (up.error) throw up.error;
        const { error } = await sb.from('evidencias').insert({ id, ruta, titulo: titulo.value.trim() || null, ref_tipo: ref.ref_tipo || null, ref_id: ref.ref_id || null });
        if (error) throw error;
        cerrar(); aviso('Foto guardada'); listo();
      } catch (x) { mostrar(e, x); } finally { b.disabled = false; b.textContent = 'Subir foto'; }
    });
    const cerrar = hoja('Agregar foto', [campo('Foto', foto), campo('Descripción', titulo), e, b]);
  }
  async function pEvidencias(c) {
    enCarga(c);
    const { data, error } = await sb.from('evidencias').select('id,ruta,titulo,ref_tipo,creado_en').order('creado_en', { ascending: false }).limit(60);
    if (error) return falla(c, error);
    const recargar = () => pEvidencias(c.replaceChildren() || c);
    const galeria = el('div', { class: 'galeria' });
    c.replaceChildren(puedeEscribir() ? boton('Agregar foto', () => subirEvidencia({}, recargar)) : null, data.length ? galeria : vacio('Sin fotos todavía. Úsalas como prueba de entregas o trabajos.'));
    if (!data.length) return;
    const { data: urls } = await sb.storage.from('negocios').createSignedUrls(data.map((d) => d.ruta), 3600);
    const url = Object.fromEntries((urls || []).map((u) => [u.path, u.signedUrl]));
    galeria.append(...data.map((d) => el('a', { href: url[d.ruta] || '#', target: '_blank', rel: 'noopener', class: 'foto' }, [
      el('img', { src: url[d.ruta] || '', alt: d.titulo || 'Evidencia', loading: 'lazy' }), el('span', { text: `${d.titulo || 'Sin título'} · ${dia(d.creado_en)}` })])));
  }

  // ===================== Catálogo =====================
  function pCatalogo(c) {
    const enlace = `https://app.knovagt.com/catalogo/?n=${E.negocio.slug}`;
    const texto = `Mira nuestro catálogo de ${E.negocio.nombre}: ${enlace}`;
    c.append(el('section', { class: 'panel' }, [
      el('h2', { text: 'Tu catálogo en línea' }),
      el('p', { class: 'ayuda', text: 'Tus clientes ven tus productos con foto y precio, y te piden por WhatsApp.' }),
      el('div', { class: 'renglon' }, [el('div', { class: 'info' }, [el('strong', { text: enlace })])]),
      el('div', { class: 'fila2' }, [
        el('button', { class: 'btn sec', text: 'Copiar enlace', on: async () => { try { await navigator.clipboard.writeText(enlace); aviso('Enlace copiado'); } catch { aviso(enlace); } } }),
        el('a', { class: 'btn sec', href: enlace, target: '_blank', rel: 'noopener', text: 'Verlo' })]),
      el('a', { class: 'btn acento ancho', href: `https://wa.me/?text=${encodeURIComponent(texto)}`, target: '_blank', rel: 'noopener', text: 'Compartir por WhatsApp' }),
    ]));

    // Carrito del catálogo: a qué WhatsApp llegan los pedidos y cómo entrega el negocio
    const aj = E.negocio.ajustes || {}, dueno = E.rol === 'dueno' && puedeEscribir();
    const wa = el('input', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', value: aj.whatsapp_pedidos || E.negocio.telefono || '', placeholder: 'Ej. 5555 1234', disabled: dueno ? null : '' });
    const sw = (txt, on) => { const i = el('input', { type: 'checkbox', disabled: dueno ? null : '' }); i.checked = on; return [i, el('label', { class: 'campo-switch' }, [i, el('span', { text: txt })])]; };
    const [dom, domL] = sw('Hago envíos a domicilio', aj.catalogo_domicilio !== false);
    const [rec, recL] = sw('Pueden recoger en mi negocio', aj.catalogo_recoger !== false);
    const notaC = el('input', { value: aj.catalogo_nota || '', maxlength: '200', placeholder: 'Ej. Envíos en la capital Q25, pago contra entrega', disabled: dueno ? null : '' });
    const errW = err();
    c.append(el('section', { class: 'panel' }, [
      el('h2', { text: 'Pedidos por WhatsApp' }),
      el('p', { class: 'ayuda', text: 'Tus clientes arman un carrito en el catálogo y el pedido te llega a este WhatsApp con su nombre, lo que pidió, el total y cómo lo quiere recibir.' }),
      campo('WhatsApp que recibe los pedidos', wa), domL, recL, campo('Aviso para tus clientes (opcional)', notaC), errW,
      dueno ? el('button', { class: 'btn ancho', text: 'Guardar', on: async (ev) => {
        const tel = wa.value.replace(/[^\d+]/g, '');
        if (tel && tel.replace(/\D/g, '').length < 8) { errW.textContent = 'Escribe el número completo (8 dígitos, o con código de país).'; errW.hidden = false; return; }
        if (!dom.checked && !rec.checked) { errW.textContent = 'Deja al menos una forma de entrega.'; errW.hidden = false; return; }
        ev.currentTarget.disabled = true;
        const e = await guardarAjustes({ whatsapp_pedidos: tel || null, catalogo_domicilio: dom.checked, catalogo_recoger: rec.checked, catalogo_nota: notaC.value.trim() || null });
        ev.currentTarget.disabled = false;
        if (e) mostrar(errW, e); else { errW.hidden = true; aviso(tel ? 'Listo. Los pedidos te llegarán a ese WhatsApp.' : 'Guardado. Sin número, el catálogo no recibe pedidos.'); }
      } }) : el('p', { class: 'ayuda', text: 'Solo el dueño puede cambiar estos datos.' })
    ]));

    // Lo que ve el cliente: el vendedor agrega, pone foto y decide qué se muestra
    const visible = (p) => p.extra?.catalogo !== false && !(p.extra?.sin_conteo && !Number(p.precio));
    let filtro = 'todos';
    const resumen = el('p', { class: 'ayuda' });
    const chips = el('div', { class: 'filtros-cat', role: 'group', 'aria-label': 'Filtrar' });
    const rejilla = el('div', { class: 'cat-rejilla' });
    const { caja, inp } = cajaBusca('Buscar producto', () => pintar());
    inp.value = ''; E.busca = '';
    const recargar = async () => { await cargarProductos(true); pintar(); };
    async function alternar(p) {
      const extra = { ...(p.extra || {}) };
      if (visible(p)) extra.catalogo = false; else delete extra.catalogo;
      if (!visible({ ...p, extra }) && extra.catalogo !== false) { aviso('Ponle precio para mostrarlo'); return; }
      const { error } = await sb.from('productos').update({ extra }).eq('id', p.id);
      if (error) { aviso(mensajeError(error)); return; }
      p.extra = extra; pintar(); aviso(visible(p) ? 'Ahora se muestra' : 'Oculto del catálogo');
    }
    function pintar() {
      const todos = E.productos || [];
      const vis = todos.filter(visible), conFoto = vis.filter((p) => p.foto);
      resumen.textContent = `${vis.length} de ${todos.length} productos se muestran · ${conFoto.length} con foto`;
      const opciones = [['todos', 'Todos'], ['visibles', 'Se muestran'], ['ocultos', 'Ocultos'], ['sinfoto', 'Sin foto']];
      chips.replaceChildren(...opciones.map(([k, t]) => el('button', { type: 'button', class: 'chip-filtro', 'aria-pressed': String(filtro === k), text: t, on: () => { filtro = k; pintar(); } })));
      const b = (inp.value || '').trim().toLowerCase();
      const lista = todos.filter((p) => (filtro === 'todos' || (filtro === 'visibles' ? visible(p) : filtro === 'ocultos' ? !visible(p) : visible(p) && !p.foto))
        && (!b || p.nombre.toLowerCase().includes(b)));
      if (!lista.length) { rejilla.replaceChildren(el('div', { class: 'vacio', text: todos.length ? 'Nada por aquí.' : 'Aún no tienes productos. Agrega el primero.' })); return; }
      rejilla.replaceChildren(...lista.map((p) => {
        const ve = visible(p);
        const foto = p.foto ? el('img', { src: p.foto, alt: '', loading: 'lazy' }) : el('span', { class: 'sin-foto', text: puedeEscribir() ? '+ Foto' : (p.nombre[0] || '?').toUpperCase() });
        return el('div', { class: 'cat-item' + (ve ? '' : ' oculto') }, [
          el('button', { type: 'button', class: 'cat-abrir', 'aria-label': 'Editar ' + p.nombre, on: () => puedeEscribir() ? K.hojaProducto(p, recargar) : null }, [
            foto, el('span', { class: 'cat-precio', text: q(p.precio) })]),
          el('div', { class: 'cat-pie' }, [
            el('span', { class: 'cat-nombre', text: p.nombre }),
            puedeEscribir() ? el('button', { type: 'button', class: 'cat-ojo', 'aria-pressed': String(ve), 'aria-label': ve ? 'Ocultar del catálogo' : 'Mostrar en el catálogo', title: ve ? 'Se muestra' : 'Oculto', on: () => alternar(p) },
              [icono(ve ? 'ojo' : 'ojo-no', 18)]) : null])
        ]);
      }));
    }
    c.append(el('section', { class: 'panel' }, [
      el('div', { class: 'cabeza-panel' }, [el('h2', { text: 'Lo que ve tu cliente' }),
        puedeEscribir() ? el('div', { class: 'fila-acciones' }, [
          el('button', { class: 'btn sec', 'aria-label': 'Escanear para agregar', title: 'Escanear para agregar', on: () => K.agregarEscaneando(recargar) }, icono('codigo', 20)),
          el('button', { class: 'btn', on: () => K.hojaProducto(null, recargar) }, [icono('mas', 20), 'Agregar'])]) : null]),
      resumen, el('p', { class: 'ayuda', text: 'Toca un producto para subirle foto, categoría o descripción. El ojo lo muestra u oculta.' }),
      caja, chips, rejilla
    ]));
    rejilla.append(el('div', { class: 'vacio', text: 'Cargando…' }));
    cargarProductos().then(pintar).catch((e) => rejilla.replaceChildren(el('p', { class: 'error', text: mensajeError(e) })));
  }

  // ===================== Asistente con IA (v5.1) =====================
  // Una sola conversación por sesión, que se usa en tres lugares: la pantalla Asistente,
  // la búsqueda del inicio (estilo buscador) y el botón flotante del inicio (otros estilos).
  // Cuenta consultas del mes: 1,500 incluidas; el exceso va a la siguiente mensualidad.
  const IA = { historial: [], ocupado: false };
  const fmt = (x) => Number(x || 0).toLocaleString('es-GT');
  // El orbe va sobre la tarjeta clara: tinta del botón del negocio sobre blanco
  const colores = () => ({ tinta: E.negocio.tema?.boton || '#0B1F3A', fondo: E.negocio.tema?.tarjeta || '#FFFFFF' });
  const orbeIA = (estado, px) => el('canvas', { 'data-orbe': estado, 'data-tinta': colores().tinta, 'data-fondo': colores().fondo, style: `width:${px}px;height:${px}px;flex:none`, 'aria-hidden': 'true' });
  const montar = (n) => window.KnovaOrbe?.montarTodos?.(n);
  const claveResumen = () => `knova-ia-resumen-${E.negocio.id}-${hoyLocal()}`;
  const resumenGuardado = () => { try { return localStorage.getItem(claveResumen()); } catch { return null; } };

  async function llamarIA(cuerpo) {
    const { data, error } = await sb.functions.invoke('asistente', { body: cuerpo });
    if (!error) return data;
    let det = null; try { det = await error.context?.json?.(); } catch { /* sin cuerpo */ }
    const e = new Error(det?.error || 'No pude conectar con el asistente. Revisa tu internet e intenta de nuevo.'); e.motivo = det?.motivo; throw e;
  }

  // Crea la conversación. op: { cabeza, uso, sugerencias, compacto, alto, inicial, resumenAuto }
  function crearChatIA(op = {}) {
    const n = E.negocio;
    const raizIA = el('div', { class: 'ia' + (op.compacto ? ' compacto' : '') });
    const orbeCab = orbeIA('breathing', 52);
    const chat = el('div', { class: 'ia-chat', 'aria-live': 'polite', style: op.alto ? `max-height:${op.alto}` : null });
    const inp = el('input', { type: 'text', placeholder: 'Pregúntale a tu negocio…', 'aria-label': 'Pregunta para la IA', maxlength: '500', enterkeyhint: 'send' });
    const enviarBtn = el('button', { type: 'submit', class: 'ia-enviar', 'aria-label': 'Enviar' });
    enviarBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    const fondoBtn = el('button', { type: 'button', class: 'ia-fondo', 'aria-pressed': 'false', title: 'Respuesta más detallada (cuenta como 5 consultas)' }, '✦ A fondo');
    fondoBtn.addEventListener('click', () => fondoBtn.setAttribute('aria-pressed', String(fondoBtn.getAttribute('aria-pressed') !== 'true')));
    const form = el('form', { class: 'ia-escribir' }, [fondoBtn, inp, enviarBtn]);
    const usoPill = el('button', { type: 'button', class: 'ia-uso-pill', hidden: '' });
    const usoCaja = el('div', { class: 'ia-uso', hidden: '' });
    usoPill.addEventListener('click', () => { usoCaja.hidden = !usoCaja.hidden; });
    const sinRed = el('div', { class: 'ia-sinred', hidden: navigator.onLine ? '' : null, text: 'Sin internet: la IA necesita conexión. El resto de la app sigue funcionando.' });

    const ponerOrbe = (estado) => { orbeCab.dataset.orbe = estado; montar(orbeCab.parentNode || raizIA); };
    const burbuja = (quien, t) => {
      const fila = el('div', { class: 'ia-fila ' + quien });
      const b = el('div', { class: 'ia-msj' });
      if (t == null) b.append(el('span', { class: 'ia-puntos', 'aria-label': 'Pensando' }, [el('i'), el('i'), el('i')])); else b.textContent = t;
      if (quien === 'ella') fila.append(orbeIA(t == null ? 'working' : 'breathing', 22));
      fila.append(b); chat.append(fila); montar(fila); chat.scrollTop = chat.scrollHeight;
      return { fila, b };
    };
    const responder = (m, t) => { m.b.replaceChildren(); m.b.textContent = t; const o = m.fila.querySelector('canvas'); if (o) { o.dataset.orbe = 'breathing'; montar(m.fila); } chat.scrollTop = chat.scrollHeight; };

    function pintarUso(u) {
      if (!u || op.uso === false) return;
      const pct = Math.min(100, Math.round((u.usadas / u.incluidas) * 100));
      const extra = Math.max(0, u.usadas - u.incluidas);
      const cargo = Math.ceil(extra / (u.bloque || 100)) * (u.precio_bloque ?? 5);
      usoPill.hidden = false;
      usoPill.className = 'ia-uso-pill' + (pct >= 100 ? ' mal' : pct >= 80 ? ' alerta' : '');
      usoPill.replaceChildren(el('i', { style: `--p:${pct}%` }), `${fmt(u.usadas)} / ${fmt(u.incluidas)}`);
      const partes = [
        el('strong', { text: `Este mes llevas ${fmt(u.usadas)} de ${fmt(u.incluidas)} consultas incluidas` }),
        el('div', { class: 'ia-barra' }, [el('i', { style: `width:${pct}%` })]),
        el('span', { text: extra > 0 ? `Extra: ${fmt(extra)} consultas = ${q(cargo)} en tu próxima mensualidad.` : `Si pasas de ${fmt(u.incluidas)}, cada ${u.bloque || 100} consultas extra cuestan Q${u.precio_bloque ?? 5}.` })
      ];
      if (E.rol === 'dueno' && u.tope_max) {
        const sel = el('select', { 'aria-label': 'Tope de consultas del mes' }, [1500, 3000, 4500, 7500, 10000, 15000].filter((x) => x <= u.tope_max)
          .map((x) => el('option', { value: String(x), text: `Tope: ${fmt(x)} consultas${x > u.incluidas ? ` (hasta ${q(Math.ceil((x - u.incluidas) / (u.bloque || 100)) * (u.precio_bloque ?? 5))} extra)` : ' (sin cobro extra)'}`, ...(x === u.tope ? { selected: '' } : {}) })));
        sel.addEventListener('change', async () => { const { error } = await sb.rpc('ia_cambiar_tope', { p_tope: Number(sel.value) }); aviso(error ? mensajeError(error) : 'Tope guardado'); cargarUso(); });
        partes.push(sel);
      }
      usoCaja.replaceChildren(...partes);
      if (pct >= 100) usoCaja.hidden = false;
    }
    async function cargarUso() { if (op.uso === false) return; try { const { data } = await sb.rpc('ia_estado'); pintarUso(data); } catch { /* sin conexión */ } }

    async function preguntar(texto, modo) {
      if (IA.ocupado) return;
      if (!navigator.onLine) return aviso('La IA necesita internet.');
      const t = (texto || '').trim();
      if (!modo && !t) return;
      IA.ocupado = true; ponerOrbe('working'); enviarBtn.disabled = true;
      if (!modo) { burbuja('yo', t); IA.historial.push({ rol: 'yo', texto: t }); inp.value = ''; }
      const m = burbuja('ella', null);
      try {
        const r = await llamarIA(modo === 'resumen' ? { modo: 'resumen' } : { mensajes: IA.historial.slice(-10), a_fondo: fondoBtn.getAttribute('aria-pressed') === 'true' });
        responder(m, r.texto);
        if (modo === 'resumen') { try { localStorage.setItem(claveResumen(), r.texto); } catch { /* sin almacenamiento */ } }
        else IA.historial.push({ rol: 'ella', texto: r.texto });
        fondoBtn.setAttribute('aria-pressed', 'false');
      } catch (e) {
        responder(m, e.message + (e.motivo === 'tope' && E.rol === 'dueno' ? ' Puedes subir tu tope tocando tu consumo arriba.' : ''));
        m.b.classList.add('error');
        if (!modo) IA.historial.pop();
      } finally { IA.ocupado = false; enviarBtn.disabled = false; ponerOrbe(navigator.onLine ? 'breathing' : 'connecting'); cargarUso(); }
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); preguntar(inp.value); });

    const sugerencias = ['Resumen de hoy', '¿Cuánto vendí hoy?', '¿Qué se está acabando?', '¿Quién me debe?', '¿Cómo voy contra la semana pasada?', '¿Qué es lo más vendido?'];
    const chips = op.sugerencias === false ? null : el('div', { class: 'ia-sugerencias' }, sugerencias.map((s) => el('button', { type: 'button', on: () => s === 'Resumen de hoy' ? (resumenGuardado() ? burbuja('ella', resumenGuardado()) : preguntar('', 'resumen')) : preguntar(s), text: s })));
    const red = () => { sinRed.hidden = navigator.onLine; ponerOrbe(navigator.onLine ? 'breathing' : 'connecting'); };
    window.addEventListener('online', red); window.addEventListener('offline', red);

    raizIA.append(...[
      op.cabeza === false ? null : el('div', { class: 'ia-cabeza' }, [orbeCab, el('div', { class: 'ia-titulo' }, [el('strong', { text: 'Tu asistente' }), el('span', { text: 'Responde con los datos de tu negocio' })]), usoPill]),
      usoCaja, sinRed, chat, chips, form].filter(Boolean));

    // Lo que ya se habló en esta sesión
    if (IA.historial.length) IA.historial.forEach((m) => burbuja(m.rol, m.texto));
    else if (op.inicial) { /* se pregunta abajo */ }
    else if (resumenGuardado()) burbuja('ella', resumenGuardado());
    else if (op.resumenAuto && ['dueno', 'encargado'].includes(E.rol) && navigator.onLine) setTimeout(() => preguntar('', 'resumen'), 0);
    else burbuja('ella', `Hola 👋 Soy el asistente de ${n.nombre}. Pregúntame por ventas, existencias, clientes, citas o lo que necesites saber.`);
    if (op.inicial) setTimeout(() => preguntar(op.inicial), 0);
    red(); cargarUso();
    // Los orbes solo se animan ya puestos en la página
    requestAnimationFrame(() => requestAnimationFrame(() => { raizIA.querySelectorAll('canvas').forEach((x) => { x._firma = null; }); montar(raizIA); }));
    return { nodo: raizIA, preguntar, enfocar: () => inp.focus() };
  }

  // Panel que sube con la conversación (botón flotante del inicio y "seguir conversando")
  function hojaIA(inicial) {
    const conv = crearChatIA({ alto: 'min(52vh,520px)', inicial });
    const cerrar = hoja('Asistente con IA', [conv.nodo]);
    [...document.querySelectorAll('.hoja-fondo .hoja')].at(-1)?.classList.add('hoja-ia');
    setTimeout(() => conv.enfocar(), 60);
    return cerrar;
  }
  K.chatIA = crearChatIA; K.hojaIA = hojaIA;

  function pAsistente(c) {
    c.append(crearChatIA({ resumenAuto: true, alto: 'min(56vh,620px)' }).nodo);
  }

  // ===================== Avisos por WhatsApp =====================
  async function pWhatsapp(c) {
    enCarga(c);
    try { await cargarClientes(); } catch (e) { return falla(c, e); }
    const plantillas = E.negocio.ajustes?.whatsapp?.plantillas || {
      listo: 'Hola {nombre}, tu pedido está listo. Te esperamos en {negocio}.',
      cobro: 'Hola {nombre}, te recordamos tu saldo pendiente con {negocio}. ¡Gracias!',
      promo: 'Hola {nombre}, esta semana tenemos promoción en {negocio}. ¡Te esperamos!'
    };
    let usar = 'listo';
    const area = el('textarea', { rows: '3', style: 'width:100%' });
    const pintarPlantilla = () => { area.value = plantillas[usar]; };
    const tabs = el('div', { class: 'filtros' });
    const pintarTabs = () => tabs.replaceChildren(...[['listo', 'Pedido listo'], ['cobro', 'Recordar pago'], ['promo', 'Promoción']].map(([k, t]) => el('button', { 'aria-pressed': String(usar === k), on: () => { plantillas[usar] = area.value; usar = k; pintarTabs(); pintarPlantilla(); }, text: t })));
    const lista = el('div', { class: 'lista' });
    const pintar = () => {
      const xs = filtrar(E.clientes.filter((x) => telWa(x.telefono)), E.busca, ['nombre', 'telefono']);
      lista.replaceChildren(...xs.map((x) => el('a', { class: 'renglon', target: '_blank', rel: 'noopener', href: '#', on: (ev) => {
        ev.currentTarget.href = `https://wa.me/${telWa(x.telefono)}?text=${encodeURIComponent(area.value.replaceAll('{nombre}', x.nombre.split(' ')[0]).replaceAll('{negocio}', E.negocio.nombre))}`;
      } }, [el('div', { class: 'info' }, [el('strong', { text: x.nombre }), el('span', { text: x.telefono })]), icono('whatsapp', 20)])));
      if (!xs.length) lista.append(vacio('Ningún cliente tiene teléfono todavía.'));
    };
    const { caja } = cajaBusca('Buscar cliente', pintar);
    c.replaceChildren(
      el('p', { class: 'ayuda', text: 'Toca un cliente y se abre WhatsApp con el mensaje listo. Los avisos automáticos (sin tocar nada) se activan cuando conectemos WhatsApp Business de tu negocio.' }),
      tabs, area, E.rol === 'dueno' ? el('button', { class: 'btn sec ancho', text: 'Guardar mensajes', on: async () => { plantillas[usar] = area.value; const e = await guardarAjustes({ whatsapp: { ...(E.negocio.ajustes?.whatsapp || {}), plantillas } }); aviso(e ? mensajeError(e) : 'Mensajes guardados'); } }) : null,
      el('div', { class: 'barra-acciones' }, [caja]), lista);
    pintarTabs(); pintarPlantilla(); pintar();
  }

  // ===================== Factura electrónica (FEL) =====================
  async function pFel(c) {
    enCarga(c);
    const fel = E.negocio.ajustes?.fel || {};
    const { data } = await sb.from('ventas').select('fel_estado').gte('creado_en', new Date(Date.now() - 30 * 864e5).toISOString()).limit(5000);
    const cuenta = {}; (data || []).forEach((v) => { cuenta[v.fel_estado] = (cuenta[v.fel_estado] || 0) + 1; });
    const nit = el('input', { value: fel.nit || '', placeholder: 'NIT del negocio' }), nombre = el('input', { value: fel.nombre || '', placeholder: 'Nombre comercial ante la SAT' });
    const cert = el('select', {}, ['', 'INFILE', 'Digifact', 'G4S', 'Megaprint', 'Otro'].map((x) => el('option', { value: x, text: x || 'Elige tu certificador', selected: x === fel.certificador })));
    const listo = fel.activo === true;
    c.replaceChildren(
      el('section', { class: 'panel' }, [el('h2', { text: listo ? 'FEL activa' : 'FEL en preparación' }),
        el('p', { class: 'ayuda', text: listo ? 'Tus ventas se certifican ante la SAT al cobrar.' : 'Para facturar necesitas contrato con un certificador autorizado por la SAT. Llena tus datos y nosotros lo conectamos. Mientras tanto tus ventas se guardan con NIT para facturarlas después.' })]),
      el('section', { class: 'cifras' }, [cifra('Ventas 30 días', String((data || []).length)), cifra('Certificadas', String(cuenta.certificada || 0)), cifra('Por certificar', String(cuenta.pendiente || 0)), cifra('Con error', String(cuenta.error || 0))]),
      el('div', { class: 'fila2' }, [campo('NIT', nit), campo('Nombre comercial', nombre)]), campo('Certificador', cert),
      E.rol === 'dueno' ? el('button', { class: 'btn acento ancho', text: 'Guardar y pedir activación', on: async () => {
        const e = await guardarAjustes({ fel: { ...fel, nit: nit.value.trim(), nombre: nombre.value.trim(), certificador: cert.value } });
        if (e) return aviso(mensajeError(e));
        await sb.rpc('solicitar', { p_tipo: 'otro', p_referencia: 'fel', p_detalle: `Activar FEL · NIT ${nit.value.trim()} · ${cert.value}` });
        aviso('Guardado. Te escribimos para activarla.');
      } }) : null,
      PAGO?.whatsapp ? el('a', { class: 'btn sec ancho', href: `https://wa.me/${PAGO.whatsapp}?text=${encodeURIComponent('Hola, quiero activar la factura electrónica en ' + E.negocio.slug)}`, target: '_blank', rel: 'noopener', text: 'Hablar con KNOVA' }) : null);
  }

  const C = 'Compras y producción', V = 'Clientes y ventas', X = 'Conexiones';
  return {
    proveedores:  { nombre: 'Compras',        icono: 'proveedores',  desc: 'Proveedores y lo que compras', modulo: 'proveedores', extra: true, grupo: C, pintar: pProveedores },
    recetas:      { nombre: 'Recetas',        icono: 'recetas',      desc: 'Producción y costo real', modulo: 'recetas',          extra: true, grupo: C, pintar: pRecetas },
    lotes:        { nombre: 'Lotes',          icono: 'lotes',        desc: 'Lo que está por vencer', modulo: 'lotes',             extra: true, grupo: C, pintar: pLotes },
    cotizaciones: { nombre: 'Cotizaciones',   icono: 'cotizaciones', desc: 'Precios en PDF o WhatsApp', modulo: 'cotizaciones',   extra: true, grupo: V, pintar: pCotizaciones },
    lealtad:      { nombre: 'Puntos',         icono: 'lealtad',      desc: 'Tus clientes juntan puntos', modulo: 'lealtad',       extra: true, grupo: V, pintar: pLealtad },
    servicios:    { nombre: 'Servicios',      icono: 'servicios',    desc: 'Pedidos y trabajos por fases', modulo: 'servicios',   extra: true, grupo: V, pintar: pServicios },
    crm:          { nombre: 'Seguimientos',   icono: 'crm',          desc: 'A quién llamar y cuándo', modulo: 'crm',              extra: true, grupo: V, pintar: pCrm },
    evidencias:   { nombre: 'Fotos',          icono: 'evidencias',   desc: 'Pruebas de entregas y trabajos', modulo: 'evidencias', extra: true, grupo: V, pintar: pEvidencias },
    catalogo:     { nombre: 'Catálogo',       icono: 'catalogo',     desc: 'Tus productos en un enlace', modulo: 'catalogo',      extra: true, grupo: X, pintar: pCatalogo },
    asistente:    { nombre: 'Asistente',      icono: 'asistente',    desc: 'Pregúntale a tu app', modulo: 'asistente',            extra: true, grupo: X, pintar: pAsistente },
    whatsapp:     { nombre: 'WhatsApp',       icono: 'whatsapp',     desc: 'Avisos a tus clientes', modulo: 'whatsapp',           extra: true, grupo: X, pintar: pWhatsapp },
    fel:          { nombre: 'Factura (FEL)',  icono: 'fel',          desc: 'Factura electrónica SAT', modulo: 'fel',              extra: true, grupo: X, pintar: pFel }
  };
}
