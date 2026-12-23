/* Chromium with local assets at the old storage origins, not an Android device. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const key = 'miautematicas.progress.v1';
const ids = ['ginger', 'tuxedo', 'gray', 'cream', 'calico', 'brown', 'black', 'white', 'siamese', 'tabby', 'shamsa', 'ponyo'];
const prices = [0, 3, 7, 12, 18, 25, 32, 42, 54, 69, 88, 112];
const old = (stars, selectedCat) => ({
  version: 1, stars, selectedCat, sound: false, reduceMotion: true, rounds: 39,
  tables: { '7': { learned: true, rounds: 4, best: 9 } }
});

async function exercise(browser, android) {
  const base = android ? 'https://appassets.androidplatform.net/assets/' : 'https://example.test/miautematicas/';
  const page = await browser.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    // Keep repeated reloads light. art-check.cjs tests the actual PNG assets.
    if (route.request().resourceType() === 'image') return route.abort();
    return route.fulfill({ path: path.join(__dirname, '../web', url.slice(base.length)) });
  });
  await page.goto(base + 'index.html');
  const stored = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const select = id => page.locator('[data-cat="' + id + '"]').evaluate(el => el.click());
  async function seed(record) {
    await page.evaluate(([k, r]) => localStorage.setItem(k, JSON.stringify(r)), [key, record]);
    await page.reload();
  }
  async function gallery(stars, owned, selected) {
    const next = ids.findIndex(id => !owned.includes(id));
    if (await page.locator('.welcome-screen').count()) {
      assert.equal(next, -1, 'Dreams require all twelve cats');
      await page.locator('[data-action="start-dreams"]').evaluate(el => el.click());
    } else {
      const banner = page.locator('.collection-banner');
      if (next >= 0) {
        assert.ok((await banner.textContent()).includes(owned.length + '/12'));
        assert.equal(await banner.locator('.cat-art--' + ids[next]).count(), 1);
        assert.ok((await banner.textContent()).includes((prices[next] - stars) + ' estrella'));
      } else {
        assert.equal((await stored()).dreams.started, true);
      }
      await banner.evaluate(el => el.click());
    }
    const cards = await page.locator('.cat-card').evaluateAll(nodes => nodes.map(el => ({
      id: el.dataset.cat, locked: el.classList.contains('locked'), selected: el.getAttribute('aria-pressed') === 'true'
    })));
    assert.deepEqual(cards, ids.map(id => ({ id, locked: !owned.includes(id), selected: selected === id })));
  }
  async function earnOne(record, reward) {
    await seed(record);
    await page.evaluate(() => {
      document.querySelector('[data-mode="learn"]').click();
      document.querySelector('[data-table="2"]').click();
      for (let i = 0; i < 20; i++) document.querySelector('[data-action="reveal"]').click();
    });
    const result = await page.locator('.result-reward').textContent();
    assert.equal(result.includes('se une a tu pandilla'), Boolean(reward), result);
    if (reward) assert.ok(result.includes(reward), result);
    assert.equal((await stored()).stars, record.stars + 1);
    await page.reload();
  }

  // A new game must mark its first save so that later reloads never apply the legacy rates.
  await gallery(0, ['ginger'], 'ginger');
  await select('ginger');
  assert.deepEqual((await stored()).unlockedCats, ['ginger']);

  for (const [stars, selected, count] of [[49, 'siamese', 9], [60, 'tabby', 10],
    [70, android ? 'tabby' : 'ponyo', 10], [82, android ? 'ginger' : 'shamsa', 10]]) {
    const legacy = old(stars, selected);
    const owned = ids.slice(0, count);
    if (!android && stars >= 70) owned.push('ponyo');
    if (!android && stars >= 82) owned.push('shamsa');
    await seed(legacy);
    await gallery(stars, owned, selected);
    await select('gray');
    const { unlockedCats, dreams, ...saved } = await stored();
    if (owned.length === ids.length) assert.equal(dreams.started, true);
    else assert.equal(dreams, undefined);
    assert.deepEqual(saved, { ...legacy, selectedCat: 'gray' });
    assert.deepEqual(unlockedCats.sort(), [...owned].sort());
    await page.reload();
    await gallery(stars, owned, 'gray');
    await select(selected);
    assert.equal((await stored()).selectedCat, selected);
  }
  // Pipa was earned at 60. Reaching her current threshold must not announce her twice.
  await earnOne(old(68, 'tabby'), null);
  await gallery(69, ids.slice(0, 10), 'tabby');
  if (!android) {
    // A previous owner of Ponyo can earn Shamsa later, without earning Ponyo again.
    const previous = [...ids.slice(0, 10), 'ponyo'];
    await earnOne(old(81, 'ponyo'), null);
    await gallery(82, previous, 'ponyo');
    await earnOne({ ...await stored(), stars: 87 }, 'Shamsa');
    await gallery(88, ids, 'ponyo');
    await earnOne({ ...await stored(), stars: 111 }, null);
    await gallery(112, ids, 'ponyo');
  }
  for (const [before, count, reward] of [[39, 7, null], [41, 8, 'Copito'], [81, 10, null],
    [87, 11, 'Shamsa'], [111, 12, 'Ponyo']]) {
    await earnOne({ ...old(before, 'gray'), unlockedCats: ids.filter((_, i) => prices[i] <= before) }, reward);
    await gallery(before + 1, ids.slice(0, count), 'gray');
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', base, 'legacy ownership, selection, new unlocks and reload');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined, args: ['--no-sandbox'] });
  try {
    await exercise(browser, true);
    await exercise(browser, false);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
