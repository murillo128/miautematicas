/* Targeted gallery footer regression. Chromium/web only, not Android execution. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const version = require('./version.cjs');

const repo = path.resolve(__dirname, '..');
const web = path.join(repo, 'web');
const out = path.join(__dirname, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const key = 'miautematicas.progress.v1';
// A legacy web player who owns Ponyo but is one star short of Shamsa.
const fixture = { version: 1, stars: 87, unlockedCats: ['ginger','tuxedo','gray','cream','calico','brown','black','white','siamese','tabby','ponyo'], selectedCat: 'ginger', sound: false, reduceMotion: true, rounds: 9, tables: { '2': { learned: true, rounds: 2, best: 8 } } };
const sizes = [[320, 568], [360, 780], [390, 844], [393, 852], [568, 320], [740, 360], [768, 1024], [1024, 768]];
const results = [], layouts = [], homeLayouts = [], animationEvidence = [], screenshots = [], errors = [], badResponses = [], requests = [];
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png', '.webp': 'image/webp' };
const hash = text => crypto.createHash('sha256').update(text).digest('hex');
const sourceSha256 = Object.fromEntries(['web/app.js', 'web/styles.css', 'web/cat-assets.css'].map(file => [file, hash(fs.readFileSync(path.join(repo, file)))]));

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.join(web, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(web + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (error, bytes) => {
    res.writeHead(error ? 404 : 200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(error ? 'Missing' : bytes);
  });
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) badResponses.push({ url: response.url(), status: response.status() }); });
  page.on('request', request => requests.push(request.url()));
  const action = name => page.locator(`[data-action="${name}"]`).first();
  const lastCard = () => page.locator('[data-action="select-cat"][data-cat="ponyo"]');

  async function check(name, run) {
    try { await run(); results.push({ name, ok: true }); console.log(`PASS ${name}`); }
    catch (error) { results.push({ name, ok: false, error: String(error) }); throw error; }
  }
  async function seed(width, height, safeBottom = 0) {
    await page.setViewportSize({ width, height });
    await page.goto(origin);
    assert.equal(await page.evaluate(() => window.MiauApp.version), version);
    await page.evaluate(({ key, fixture }) => localStorage.setItem(key, JSON.stringify(fixture)), { key, fixture });
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(value => document.documentElement.style.setProperty('--safe-bottom', `${value}px`), safeBottom);
  }
  async function shot(name) {
    await page.screenshot({ path: path.join(out, name), fullPage: true });
    screenshots.push(`screenshots/${name}`);
  }
  async function bounds() {
    return page.evaluate(() => {
      const rect = selector => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      const scroller = document.querySelector('.cats-scroll');
      const screenStyle = getComputedStyle(document.querySelector('.cats-screen'));
      const footerStyle = getComputedStyle(document.querySelector('.cats-footer'));
      return {
        viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], windowScroll: [scrollX, scrollY],
        screen: rect('.cats-screen'), header: rect('.cats-header'), footer: rect('.cats-footer'), reward: rect('.gallery-reward'), text: rect('.gallery-reward p'),
        scroll: rect('.cats-scroll'), grid: rect('.cat-grid'), scrollTop: scroller.scrollTop, scrollHeight: scroller.scrollHeight, clientHeight: scroller.clientHeight,
        bottomPadding: parseFloat(screenStyle.paddingBottom), rowGap: parseFloat(screenStyle.rowGap),
        footerPaddingTop: parseFloat(footerStyle.paddingTop), footerPaddingBottom: parseFloat(footerStyle.paddingBottom), footerBorderTop: parseFloat(footerStyle.borderTopWidth)
      };
    });
  }
  function verifyCompact(layout, safeBottom) {
    const [width, height] = layout.viewport;
    assert.ok(layout.document[0] <= width + 1 && layout.document[1] <= height + 1, 'Document must fit the viewport');
    assert.deepEqual(layout.windowScroll, [0, 0]);
    assert.ok(layout.bottomPadding <= safeBottom + 8.1 && layout.bottomPadding >= safeBottom, 'Only the compact gutter and explicit safe-area reserve may remain below the footer');
    assert.ok(Math.abs(height - layout.footer.bottom - layout.bottomPadding) < 1, 'Footer must sit at the bottom of the content area');
    const naturalHeight = layout.reward.height + layout.footerPaddingTop + layout.footerPaddingBottom + layout.footerBorderTop;
    assert.ok(Math.abs(layout.footer.height - naturalHeight) < 1, 'Footer must fit its text rather than stretching');
    const centeredTextInset = Math.max(0, (layout.reward.height - layout.text.height) / 2);
    assert.ok(Math.abs(layout.footer.bottom - layout.text.bottom - layout.footerPaddingBottom - centeredTextInset) < 1, 'Only vertical centering against the star icon may remain below the reward text');
    assert.ok(layout.scroll.top >= layout.header.bottom && layout.scroll.bottom <= layout.footer.top, 'Scrolling cats must not overlap the fixed header or footer');
    assert.ok(layout.clientHeight > 70, 'The gallery must retain usable scrolling space');
  }
  async function inspectGallery(width, height, safeBottom = 0) {
    await seed(width, height, safeBottom);
    await action('cats').click();
    assert.equal(await page.locator('.cat-card').count(), 12);
    const top = await bounds();
    verifyCompact(top, safeBottom);
    await page.locator('.cats-scroll').hover();
    await page.mouse.wheel(0, 5000);
    if (top.scrollHeight > top.clientHeight + 1) {
      await page.waitForFunction(() => { const s = document.querySelector('.cats-scroll'); return s.scrollTop >= s.scrollHeight - s.clientHeight - 1; });
    }
    await page.evaluate(() => window.scrollBy(0, 5000));
    const bottom = await bounds();
    verifyCompact(bottom, safeBottom);
    for (const section of ['header', 'footer']) {
      for (const dimension of ['left', 'top', 'right', 'bottom']) {
        assert.ok(Math.abs(bottom[section][dimension] - top[section][dimension]) < 0.1, `${section} must not move when cats scroll`);
      }
    }
    if (top.scrollHeight > top.clientHeight + 1) assert.ok(bottom.grid.top < top.grid.top);
    const last = await lastCard().boundingBox();
    assert.ok(last.y >= bottom.scroll.top - 1 && last.y + last.height <= bottom.scroll.bottom + 1, 'The final cat card must be fully reachable');
    assert.ok(await lastCard().evaluate(el => { const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return hit === el || el.contains(hit); }), 'The final cat must receive taps');
    await page.evaluate(() => {
      document.addEventListener('click', () => { window.qaScrollAtCatClick = document.querySelector('.cats-scroll').scrollTop; }, { capture: true, once: true });
    });
    await lastCard().click();
    const scrollAtClick = await page.evaluate(() => window.qaScrollAtCatClick);
    const selected = await bounds();
    layouts.push({ viewport: [width, height], simulatedSafeBottomPx: safeBottom, top, bottom, scrollAtClick, selectedScrollTop: selected.scrollTop, selected });
    assert.ok(Math.abs(selected.scrollTop - scrollAtClick) < 0.1, `Selecting the last cat must preserve the scroll at click entry, ${width}x${height}: click ${scrollAtClick}, after ${selected.scrollTop}`);
    assert.ok(Math.abs(selected.grid.height - bottom.grid.height) < 0.1, 'Selecting a cat must preserve the grid height');
    const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.deepEqual(stored, { ...fixture, selectedCat: 'ponyo' }, 'Selecting a cat may only change the selected companion');
    await shot(`gallery-footer-1.3.2-${width}x${height}-safe${safeBottom}.png`);
    return top;
  }
  async function inspectHome(width, height) {
    await action('back').click();
    await page.locator('.home-screen').waitFor();
    const layout = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], onCats: document.body.classList.contains('on-cats'),
      controls: [...document.querySelectorAll('.home-screen button')].map(el => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; })
    }));
    assert.equal(layout.onCats, false);
    assert.ok(layout.document[0] <= width + 1 && layout.document[1] <= height + 1);
    assert.equal(await page.locator('[data-action="mode"]').count(), 4);
    assert.ok(layout.controls.every(r => r.left >= -1 && r.top >= -1 && r.right <= width + 1 && r.bottom <= height + 1));
    homeLayouts.push(layout);
  }
  async function animatedGallery({ width = 393, height = 852, stars = 60, reduceMotion = false, systemReduce = false } = {}) {
    await page.emulateMedia({ reducedMotion: systemReduce ? 'reduce' : 'no-preference' });
    await seed(width, height);
    await page.evaluate(({ key, stars, reduceMotion }) => {
      const progress = JSON.parse(localStorage.getItem(key));
      delete progress.unlockedCats; progress.stars = stars; progress.reduceMotion = reduceMotion;
      localStorage.setItem(key, JSON.stringify(progress));
    }, { key, stars, reduceMotion });
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await action('cats').click();
  }
  async function cardGeometry() {
    return page.locator('.cat-card').evaluateAll(cards => cards.map(el => {
      const r = el.getBoundingClientRect();
      return { id: el.dataset.cat, x: r.x, y: r.y, width: r.width, height: r.height };
    }));
  }

  let fatal, comparison;
  try {
    await check('Compact footer, isolated gallery scrolling, reachable final cat and intact progress at eight viewport sizes', async () => {
      for (const [width, height] of sizes) await inspectGallery(width, height);
    });
    await check('Home remains entirely visible after leaving the gallery at all eight sizes', async () => {
      for (const [width, height] of sizes) {
        await seed(width, height);
        await action('cats').click();
        await inspectHome(width, height);
      }
    });
    await check('A simulated 48 px browser safe-area reserve is preserved exactly once', async () => {
      await inspectGallery(393, 852, 48);
    });
    await check('Choosing a companion preserves every card position even when its caption changes on a 320 px screen', async () => {
      await animatedGallery({ width: 320, height: 568 });
      const before = await cardGeometry();
      await page.locator('[data-action="select-cat"][data-cat="tuxedo"]').click();
      const after = await cardGeometry();
      const maximumChangePx = Math.max(...before.flatMap((card, i) => ['x', 'y', 'width', 'height'].map(dimension => Math.abs(card[dimension] - after[i][dimension]))));
      animationEvidence.push({ case: 'caption-change-320px', before, after, maximumChangePx });
      assert.ok(maximumChangePx < 0.1, 'Selecting Pixel must not resize cards or shift subsequent rows');
    });
    await check('An immediate greeting animates inside a stable card, finishes, and restarts when the same cat is tapped again', async () => {
      await animatedGallery();
      const pixel = page.locator('[data-action="select-cat"][data-cat="tuxedo"]');
      await pixel.click();
      assert.equal(await pixel.locator('.selected-check').count(), 1);
      assert.equal(await pixel.locator('.cat-picked').count(), 1);
      const greeting = await pixel.evaluate(el => {
        const whole = el.querySelector('.cat-whole'), greeting = el.querySelector('.cat-greeting');
        return { animation: getComputedStyle(whole).animationName, duration: getComputedStyle(whole).animationDuration, greetingOpacity: getComputedStyle(greeting).opacity };
      });
      assert.equal(greeting.animation, 'plush-picked'); assert.equal(greeting.greetingOpacity, '1');
      const geometry = await page.evaluate(async () => {
        const selectors = ['.cats-header', '.cats-footer', '.cats-scroll', '.cat-grid', '[data-cat="tuxedo"]', '[data-cat="tuxedo"] .cat-art'];
        const read = () => Object.fromEntries(selectors.map(selector => { const r = document.querySelector(selector).getBoundingClientRect(); return [selector, { x: r.x, y: r.y, width: r.width, height: r.height }]; }));
        const baseline = read(), maximumChangePx = { x: 0, y: 0, width: 0, height: 0 };
        const started = performance.now(); let samples = 0;
        await new Promise(resolve => {
          const sample = () => {
            const current = read(); samples++;
            for (const selector of selectors) for (const dimension of Object.keys(maximumChangePx)) maximumChangePx[dimension] = Math.max(maximumChangePx[dimension], Math.abs(current[selector][dimension] - baseline[selector][dimension]));
            if (performance.now() - started < 1050) requestAnimationFrame(sample); else resolve();
          }; sample();
        });
        return { samples, selectors, maximumChangePx };
      });
      assert.ok(Object.values(geometry.maximumChangePx).every(value => value < 0.1));
      assert.equal(await pixel.locator('.cat-picked').count(), 0, 'Greeting must finish and release the temporary class');
      assert.equal(await pixel.locator('.cat-art--wave').count(), 1, 'The usual companion animation remains after the greeting');
      await pixel.click();
      assert.equal(await pixel.locator('.cat-picked').count(), 1, 'Tapping the already selected cat must greet again');
      await page.waitForTimeout(150);
      await pixel.click();
      assert.equal(await pixel.locator('.cat-picked').count(), 1, 'A second tap during the greeting must start a fresh greeting');
      await shot('gallery-footer-1.3.2-picked-cat.png');
      await page.waitForFunction(() => !document.querySelector('.cat-picked'), null, { timeout: 2000 });
      animationEvidence.push({ case: 'greeting', greeting, geometry, repeatsAfterCompletion: true, repeatsWhileActive: true, returnsToWave: true });
    });
    await check('The selected-cat greeting pauses and resumes with the app', async () => {
      await animatedGallery();
      const pixel = page.locator('[data-action="select-cat"][data-cat="tuxedo"]');
      await pixel.click(); await page.waitForTimeout(120);
      await page.evaluate(() => window.MiauApp.pause());
      const paused = await pixel.locator('.cat-whole').evaluate(el => ({ state: getComputedStyle(el).animationPlayState, transform: getComputedStyle(el).transform }));
      await page.waitForTimeout(200);
      const held = await pixel.locator('.cat-whole').evaluate(el => getComputedStyle(el).transform);
      assert.equal(paused.state, 'paused'); assert.equal(held, paused.transform);
      await page.evaluate(() => window.MiauApp.resume());
      await page.waitForFunction(() => !document.querySelector('.cat-picked'), null, { timeout: 2000 });
      animationEvidence.push({ case: 'pause-resume', pausedState: paused.state, transformHeld: held === paused.transform, finishesAfterResume: true });
    });
    await check('Locked cats do not celebrate, and both app and system reduced-motion settings suppress the greeting', async () => {
      await animatedGallery({ stars: 0 });
      await lastCard().click();
      assert.equal(await page.locator('.cat-picked').count(), 0);
      assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).selectedCat, key), 'ginger');
      for (const preferences of [{ reduceMotion: true }, { systemReduce: true }]) {
        await animatedGallery(preferences);
        await page.locator('[data-action="select-cat"][data-cat="tuxedo"]').click();
        assert.equal(await page.locator('.cat-picked').count(), 0);
        assert.equal(await page.locator('[data-cat="tuxedo"]').getAttribute('aria-pressed'), 'true');
      }
      animationEvidence.push({ case: 'suppressed-greetings', lockedCat: true, appReducedMotion: true, systemReducedMotion: true });
    });
    if (process.env.QA_BASELINE_CSS) {
      await check('Documented comparison with the previous CSS and a simulated duplicate bottom inset', async () => {
        const css = fs.readFileSync(process.env.QA_BASELINE_CSS, 'utf8');
        await seed(393, 852, 48);
        await action('cats').click();
        const baseline = await page.addStyleTag({ content: css });
        const old = await bounds();
        await shot('gallery-footer-1.3.2-comparison-oldcss-safe48.png');
        await baseline.evaluate(el => el.remove());
        await page.evaluate(() => document.documentElement.style.setProperty('--safe-bottom', '0px'));
        const current = await bounds();
        verifyCompact(current, 0);
        await shot('gallery-footer-1.3.2-comparison-newcss-safe0.png');
        comparison = {
          scope: 'Current markup with the supplied 1.3.1 CSS overlaid and a simulated 48 px safe bottom, compared with current CSS and zero safe bottom. This illustrates duplicate-reserve removal; it is not an Android runtime test.',
          baselineCssSha256: hash(css), old, current,
          recoveredScrollingHeightPx: current.scroll.height - old.scroll.height,
          oldGapBelowTextPx: old.viewport[1] - old.text.bottom,
          currentGapBelowTextPx: current.viewport[1] - current.text.bottom
        };
      });
    }
    await check('No missing resources, runtime errors or external requests', async () => {
      assert.deepEqual(errors, []); assert.deepEqual(badResponses, []);
      assert.ok(requests.every(url => url.startsWith(origin + '/')));
    });
  } catch (error) {
    fatal = String(error); console.error(error);
    await shot('gallery-footer-1.3.2-failure.png');
  }
  const report = {
    appVersion: await page.evaluate(() => window.MiauApp?.version), status: fatal ? 'failed' : 'passed', browser: browser.version(), sourceSha256,
    scope: 'Targeted Chromium/web checks for the 1.3.2 gallery footer, companion-selection greeting and Home. Android window-inset delivery was not executed in this test. No arithmetic or full 180-question suite repeated.',
    fixture: 'Existing progress schema with explicit 87-star legacy test state (Ponyo owned, Shamsa locked); selection must preserve every other field.',
    results, layouts, homeLayouts, animationEvidence, comparison, screenshots, errors, badResponses, externalRequests: requests.filter(url => !url.startsWith(origin + '/')), fatal
  };
  fs.writeFileSync(path.join(__dirname, `report-gallery-footer-${version}.json`), JSON.stringify(report, null, 2) + '\n');
  await browser.close(); await new Promise(resolve => server.close(resolve));
  if (fatal) process.exitCode = 1;
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
