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
