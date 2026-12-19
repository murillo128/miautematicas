/* Focused real-Chromium animation / Web Audio checks. No app implementation changes. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root=path.resolve(__dirname,'../web');
const server=http.createServer((req,res)=>{
  const file=path.join(root,new URL(req.url,'http://localhost').pathname==='/' ? 'index.html' : decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  const chosen=req.url==='/'?path.join(root,'index.html'):file;
  if(!chosen.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.readFile(chosen,(error,data)=>{if(error){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png'}[path.extname(chosen)]||'application/octet-stream')});res.end(data);});
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({...process.env.QA_CHROME?{executablePath:process.env.QA_CHROME}:{},headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  await context.addInitScript(()=>{
    const NativeAudioContext=window.AudioContext;
    window.__audioContexts=[];
    window.__activeSources=new Set();window.__sourceCount=0;
    window.AudioContext=class extends NativeAudioContext{
      constructor(...args){super(...args);window.__audioContexts.push(this);}
      createOscillator(){const osc=super.createOscillator();const start=osc.start.bind(osc);osc.start=(...args)=>{window.__activeSources.add(osc);window.__sourceCount++;return start(...args);};osc.addEventListener('ended',()=>window.__activeSources.delete(osc));return osc;}
    };
  });
  const page=await context.newPage();const errors=[];const results=[];
  page.on('pageerror',error=>errors.push(String(error)));
  const a=name=>page.locator(`[data-action="${name}"]`).first();
  const sample=selector=>page.locator(selector).first().evaluate(el=>({transform:getComputedStyle(el).transform,state:getComputedStyle(el).animationPlayState,name:getComputedStyle(el).animationName}));
  const audio=()=>page.evaluate(()=>({contexts:window.__audioContexts.length,states:window.__audioContexts.map(c=>c.state),active:window.__activeSources.size,total:window.__sourceCount}));
  try{
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const tail1=await sample('.hero-art .cat-pose');await page.waitForTimeout(300);const tail2=await sample('.hero-art .cat-pose');
    assert.notEqual(tail1.transform,tail2.transform);assert.equal(tail2.state,'running');results.push('Plush kitten pose moves in real Chromium.');
    const blink=await page.locator('.hero-art .cat-eyelids').evaluate(el=>{const animation=el.getAnimations()[0];animation.pause();animation.currentTime=4620;const closed=getComputedStyle(el).opacity;animation.currentTime=0;const opened=getComputedStyle(el).opacity;animation.play();return{closed,opened};});
    assert.equal(blink.closed,'1');assert.equal(blink.opened,'0');
    const greeting=await page.locator('.hero-art .cat-greeting').evaluate(el=>{const animation=el.getAnimations()[0];animation.pause();animation.currentTime=5800;const greeting=getComputedStyle(el).opacity;animation.currentTime=0;const neutral=getComputedStyle(el).opacity;animation.play();return{greeting,neutral};});
    assert.equal(greeting.greeting,'1');assert.equal(greeting.neutral,'0');results.push('Real eyelid blink and occasional paw greeting select their correct artwork frames.');
    await a('settings').click();await page.waitForTimeout(160);let status=await audio();assert.equal(status.contexts,1);assert.equal(status.states[0],'running');assert.ok(status.total>0);results.push('First UI gesture starts one real AudioContext and oscillators.');
    await a('setting-motion').click();await page.waitForTimeout(40);const stopped1=await sample('.hero-art .cat-pose');await page.waitForTimeout(250);const stopped2=await sample('.hero-art .cat-pose');assert.equal(stopped1.transform,stopped2.transform);assert.equal(stopped2.state,'paused');
    await a('setting-motion').click();await a('close-modal').click();results.push('Motion preference freezes and restores kitten animation.');
    await page.locator('[data-action="mode"][data-mode="learn"]').click();await page.locator('[data-action="table"][data-table="7"]').click();await page.waitForTimeout(120);
    assert.ok((await audio()).active>0);await a('mute').click();await page.waitForTimeout(70);assert.equal((await audio()).active,0);const mutedTotal=(await audio()).total;
    await a('reveal').click();await page.waitForTimeout(100);assert.equal((await audio()).total,mutedTotal);results.push('Muting stops ongoing meow immediately; reveal stays silent.');
    await a('mute').click();await page.waitForTimeout(100);assert.ok((await audio()).active>0);results.push('Unmute gesture starts audible oscillator graph again.');
    await page.evaluate(()=>window.dispatchEvent(new Event('app-paused')));await page.waitForTimeout(100);status=await audio();assert.equal(status.states[0],'suspended');
    const paused1=await sample('.cat-pose');await page.waitForTimeout(250);const paused2=await sample('.cat-pose');assert.equal(paused1.transform,paused2.transform);assert.equal(paused2.state,'paused');
    await page.evaluate(()=>window.dispatchEvent(new Event('app-resumed')));await page.waitForTimeout(150);assert.equal((await audio()).states[0],'running');assert.equal((await audio()).active,0);assert.equal((await sample('.cat-pose')).state,'running');results.push('Android pause/resume events stop audio and animation, then restore both.');
    // Generate each waveform in OfflineAudioContext to verify nonzero, bounded output.
    const offline=await context.newPage();const soundSource=fs.readFileSync(path.join(root,'sounds.js'),'utf8');const waveforms=[];
    for(const effect of ['tap','meow','correct','tryAgain','finish','reveal','unlock']){
      await offline.evaluate(()=>{window.AudioContext=function(){const c=new OfflineAudioContext(1,132300,44100);c.resume=()=>Promise.resolve();window.__offline=c;return c;};});
      await offline.addScriptTag({content:soundSource});
      const waveform=await offline.evaluate(async name=>{CatSounds.play(name);const buffer=await __offline.startRendering();let peak=0,sum=0,last=0;const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++){peak=Math.max(peak,Math.abs(data[i]));sum+=data[i]*data[i];if(Math.abs(data[i])>.0001)last=i;}return{name,peak,rms:Math.sqrt(sum/data.length),seconds:last/44100};},effect);
      assert.ok(waveform.peak>.001&&waveform.peak<.5,JSON.stringify(waveform));assert.ok(waveform.seconds>0&&waveform.seconds<2);waveforms.push(waveform);
    }
    assert.equal(errors.length,0,JSON.stringify(errors));
    fs.writeFileSync(path.join(__dirname,'cat-sound-report.json'),JSON.stringify({ok:true,results,waveforms,errors},null,2));
    console.log(JSON.stringify({ok:true,results,waveforms,errors},null,2));
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
