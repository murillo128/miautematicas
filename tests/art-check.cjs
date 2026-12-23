/* Inspect the local PNG atlases and the final WebP portraits and scenes. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const version=require('./version.cjs');
const root=path.resolve(__dirname,'../web');
const out=path.join(__dirname,'screenshots');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=path.join(root,pathname==='/'?'index.html':pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}fs.readFile(file,(err,b)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'Missing':b);});});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({executablePath:process.env.QA_CHROME||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:2,reducedMotion:'reduce'});
 const errors=[],badRequests=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400)badRequests.push({url:r.url(),status:r.status()});});
 let fatal;let atlases;const layouts=[],helmets=[];
 async function fit(label){const bounds=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));assert.ok(bounds.scrollWidth<=bounds.viewport+1,JSON.stringify(bounds));layouts.push({label,...bounds,ok:true});}
 async function home(){await page.locator('[data-action="back"]').click();if(await page.locator('[data-action="exit-confirm"]').count())await page.locator('[data-action="exit-confirm"]').click();}
 try{
  await page.goto(origin+'/index.html');
  assert.equal(await page.evaluate(()=>window.MiauApp.version),version);
  atlases=await page.evaluate(async()=>{
   const output=[];
   const poses=['idle','blink','happy'];
   const families=[
     {prefix:'cats',columns:3,rows:2,frames:poses},
     {prefix:'cats-extra',columns:2,rows:2,frames:poses},
     {prefix:'cats',columns:2,rows:3,frames:['duo']}
   ];
   for(const family of families)for(const name of family.frames){
    const image=new Image();image.src=`art/${family.prefix}-${name}.png`;await image.decode();
    const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;c.getContext('2d').drawImage(image,0,0);
    const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const cellW=c.width/family.columns,cellH=c.height/family.rows,cells=[];
    for(let cy=0;cy<family.rows;cy++)for(let cx=0;cx<family.columns;cx++){
     let samples=0,visible=0,transparent=0,lowAlpha=0,totalLight=0;
     for(let y=cy*cellH;y<(cy+1)*cellH;y+=4)for(let x=cx*cellW;x<(cx+1)*cellW;x+=4){const i=(y*c.width+x)*4;samples++;if(pixels[i+3]>=128){visible++;totalLight+=(pixels[i]+pixels[i+1]+pixels[i+2])/3;}if(pixels[i+3]===0)transparent++;if(pixels[i+3]<16)lowAlpha++;}
     cells.push({index:cy*family.columns+cx,visibleFraction:visible/samples,zeroAlphaFraction:transparent/samples,lowAlphaFraction:lowAlpha/samples,meanVisibleLight:totalLight/visible});
    }
    output.push({name:`${family.prefix}-${name}`,width:image.naturalWidth,height:image.naturalHeight,columns:family.columns,rows:family.rows,cells});
   }
   return output;
  });
  for(const a of atlases){assert.ok(a.width>=512&&a.height>=512);assert.equal(a.width%a.columns,0);assert.equal(a.height%a.rows,0);for(const cell of a.cells){assert.ok(cell.visibleFraction>.08&&cell.visibleFraction<.97,JSON.stringify(cell));assert.ok(cell.lowAlphaFraction>.03);assert.ok(cell.meanVisibleLight>5);}}
  assert.equal(await page.locator('.cat-art image').count()>0,true);
  await page.screenshot({path:path.join(out,`art-home-${version}.png`),fullPage:true});
  await page.locator('[data-action="mode"][data-mode="learn"]').click();await page.locator('[data-action="table"][data-table="7"]').click();await fit('Learn 393x852');await page.screenshot({path:path.join(out,`art-think-${version}.png`),fullPage:true});
  await page.locator('[data-action="reveal"]').click();await fit('Learn solved 393x852');await page.screenshot({path:path.join(out,`art-happy-${version}.png`),fullPage:true});
  await home();await page.locator('[data-action="mode"][data-mode="mixed"]').click();await fit('Quiz 393x852');await page.screenshot({path:path.join(out,`art-quiz-393x852-${version}.png`),fullPage:true});
  for(const viewport of [{width:320,height:568},{width:740,height:360}]){await page.setViewportSize(viewport);await fit(`Quiz ${viewport.width}x${viewport.height}`);await page.screenshot({path:path.join(out,`art-quiz-${viewport.width}x${viewport.height}-${version}.png`),fullPage:true});await home();await page.locator('[data-action="mode"][data-mode="learn"]').click();await page.locator('[data-action="table"][data-table="10"]').click();await fit(`Learn ${viewport.width}x${viewport.height}`);await page.screenshot({path:path.join(out,`art-learn-${viewport.width}x${viewport.height}-${version}.png`),fullPage:true});await home();await page.locator('[data-action="mode"][data-mode="mixed"]').click();}
  await page.setViewportSize({width:393,height:852});
  // An explicit fixture unlocks all twelve cats; the collection itself scrolls.
  await page.evaluate(()=>localStorage.setItem('miautematicas.progress.v1',JSON.stringify({version:1,stars:112,rounds:30,selectedCat:'ponyo',sound:false,reduceMotion:true,tables:{}})));await page.reload();await page.locator('[data-action="start-dreams"]').click();
  assert.equal(await page.locator('[data-action="select-cat"]').count(),12);await page.locator('.cats-scroll').evaluate(el=>el.scrollTop=el.scrollHeight);await page.screenshot({path:path.join(out,`art-collection-fixture-${version}.png`),fullPage:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth),false);
  for (const [id, folder] of [['gray', 'nube'], ['ponyo', 'ponyo']]) {
   // Restoring a pending fourth milestone lets us inspect the scene, then
   // its matching portrait on Home and in the scrolled collection.
   await page.evaluate(id => {
    const dreams = { started: true, stars: { [id]: 24 }, pending: { id, level: 4 } };
    localStorage.setItem('miautematicas.progress.v1', JSON.stringify({
     version: 1, stars: 136, selectedCat: id, sound: false, reduceMotion: true, dreams
    }));
   }, id);
   await page.reload();
   const base = `art/dreams/${folder}/4/`;
   const scene = page.locator('.achievement-screen .story-scene');
   assert.equal(await scene.getAttribute('src'), base + 'escena.webp');
   assert.deepEqual(await scene.evaluate(async img => {
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
   }), [608, 608]);
   await scene.screenshot({path: path.join(out, `art-${folder}-scene-${version}.png`)});
   await page.locator('[data-action="continue-dream"]').click();
   const portrait = page.locator('.hero-art .dream-cat');
   assert.equal(await portrait.locator('image').getAttribute('href'), base + 'michi.webp');
   const bounds = await portrait.evaluate(async el => {
    const im = new Image();
    im.src = el.querySelector('image').getAttribute('href');
    await im.decode();
    const canvas = document.createElement('canvas');
    const width = canvas.width = im.naturalWidth, height = canvas.height = im.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(im, 0, 0);
    const rgba = ctx.getImageData(0, 0, width, height).data;
    let visible = 0, margin = Math.min(width, height);
    for (let y=0; y<height; y++) for (let x=0; x<width; x++) {
     if (rgba[4*(y*width+x)+3] < 128) continue;
     visible++;
     margin = Math.min(margin, x, y, width-1-x, height-1-y);
    }
    return {width, height, margin, visibleFraction: visible / (width * height)};
   });
   assert.deepEqual([bounds.width, bounds.height], [512, 512]);
   assert.ok(bounds.margin > 0 && bounds.visibleFraction > .15, JSON.stringify(bounds));
   await portrait.screenshot({path: path.join(out, `art-${folder}-home-${version}.png`)});
   await page.locator('.collection-banner').click();
   const card = page.locator(`.cat-card[data-cat="${id}"]`);
   assert.equal(await card.locator('image').getAttribute('href'), base + 'michi.webp');
   await card.screenshot({path: path.join(out, `art-${folder}-card-${version}.png`)});
   helmets.push({folder, portrait: bounds, scene: [608, 608]});
  }
  assert.deepEqual(errors,[]);assert.deepEqual(badRequests,[]);
 }catch(e){fatal=String(e);}
 fs.writeFileSync(path.join(__dirname,`art-report-${version}.json`),JSON.stringify({date:new Date().toISOString(),appVersion:await page.evaluate(()=>window.MiauApp?.version),scope:'Chromium. Seven local PNG atlases and 36 cells. Fourth-stage WebP scenes, portraits and gallery cards for Nube and Ponyo. Portrait margins use an alpha threshold of 128.',atlases,helmets,layouts,errors,badRequests,ok:!fatal,fatal},null,2));
 await browser.close();await new Promise(resolve=>server.close(resolve));if(fatal){console.error(fatal);process.exitCode=1;}else console.log('PASS: 7 local PNG atlases, 36 cells with visible artwork and transparency, portrait/compact/landscape screenshots, all 12 cats, no HTTP/runtime errors');
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
