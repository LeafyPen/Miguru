// Isolated QA-only preview: inject a draft into a fresh browser context.
 // Never change the release registry or allow URL flags to activate a draft.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),assert=require('node:assert/strict');
async function settingsPage(page,id){if(!await page.locator('#settingsPage-'+id).isVisible()){if(await page.locator('#settingsBack').isVisible())await page.locator('#settingsBack').click();await page.locator('#settingsMenu-'+id).click()}}
async function settingsGroup(page,id,group){await settingsPage(page,id);const detail=page.locator('#'+group);if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click()}

(async()=>{
 const base='http://127.0.0.1:8767/';
 const server=spawn('python3',['-m','http.server','8767','--bind','127.0.0.1'],{stdio:'ignore'});
 let browser;
 try{
  let ready=false;
  for(let i=0;i<50;i++){try{if((await fetch(base,{method:'HEAD'})).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}
  assert.ok(ready,'Preview test server started');
  const {JA_UI_DRAFT}=await import('../locales/ja-draft.js');
  const source=fs.readFileSync('locale-runtime.js','utf8');
  const preview=source.replace('const RELEASE_UI_DICTIONARIES=Object.freeze({});','const RELEASE_UI_DICTIONARIES=Object.freeze({ja:'+JSON.stringify(JA_UI_DRAFT)+'});').replace('approved=RELEASE_LANGUAGE_AVAILABILITY','approved={interface:["en","ja"],explanations:["en"]}');
  assert.notEqual(preview,source);
  browser=await chromium.launch({headless:true});
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block',reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await context.route('**/locale-runtime.js?*',route=>route.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body:preview}));
   await page.addInitScript(()=>{if(!localStorage.getItem('miguru-language-preferences-v1'))localStorage.setItem('miguru-language-preferences-v1',JSON.stringify({interface:'ja',explanations:'en'}))});
   await page.goto(base+'?test=1');await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('lang'),'ja');assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
   assert.equal(await page.locator('#settings').textContent(),'設定');assert.equal(await page.locator('#companionHeading').textContent(),'Miguru');assert.equal(await page.locator('#feedLabel').textContent(),'勉強してMiguruにごはんをあげる');
   const fit=async(label,selector)=>{const overflow=await page.locator(selector).evaluate(e=>e.scrollWidth>e.clientWidth+2);assert.ok(!overflow,label+' horizontal overflow at '+width)};
   await fit('Home','html');
   const screenshots=['settings','profileOpen','openNotebook','practiceOpen','statisticsOpen','friendOpen','shopOpen'];
   for(const id of screenshots){
    if(id==='practiceOpen'&&await page.locator('#archivedActivities').getAttribute('open')===null)await page.locator('#archivedActivities > summary').click();
    await page.locator('#'+id).click();
    const dialog=page.locator('dialog[open]');await dialog.waitFor({state:'visible'});
    await fit(id,'dialog[open]');assert.ok((await dialog.locator('header h2').textContent()).trim());
    if(id==='settings'){
     await settingsGroup(page,'language','languagePanel');
     assert.equal(await page.locator('#interfaceLanguage').inputValue(),'ja');assert.equal(await page.locator('#explanationLanguage').inputValue(),'en');
     assert.deepEqual(await page.locator('#explanationLanguage option').evaluateAll(es=>es.map(e=>e.value)),['match','en']);
     await fit('Language panel','dialog[open]');
     assert.match(await page.locator('#themeSummary').textContent(),/ライト/);
     assert.equal(await page.locator('#styleChoices [data-style=manga]').textContent(),'マンガ');
     await settingsGroup(page,'content','modManager');
     assert.match(await page.locator('#modCount').textContent(),/インストール済み/);
     await page.locator('#modFile').setInputFiles('examples/moon-garden.json');
     const mod=page.locator('#modList [data-pack="miguru.example"]');
     await mod.waitFor();
     assert.equal(await mod.locator('.mod-availability').textContent(),'有効');
     assert.equal(await mod.locator('.mod-toggle').textContent(),'無効にする');
     await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').check();
     assert.equal(await mod.locator('.mod-availability').textContent(),'セーフモード');
     await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').uncheck();
     const confirmation=page.waitForEvent('dialog').then(async d=>{assert.match(d.message(),/進捗は変わりません/);await d.accept()});
     await Promise.all([confirmation,mod.locator('.mod-remove').click()]);
     await mod.waitFor({state:'detached'});
     const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
     await settingsPage(page,'device');if(!await page.locator('#settingsPage-device details').evaluate(e=>e.open))await page.locator('#settingsPage-device details > summary').click();await page.locator('#importSave').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
     await page.waitForFunction(()=>document.getElementById('saveHistoryStatus').textContent.includes('無効なセーブデータ'));
     assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile),before);
     if(await page.locator('#mobileInstallPanel').count()&&!(await page.locator('#mobileInstallPanel').getAttribute('hidden')!==null))assert.match(await page.locator('#mobileInstallHelp').textContent(),/インストール/);
     await fit('Mod manager','dialog[open]');
    }
    if(id==='openNotebook'){
     await page.locator('#notebookShowAll').click();
     await page.locator('#hiraTab').click();
     assert.match(await page.locator('#kanaSummary').textContent(),/習得済み 0\/104/);
     await page.locator('#poolEdit').click();
     assert.match(await page.locator('#poolCount').textContent(),/全208項目/);
     assert.match(await page.locator('#kanaGrid [data-kana="あ"]').getAttribute('aria-label'),/選択済み/);
     await page.locator('#poolCancel').click();
     await page.locator('#kataTab').click();
     assert.match(await page.locator('#kanaSummary').textContent(),/習得済み/);
     await page.locator('#personalTab').click();
     assert.match(await page.locator('#personalCount').textContent(),/単語/);
     await page.locator('#personalAdd').click();assert.equal(await page.locator('#personalFormTitle').textContent(),"単語を追加");
     await page.locator('#personalCancel').click();await page.locator('#kanjiTab').click();assert.match(await page.locator('#kanjiSummary').textContent(),/練習済み/);
     assert.match(await page.locator('#kanjiGroup option').first().textContent(),/数字/);
     assert.match(await page.locator('#kanjiList .kanji-entry').first().textContent(),/音読み/);
     await page.locator('#grammarTab').click();assert.match(await page.locator('#grammarSummary').textContent(),/レッスン/);await fit('Grammar notebook','dialog[open]');
    }
    if(id==='friendOpen'){
     assert.equal(await page.locator('#friendTitle').textContent(),'Miguruとの出会い');
     assert.equal(await page.locator('#friendMilestones .friend-milestone').count(),5);
     assert.match(await page.locator('#friendMilestones').textContent(),/親友/);
     await fit('Friendship','dialog[open]');
    }
    if(id==='statisticsOpen'){
     assert.match(await page.locator('#weeklyNote').textContent(),/完了した通常のクイズ/);
     assert.match(await page.locator('#journeyHistoryNote').textContent(),/記録開始日/);
     assert.equal(await page.locator('#weeklyCalendar .journey-day').count(),7);
     assert.match(await page.locator('#weeklyCalendar .journey-day').last().getAttribute('aria-label'),/完了したクイズ/);
     assert.match(await page.locator('#journeyCalendar .journey-day').last().getAttribute('title'),/記録されたクイズ/);
    }
    if(id==='profileOpen'){
     const savedProfile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
     const before=await savedProfile();
     await page.locator('#profileEdit').click();
     await page.locator('#profilePersonality').selectOption('core:tsundere');
     assert.equal(await page.locator('#profilePersonality option:checked').textContent(),'ツンデレ');
     assert.match(await page.locator('#personalityDescription').textContent(),/意地っ張り/);
     await page.locator('[data-i18n="profile.traits"]').click();
     const slider=page.locator('#profileTraits input[data-trait=stubbornness]');
     assert.equal(await slider.getAttribute('aria-label'),'意地っ張り');
     await slider.fill('91');
     assert.equal(await page.locator('#profilePersonality').inputValue(),'core:custom');
     assert.match(await page.locator('#profileTraits > div:has(input[data-trait=stubbornness]) > small').textContent(),/91\/100/);
     assert.deepEqual(await savedProfile(),before);
     await fit('Personality draft','dialog[open]');
    }
    if(id==='shopOpen'){
     assert.equal(await page.locator('#shopItems [data-item=chest] strong').textContent(),'宝箱');
     assert.match(await page.locator('.chest-note').textContent(),/重複なし/);
     assert.equal(await page.locator('#equipmentSlots strong').first().textContent(),'空き');
     const rewards=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards);
     const before=await rewards();
     await page.locator('#shopItems [data-item=chest] button').click();
     assert.equal(await page.locator('#revealHeading').textContent(),'宝物が待っています！');
     assert.equal(await page.locator('#revealChest').getAttribute('aria-label'),"ミステリー宝箱を開ける");
     assert.equal(await page.locator('#chestPrompt').textContent(),'宝箱をタップして開けましょう！');
     const sealed=await rewards();assert.equal(sealed.balance,before.balance-60);assert.equal(sealed.pendingReveal.opened,false);
     await page.locator('#chestOpen').click();
     assert.equal(await page.locator('#revealHeading').textContent(),'新しいアイテムを発見！');
     assert.match(await page.locator('#revealStatus').textContent(),/コレクションに追加しました/);
     await page.locator('#revealContinue').click();
     const finished=await rewards();assert.equal(finished.balance,before.balance-60);assert.equal(finished.owned.length,before.owned.length+1);assert.equal(finished.pendingReveal,null);
     await fit('Shop collection','dialog[open]');
    }
    if(id==='practiceOpen'){
     await page.locator('#studioShowAll').click();await page.locator('#challengeWords').click();
     assert.equal(await page.locator('#challengeStatus').textContent(),'音声を聞いてから英語の意味を選びましょう。');
     await page.locator('#challengeReveal').click();assert.equal(await page.locator('#challengeFeedback').textContent(),'文字を表示しました（採点なし）。');
     await page.locator('#challengeBack').click();await page.locator('#conversationStart').click();
     assert.equal(await page.locator('#conversationHint').textContent(),'読み方と意味を表示');
     await page.locator('#conversationHint').click();assert.equal(await page.locator('#conversationHint').textContent(),'読み方と意味を隠す');
     assert.ok(await page.locator('#conversationChoices button').count()>1);
     const choice=page.locator('#conversationChoices button[data-response="response-0"]');await choice.click();
     assert.equal(await page.locator('#conversationResult').textContent(),'よい返事です！');
     await page.locator('#conversationNext').click();assert.ok(await page.locator('#conversationChoices button').count()>1);
     await page.locator('#conversationBack').click();
    }
    await dialog.locator('header button').click();await dialog.waitFor({state:'hidden'});
   }
   await page.locator('#feed').click();assert.match(await page.locator('#quizCount').textContent(),/新しい|問題/);
   await page.locator('#endPractice').click();
   await page.locator('#settings').click();await settingsGroup(page,'language','languagePanel');
   await page.locator('#interfaceLanguage').selectOption('en');await page.waitForFunction(()=>document.documentElement.lang==='en');await page.locator('#settingsDialog[open]').waitFor();assert.equal(await page.locator('#settingsPage-language').isVisible(),true);assert.equal(await page.locator('#languagePanel').evaluate(e=>e.open),true);assert.equal(await page.locator('#interfaceLanguage').inputValue(),'en');await page.locator('#settingsClose').click();
   assert.equal(await page.locator('#settings').textContent(),'Settings');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-language-preferences-v1')).interface),'en');
   assert.deepEqual(errors,[]);await context.close();console.log('Japanese draft preview and English return: '+width+'px passed');
  }
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
