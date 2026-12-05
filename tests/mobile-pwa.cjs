const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miguru-pwa-'));
 fs.symlinkSync(process.cwd(),path.join(dir,'Miguru'),'dir');
 const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1','--directory',dir],{stdio:'ignore'});
 let browser;
 try{
   const base='http://127.0.0.1:8766/Miguru/';
   for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
   browser=await chromium.launch({headless:true});
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'allow'});
   const page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'?test=1');await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
   assert.match(await page.locator('#mobileOfflineStatus').textContent(),/Ready for offline/);
   const manifest=await page.evaluate(()=>fetch('manifest.webmanifest').then(r=>r.json()));assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
   const cached=await page.evaluate(async()=>{const names=await caches.keys();const c=await caches.open(names.find(n=>n.startsWith('miguru-shell:/Miguru/:')));return (await c.keys()).map(r=>r.url)});
   assert.ok(cached.some(u=>u.endsWith('/rewards.js?v=068')),'Transitive imports cached');
   const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).affection);
   await ctx.setOffline(true);await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.match(await page.locator('#mobileOfflineStatus').textContent(),/Offline · playing/);
   await page.locator('#pet').tap();assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).affection)>before);
   await page.locator('#feed').tap();
   const ready=page.locator('#quizActions button',{hasText:'Ready'});if(await ready.isVisible())await ready.tap();
   const first=page.locator('#quiz .quiz-option').first();await first.tap();
   assert.ok(await page.locator('#quizFeedback').textContent());
   await page.locator('#endPractice').tap();
   await page.locator('#shopOpen').tap();await page.locator('#shopItems [data-item=chest] button').tap();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal.opened),false);
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.locator('#shopOpen').tap();await page.locator('#chestOpen').tap();await page.locator('#revealContinue').tap();await page.locator('#shopClose').tap();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length),1);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.balance),940);
   await page.goto(base+'index.html');await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length),1);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await page.locator('#settings').tap();await page.getByText('Theme Studio',{exact:true}).tap();
   await page.locator('#themeChoices button[data-palette="core:peach"]').tap();await page.locator('#styleChoices button[data-style="cozy"]').tap();await page.locator('#settingsClose').tap();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'core:peach');assert.equal(await page.locator('html').getAttribute('data-ui-style'),'cozy');
   await ctx.setOffline(false);
   assert.deepEqual(errors,[]);await ctx.close();console.log('Mobile subpath install manifest, complete cache, offline navigation, study, treasure persistence and touch checks passed');
 }finally{await browser?.close();server.kill();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
