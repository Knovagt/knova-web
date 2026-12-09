// KNOVA · Tutorial de la app
// Una guía por pantalla y por módulo, más guías generales (cómo moverse, activar módulos, pedir cosas…).
// Se abre sola la primera vez que alguien entra a cada pantalla (se puede apagar) y todas se pueden ver en Ajustes.
// Lo que ya vio cada persona se guarda en su teléfono.

// paso: { t: título, d: explicación, boton?: texto de un botón de la pantalla que se resalta }
const GENERALES = {
  bienvenida: { titulo: 'Bienvenido a tu app', icono: 'inicio', pasos: [
    { t: 'Todo tu negocio en un lugar', d: 'Aquí vendes, llevas tu inventario, tus clientes y todo lo que activaste para tu negocio. Funciona en el celular y en la computadora.' },
    { t: 'El inicio', d: 'En el inicio ves cómo va el día (lo vendido, las ventas y lo que se está acabando) y los accesos a tus pantallas.' },
    { t: 'El menú', d: 'Abajo (o a un lado en computadora) está el menú con lo de todos los días: Vender, Productos, Ventas y Clientes. Lo demás vive en "Más".' },
    { t: 'Volver', d: 'La flecha de arriba a la izquierda te regresa al inicio desde cualquier pantalla.' },
    { t: 'Ayuda en cada pantalla', d: 'El botón "?" de arriba a la derecha abre la guía de la pantalla donde estás. Todas las guías están en Ajustes › Tutorial y ayuda.' }
  ] },
  modulos: { titulo: 'Cómo activar módulos', icono: 'cuadricula', pasos: [
    { t: 'Qué es un módulo', d: 'Cada herramienta extra (Corte de caja, Citas, Gastos, Catálogo…) es un módulo. Tu plan trae una caja con espacios: los módulos que caben ahí van incluidos.' },
    { t: 'Ver los que tienes', d: 'En Ajustes › Módulos ves cuántos tienes activos y cuáles son.' },
    { t: 'Agregar uno', d: 'Toca "Agregar módulos a mi app". Verás los que puedes sumar, con su precio o "Gratis" si todavía te quedan espacios libres en tu caja.' },
    { t: 'Pedirlo', d: 'Toca "Lo quiero" y luego "Pedirlo". Si tiene costo, te mostramos cómo pagar; si es gratis, solo lo pides.' },
    { t: 'Se activa', d: 'Lo activamos en cuanto confirmamos tu pedido o tu pago y te avisamos. Aparece solo en "Más" o en el menú, sin que tengas que hacer nada.' },
    { t: 'Solo el dueño', d: 'Solo la cuenta del dueño puede pedir módulos. Los encargados y empleados no ven ese botón.' }
  ] },
  pedir: { titulo: 'Cómo pedir ayuda, cambios o extras', icono: 'ajustes', pasos: [
    { t: 'Módulos nuevos', d: 'Se piden desde Ajustes › "Agregar módulos a mi app" (mira la guía "Cómo activar módulos").' },
    { t: 'Ayuda o dudas', d: 'En Ajustes, abajo, toca "Pedir ayuda por WhatsApp". Se abre un chat con KNOVA con el nombre de tu app ya escrito.' },
    { t: 'Cambiar de plan o de diseño', d: 'Pídelo por ese mismo WhatsApp: cambio de plan, más usuarios, un estilo distinto o una función que necesites.' },
    { t: 'Pagos de tu mensualidad', d: 'Si tu pago está pendiente verás un aviso arriba. Tienes unos días de gracia; después la app queda en solo lectura (ves tus datos pero no puedes registrar) hasta que se confirme el pago.' }
  ] },
  personalizar: { titulo: 'Personaliza tu app', icono: 'ajustes', soloDueno: true, pasos: [
    { t: 'Tu marca', d: 'En Ajustes › Tu marca subes tu logo (o usas tus iniciales), eliges el color y la imagen de fondo. Toca "Guardar mi marca".' },
    { t: 'Nombres de las pantallas', d: 'En "Nombres de las pantallas" puedes llamar a cada sección como en tu negocio, por ejemplo "Servicios" en vez de "Productos". Tus datos no cambian.' },
    { t: 'Efectos', d: 'En "Efectos" eliges sonidos, la velocidad de las animaciones, qué pasa al cerrar una venta (confeti, brillos…) y el fondo. Prueba con "Probar una venta" y luego "Guardar efectos".' },
    { t: 'Instálala', d: 'En "Instalar en tu celular" la pones en tu pantalla de inicio como cualquier app: abre a pantalla completa y funciona sin internet.' }
  ] },
  equipo: { titulo: 'Tu equipo y sus permisos', icono: 'clientes', pasos: [
    { t: 'Invitar', d: 'Con el módulo Usuarios, toca "Invitar persona", escribe su correo y elige su rol. Esa persona entra al enlace de tu app con ese correo.' },
    { t: 'Los roles', d: 'Dueño: todo. Encargado: todo menos usuarios. Empleado: vender, clientes, caja, asistencia, citas y garantías; ve el inventario pero no lo cambia.' },
    { t: 'Lo que ve cada uno', d: 'Cada persona solo ve las pantallas que puede usar. Si alguien no encuentra algo, revisa su rol.' },
    { t: 'Sucursales', d: 'Si tienes el módulo Sucursales, cada local lleva su inventario y sus ventas, y cada persona trabaja en la suya.' }
  ] },
  sin_internet: { titulo: 'Vender sin internet', icono: 'vender', pasos: [
    { t: 'Sigue vendiendo', d: 'Si se va la señal, verás un aviso arriba. Puedes seguir cobrando en Vender con normalidad.' },
    { t: 'Se suben solas', d: 'Las ventas hechas sin internet se guardan en el teléfono y se suben solas cuando vuelve la señal. El aviso te dice cuántas faltan.' },
    { t: 'Si alguna falla', d: 'Si el sistema no acepta alguna (por ejemplo, un producto que se borró), aparece un aviso rojo. Tócalo para revisarlas.' },
    { t: 'Ojo', d: 'No borres los datos del navegador ni cierres sesión mientras haya ventas por subir.' }
  ] }
};

