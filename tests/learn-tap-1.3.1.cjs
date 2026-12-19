/* Targeted learning-mode regression. Uses the same browser setup as e2e.cjs. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '../web');
const key = 'miautematicas.progress.v1';
const results = [], errors = [], externalRequests = [];
const sourceSha256 = Object.fromEntries(['app.js','styles.css'].map(name => [name,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex')]));
const MIME = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.ttf':'font/ttf', '.png':'image/png' };
const server = http.createServer((req,res) => {
  const url = new URL(req.url,'http://localhost');
  const file = path.join(root,decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.readFile(file,(error,bytes)=>{
    if(error){res.writeHead(404);res.end('Not found');return;}
    res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(bytes);
  });
});
const action = (p,name) => p.locator('[data-action="'+name+'"]');
const click = (p,name) => action(p,name).first().click();
const factor = p => p.locator('.learn-screen').getAttribute('data-factor').then(Number);
const answer = p => p.locator('#answer').innerText();
const progress = p => p.locator('.game-progress span').innerText().then(s=>s.replace(/\s/g,''));
const stored = p => p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
async function start(p,table){
  await p.locator('[data-action="mode"][data-mode="learn"]').click();
  await p.locator('[data-action="table"][data-table="'+table+'"]').click();
}
async function home(p){
  if(await p.locator('.results-screen').count())await click(p,'home');
  else {await click(p,'back');await click(p,'exit-confirm');}
  await p.locator('.home-screen').waitFor();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.QA_CHROME||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const p=await context.newPage();
  p.on('pageerror',error=>errors.push(String(error)));
  p.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  p.on('request',req=>{if(!req.url().startsWith(origin+'/'))externalRequests.push(req.url());});
  let fatal, reportLearningGeometry;
  async function check(name,run){
    const time=Date.now();
    try{await run();results.push({name,ok:true,ms:Date.now()-time});console.log('PASS '+name);}
    catch(error){results.push({name,ok:false,error:String(error),ms:Date.now()-time});throw error;}
  }
  try{
    await p.clock.install({time:new Date('2026-12-19T12:00:00Z')});
    await p.clock.pauseAt(new Date('2026-12-19T12:00:01Z'));
    await p.goto(origin);
    await check('First kitten tap reveals; the next tap advances and starts a fresh five-second timer',async()=>{
      await start(p,4);
      assert.equal(await factor(p),1);assert.equal(await answer(p),'?');
      assert.ok(await action(p,'learn-next').isDisabled());
      assert.match(await action(p,'reveal').getAttribute('aria-label'),/ver la respuesta/);
      await click(p,'reveal');
      assert.equal(await factor(p),1);assert.equal(await answer(p),'4');
      assert.ok(await action(p,'reveal').isEnabled());assert.ok(await action(p,'learn-next').isEnabled());
      assert.match(await action(p,'reveal').getAttribute('aria-label'),/siguiente/);
      await click(p,'reveal');
      assert.equal(await factor(p),2);assert.equal(await answer(p),'?');
      await p.clock.runFor(4800);assert.equal(await answer(p),'?','New factor must get its own full thinking time');
    });
    await check('After the five-second reveal, one kitten tap advances; Siguiente remains an alternative',async()=>{
      await p.clock.runFor(250);assert.equal(await factor(p),2);assert.equal(await answer(p),'8');
      await p.clock.runFor(7000);assert.equal(await factor(p),2,'Revealing must not automatically advance learning');
      await click(p,'reveal');assert.equal(await factor(p),3);assert.equal(await answer(p),'?');
      await click(p,'reveal');assert.equal(await answer(p),'12');
      await click(p,'learn-next');assert.equal(await factor(p),4);assert.equal(await answer(p),'?');
    });
    await check('Anterior restores the previous factor and the kitten keeps both interactions',async()=>{
      await click(p,'previous');assert.equal(await factor(p),3);assert.equal(await answer(p),'?');
      await click(p,'reveal');assert.equal(await answer(p),'12');
      await click(p,'reveal');assert.equal(await factor(p),4);assert.equal(await answer(p),'?');
    });
    await check('Paused app ignores kitten taps and resumes only the remaining thinking time',async()=>{
      await p.clock.runFor(1000);
      await p.evaluate(()=>window.dispatchEvent(new Event('app-paused')));
      await p.evaluate(()=>document.querySelector('[data-action="reveal"]').click());
      await p.clock.runFor(6000);assert.equal(await factor(p),4);assert.equal(await answer(p),'?');
      await p.evaluate(()=>window.dispatchEvent(new Event('app-resumed')));
      await p.clock.runFor(3800);assert.equal(await answer(p),'?');
      await p.clock.runFor(250);assert.equal(await answer(p),'16');
      await p.evaluate(()=>window.dispatchEvent(new Event('app-paused')));
      await p.evaluate(()=>document.querySelector('[data-action="reveal"]').click());
      await p.clock.runFor(3000);assert.equal(await factor(p),4);assert.equal(await answer(p),'16');
      await p.evaluate(()=>window.dispatchEvent(new Event('app-resumed')));
      await click(p,'reveal');assert.equal(await factor(p),5);assert.equal(await answer(p),'?');
    });
    await check('Exit confirmation ignores background kitten taps before and after the answer is revealed',async()=>{
      await click(p,'back');
      await p.evaluate(()=>document.querySelector('[data-action="reveal"]').click());
      await p.clock.runFor(6000);assert.equal(await factor(p),5);assert.equal(await answer(p),'?');
      await click(p,'close-modal');await click(p,'reveal');assert.equal(await answer(p),'20');
      await click(p,'back');await p.evaluate(()=>document.querySelector('[data-action="reveal"]').click());
      assert.equal(await factor(p),5);assert.equal(await answer(p),'20');
      await click(p,'close-modal');await click(p,'reveal');
      assert.equal(await factor(p),6);assert.equal(await answer(p),'?');await home(p);
    });
    await check('Ten ascending factors finish via kitten tap and award one star and one round only',async()=>{
      const before=(await stored(p))||{stars:0,rounds:0};
      await start(p,6);
      for(let current=1;current<=10;current++){
        assert.equal(await factor(p),current);assert.equal(await progress(p),current+'/10');
        assert.equal(await answer(p),'?');await click(p,'reveal');
        assert.equal(await answer(p),String(6*current));
        assert.equal((await stored(p))?.stars||0,before.stars,'Learning completion must wait for the final advance');
        if(current<10)await click(p,'reveal');
        else{
          assert.match(await action(p,'reveal').getAttribute('aria-label'),/completar/);
          await p.evaluate(()=>{const kitten=document.querySelector('[data-action="reveal"]');kitten.click();kitten.click();});
        }
      }
      await p.locator('.results-screen').waitFor();
      let after=await stored(p);assert.equal(after.stars,before.stars+1);assert.equal(after.rounds,before.rounds+1);
      assert.equal(after.tables[6].learned,true);
      await p.clock.runFor(10000);await p.evaluate(()=>{window.dispatchEvent(new Event('app-paused'));window.dispatchEvent(new Event('app-resumed'));});
      after=await stored(p);assert.equal(after.stars,before.stars+1);assert.equal(after.rounds,before.rounds+1);
      await p.reload();after=await stored(p);assert.equal(after.stars,before.stars+1);assert.equal(after.tables[6].learned,true);
    });
    await check('Learning 10 by 10 fits at 320px and revealing does not move equation, header or controls',async()=>{
      await p.setViewportSize({width:320,height:568});await start(p,10);
      for(let current=1;current<10;current++){await click(p,'reveal');await click(p,'reveal');}
      assert.equal(await factor(p),10);assert.equal(await answer(p),'?');
      const geometry=()=>p.evaluate(()=>{
        const boxes={};
        for(const selector of ['.topbar','.equation','.learning-controls']){
          const r=document.querySelector(selector).getBoundingClientRect();
          boxes[selector]={left:r.left,top:r.top,width:r.width,height:r.height};
        }
        const ans=document.querySelector('#answer'),rect=ans.getBoundingClientRect();
        return {boxes,viewport:innerWidth,docWidth:document.documentElement.scrollWidth,
          answer:{left:rect.left,right:rect.right,clientWidth:ans.clientWidth,scrollWidth:ans.scrollWidth}};
      });
      const before=await geometry();
      await click(p,'reveal');assert.equal(await answer(p),'100');
      await p.clock.runFor(350);
      const after=await geometry();
      assert.ok(after.docWidth<=after.viewport+1,'The 100 answer must not cause horizontal overflow');
      assert.ok(after.answer.left>=0&&after.answer.right<=320&&after.answer.scrollWidth<=after.answer.clientWidth+1,'The full three-digit answer must fit');
      for(const selector of Object.keys(before.boxes))for(const field of ['left','top','width','height']){
        assert.ok(Math.abs(before.boxes[selector][field]-after.boxes[selector][field])<=1,
          selector+' moved on reveal: '+JSON.stringify({before:before.boxes[selector],after:after.boxes[selector]}));
      }
      const screenshotDir=path.join(__dirname,'screenshots');fs.mkdirSync(screenshotDir,{recursive:true});
      await p.screenshot({path:path.join(screenshotDir,'v1.3.1-learn-100-320x568.png'),fullPage:true});
      reportLearningGeometry={before,after};
      await home(p);
    });
    await check('No browser errors or external requests',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(externalRequests,[]);});
  }catch(error){fatal=String(error);console.error(error);}
  const report={date:new Date().toISOString(),appVersion:await p.evaluate(()=>window.MiauApp?.version),browser:browser.version(),
    scope:'Targeted web checks for kitten tap to reveal or advance in learning mode, with a controlled browser clock. No full 180-question rerun and no new Android device/emulator execution.',
    sourceSha256,results,learningGeometry:reportLearningGeometry,errors,externalRequests,fatal:fatal||null};
  fs.writeFileSync(path.join(__dirname,'report-learn-1.3.1.json'),JSON.stringify(report,null,2));
  await browser.close();await new Promise(resolve=>server.close(resolve));
  if(fatal)process.exitCode=1;
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
