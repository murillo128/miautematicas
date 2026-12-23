// Run against the generated PWA. Keep the actual link out of source control.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { caminos } = require('../assets/profesiones/catalogo.json');

const uid = process.env.MIAU_DEBUG_UID;
assert.ok(uid, 'Set MIAU_DEBUG_UID to the test link identifier without the question mark');
const root = path.resolve(__dirname, '../docs');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.webp': 'image/webp', '.png': 'image/png', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const file = path.join(root, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    return res.writeHead(404).end();
  }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

async function exercise(page, base) {
  const realKey = 'miautematicas.progress.v1';
  const debugKey = 'miautematicas.debug.v1';
  const original = JSON.stringify({ version: 1, stars: 7, selectedCat: 'gray', rounds: 4, sound: false });
  const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), debugKey);
  const normalSave = () => page.evaluate(k => localStorage.getItem(k), realKey);
  const tap = action => page.locator(`[data-action="${action}"]`).click();
  const add = amount => page.locator(`[data-debug-stars="${amount}"]`).click();
  const absent = async () => assert.equal(await page.locator('[data-debug-stars]').count(), 0);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(base);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [realKey, original]);
  for (const suffix of ['', '?debug', '?00000000-0000-4000-8000-000000000000', '?' + uid + '&extra=1']) {
    await page.goto(base + suffix);
    await page.locator('.home-screen .cat-art--gray').first().waitFor();
    await absent();
  }
  assert.equal(await saved(), null);
  await page.goto(base + '?' + uid);
  await page.locator('[data-debug-stars="5"]').waitFor();
  assert.equal((await page.locator('.star-counter').innerText()).trim(), '0');
  assert.equal(await page.locator('.hero-art .yarn-icon').count(), 1);

  // Two real learning rounds let one +5 cross both Pixel (3) and Nube (7).
  for (let round = 0; round < 2; round++) {
    await page.locator('[data-mode="learn"]').click();
    await page.locator('[data-table="2"]').click();
    await absent();
    await page.evaluate(() => {
      for (let i = 0; i < 20; i++) document.querySelector('[data-action="reveal"]').click();
    });
    await tap('home');
  }
  assert.equal((await saved()).stars, 2);
  const thresholds = [0, 3, 7, 12, 18, 25, 32, 42, 54, 69, 88, 112];
  let total = 2, next = 1;
  for (const n of [5, ...Array(5).fill(3), ...Array(18).fill(5)]) {
    if (total === 7) {
      await page.reload();
      await page.locator('.collection-banner').click();
      assert.equal((await saved()).stars, 7);
    }
    const view = total < 7 ? '.home-screen' : '.cats-screen';
    await page.locator(view).waitFor();
    await add(n);
    total += n;
    assert.equal((await saved()).stars, total);
    while (next < thresholds.length && total >= thresholds[next]) {
      const cat = caminos[next++];
      await page.locator(`.results-screen .cat-art--${cat.key}`).waitFor();
      await absent();
      if (cat.key === 'ponyo') await tap('welcome');
      else await tap('debug-continue');
    }
    if (total < 112) {
      await page.locator(view).waitFor();
      assert.equal(await page.locator('.dream-cat,.welcome-screen').count(), 0);
    }
  }
  const collection = await saved();
  assert.equal(collection.rounds, 2);
  assert.deepEqual(collection.unlockedCats, caminos.map(c => c.key));
  assert.equal(collection.dreams, undefined);
  await page.locator('.welcome-screen .family-portrait img').evaluate(img => img.decode());
  await tap('start-dreams');
  assert.equal(await page.locator('.dream-card').count(), 12);
  assert.ok(Object.values((await saved()).dreams.stars).every(n => n === 0));
  console.log('PASS all cat discoveries in order, then the family and the dreams');

  await page.locator('[data-cat="ponyo"]').click();
  await add(3);
  await page.locator('.achievement-screen[data-cat="ponyo"][data-level="1"]').waitFor();
  await absent();
  await tap('continue-dream');
  await page.locator('.dream-gallery').waitFor();
  await add(5);
  await page.locator('.achievement-screen[data-cat="ponyo"][data-level="2"]').waitFor();
  await tap('continue-dream');
  await page.locator('[data-cat="ginger"]').click();
  await tap('back');
  await add(3);
  await page.locator('.achievement-screen[data-cat="ginger"][data-level="1"]').waitFor();
  await tap('continue-dream');
  await page.locator('.home-screen').waitFor();
  await page.reload();
  await page.locator('[data-debug-stars="3"]').waitFor();
  const progress = await saved();
  assert.equal(progress.dreams.stars.ponyo, 8);
  assert.equal(progress.dreams.stars.ginger, 3);
  assert.equal(progress.stars, 123);
  assert.equal(await normalSave(), original);
  await page.goto(base);
  await page.locator('.hero-art .cat-art--gray').waitFor();
  await absent();
  assert.equal(await normalSave(), original);
  assert.deepEqual(await saved(), progress);
  await page.goto(base + '?' + uid);
  await tap('settings');
  await tap('reset-confirm');
  assert.match(await page.locator('#modal-title').innerText(), /solo las pruebas/);
  await tap('reset');
  assert.equal((await saved()).stars, 0);
  assert.deepEqual((await saved()).unlockedCats, ['ginger']);
  assert.equal(await normalSave(), original);
  assert.deepEqual(errors, []);
  console.log('PASS exact URL, independent saves, both controls, companion changes and reload');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined, args: ['--no-sandbox'] });
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const page = await browser.newPage({ viewport: { width: 393, height: 852 },
      reducedMotion: 'reduce', serviceWorkers: 'block' });
    page.setDefaultTimeout(5000);
    await exercise(page, 'http://127.0.0.1:' + server.address().port + '/');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
