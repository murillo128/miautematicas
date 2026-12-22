(() => {
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  window.installHint = installed ? '' : 'En el iPhone, abre Safari, toca Compartir y elige «Añadir a pantalla de inicio».<br>';
  function status(text) {
    window.offlineLabel = text;
    const label = document.getElementById('offline-state');
    if (label) label.textContent = text;
  }
  const fallback = 'Para jugar ahora necesitas conexión.';
  status(fallback);
  if (!('serviceWorker' in navigator) || !isSecureContext) return;
  status('Preparando el juego sin conexión…');
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready)
    .then(() => status('¡Listo para jugar sin conexión!'))
    .catch(() => status(fallback));
  setTimeout(() => {
    if (window.offlineLabel.startsWith('Preparando')) status(fallback);
  }, 45000);
})();