// Guías de cada pantalla (la clave es la misma de la pantalla)
const PANTALLA = {
  inicio: { pasos: [
    { t: 'Tu resumen del día', d: 'Arriba ves lo vendido hoy, cuántas ventas llevas, tus productos y cuántos están por acabarse.' },
    { t: 'Accesos', d: 'Las tarjetas te llevan a cada pantalla. "Más" tiene todas tus herramientas extra y Ajustes.' },
    { t: 'Últimas ventas', d: 'Abajo aparecen las ventas más recientes; toca una para ver su detalle.' }
  ] },
  vender: { pasos: [
    { t: 'Agrega productos', d: 'Toca un producto para sumarlo a la venta. Cada toque suma uno. Debajo de cada uno ves cuántos quedan.' },
    { t: 'Escanear', d: 'Con "Escanear" lees el código de barras con la cámara o un lector USB.', boton: 'Escanear' },
    { t: 'Revisa', d: 'Abajo ves el total; toca "ver detalle" para cambiar cantidades o quitar algo.' },
    { t: 'Cobra', d: 'Toca "Cobrar", elige cómo paga (efectivo, tarjeta, transferencia) y, si quieres, el cliente y su NIT. Con efectivo escribe con cuánto paga y te dice el vuelto.' },
    { t: 'Fiado y apartados', d: 'Si tienes "Por cobrar", al cobrar puedes elegir "Al crédito" o "Apartado" con anticipo. Las promociones aparecen como botones de descuento.' },
    { t: 'Confirma', d: 'Toca "Confirmar cobro". El inventario se descuenta solo.' }
  ] },
  productos: { pasos: [
    { t: 'Tu inventario', d: 'Aquí están todos tus productos con su precio y cuántos tienes. Usa el buscador para encontrar uno rápido.' },
    { t: 'Nuevo producto', d: 'Toca "Nuevo": nombre, precio, costo y cuántos tienes ahora. Lo demás es opcional.', boton: 'Nuevo' },
    { t: 'Código de barras', d: 'Arriba en la ficha puedes escanear el código. Si es un producto de marca, a veces el nombre se llena solo.' },
    { t: 'Aviso de mínimo', d: 'En "Avisar cuando queden" pones el mínimo: cuando baje de ahí, aparece en "Por acabarse" y en "Por pedir".' },
    { t: 'Grupos y lo que no se cuenta', d: '"Es un grupo" es para servicios o combos que gastan otros productos (ej. Gelish lleva base, color y top). Apaga "Contar existencias" en lo que no se puede medir (ej. el gel por servicio).' },
    { t: 'Foto y categoría', d: 'Si tienes Catálogo, súbele foto, categoría y descripción para que tus clientes lo vean bonito.' }
  ] },
  ventas: { pasos: [
    { t: 'Tu historial', d: 'Aquí está cada venta con su número, fecha y total.' },
    { t: 'Detalle', d: 'Toca una venta para ver qué se vendió y cómo se pagó.' },
    { t: 'Anular', d: 'Desde el detalle, el dueño o encargado puede anular una venta; el inventario regresa solo.' }
  ] },
  clientes: { pasos: [
    { t: 'Tu cartera', d: 'Guarda a tus clientes con teléfono, NIT y correo.' },
    { t: 'Nuevo cliente', d: 'Toca "Nuevo" y llena sus datos. Solo el nombre es obligatorio.', boton: 'Nuevo' },
    { t: 'Úsalos al cobrar', d: 'Al cobrar eliges al cliente: así se guarda su NIT, junta puntos y puedes fiarle o apartarle.' }
  ] },
  ajustes: { pasos: [
    { t: 'Tu negocio y tu cuenta', d: 'Arriba ves el enlace de tu app, si está activa y con qué cuenta entraste.' },
    { t: 'Módulos', d: 'Ves cuáles tienes y, si eres dueño, puedes agregar más.' },
    { t: 'Tu marca, nombres y efectos', d: 'Cambia logo, colores, cómo se llama cada pantalla, sonidos y animaciones.' },
    { t: 'Tutorial y ayuda', d: 'Aquí encuentras todas las guías y puedes prender o apagar que se abran solas.' },
    { t: 'Ayuda y salir', d: 'Abajo: "Pedir ayuda por WhatsApp" y "Cerrar sesión".' }
  ] },
  caja: { pasos: [
    { t: 'Abre la caja', d: 'Al empezar el turno abre la caja con el efectivo con que inicias.' },
    { t: 'Durante el día', d: 'Ves cuánto entró en efectivo, tarjeta y transferencia, y cuánto debe haber en caja.' },
    { t: 'Corte', d: 'Al terminar toca "Hacer corte y cerrar", cuenta el efectivo y escribe lo que hay. Te dice si sobra o falta.', boton: 'Hacer corte' },
    { t: 'Historial', d: 'En "Cortes anteriores" quedan todos los cortes con su diferencia.' }
  ] },
  reportes: { pasos: [
    { t: 'Elige el periodo', d: 'Arriba: Hoy, 7 días, 30 días o 3 meses.' },
    { t: 'Números clave', d: 'Lo vendido, cuántas ventas, el ticket promedio y la ganancia aproximada (precio menos costo).' },
    { t: 'Lo más vendido', d: 'Tus productos estrella, cómo te pagan y lo que está por acabarse.' }
  ] },
  usuarios: { pasos: [
    { t: 'Invitar', d: 'Toca "Invitar persona", escribe su correo y elige el rol: Encargado o Empleado.', boton: 'Invitar persona' },
    { t: 'Cómo entra', d: 'La persona abre el enlace de tu app y entra con ese correo; le llega un enlace, sin contraseñas.' },
    { t: 'PIN y dispositivos', d: 'Puedes darle un PIN para cambiar de usuario rápido en un mismo teléfono de la tienda.' },
    { t: 'Quitar acceso', d: 'Toca a la persona para cambiar su rol o desactivarla.' }
  ] },
  sucursales: { pasos: [
    { t: 'Cada local por separado', d: 'Cada sucursal tiene su propio inventario y sus propias ventas.' },
    { t: 'Nueva sucursal', d: 'Toca "Nueva sucursal" y ponle nombre y dirección.', boton: 'Nueva sucursal' },
    { t: 'Cambiar de sucursal', d: 'Toca una sucursal para trabajar con ella. "Aquí estás" marca la actual.' }
  ] },
  asistencia: { pasos: [
    { t: 'Marca tu entrada', d: 'Al llegar toca "Marcar entrada" y al irte "Marcar salida".' },
    { t: 'Tus marcas', d: 'Ves tus últimas entradas y salidas con la hora.' },
    { t: 'Tu equipo', d: 'El dueño ve las horas de cada persona y lo que vendió. Pon el % de comisión y la app calcula cuánto le toca.' }
  ] },
  codigos: { pasos: [
    { t: 'Asigna códigos', d: 'Toca "Asignar" en un producto y escanea su código una sola vez.' },
    { t: 'Vende escaneando', d: 'Después, en Vender tocas "Escanear" o usas un lector USB y el producto se agrega solo.' },
    { t: 'Faltantes', d: 'Arriba te dice cuántos productos no tienen código todavía.' }
  ] },
  mermas: { pasos: [
    { t: 'Registra lo que se pierde', d: 'Toca "Registrar merma", elige el producto, la cantidad y por qué (se quemó, se venció, se rompió).', boton: 'Registrar merma' },
    { t: 'Se descuenta', d: 'El inventario baja solo y la pérdida se calcula con el costo.' },
    { t: 'Resumen', d: 'Ves cuánto has perdido en el mes para tomar decisiones.' }
  ] },
  conteo: { pasos: [
    { t: 'Cuenta tu estante', d: 'Escribe lo que cuentas de cada producto junto a lo que dice el sistema.' },
    { t: 'Solo lo que no cuadra', d: 'Deja vacío lo que está bien. Toca "Ajustar inventario" y solo se corrige lo diferente.', boton: 'Ajustar inventario' }
  ] },
  costos: { pasos: [
    { t: '¿A cuánto lo vendo?', d: 'Escribe lo que te cuesta y la ganancia que quieres (%): te sugiere el precio.' },
    { t: 'Margen de tus productos', d: 'Verde: 30% o más. Amarillo: 10 a 30%. Rojo: menos de 10%.' },
    { t: 'Costo al día', d: 'El costo se actualiza con tus compras y tus recetas.' }
  ] },
  reabastecer: { pasos: [
    { t: 'Lo que se acaba', d: 'Aparece lo que está en su mínimo o menos, y lo agotado.' },
    { t: 'Cantidades', d: 'Sugerimos pedir hasta el doble del mínimo; cambia la cantidad si quieres.' },
    { t: 'Haz el pedido', d: 'Elige el proveedor y toca "Mandar pedido por WhatsApp", o "Copiar lista".' },
    { t: 'El mínimo', d: 'El mínimo de cada producto se pone en Productos › "Avisar cuando queden".' }
  ] },
  proveedores: { pasos: [
    { t: 'Tus proveedores', d: 'Toca "Nuevo proveedor" para guardar a quién le compras.', boton: 'Nuevo proveedor' },
    { t: 'Registra una compra', d: 'Toca "Registrar compra", elige proveedor, productos, cantidades y costo. El inventario sube y el costo se actualiza.', boton: 'Registrar compra' },
    { t: 'Historial', d: 'Abajo ves tus últimas compras.' }
  ] },
  recetas: { pasos: [
    { t: 'Nueva receta', d: 'Anota qué insumos lleva un producto y cuánto rinde.', boton: 'Nueva receta' },
    { t: 'Producir', d: 'Al producir, se descuentan los insumos y se suma lo que hiciste, con su costo real.' },
    { t: 'Costo por unidad', d: 'Cada receta te dice cuánto cuesta cada unidad y tu margen.' }
  ] },
  lotes: { pasos: [
    { t: 'Registra lotes', d: 'Toca "Nuevo lote" con la cantidad y la fecha en que vence.', boton: 'Nuevo lote' },
    { t: 'Alertas', d: 'Ves lo vencido y lo que vence en los próximos 7 días.' },
    { t: 'Termina', d: 'Marca "Terminado" cuando se acabe el lote.' }
  ] },
  cotizaciones: { pasos: [
    { t: 'Nueva cotización', d: 'Toca "Nueva cotización", elige al cliente y agrega productos con su precio.', boton: 'Nueva cotización' },
    { t: 'Envíala', d: 'Compártela por WhatsApp o en PDF.' },
    { t: 'Seguimiento', d: 'Cambia su estado (enviada, aceptada…) y conviértela en venta cuando el cliente acepte.' }
  ] },
  lealtad: { pasos: [
    { t: 'La regla', d: 'Define cuántos quetzales valen 1 punto y toca "Guardar".' },
    { t: 'Juntan solos', d: 'Al cobrar, elige al cliente y sus puntos se suman.' },
    { t: 'Canjear', d: 'Aquí ves los puntos de cada cliente y los canjeas cuando quiera usarlos.' }
  ] },
  servicios: { pasos: [
    { t: 'Nuevo servicio', d: 'Para trabajos por fases (un pastel, una reparación): toca "Nuevo servicio", elige cliente y fases.', boton: 'Nuevo servicio' },
    { t: 'Avanza fases', d: 'Toca el servicio para pasarlo a la siguiente fase. Ves en qué va cada uno.' },
    { t: 'Terminados', d: 'Al terminar pasa a "Terminados".' }
  ] },
  crm: { pasos: [
    { t: 'A quién llamar', d: 'Toca "Nuevo seguimiento", elige al cliente, qué hacer (llamar, visitar…) y cuándo.', boton: 'Nuevo seguimiento' },
    { t: 'Para hoy', d: 'Arriba ves lo de hoy y lo atrasado.' },
    { t: 'Listo', d: 'Toca "Hecho" cuando lo hagas.' }
  ] },
  evidencias: { pasos: [
    { t: 'Fotos de prueba', d: 'Toca "Agregar foto" para guardar la foto de una entrega o un trabajo terminado.', boton: 'Agregar foto' },
    { t: 'Ordenadas', d: 'Quedan con su tipo y fecha por si las necesitas después.' }
  ] },
  citas: { pasos: [
    { t: 'Nueva cita', d: 'Toca "Nueva cita", elige al cliente, el servicio, la hora y la duración.', boton: 'Nueva cita' },
    { t: 'El día', d: 'Cambia entre Hoy y Mañana para ver tu agenda.' },
    { t: 'Estados', d: 'Marca cada cita: Confirmó, Atendida, No vino o Cancelar.' }
  ] },
  descuentos: { pasos: [
    { t: 'Crea promociones', d: 'Toca "Nueva promoción" con su nombre y el % o monto de descuento.', boton: 'Nueva promoción' },
    { t: 'Al cobrar', d: 'Tus promociones aparecen como botones al cobrar en Vender. También puedes poner un descuento libre.' }
  ] },
  garantias: { pasos: [
    { t: 'Nueva garantía', d: 'Toca "Nueva garantía", elige producto, cliente y cuántos meses dura.', boton: 'Nueva garantía' },
    { t: 'Vigentes y reclamadas', d: 'Filtra por Vigentes, Reclamadas o Cerradas.' },
    { t: 'Si reclama', d: 'Marca "Reclamó" cuando el cliente la use y "Cerrar" al resolverla.' }
  ] },
  catalogo: { pasos: [
    { t: 'Tu catálogo', d: 'Tienes una página con tus productos, fotos y precios. Copia el enlace o compártelo por WhatsApp.' },
    { t: 'Recibe pedidos', d: 'En "Pedidos por WhatsApp" pon el número que recibe los pedidos y si haces envíos o recogen en tu negocio. Toca "Guardar".' },
    { t: 'Cómo pide el cliente', d: 'Toca fotos, arma su carrito, escribe su nombre y cómo lo quiere recibir, y te llega el pedido completo a WhatsApp.' },
    { t: 'Fotos y categorías', d: 'En "Lo que ve tu cliente" toca un producto para subirle foto, categoría o descripción. Con "Agregar" sumas productos nuevos.' },
    { t: 'Mostrar u ocultar', d: 'El ojo muestra u oculta cada producto. Usa "Sin foto" para ver qué falta.' }
  ] },
  asistente: { pasos: [
    { t: 'Pregúntale', d: 'Toca una pregunta (¿cuánto vendí hoy?, ¿qué se está acabando?) o escribe la tuya y toca "Preguntar".' },
    { t: 'Con tus datos', d: 'Responde con la información real de tu negocio. Cada día te prepara un resumen al abrirlo.' },
    { t: 'Tus consultas', d: 'Arriba ves cuántas consultas llevas este mes. Si pasas de las incluidas, el extra se suma a tu próxima mensualidad. El dueño puede ponerle un tope.' }
  ] },
  whatsapp: { pasos: [
    { t: 'Mensajes listos', d: 'Elige el tipo de aviso (pedido listo, recordar pago, promoción) y ajusta el texto. Toca "Guardar mensajes".' },
    { t: 'Envía', d: 'Toca un cliente y se abre WhatsApp con el mensaje listo para mandar.' }
  ] },
  fel: { pasos: [
    { t: 'Factura electrónica', d: 'Para facturar necesitas contrato con un certificador autorizado por la SAT.' },
    { t: 'Tus datos', d: 'Llena NIT, nombre comercial y elige tu certificador. Toca "Guardar y pedir activación" y nosotros lo conectamos.' },
    { t: 'Mientras tanto', d: 'Tus ventas se guardan con NIT para facturarlas después.' }
  ] },
  por_cobrar: { pasos: [
    { t: 'Fiar o apartar', d: 'En Vender, al cobrar elige "Al crédito" o "Apartado" y escoge al cliente.' },
    { t: 'Quién te debe', d: 'Aquí ves cuánto te deben en total y cada cliente con su saldo.' },
    { t: 'Abonos', d: 'Toca "Abonar" para registrar un pago. Cuando se completa, se cierra solo.' },
    { t: 'Apartados', d: 'En "Listos para entregar" marcas la entrega cuando el cliente termina de pagar.' }
  ] },
  gastos: { pasos: [
    { t: 'Anota lo que sale', d: 'Toca "Anotar gasto" con el monto, la categoría (compras, servicios, sueldos…) y cómo pagaste.', boton: 'Anotar gasto' },
    { t: 'Totales', d: 'Ves cuánto gastaste hoy y en el mes, por categoría.' }
  ] },
  por_pagar: { pasos: [
    { t: 'Lo que debes', d: 'Toca "Nueva cuenta" con el proveedor, el monto y cuándo vence.', boton: 'Nueva cuenta' },
    { t: 'Vencimientos', d: 'Ves cuánto debes y qué está vencido o vence pronto.' },
    { t: 'Pagada', d: 'Toca "Pagada" cuando la liquides.' }
  ] },
  metas: { pasos: [
    { t: 'Tu meta del mes', d: 'Toca "Cambiar meta del mes" y pon cuánto quieres vender.' },
    { t: 'Avance', d: 'Ves el % logrado, lo vendido y cuánto necesitas vender por día para llegar.' }
  ] }
};

