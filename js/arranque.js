// Arranque común de las páginas KNOVA: protección contra iframes, orbes y service worker.
// Va en archivo aparte (no en línea) para que la política de seguridad (CSP) bloquee cualquier script inyectado.
(function () {
  if (window.top !== window.self) {            // nadie puede meter la app dentro de otra página (clickjacking)
    try { window.top.location.replace(location.href); } catch (e) { document.documentElement.style.display = 'none'; }
  }
  if (window.KnovaOrbe) window.KnovaOrbe.montarTodos(document);
  var yo = document.currentScript;
  var sw = yo && yo.getAttribute('data-sw');
  if (sw && 'serviceWorker' in navigator) {
    var alcance = yo.getAttribute('data-alcance');
    navigator.serviceWorker.register(sw, alcance ? { scope: alcance } : undefined).catch(function () {});
  }
})();
