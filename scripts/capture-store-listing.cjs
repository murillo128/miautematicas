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
const graphics = path.join(listing, 'es-ES/graphics');
const key = 'miautematicas.progress.v1';
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const device = (category, viewport, scale) => ({ category, viewport, scale });
const phone = device('phone', [360, 640], 3);
const tablet7 = device('tablet-7', [720, 1280], 2);
const tablet10 = device('tablet-10', [1280, 720], 2);
const entries = [
  { ...phone, file: '01-inicio.png', screen: 'home', cat: 'ginger' },
  { ...phone, file: '02-aprender.png', screen: 'learn', cat: 'ginger', table: 4, factor: 3 },
  { ...phone, file: '03-una-tabla.png', screen: 'single', cat: 'tuxedo', table: 6 },
  { ...phone, file: '04-revueltas.png', screen: 'mixed', cat: 'calico' },
  { ...phone, file: '05-dividir.png', screen: 'divide', cat: 'cream' },
  { ...phone, file: '06-galeria.png', screen: 'gallery', cat: 'tabby', stars: 60, galleryPreference: 'bottom' },
  { ...tablet7, file: '01-inicio.png', screen: 'home', cat: 'ginger' },
  { ...tablet7, file: '02-aprender.png', screen: 'learn', cat: 'ginger', table: 4, factor: 3 },
  { ...tablet7, file: '03-revueltas.png', screen: 'mixed', cat: 'calico' },
  { ...tablet7, file: '04-galeria.png', screen: 'gallery', cat: 'tabby', stars: 60, galleryPreference: 'top' },
  { ...tablet10, file: '01-inicio.png', screen: 'home', cat: 'ginger' },
  { ...tablet10, file: '02-aprender.png', screen: 'learn', cat: 'ginger', table: 4, factor: 3 },
  { ...tablet10, file: '03-dividir.png', screen: 'divide', cat: 'cream' },
  { ...tablet10, file: '04-galeria.png', screen: 'gallery', cat: 'tabby', stars: 60, galleryPreference: 'bottom' },
  { ...device('foldable', [720, 720], 2), file: '01-inicio-abierto.png', screen: 'home', cat: 'ginger' },
  { ...device('foldable', [960, 720], 2), file: '02-galeria-abierta.png', screen: 'gallery', cat: 'tabby', stars: 60, galleryPreference: 'bottom' },
  { ...device('foldable', [720, 960], 2), file: '03-revueltas-abierto.png', screen: 'mixed', cat: 'calico' },
  { ...device('foldable', [400, 640], 3), file: '04-aprender-plegado.png', screen: 'learn', cat: 'ginger', table: 4, factor: 3 }
];
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png' };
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
    const variants = [...window.CatArt.variants];
    const atlases = {};
    for (const [prefix, columns] of [['cats-', 3], ['cats-extra-', 2]]) {
      const image = new Image(); image.src = `art/${prefix}idle.png`; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d'); context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      const cellWidth = canvas.width / columns, cellHeight = canvas.height / 2;
      const bounds = [];
      for (let cell = 0; cell < columns * 2; cell++) {
        const x0 = (cell % columns) * cellWidth, y0 = Math.floor(cell / columns) * cellHeight;
        let left = cellWidth, top = cellHeight, right = 0, bottom = 0;
        for (let y = 0; y < cellHeight; y++) for (let x = 0; x < cellWidth; x++) {
          if (pixels[((y0 + y) * canvas.width + x0 + x) * 4 + 3] < 16) continue;
          left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
        }
        bounds.push({ left: 12 + left / cellWidth * 296, top: 12 + top / cellHeight * 296, right: 12 + right / cellWidth * 296, bottom: 12 + bottom / cellHeight * 296 });
      }
      atlases[prefix] = bounds;
    }
    const s = document.querySelector('.cats-scroll'), clip = s.getBoundingClientRect();
    const figures = [...document.querySelectorAll('.cat-card')].map(card => {
      const index = variants.indexOf(card.dataset.cat), extra = index >= 6;
      const b = atlases[extra ? 'cats-extra-' : 'cats-'][extra ? index - 6 : index];
      const matrix = card.querySelector('.cat-pose').getScreenCTM();
      const points = [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
      return { id: card.dataset.cat, left: Math.min(...points.map(p => p.x)), top: Math.min(...points.map(p => p.y)), right: Math.max(...points.map(p => p.x)), bottom: Math.max(...points.map(p => p.y)) };
    });
    return { clip: { left: clip.left, top: clip.top, right: clip.right, bottom: clip.bottom }, scrollTop: s.scrollTop, maxScroll: s.scrollHeight - s.clientHeight, figures };
  });
}

