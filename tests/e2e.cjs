/* Portable: npm install --no-save playwright; npx playwright install chromium. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const version = require('./version.cjs');
const root = path.resolve(__dirname, '../web');
const out = path.join(__dirname, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const results = [], errors = [], requests = [], screenshots = [], timing = [], layouts = [], answerLayouts = [];
const sampled = { single: 0, mixed: 0, divide: 0 };
const key = 'miautematicas.progress.v1';
const MIME = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.ttf':'font/ttf', '.png':'image/png','.webp':'image/webp' };
const server = http.createServer((req,res) => {
  const url = new URL(req.url, 'http://localhost');
  const file = path.join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep)) {res.writeHead(403);res.end();return;}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);});
});
const a = (p,name) => p.locator(`[data-action="${name}"]`);
const click = (p,name) => a(p,name).first().click();
const progress = p => p.locator('.game-progress span').innerText();
const data = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)),key);
const equation = p => p.locator('.equation').evaluate(el => ({left:Number(el.children[0].textContent),op:el.children[1].textContent,right:Number(el.children[2].textContent),answer:el.children[4].textContent}));
const expected = q => q.op === '÷' ? q.left / q.right : q.left * q.right;
async function home(p) {
  if (await p.locator('[role="dialog"]').count()) {
    if (await a(p,'exit-confirm').count()) await click(p,'exit-confirm');
    else await click(p,'close-modal');
  }
  if (await p.locator('.home-screen').count()) return;
  if (await a(p,'home').count()) await click(p,'home');
  else {await click(p,'back');if(await a(p,'exit-confirm').count())await click(p,'exit-confirm');}
  await p.locator('.home-screen').waitFor();
}
async function start(p,mode,table) {
  await p.locator(`[data-action="mode"][data-mode="${mode}"]`).click();
  if (table) await p.locator(`[data-action="table"][data-table="${table}"]`).click();
}
async function choose(p,correct = true) {
  const q = await equation(p), answer = expected(q);
  const options = await a(p,'answer').evaluateAll(ns => ns.map(n => Number(n.dataset.value)));
  const selected = correct ? answer : options.find(value => value !== answer);
  await p.locator(`[data-action="answer"][data-value="${selected}"]`).click();
  assert.equal(Number((await equation(p)).answer),answer,'The correct answer must be revealed after every choice');
  assert.ok(await a(p,'answer').evaluateAll(ns=>ns.every(n=>n.disabled)),'All three choices must be locked');
  assert.equal(Number(await p.locator('.option.correct').getAttribute('data-value')),answer);
  assert.equal(await a(p,'quiz-next').count(),1,'Every answered question must have a next button');
  assert.ok(await a(p,'quiz-next').isEnabled());
  assert.match(await a(p,'quiz-next').innerText(),/Siguiente|Ver resultados/);
  assert.equal(await a(p,'quiz-next').locator('.answer-countdown').count(),correct?1:0,'Only correct answers have a countdown inside the next button');
  await p.locator(correct ? '.feedback-box.correct' : '.feedback-box.incorrect').waitFor();
  if (!correct) {
    assert.equal(Number(await p.locator('.option.wrong').getAttribute('data-value')),selected);
    assert.ok((await p.locator('.feedback-box.incorrect').innerText()).includes(String(answer)));
  }
  return {q,answer,selected};
}
async function screenshot(p,name) {const file=path.join(out,`v${version}-${name}`);await p.screenshot({path:file,fullPage:true});screenshots.push(path.relative(__dirname,file));}
async function bar(p) {
  return p.locator('.answer-countdown').evaluate(el=>{
    const t=el.getBoundingClientRect(),f=el.querySelector('#answer-countdown-fill').getBoundingClientRect();
    const button=el.closest('[data-action="quiz-next"]');
    const b=button?.getBoundingClientRect();
    return {height:t.height,width:t.width,left:f.left,right:f.right,fill:f.width,ratio:f.width/t.width,insideButton:!!button,buttonBottom:b?.bottom,bottom:t.bottom,buttonWidth:b?.width};
  });
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin=`http://127.0.0.1:${server.address().port}`;
  const browser=await chromium.launch({executablePath:process.env.QA_CHROME||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  function observe(p) {
    p.on('pageerror',e=>errors.push(String(e)));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    p.on('request',req=>requests.push(req.url()));
  }
  const real=await browser.newContext({viewport:{width:393,height:852},deviceScaleFactor:1,reducedMotion:'no-preference'});
  const p=await real.newPage();observe(p);
  const fast=await browser.newContext({viewport:{width:393,height:852},deviceScaleFactor:1,reducedMotion:'reduce'});
  const f=await fast.newPage();observe(f);
  let fatal;
  async function check(name,fn,page=p) {
    const t=Date.now();
    try {await fn();results.push({name,ok:true,ms:Date.now()-t});console.log('PASS '+name);}
    catch(e){results.push({name,ok:false,error:String(e),ms:Date.now()-t});console.error('FAIL '+name,e);await screenshot(page,'failure-'+results.length+'.png');throw e;}
  }
  async function round(mode,table,wrong=0) {
    await home(f);
    const before=(await data(f))||{stars:0,rounds:0};
    await start(f,mode,table);
    const pairs=new Set(),firstFactors=new Set(),singleFactors=new Set();
    for(let i=0;i<10;i++) {
      assert.equal((await progress(f)).replace(/\s/g,''),`${i+1}/10`);
      const q=await equation(f),answer=expected(q);
      const options=await a(f,'answer').evaluateAll(ns=>ns.map(n=>Number(n.dataset.value)));
      assert.equal(options.length,3);assert.equal(new Set(options).size,3);
      assert.equal(options.filter(x=>x===answer).length,1);assert.equal(q.answer,'?');
      assert.ok(await a(f,'answer').evaluateAll(ns=>ns.every(n=>!n.disabled)));
      if(mode==='single') {
        assert.equal(q.op,'×');assert.equal(q.left,table);assert.ok(q.right>=1&&q.right<=10);
        assert.ok(options.every(v=>Number.isInteger(v/table)&&v/table>=1&&v/table<=10));
        singleFactors.add(q.right);
      } else if(mode==='mixed') {
        assert.equal(q.op,'×');assert.ok(q.left>=2&&q.left<=9&&q.right>=2&&q.right<=9);
        assert.ok(options.every(v=>Number.isInteger(v/q.left)&&v/q.left>=2&&v/q.left<=9));
        firstFactors.add(q.left);pairs.add(`${q.left}x${q.right}`);
      } else {
        assert.equal(q.op,'÷');assert.ok(q.right>=2&&q.right<=9);
        assert.ok(Number.isInteger(answer)&&answer>=2&&answer<=9);
        assert.ok(options.every(v=>Number.isInteger(v)&&v>=2&&v<=9));
        firstFactors.add(q.right);pairs.add(`${q.right}x${answer}`);
      }
      if(i===0){await f.clock.runFor(5000);assert.equal((await equation(f)).answer,'?','Thinking time must remain unlimited');}
      const correct=i>=wrong;
      await choose(f,correct);sampled[mode]++;
      if(i===9)assert.equal((await data(f))?.stars||0,before.stars,'Reward must wait for the final feedback');
      if(!correct || (mode==='single' && table===10 && i===9)) {
        const beforeNext=await progress(f);
        await f.clock.runFor(correct?300:2500);
        assert.equal(await progress(f),beforeNext,'A mistake must remain visible until next is pressed');
        await f.evaluate(()=>{const button=document.querySelector('[data-action="quiz-next"]');button.click();button.click();});
        await f.clock.runFor(2300);
      } else await f.clock.runFor(2100);
    }
    if(mode==='single')assert.deepEqual([...singleFactors].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10]);
    else {assert.deepEqual([...firstFactors].sort((a,b)=>a-b),[2,3,4,5,6,7,8,9]);assert.equal(pairs.size,10,'No repeated pair inside one mixed/division round');}
    await f.locator('.results-screen').waitFor();
    const score=10-wrong;
    const tier=score>=8?2:score>=5?1:0;
    const earned=(mode==='divide'?[2,4,6]:[1,2,3])[tier];
    assert.match(await f.locator('.result-description').innerText(),new RegExp(`acertado ${score} de 10\\.`));
    assert.equal(await f.locator('.earned-stars svg').count(),earned);
    assert.ok((await f.locator('.earned-stars').getAttribute('aria-label')).includes(earned+' estrella'));
    assert.equal((await data(f)).stars,before.stars+earned);
    assert.equal((await data(f)).rounds,before.rounds+1);
    await f.clock.runFor(5000);assert.equal((await data(f)).stars,before.stars+earned,'No duplicate completion reward');
  }
  try {
    await p.goto(origin);await p.evaluate(()=>document.fonts.ready);
    assert.equal(await p.evaluate(()=>window.MiauApp.version),version);
    await f.clock.install({time:new Date('2026-12-13T12:00:00Z')});
    await f.clock.pauseAt(new Date('2026-12-13T12:00:01Z'));
    await f.goto(origin);
    await check('Correct answer: two-second advance with the shrinking 4px border inside Siguiente',async()=>{
      await start(p,'single',2);
      const initial=await progress(p);
      await p.evaluate(()=>document.addEventListener('click',e=>{if(e.target.closest('[data-action="answer"]'))window.qaAnswerAt=performance.now();},{capture:true,once:true}));
      await choose(p,true);
      const b0=await bar(p);assert.ok(b0.height>=3&&b0.height<=5,JSON.stringify(b0));assert.ok(b0.ratio>.75);
      assert.ok(b0.insideButton&&Math.abs(b0.buttonBottom-b0.bottom)<=2,'The countdown must form the bottom edge inside the next button');
      assert.ok(b0.width<=b0.buttonWidth+1);
      await p.waitForTimeout(800);
      const b1=await bar(p);assert.equal(await progress(p),initial);
      assert.ok(b1.ratio<b0.ratio-.2&&b1.ratio>.2,JSON.stringify({b0,b1}));
      assert.ok(Math.abs(b1.left-b0.left)<1,'The left edge must stay fixed');
      assert.ok(b1.right<b0.right-20,'The right edge must retract leftward');
      await screenshot(p,'correct-feedback.png');
      await p.waitForFunction(old=>document.querySelector('.game-progress span')?.textContent.trim()!==old,initial,{timeout:2500});
      const elapsed=await p.evaluate(()=>performance.now()-window.qaAnswerAt);
      timing.push({outcome:'correct',advance:'automatic',elapsedMs:Math.round(elapsed)});
      assert.ok(elapsed>=1900&&elapsed<=2800,'Observed advance after '+elapsed+'ms');
      assert.equal((await equation(p)).answer,'?');assert.equal(await p.locator('.answer-countdown').count(),0);
      await home(p);
    });
    await check('Incorrect answer stays visible in red with the green solution until Siguiente',async()=>{
      await start(p,'mixed');const initial=await progress(p);
      const chosen=await choose(p,false);
      await p.waitForTimeout(650);
      const tones=await p.evaluate(()=>{
        const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number);
        return {wrong:rgb(getComputedStyle(document.querySelector('.option.wrong')).borderColor),correct:rgb(getComputedStyle(document.querySelector('.option.correct')).backgroundColor)};
      });
      assert.ok(tones.wrong[0]>tones.wrong[1]+35&&Math.abs(tones.wrong[1]-tones.wrong[2])<35,'The wrong answer should have a red border');
      assert.ok(tones.correct[1]>tones.correct[0]+10&&tones.correct[1]>tones.correct[2],'The solution should have a green background');
      await screenshot(p,'incorrect-feedback.png');
      const observedAt=Date.now();await p.waitForTimeout(2400);
      assert.equal(await progress(p),initial,'An incorrect answer must never auto-advance');
      assert.equal(Number((await equation(p)).answer),chosen.answer);
      assert.equal(await p.locator('.answer-countdown').count(),0);
      timing.push({outcome:'incorrect',advance:'manual',observedStableMs:Date.now()-observedAt+650});
      await click(p,'quiz-next');
      assert.equal((await progress(p)).replace(/\s/g,''),'2/10');
      assert.equal((await equation(p)).answer,'?');
      await home(p);
    });
    await check('All 100 selected-table products preserve factors1..10 and scoring after mistakes',async()=>{
      for(let table=1;table<=10;table++)await round('single',table,table===1?10:table===2?6:table===3?5:table===4?2:0);
    },f);
    await check('40 mixed questions: factors and distractors2..9, three unique choices',async()=>{for(let i=0;i<4;i++)await round('mixed',null,i);},f);
    await check('40 exact divisions: operands and choices in range, double stars at the 4/5 and 7/8 boundaries',async()=>{
      for(const correct of [4,5,7,8]) await round('divide',null,10-correct);
    },f);
    await check('Learn retains ascending factors, tap to reveal or advance and five-second reveal',async()=>{
      await home(f);await start(f,'learn');
      assert.deepEqual(await a(f,'table').evaluateAll(ns=>ns.map(n=>Number(n.dataset.table))),[1,2,3,4,5,6,7,8,9,10]);
      await f.locator('[data-action="table"][data-table="10"]').click();
      for(let factor=1;factor<=10;factor++) {
        assert.deepEqual(await equation(f),{left:10,op:'×',right:factor,answer:'?'});
        assert.ok(await a(f,'learn-next').isDisabled());
        if(factor===1){await f.clock.runFor(4800);assert.equal((await equation(f)).answer,'?');await f.clock.runFor(250);}
        else await click(f,'reveal');
        assert.equal(Number((await equation(f)).answer),10*factor);
        await f.clock.runFor(2300);assert.equal((await equation(f)).right,factor,'Learn still requires explicit next');
        assert.ok(await a(f,'reveal').isEnabled(),'The kitten remains available after revealing');
        await click(f,factor%2===0?'learn-next':'reveal');
      }
      await f.locator('.results-screen').waitFor();await home(f);await start(f,'learn',1);await click(f,'reveal');assert.equal((await equation(f)).answer,'1');await home(f);
    },f);
    await check('Background and confirmation pause the success countdown; failures remain manual',async()=>{
      await home(f);await start(f,'mixed');await choose(f,true);await f.clock.runFor(600);
      await f.evaluate(()=>window.dispatchEvent(new Event('app-paused')));await f.clock.runFor(3000);
      assert.equal((await progress(f)).replace(/\s/g,''),'1/10');
      await f.evaluate(()=>window.dispatchEvent(new Event('app-paused')));await f.clock.runFor(1000);
      await f.evaluate(()=>window.dispatchEvent(new Event('app-resumed')));await f.clock.runFor(1100);
      assert.equal((await progress(f)).replace(/\s/g,''),'1/10');await f.clock.runFor(400);assert.equal((await progress(f)).replace(/\s/g,''),'2/10');
      await choose(f,true);await f.clock.runFor(400);await click(f,'back');await f.clock.runFor(3000);
      assert.equal((await progress(f)).replace(/\s/g,''),'2/10');
      await f.evaluate(()=>window.dispatchEvent(new Event('app-paused')));await click(f,'close-modal');await f.clock.runFor(3000);
      assert.equal((await progress(f)).replace(/\s/g,''),'2/10','Closing a dialog in background must not resume');
      await f.evaluate(()=>window.dispatchEvent(new Event('app-resumed')));await f.clock.runFor(1200);assert.equal((await progress(f)).replace(/\s/g,''),'2/10');
      await f.clock.runFor(500);assert.equal((await progress(f)).replace(/\s/g,''),'3/10');
      await choose(f,false);await f.clock.runFor(1000);
      await f.evaluate(()=>window.dispatchEvent(new Event('app-paused')));await f.clock.runFor(3000);
      await f.evaluate(()=>window.dispatchEvent(new Event('app-resumed')));await f.clock.runFor(5000);
      assert.equal((await progress(f)).replace(/\s/g,''),'3/10','Resuming must not schedule an advance after a mistake');
      await click(f,'back');await f.clock.runFor(3000);await click(f,'close-modal');await f.clock.runFor(3000);
      assert.equal((await progress(f)).replace(/\s/g,''),'3/10');
      await click(f,'quiz-next');assert.equal((await progress(f)).replace(/\s/g,''),'4/10');await home(f);
    },f);
    await check('Early and repeated Siguiente clicks cancel the timer without skipping the next question',async()=>{
      await start(f,'divide');await choose(f,true);await f.clock.runFor(500);
      await f.evaluate(()=>{const button=document.querySelector('[data-action="quiz-next"]');button.click();button.click();});
      assert.equal((await progress(f)).replace(/\s/g,''),'2/10');assert.equal((await equation(f)).answer,'?');
      await f.clock.runFor(6000);assert.equal((await progress(f)).replace(/\s/g,''),'2/10');
      assert.equal((await equation(f)).answer,'?');assert.equal(await a(f,'quiz-next').count(),0);
      await choose(f,false);await f.clock.runFor(5000);
      await f.evaluate(()=>{const button=document.querySelector('[data-action="quiz-next"]');button.click();button.click();});
      await f.clock.runFor(3000);assert.equal((await progress(f)).replace(/\s/g,''),'3/10');
      assert.equal((await equation(f)).answer,'?');await home(f);
    },f);
    await check('Navigation and repeated resume events never skip a fresh question',async()=>{
      await start(f,'divide');await choose(f,true);await f.clock.runFor(1300);await home(f);await start(f,'single',10);
      await f.clock.runFor(6000);assert.equal((await progress(f)).replace(/\s/g,''),'1/10');assert.equal((await equation(f)).answer,'?');
      await choose(f,true);await f.clock.runFor(400);
      await f.evaluate(()=>{window.dispatchEvent(new Event('app-paused'));window.dispatchEvent(new Event('app-paused'));});await f.clock.runFor(3000);
      await f.evaluate(()=>{window.dispatchEvent(new Event('app-resumed'));window.dispatchEvent(new Event('app-resumed'));});await f.clock.runFor(1700);
      assert.equal((await progress(f)).replace(/\s/g,''),'2/10');await f.clock.runFor(3000);assert.equal((await progress(f)).replace(/\s/g,''),'2/10');
      await home(f);await start(f,'learn',2);await f.clock.runFor(1000);await f.evaluate(()=>window.dispatchEvent(new Event('app-paused')));await f.clock.runFor(6000);assert.equal((await equation(f)).answer,'?');
      await f.evaluate(()=>window.dispatchEvent(new Event('app-resumed')));await f.clock.runFor(3500);assert.equal((await equation(f)).answer,'?');await f.clock.runFor(600);assert.equal((await equation(f)).answer,'2');await home(f);
    },f);
    await check('Earned stars, selected kitten and mute preference survive reload',async()=>{
      const before=await data(f);await click(f,'cats');await f.locator('[data-action="select-cat"][data-cat="calico"]').click();await home(f);
      await click(f,'settings');await click(f,'setting-sound');await click(f,'close-modal');await f.reload();
      const after=await data(f);
      assert.deepEqual(after.practice,before.practice,'Changing companion or muting must preserve practice records');
      assert.equal(after.stars,before.stars);assert.equal(after.selectedCat,'calico');assert.equal(after.sound,false);
      await start(f,'single',1);assert.equal(await a(f,'mute').getAttribute('aria-label'),'Activar sonidos');await home(f);
    },f);
    await check('Feedback and next button stay readable and reachable on small phones and landscape',async()=>{
      await home(f);
      for(const [width,height] of [[360,780],[390,844],[740,360],[568,320]]) {
        await f.setViewportSize({width,height});await start(f,'single',3);
        for(const correct of [true,false]) {
          await choose(f,correct);await f.clock.runFor(correct?450:2600);
          await a(f,'quiz-next').scrollIntoViewIfNeeded();
          const layout=await f.evaluate(()=>{
            const button=document.querySelector('[data-action="quiz-next"]'),r=button.getBoundingClientRect();
            const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
            return {width:innerWidth,height:innerHeight,docW:document.documentElement.scrollWidth,docH:document.documentElement.scrollHeight,
              left:r.left,top:r.top,right:r.right,bottom:r.bottom,buttonHeight:r.height,hit:!!hit&&(hit===button||button.contains(hit))};
          });
          layout.outcome=correct?'correct':'incorrect';answerLayouts.push(layout);
          assert.ok(layout.docW<=width+1,'Feedback creates horizontal overflow '+JSON.stringify(layout));
          assert.ok(layout.left>=-1&&layout.top>=-1&&layout.right<=width+1&&layout.bottom<=height+1&&layout.hit,'Siguiente is clipped or covered '+JSON.stringify(layout));
          assert.ok(layout.buttonHeight>=44,'Next should remain an easy touch target');
          if(correct) {
            const b=await bar(f);assert.ok(b.insideButton&&Math.abs(b.buttonBottom-b.bottom)<=2);
            assert.equal(b.height,4);
          } else assert.equal(await f.locator('.answer-countdown').count(),0);
          await screenshot(f,(correct?'correct':'incorrect')+'-'+width+'x'+height+'.png');
          await click(f,'quiz-next');assert.equal((await equation(f)).answer,'?');
        }
        await home(f);
      }
      await f.setViewportSize({width:393,height:852});
    },f);
    await check('Home fits without scroll, clipping or inaccessible controls on seven viewports',async()=>{
      await home(p);
      for(const [width,height] of [[320,568],[360,640],[393,852],[412,915],[740,360],[768,1024],[1024,768]]) {
        await p.setViewportSize({width,height});await p.waitForTimeout(160);
        const result=await p.evaluate(()=>{
          const doc=document.documentElement,b=document.body;
          const controls=[...document.querySelectorAll('.home-screen button')].map(el=>{
            const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
            return {text:el.getAttribute('aria-label')||el.innerText.trim(),left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height,hit:!!hit&&(el===hit||el.contains(hit))};
          });
          return {width:innerWidth,height:innerHeight,docW:doc.scrollWidth,docH:doc.scrollHeight,bodyW:b.scrollWidth,bodyH:b.scrollHeight,controls};
        });
        layouts.push(result);
        assert.ok(result.docH<=height+1&&result.bodyH<=height+1,'Home requires vertical scrolling '+JSON.stringify(result));
        assert.ok(result.docW<=width+1&&result.bodyW<=width+1,'Horizontal overflow '+JSON.stringify(result));
        assert.equal(await a(p,'mode').count(),4);
        assert.ok(result.controls.every(r=>r.left>=-1&&r.top>=-1&&r.right<=width+1&&r.bottom<=height+1&&r.width>0&&r.height>0&&r.hit),'Clipped/covered home control '+JSON.stringify(result));
        await screenshot(p,`home-${width}x${height}.png`);
      }
    });
    await check('Home bottom actions remain clickable and do not leave stale home layout',async()=>{
      await p.setViewportSize({width:320,height:568});await click(p,'cats');await p.locator('.cats-screen').waitFor();
      assert.equal(await p.locator('body.on-home').count(),0);await home(p);await click(p,'settings');await p.locator('[role="dialog"]').waitFor();await click(p,'close-modal');await start(p,'divide');await p.locator('.quiz-screen').waitFor();await home(p);
    });
    await check('No browser runtime errors or external requests',async()=>{assert.deepEqual(errors,[]);assert.ok(requests.every(url=>url.startsWith(origin+'/')));});
  }catch(e){fatal=String(e);}
  const report={date:new Date().toISOString(),appVersion:await p.evaluate(()=>window.MiauApp?.version),browser:browser.version(),scope:'Bundled web app via local HTTP. Real clock verifies the two-second correct-answer advance, persistent incorrect-answer feedback and button-border geometry. Controlled browser clock covers all 180 sampled questions, manual/early navigation, scoring and pauses. No Android device/emulator test.',results,sampledQuestions:sampled,totalSampledQuestions:Object.values(sampled).reduce((a,b)=>a+b,0),realTiming:timing,layouts,answerLayouts,errors,externalRequests:requests.filter(url=>!url.startsWith(origin+'/')),screenshots,fatal};
  const json=JSON.stringify(report,null,2);fs.writeFileSync(path.join(__dirname,`report-web-${version}.json`),json);
  await browser.close();await new Promise(resolve=>server.close(resolve));if(fatal)process.exitCode=1;
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
