/* Targeted 1.3 gallery/catalog regression. Requires Playwright; no Android runtime. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const version=require('./version.cjs');
const web=path.resolve(__dirname,'../web');
const out=path.join(__dirname,'screenshots');fs.mkdirSync(out,{recursive:true});
const key='miautematicas.progress.v1';
const oldCats=['ginger','tuxedo','gray','cream','calico','brown'];
const additions=[{id:'black',name:'Luna',stars:32},{id:'white',name:'Copito',stars:42},{id:'siamese',name:'Canela',stars:54},{id:'tabby',name:'Pipa',stars:69},{id:'shamsa',name:'Shamsa',stars:88},{id:'ponyo',name:'Ponyo',stars:112}];
const ids=[...oldCats,...additions.map(x=>x.id)];
const baseFixture={version:1,stars:25,selectedCat:'brown',sound:false,reduceMotion:true,rounds:9,tables:{'2':{learned:true,rounds:2,best:8},'7':{learned:false,rounds:1,best:5}}};
const sizes=[[320,568],[393,852],[740,360],[568,320],[768,1024],[1024,768]];
const layoutOnly=process.env.QA_STAGE==='layout';
const results=[],errors=[],badResponses=[],requests=[],screenshots=[],layouts=[],timing=[];
let atlasEvidence=[];let quizAnswers=0;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.join(web,pathname==='/'?'index.html':pathname);
 if(!file.startsWith(web+path.sep)){res.writeHead(403);res.end();return;}
 fs.readFile(file,(err,b)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(err?'Missing':b);});
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({executablePath:process.env.QA_CHROME||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:1,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400)badResponses.push({url:r.url(),status:r.status()});});
 page.on('request',r=>requests.push(r.url()));
 const a=name=>page.locator(`[data-action="${name}"]`);
 const click=name=>a(name).first().click();
 const data=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const card=id=>page.locator(`[data-action="select-cat"][data-cat="${id}"]`);
 async function seed(stars,selectedCat='brown') {
   const unlockedCats=[...oldCats,...additions.filter(c=>c.stars<=stars).map(c=>c.id)];
   const fixture={...baseFixture,stars,selectedCat,unlockedCats};
   await page.evaluate(({key,fixture})=>localStorage.setItem(key,JSON.stringify(fixture)),{key,fixture});await page.reload();
   await page.evaluate(()=>document.fonts.ready);return fixture;
 }
 async function gallery(){
   if(await page.locator('.welcome-screen').count())await click('start-dreams');
   else await click('cats');
   await page.locator('.cats-scroll').waitFor();
 }
 async function home(){if(await page.locator('.home-screen').count())return;if(await a('home').count())await click('home');else {await click('back');if(await a('exit-confirm').count())await click('exit-confirm');}await page.locator('.home-screen').waitFor();}
 async function shot(name){const file=path.join(out,name);await page.screenshot({path:file,fullPage:true});screenshots.push(path.relative(__dirname,file));}
 async function check(name,fn){const t=Date.now();try{await fn();results.push({name,ok:true,ms:Date.now()-t});console.log('PASS '+name);}catch(e){results.push({name,ok:false,error:String(e),ms:Date.now()-t});await shot('v1.3-failure-'+results.length+'.png');throw e;}}
 async function bounds(){return page.evaluate(()=>{
  const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const s=document.querySelector('.cats-scroll');
  return {header:rect('.cats-header'),footer:rect('.cats-footer'),scroll:rect('.cats-scroll'),grid:rect('.cat-grid'),scrollTop:s.scrollTop,clientHeight:s.clientHeight,scrollHeight:s.scrollHeight,docHeight:document.documentElement.scrollHeight,docWidth:document.documentElement.scrollWidth,windowY:scrollY,width:innerWidth,height:innerHeight};
 });}
 let fatal;
 try {
  await page.goto(origin);
  assert.equal(await page.evaluate(()=>window.MiauApp.version), version);
  await check('Old progress remains intact; twelve catalogue cards preserve the original six IDs',async()=>{
   const fixture=await seed(25);
   assert.deepEqual(await data(),fixture,'Opening the new version must not rewrite valid saved progress');
   assert.match(await page.locator('.collection-banner').innerText(),/6\s*\/\s*12/);
   await gallery();
   assert.deepEqual(await a('select-cat').evaluateAll(ns=>ns.map(n=>n.dataset.cat)),ids);
   assert.equal(await page.locator('.cat-card:not(.locked)').count(),6);
   assert.equal(await card('brown').getAttribute('aria-pressed'),'true');
   for(const c of additions){assert.ok((await card(c.id).innerText()).includes(c.name));assert.ok(await card(c.id).evaluate(el=>el.classList.contains('locked')));assert.ok((await card(c.id).innerText()).includes(String(c.stars)));}
   await card('black').click();assert.equal((await data()).selectedCat,'brown');assert.deepEqual(await data(),fixture);
   await home();await page.locator('[data-action="mode"][data-mode="learn"]').click();
   assert.ok(await page.locator('[data-action="table"][data-table="2"]').evaluate(el=>el.classList.contains('done')));await home();
  });
  await check('Each new threshold locks one star below, unlocks exactly and persists selection',async()=>{
   for(const c of additions){
    const lockedFixture=await seed(c.stars-1);await gallery();assert.ok(await card(c.id).evaluate(el=>el.classList.contains('locked')));
    await card(c.id).click();assert.deepEqual(await data(),lockedFixture);
    await seed(c.stars);await gallery();const unlockedFixture=await data();assert.ok(await card(c.id).evaluate(el=>!el.classList.contains('locked')));
    await card(c.id).click();assert.equal(await card(c.id).getAttribute('aria-pressed'),'true');
    const selected=await data();assert.deepEqual(selected,{...unlockedFixture,selectedCat:c.id});
    await page.reload();assert.equal((await data()).selectedCat,c.id);await gallery();assert.equal(await card(c.id).getAttribute('aria-pressed'),'true');
   }
  });
  await check('Completing Learn naturally unlocks Luna at 32 stars without resetting old progress',async()=>{
   await seed(31);await page.locator('[data-action="mode"][data-mode="learn"]').click();await page.locator('[data-action="table"][data-table="1"]').click();
   for(let i=1;i<=10;i++){await click('reveal');assert.equal(await page.locator('.answer').innerText(),String(i));await click('learn-next');}
   await page.locator('.results-screen').waitFor();assert.equal((await data()).stars,32);assert.equal((await data()).rounds,10);
   assert.deepEqual((await data()).tables['7'],baseFixture.tables['7']);
   assert.match(await page.locator('.result-reward').innerText(),/Luna/);await click('cats');assert.ok(await card('black').evaluate(el=>!el.classList.contains('locked')));
   await card('black').click();assert.equal((await data()).selectedCat,'black');await home();
  });
  if(!layoutOnly) await check('All twelve cards render their own artwork and the extra atlases decode',async()=>{
   await seed(111,'ginger');await gallery();
   assert.deepEqual(await page.evaluate(()=>Array.from(CatArt.variants).sort()),[...ids].sort());
   for(const id of ids){assert.equal(await card(id).locator(`.cat-art--${id}`).count(),1);assert.ok(await card(id).locator('image').count()>0);}
   const crops=await page.locator('.cat-card').evaluateAll(ns=>ns.filter(n=>['black','white','siamese','tabby'].includes(n.dataset.cat)).map(n=>{
     const im=n.querySelector('image');return {id:n.dataset.cat,href:im.getAttribute('href'),x:im.getAttribute('x'),y:im.getAttribute('y')};
   }));
   assert.equal(new Set(crops.map(c=>[c.href,c.x,c.y].join('|'))).size,4,'Four new kittens must not all use the same crop');
   assert.ok(crops.every(c=>c.href.includes('cats-extra-idle.png')));
   atlasEvidence=await page.evaluate(async()=>{
    const output=[];
    for(const frame of ['idle','blink','happy','duo']){
      const img=new Image();img.src=frame==='duo'?'art/cats-duo.png':`art/cats-extra-${frame}.png`;await img.decode();
      const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const pixels=ctx.getImageData(0,0,c.width,c.height).data,cw=c.width/2,rows=frame==='duo'?3:2,ch=c.height/rows,cells=[];
      for(let ycell=0;ycell<rows;ycell++)for(let xcell=0;xcell<2;xcell++){
       let visible=0,transparent=0,samples=0,light=0,hash=2166136261;
       for(let y=ycell*ch;y<(ycell+1)*ch;y+=4)for(let x=xcell*cw;x<(xcell+1)*cw;x+=4){const i=(y*c.width+x)*4;samples++;if(pixels[i+3]>=128){visible++;light+=(pixels[i]+pixels[i+1]+pixels[i+2])/3;}if(pixels[i+3]<16)transparent++;for(let k=0;k<4;k++)hash=Math.imul(hash^pixels[i+k],16777619)>>>0;}
       cells.push({visible:visible/samples,lowAlpha:transparent/samples,meanLight:light/visible,hash});
      }
      output.push({frame,width:c.width,height:c.height,cells});
    }return output;
   });
   for(const atlas of atlasEvidence){assert.ok(atlas.width>=512&&atlas.height>=512);assert.equal(atlas.width%2,0);assert.equal(atlas.height%2,0);assert.equal(new Set(atlas.cells.map(c=>c.hash)).size,atlas.frame==='duo'?6:4);for(const cell of atlas.cells){assert.ok(cell.visible>.08&&cell.visible<.97);assert.ok(cell.lowAlpha>.03);assert.ok(cell.meanLight>5);}}
  });
  await check('Only the gallery grid scrolls; header/footer stay fixed and the last cat remains selectable',async()=>{
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await seed(112,'ginger');await gallery();
    const top=await bounds();assert.ok(top.docHeight<=height+1&&top.docWidth<=width+1);assert.equal(top.windowY,0);assert.ok(top.header.top>=-1&&top.footer.bottom<=height+1);assert.ok(top.scroll.top>=top.header.bottom-1&&top.scroll.bottom<=top.footer.top+1);assert.ok(top.clientHeight>70);
    await shot(`v1.3-gallery-${width}x${height}-top.png`);
    await page.locator('.cats-scroll').hover();await page.mouse.wheel(0,5000);
    if(top.scrollHeight>top.clientHeight+1)await page.waitForFunction(()=>document.querySelector('.cats-scroll').scrollTop>0);
    await page.waitForTimeout(100);
    const bottom=await bounds();
    for(const section of ['header','footer'])for(const dim of ['top','bottom','left','right'])assert.ok(Math.abs(bottom[section][dim]-top[section][dim])<1,`${section} moved at ${width}x${height}`);
    assert.equal(bottom.windowY,0);assert.ok(bottom.docHeight<=height+1);
    if(top.scrollHeight>top.clientHeight+1){assert.ok(bottom.scrollTop>0);assert.ok(bottom.grid.top<top.grid.top);}
    const last=await card('ponyo').boundingBox();assert.ok(last.y>=bottom.scroll.top-1&&last.y+last.height<=bottom.scroll.bottom+1,'Last card must fit completely in the scrolling region');
    for (const selector of ['strong', '.dream-role']) {
      const readable = await card('ponyo').locator(selector).evaluate(el=>{
        const r=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
      });
      assert.ok(readable,`Portrait covers ${selector} at ${width}×${height}`);
    }
    assert.ok(await card('ponyo').evaluate(el=>{const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return at===el||el.contains(at);}));
    await page.mouse.click(last.x+last.width/2,last.y+last.height/2);assert.equal((await data()).selectedCat,'ponyo');const selected=await bounds();
    assert.ok(Math.abs(selected.scrollTop-bottom.scrollTop)<4,'Selecting a bottom card must preserve gallery scroll');
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.cat),'ponyo');
    await shot(`v1.3-gallery-${width}x${height}-bottom.png`);layouts.push({width,height,top,bottom,selectedScrollTop:selected.scrollTop});
   }
  });
  await check('Home remains entirely visible and gallery scrolling never leaks into the page',async()=>{
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await home();
    const d=await page.evaluate(()=>({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,onCats:document.body.classList.contains('on-cats'),controls:[...document.querySelectorAll('.home-screen button')].map(el=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};})}));
    assert.equal(d.onCats,false);assert.ok(d.sw<=width+1&&d.sh<=height+1);assert.equal(await a('mode').count(),4);assert.ok(d.controls.every(r=>r.left>=-1&&r.top>=-1&&r.right<=width+1&&r.bottom<=height+1));
    assert.match(await page.locator('.collection-banner').innerText(),/Ponyo/);
    await gallery();await page.evaluate(()=>window.scrollBy(0,5000));assert.equal(await page.evaluate(()=>scrollY),0);await home();
   }
   await page.setViewportSize({width:393,height:852});await shot('v1.3-home-all-cats.png');
  });
  if(!layoutOnly) await check('Six quiz answers preserve ranges, outcomes and automatic advance on success and manual advance after errors',async()=>{
   await seed(69,'tabby');
   for(const mode of ['single','mixed','divide']){
    await page.locator(`[data-action="mode"][data-mode="${mode}"]`).click();if(mode==='single')await page.locator('[data-action="table"][data-table="10"]').click();
    for(const correct of [true,false]){
     const q=await page.locator('.equation').evaluate(el=>({left:Number(el.children[0].textContent),op:el.children[1].textContent,right:Number(el.children[2].textContent)}));
     const answer=mode==='divide'?q.left/q.right:q.left*q.right;const opts=await a('answer').evaluateAll(ns=>ns.map(n=>Number(n.dataset.value)));
     assert.equal(opts.length,3);assert.equal(new Set(opts).size,3);assert.equal(opts.filter(n=>n===answer).length,1);
     if(mode==='single'){assert.equal(q.left,10);assert.ok(q.right>=1&&q.right<=10);}else if(mode==='mixed')assert.ok(q.left>=2&&q.left<=9&&q.right>=2&&q.right<=9);else assert.ok(q.right>=2&&q.right<=9&&Number.isInteger(answer)&&answer>=2&&answer<=9);
     const selected=correct?answer:opts.find(n=>n!==answer),before=await page.locator('.game-progress span').innerText();
     await page.evaluate(()=>document.addEventListener('click',e=>{if(e.target.closest('[data-action="answer"]'))window.qaAnswerAt=performance.now();},{capture:true,once:true}));
     await page.locator(`[data-action="answer"][data-value="${selected}"]`).click();quizAnswers++;
     assert.equal(await page.locator('.answer').innerText(),String(answer));assert.ok(await a('answer').evaluateAll(ns=>ns.every(n=>n.disabled)));assert.equal(await page.locator('.cat-stage .cat-art--tabby').count(),1);
     await page.locator(correct?'.feedback-box.correct':'.feedback-box.incorrect').waitFor();
     if(mode==='divide'&&!correct){await home();await gallery();await page.waitForTimeout(2300);assert.equal(await page.locator('.cats-screen').count(),1);await home();}
     else if(!correct){
       await page.waitForTimeout(2200);
       assert.equal(await page.locator('.game-progress span').innerText(),before);
       await click('quiz-next');
       assert.notEqual(await page.locator('.game-progress span').innerText(),before);
     }
     else {await page.waitForFunction(old=>document.querySelector('.game-progress span')?.textContent.trim()!==old,before,{timeout:3000});const ms=await page.evaluate(()=>performance.now()-window.qaAnswerAt);assert.ok(ms>=1900&&ms<=2700);timing.push({mode,correct,elapsedMs:Math.round(ms)});assert.equal(await page.locator('.answer').innerText(),'?');}
    }
    await home();
   }
  });
  await check('No missing resources, browser runtime errors or external requests',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(badResponses,[]);assert.ok(requests.every(url=>url.startsWith(origin+'/')));});
 }catch(e){fatal=String(e);console.error(e);}
 const report={date:new Date().toISOString(),stage:layoutOnly?'pre-art layout and progress':'final targeted regression',appVersion:await page.evaluate(()=>window.MiauApp?.version),browser:browser.version(),scope:layoutOnly?'Pre-art layout and saved-progress QA only; new artwork and quiz regression deliberately deferred. Chromium/local HTTP only.':'Targeted web QA for 1.6: twelve-cat catalogue, old progress fixture, six unlock thresholds, one natural Learn reward, decoded new artwork, isolated gallery scrolling, six quiz responses. Chromium/local HTTP only; no native Android execution or full 180-question repeat.',fixtures:'Saved-progress fixtures use the existing version1 storage key and explicit stars25,31/32,41/42,53/54,68/69,87/88,111/112. These are test states, not earned user progress.',results,quizAnswers,realTiming:timing,atlases:atlasEvidence,layouts,errors,badResponses,externalRequests:requests.filter(u=>!u.startsWith(origin+'/')),screenshots,fatal};
 const json=JSON.stringify(report,null,2);fs.writeFileSync(path.join(__dirname,`report-gallery${layoutOnly?'-layout':''}-${version}.json`),json);
 await browser.close();await new Promise(resolve=>server.close(resolve));if(fatal)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
