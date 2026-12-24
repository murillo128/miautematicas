/* End-to-end contracts for the twelve dreams. Use real UI actions after seeding
   legacy records. Chromium intercepts the app origin so no live data is touched. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { caminos } = require('../assets/profesiones/catalogo.json');
const version = require('./version.cjs');

const web = path.resolve(__dirname, '../web');
const base = 'https://example.test/miautematicas/';
const key = 'miautematicas.progress.v1';
const ids = caminos.map(c => c.key);
const costs = [3, 8, 15, 24];
const fixture = { version: 1, stars: 111, unlockedCats: ids.slice(0, -1), selectedCat: 'shamsa',
  sound: false, reduceMotion: true, rounds: 41, tables: { 7: { learned: true, best: 7, rounds: 3 } } };
const sizes = [[320,568], [393,852], [568,320], [740,360], [768,1024], [1024,768]];
const errors = [], cases = [];
const report = { scope: 'Local Chromium using the shared web files and synthetic progress. No Android device.',
  cases, errors, viewports: sizes, thresholds: costs, milestones: 0, storyLayouts: 0 };
async function check(name, run) {
  await run();
  cases.push(name);
  console.log('PASS', name);
}

async function exercise(browser) {
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (!r.ok()) errors.push(r.url()); });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(base)) { errors.push(url); return route.abort(); }
    return route.fulfill({ path: path.join(web, url.slice(base.length)) });
  });
  await page.goto(base + 'index.html');
  report.appVersion = await page.evaluate(() => MiauApp.version);
  assert.equal(report.appVersion, version);
  const data = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const tap = selector => page.locator(selector).first().evaluate(el => el.click());
  const act = name => tap(`[data-action="${name}"]`);
  const select = id => tap(`[data-cat="${id}"]`);
  const count = selector => page.locator(selector).count();
  const text = selector => page.locator(selector).textContent();
  const stars = (save, id) => save.dreams.stars[id] ?? 0;
  async function seed(record) {
    await page.evaluate(([k, save]) => localStorage.setItem(k, JSON.stringify(save)), [key, record]);
    await page.reload();
  }
  async function finish(mode = 'learn', correct = 10) {
    await page.evaluate(({ mode, correct }) => {
      const click = selector => document.querySelector(selector).click();
      click(`[data-mode="${mode}"]`);
      if (mode === 'learn' || mode === 'single') click('[data-table="2"]');
      for (let i = 0; i < 10; i++) {
        if (mode === 'learn') {
          click('[data-action="reveal"]');
          click('[data-action="reveal"]');
        } else {
          const operands = document.querySelector('.equation').children;
          const a = Number(operands[0].textContent), b = Number(operands[2].textContent);
          const answer = mode === 'divide' ? a / b : a * b;
          const options = Array.from(document.querySelectorAll('[data-action="answer"]'));
          options.find(el => (Number(el.dataset.value) === answer) === (i < correct)).click();
          click('[data-action="quiz-next"]');
        }
      }
    }, { mode, correct });
  }
  async function art(file) {
    const selector = `main img[src$="art/dreams/${file}"],main image[href$="art/dreams/${file}"]`;
    assert.ok(await count(selector), `Expected ${file} in the current screen`);
    await page.evaluate(async src => {
      const image = new Image();
      image.src = 'art/dreams/' + src;
      await image.decode();
      if (!image.naturalWidth) throw new Error(src);
    }, file);
  }
  async function checkLayout(action) {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const result = await page.evaluate(async action => {
        await document.fonts.ready;
        const el = document.querySelector(`[data-action="${action}"]`);
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return { width: document.documentElement.scrollWidth, bottom: box.bottom, visible: el.contains(hit) };
      }, action);
      assert.ok(result.visible && result.bottom <= height + 1 && result.width <= width + 1,
        `${action} ${width}×${height} ${JSON.stringify(result)}`);
      report.storyLayouts++;
    }
    await page.setViewportSize({ width: 393, height: 852 });
  }
  async function ordinaryCollection() {
    assert.equal(await count('.hero-art .yarn-icon'), 1);
    assert.equal(await count('.dream-cat'), 0);
    assert.match(await text('.collection-banner'), /11\s*\/\s*12/);
    await act('cats');
    assert.equal(await count('.cat-card.locked'), 1);
    assert.equal(await count('.cat-card .dream-cat'), 0);
    assert.doesNotMatch(await text('.cats-screen'), /sueñ|profesi/i);
    await act('back');
  }

  await check('Eleven cats show only the original game. Ponyo appears before the group photo.', async () => {
    await seed(fixture);
    await ordinaryCollection();
    assert.deepEqual(await data(), fixture);
    await finish();
    assert.equal(await count('.results-screen .cat-art--ponyo'), 1);
    assert.match(await text('.result-reward'), /Ponyo/);
    assert.equal(await count('.welcome-screen,.dream-cat'), 0);
    assert.equal((await data()).stars, 112);
    assert.equal((await data()).dreams, undefined);
    await act('welcome');
    await art('familia.webp');
    await checkLayout('start-dreams');
    await page.reload();
    assert.equal(await count('.welcome-screen'), 1);
    await act('start-dreams');
    assert.equal(await count('.cat-card .dream-cat'), 12);
    for (const cat of caminos) {
      const card = page.locator('.cat-card[data-cat="' + cat.key + '"]');
      const copy = await card.textContent();
      assert.ok(copy.includes(cat.nombre) && copy.includes(cat.rol));
      assert.match(copy, /Paso 1 de 4/);
      assert.match(copy, /Faltan 3 estrellas/);
    }
    const save = await data();
    assert.equal(save.dreams.started, true);
    assert.ok(ids.every(id => stars(save, id) === 0));
    assert.deepEqual(save.tables[7], fixture.tables[7]);
    await page.reload();
    assert.equal(await count('.home-screen'), 1);
    assert.equal(await count('.hero-art .yarn-icon[src$="yarn-coral.png"]'), 0);
  });
  await check('An early web unlock of Ponyo still waits for the twelfth cat, Shamsa.', async () => {
    const { unlockedCats, ...old } = fixture;
    await seed({ ...old, stars: 70, selectedCat: 'ponyo' });
    await ordinaryCollection();
    await act('cats');
    await select('ponyo');
    await seed({ ...await data(), stars: 87 });
    await ordinaryCollection();
    await finish();
    assert.match(await text('.result-reward'), /Shamsa/);
    await page.reload();
    assert.equal(await count('.welcome-screen'), 1);
    await act('start-dreams');
    assert.equal((await data()).selectedCat, 'ponyo');
  });
  await check('A premature or malformed dream record does not bypass the collection or invent awards.', async () => {
    const dreams = { started: true, stars: { ginger: -1, gray: '12', ponyo: 23, unknown: 9 },
      pending: { id: 'ponyo', level: 4 } };
    await seed({ ...fixture, dreams });
    await ordinaryCollection();
    await seed({ ...fixture, stars: 148, unlockedCats: ids, dreams });
    await act('cats');
    await select('ponyo');
    const restored = await data();
    assert.deepEqual(restored.dreams.stars, Object.fromEntries(ids.map(id => [id, id === 'ponyo' ? 23 : 0])));
    assert.equal(restored.dreams.pending, undefined);
    await act('back');
    await finish('mixed');
    await art('ponyo/4/escena.webp');
    assert.equal((await data()).stars, 151);
    assert.equal(stars(await data(), 'ponyo'), 24);
  });
  await check('Legacy stars do not count twice. Division doubles the selected companion’s reward once across reloads.', async () => {
    await seed({ ...fixture, stars: 400, unlockedCats: ids });
    await act('start-dreams');
    await select('ginger');
    await act('back');
    await finish();
    await act('home');
    await act('cats');
    await select('ponyo');
    await act('back');
    await finish('single', 5);
    await page.reload();
    const before = await data();
    assert.equal(before.stars, 403);
    assert.equal(stars(before, 'ginger'), 1);
    assert.equal(stars(before, 'ponyo'), 2);
    assert.equal(before.selectedCat, 'ponyo');
    await finish('divide', 5);
    await art('ponyo/1/escena.webp');
    const pending = await data();
    assert.equal(pending.stars, 407);
    assert.equal(stars(pending, 'ginger'), 1);
    assert.equal(stars(pending, 'ponyo'), 6);
    assert.deepEqual(pending.dreams.pending, { id: 'ponyo', level: 1 });
    await page.reload();
    assert.equal(await count('.achievement-screen'), 1);
    await art('ponyo/1/escena.webp');
    await act('continue-dream');
    assert.equal(await count('.home-screen'), 1);
    await page.reload();
    assert.equal(await count('.achievement-screen'), 0);
    assert.equal(stars(await data(), 'ponyo'), 6);
    assert.equal((await data()).stars, 407);
    assert.equal((await data()).dreams.pending, undefined);
    await art('ponyo/2/michi.webp');
    await art('ponyo/2/objeto.webp');
    await act('cats');
    assert.match(await text('[data-cat="ponyo"]'), /Faltan 2 estrellas/);
    assert.match(await text('[data-cat="ginger"]'), /Faltan 2 estrellas/);
    assert.match(await text('[data-cat="shamsa"]'), /Faltan 3 estrellas/);
    await act('back');
    await finish('mixed', 5);
    await art('ponyo/2/escena.webp');
    assert.equal(stars(await data(), 'ponyo'), 8);
    assert.equal((await data()).stars, 409);
  });

  // The next 96 rounds are uninterrupted. Only the game writes progress.
  await seed({ ...fixture, stars: 112, unlockedCats: ids });
  await act('start-dreams');
  const expected = Object.fromEntries(ids.map(id => [id, 0]));
  for (const cat of caminos) {
    await check(cat.nombre + ' earns the four illustrated milestones in order', async () => {
      await select(cat.key);
      await act('back');
      let level = 0;
      for (let score = 3; score <= 24; score += 3) {
        const h = cat.hitos[level];
        const banner = await text('.collection-banner');
        assert.ok(banner.includes(cat.nombre) && banner.includes('Paso ' + (level + 1) + ' de 4'));
        assert.ok(banner.includes((costs[level] - score + 3) + ' estrella'), banner);
        await art(h.archivos.michi);
        await art(h.archivos.objeto);
        await finish('mixed');
        expected[cat.key] = score;
        const save = await data();
        assert.equal(save.selectedCat, cat.key);
        for (const id of ids) assert.equal(stars(save, id), expected[id], id);
        if (score >= costs[level]) {
          const copy = await text('.achievement-screen');
          assert.ok(copy.includes(h.titulo) && copy.includes(h.texto), h.titulo);
          await art(h.archivos.escena);
          assert.equal(await count('.story-track .reached'), level + 1);
          await checkLayout('continue-dream');
          await act('continue-dream');
          report.milestones++;
          level++;
        }
        assert.equal(await count('.results-screen'), 1);
        await act('home');
      }
      assert.equal(level, 4);
      await act('cats');
      assert.equal(await count('.dream-complete'), report.milestones / 4);
      assert.match(await text('.collection-count'), new RegExp((report.milestones / 4) + '\\s*/\\s*12'));
    });
  }
  await check('Completed dreams remain complete, stars continue, and reset restores the original game.', async () => {
    const save = await data();
    assert.equal(save.stars, 400);
    assert.equal(save.rounds, fixture.rounds + 96);
    await act('back');
    await finish();
    assert.equal(await count('.achievement-screen'), 0);
    assert.equal((await data()).stars, 401);
    assert.equal(stars(await data(), 'ponyo'), 24);
    await page.reload();
    await act('settings');
    await act('reset-confirm');
    await act('reset');
    await page.reload();
    assert.equal((await data()).stars, 0);
    assert.equal((await data()).dreams, undefined);
    assert.match(await text('.collection-banner'), /1\s*\/\s*12/);
    assert.equal(await count('.hero-art .yarn-icon'), 1);
    assert.deepEqual(errors, []);
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined, args: ['--no-sandbox'] });
  report.browser = browser.version();
  try {
    await exercise(browser);
    report.status = 'passed';
  } catch (e) {
    report.status = 'failed';
    report.failure = String(e);
    throw e;
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(__dirname, `report-dreams-${version}.json`), JSON.stringify(report, null, 2) + '\n');
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