export function instalarTutorial({ E, el, hoja, aviso, ir, PANTALLAS, visibles, abrirTienda }) {
  const clave = () => 'tutorial:' + (E.sesion?.user?.id || 'anon');
  const leer = () => { try { return JSON.parse(localStorage.getItem(clave())) || { auto: true, vistos: {} }; } catch { return { auto: true, vistos: {} }; } };
  const guardar = (s) => { try { localStorage.setItem(clave(), JSON.stringify(s)); } catch { /* modo privado */ } };
  const marcar = (id) => { const s = leer(); s.vistos[id] = 1; guardar(s); };
  const nombre = (k) => E.negocio?.textos?.[k] || PANTALLAS[k]?.nombre || k;
  const activa = (k) => visibles().includes(k);
  const esDueno = () => E.rol === 'dueno';

  function guia(id) {
    if (GENERALES[id]) return { id, ...GENERALES[id] };
    if (!PANTALLA[id] || !PANTALLAS[id]) return null;
    const pasos = [...PANTALLA[id].pasos];
    if (!activa(id) && PANTALLAS[id].modulo) pasos.push({ t: 'Cómo activarlo', d: esDueno() ? 'Este módulo no está activo en tu app. Pídelo en Ajustes › "Agregar módulos a mi app".' : 'Este módulo no está activo en tu app. Pídele al dueño que lo agregue desde Ajustes.', tienda: esDueno() });
    return { id, titulo: nombre(id), pasos };
  }

  let resaltado = null;
  const quitarResalte = () => { resaltado?.classList.remove('tuto-resalte'); resaltado = null; };
  function resaltar(txt) {
    quitarResalte();
    if (!txt) return;
    const b = [...document.querySelectorAll('#contenido button, #contenido a.btn')].find((x) => x.offsetParent && x.textContent.trim().toLowerCase().includes(txt.toLowerCase()));
    if (b) { b.classList.add('tuto-resalte'); resaltado = b; }
  }

  function abrir(id, { auto = false } = {}) {
    const g = guia(id);
    if (!g) return false;
    let i = 0;
    const num = el('p', { class: 'tuto-num' }), tit = el('h3', { class: 'tuto-titulo' }), txt = el('p', { class: 'tuto-texto' });
    const puntos = el('div', { class: 'tuto-puntos', 'aria-hidden': 'true' });
    const extra = el('div');
    const atras = el('button', { class: 'btn sec', type: 'button', text: 'Anterior' });
    const sig = el('button', { class: 'btn acento', type: 'button' });
    const apagar = el('input', { type: 'checkbox' }); apagar.checked = !leer().auto;
    apagar.addEventListener('change', () => { const s = leer(); s.auto = !apagar.checked; guardar(s); aviso(s.auto ? 'Las guías se abrirán solas' : 'Listo, las guías ya no se abrirán solas. Están en Ajustes.'); });
    const pintar = () => {
      const p = g.pasos[i];
      num.textContent = `Paso ${i + 1} de ${g.pasos.length}`;
      tit.textContent = p.t; txt.textContent = p.d;
      puntos.replaceChildren(...g.pasos.map((_, k) => el('span', { class: k === i ? 'on' : null })));
      atras.hidden = i === 0;
      sig.textContent = i === g.pasos.length - 1 ? 'Listo' : 'Siguiente';
      extra.replaceChildren(...(p.tienda && abrirTienda ? [el('button', { class: 'btn sec ancho', type: 'button', text: 'Agregar módulos', on: () => { cerrar(); abrirTienda(); } })] : []));
      resaltar(p.boton);
    };
    atras.addEventListener('click', () => { i = Math.max(0, i - 1); pintar(); });
    sig.addEventListener('click', () => { if (i < g.pasos.length - 1) { i++; pintar(); } else cerrar(); });
    const cerrarHoja = hoja(g.titulo, [
      el('div', { class: 'tuto', 'aria-live': 'polite' }, [num, tit, txt, extra, puntos]),
      el('div', { class: 'fila2' }, [atras, sig]),
      auto ? el('label', { class: 'tuto-apagar' }, [apagar, el('span', { text: 'No abrir las guías solas' })]) : null
    ]);
    const cerrar = () => { quitarResalte(); cerrarHoja(); };
    marcar(id);   // ya la vio: no se vuelve a abrir sola
    // Si la cierran con la X, tocando afuera o con Esc, se quita el resaltado del botón
    const fondo = [...document.querySelectorAll('.hoja-fondo')].pop();
    const vigila = setInterval(() => { if (!fondo || !document.body.contains(fondo)) { clearInterval(vigila); quitarResalte(); } }, 400);
    pintar();
    return true;
  }

  // Se llama cada vez que se pinta una pantalla
  function alEntrar(k) {
    const s = leer();
    if (!s.auto || document.querySelector('.hoja')) return;
    const id = !s.vistos.bienvenida ? 'bienvenida' : k;
    if (s.vistos[id] || !guia(id)) return;
    setTimeout(() => { if (E.pantalla === k && !document.querySelector('.hoja')) abrir(id, { auto: true }); }, 700);
  }

  // Sección de Ajustes con todas las guías
  function seccion() {
    const s = leer();
    const sw = el('input', { type: 'checkbox' }); sw.checked = s.auto;
    sw.addEventListener('change', () => { const x = leer(); x.auto = sw.checked; guardar(x); aviso(sw.checked ? 'Las guías se abrirán solas en cada pantalla nueva' : 'Las guías ya no se abrirán solas'); });
    const visto = (id) => (leer().vistos[id] ? 'Vista' : 'Nueva');
    const fila = (id, titulo, sub) => el('button', { class: 'renglon', type: 'button', on: () => abrir(id) }, [
      el('div', { class: 'info' }, [el('strong', { text: titulo }), el('span', { text: sub })]),
      el('span', { class: 'chip ' + (leer().vistos[id] ? '' : 'ok'), text: visto(id) })]);
    const generales = Object.entries(GENERALES).filter(([, g]) => !g.soloDueno || esDueno()).map(([id, g]) => fila(id, g.titulo, `${g.pasos.length} pasos`));
    const claves = Object.keys(PANTALLA).filter((k) => PANTALLAS[k]);
    const tuyas = claves.filter(activa).map((k) => fila(k, nombre(k), PANTALLAS[k].desc || ''));
    const otras = claves.filter((k) => !activa(k) && PANTALLAS[k].modulo).map((k) => fila(k, nombre(k), `No activo · ${PANTALLAS[k].desc || ''}`));
    return el('details', { class: 'seccion-plegable' }, [
      el('summary', { text: 'Tutorial y ayuda' }),
      el('label', { class: 'campo-switch' }, [sw, el('span', {}, [el('strong', { text: 'Abrir la guía al entrar a cada pantalla' }), el('br'), el('small', { text: 'Solo la primera vez. También puedes tocar "?" arriba en cualquier pantalla.' })])]),
      el('button', { class: 'btn sec ancho', type: 'button', text: 'Volver a ver todas las guías desde cero', on: () => { const x = leer(); x.vistos = {}; x.auto = true; guardar(x); sw.checked = true; aviso('Listo. Las guías se abrirán otra vez en cada pantalla.'); ir('inicio'); } }),
      el('h3', { text: 'Lo básico' }), el('div', { class: 'lista' }, generales),
      el('h3', { text: 'Tus pantallas' }), el('div', { class: 'lista' }, tuyas),
      otras.length ? el('h3', { text: 'Módulos que puedes agregar' }) : null,
      otras.length ? el('p', { class: 'ayuda', text: 'Mira cómo funcionan antes de pedirlos.' }) : null,
      otras.length ? el('div', { class: 'lista' }, otras) : null
    ]);
  }

  return { abrir, alEntrar, seccion, tiene: (k) => !!guia(k) };
}
