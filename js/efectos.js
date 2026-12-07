// KNOVA · Motor de efectos (lo usan la app y "Arma tu app")
// Configuración en negocios.ajustes.efectos:
// { sonidos: { agregar, cobrar, error, volumen }, animaciones: { velocidad, entrada, toque },
//   celebracion: { tipo, vibracion }, fondo: { tipo } }
// Acepta también el formato viejo { nivel, sonidos: bool, confeti: bool }.

export const OPCIONES = {
  velocidad: [['lento', 'Lentas'], ['normal', 'Normales'], ['rapido', 'Rápidas'], ['ninguna', 'Sin animación']],
  celebracion: [['confeti', 'Confeti'], ['brillos', 'Brillos'], ['fuegos', 'Fuegos artificiales'], ['ninguna', 'Nada']],
  fondo: [['ninguno', 'Liso'], ['orbe', 'Orbe que respira'], ['aurora', 'Aurora de colores'], ['patron', 'Puntos en movimiento']]
};

export function normalizar(ef = {}) {
  const viejo = typeof ef.sonidos === 'boolean' || ef.nivel;
  const nivel = ef.nivel || 'suaves';
  const conSonido = viejo ? ef.sonidos !== false && nivel !== 'ninguno' : true;
  const s = typeof ef.sonidos === 'object' ? ef.sonidos : {};
  const a = ef.animaciones || {}, c = ef.celebracion || {}, f = ef.fondo || {};
  return {
    sonidos: { agregar: s.agregar ?? conSonido, cobrar: s.cobrar ?? conSonido, error: s.error ?? conSonido, volumen: s.volumen ?? 0.6 },
    animaciones: { velocidad: a.velocidad || (nivel === 'ninguno' ? 'ninguna' : 'normal'), entrada: a.entrada ?? true, toque: a.toque ?? true },
    celebracion: { tipo: c.tipo || (viejo ? (ef.confeti !== false && nivel === 'llamativos' ? 'confeti' : 'ninguna') : 'confeti'), vibracion: c.vibracion ?? true },
    fondo: { tipo: f.tipo || (nivel === 'llamativos' ? 'orbe' : 'ninguno') }
  };
}

// ---------- Animaciones (clases en <body> y velocidad como variable CSS) ----------
export function aplicar(ef, raiz = document.body) {
  const e = normalizar(ef), v = e.animaciones.velocidad;
  raiz.classList.remove('anim-no', 'anim-entrada', 'anim-toque', 'ef-suaves', 'ef-llamativos', 'ef-ninguno');
  if (v === 'ninguna') raiz.classList.add('anim-no');
  else { if (e.animaciones.entrada) raiz.classList.add('anim-entrada'); if (e.animaciones.toque) raiz.classList.add('anim-toque'); }
  raiz.style.setProperty('--vel', { lento: 1.6, normal: 1, rapido: 0.6, ninguna: 0 }[v] ?? 1);
  return e;
}

// ---------- Sonidos (sintetizados: no hay archivos que descargar) ----------
let ac = null;
function audio() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } }
function nota(c, frec, ini, dur, vol, tipo = 'sine') {
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(frec, c.currentTime + ini);
  g.gain.setValueAtTime(0.0001, c.currentTime + ini);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), c.currentTime + ini + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + ini + dur);
  o.connect(g).connect(c.destination); o.start(c.currentTime + ini); o.stop(c.currentTime + ini + dur + 0.05);
}
export function sonar(tipo, ef) {
  const e = normalizar(ef);
  if (!e.sonidos[tipo]) return;
  const c = audio(); if (!c) return;
  const v = 0.18 * e.sonidos.volumen;
  if (tipo === 'agregar') nota(c, 880, 0, 0.09, v, 'triangle');
  if (tipo === 'cobrar') { nota(c, 659, 0, 0.16, v); nota(c, 880, 0.09, 0.16, v); nota(c, 1319, 0.18, 0.32, v); }
  if (tipo === 'error') { nota(c, 220, 0, 0.16, v, 'square'); nota(c, 180, 0.12, 0.2, v * 0.8, 'square'); }
}

