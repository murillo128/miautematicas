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
  const sw = navigator.serviceWorker;
  let controlled = !!sw.controller;
  sw.addEventListener('controllerchange', () => {
    // The first installation also claims the page. It needs no reload.
    if (!controlled) { controlled = true; return; }
    // Wait for the player to leave the round, gallery or settings.
    const observer = new MutationObserver(refreshAtHome);
    function refreshAtHome() {
      if (document.hidden || !document.querySelector('#app > [data-view="home"]') ||
          document.querySelector('#overlay > *')) return;
      observer.disconnect();
      document.removeEventListener('visibilitychange', refreshAtHome);
      location.reload();
    }
    for (const id of ['app', 'overlay']) observer.observe(document.getElementById(id), { childList: true });
    document.addEventListener('visibilitychange', refreshAtHome);
    refreshAtHome();
  });
  sw.register('./sw.js', { updateViaCache: 'none' }).then(() => sw.ready)
    .then(registration => {
      status('¡Listo para jugar sin conexión!');
      // An installed web app can stay open for days without a navigation.
      let checkedAt = Date.now();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden || !navigator.onLine || Date.now() - checkedAt < 60000) return;
        checkedAt = Date.now();
        registration.update().catch(() => {}); // Keep the installed version offline.
      });
    })
    .catch(() => status(fallback));
  setTimeout(() => {
    if (window.offlineLabel.startsWith('Preparando')) status(fallback);
  }, 45000);
})();
