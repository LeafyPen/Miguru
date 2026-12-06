const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
async function settingsPage(page,id){if(!await page.locator('#settingsPage-'+id).isVisible()){if(await page.locator('#settingsBack').isVisible())await page.locator('#settingsBack').click();await page.locator('#settingsMenu-'+id).click()}}
async function settingsGroup(page,id,group){await settingsPage(page,id);const detail=page.locator('#'+group);if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click()}

async function openArchive(page){if(await page.locator('#archivedActivities').getAttribute('open')===null)await page.locator('#archivedActivities > summary').click()}

(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miguru-pwa-'));
 fs.symlinkSync(process.cwd(),path.join(dir,'Miguru'),'dir');
 const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1','--directory',dir],{stdio:'ignore'});
 let browser;
 try{
   const base='http://127.0.0.1:8766/Miguru/';
   for(let i=0;i<50;i++){try{if((await fetch(base,{method:'HEAD'})).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
   browser=await chromium.launch({headless:true});
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'allow'});
   const page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'?test=1');await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
   assert.match(await page.locator('#mobileOfflineStatus').textContent(),/Ready for offline/);
   const manifest=await page.evaluate(()=>fetch('manifest.webmanifest').then(r=>r.json()));assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
   assert.equal(await page.locator('html').getAttribute('lang'),'en');
   const cached=await page.evaluate(async()=>{const names=await caches.keys();const c=await caches.open(names.find(n=>n.startsWith('miguru-shell:/Miguru/:')));return (await c.keys()).map(r=>r.url)});
   // Check actual versioned imports, rather than an obsolete hard-coded release number.
   const appSource=fs.readFileSync('app.js','utf8');
   for(const module of ['locale-runtime','explanation-runtime','language-catalog','conversation-ui','listening-ui','learning-path-ui']){
     const importPath=[...appSource.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)].map(m=>m[1]).find(file=>file.startsWith(module+'.js?'));
     assert.ok(importPath,'Versioned import exists: '+module);
     assert.ok(cached.includes(new URL(importPath,base).href),'Current module cached: '+importPath);
   }
   assert.ok(!cached.some(u=>u.includes('ja-draft')),'Draft not cached');
   assert.ok(cached.some(u=>u.endsWith('/rewards.js?v=068')),'Transitive imports cached');
   assert.ok(cached.some(u=>u.endsWith('/name-generator.js?v=0933')),'Name generator cached');
   const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).affection);
   await ctx.setOffline(true);await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.match(await page.locator('#mobileOfflineStatus').textContent(),/Offline · playing/);
   await page.locator('#settings').tap();
   assert.equal(await page.locator('#prefs > section').count(),8);assert.equal(await page.locator('#prefs #feedbackPanel').count(),1);await settingsGroup(page,'appearance','themeStudio');
   await page.locator('#styleChoices button[data-style=manga]').tap();await page.locator('#settingsClose').tap();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-ui-style'),'manga');
   assert.equal(await page.locator('.stage').evaluate(e=>getComputedStyle(e).borderTopWidth),'4px');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   const offlineProfile=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
   await page.locator('#profileOpen').tap();await page.locator('#profileEdit').tap();await page.locator('#profileGenerateName').tap();
   const offlineName=await page.locator('#profileName').inputValue();
   assert.ok(offlineName);await page.locator('#profileRandomise').tap();assert.notEqual(await page.locator('#profileName').inputValue(),offlineName);
   await page.locator('#profileCancel').tap();assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile),offlineProfile);
   assert.equal(await page.locator('#studyFocusSelect').inputValue(),'kana');await openArchive(page);await page.locator('#practiceOpen').tap();await page.locator('#studioShowAll').tap();assert.equal(await page.locator('#studioListeningMenu').isVisible(),true);await page.locator('#studioShowAll').tap();assert.equal(await page.locator('#studioListeningMenu').isVisible(),false);await page.locator('#practiceClose').tap();await openArchive(page);await page.locator('#studyFocusSelect').selectOption('N5');await page.locator('#openNotebook').tap();assert.equal(await page.locator('#hiraTab').isVisible(),false);await page.locator('#notebookShowAll').tap();assert.equal(await page.locator('#hiraTab').isVisible(),true);await page.locator('#hiraTab').tap();await page.locator('#notebookShowAll').tap();assert.equal(await page.locator('#hiraTab').isVisible(),false);assert.equal(await page.locator('#wordNotebook').isVisible(),true);await page.locator('#closeNotebook').tap();await openArchive(page);await page.locator('#studyFocusAll').tap();
 
   await page.locator('#statisticsOpen').tap();assert.equal(await page.locator('#weeklyCalendar .journey-day').count(),7);assert.ok(await page.locator('#weeklyMessage').textContent());await page.locator('#statisticsClose').tap();
 
   await openArchive(page);await page.locator('#learningPathOpen').tap();assert.equal(await page.locator('#pathMetrics [data-goal]').count(),5);await page.locator('#pathLevel').selectOption('N2');assert.equal(await page.locator('#pathFuture').isVisible(),true);await page.locator('#pathLevel').selectOption('N5');await page.locator('#pathDaily').tap();assert.ok(await page.locator('#dailyWordWritten').textContent());await page.locator('#dailyWordClose').tap();
 
   await openArchive(page);await page.locator('#practiceOpen').tap();await page.locator('#challengeSentences').tap();await page.locator('#challengeReveal').tap();assert.ok(await page.locator('#challengeJapanese').textContent());assert.match(await page.locator('#challengeFeedback').textContent(),/not scored/);await page.locator('#challengeBack').tap();await page.locator('#conversationSelect').selectOption('shopping');await page.locator('#conversationStart').tap();await page.locator('#conversationHint').tap();assert.ok(await page.locator('#conversationMeaning').textContent());await page.locator('#conversationChoices button[data-response="response-0"]').tap();assert.match(await page.locator('#conversationResult').textContent(),/Good response/);await page.locator('#practiceClose').tap();
 
   await page.locator('#dailyWordOpen').tap();assert.ok(await page.locator('#dailyWordWritten').textContent());await page.locator('#dailyWordReveal').tap();assert.ok(await page.locator('#dailyWordTranslation').textContent());await page.locator('#dailyWordSave').tap();assert.match(await page.locator('#dailyWordSaveStatus').textContent(),/Saved/);await page.locator('#dailyWordClose').tap();await page.locator('#openNotebook').tap();await page.locator('#personalTab').tap();assert.equal(await page.locator('#personalList .personal-word-row').count(),1);await page.locator('#personalReview').tap();await page.locator('#personalReveal').tap();await page.locator('#personalRemembered').tap();await page.locator('#kanjiTab').tap();await page.locator('#kanjiReview').tap();await page.locator('#kanjiChoices button').filter({hasText:/^one$/}).tap();assert.match(await page.locator('#kanjiFeedback').textContent(),/Correct/);await page.locator('#kanjiBack').tap();await page.locator('#grammarTab').tap();await page.locator('#grammarStart').tap();await page.locator('#grammarChoices button').filter({hasText:/^は$/}).tap();assert.match(await page.locator('#grammarFeedback').textContent(),/Correct/);await page.locator('#grammarBack').tap();await page.locator('#closeNotebook').tap();
   
   await page.locator('#settings').tap();
   await settingsGroup(page,'content','modManager');
   await page.locator('#modStorePreview > summary').tap();
   assert.match(await page.locator('#modStorePreview').textContent(),/information preview, not a live store/);
   assert.match(await page.locator('#modStorePreview').textContent(),/Official add-ons/);
   assert.equal(await page.locator('#modFile').isEnabled(),true);
   await page.locator('#modStorePreview > summary').tap();
   await page.locator('#modManager > summary').tap();
   await page.locator('#settingsClose').tap();

   await page.locator('#pet').tap();assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).affection)>before);
   await page.locator('#feed').tap();
   const ready=page.locator('#quizActions button',{hasText:'Ready'});if(await ready.isVisible())await ready.tap();
   const first=page.locator('#quiz .quiz-option').first();await first.tap();
   assert.ok(await page.locator('#quizFeedback').textContent());
   await page.locator('#endPractice').tap();
   await page.locator('#shopOpen').tap();await page.locator('#shopItems [data-item=chest] button').tap();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal.opened),false);
   await page.waitForTimeout(1800);assert.equal(await page.locator('#revealDetails').isVisible(),false);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal.opened),false);
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.locator('#shopOpen').tap();await page.locator('#chestOpen').tap();await page.locator('#revealContinue').tap();await page.locator('#shopClose').tap();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length),1);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.balance),1000);
   await page.goto(base+'index.html');await page.locator('#appearanceChoices button').first().waitFor({state:'attached'}).catch(async error=>{throw Error('Offline navigation failed: '+error.message+'; page errors: '+errors.join('; '))});
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length),1);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await page.locator('#settings').tap();await settingsGroup(page,'appearance','themeStudio');
   await page.locator('#jpFont').selectOption('mincho');await page.locator('#latinFont').selectOption('mono');await page.locator('#themeChoices button[data-palette="core:peach"]').tap();await page.locator('#styleChoices button[data-style="cozy"]').tap();await page.locator('#settingsClose').tap();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'core:peach');assert.equal(await page.locator('html').getAttribute('data-ui-style'),'cozy');assert.equal(await page.locator('html').getAttribute('data-jp-font'),'mincho');assert.equal(await page.locator('html').getAttribute('data-latin-font'),'mono');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await page.locator('#settings').tap();await settingsGroup(page,'content','modManager');
   await page.locator('#modFile').setInputFiles('examples/moon-garden.json');await page.locator('#modList .mod-entry').waitFor();
   await settingsGroup(page,'appearance','themeStudio');
   await page.locator('#themeChoices button[data-palette="miguru.example:moon-garden"]').tap();await page.locator('#settingsClose').tap();
   await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
   await page.locator('#settings').tap();await settingsGroup(page,'content','modManager');
   await page.locator('#modFile').setInputFiles('examples/starlight-friend.json');await page.locator('#modList [data-pack="miguru.starlight"]').waitFor();
   await page.locator('#settingsClose').tap();await page.locator('#profileOpen').tap();await page.locator('#profileEdit').tap();
   await page.locator('#profilePersonality').selectOption('miguru.starlight:dreamer');await page.locator('#profileDialogue').selectOption('miguru.starlight:stargazer');
   await page.locator('#profilePreviewEvent').selectOption('encourage');await page.locator('#personalityPreview').tap();assert.match(await page.locator('#personalitySample').textContent(),/ひとつずつでいいよ/);
   await page.locator('#profileSave').tap();await page.reload();await page.locator('#profileOpen').tap();await page.locator('#profileEdit').tap();assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileClose').tap();
   await page.locator('#settings').tap();await settingsGroup(page,'content','modManager');
   const mediaExample=await page.evaluate(async()=>{const r=await fetch('examples/soft-sparkle.json');return r.ok&&(await r.json()).name});assert.equal(mediaExample,'Soft Sparkle');
   await page.locator('#modFile').setInputFiles('examples/soft-sparkle.json');await page.locator('#modList [data-pack="miguru.sparkle"]').waitFor();
   await page.locator('#settingsClose').tap();await page.locator('#profileOpen').tap();await page.locator('#profileEdit').tap();await page.locator('#soundPack').selectOption('miguru.sparkle:soft-chimes');await page.locator('#animationPack').selectOption('miguru.sparkle:soft-bounce');await page.locator('#profileSave').tap();
   await page.reload();await page.locator('#profileOpen').tap();await page.locator('#profileEdit').tap();assert.equal(await page.locator('#animationPack').inputValue(),'miguru.sparkle:soft-bounce');await page.locator('#profileClose').tap();
   await page.locator('#settings').tap();await settingsGroup(page,'content','modManager');
   assert.equal(await page.evaluate(async()=>{const r=await fetch('examples/garden-study.json');return r.ok&&(await r.json()).name}),'Garden Study');
   await page.locator('#modFile').setInputFiles('examples/garden-study.json');await page.locator('#modList [data-pack="miguru.garden"]').waitFor();
   await page.locator('#settingsClose').tap();await page.locator('#profileOpen').tap();await page.locator('#profileEdit').tap();await page.locator('#roomPack').selectOption('miguru.garden:little-garden');await page.locator('#profileSave').tap();
   await page.reload();await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
   await openArchive(page);await page.locator('#practiceOpen').tap();await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').tap();await page.locator('#communityReveal').tap();assert.equal(await page.locator('#communityEnglish').textContent(),'flower');await page.locator('#practiceClose').tap();
   await page.locator('#settings').tap();await settingsGroup(page,'content','modManager');
   assert.equal(await page.evaluate(async()=>{const r=await fetch('examples/workshop-garden.json');return r.ok&&(await r.json()).workshop.formatVersion}),1);
   await page.locator('#modFile').setInputFiles('examples/workshop-garden.json');await page.locator('#modList [data-pack="miguru.workshop-garden"]').waitFor();
   assert.equal(await page.locator('#modList [data-pack="miguru.workshop-garden"]').getAttribute('data-active'),'true');
   await page.locator('#modList [data-pack="miguru.example"] .mod-toggle').tap();assert.equal(await page.locator('#modList [data-pack="miguru.workshop-garden"]').getAttribute('data-active'),'false');
   await page.locator('#modList [data-pack="miguru.example"] .mod-toggle').tap();await page.locator('#settingsClose').tap();await page.reload();
   await page.locator('#settings').tap();await settingsGroup(page,'content','modManager');assert.equal(await page.locator('#modList [data-pack="miguru.workshop-garden"]').getAttribute('data-active'),'true');await page.locator('#settingsClose').tap();
   await ctx.setOffline(false);
   assert.deepEqual(errors,[]);await ctx.close();console.log('Mobile subpath install manifest, complete cache, offline navigation, study, treasure persistence and touch checks passed');
 }finally{await browser?.close();server.kill();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