// ---------- Celebraciones ----------
function lienzo() {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
  const k = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * k; cv.height = innerHeight * k;
  document.body.append(cv);
  const g = cv.getContext('2d'); g.scale(k, k);
  return [cv, g];
}
export function celebrar(ef, colores = ['#C9A227', '#0B1F3A', '#7FC8A9', '#F2A7C3']) {
  const e = normalizar(ef);
  if (e.celebracion.vibracion && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate([18, 40, 26]); } catch { /* nada */ }
  const tipo = e.celebracion.tipo;
  if (tipo === 'ninguna' || e.animaciones.velocidad === 'ninguna' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [cv, g] = lienzo(), W = innerWidth, H = innerHeight, piezas = [];
  const col = () => colores[Math.floor(Math.random() * colores.length)];
  if (tipo === 'confeti') for (let i = 0; i < 140; i++) piezas.push({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.42, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 15 - 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 6, h: 9 + Math.random() * 8, c: col(), g: 0.42 });
  if (tipo === 'brillos') for (let i = 0; i < 70; i++) piezas.push({ x: Math.random() * W, y: Math.random() * H * 0.8 + H * 0.1, s: 0, max: 4 + Math.random() * 9, t: -Math.random() * 30, c: col() });
  if (tipo === 'fuegos') for (let k = 0; k < 4; k++) { const cx = W * (0.2 + Math.random() * 0.6), cy = H * (0.18 + Math.random() * 0.35), c = col(), d = k * 14; for (let i = 0; i < 46; i++) { const a = (i / 46) * Math.PI * 2, v = 2.5 + Math.random() * 3.5; piezas.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, vida: 70 + Math.random() * 25, t: -d }); } }
  let cuadro = 0;
  const paso = () => {
    g.clearRect(0, 0, W, H); cuadro++;
    let vivas = 0;
    for (const p of piezas) {
      if (tipo === 'confeti') { p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (p.y < H + 30) vivas++; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); g.restore(); }
      if (tipo === 'brillos') { p.t++; if (p.t < 0) { vivas++; continue; } const f = p.t / 50; if (f < 1) vivas++; const s = p.max * Math.sin(Math.min(1, f) * Math.PI); g.save(); g.translate(p.x, p.y); g.globalAlpha = Math.max(0, 1 - f * 0.6); g.fillStyle = p.c; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.28 : s, a = (i / 8) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
      if (tipo === 'fuegos') { p.t++; if (p.t < 0) { vivas++; continue; } if (p.t > p.vida) continue; vivas++; p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.06; p.x += p.vx; p.y += p.vy; g.globalAlpha = 1 - p.t / p.vida; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 2.4, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    }
    if (vivas && cuadro < 400) requestAnimationFrame(paso); else cv.remove();
  };
  requestAnimationFrame(paso);
}

// ---------- Fondo animado ----------
export function fondo(ef, tema = {}, contenedor = document.body) {
  contenedor.querySelector(':scope > .fondo-animado')?.remove();
  const e = normalizar(ef), tipo = e.fondo.tipo;
  if (tipo === 'ninguno') return;
  const capa = document.createElement('div');
  capa.className = 'fondo-animado fondo-' + tipo; capa.setAttribute('aria-hidden', 'true');
  capa.style.setProperty('--f1', tema.acento || '#C9A227'); capa.style.setProperty('--f2', tema.boton || '#0B1F3A');
  if (tipo === 'orbe') {
    const hex = (v, d) => (/^#[0-9a-f]{3,8}$/i.test(String(v || '')) ? v : d);   // solo colores válidos
    const lienzo = document.createElement('canvas');
    lienzo.dataset.orbe = 'breathing'; lienzo.dataset.tinta = hex(tema.acento, '#C9A227'); lienzo.dataset.fondo = hex(tema.fondo, '#F6F5F2');
    lienzo.style.width = 'min(70vw,620px)'; lienzo.style.height = 'min(70vw,620px)';
    capa.append(lienzo);
  }
  contenedor.prepend(capa);
  if (tipo === 'orbe') window.KnovaOrbe?.montarTodos?.(capa);
}

// CSS que necesitan las animaciones y el fondo (se inserta una vez)
export function estilos() {
  if (document.getElementById('knova-efectos-css')) return;
  const st = document.createElement('style'); st.id = 'knova-efectos-css';
  st.textContent = `
.anim-entrada .contenido>*,.anim-entrada .entra{animation:kn-entra calc(.42s * var(--vel,1)) cubic-bezier(.2,.8,.2,1) both}
.anim-entrada .contenido>*:nth-child(2){animation-delay:calc(.04s * var(--vel,1))}.anim-entrada .contenido>*:nth-child(3){animation-delay:calc(.08s * var(--vel,1))}
.anim-entrada .contenido>*:nth-child(4){animation-delay:calc(.12s * var(--vel,1))}.anim-entrada .contenido>*:nth-child(n+5){animation-delay:calc(.16s * var(--vel,1))}
@keyframes kn-entra{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.anim-toque .btn,.anim-toque .prod,.anim-toque .tarjeta-modulo,.anim-toque .renglon{transition:transform calc(.14s * var(--vel,1)) ease}
.anim-toque .btn:active,.anim-toque .prod:active,.anim-toque .tarjeta-modulo:active,.anim-toque button.renglon:active{transform:scale(.96)}
.anim-no *{animation:none!important;transition:none!important}
.fondo-animado{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;display:flex;align-items:center;justify-content:center}
.fondo-orbe canvas{opacity:.16}
.fondo-aurora::before,.fondo-aurora::after{content:"";position:absolute;width:70vmax;height:70vmax;border-radius:50%;filter:blur(90px);opacity:.22}
.fondo-aurora::before{background:var(--f1);top:-30vmax;left:-20vmax;animation:kn-flota 18s ease-in-out infinite alternate}
.fondo-aurora::after{background:var(--f2);bottom:-35vmax;right:-25vmax;animation:kn-flota 22s ease-in-out infinite alternate-reverse}
@keyframes kn-flota{to{transform:translate(12vmax,8vmax) scale(1.15)}}
.fondo-patron{background-image:radial-gradient(color-mix(in srgb,var(--f2) 18%,transparent) 1.4px,transparent 1.6px);background-size:22px 22px;animation:kn-patron 30s linear infinite}
@keyframes kn-patron{to{background-position:220px 220px}}
.anim-no .fondo-animado::before,.anim-no .fondo-animado::after{animation:none}
@media (prefers-reduced-motion:reduce){.fondo-animado,.fondo-animado::before,.fondo-animado::after{animation:none!important}}`;
  document.head.append(st);
}
