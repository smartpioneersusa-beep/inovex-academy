// Registers the service worker. On the trainer page, reloads once so the page gets the
// multi-core mode the service worker enables (see sw.js).
(function () {
  if (!('serviceWorker' in navigator)) return;
  var isolate = document.currentScript && document.currentScript.dataset.isolate !== '0';
  navigator.serviceWorker.register('sw.js').then(function () {
    if (!isolate) return;
    if (window.crossOriginIsolated) { sessionStorage.removeItem('ilt_coi'); return; }
    if (sessionStorage.getItem('ilt_coi')) return;  // tried once already: carry on in single-core mode
    var go = function () { sessionStorage.setItem('ilt_coi', '1'); location.reload(); };
    if (navigator.serviceWorker.controller) go();
    else navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
  }).catch(function () { });
})();
