/* Miautemáticas 1.7.0 — entirely local, with no external requests. */
(async () => {
  'use strict';
  const VERSION = '1.7.0';
  // Included only in the web build, inside the game's private scope.
  // This is a hidden local test mode. It grants no server-side privileges.
  async function openDebugMode() {
    const uid = location.search.slice(1);
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(uid) || !window.crypto?.subtle) return null;
    const expected = 'fb6186198239b365067b07b7b1ac7c7d7da53789139d5e53958ef329f65a2a48';
    try {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(uid));
      if (Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('') !== expected) return null;
    } catch { return null; }

    let origin = null;
    let discoveries = [];
    function returnToGame() {
      if (!origin) return false;
      const { view, scroll, amount } = origin;
      origin = null;
      setScreen(view);
      const grid = app.querySelector('.cats-scroll');
      if (grid) grid.scrollTop = scroll;
      app.querySelector(`[data-debug-stars="${amount}"]`)?.focus({ preventScroll: true });
      return true;
    }

    function revealNext() {
      if (!discoveries.length) returnToGame();
      else {
        setScreen('results');
        CatSounds.play('finish');
        celebrate(28);
      }
    }
    function advance() {
      if (state.screen !== 'results' || !discoveries.length) return false;
      discoveries.shift();
      if (!discoveries.length && !nextCat()) {
        origin = null;
        welcomePandilla();
      } else revealNext();
      return true;
    }

    function grant(amount) {
      if (state.modal || state.paused || origin || !['home', 'cats'].includes(state.screen)) return;
      if (amount !== 3 && amount !== 5) return;
      origin = { view: state.screen, scroll: app.querySelector('.cats-scroll')?.scrollTop || 0, amount };
      // Never create a pretend round or modify a table's learning record.
      state.session = null;
      if (data.dreams) dreams.award(data.dreams, data.selectedCat, amount);
      data.stars += amount;
      discoveries = CATS.filter(c => !isUnlocked(c) && c.stars <= data.stars);
      data.unlockedCats.push(...discoveries.map(c => c.id));
      save();
      if (data.dreams?.pending) {
        setScreen('achievement');
        CatSounds.play('finish');
        celebrate(28);
      } else if (discoveries.length) revealNext();
      else {
        returnToGame();
        CatSounds.play('tap');
      }
      announce(`${amount} estrellas de prueba. Total de estrellas, ${data.stars}.`);
    }

    function result() {
      const michi = discoveries[0];
      if (!michi) return '';
      const last = discoveries.length === 1 && !nextCat();
      return `<main class="screen results-screen debug-discovery">
        ${header('¡Buen trabajo!')}
        <div class="result-art" aria-hidden="true">${cat('happy', michi.id)}</div>
        <div class="earned-stars" aria-label="${origin.amount} estrellas de prueba">${icon('star').repeat(origin.amount)}</div>
        <h1>¡Hola, ${michi.name}!</h1>
        <div class="result-reward"><strong>¡${michi.name} se une a tu pandilla!</strong><br>Ya puedes elegir un nuevo compañero.${discoveryDescription(michi)}</div>
        <div class="result-buttons"><button class="primary" data-action="${last ? 'welcome' : 'debug-continue'}">Continuar ${icon('arrow')}</button></div>
      </main>`;
    }

    function decorate(screen) {
      const slot = screen.querySelector('.home-screen .brand, .cats-screen .header-title');
      if (!slot) return;
      const toolbar = document.createElement('div');
      toolbar.className = 'debug-stars';
      toolbar.setAttribute('role', 'group');
      toolbar.setAttribute('aria-label', 'Partida de pruebas');
      toolbar.innerHTML = '<strong>Pruebas</strong>';
      for (const n of [3, 5]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.debugStars = n;
        button.setAttribute('aria-label', `Añadir ${n} estrellas de prueba`);
        button.innerHTML = `+${n} ${icon('star')}`;
        button.addEventListener('click', () => { CatSounds.unlock(); grant(n); });
        toolbar.append(button);
      }
      slot.replaceWith(toolbar);
    }
    return { decorate, result, advance, returnToGame };
  }

  const debug = location.search ? await openDebugMode() : null;
  const STORAGE_KEY = debug ? 'miautematicas.debug.v1' : 'miautematicas.progress.v1';
  const TABLES = Object.freeze(Array.from({ length: 10 }, (_, i) => i + 1));
  const QUIZ_FACTORS = Object.freeze(TABLES.slice(1, -1));
  const THINK_MS = 5000;
  const FEEDBACK_MS = 2000;
  const CATS = Object.freeze([
    { id: 'ginger', name: 'Miso', stars: 0, note: 'Tu primer compañero',
      description: 'Tengo el pelo naranja y tres rayas de tigre en la frente. Mis patas son blancas, como si hubiera pisado harina. Te he guardado una tortita. ¿Que le falta un mordisco? Ay… ¿tengo migas en los bigotes?' },
    { id: 'tuxedo', name: 'Pixel', stars: 3, note: 'Un experto en travesuras',
      description: 'Con el lomo negro y el pecho blanco, parece que llevo un traje de fiesta. Hasta tengo cuatro calcetines blancos. Ayer abrí mi cascabel para descubrir qué sonaba dentro. ¡Una bolita! Ahora… ¿cómo lo cierro?' },
    { id: 'gray', name: 'Nube', stars: 7, note: 'Suave como una siesta',
      description: 'Tengo los ojos azules y la cola a rayas. Mi pelo gris es tan suave que Miso se quedó dormido sobre mi lomo mientras me contaba un chiste. Todavía estoy esperando a que me cuente el final.' },
    { id: 'cream', name: 'Mochi', stars: 12, note: 'Pequeño y curioso',
      description: 'Soy pequeño y de color crema. A cada lado de la cara me sobresale un mechón de pelo. Cuando suena música, se me mueve una oreja, luego la cola y después… ¡las cuatro patas! Hasta la lavadora me hace bailar.' },
    { id: 'calico', name: 'Chispa', stars: 18, note: 'Siempre quiere jugar',
      description: 'Tengo una oreja naranja y la otra negra. Una franja blanca me baja por la frente hasta la nariz. Cuando truena, voy a buscar a Copito. Bajo la manta, patita con patita, los truenos nos dan menos miedo.' },
    { id: 'brown', name: 'Cacao', stars: 25, note: 'El rey de las cajas',
      description: 'Mi pelo es corto y suave, de color chocolate, con una mancha clara en el pecho. En una de mis siete cajas de cartón planté una semilla. Cada mañana acerco la oreja a la tierra por si se oye crecer.' },
    { id: 'black', name: 'Luna', stars: 32, note: 'Una pequeña pantera',
      description: 'Soy negra como la noche, con ojos verdes y largos bigotes blancos que hacen cosquillas. Una vez pisé pintura amarilla y llené el pasillo de pequeños soles. Me gustó tanto que volví por el otro lado.' },
    { id: 'white', name: 'Copito', stars: 42, note: 'Un abrazo de nieve',
      description: 'Soy blanco como la nieve, con grandes ojos azules y las orejas rosadas por dentro. Maúllo muy bajito. Si estás triste, me siento a tu lado, te rozo la mano con la nariz fría y enciendo mi motor de ronroneos.' },
    { id: 'siamese', name: 'Canela', stars: 54, note: 'Curioso y cariñoso',
      description: 'Tengo el pelo de color crema y un antifaz marrón alrededor de los ojos azules. Las orejas, las patas y la cola van a juego. He hecho una cabaña con dos sillas y una manta. Cabemos tú, yo y un libro de cuentos.' },
    { id: 'tabby', name: 'Pipa', stars: 69, note: 'Rayitas y travesuras',
      description: 'Tengo rayas oscuras en la frente, anillos en la cola y una nariz rosa experta en encontrar tesoros. Hoy he encontrado un diente de dinosaurio. Miso dice que es un trozo de galleta. Huele a vainilla… Seguiré investigando.' },
    { id: 'shamsa', name: 'Shamsa', stars: 88, note: 'Patitas de gigante',
      description: 'Soy un bebé con patas enormes, mechones en las puntas de las orejas y una cola tan mullida que me sirve de almohada. Ayer intenté andar de puntillas. Crujió el suelo y se cayó una cucharilla. ¡Me gustó tanto que lo repetí!' },
    { id: 'ponyo', name: 'Ponyo', stars: 112, note: 'Persita de ojos dorados',
      description: 'Soy una persa blanca de ojos color miel y nariz chata. Al agachar la cabeza, se me esconde la barbilla entre el pelo largo del cuello. Si yo oigo el mar en una caracola… ¿me oirá ronronear algún pececito?' }
  ]);
  // Old saves only recorded stars. Android 1.4.x ended at Pipa, while the
  // web edition already offered Ponyo before Shamsa. Use IDs, never slots.
  const legacyCosts = Object.freeze({
    ginger: 0, tuxedo: 3, gray: 7, cream: 12, calico: 18, brown: 25,
    black: 32, white: 40, siamese: 49, tabby: 60,
    ...(location.origin === 'https://appassets.androidplatform.net' ? {} : { ponyo: 70, shamsa: 82 })
  });
  function restoreCats(saved, stars) {
    const owned = Array.isArray(saved.unlockedCats)
      ? new Set(saved.unlockedCats)
      : new Set(CATS.filter(cat => legacyCosts[cat.id] <= stars).map(cat => cat.id));
    return CATS.filter(cat => owned.has(cat.id) || cat.stars <= stars).map(cat => cat.id);
  }
  const app = document.getElementById('app');
  const overlay = document.getElementById('overlay');
  const live = document.getElementById('live');
  const paths = {
    paw: '<ellipse cx="12" cy="16" rx="6" ry="5" fill="currentColor" stroke="none"/><ellipse cx="5" cy="9" rx="2.3" ry="3" transform="rotate(-22 5 9)" fill="currentColor" stroke="none"/><ellipse cx="10" cy="5.5" rx="2.1" ry="3" fill="currentColor" stroke="none"/><ellipse cx="16" cy="6" rx="2.1" ry="3" fill="currentColor" stroke="none"/><ellipse cx="20" cy="10" rx="2.1" ry="2.7" transform="rotate(24 20 10)" fill="currentColor" stroke="none"/>',
    star: '<path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/>',
    settings: '<path d="m9 3-.8 2.4-2.5.3-1.6 2.8 1.2 2.1-.4 2.4-1.6 1.8 1.6 2.8 2.5.3L9 21h6l.8-2.4 2.5-.3 1.6-2.8-1.2-2.1.4-2.4 1.6-1.8-1.6-2.8-2.5-.3L15 3z"/><circle cx="12" cy="12" r="3"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    book: '<path d="M3 4.5c4-1 6 .5 9 2 3-1.5 5-3 9-2v15c-4-1-6 .5-9 2-3-1.5-5-3-9-2zM12 6.5v15M6 9l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    shuffle: '<path d="M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-4-4 4 4-4 4"/>',
    divide: '<path d="M4 12h16"/><circle cx="12" cy="5" r="2" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="2" fill="currentColor" stroke="none"/>',
    sound: '<path d="m11 4-5 5H3v6h3l5 5zM15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>',
    mute: '<path d="m11 4-5 5H3v6h3l5 5zM16 9l5 6m0-6-5 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    home: '<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"/>',
    bulb: '<path d="M9 18c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8M9 18h6m-5 3h4"/>',
    repeat: '<path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c2 3 6 3 8 0M8 8h.1m7.9 0h.1"/>'
  };
  const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.paw}</svg>`;
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const boundedInt = (value, min, max, fallback = min) => Number.isInteger(value) && value >= min && value <= max ? value : fallback;
  const dreams = MiauDreams(CATS, icon, header);
  function initialData() {
    return { version: 1, stars: 0, unlockedCats: ['ginger'], selectedCat: 'ginger', sound: true, reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches, rounds: 0, tables: {} };
  }
  function readData() {
    const data = initialData();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || saved.version !== 1) return data;
      data.stars = boundedInt(saved.stars, 0, 1000000);
      data.rounds = boundedInt(saved.rounds, 0, 1000000);
      data.sound = typeof saved.sound === 'boolean' ? saved.sound : true;
      data.reduceMotion = typeof saved.reduceMotion === 'boolean' ? saved.reduceMotion : data.reduceMotion;
      data.unlockedCats = restoreCats(saved, data.stars);
      const practice = MiauPractice.restore(saved.practice);
      if (Object.keys(practice).length) data.practice = practice;
      // Some old web saves have Ponyo but not Shamsa. Require the complete set.
      if (data.unlockedCats.length === CATS.length && saved.dreams?.started === true) {
        data.dreams = dreams.restore(saved.dreams);
      }
      if (data.unlockedCats.includes(saved.selectedCat)) data.selectedCat = saved.selectedCat;
      for (const table of TABLES) {
        const stat = saved.tables && saved.tables[table];
        if (stat && typeof stat === 'object') data.tables[table] = { learned: stat.learned === true, rounds: boundedInt(stat.rounds, 0, 1000000), best: boundedInt(stat.best, 0, 10) };
      }
    } catch (_) { /* A missing/corrupt store must never prevent playing. */ }
    return data;
  }
  let data = readData();
  const isUnlocked = cat => data.unlockedCats.includes(cat.id);
  const nextCat = () => CATS.find(cat => !isUnlocked(cat));
  const state = { screen: 'home', chooseMode: 'learn', session: null, modal: null, paused: document.hidden, frame: 0, timerStart: null, timerVersion: 0, remaining: THINK_MS, toastTimer: 0 };
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) { announce('El progreso no se ha podido guardar en este dispositivo.'); }
  }
  function applyPreferences() {
    document.body.classList.toggle('reduce-motion', data.reduceMotion);
    document.body.classList.toggle('miau-motion-off', data.reduceMotion);
    CatSounds.setEnabled(data.sound);
  }
  function announce(message) { live.textContent = message; }
  function cat(mood = 'idle', variant = data.selectedCat, label) {
    if (data.dreams) return dreams.portrait(data.dreams, variant, mood);
    return CatArt.render({ variant, mood, label: label || `Gatito ${CATS.find(item => item.id === variant)?.name || 'Miso'}` });
  }
  function currentCat() { return CATS.find(item => item.id === data.selectedCat) || CATS[0]; }
  function shuffle(items) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  function answerOptions(a, b, mode) {
    const correct = mode === 'divide' ? b : a * b;
    const factors = mode === 'single' ? TABLES : QUIZ_FACTORS;
    let candidates;
    if (mode === 'divide') candidates = factors.filter(value => value !== correct);
    else {
      // Distractors use the same factor range as the questions in this mode.
      const neighbors = [b - 1, b + 1, b - 2, b + 2].filter(value => factors.includes(value)).map(value => value * a);
      candidates = [...new Set([...shuffle(neighbors), ...shuffle(factors.map(value => value * a))])].filter(value => value !== correct);
    }
    const wrong = mode === 'divide' ? shuffle(candidates).slice(0, 2) : candidates.slice(0, 2);
    return shuffle([correct, ...wrong]);
  }
  function buildDeck(mode, table) {
    if (mode === 'single') return shuffle(TABLES).map(b => ({ a: table, b, options: answerOptions(table, b, mode) }));
    // Cover tables 2..9, then add two different pairs to keep ten questions.
    const pairs = QUIZ_FACTORS.map(a => ({ a, b: QUIZ_FACTORS[Math.floor(Math.random() * QUIZ_FACTORS.length)] }));
    const unused = QUIZ_FACTORS.flatMap(a => QUIZ_FACTORS.map(b => ({ a, b })))
      .filter(q => !pairs.some(used => used.a === q.a && used.b === q.b));
    pairs.push(...MiauPractice.extra(data.practice || {}, mode, unused, 10 - pairs.length));
    return shuffle(pairs).map(({ a, b }) => ({ a, b, options: answerOptions(a, b, mode) }));
  }
  function soundButton() { return `<button class="round-btn" data-action="mute" aria-label="${data.sound ? 'Silenciar sonidos' : 'Activar sonidos'}" aria-pressed="${data.sound}" title="Sonido">${icon(data.sound ? 'sound' : 'mute')}</button>`; }
  function header(title, options = {}) {
    return `<header class="topbar"><button class="round-btn" data-action="back" aria-label="Volver">${icon('back')}</button><div class="header-title">${title}</div>${options.sound ? soundButton() : `<div class="star-counter" aria-label="${data.stars} estrellas">${icon('star')}<span>${data.stars}</span></div>`}</header>`;
  }
  function setScreen(screen) {
    stopTimer();
    closeModal(false);
    state.screen = screen;
    render();
    window.scrollTo(0, 0);
  }
  function render() {
    stopTimer(true);
    applyPreferences();
    const previousView = app.firstElementChild?.dataset.view;
    document.body.classList.toggle('on-home', state.screen === 'home');
    document.body.classList.toggle('on-cats', state.screen === 'cats');
    const views = { home: homeView, choose: chooseView, learn: learnView, quiz: quizView, results: resultsView, cats: catsView,
      welcome: dreams.welcome, achievement: () => dreams.achievement(data.dreams.pending) };
    app.innerHTML = (views[state.screen] || homeView)();
    const screen = app.firstElementChild;
    screen.dataset.view = state.screen;
    debug?.decorate(screen);
    if (state.screen === 'cats') describeCompanions(screen);
    if (previousView === state.screen) screen.classList.add('screen-refresh');
    startTimer();
  }
  function homeView() {
    const next = nextCat();
    const unlocked = data.unlockedCats.length;
    const progress = next ? Math.min(100, data.stars / next.stars * 100) : 100;
    return `<main class="screen home-screen"><header class="topbar"><div class="brand"><span class="brand-mark">${icon('paw')}</span>miautemáticas</div><div class="header-actions"><button class="star-counter" data-action="cats" aria-label="Mis gatitos, ${data.stars} estrellas">${icon('star')}<span>${data.stars}</span></button><button class="round-btn" data-action="settings" aria-label="Ajustes">${icon('settings')}</button></div></header>
      <section class="hero"><div class="hero-copy"><p class="eyebrow">Tu ratito de mates</p><h1>Multiplica<br>la <em>diversión.</em></h1><p>Unos números, muchos gatitos.<br>Aprende jugando, a tu ritmo.</p></div><div class="hero-art" aria-hidden="true"><div class="hero-blob"></div><span class="floating-number float-a">2 × 3</span>${data.dreams ? dreams.token(data.dreams, data.selectedCat) : '<span class="floating-number float-b"><img class="yarn-icon" src="art/yarn-coral.png" alt="" width="1254" height="1254" draggable="false"></span>'}${cat('wave')}</div></section>
      <section aria-labelledby="play-title"><div class="section-heading"><h2 id="play-title">¿A qué jugamos?</h2><span>Tablas del 1 al 10</span></div><div class="mode-grid">
        <button class="mode-card learn" data-action="mode" data-mode="learn"><span class="mode-icon">${icon('book')}</span>${icon('arrow', 'card-arrow')}<h3>Aprender</h3><p>Una tabla, paso a paso.<br>¡Toca al gatito!</p></button>
        <button class="mode-card single" data-action="mode" data-mode="single"><span class="mode-icon">${icon('target')}</span>${icon('arrow', 'card-arrow')}<h3>Una tabla</h3><p>Tres respuestas.<br>¿Cuál será la buena?</p></button>
        <button class="mode-card mixed" data-action="mode" data-mode="mixed"><span class="mode-icon">${icon('shuffle')}</span>${icon('arrow', 'card-arrow')}<h3>Todas revueltas</h3><p>Tablas del 2 al 9.<br>¡Mézclalas y juega!</p></button>
        <button class="mode-card divide" data-action="mode" data-mode="divide"><span class="mode-icon">${icon('divide')}</span><span class="double-badge" aria-hidden="true">${icon('star')}×2</span><h3>Dividir</h3><p>Del 2 al 9.<br><strong>¡Doble de estrellas!</strong></p></button>
      </div></section>
      ${data.dreams ? dreams.banner(data.dreams, data.selectedCat) : `<button class="collection-banner" data-action="cats"><span class="collection-mini" aria-hidden="true">${cat('idle', next?.id || currentCat().id)}</span><div class="collection-copy"><strong>Tu pandilla de gatitos <span style="font-size:11px;color:var(--muted)">${unlocked}/${CATS.length}</span></strong><p>${next ? `A ${next.stars - data.stars} ${next.stars - data.stars === 1 ? 'estrella' : 'estrellas'} de conocer a ${next.name}.` : '¡Ya están todos! Elige tu compañero.'}</p><div class="tiny-progress" aria-hidden="true"><i style="width:${progress}%"></i></div></div>${icon('arrow')}</button>`}
      <p class="footer-note">Sin prisas. Cada intento cuenta. ${icon('paw').replace('class="icon ', 'style="width:11px;height:11px;margin-left:2px" class="icon ')}</p></main>`;
  }
  function chooseView() {
    const learning = state.chooseMode === 'learn';
    return `<main class="screen choose-screen">${header(learning ? 'Aprender' : 'Practicar una tabla')}<h1 class="page-title">Elige tu tabla</h1><p class="page-intro">${learning ? 'Vamos en orden, del 1 al 10. Piensa la respuesta y deja que el gatito te la enseñe.' : 'Diez preguntas, en orden sorpresa. Tienes todo el tiempo que necesites.'}</p><div class="choose-art"><div aria-hidden="true">${cat('wave')}</div><p>${learning ? '¡Yo te acompaño!<br>Tócame para ver y avanzar.' : '¿Te atreves con una?<br>¡Vamos a practicar!'}</p></div><div class="table-grid" aria-label="Tablas de multiplicar">${TABLES.map(number => `<button class="table-tile ${data.tables[number]?.learned ? 'done' : ''}" data-action="table" data-table="${number}" aria-label="Tabla del ${number}${data.tables[number]?.learned ? ', ya aprendida' : ''}">${number}</button>`).join('')}</div><p class="help-line">${icon(learning ? 'clock' : 'smile')}<span>${learning ? 'La respuesta aparece a los 5 segundos o al tocar al gatito. Tócalo otra vez para pasar a la siguiente.' : 'Elige una respuesta. Si fallas, mira la solución y pulsa Siguiente cuando quieras.'}</span></p></main>`;
  }
  function progress(index) { return `<div class="game-progress"><div class="game-progress-track" aria-hidden="true">${TABLES.map((_, i) => `<i class="${i < index ? 'done' : i === index ? 'current' : ''}"></i>`).join('')}</div><span>${index + 1} / 10</span></div>`; }
  function startLearning(table) {
    if (!TABLES.includes(table)) return;
    state.session = { mode: 'learn', table, index: 0, revealed: false, completed: false };
    state.remaining = THINK_MS;
    setScreen('learn');
  }
  function learnView() {
    const s = state.session;
    const b = s.index + 1;
    return `<main class="screen game-screen learn-screen" data-table="${s.table}" data-factor="${b}">${header(`Tabla del ${s.table}`, { sound: true })}${progress(s.index)}<div class="game-heading"><p class="eyebrow">Aprendemos juntos</p><h1>¿Cuánto es?</h1></div><div class="equation" aria-label="${s.table} por ${b}${s.revealed ? ` es ${s.table * b}` : ''}"><span>${s.table}</span><span class="operator">×</span><span>${b}</span><span class="operator">=</span><span class="answer ${s.revealed ? 'revealed' : ''}" id="answer">${s.revealed ? s.table * b : '?'}</span></div>
      <div class="cat-stage"><button class="cat-button" data-action="reveal" aria-label="${s.revealed ? b === 10 ? 'Toca al gatito para completar la tabla' : 'Toca al gatito para pasar a la siguiente operación' : 'Toca al gatito para ver la respuesta'}">${cat(s.revealed ? 'happy' : 'think')}</button><span class="cat-bubble" aria-hidden="true">${s.revealed ? b === 10 ? '¡Terminamos!' : '¡Siguiente!' : 'Tócame'}</span></div>
      <div class="thinking-line" aria-live="polite">${s.revealed ? `<strong>${s.table} por ${b} es ${s.table * b}.</strong><span class="learn-note">${b === 1 ? `Empezamos con ${s.table}.` : `Antes teníamos ${s.table * (b - 1)}. ¡Sumamos ${s.table} más!`}</span>` : '<span>Piensa un poquito… <strong id="timer-label">5 s</strong></span><div class="timer-track" aria-hidden="true"><div class="timer-fill" id="timer-fill"></div></div>'}</div>
      <div class="learning-controls"><button class="previous-btn" data-action="previous" aria-label="Operación anterior" ${s.index === 0 ? 'disabled' : ''}>${icon('back')}</button><button class="primary" data-action="learn-next" ${s.revealed ? '' : 'disabled'}>${s.index === 9 ? '¡Tabla completada!' : 'Siguiente'}${icon(s.index === 9 ? 'check' : 'arrow')}</button></div></main>`;
  }
  function stopTimer(preserve = false) {
    if (state.frame) cancelAnimationFrame(state.frame);
    state.frame = 0;
    state.timerVersion++;
    if (preserve && state.timerStart !== null) state.remaining = Math.max(0, state.remaining - (performance.now() - state.timerStart));
    state.timerStart = null;
  }
  function startTimer() {
    stopTimer();
    const learning = state.screen === 'learn' && state.session && !state.session.revealed;
    const feedback = state.screen === 'quiz' && state.session && state.session.answered && state.session.correct;
    if (state.paused || state.modal || (!learning && !feedback)) return;
    const timerVersion = state.timerVersion;
    const duration = learning ? THINK_MS : FEEDBACK_MS;
    const paint = remaining => {
      if (learning) {
        const label = document.getElementById('timer-label');
        const fill = document.getElementById('timer-fill');
        if (label) { const seconds = `${Math.ceil(remaining / 1000)} s`; if (label.textContent !== seconds) label.textContent = seconds; }
        if (fill) fill.style.width = `${remaining / duration * 100}%`;
      } else {
        const fill = document.getElementById('answer-countdown-fill');
        if (fill) fill.style.transform = `scaleX(${remaining / duration})`;
      }
    };
    state.timerStart = performance.now();
    paint(state.remaining);
    const tick = now => {
      if (timerVersion !== state.timerVersion || state.paused || state.modal) return;
      const remaining = Math.max(0, state.remaining - (now - state.timerStart));
      paint(remaining);
      if (remaining <= 0) {
        stopTimer();
        if (learning) revealAnswer(); else quizNext();
        return;
      }
      state.frame = requestAnimationFrame(tick);
    };
    state.frame = requestAnimationFrame(tick);
  }
  function revealAnswer() {
    if (state.screen !== 'learn' || state.session.revealed) return;
    stopTimer();
    state.session.revealed = true;
    CatSounds.play('reveal');
    render();
    announce(`${state.session.table} por ${state.session.index + 1} es ${state.session.table * (state.session.index + 1)}.`);
  }
  function learnNext() {
    const s = state.session;
    if (state.screen !== 'learn' || !s.revealed) return;
    if (s.index === 9) { finishRound(); return; }
    s.index += 1;
    s.revealed = false;
    state.remaining = THINK_MS;
    CatSounds.play('tap');
    render();
  }
  function startQuiz(mode, table = null) {
    if (!['single', 'mixed', 'divide'].includes(mode) || (mode === 'single' && !TABLES.includes(table))) return;
    state.session = { mode, table, index: 0, deck: buildDeck(mode, table), selected: null, firstTry: 0, answered: false, correct: false, completed: false };
    state.remaining = FEEDBACK_MS;
    setScreen('quiz');
  }
  function quizTitle(mode) { return mode === 'single' ? `Tabla del ${state.session.table}` : mode === 'mixed' ? 'Todas revueltas' : 'Dividir'; }
  function quizView() {
    const s = state.session;
    const q = s.deck[s.index];
    const isDivide = s.mode === 'divide';
    const answer = isDivide ? q.b : q.a * q.b;
    const left = isDivide ? q.a * q.b : q.a;
    const right = isDivide ? q.a : q.b;
    const spoken = `${left} ${isDivide ? 'dividido entre' : 'por'} ${right}`;
    const feedback = s.answered
      ? `<strong>${s.correct ? ['¡Muy bien, gatocrack!', '¡Miauravilloso!', '¡Lo tienes!', '¡Así se hace!'][s.index % 4] : `La respuesta es ${answer}. ¡Seguimos aprendiendo!`}</strong><p>${isDivide ? `${q.a} × ${q.b} = ${q.a * q.b}. ¡Son la misma familia!` : `${q.a} por ${q.b} es ${answer}.`}</p>`
      : `<span>${isDivide ? '¿Qué número falta? Elige uno.' : 'Elige la respuesta correcta.'}</span>`;
    return `<main class="screen game-screen quiz-screen" data-mode="${s.mode}">${header(quizTitle(s.mode), { sound: true })}${progress(s.index)}<div class="game-heading"><p class="eyebrow">${isDivide ? 'La multiplicación, al revés' : 'Diez pequeños retos'}</p><h1>${isDivide ? '¿Cuánto toca?' : '¿Cuánto es?'}</h1></div><div class="equation" aria-label="${spoken}${s.answered ? ` es ${answer}` : ''}"><span>${left}</span><span class="operator">${isDivide ? '÷' : '×'}</span><span>${right}</span><span class="operator">=</span><span class="answer ${s.answered ? 'revealed' : ''}">${s.answered ? answer : '?'}</span></div>
      <div class="cat-stage quiz" aria-hidden="true">${cat(s.answered ? s.correct ? 'happy' : 'wave' : 'think')}<span class="cat-bubble">${s.answered ? s.correct ? '¡Bien hecho!' : '¡Seguimos!' : 'Sin prisa'}</span></div>
      <div class="options" role="group" aria-label="Tres respuestas">${q.options.map(value => {
        const rightAnswer = s.answered && value === answer;
        const wrongAnswer = s.answered && value === s.selected && !s.correct;
        const classes = rightAnswer ? 'correct' : wrongAnswer ? 'wrong' : s.answered ? 'faded' : '';
        return `<button class="option ${classes}" data-action="answer" data-value="${value}" aria-label="${value}${rightAnswer ? ', respuesta correcta' : wrongAnswer ? ', respuesta incorrecta' : ''}" ${s.answered ? 'disabled' : ''}>${value}${rightAnswer ? '<span class="option-mark">✓</span>' : wrongAnswer ? '<span class="option-mark">×</span>' : ''}</button>`;
      }).join('')}</div>
      <div class="feedback-box ${s.answered ? s.correct ? 'correct' : 'incorrect' : ''}" role="status" aria-live="polite">${feedback}</div><div class="quiz-next">${s.answered ? `<button class="primary quiz-next-button" data-action="quiz-next"${s.correct ? ' aria-description="También avanza automáticamente al terminar la barra de dos segundos."' : ''}><span>${s.index === s.deck.length - 1 ? 'Ver resultados' : 'Siguiente'}</span>${icon(s.index === s.deck.length - 1 ? 'check' : 'arrow')}${s.correct ? `<span class="answer-countdown" aria-hidden="true"><span class="answer-countdown-fill" id="answer-countdown-fill" style="transform:scaleX(${state.remaining / FEEDBACK_MS})"></span></span>` : ''}</button>` : '<span class="hint-label">Cada intento te ayuda a aprender.</span>'}</div></main>`;
  }
  function answerQuestion(value) {
    const s = state.session;
    if (state.screen !== 'quiz' || s.answered || state.paused || state.modal) return;
    const q = s.deck[s.index];
    if (!q.options.includes(value)) return;
    const correct = s.mode === 'divide' ? q.b : q.a * q.b;
    s.selected = value;
    s.answered = true;
    s.correct = value === correct;
    q.correct = s.correct;
    if (s.correct) s.firstTry++;
    state.remaining = FEEDBACK_MS;
    CatSounds.play(s.correct ? 'correct' : 'tryAgain');
    render();
    announce(`${s.correct ? '¡Bien!' : 'Seguimos aprendiendo.'} ${s.mode === 'divide' ? `${q.a * q.b} dividido entre ${q.a}` : `${q.a} por ${q.b}`} es ${correct}.`);
    if (s.correct) celebrate(12);
  }
  function quizNext() {
    const s = state.session;
    if (state.screen !== 'quiz' || !s.answered || state.paused || state.modal) return;
    stopTimer();
    if (s.index === s.deck.length - 1) { finishRound(); return; }
    s.index++;
    s.answered = false;
    s.correct = false;
    s.selected = null;
    state.remaining = FEEDBACK_MS;
    CatSounds.play('tap');
    render();
    const q = s.deck[s.index];
    announce(`Pregunta ${s.index + 1} de ${s.deck.length}. ¿Cuánto es ${s.mode === 'divide' ? `${q.a * q.b} dividido entre ${q.a}` : `${q.a} por ${q.b}`}?`);
  }
  function finishRound() {
    const s = state.session;
    if (!s || s.completed) return;
    s.completed = true;
    const base = s.mode === 'learn' ? 1 : s.firstTry >= 8 ? 3 : s.firstTry >= 5 ? 2 : 1;
    s.earned = s.mode === 'divide' ? 2 * base : base;
    // Keep practice and rewards in the same save. Abandoned rounds change neither.
    if (s.mode !== 'learn') {
      const history = data.practice || {};
      for (const q of s.deck) MiauPractice.record(history, s.mode, q.a, q.b, q.correct);
      if (Object.keys(history).length) data.practice = history;
      else delete data.practice;
    }
    // Only rounds started after the welcome count towards a companion.
    if (data.dreams) dreams.award(data.dreams, data.selectedCat, s.earned);
    data.stars += s.earned;
    data.rounds++;
    s.unlocked = CATS.filter(item => !isUnlocked(item) && item.stars <= data.stars);
    data.unlockedCats.push(...s.unlocked.map(item => item.id));
    if (s.table) {
      const stats = data.tables[s.table] || { learned: false, rounds: 0, best: 0 };
      if (s.mode === 'learn') stats.learned = true;
      else { stats.rounds++; stats.best = Math.max(stats.best, s.firstTry); }
      data.tables[s.table] = stats;
    }
    save();
    CatSounds.play('finish');
    setScreen(data.dreams?.pending ? 'achievement' : 'results');
    celebrate(28);
  }
  function welcomePandilla() {
    if (data.dreams || nextCat()) return;
    state.session = null;
    setScreen('welcome');
    CatSounds.play('meow');
    celebrate(28);
  }
  function startDreams() {
    if (state.screen !== 'welcome' || nextCat() || data.dreams) return;
    data.dreams = dreams.start();
    save();
    setScreen('cats');
  }
  function continueDream() {
    if (state.screen !== 'achievement') return;
    const another = dreams.advance(data.dreams);
    save();
    if (another) { setScreen('achievement'); celebrate(28); return; }
    // An interrupted celebration can be resumed without replaying the round.
    if (!debug?.returnToGame()) setScreen(state.session?.completed ? 'results' : 'home');
  }
  function resultsView() {
    const discovery = debug?.result();
    if (discovery) return discovery;
    const s = state.session;
    const learn = s.mode === 'learn';
    const next = nextCat();
    const finalCat = !next && !data.dreams;
    const division = s.mode === 'divide';
    const pair = s.unlocked.length > 1;
    const portraits = pair ? s.unlocked.map(c => cat('happy', c.id)).join('') : cat('happy', s.unlocked[0]?.id || data.selectedCat);
    const actions = finalCat ? `<button class="primary" data-action="welcome">Continuar ${icon('arrow')}</button>`
      : `<button class="primary" data-action="${learn ? 'practice-now' : 'again'}">${icon(learn ? 'target' : 'repeat')}${learn ? 'Practicar esta tabla' : '¡Otra ronda!'}</button>${data.dreams && dreams.complete(data.dreams, data.selectedCat) ? `<button class="secondary" data-action="cats">${icon('paw')}Elegir otro michi</button>` : s.unlocked.length ? `<button class="secondary" data-action="cats">${icon('paw')}Conocer a ${pair ? 'la pandilla' : s.unlocked[0].name}</button>` : ''}<button class="secondary" data-action="home">${icon('home')}Volver al inicio</button>`;
    return `<main class="screen results-screen" data-mode="${s.mode}">${header('¡Buen trabajo!')}<div class="result-art${pair ? ' result-pair' : ''}" aria-hidden="true">${portraits}</div><div class="earned-stars" aria-label="Has ganado ${s.earned} ${s.earned === 1 ? 'estrella' : 'estrellas'}">${Array.from({ length: s.earned }, () => icon('star')).join('')}</div><h1>${learn ? `¡La tabla del ${s.table}, aprendida!` : s.firstTry === 10 ? '¡Diez de diez, gatocrack!' : '¡Una ronda más, un gran miau!'}</h1><p class="result-description">${learn ? `Has recorrido la tabla del ${s.table} del principio al final. ¿La ponemos en práctica?` : `Has acertado ${s.firstTry} de 10. ${s.firstTry >= 8 ? '¡Tu práctica se nota!' : 'Cada intento te ha ayudado a aprender.'}`}<br>${division ? '¡Premio doble! ' : ''}Has ganado <strong>${s.earned} ${s.earned === 1 ? 'estrella' : 'estrellas'}</strong>.</p>
      <div class="result-reward">${data.dreams ? dreams.roundMessage(data.dreams, data.selectedCat) : s.unlocked.length ? `<strong>¡${s.unlocked.map(item => item.name).join(' y ')} ${pair ? 'se unen' : 'se une'} a tu pandilla!</strong><br>Ya puedes elegir un nuevo compañero.${s.unlocked.map(item => discoveryDescription(item, pair)).join('')}` : next ? `${icon('paw')} Te ${next.stars - data.stars === 1 ? 'falta' : 'faltan'} <strong>${next.stars - data.stars} ${next.stars - data.stars === 1 ? 'estrella' : 'estrellas'}</strong> para conocer a ${next.name}.` : '¡Toda la pandilla está contigo! Sigue jugando con tu favorito.'}</div>
      <div class="result-buttons">${actions}</div></main>`;
  }
  function discoveryDescription(item, includeName = false) {
    return `<span class="sr-only"> ${includeName ? item.name + '. ' : ''}${escape(item.description)}</span>`;
  }
  // Both galleries keep the action and progress as the short accessible name.
  // Hidden descriptions are referenced once and never appear in an exercise.
  function describeCompanions(screen) {
    for (const button of screen.querySelectorAll('button[data-action="select-cat"]')) {
      const item = CATS.find(cat => cat.id === button.dataset.cat);
      if (!item || !isUnlocked(item)) continue;
      const description = document.createElement('span');
      description.hidden = true;
      description.id = `companion-${item.id}`;
      description.textContent = item.description;
      screen.appendChild(description);
      button.setAttribute('aria-describedby', description.id);
    }
  }
  function catsView() {
    if (data.dreams) return dreams.gallery(data.dreams, data.selectedCat);
    const unlockedCount = data.unlockedCats.length;
    return `<main class="screen cats-screen"><div class="cats-header">${header('Tu pandilla')}<div class="gallery-heading"><h1>Un montón de miaus</h1><span class="collection-count" aria-label="${unlockedCount} de ${CATS.length} gatitos desbloqueados">${unlockedCount} / ${CATS.length}</span></div><p class="page-intro">Toca un gatito para elegir a tu compañero.</p></div>
      <section class="cats-scroll" tabindex="0" role="region" aria-label="Galería de ${CATS.length} gatitos"><div class="cat-grid">${CATS.map(item => {
        const unlocked = isUnlocked(item);
        const selected = data.selectedCat === item.id;
        return `<button class="cat-card ${unlocked ? '' : 'locked'} ${selected ? 'selected' : ''}" data-action="select-cat" data-cat="${item.id}" aria-label="${item.name}, ${selected ? 'tu compañero actual' : unlocked ? 'elegir gatito' : `se desbloquea con ${item.stars} estrellas`}" aria-pressed="${selected}">${selected ? '<span class="selected-check" aria-hidden="true">✓</span>' : ''}<div aria-hidden="true">${cat(selected ? 'wave' : unlocked ? 'idle' : 'sleep', item.id)}</div><strong>${item.name}</strong>${unlocked ? `<span>${selected ? '¡Juego contigo!' : item.note}</span>` : `<span class="lock-chip">${icon('lock')}${item.stars} estrellas</span>`}</button>`;
      }).join('')}</div></section>
      <footer class="cats-footer"><div class="gallery-reward">${icon('star')}<p><strong>¡Siempre ganas al terminar!</strong><span>1 estrella, 2 con 5 aciertos y 3 con 8.<br><b class="double-note">Al dividir ganas el doble (2, 4 o 6).</b></span></p></div></footer></main>`;
  }
  function greetSelectedCat(button) {
    const artwork = button?.querySelector('.cat-art');
    if (!artwork || state.paused || data.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const finish = event => {
      if (event.animationName !== 'plush-picked') return;
      artwork.classList.remove('cat-picked');
      artwork.removeEventListener('animationend', finish);
      artwork.removeEventListener('animationcancel', finish);
    };
    artwork.addEventListener('animationend', finish);
    artwork.addEventListener('animationcancel', finish);
    artwork.classList.add('cat-picked');
  }
  function celebrate(count) {
    if (data.reduceMotion || state.paused) return;
    document.querySelectorAll('.confetti').forEach(node => node.remove());
    const layer = document.createElement('div');
    layer.className = 'confetti'; layer.setAttribute('aria-hidden', 'true');
    const colors = ['#ef8e53', '#f7d575', '#91bfa2', '#b6a5d6', '#70a49d'];
    layer.innerHTML = Array.from({ length: count }, (_, i) => `<i style="--x:${Math.random() * 100}%;--c:${colors[i % colors.length]};--dur:${1.3 + Math.random() * .8}s;--delay:${Math.random() * .25}s;--rot:${Math.random() * 800 - 400}deg"></i>`).join('');
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 2600);
  }
  function toast(message) {
    clearTimeout(state.toastTimer);
    document.querySelectorAll('.toast').forEach(node => node.remove());
    const node = document.createElement('div');
    node.className = 'toast'; node.setAttribute('role', 'status'); node.textContent = message;
    document.body.appendChild(node);
    state.toastTimer = setTimeout(() => node.remove(), 2800);
  }
  function privacyMarkup() {
    const policy = window.MiauPrivacy || {};
    const sections = Array.isArray(policy.sections) ? policy.sections : [];
    const title = policy.title || 'Política de privacidad';
    const content = sections.map(section => `<section class="privacy-section"><h3>${escape(section.title || '')}</h3>${(Array.isArray(section.paragraphs) ? section.paragraphs : []).map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}</section>`).join('');
    return `<div class="modal-header privacy-header"><h2 id="modal-title">${escape(title)}</h2></div><article class="privacy-content" tabindex="0" aria-label="Texto completo de la política de privacidad"><p class="privacy-meta">${escape(policy.appName || 'Miautemáticas')}${policy.updated ? ` · Actualizada: ${escape(policy.updated)}` : ''}</p>${policy.summary ? `<p class="privacy-summary">${escape(policy.summary)}</p>` : ''}${content || '<p>No se ha podido cargar el texto de la política de privacidad.</p>'}</article><div class="privacy-footer"><button class="primary" data-action="privacy-back">${icon('back')}Volver a Ajustes</button></div>`;
  }
  function modalMarkup(kind) {
    if (kind === 'privacy') return privacyMarkup();
    if (kind === 'settings') return `<div class="modal-header"><h2 id="modal-title">A tu gusto</h2><button class="round-btn" data-action="close-modal" aria-label="Cerrar ajustes">${icon('close')}</button></div><button class="settings-row" data-action="setting-sound" role="switch" aria-checked="${data.sound}">${icon(data.sound ? 'sound' : 'mute')}<span class="settings-copy"><strong>Sonidos de gatitos</strong><small>Maullidos y pequeñas celebraciones</small></span><span class="toggle ${data.sound ? 'on' : ''}" aria-hidden="true"></span></button><button class="settings-row" data-action="setting-motion" role="switch" aria-checked="${!data.reduceMotion}">${icon('paw')}<span class="settings-copy"><strong>Gatitos en movimiento</strong><small>Parpadeos, saltitos y confeti</small></span><span class="toggle ${!data.reduceMotion ? 'on' : ''}" aria-hidden="true"></span></button><button class="settings-row privacy-link" data-action="privacy">${icon('lock')}<span class="settings-copy"><strong>Política de privacidad</strong><small>Información para las familias</small></span>${icon('arrow')}</button><div class="settings-row">${icon('clock')}<span class="settings-copy"><strong>5 segundos para pensar</strong><small>En Aprender. Toca al gato para ver la respuesta,<br>y otra vez para avanzar.<br>En los juegos puedes pensar sin límite.<br>Al acertar, Siguiente avanza en 2 segundos o al tocarlo.<br>Si fallas, mira la solución y pulsa Siguiente.</small></span></div><p class="settings-foot">Aprender y Una tabla: del 1 al 10.<br>Revueltas y Dividir: factores del 2 al 9.<br>Sin anuncios ni compras.<br>Tu progreso se guarda en este navegador o app web.<br><span id="offline-state" role="status">${window.offlineLabel}</span><br>${window.installHint}<br>Miautemáticas web · ${VERSION}</p><button class="reset-button" data-action="reset-confirm">${debug ? 'Reiniciar la partida de pruebas' : 'Borrar el progreso'}</button>`;
    if (kind === 'exit') return `<div class="mini-cat" aria-hidden="true">${cat('wave')}</div><h2 id="modal-title">¿Volvemos al inicio?</h2><p style="margin-top:12px">Esta ronda se quedará sin terminar. Tus estrellas y tus gatitos seguirán guardados.</p><div class="modal-actions"><button class="primary" data-action="close-modal">Seguir jugando ${icon('paw')}</button><button class="secondary" data-action="exit-confirm">Volver al inicio</button></div>`;
    return `<h2 id="modal-title">${debug ? '¿Reiniciar solo las pruebas?' : '¿Borrar todo el progreso?'}</h2><p style="margin-top:12px">Se borrarán las estrellas y los gatitos desbloqueados. Empezarás de nuevo con Miso.${debug ? ' Tu partida habitual se conserva.' : ''}</p><div class="modal-actions"><button class="primary" data-action="close-modal">Conservar mi progreso</button><button class="secondary" data-action="reset">Sí, empezar de cero</button></div>`;
  }
  let previousFocus = null;
  let settingsScrollTop = 0;
  function showModal(kind, options = {}) {
    stopTimer(true);
    if (!state.modal) previousFocus = document.activeElement;
    state.modal = kind;
    overlay.innerHTML = `<div class="modal-backdrop${kind === 'privacy' ? ' privacy-backdrop' : ''}"><section class="modal${kind === 'privacy' ? ' privacy-modal' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">${modalMarkup(kind)}</section></div>`;
    app.setAttribute('inert', '');
    app.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'hidden';
    overlay.querySelector('.modal').scrollTop = options.scrollTop || 0;
    const focusTarget = kind === 'privacy' ? overlay.querySelector('.privacy-content') : options.privacyFocus ? overlay.querySelector('[data-action="privacy"]') : overlay.querySelector('button');
    focusTarget?.focus({ preventScroll: true });
  }
  function returnToSettings() {
    showModal('settings', { scrollTop: settingsScrollTop, privacyFocus: true });
  }
  function closeModal(resume = true) {
    const hadModal = !!state.modal;
    state.modal = null;
    overlay.innerHTML = '';
    app.removeAttribute('inert');
    app.removeAttribute('aria-hidden');
    document.body.style.overflow = '';
    if (hadModal && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    if (resume && !state.paused) startTimer();
  }
  function handleBack() {
    if (state.modal === 'privacy') { returnToSettings(); return true; }
    if (state.modal) { closeModal(); return true; }
    if (state.screen === 'welcome') { startDreams(); return true; }
    if (state.screen === 'achievement') { continueDream(); return true; }
    if (debug?.advance()) return true;
    if (state.screen === 'results' && !nextCat() && !data.dreams) { welcomePandilla(); return true; }
    if (state.screen === 'learn' || state.screen === 'quiz') { showModal('exit'); return true; }
    if (state.screen !== 'home') { setScreen('home'); return true; }
    return false;
  }
  function setMuted() {
    data.sound = !data.sound; save(); applyPreferences();
    if (data.sound) CatSounds.play('meow');
    // Updating only this button preserves the ongoing five-second countdown.
    const button = app.querySelector('[data-action="mute"]');
    if (button) { button.innerHTML = icon(data.sound ? 'sound' : 'mute'); button.setAttribute('aria-label', data.sound ? 'Silenciar sonidos' : 'Activar sonidos'); button.setAttribute('aria-pressed', String(data.sound)); }
  }
  function onClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    CatSounds.unlock();
    const action = button.dataset.action;
    switch (action) {
      case 'debug-continue': debug?.advance(); break;
      case 'welcome': if (!debug?.advance()) welcomePandilla(); break;
      case 'start-dreams': CatSounds.play('tap'); startDreams(); break;
      case 'continue-dream': CatSounds.play('tap'); continueDream(); break;
      case 'mode': {
        CatSounds.play('tap');
        const mode = button.dataset.mode;
        if (mode === 'learn' || mode === 'single') { state.chooseMode = mode; setScreen('choose'); }
        else startQuiz(mode);
        break;
      }
      case 'table': {
        CatSounds.play('meow');
        const table = Number(button.dataset.table);
        if (state.chooseMode === 'learn') startLearning(table); else startQuiz('single', table);
        break;
      }
      case 'reveal':
        if (state.screen === 'learn' && !state.paused && !state.modal) {
          if (state.session.revealed) learnNext(); else revealAnswer();
        }
        break;
      case 'learn-next': learnNext(); break;
      case 'previous':
        if (state.screen === 'learn' && state.session.index > 0) { stopTimer(); state.session.index--; state.session.revealed = false; state.remaining = THINK_MS; CatSounds.play('tap'); render(); }
        break;
      case 'answer': answerQuestion(Number(button.dataset.value)); break;
      case 'quiz-next': quizNext(); break;
      case 'back': CatSounds.play('tap'); handleBack(); break;
      case 'home': case 'exit-confirm': CatSounds.play('tap'); setScreen('home'); break;
      case 'cats': CatSounds.play('tap'); setScreen('cats'); break;
      case 'select-cat': {
        const item = CATS.find(entry => entry.id === button.dataset.cat);
        if (!item) break;
        if (!isUnlocked(item)) { CatSounds.play('tap'); toast(`Faltan ${item.stars - data.stars} ${item.stars - data.stars === 1 ? 'estrella' : 'estrellas'} para conocer a ${item.name}.`); }
        else {
          const scrollTop = app.querySelector('.cats-scroll')?.scrollTop || 0;
          const hadFocus = document.activeElement === button;
          data.selectedCat = item.id;
          save();
          CatSounds.play('meow');
          render();
          const scroller = app.querySelector('.cats-scroll');
          if (scroller) scroller.scrollTop = scrollTop;
          const selectedButton = app.querySelector(`[data-cat="${item.id}"]`);
          if (hadFocus) selectedButton?.focus({ preventScroll: true });
          greetSelectedCat(selectedButton);
          if (data.dreams) announce(`¡${item.name} juega contigo!`);
          else toast(`¡${item.name} juega contigo!`);
        }
        break;
      }
      case 'settings': CatSounds.play('tap'); showModal('settings'); break;
      case 'privacy':
        if (state.modal !== 'settings') break;
        settingsScrollTop = overlay.querySelector('.modal').scrollTop;
        CatSounds.play('tap'); showModal('privacy'); break;
      case 'privacy-back':
        if (state.modal === 'privacy') { CatSounds.play('tap'); returnToSettings(); }
        break;
      case 'close-modal': CatSounds.play('tap'); closeModal(); break;
      case 'mute': setMuted(); break;
      case 'setting-sound': data.sound = !data.sound; save(); applyPreferences(); showModal('settings'); if (data.sound) CatSounds.play('meow'); break;
      case 'setting-motion': data.reduceMotion = !data.reduceMotion; save(); applyPreferences(); CatSounds.play('tap'); showModal('settings'); break;
      case 'reset-confirm': showModal('reset'); break;
      case 'reset': data = initialData(); save(); setScreen('home'); toast('Empezamos de nuevo. ¡Hola, Miso!'); break;
      case 'practice-now': CatSounds.play('tap'); startQuiz('single', state.session.table); break;
      case 'again': { const { mode, table } = state.session; CatSounds.play('tap'); if (mode === 'learn') startLearning(table); else startQuiz(mode, table); break; }
    }
  }
  function pause() {
    if (state.paused) return;
    state.paused = true;
    stopTimer(true);
    document.body.classList.add('miau-paused');
    CatSounds.pause();
  }
  function resume() {
    if (document.hidden || !state.paused) return;
    state.paused = false;
    document.body.classList.remove('miau-paused');
    if (data.sound) CatSounds.resume();
    if (!state.modal) startTimer();
  }
  document.addEventListener('click', onClick);
  document.addEventListener('pointerdown', () => CatSounds.unlock(), { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
  window.addEventListener('app-paused', pause);
  window.addEventListener('app-resumed', resume);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); if (!event.repeat) handleBack(); return; }
    if (event.key !== 'Tab' || !state.modal) return;
    const elements = [...overlay.querySelectorAll('button:not(:disabled),[tabindex="0"]')];
    if (!elements.length) return;
    const first = elements[0], last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  window.MiauApp = Object.freeze({ handleBack, pause, resume, version: VERSION });
  applyPreferences();
  if (!nextCat() && !data.dreams) welcomePandilla();
  else if (data.dreams?.pending) setScreen('achievement');
  else render();
})();
