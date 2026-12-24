/* Chromium accessibility tree and DOM contracts, with local fixtures only.
   These checks do not replace listening to TalkBack or VoiceOver on a device. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { caminos } = require('../assets/profesiones/catalogo.json');

const key = 'miautematicas.progress.v1';
const button = 'button[data-action="select-cat"]';
const costs = [0, 3, 7, 12, 18, 25, 32, 42, 54, 69, 88, 112];
const clean = value => String(value || '').replace(/\s+/g, ' ').trim();

async function exercise(browser, dir) {
  const root = path.join(__dirname, '..', dir);
  const base = dir === 'web' ? 'https://appassets.androidplatform.net/assets/' : 'https://example.test/miautematicas/';
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(base)) { errors.push(url); return route.abort(); }
    return route.fulfill({ path: path.join(root, url.slice(base.length).split('?')[0] || 'index.html') });
  });
  const session = await page.context().newCDPSession(page);
  await session.send('Accessibility.enable');
  const tree = async () => (await session.send('Accessibility.getFullAXTree')).nodes.filter(n => !n.ignored);
  const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const tap = selector => page.locator(selector).first().evaluate(el => el.click());
  const descriptions = new Map();

  async function seed(fields) {
    await page.evaluate(([k, fields]) => localStorage.setItem(k, JSON.stringify({
      version: 1, unlockedCats: ['ginger'], selectedCat: 'ginger', reduceMotion: true, sound: false, ...fields
    })), [key, fields]);
    await page.reload();
    await page.locator('.home-screen').waitFor();
  }

  async function gallery(stars, selected, dreams) {
    const cards = await page.locator(button).evaluateAll(nodes => nodes.map(el => {
      const id = el.getAttribute('aria-describedby');
      const target = id && document.getElementById(id);
      return {
        cat: el.dataset.cat, label: el.getAttribute('aria-label'), pressed: el.getAttribute('aria-pressed'),
        ref: id, text: target?.textContent, lang: target?.closest('[lang]')?.lang,
        hidden: target?.hidden && !target.getClientRects().length, visible: el.innerText
      };
    }));
    assert.equal(cards.length, caminos.length);
    const buttons = (await tree()).filter(n => n.role.value === 'button');
    const unique = new Set();
    for (const [i, cat] of caminos.entries()) {
      const card = cards.find(c => c.cat === cat.key);
      const chosen = cat.key === selected;
      assert.equal(card.pressed, String(chosen), cat.nombre);
      assert.ok(card.label.startsWith(cat.nombre), cat.nombre);
      const ax = buttons.find(n => n.name?.value === card.label);
      assert.ok(ax, 'Missing accessible button for ' + cat.nombre);
      if (stars < costs[i]) {
        assert.match(card.label, new RegExp(costs[i] + ' estrellas'));
        assert.equal(card.ref, null, 'Locked ' + cat.nombre);
        assert.equal(clean(ax.description?.value), '');
        continue;
      }
      if (dreams) {
        const points = dreams.stars[cat.key] || 0;
        const goals = [3, 8, 15, 24];
        const at = goals.findIndex(g => g > points);
        assert.ok(card.label.includes(cat.rol), cat.nombre);
        if (at < 0) assert.match(card.label, /sueño cumplido/i);
        else {
          assert.ok(card.label.includes('Paso ' + (at + 1) + ' de 4'));
          assert.match(card.label, new RegExp('\\b' + (goals[at] - points) + ' estrellas?\\b'));
        }
      } else assert.match(card.label, chosen ? /compañero actual/ : /elegir gatito/);
      const text = clean(card.text);
      assert.ok(card.ref && card.hidden, 'Missing hidden description for ' + cat.nombre);
      assert.match(card.lang, /^es(-|$)/i);
      assert.ok(text.split(' ').length >= 3 && text.length <= 280, 'Expected a short description for ' + cat.nombre);
      assert.ok(!clean(card.visible).includes(text) && !card.label.includes(text));
      assert.equal(clean(ax.description?.value), text, 'Accessible description for ' + cat.nombre);
      unique.add(text);
      if (descriptions.has(cat.key)) assert.equal(descriptions.get(cat.key), text);
      descriptions.set(cat.key, text);
    }
    assert.equal(unique.size, costs.filter(n => n <= stars).length);
  }

  await page.goto(base + 'index.html');
  for (const { stars, dreams, select } of [
    { stars: 111, select: 'shamsa' },
    { stars: 155, dreams: { started: true, stars: { ginger: 24, gray: 7, calico: 8, ponyo: 15 } }, select: 'ponyo' }
  ]) {
    await seed({ stars, dreams });
    await tap('.collection-banner');
    await gallery(stars, 'ginger', dreams);
    await page.locator(button + '[data-cat="' + select + '"]').click();
    assert.equal((await read()).selectedCat, select);
    await gallery(stars, select, dreams);
    await tap('[data-action="back"]');
    for (const mode of ['learn', 'single', 'mixed', 'divide']) {
      await tap('button[data-mode="' + mode + '"]');
      if (mode === 'learn' || mode === 'single') await tap('[data-table="7"]');
      await page.locator('.game-screen').waitFor();
      const names = (await tree()).map(n => clean(n.name?.value) + ' ' + clean(n.description?.value)).join(' ');
      const contents = clean(await page.locator('.game-screen').textContent());
      for (const text of descriptions.values()) {
        assert.ok(!names.includes(text) && !contents.includes(text), mode + ' repeats a cat description');
      }
      await page.reload();
      assert.equal((await read()).selectedCat, select);
    }
  }

  await seed({ stars: 2 });
  await tap('button[data-mode="divide"]');
  await page.evaluate(() => {
    for (let i = 0; i < 10; i++) {
      const operands = document.querySelector('.equation').children;
      const answer = Number(operands[0].textContent) / Number(operands[2].textContent);
      document.querySelector('[data-action="answer"][data-value="' + answer + '"]').click();
      document.querySelector('[data-action="quiz-next"]').click();
    }
  });
  // A description belongs to the existing drawing. Clipped text can still
  // leak into a selection even when the picture looks exactly the same.
  async function checkResults(ids) {
    const expected = ids.map(id => caminos.find(c => c.key === id).nombre + '. ' + descriptions.get(id));
    const images = (await tree()).filter(n => n.role.value === 'image').map(n => n.name?.value);
    assert.deepEqual(images, expected);
    const art = page.locator('.result-art');
    assert.equal(await art.locator('.cat-art').count(), Math.max(1, ids.length));
    assert.equal(await art.locator('button, a, [tabindex]').count(), 0);
    const selected = await page.locator('.results-screen').evaluate(el => {
      const selection = window.getSelection();
      selection.selectAllChildren(el);
      const text = selection.toString();
      selection.removeAllRanges();
      return text;
    });
    for (const desc of descriptions.values()) assert.ok(!clean(selected).includes(desc));
  }
  await checkResults(['tuxedo', 'gray']);
  for (const [stars, ids] of [[2, ['tuxedo']], [0, []]]) {
    await seed({ stars });
    await tap('[data-mode="learn"]');
    await tap('[data-table="2"]');
    await page.evaluate(() => {
      for (let i = 0; i < 20; i++) document.querySelector('[data-action="reveal"]').click();
    });
    await checkResults(ids);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', dir, 'gallery descriptions, locked cards, selection, dream progress, four modes, reward portraits and text selection');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME, args: ['--no-sandbox'] });
  try { for (const dir of ['web', 'docs']) await exercise(browser, dir); }
  finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
