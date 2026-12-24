/* Dream progress is local to each companion. Lifetime stars never get spent. */
window.MiauDreams = function (cats, icon, header) {
  'use strict';
  const catalog = window.DreamCatalog;
  const goals = [3, 8, 15, 24];
  const last = goals.length;
  const ceiling = goals[last - 1];
  const level = stars => goals.filter(goal => stars >= goal).length;
  const art = (id, index, kind) => `art/dreams/${catalog[id].id}/${index + 1}/${kind}.webp`;
  const palette = path => `--paper:${path.fondo};--accent:${path.tinta}`;
  const starsText = n => `${n} ${n === 1 ? 'estrella' : 'estrellas'}`;
  const remaining = n => `${n === 1 ? 'Falta' : 'Faltan'} ${starsText(n)}`;

  function start() {
    return { started: true, stars: Object.fromEntries(cats.map(c => [c.id, 0])) };
  }
  function restore(saved) {
    if (saved?.started !== true) return undefined;
    const progress = start();
    for (const { id } of cats) {
      const n = saved.stars?.[id];
      if (Number.isInteger(n) && n > 0) progress.stars[id] = Math.min(n, ceiling);
    }
    const p = saved.pending;
    if (p && cats.some(c => c.id === p.id)) {
      const current = level(progress.stars[p.id]);
      if (p.level > 0 && p.level === current) {
        progress.pending = { id: p.id, level: current };
      } else if (p.level === 1 && p.nextLevel === 2 && progress.stars[p.id] === goals[1]) {
        // A six-star division round can take a cat from 2 to 8 in one go.
        progress.pending = { id: p.id, level: 1, nextLevel: 2 };
      }
    }
    return progress;
  }
  function award(progress, id, earned) {
    const before = progress.stars[id];
    const after = Math.min(ceiling, before + earned);
    progress.stars[id] = after;
    const first = level(before) + 1;
    const final = level(after);
    if (first <= final) {
      progress.pending = { id, level: first };
      if (first < final) progress.pending.nextLevel = final;
    }
  }
  function advance(progress) {
    const { id, level: current, nextLevel } = progress.pending;
    if (nextLevel > current) {
      progress.pending = { id, level: nextLevel };
      return true;
    }
    delete progress.pending;
    return false;
  }
  function status(progress, id) {
    const path = catalog[id];
    const stars = progress.stars[id];
    const done = level(stars);
    const index = Math.min(done, last - 1);
    const previous = goals[index - 1] || 0;
    const left = goals[index] - stars;
    const percent = 100 * (stars - previous) / (goals[index] - previous);
    const label = done === last ? '¡Sueño cumplido!' : `Paso ${index + 1} de ${last}`;
    return { id, path, done, index, step: path.hitos[index], stars, left, percent, label };
  }
  function portrait(progress, id, mood) {
    const { path, index } = status(progress, id);
    return `<svg class="cat-art cat-art--${id} cat-art--${mood} dream-cat" viewBox="0 0 320 320"
      role="img" aria-label="${path.nombre}, ${path.rol}" focusable="false">
      <g class="cat-whole"><g class="cat-pose"><image href="${art(id, index, 'michi')}" x="8" y="8" width="304" height="304"/></g></g>
    </svg>`;
  }
  function object(id, index) {
    return `<img class="dream-object" src="${art(id, index, 'objeto')}" width="256" height="256" alt="${catalog[id].hitos[index].objeto}" draggable="false">`;
  }
  function token(progress, id) {
    const { path, index } = status(progress, id);
    return `<span class="floating-number float-b dream-token" style="${palette(path)}">${object(id, index)}</span>`;
  }
  function meter(info) {
    return `<div class="tiny-progress" aria-hidden="true"><i style="width:${info.percent}%"></i></div>`;
  }
  const complete = (progress, id) => progress.stars[id] >= ceiling;
  function completed(progress) {
    return cats.filter(c => complete(progress, c.id)).length;
  }
  function banner(progress, id) {
    const info = status(progress, id);
    const { path, index, label, left } = info;
    return `<button class="collection-banner dream-banner" data-action="cats" style="${palette(path)}">
      <span class="collection-mini" aria-hidden="true">${object(id, index)}</span>
      <div class="collection-copy"><strong>${path.nombre} · ${path.rol}</strong>
      <p>${left ? `${label} · ${remaining(left)}` : completed(progress) === cats.length ? '¡Todos los sueños cumplidos!' : '¡Sueño cumplido! Elige otro michi.'}</p>${meter(info)}</div>${icon('arrow')}</button>`;
  }
  function card(progress, id, selected) {
    const info = status(progress, id);
    const { path, left, label, done } = info;
    const description = `${path.nombre}, ${path.rol}. ${label}${left ? '. ' + remaining(left) : ''}`;
    return `<button class="cat-card dream-card ${selected ? 'selected' : ''}" data-action="select-cat"
      data-cat="${id}" data-level="${done}" style="${palette(path)}" aria-label="${description}" aria-pressed="${selected}">
      ${selected ? '<span class="selected-check" aria-hidden="true">✓</span>' : ''}
      <div class="dream-portrait" aria-hidden="true">${portrait(progress, id, selected ? 'wave' : 'idle')}</div>
      <strong>${path.nombre}</strong><div class="dream-role">${path.rol}</div>
      <div class="dream-progress">${left ? `<div class="step-numbers">${label}</div>${meter(info)}
        <div class="step-left">${icon('star')} ${remaining(left)}</div>` :
        `<div class="dream-complete">${icon('star')}${label}</div>`}</div>
    </button>`;
  }
  function gallery(progress, selected) {
    const { path, step, left, index } = status(progress, selected);
    const count = completed(progress);
    return `<main class="screen cats-screen dream-gallery">
      <div class="cats-header">${header('Tu pandilla')}
        <div class="gallery-heading"><h1>Sueños cumplidos</h1>
          <span class="collection-count" aria-label="${count} de ${cats.length} sueños cumplidos">${count} / ${cats.length}</span></div>
        <p class="page-intro">${count === cats.length ? '¡Lo habéis logrado! Elige con quién jugar.' : 'Elige un michi. Tus estrellas le ayudan a cumplir su sueño.'}</p>
      </div>
      <section class="cats-scroll" tabindex="0" role="region" aria-label="Los sueños de los ${cats.length} gatitos">
        <div class="cat-grid">${cats.map(c => card(progress, c.id, c.id === selected)).join('')}</div>
      </section>
      <footer class="cats-footer dream-footer" style="${palette(path)}">
        <div class="step-object">${object(selected, index)}</div>
        <div class="active-goal"><b>${path.nombre} · ${left ? remaining(left) : '¡Lo logró!'}</b>
          <p>${step.titulo}</p></div>
        <button class="primary" data-action="home" aria-label="Jugar con ${path.nombre}">¡A jugar!</button>
      </footer></main>`;
  }
  function roundMessage(progress, id) {
    const { path, left, step } = status(progress, id);
    if (!left) return completed(progress) === cats.length
      ? '<strong>¡Toda la pandilla ha cumplido sus sueños!</strong><br>Puedes seguir jugando con quien quieras.'
      : `<strong>¡${path.nombre} ha cumplido su sueño!</strong><br>Elige a otro michi para ayudarle.`;
    return `<strong>${path.nombre} · ${step.titulo}</strong><br>${remaining(left)} para completar este paso.`;
  }
  function welcome() {
    return `<main class="screen story-screen welcome-screen">
      <div class="story-heading"><div class="story-kicker">${icon('paw')} La pandilla al completo</div>
        <h1>¡Enhorabuena!</h1></div>
      <div class="story-picture family-portrait">
        <img src="art/dreams/familia.webp" width="1152" height="768" alt="Los doce gatitos juntos, con Shamsa, Miso y Ponyo en primera fila">
        <div class="story-seal" aria-hidden="true">${icon('star')}</div>
      </div>
      <div class="story-copy"><h2>¡Ya conoces a toda la pandilla!</h2>
        <p>Cada michi es único y tiene un sueño. Ahora que dominas las tablas, ¿quieres ayudarles a cumplirlo?</p>
        <p class="welcome-note">Elige un gatito y juega con él. Cada estrella que ganes le acercará a su sueño.</p>
      </div>
      <button class="primary story-next" data-action="start-dreams">Continuar ${icon('arrow')}</button>
    </main>`;
  }
  function achievement({ id, level: n }) {
    const path = catalog[id];
    const step = path.hitos[n - 1];
    const stops = goals.map((_, i) => `<i class="${i < n ? 'reached' : ''}">${i < n ? icon('check') : i + 1}</i>`).join('');
    return `<main class="screen story-screen achievement-screen" style="${palette(path)}" data-cat="${id}" data-level="${n}">
      <div class="story-heading"><div class="story-kicker">${path.nombre} · ${path.rol}</div><h1>${step.felicitacion}</h1></div>
      <div class="story-picture">
        <img class="story-scene" src="${art(id, n - 1, 'escena')}" width="608" height="608" alt="${path.camino} · ${step.titulo}">
        <div class="story-seal">${object(id, n - 1)}</div>
      </div>
      <div class="story-copy"><h2>${step.titulo}</h2><p>${step.texto}</p></div>
      <div class="story-track" role="img" aria-label="${n} de ${last} pasos completados">${stops}</div>
      <button class="primary story-next" data-action="continue-dream">Continuar ${icon('arrow')}</button>
    </main>`;
  }
  return { start, restore, award, advance, complete, portrait, token, banner, gallery, roundMessage, welcome, achievement };
};
