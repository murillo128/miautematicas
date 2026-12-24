/* Play real rounds against the generated PWA, then resize with results open. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '../docs');
const base = 'https://example.test/miautematicas/';
const sizes = [[412, 775], [390, 680], [360, 640], [320, 568], [320, 480], [740, 360], [568, 320], [768, 1024]];
const cases = [
  { mode: 'divide', stars: 3, correct: 7, earned: 4, reward: 'Nube se une' },
  { mode: 'divide', stars: 2, correct: 10, earned: 6, reward: 'Pixel y Nube se unen' },
  { mode: 'learn', stars: 2, earned: 1, reward: 'Pixel se une' }
];

async function finish(page, scenario) {
  await page.evaluate(stars => localStorage.setItem('miautematicas.progress.v1', JSON.stringify({
    version: 1, stars, selectedCat: 'ginger', unlockedCats: ['ginger'], sound: false, reduceMotion: true
  })), scenario.stars);
  await page.reload();
  await page.locator('.home-screen').waitFor();
  await page.evaluate(({ mode, correct }) => {
    const tap = selector => document.querySelector(selector).click();
    tap('button[data-mode="' + mode + '"]');
    if (mode === 'learn') {
      tap('[data-table="10"]');
      for (let i = 0; i < 20; i++) tap('[data-action="reveal"]');
      return;
    }
    for (let i = 0; i < 10; i++) {
      const operands = document.querySelector('.equation').children;
      const quotient = Number(operands[0].textContent) / Number(operands[2].textContent);
      const options = [...document.querySelectorAll('[data-action="answer"]')];
      options.find(el => (Number(el.dataset.value) === quotient) === (i < correct)).click();
      tap('[data-action="quiz-next"]');
    }
  }, scenario);
  const result = page.locator('.results-screen');
  await result.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await result.locator('.earned-stars .icon').count(), scenario.earned);
  assert.equal(await result.locator('.star-counter').innerText(), String(scenario.stars + scenario.earned));
  assert.equal(await result.locator('.result-buttons button').count(), 3);
  assert.ok((await result.locator('.result-reward').innerText()).includes(scenario.reward));
  if (scenario.correct) assert.match(await result.innerText(), new RegExp('Has acertado ' + scenario.correct + ' de 10'));
}

function checkLayout() {
  const issues = [];
  const screen = document.querySelector('.results-screen');
  // Checking the document alone would let overflow:hidden mask inaccessible controls.
  const doc = document.scrollingElement;
  if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth || scrollX || scrollY)
    issues.push('document ' + doc.scrollWidth + '×' + doc.scrollHeight);
  for (const el of [screen, ...screen.querySelectorAll('.topbar, .cat-art, .earned-stars .icon, h1, .result-description, .result-reward, button')]) {
    const r = el.getBoundingClientRect();
    const label = el.dataset.action || el.getAttribute('class') || el.tagName;
    if (!r.width || !r.height || r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1)
      issues.push(label + ' outside viewport');
    // Font metrics can extend beyond a heading's line box without clipping it.
    // Check containers that could actually cut content off or scroll internally.
    const style = getComputedStyle(el);
    if ((style.overflowY !== 'visible' && el.scrollHeight > el.clientHeight + 1) ||
        (style.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1))
      issues.push(label + ' overflows');
    if (el.matches('h1, .result-description, .result-reward')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const rect of range.getClientRects()) {
        if (rect.left < 0 || rect.right > innerWidth || rect.top < 0 || rect.bottom > innerHeight)
          issues.push(label + ' text outside viewport');
      }
    }
    if (el.matches('button')) {
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      if (el.disabled || !el.contains(hit) || Math.min(r.width, r.height) < 40) issues.push(label + ' not tappable');
    }
  }
  return issues;
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block', hasTouch: true, isMobile: true });
    const failures = [];
    page.on('pageerror', e => failures.push(e.message));
    await page.route('**/*', route => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      return route.fulfill({ path: path.join(root, url.slice(base.length).split('?')[0] || 'index.html') });
    });
    await page.goto(base);
    for (const scenario of cases) {
      await finish(page, scenario);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const issues = await page.evaluate(checkLayout);
        if (issues.length) failures.push(scenario.reward + ' ' + width + '×' + height + ' ' + issues.join(', '));
      }
    }
    assert.deepEqual(failures, []);
    console.log('PASS', cases.length * sizes.length, 'web result layouts without scrolling or clipped controls');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
