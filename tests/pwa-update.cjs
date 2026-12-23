// Real service workers need a stable origin and a live server for both releases.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..', 'docs');
const key = 'miautematicas.progress.v1';
const scope = '/miautematicas/';
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.webp': 'image/webp', '.png': 'image/png', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };

function previousRelease(current) {
  const git = (...args) => execFileSync('git', args, {
    cwd: path.dirname(__dirname), maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe']
  });
  let names;
  try {
    names = git('ls-tree', '-r', '--name-only', '5d7359f:docs').toString().trim().split('\n');
  } catch {
    // Shallow checkout. Simulate the ten-cat shell and its cache-first worker.
    console.log('Using simulated ten-cat release (5d7359f unavailable)');
    const old = new Map(current);
    old.delete('actualizar.html');
    old.set('app.js', current.get('app.js').toString()
      .replace('if (!nextCat() && !data.dreams) welcomePandilla();', 'if (false) welcomePandilla();')
      .replace(/^ +\{ id: '(shamsa|ponyo)'.*$/gm, ''));
    old.set('install.js', "navigator.serviceWorker.register('./sw.js');");
    old.set('sw.js', `
      self.oninstall = e => e.waitUntil(caches.open('miautematicas-' + registration.scope + '-old')
        .then(c => c.addAll(['./', 'app.js', 'install.js'])));
      self.onactivate = e => e.waitUntil(clients.claim());
      self.onfetch = e => e.respondWith(caches.match(e.request, {ignoreSearch:true})
        .then(hit => hit || fetch(e.request)));`);
    return old;
  }
  return new Map(names.map(name => [name, git('show', '5d7359f:docs/' + name)]));
}

async function checkGallery(page) {
  assert.match(await page.locator('.collection-banner').textContent(), /10\/12/);
  const saved = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  assert.equal(saved.stars, 60);
  assert.equal(saved.selectedCat, 'tabby');
  await page.locator('.collection-banner').click();
  const names = await page.locator('.cat-card strong').allTextContents();
  assert.equal(names.length, 12);
  assert.deepEqual(names.slice(-3), ['Pipa', 'Shamsa', 'Ponyo']);
  assert.equal(await page.locator('.cat-card.selected strong').textContent(), 'Pipa');
  await page.evaluate(async () => {
    const atlas = new Image();
    atlas.src = 'art/cats-duo.png';
    await atlas.decode();
  });
  await page.waitForLoadState('networkidle');
}

(async () => {
  const current = new Map();
  for (const name of fs.readdirSync(root, { recursive: true })) {
    const file = path.join(root, name);
    if (fs.statSync(file).isFile()) current.set(name.split(path.sep).join('/'), fs.readFileSync(file));
  }
  assert(current.has('actualizar.html'), 'Build the current web edition in docs first');
  let release = previousRelease(current);
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const name = url.pathname.slice(scope.length) || 'index.html';
    if (!url.pathname.startsWith(scope) || !release.has(name)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': mime[path.extname(name)] || 'text/plain', 'Cache-Control': 'no-store' });
    res.end(release.get(name));
  });
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || process.env.QA_CHROME, args: ['--no-sandbox']
  });
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + scope;
    const context = await browser.newContext();
    context.setDefaultTimeout(15000);
    const oldTab = await context.newPage();
    await oldTab.goto(base);
    await oldTab.waitForFunction(() => !!navigator.serviceWorker.controller);
    await oldTab.evaluate(k => localStorage.setItem(k, JSON.stringify({
      version: 1, stars: 60, selectedCat: 'tabby'
    })), key);
    await oldTab.reload();
    assert.match(await oldTab.locator('.collection-banner').textContent(), /10\/10/);

    // Keep the original tab open so a waiting worker cannot activate on its own.
    release = current;
    const page = await context.newPage();
    const visits = [];
    page.on('framenavigated', frame => {
      if (frame === page.mainFrame()) visits.push(frame.url());
    });
    await page.goto(base + 'actualizar.html', { waitUntil: 'commit' });
    await page.waitForURL(base);
    await checkGallery(page);
    release = new Map();
    await context.setOffline(true);
    await page.reload();
    await checkGallery(page);
    assert.deepEqual(visits, [base + 'actualizar.html', base, base]);
    console.log('PASS 10 → 12 cats, Pipa and 60 stars retained, online and offline, no reload loop');

    // Future editions must refresh an open home screen but never interrupt a round.
    await context.setOffline(false);
    await page.locator('[data-action="back"]').click();
    await page.locator('[data-mode="mixed"]').click();
    const equation = await page.locator('.equation').textContent();
    release = new Map(current);
    release.set('sw.js', current.get('sw.js').toString()
      .replace(/const revision = '[a-f0-9]+';/, "const revision = 'future';"));
    release.set('index.html', current.get('index.html').toString()
      .replace('<title>', '<meta name="test-edition" content="future"><title>'));
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      const changed = new Promise(resolve => navigator.serviceWorker.addEventListener(
        'controllerchange', () => resolve(), { once: true }));
      await registration.update();
      await changed;
    });
    assert.equal(await page.locator('.equation').textContent(), equation);
    assert.equal(visits.length, 3);
    await page.locator('[data-action="back"]').click();
    await page.locator('[data-action="exit-confirm"]').click();
    await page.locator('meta[name="test-edition"][content="future"]').waitFor({ state: 'attached' });
    await checkGallery(page);
    assert.equal(visits.length, 4);
    console.log('PASS active round undisturbed, refreshed once on return home');

    // None of the scenes has been visited yet. They must come from the offline cache.
    release = new Map();
    await context.setOffline(true);
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({
      version: 1, stars: 112, selectedCat: 'ponyo'
    })), key);
    await page.reload();
    await page.locator('.family-portrait img').evaluate(img => img.decode());
    await page.locator('[data-action="start-dreams"]').click();
    assert.equal(await page.locator('.cat-card .dream-cat').count(), 12);
    const images = [...current.keys()].filter(name => /^art\/dreams\/[^/]+\/[1-4]\/.*\.webp$/.test(name));
    assert.equal(images.length, 144);
    await page.evaluate(async names => {
      for (const name of names) {
        const image = new Image();
        image.src = name;
        await image.decode();
      }
    }, images);
    console.log('PASS offline family portrait, 12 professions and all 144 milestone images');
    if (process.env.MIAU_DEBUG_UID) {
      const progress = await page.evaluate(k => localStorage.getItem(k), key);
      await page.goto(base + '?' + process.env.MIAU_DEBUG_UID);
      await page.locator('[data-debug-stars="3"]').click();
      await page.locator('.results-screen .cat-art--tuxedo').waitFor();
      await page.locator('[data-action="debug-continue"]').click();
      await page.reload();
      await page.locator('[data-debug-stars="5"]').waitFor();
      assert.equal((await page.locator('.star-counter').innerText()).trim(), '3');
      await page.goto(base);
      await page.locator('.dream-banner').waitFor();
      assert.equal(await page.locator('[data-debug-stars]').count(), 0);
      assert.equal(await page.evaluate(k => localStorage.getItem(k), key), progress);
      console.log('PASS offline test link, independent cache navigation and regular progress');
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
