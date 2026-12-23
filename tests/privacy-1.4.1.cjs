/* Focused privacy reader checks. Chromium only; no Android runtime execution. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const version = require('./version.cjs');
const repo = path.resolve(__dirname, '..');
const web = path.join(repo, 'web');
const out = process.env.QA_SCREENSHOTS || path.join(__dirname, 'screenshots');
fs.mkdirSync(out, { recursive: true });
assert.ok(fs.existsSync(path.join(web, 'privacy.js')), 'The real local privacy.js must exist; this test does not substitute a mock policy.');
const key = 'miautematicas.progress.v1';
const fixture = { version: 1, stars: 49, selectedCat: 'siamese', sound: false, reduceMotion: true, rounds: 12, tables: { '3': { learned: true, rounds: 4, best: 9 }, '7': { learned: false, rounds: 2, best: 6 } } };
const sizes = [[320, 568], [393, 852], [740, 360], [568, 320]];
const results = [], layouts = [], screenshots = [], errors = [], badResponses = [], requests = [];
const sourceSha256 = Object.fromEntries(['web/app.js', 'web/styles.css', 'web/index.html', 'web/privacy.js'].map(file => [file, crypto.createHash('sha256').update(fs.readFileSync(path.join(repo, file))).digest('hex')]));
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.join(web, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(web + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (error, bytes) => { res.writeHead(error ? 404 : 200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(error ? 'Missing' : bytes); });
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROME || undefined, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 393, height: 852 } });
  const page = await context.newPage();
  function monitor(p) {
    p.on('pageerror', error => errors.push(String(error)));
    p.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    p.on('response', response => { if (response.status() >= 400) badResponses.push({ url: response.url(), status: response.status() }); });
    p.on('request', request => requests.push(request.url()));
  }
  monitor(page);
  const action = (p, name) => p.locator(`[data-action="${name}"]`).first();
  const stored = p => p.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  async function seed(p = page) {
    await p.goto(origin);
    await p.evaluate(({ key, fixture }) => localStorage.setItem(key, JSON.stringify(fixture)), { key, fixture });
    await p.reload();
    await p.evaluate(() => document.fonts.ready);
  }
  async function check(name, run) {
    try { await run(); results.push({ name, ok: true }); console.log(`PASS ${name}`); }
    catch (error) { results.push({ name, ok: false, error: String(error) }); throw error; }
  }
  async function shot(name) {
    await page.screenshot({ path: path.join(out, name), fullPage: true });
    screenshots.push(name);
  }
  async function openPolicy() {
    await action(page, 'settings').click();
    const policyButton = action(page, 'privacy');
    assert.ok(await policyButton.isVisible());
    assert.match(await policyButton.innerText(), /Política de privacidad/);
    await policyButton.click();
    await page.locator('.privacy-content').waitFor();
  }
  async function geometry() {
    return page.evaluate(() => {
      const rect = selector => { const r = document.querySelector(selector).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; };
      const reader = document.querySelector('.privacy-content'), modal = document.querySelector('.privacy-modal');
      const readerStyle = getComputedStyle(reader);
      return {
        viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], windowScroll: [scrollX, scrollY],
        modal: rect('.privacy-modal'), header: rect('.privacy-header'), footer: rect('.privacy-footer'), back: rect('[data-action="privacy-back"]'), reader: rect('.privacy-content'),
        readerScrollTop: reader.scrollTop, readerScrollHeight: reader.scrollHeight, readerClientHeight: reader.clientHeight, readerScrollWidth: reader.scrollWidth, readerClientWidth: reader.clientWidth,
        modalScrollTop: modal.scrollTop, lastParagraph: rect('.privacy-section:last-child p:last-child'), selectableText: readerStyle.userSelect, wrap: readerStyle.overflowWrap
      };
    });
  }
  async function verifyHome() {
    const home = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      controls: [...document.querySelectorAll('.home-screen button')].map(el => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; })
    }));
    assert.deepEqual(home.document, home.viewport);
    assert.ok(home.controls.every(r => r.left >= 0 && r.top >= 0 && r.right <= home.viewport[0] && r.bottom <= home.viewport[1]));
    assert.equal(await page.locator('.home-screen').count(), 1);
  }
  let fatal, policySummary;
  try {
    await check('The complete real policy reads offline; only its body scrolls and Home still fits at four sizes', async () => {
      for (const [width, height] of sizes) {
        await context.setOffline(false);
        await page.setViewportSize({ width, height });
        await seed(); await verifyHome();
        const policy = await page.evaluate(() => window.MiauPrivacy);
        assert.ok(policy.sections.length > 0);
        policySummary = { title: policy.title, updated: policy.updated, sections: policy.sections.length, paragraphs: policy.sections.reduce((sum, section) => sum + section.paragraphs.length, 0), mocked: false };
        const requestCount = requests.length;
        await context.setOffline(true);
        await openPolicy();
        const text = await page.locator('.privacy-modal').textContent();
        for (const item of [policy.title, policy.appName, policy.updated, policy.summary, ...policy.sections.flatMap(section => [section.title, ...section.paragraphs])]) assert.ok(text.includes(item), `Missing policy text: ${item.slice(0, 60)}`);
        assert.equal(await page.locator('.privacy-modal a').count(), 0, 'Contact URLs are readable text, not nonfunctional links');
        const top = await geometry();
        assert.deepEqual(top.document, [width, height]);
        assert.ok(top.readerScrollHeight > top.readerClientHeight && top.readerClientHeight > 70);
        assert.ok(top.readerScrollWidth <= top.readerClientWidth + 1);
        assert.ok(top.modal.x >= 0 && top.modal.y >= 0 && top.modal.right <= width && top.modal.bottom <= height);
        assert.ok(top.back.y >= 0 && top.back.bottom <= height);
        assert.equal(top.selectableText, 'text'); assert.equal(top.wrap, 'anywhere');
        if (width === 393) await shot(`privacy-${version}-393x852-top.png`);
        await page.locator('.privacy-content').evaluate(el => { el.scrollTop = el.scrollHeight; });
        await page.evaluate(() => window.scrollBy(0, 5000));
        const bottom = await geometry();
        assert.ok(bottom.readerScrollTop > 0);
        assert.equal(bottom.modalScrollTop, 0);
        assert.deepEqual(bottom.windowScroll, [0, 0]);
        for (const part of ['header', 'footer', 'back']) assert.deepEqual(bottom[part], top[part]);
        assert.ok(bottom.lastParagraph.bottom <= bottom.reader.bottom + 1, 'The final contact paragraph must be reachable');
        assert.equal(requests.length, requestCount, 'Opening, reading and scrolling must not fetch anything');
        if (width === 393 || width === 568) await shot(`privacy-${version}-${width}x${height}-bottom.png`);
        layouts.push({ viewport: [width, height], top, bottom });
        await action(page, 'privacy-back').click();
        assert.equal(await action(page, 'privacy').count(), 1);
        await action(page, 'close-modal').click();
        await verifyHome();
        assert.deepEqual(await stored(page), fixture);
      }
      await context.setOffline(false);
    });
    await check('Button, the Back handler via MiauApp.handleBack and Escape return one level to Settings with its focus and scroll restored', async () => {
      await page.setViewportSize({ width: 568, height: 320 });
      for (const exit of ['button', 'back-handler', 'escape']) {
        await seed(); await action(page, 'settings').click();
        await page.evaluate(() => document.addEventListener('click', () => { window.qaSettingsScroll = document.querySelector('.modal').scrollTop; }, { capture: true, once: true }));
        await action(page, 'privacy').click();
        assert.equal(await page.evaluate(() => document.activeElement?.className), 'privacy-content');
        await page.keyboard.press('Shift+Tab');
        assert.equal(await page.evaluate(() => document.activeElement?.dataset.action), 'privacy-back');
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement?.className), 'privacy-content');
        if (exit === 'button') await action(page, 'privacy-back').click();
        else if (exit === 'back-handler') assert.equal(await page.evaluate(() => window.MiauApp.handleBack()), true);
        else {
          await page.keyboard.down('Escape');
          await page.keyboard.down('Escape');
          await page.keyboard.up('Escape');
        }
        assert.equal(await page.locator('[role="dialog"]').count(), 1, 'Returning must keep Settings open');
        assert.equal(await page.locator('.privacy-modal').count(), 0);
        assert.equal(await page.evaluate(() => document.activeElement?.dataset.action), 'privacy');
        const scroll = await page.evaluate(() => ({ expected: window.qaSettingsScroll, actual: document.querySelector('.modal').scrollTop }));
        assert.ok(Math.abs(scroll.actual - scroll.expected) < 0.1);
        assert.equal(await page.locator('#app').getAttribute('aria-hidden'), 'true');
        assert.ok(await page.locator('#app').evaluate(el => el.hasAttribute('inert')));
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('[role="dialog"]').count(), 0);
        assert.equal(await page.evaluate(() => document.activeElement?.dataset.action), 'settings');
        assert.equal(await page.locator('#app').getAttribute('aria-hidden'), null);
      }
    });
    await check('Reading and closing the policy preserve stars, companion, tables and settings after reload', async () => {
      assert.deepEqual(await stored(page), fixture);
      await page.reload();
      assert.deepEqual(await stored(page), fixture);
      assert.equal(await page.evaluate(() => window.MiauApp.version), version);
      await page.locator('.collection-banner').click();
      assert.equal(await page.locator('.cat-card').count(), 12);
      assert.equal(await page.locator('[data-cat="siamese"]').getAttribute('aria-pressed'), 'true');
    });
    await check('Policy strings remain literal text, including HTML-like content and contact URLs', async () => {
      await seed();
      const sentinel = '<img src="unexpected-policy-request" onerror="window.privacyInjected=true"> & <script>window.privacyInjected=true</script>';
      await page.evaluate(sentinel => {
        window.qaOriginalPrivacy = window.MiauPrivacy;
        window.MiauPrivacy = { title: sentinel, appName: sentinel, updated: sentinel, summary: sentinel, sections: [{ title: sentinel, paragraphs: [sentinel, 'https://example.invalid/contact?one=1&two=2'] }] };
      }, sentinel);
      await openPolicy();
      assert.ok((await page.locator('.privacy-modal').textContent()).includes(sentinel));
      assert.equal(await page.locator('.privacy-modal img, .privacy-modal script, .privacy-modal a').count(), 0);
      assert.equal(await page.evaluate(() => window.privacyInjected), undefined);
      await page.evaluate(() => { window.MiauPrivacy = window.qaOriginalPrivacy; delete window.qaOriginalPrivacy; });
      await action(page, 'privacy-back').click(); await action(page, 'close-modal').click();
      assert.deepEqual(await stored(page), fixture);
    });
    await check('Nested Privacy and Settings keep an existing learning timer paused until Settings closes', async () => {
      const timed = await context.newPage(); monitor(timed);
      await timed.clock.install({ time: new Date('2026-12-22T12:00:00Z') });
      await timed.clock.pauseAt(new Date('2026-12-22T12:00:01Z'));
      await seed(timed);
      const tap = async (name, value) => timed.evaluate(({ name, value }) => document.querySelector(value ? `[data-action="${name}"][data-table="${value}"]` : `[data-action="${name}"]`).click(), { name, value });
      await timed.locator('[data-mode="learn"]').evaluate(el => el.click());
      await tap('table', '4'); await timed.clock.runFor(1000);
      // Settings is normally opened from Home. This temporary DOM trigger tests
      // the shared modal lifecycle against an active timer without adding a game control.
      await timed.evaluate(() => { const trigger = document.createElement('button'); trigger.dataset.action = 'settings'; document.body.appendChild(trigger); trigger.click(); trigger.remove(); });
      await tap('privacy'); await timed.clock.runFor(8000);
      assert.equal(await timed.locator('#answer').textContent(), '?');
      await timed.evaluate(() => window.MiauApp.handleBack()); await timed.clock.runFor(7000);
      assert.equal(await timed.locator('#answer').textContent(), '?');
      assert.equal(await action(timed, 'privacy').count(), 1);
      await tap('close-modal'); await timed.clock.runFor(3900);
      assert.equal(await timed.locator('#answer').textContent(), '?');
      await timed.clock.runFor(200);
      assert.equal(await timed.locator('#answer').textContent(), '4');
      assert.deepEqual(await stored(timed), fixture);
      await timed.close();
    });
    await check('Local loading has no missing resources, runtime errors or external requests', async () => {
      assert.deepEqual(errors, []); assert.deepEqual(badResponses, []);
      assert.ok(requests.every(url => url.startsWith(origin + '/')));
    });
  } catch (error) {
    fatal = String(error); console.error(error);
    await shot(`privacy-${version}-failure.png`);
  }
  const report = {
    appVersion: await page.evaluate(() => window.MiauApp?.version), status: fatal ? 'failed' : 'passed', browser: browser.version(), sourceSha256, policy: policySummary,
    scope: 'Focused Chromium checks with the real local privacy policy: offline reading, fixed modal controls, focus/Back/Escape navigation, escaped text, persistence and one learning-timer lifecycle check. No full game regression or Android runtime execution.',
    timerFixture: 'A temporary DOM button invokes the existing Settings click handler during learning; no such control was added to the product.',
    results, layouts, screenshots, errors, badResponses, externalRequests: requests.filter(url => !url.startsWith(origin + '/')), fatal
  };
  fs.writeFileSync(path.join(__dirname, `report-privacy-${version}.json`), JSON.stringify(report, null, 2) + '\n');
  await browser.close(); await new Promise(resolve => server.close(resolve));
  if (fatal) process.exitCode = 1;
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