async function chooseGalleryScroll(page, preference) {
  const initial = await galleryFigures(page);
  let best;
  for (let scroll = 0; scroll <= initial.maxScroll; scroll++) {
    let full = 0, partial = 0;
    for (const figure of initial.figures) {
      const top = figure.top - scroll, bottom = figure.bottom - scroll;
      const visible = Math.min(bottom, initial.clip.bottom) - Math.max(top, initial.clip.top);
      if (visible <= 1) continue;
      if (top >= initial.clip.top - 0.1 && bottom <= initial.clip.bottom + 0.1) full++; else partial++;
    }
    const distance = preference === 'bottom' ? initial.maxScroll - scroll : scroll;
    if (!best || partial < best.partial || (partial === best.partial && full > best.full) || (partial === best.partial && full === best.full && distance < best.distance)) best = { scroll, full, partial, distance };
  }
  await page.locator('.cats-scroll').evaluate((el, scroll) => { el.scrollTop = scroll; }, best.scroll);
  const actual = await galleryFigures(page);
  return { preference, choice: best, ...actual };
}

async function geometry(page, gallery) {
  return page.evaluate(gallery => {
    const rect = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; };
    const controlSelector = gallery ? '.cats-header button' : '.screen button';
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
      const fixture = {
        version: 1, stars: entry.stars || 25, selectedCat: entry.cat, sound: true, reduceMotion: true,
        rounds: entry.stars === 60 ? 24 : 12,
        tables: { '2': { learned: true, rounds: 3, best: 9 }, '5': { learned: true, rounds: 2, best: 8 } }
      };
      const seed = { single: 260623, mixed: 260624, divide: 260625 }[entry.screen] || 260622;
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
      assert.equal(await page.evaluate(() => window.MiauApp.version), '1.4.1');
      await settle(page);
      const navigation = [];
      let gallery;
      if (entry.screen === 'gallery') {
        await page.locator('.collection-banner').click(); navigation.push('Inicio → Tu pandilla de gatitos');
        await settle(page);
        gallery = await chooseGalleryScroll(page, entry.galleryPreference);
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
      const layout = await geometry(page, entry.screen === 'gallery');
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
      app: 'Miautemáticas', version: '1.4.1', locale: 'es-ES', sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim(),
      browser: browser.version(),
      sourceSha256: Object.fromEntries(['web/app.js', 'web/styles.css', 'web/index.html', 'web/cats.js', 'web/cat-assets.css'].map(file => [file, hash(fs.readFileSync(path.join(repo, file)))])),
      scope: 'Capturas auténticas de la interfaz web incluida en el WebView, renderizada con Chromium mediante navegación real. No se usó hardware Android ni un emulador Android. No se añadieron marcos, barras de sistema, textos comerciales ni elementos ajenos a la aplicación.',
      fixtures: 'Progreso de demostración fijado explícitamente en localStorage: 25 estrellas en Inicio/juegos y 60 en galería; cada archivo registra todos sus valores. Movimiento reducido usa el ajuste real de la app; la semilla solo fija el orden de las preguntas. Audio activado en la interfaz y salida del navegador silenciada durante la captura.',
      captureMethod: 'PNG directo del viewport a la escala indicada, sin recortar ni editar píxeles. Lectura manual de Aprender hasta mostrar 4 × 3. Juegos con opciones en espera de respuesta. En galería se usa el desplazamiento real para encuadrar siluetas completas.',
      screenshotCount: records.length, categoryCounts: Object.fromEntries(['phone', 'tablet-7', 'tablet-10', 'foldable'].map(category => [category, records.filter(record => record.category === category).length])),
      warnings: records.flatMap(record => record.warnings.map(warning => ({ file: record.file, warning }))), errors, badResponses, externalRequests,
      screenshots: records
    };
    fs.writeFileSync(path.join(listing, filter ? 'capture-manifest.partial.json' : 'capture-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
