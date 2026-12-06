// Exercise the actual local preview launcher, not a mocked release registry.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
(async()=>{
 const base='http://127.0.0.1:8768/';
 const server=spawn('python3',['tools/japanese-preview.py','--no-browser'],{stdio:['ignore','pipe','pipe']});
 let logs='',browser;server.stdout.on('data',d=>logs+=d);server.stderr.on('data',d=>logs+=d);
 try{
  let ready=false;
  for(let i=0;i<80;i++){try{const res=await fetch(base);if(res.ok&&(await res.text()).includes('JAPANESE TEST PREVIEW')){ready=true;break}}catch{}if(server.exitCode!==null)break;await new Promise(r=>setTimeout(r,100))}
  assert.ok(ready,'Local preview launcher started: '+logs);
  assert.equal((await fetch(base+'sw.js')).status,404);
  browser=await chromium.launch({headless:true});
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'?test=1');await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.match(await page.title(),/JAPANESE TEST PREVIEW/);assert.ok(await page.locator('#previewNotice').isVisible());
   assert.equal(await page.locator('html').getAttribute('lang'),'en');
   const fit=async label=>assert.ok(await page.locator('dialog[open]').evaluate(e=>e.scrollWidth<=e.clientWidth+2),label+' at '+width);
   async function settings(){await page.locator('#settings').click();if(await page.locator('#languagePanel').getAttribute('open')===null)await page.locator('#languagePanel > summary').click()}
   async function switchLanguage(id,value){await Promise.all([page.waitForNavigation(),page.locator('#'+id).selectOption(value)]);await page.locator('#appearanceChoices button').first().waitFor({state:'attached'})}
   const savedProfile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id);
   const id=await savedProfile();
   await page.locator('#studyFocusSelect').selectOption('all');assert.equal(await page.locator('#studyFocusSelect').inputValue(),'all');
   await settings();assert.deepEqual(await page.locator('#explanationLanguage option').evaluateAll(es=>es.map(e=>e.value)),['match','en','ja']);
   await switchLanguage('explanationLanguage','ja');assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('#english').getAttribute('lang'),'ja');assert.equal(await savedProfile(),id);
   await page.locator('#dailyWordOpen').click();await page.locator('#dailyWordReveal').click();assert.equal(await page.locator('#dailyWordMeaning').getAttribute('lang'),'ja');assert.equal(await page.locator('#dailyWordTranslation').getAttribute('lang'),'ja');await fit('Daily words');await page.locator('#dailyWordClose').click();
   await page.locator('#studyNotebookOpen').click();if(await page.locator('#notebookShowAll').isVisible())await page.locator('#notebookShowAll').click();await page.locator('#kanjiTab').click();assert.equal(await page.locator('#kanjiList .kanji-entry p').first().getAttribute('lang'),'ja');
   await page.locator('#grammarTab').click();assert.equal(await page.locator('#grammarExplanation').getAttribute('lang'),'ja');await page.locator('#grammarStart').click();assert.equal(await page.locator('#grammarTarget').getAttribute('lang'),'ja');await page.locator('#grammarChoices button[data-choice="は"]').click();assert.match(await page.locator('#grammarFeedback').textContent(),/Correct/);assert.equal(await page.locator('#grammarFeedback span').getAttribute('lang'),'ja');await fit('Grammar');await page.locator('#closeNotebook').click();
   await page.locator('#practiceOpen').click();if(await page.locator('#studioShowAll').isVisible())await page.locator('#studioShowAll').click();await page.locator('#challengeWords').click();assert.equal(await page.locator('#challengeChoices button[lang=ja]').count(),4);assert.equal(await page.locator('#challengeChoices button:enabled').count(),0);await page.locator('#challengeReveal').click();assert.equal(await page.locator('#challengeMeaning').getAttribute('lang'),'ja');await fit('Listening');await page.locator('#challengeBack').click();
   await page.locator('#conversationStart').click();await page.locator('#conversationHint').click();assert.equal(await page.locator('#conversationMeaning').getAttribute('lang'),'ja');await page.locator('#conversationChoices [data-response="response-0"]').click();assert.equal(await page.locator('#conversationExplanation').getAttribute('lang'),'ja');await fit('Conversation');await page.locator('#practiceClose').click();
   await settings();await switchLanguage('interfaceLanguage','ja');assert.equal(await page.locator('html').getAttribute('lang'),'ja');assert.equal(await page.locator('#english').getAttribute('lang'),'ja');
   await settings();await switchLanguage('explanationLanguage','en');assert.equal(await page.locator('html').getAttribute('lang'),'ja');assert.equal(await page.locator('#english').getAttribute('lang'),'en');
   await settings();await switchLanguage('explanationLanguage','match');assert.equal(await page.locator('#english').getAttribute('lang'),'ja');
   await settings();await switchLanguage('interfaceLanguage','en');assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('#english').getAttribute('lang'),'en');assert.equal(await savedProfile(),id);
   assert.equal(await page.evaluate(async()=>navigator.serviceWorker?(await navigator.serviceWorker.getRegistrations()).length:0),0);
   assert.deepEqual(errors,[]);await context.close();console.log('Local immersion preview '+width+'px: mixed languages, explanations, grading, identity and isolation passed');
  }
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
