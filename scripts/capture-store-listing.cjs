/* Authentic local UI captures. No injected UI, marketing overlays or device chrome. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const repo = path.resolve(__dirname, '..');
const web = path.join(repo, 'web');
const listing = path.join(repo, 'store-listing');
const version = require('../tests/version.cjs');
const key = 'miautematicas.progress.v1';
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const device = (category, viewport, scale) => ({ category, viewport, scale });
const phone = device('phone', [360, 640], 3);
const tablet7 = device('tablet-7', [720, 1280], 2);
const tablet10 = device('tablet-10', [1024, 576], 2.5);
const entries = [
  { ...phone, file: '01-inicio.png', screen: 'home', cat: 'ginger' },
  { ...phone, file: '02-aprender.png', screen: 'learn', cat: 'calico', table: 4, factor: 3 },
  { ...phone, file: '03-una-tabla.png', screen: 'single', cat: 'tuxedo', table: 7 },
  { ...phone, file: '04-dividir.png', screen: 'divide', cat: 'cream' },
  { ...phone, file: '05-revueltas.png', screen: 'mixed', cat: 'shamsa', stars: 94 },
  { ...phone, file: '06-galeria.png', screen: 'gallery', cat: 'shamsa', stars: 97, galleryPreference: 'bottom' },
  { ...device('phone', [405, 720], 8 / 3), file: '07-suenos.png', screen: 'dreams', cat: 'gray', galleryPreference: 'top' },
  { ...phone, file: '08-el-oceano-de-ponyo.png', screen: 'achievement', cat: 'ponyo' },
  { ...tablet7, file: '01-inicio.png', screen: 'home', cat: 'shamsa', stars: 94 },
  { ...tablet7, file: '02-aprender.png', screen: 'learn', cat: 'ginger', table: 5, factor: 6 },
  { ...tablet7, file: '03-revueltas.png', screen: 'mixed', cat: 'calico' },
  { ...device('tablet-7', [864, 1536], 5 / 3), file: '04-suenos.png', screen: 'dreams', cat: 'ponyo', galleryPreference: 'bottom' },
  { ...tablet10, file: '01-inicio.png', screen: 'home', cat: 'gray' },
  { ...tablet10, file: '02-aprender.png', screen: 'learn', cat: 'cream', table: 3, factor: 6 },
  { ...tablet10, file: '03-dividir.png', screen: 'divide', cat: 'shamsa', stars: 94 },
  { ...tablet10, file: '04-nube-astronauta.png', screen: 'achievement', cat: 'gray' },
  { ...device('foldable', [720, 720], 2), file: '01-inicio-abierto.png', screen: 'home', cat: 'ginger' },
  { ...device('foldable', [720, 960], 2), file: '02-revueltas-abierto.png', screen: 'mixed', cat: 'shamsa', stars: 94 },
  { ...device('foldable', [400, 640], 3), file: '03-aprender-plegado.png', screen: 'learn', cat: 'ginger', table: 4, factor: 3 },
  { ...device('foldable', [960, 720], 2), file: '04-chispa-bombera.png', screen: 'achievement', cat: 'calico' }
];

function demo(entry) {
  // Start from a current-format Android save. Passing an explicit list avoids
  // the special migration of pre-1.5 web saves where Ponyo cost 70 stars.
  const data = {
    version: 1, stars: entry.stars || 25, unlockedCats: ['ginger'],
    selectedCat: entry.cat, sound: true, reduceMotion: true,
    tables: { '2': { learned: true, rounds: 3, best: 9 }, '5': { learned: true, rounds: 2, best: 8 } }
  };
  if (entry.screen === 'dreams' || entry.screen === 'achievement') {
    const stars = { ginger: 24, tuxedo: 10, gray: 20, cream: 5, calico: 14, brown: 2,
      black: 9, white: 24, siamese: 2, tabby: 6, shamsa: 12, ponyo: 21 };
    data.dreams = { started: true, stars };
    if (entry.screen === 'achievement') {
      stars[entry.cat] = 24;
      data.dreams.pending = { id: entry.cat, level: 4 };
    }
    data.stars = 112 + Object.values(stars).reduce((a, b) => a + b, 0);
  }
  data.rounds = Math.ceil(data.stars / 2.2);
  return data;
}

const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = path.join(web, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(web + path.sep)) { response.writeHead(403); response.end(); return; }
  fs.readFile(file, (error, bytes) => { response.writeHead(error ? 404 : 200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }); response.end(error ? 'Missing' : bytes); });
});

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const sources = [...new Set([...document.querySelectorAll('img,svg image')].map(el => el.getAttribute('src') || el.getAttribute('href')).filter(Boolean))];
    await Promise.all(sources.map(async src => { const image = new Image(); image.src = src; await image.decode(); }));
  });
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.toast,.confetti,[role="dialog"]').count(), 0, 'No toast, transient overlay or dialog in a store screenshot');
}

async function galleryFigures(page) {
  return page.evaluate(async () => {
    const scroller = document.querySelector('.cats-scroll');
    const clip = scroller.getBoundingClientRect();
    const cache = new Map();
    const figures = [];
    // Read each visible sprite's actual atlas offsets (including the shared
    // Ponyo/Shamsa sheet) or its individual WebP in the dreams gallery.
    for (const card of document.querySelectorAll('.cat-card')) {
      const sprite = card.querySelector('.cat-pose image');
      const src = sprite.getAttribute('href');
      if (!cache.has(src)) {
        const image = new Image(); image.src = src; await image.decode();
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', { willReadFrequently: true });
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        context.drawImage(image, 0, 0);
        cache.set(src, context);
      }
      const context = cache.get(src);
      const scale = context.canvas.width / sprite.width.baseVal.value;
      const isDream = card.classList.contains('dream-card');
      const offset = isDream ? 8 : 12;
      const cell = isDream ? 304 : 296;
      const sx = Math.round((offset - sprite.x.baseVal.value) * scale);
      const sy = Math.round((offset - sprite.y.baseVal.value) * scale);
      const size = Math.round(cell * scale);
      const pixels = context.getImageData(sx, sy, size, size).data;
      let left = size, top = size, right = 0, bottom = 0;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        if (pixels[(y * size + x) * 4 + 3] < 16) continue;
        left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
      }
      if (right <= left || bottom <= top) throw new Error('Empty sprite for ' + card.dataset.cat);
      const b = { left: offset + left / scale, right: offset + right / scale, top: offset + top / scale, bottom: offset + bottom / scale };
      const matrix = card.querySelector('.cat-pose').getScreenCTM();
      const points = [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
      const rect = card.getBoundingClientRect();
      figures.push({ id: card.dataset.cat, cardTop: rect.top, cardBottom: rect.bottom, left: Math.min(...points.map(p => p.x)), top: Math.min(...points.map(p => p.y)), right: Math.max(...points.map(p => p.x)), bottom: Math.max(...points.map(p => p.y)) });
    }
    return { clip: { left: clip.left, top: clip.top, right: clip.right, bottom: clip.bottom },
      scrollTop: scroller.scrollTop, maxScroll: scroller.scrollHeight - scroller.clientHeight, figures };
  });
}

async function chooseGalleryScroll(page, preference) {
  const initial = await galleryFigures(page);
  let best;
  for (let scroll = 0; scroll <= initial.maxScroll; scroll++) {
    let full = 0, partial = 0, cards = 0;
    for (const figure of initial.figures) {
      const delta = initial.scrollTop - scroll;
      const top = figure.top + delta, bottom = figure.bottom + delta;
      if (figure.cardTop + delta >= initial.clip.top - 0.1 && figure.cardBottom + delta <= initial.clip.bottom + 0.1) cards++;
      const visible = Math.min(bottom, initial.clip.bottom) - Math.max(top, initial.clip.top);
      if (visible <= 1) continue;
      if (top >= initial.clip.top - 0.1 && bottom <= initial.clip.bottom + 0.1) full++; else partial++;
    }
    const distance = preference === 'bottom' ? initial.maxScroll - scroll : scroll;
    if (!best || partial < best.partial || (partial === best.partial && (cards > best.cards ||
      (cards === best.cards && (full > best.full || (full === best.full && distance < best.distance)))))) {
      best = { scroll, full, partial, cards, distance };
    }
  }
  await page.locator('.cats-scroll').evaluate((el, scroll) => { el.scrollTop = scroll; }, best.scroll);
  const actual = await galleryFigures(page);
  return { preference, choice: best, ...actual };
}

async function geometry(page, gallery) {
  return page.evaluate(gallery => {
    const rect = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; };
    const controlSelector = gallery ? '.cats-header button,.cats-footer button' : '.screen button';
    const controls = [...document.querySelectorAll(controlSelector)].map(el => ({ action: el.dataset.action, ...rect(el) }));
    const cats = gallery ? [] : [...document.querySelectorAll('.screen .cat-art')].map(el => ({ className: el.getAttribute('class'), ...rect(el) }));
    return {
      viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], scroll: [scrollX, scrollY],
      screen: document.querySelector('.screen').dataset.view, equation: document.querySelector('.equation')?.textContent.replace(/\s+/g, ' ').trim() || null,
      controls, cats,
      galleryHeader: gallery ? rect(document.querySelector('.cats-header')) : null,
      galleryFooter: gallery ? rect(document.querySelector('.cats-footer')) : null,
      options: [...document.querySelectorAll('[data-action="answer"]')].map(el => el.textContent.trim())
    };
  }, gallery);
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] });
  const records = [], errors = [], badResponses = [], externalRequests = [];
  const filter = process.env.CAPTURE_FILTER;
  const cases = filter ? entries.filter(entry => `${entry.category}/${entry.file}`.includes(filter)) : entries;
  try {
    for (const entry of cases) {
      const [width, height] = entry.viewport;
      const fixture = demo(entry);
      const seed = { single: 260604, mixed: 260624, divide: 260625 }[entry.screen] || 260622;
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: entry.scale, isMobile: true, hasTouch: true, locale: 'es-ES', colorScheme: 'light', reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push({ capture: `${entry.category}/${entry.file}`, error: String(error) }));
      page.on('response', response => { if (response.status() >= 400) badResponses.push({ capture: entry.file, status: response.status(), url: response.url() }); });
      page.on('request', request => { if (!request.url().startsWith(origin + '/')) externalRequests.push(request.url()); });
      await page.addInitScript(({ key, fixture, seed }) => {
        localStorage.setItem(key, JSON.stringify(fixture));
        let state = seed >>> 0;
        Math.random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
      }, { key, fixture, seed });
      await page.goto(origin);
      assert.equal(await page.evaluate(() => window.MiauApp.version), version);
      await settle(page);
      const navigation = [];
      let gallery;
      if (entry.screen === 'gallery' || entry.screen === 'dreams') {
        await page.locator('.collection-banner').click(); navigation.push(entry.screen === 'dreams' ? 'Inicio → Sueños cumplidos' : 'Inicio → Tu pandilla de gatitos');
        await settle(page);
        assert.equal(await page.locator('.cat-card').count(), 12);
        assert.equal(await page.locator('.dream-card').count(), entry.screen === 'dreams' ? 12 : 0);
        assert.equal(await page.locator('.selected').getAttribute('data-cat'), entry.cat);
        gallery = await chooseGalleryScroll(page, entry.galleryPreference);
        const chosen = gallery.figures.find(f => f.id === entry.cat);
        assert.ok(chosen.top >= gallery.clip.top && chosen.bottom <= gallery.clip.bottom, 'Show the selected companion');
      } else if (entry.screen === 'achievement') {
        assert.equal(await page.locator('.achievement-screen').getAttribute('data-cat'), entry.cat);
        assert.equal(await page.locator('.achievement-screen').getAttribute('data-level'), '4');
        await page.locator('.story-scene').evaluate(img => img.decode());
        navigation.push('Retomar la felicitación del cuarto paso');
      } else if (entry.screen !== 'home') {
        await page.locator(`[data-action="mode"][data-mode="${entry.screen}"]`).click(); navigation.push(`Inicio → ${entry.screen}`);
        if (entry.table) { await page.locator(`[data-action="table"][data-table="${entry.table}"]`).click(); navigation.push(`Tabla ${entry.table}`); }
        if (entry.screen === 'learn') {
          for (let factor = 1; factor <= entry.factor; factor++) {
            await page.locator('[data-action="reveal"]').click();
            navigation.push(`Revelar ${entry.table} × ${factor}`);
            if (factor < entry.factor) await page.locator('[data-action="learn-next"]').click();
          }
        }
      }
      await settle(page);
      const layout = await geometry(page, !!gallery);
      if (entry.screen === 'single') assert.equal(layout.equation, '7×8=?');
      if (entry.screen === 'divide') assert.equal(layout.equation, '56÷7=?');
      const warnings = [];
      if (layout.document[0] > width || layout.document[1] > height) warnings.push('Document exceeds the requested viewport');
      if (layout.controls.some(r => r.x < -0.1 || r.y < -0.1 || r.right > width + 0.1 || r.bottom > height + 0.1)) warnings.push('A required control is outside the viewport');
      if (layout.cats.some(r => r.x < -0.1 || r.y < -0.1 || r.right > width + 0.1 || r.bottom > height + 0.1)) warnings.push('A kitten SVG extends outside the viewport');
      if (gallery?.choice.partial) warnings.push('A visible kitten silhouette intersects the gallery scroll boundary');
      const relativeFile = path.posix.join('es-ES/graphics', entry.category, entry.file);
      const file = path.join(listing, relativeFile);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const png = await page.screenshot({ path: file, type: 'png', fullPage: false, omitBackground: false, scale: 'device' });
      const pngInfo = { width: png.readUInt32BE(16), height: png.readUInt32BE(20), bitDepth: png[24], colorType: png[25], bytes: png.length, sha256: hash(png) };
      assert.deepEqual([pngInfo.width, pngInfo.height], [width * entry.scale, height * entry.scale]);
      assert.equal(pngInfo.colorType, 2, 'The screenshot must be a truecolor RGB PNG without alpha');
      assert.equal(pngInfo.bitDepth, 8);
      assert.ok(png.length < 8 * 1024 * 1024);
      records.push({ file: relativeFile, category: entry.category, screen: entry.screen, cssViewport: entry.viewport, deviceScaleFactor: entry.scale, png: pngInfo, fixture, randomSeed: seed, navigation, layout, gallery, warnings, authenticUi: true });
      console.log(`${warnings.length ? 'REVIEW' : 'OK'} ${relativeFile} ${pngInfo.width}×${pngInfo.height} ${png.length} bytes${warnings.length ? ' — ' + warnings.join('; ') : ''}`);
      await context.close();
    }
    assert.deepEqual(errors, []); assert.deepEqual(badResponses, []); assert.deepEqual(externalRequests, []);
    const manifest = {
      app: 'Miautemáticas', version, locale: 'es-ES', sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim(),
      browser: browser.version(),
      sourceSha256: Object.fromEntries(['web/app.js', 'web/styles.css', 'web/index.html', 'web/cats.js', 'web/cat-assets.css', 'web/dreams.js', 'web/dream-catalog.js', 'web/dreams.css', 'web/art/cats-duo.png'].map(file => [file, hash(fs.readFileSync(path.join(repo, file)))])),
      scope: 'Capturas auténticas de la interfaz web incluida en el WebView, renderizada con Chromium mediante navegación real. No se usó hardware Android ni un emulador Android. No se añadieron marcos, barras de sistema, textos comerciales ni elementos ajenos a la aplicación.',
      fixtures: 'Partidas de demostración locales con el movimiento reducido y los sonidos activados. El navegador silencia la salida de audio. La semilla fija el orden de las preguntas y opciones. Cada captura conserva los datos y la navegación empleados.',
      captureMethod: 'PNG directo del viewport a la escala indicada, sin recortar ni editar píxeles. En Aprender se avanza hasta revelar el resultado. En la galería se desplaza la cuadrícula para mostrar al compañero elegido. La app recupera las felicitaciones pendientes al abrir una partida.',
      screenshotCount: records.length, categoryCounts: Object.fromEntries(['phone', 'tablet-7', 'tablet-10', 'foldable'].map(category => [category, records.filter(record => record.category === category).length])),
      warnings: records.flatMap(record => record.warnings.map(warning => ({ file: record.file, warning }))), errors, badResponses, externalRequests,
      screenshots: records
    };
    if (!filter) fs.writeFileSync(path.join(listing, 'capture-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
