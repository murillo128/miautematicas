/* Exercise both front ends with synthetic saves. No remote traffic. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const version = require('./version.cjs');
const key = 'miautematicas.progress.v1';
const shots = path.join(__dirname, 'screenshots', version);
fs.mkdirSync(shots, {recursive:true});

async function exercise(browser, dir) {
  const root = path.join(__dirname, '..', dir);
  const url = dir === 'web' ? 'https://appassets.androidplatform.net/assets/' : 'https://example.test/miautematicas/';
  const errors = [];
  const page = await browser.newPage({viewport:{width:393, height:852}, reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const src = route.request().url();
    if (!src.startsWith(url)) { errors.push(src); return route.abort(); }
    return route.fulfill({ path: path.join(root, src.slice(url.length).split('?')[0] || 'index.html') });
  });
  const click = action => page.locator('[data-action="' + action + '"]').first().evaluate(el => el.click());
  const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const seed = async fields => {
    await page.evaluate(([k,fields]) => localStorage.setItem(k, JSON.stringify({
      version:1, sound:false, reduceMotion:true, selectedCat:'ginger', stars:0, tables:{}, rounds:5, ...fields
    })), [key,fields]);
    await page.reload();
    await page.locator('main').waitFor();
  };
  async function shot(name) {
    if (dir !== 'web') return;
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(im => im.decode())); });
    await page.screenshot({path:path.join(shots, name + '.png')});
  }
  async function finish(mode, wrongFactor = 0) {
    await page.evaluate(({mode, wrongFactor}) => {
      const touch = selector => document.querySelector(selector).click();
      touch('button[data-mode="' + mode + '"]');
      if (mode === 'single') touch('[data-table="7"]');
      for (let i = 0; i < 10; i++) {
        const operands = document.querySelector('.equation').children;
        const a = Number(operands[0].textContent), b = Number(operands[2].textContent);
        const answer = mode === 'divide' ? a / b : a * b;
        const buttons = [...document.querySelectorAll('[data-action="answer"]')];
        buttons.find(el => (Number(el.dataset.value) === answer) === (b !== wrongFactor)).click();
        touch('[data-action="quiz-next"]');
      }
    }, {mode, wrongFactor});
  }
  await page.goto(url);
  assert.equal(await page.evaluate(() => MiauApp.version), version);
  await seed({stars:25, selectedCat:'calico'});
  await page.evaluate(() => document.fonts.ready);
  for (const [width,height] of [[393,852],[320,568],[360,640],[360,800],[412,915],[768,1024],[1024,768],[640,360],[568,320]]) {
    await page.setViewportSize({width,height});
    const layout = await page.evaluate(() => {
      const card = document.querySelector('button.mode-card.divide');
      const badge = card.querySelector('.double-badge');
      const r = card.getBoundingClientRect();
      const bounds = node => node.getBoundingClientRect();
      const icon = bounds(card.querySelector('.mode-icon'));
      const label = bounds(card.querySelector('strong'));
      const chip = bounds(badge);
      return {
        label:card.innerText,
        inside: label.left>=r.left && label.right<=r.right && label.bottom<=r.bottom &&
          icon.top>=r.top && r.bottom<=innerHeight && r.right<=innerWidth,
        noOverlap:!badge.offsetWidth || (icon.right<=chip.left && chip.bottom<=bounds(card.querySelector('h3')).top+1),
        noScroll:document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth
      };
    });
    assert.match(layout.label,/¡Doble de estrellas!/);
    for (const test of ['inside','noOverlap','noScroll']) assert.ok(layout[test], dir+' '+width+'×'+height+' '+test);
    if ([393,320,568].includes(width)) await shot('inicio-'+width);
  }
  await page.setViewportSize({width:393,height:852});
  await finish('divide');
  const star = '.earned-stars .icon';
  const fill = () => page.locator(star).first().evaluate(el => getComputedStyle(el).fill);
  const violet = await fill();
  assert.equal(await page.locator(star).count(),6);
  assert.ok(await page.locator(star).evaluateAll(els => els.every(el => getComputedStyle(el).opacity === '1')));
  assert.equal((await read()).stars,31);
  assert.equal(await page.locator('.star-counter .icon').evaluate(el=>getComputedStyle(el).fill) === violet,false);
  await shot('doble');
  await seed({stars:2});
  await finish('divide');
  assert.deepEqual((await read()).unlockedCats,['ginger','tuxedo','gray']);
  assert.equal(await page.locator('.result-art .cat-art').count(),2);
  assert.match(await page.locator('.result-reward').innerText(),/Pixel y Nube se unen/);
  await shot('pareja');
  await seed({stars:114, dreams:{started:true,stars:{ginger:2}}});
  await finish('divide');
  const level = () => page.locator('.achievement-screen').getAttribute('data-level');
  assert.equal(await level(),'1');
  assert.equal((await read()).dreams.stars.ginger,8);
  await page.reload();
  assert.equal(await level(),'1');
  await click('continue-dream');
  assert.equal(await level(),'2');
  await page.reload();
  assert.equal(await level(),'2');
  await page.evaluate(() => MiauApp.handleBack());
  await page.locator('.home-screen').waitFor();
  const after = await read();
  assert.equal(after.stars,120);
  assert.equal(after.rounds,6);
  assert.ok(!after.dreams.pending);
  assert.equal(after.dreams.stars.ginger,8);
  await seed({stars:114, dreams:{started:true,stars:{ginger:2}}});
  await finish('divide');
  await click('continue-dream');
  await click('continue-dream');
  assert.equal(await page.locator(star).count(),6);
  assert.equal((await read()).stars,120);
  await seed({stars:135, dreams:{started:true,stars:{ginger:23}}});
  await finish('divide');
  assert.equal(await level(),'4');
  assert.equal((await read()).dreams.stars.ginger,24);
  assert.equal((await read()).stars,141);
  await seed({stars:34});
  await finish('single',8);
  assert.notEqual(await fill(),violet);
  assert.deepEqual((await read()).practice,{m78:1});
  await page.reload();
  await finish('single',8);
  assert.deepEqual((await read()).practice,{m78:2});
  await page.reload();
  await finish('single');
  assert.deepEqual((await read()).practice,{m78:1});
  await page.reload();
  await finish('single');
  assert.equal((await read()).practice,undefined);
  await seed({stars:34,practice:{m78:1,d34:2,m99:200,bad:3}});
  await click('settings');
  await click('setting-motion');
  assert.deepEqual((await read()).practice,{m78:1,d34:2});
  await click('reset-confirm');
  await click('reset');
  assert.equal((await read()).practice,undefined);
  assert.equal((await read()).stars,0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS',dir,version,'9 layouts, colors, double reward, paired unlocks, two milestones, relaunch, cap, practice history and reset.');
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.QA_CHROME, args:['--no-sandbox']});
  try { for (const dir of ['web','docs']) await exercise(browser,dir); }
  finally { await browser.close(); }
})().catch(err => {console.error(err); process.exitCode = 1;});
