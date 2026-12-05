// Run from repo root with Playwright installed: node tests/browser.cjs
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
(async()=>{
 const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
 let browser;
 try{
  for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8765/')).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  browser=await chromium.launch({headless:true});
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8765/?test=1');
   await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.match(await page.locator('header small').first().textContent(),/v0\.9\.25/);
   assert.equal(await page.locator('#petArt').evaluate(img=>img.complete&&img.naturalWidth>0),true);
   const fit=async label=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' viewport overflow '+width);
   await fit('home');
   const dailyProgress=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('miguru-v1'));return {learning:s.learning,wordLearning:s.wordLearning,rewards:s.rewards,friendship:s.friendship,statistics:s.statistics,milestones:s.milestones}});
   const beforeDaily=await dailyProgress();
   await page.locator('#dailyWordOpen').click();
   const dailyWritten=await page.locator('#dailyWordWritten').textContent(),dailyDate=await page.locator('#dailyWordDate').textContent();
   assert.ok(dailyWritten);assert.match(dailyDate,/^\d{4}-\d{2}-\d{2}$/);
   assert.equal(await page.locator('#dailyWordAnswer').isVisible(),false);
   await page.locator('#dailyWordReveal').click();assert.ok(await page.locator('#dailyWordMeaning').textContent());assert.ok(await page.locator('#dailyWordExampleReading').textContent());
   assert.equal(await page.locator('#dailyWordReveal').getAttribute('aria-expanded'),'true');
   await fit('word of the day');
   assert.deepEqual(await dailyProgress(),beforeDaily);
   await page.locator('#dailyWordSave').click();assert.match(await page.locator('#dailyWordSaveStatus').textContent(),/Saved/);await page.locator('#dailyWordSave').click();assert.match(await page.locator('#dailyWordSaveStatus').textContent(),/already/);await page.locator('#dailyWordClose').click();
   await page.locator('#openNotebook').click();await page.locator('#personalTab').click();
   assert.equal(await page.locator('#personalList .personal-word-row').count(),1);
   await page.locator('#personalAdd').click();await page.locator('#personalWritten').fill('試験');await page.locator('#personalReading').fill('しけん');await page.locator('#personalMeaning').fill('exam');await page.locator('#personalSave').click();
   assert.equal(await page.locator('#personalList .personal-word-row').count(),2);
   await page.locator('#personalSearch').fill('exam');assert.equal(await page.locator('#personalList .personal-word-row').count(),1);await page.locator('#personalSearch').fill('');
   await page.locator('#personalReview').click();assert.equal(await page.locator('#personalAnswer').isVisible(),false);await page.locator('#personalReveal').click();await page.locator('#personalRemembered').click();await page.locator('#personalReveal').click();await page.locator('#personalAgain').click();
   assert.match(await page.locator('#personalStatus').textContent(),/Review complete/);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await fit('personal notebook');
   await page.locator('#kanjiTab').click();assert.equal(await page.locator('#kanjiList .kanji-entry').count(),6);assert.match(await page.locator('#kanjiSummary').textContent(),/1 \/ 4 groups unlocked/);
   await page.locator('#kanjiGroup').selectOption('1');assert.equal(await page.locator('#kanjiReview').isDisabled(),true);await page.locator('#kanjiGroup').selectOption('0');
   await page.locator('#kanjiReview').click();assert.equal(await page.locator('#kanjiPrompt').textContent(),'一');
   await page.locator('#kanjiChoices button').filter({hasText:/^one$/}).click();assert.match(await page.locator('#kanjiFeedback').textContent(),/Correct/);await page.locator('#kanjiNext').click();assert.equal(await page.locator('#kanjiPrompt').textContent(),'一つ');
   await page.locator('#kanjiChoices button').filter({hasText:/^ひとつ$/}).click();assert.match(await page.locator('#kanjiFeedback').textContent(),/Correct/);await page.locator('#kanjiBack').click();assert.match(await page.locator('#kanjiSummary').textContent(),/1 \/ 24 meaning/);
   await fit('kanji notebook');
   await page.locator('#grammarTab').click();assert.match(await page.locator('#grammarSummary').textContent(),/0 \/ 6 lessons/);
   await page.locator('#grammarLesson').selectOption('1');assert.equal(await page.locator('#grammarStart').isDisabled(),true);await page.locator('#grammarLesson').selectOption('0');
   await page.locator('#grammarStart').click();await page.locator('#grammarChoices button').filter({hasText:/^は$/}).click();assert.match(await page.locator('#grammarFeedback').textContent(),/Correct/);await page.locator('#grammarNext').click();
   await page.locator('#grammarChoices button').filter({hasText:/^です$/}).click();await page.locator('#grammarNext').click();
   assert.equal(await page.locator('#grammarCheck').isDisabled(),true);
   for(const tile of ['これは','猫'])await page.locator('#grammarChoices button').filter({hasText:new RegExp('^'+tile+'
   assert.deepEqual(await dailyProgress(),beforeDaily);
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.locator('#dailyWordOpen').click();assert.equal(await page.locator('#dailyWordWritten').textContent(),dailyWritten);assert.equal(await page.locator('#dailyWordAnswer').isVisible(),false);await page.locator('#dailyWordClose').click();
   await page.locator('#openNotebook').click();await page.locator('#personalTab').click();assert.equal(await page.locator('#personalList .personal-word-row').count(),2);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#kanjiTab').click();assert.match(await page.locator('#kanjiSummary').textContent(),/1 \/ 24 meaning/);await page.locator('#grammarTab').click();assert.match(await page.locator('#grammarSummary').textContent(),/1 \/ 6 lessons/);await page.locator('#personalTab').click();
   const personalExam=page.locator('#personalList .personal-word-row').filter({hasText:'試験'});await personalExam.getByRole('button',{name:'Edit',exact:true}).click();await page.locator('#personalNote').fill('Exam practice');await page.locator('#personalSave').click();assert.match(await personalExam.textContent(),/Exam practice/);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#closeNotebook').click();

   
   await page.locator('#settings').click();
   assert.equal(await page.locator('#modManager').evaluate(e=>e.open),false);
   assert.equal(await page.locator('#modStorePreview').isVisible(),false);
   assert.equal(await page.locator('#prefs > details').first().getAttribute('id'),'themeStudio');
   const ordering=await page.locator('#prefs > details').evaluateAll(es=>es.map(e=>e.querySelector('summary strong')?.textContent));
   assert.ok(ordering.indexOf('Custom content & mods')>ordering.indexOf('Japanese learning'));
   const libraryBefore=await page.evaluate(()=>localStorage.getItem('miguru-mods-v1'));
   await page.locator('#modManager > summary').click();
   assert.match(await page.locator('#modManager .edition-status').textContent(),/Development access/);
   await page.locator('#modStorePreview > summary').click();
   assert.match(await page.locator('#modStorePreview').textContent(),/Free community creations with purchased, active Full access/);
   assert.match(await page.locator('#modStorePreview').textContent(),/purchased separately through Steam/);
   await page.locator('#editionAbout > summary').click();
   assert.match(await page.locator('#editionAbout').textContent(),/Pricing is not set/);
   assert.equal(await page.locator('#modStorePreview button,#modStorePreview input,#modStorePreview a').count(),0);
   assert.equal(await page.locator('#modFile').isEnabled(),true);
   assert.equal(await page.evaluate(()=>localStorage.getItem('miguru-mods-v1')),libraryBefore);
   await fit('custom content');
   await page.locator('#modStorePreview > summary').click();
   await page.locator('#modManager > summary').click();
   await page.locator('#settingsClose').click();

   await page.locator('#feed').click();
   for(let i=0;i<5;i++){
     const ready=page.locator('#quizActions button',{hasText:'Ready'});
     if(await ready.isVisible())await ready.click();
     const first=page.locator('#quiz .quiz-option').first();
     if(await first.isVisible()){await first.focus();await page.keyboard.press('1')}
     else if(await page.locator('#quiz input').isVisible()){await page.locator('#quiz input').fill('a');await page.locator('#quiz form button').click()}
     else throw Error('No answer control');
     await page.locator('#quizFeedback').waitFor({state:'visible'});
     await page.locator('#quizActions button').last().click();
   }
   await page.locator('#quizActions button',{hasText:'Done'}).click();
   await page.locator('#practiceOpen').click();await page.locator('#practiceModes button').first().click();
   const pad=await page.locator('#writingCanvas').boundingBox();assert.ok(pad);
   await page.mouse.move(pad.x+pad.width*.3,pad.y+pad.height*.3);await page.mouse.down();await page.mouse.move(pad.x+pad.width*.6,pad.y+pad.height*.6,{steps:5});await page.mouse.up();
   await page.locator('#practiceActions button',{hasText:'Done drawing'}).click();assert.match(await page.locator('#practiceFeedback').textContent(),/Compare/);
   await page.locator('#practiceClose').click();
   await page.locator('#shopOpen').click();await page.locator('#shopItems [data-item=chest] button').click();assert.equal(await page.locator('#revealDetails').isVisible(),false);
   await page.locator('#chestOpen').click();await page.locator('#revealEquip').click();assert.match(await page.locator('#collectionCount').textContent(),/1 \/ 20/);await page.locator('#shopClose').click();
   await page.locator('#statisticsOpen').click();assert.equal(await page.locator('#journeyCalendar .journey-day').count(),14);await page.locator('#statisticsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#equippedItem').isVisible(),true);await fit('restored home');
   await page.locator('#focusOpen').click();await page.locator('#focusWork').fill('5');await page.locator('#focusStart').click();
   assert.equal(await page.locator('#focusActive').isVisible(),true);await page.locator('#focusClose').click();
   await page.reload();await page.locator('#focusMini').waitFor({state:'visible'});
   await page.locator('#focusMiniOpen').click();assert.match(await page.locator('#focusTime').textContent(),/^([45]):[0-5][0-9]$/);
   await page.locator('#focusEnd').click();await page.locator('#focusQuiet').click();assert.equal(await page.locator('#focusTime').textContent(),'∞');
   await page.locator('#focusEnd').click();await page.locator('#focusClose').click();await fit('focus complete');
   const originalProfile=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
   await page.locator('#profileOpen').click();await page.locator('#profileName').fill('Hoshi');
   await page.locator('#profileGender').selectOption('custom');await page.locator('#profileGenderCustom').fill('Star spirit');
   await page.locator('#profilePronouns').selectOption('they/them');
   await page.locator('#profilePersonality').selectOption('core:tsundere');
   await page.locator('#personalityPreview').click();assert.match(await page.locator('#personalitySample').textContent(),/ · /);
   await page.getByText('Customise twelve traits',{exact:true}).click();
   await page.locator('#profileTraits input[data-trait=stubbornness]').fill('91');
   assert.equal(await page.locator('#profilePersonality').inputValue(),'core:custom');
   await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Hoshi');
   await page.locator('#profileOpen').click();await page.locator('#profileName').fill('Discard this');await page.locator('#profileCancel').click();
   await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileName').inputValue(),'Hoshi');
   assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));
   assert.equal(await page.locator('#profileAccessory .form-accessory').count(),1);
   await page.locator('#profileClose').click();await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Hoshi');await fit('profile saved');
   await page.locator('#settings').click();await page.getByText('Theme Studio',{exact:true}).click();
   const theme=async id=>{await page.locator('#themeChoices button[data-palette="'+id+'"]').click();await page.waitForFunction(id=>document.documentElement.dataset.theme===id,id)};
   for(const id of (width===390?['core:light','core:sakura','core:matcha','core:ocean','core:lavender','core:night-sky','core:peach','core:dark']:['core:dark'])){
    await theme(id);
    const ratio=await page.evaluate(()=>{const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);const lum=s=>rgb(s).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const e=document.querySelector('#themeStudio .theme-example'),fg=lum(getComputedStyle(e).color),bg=lum(getComputedStyle(e).backgroundColor);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)});
    assert.ok(ratio>=4.5,'Actual theme preview text contrast '+id+' '+ratio);
   }
   await page.locator('#styleChoices button[data-style=retro]').click();assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');
   await page.emulateMedia({colorScheme:'dark'});await page.locator('#themeChoices button[data-palette=system]').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:dark');
   await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
   await theme('core:dark');await page.locator('#settingsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'core:dark');assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');await fit('dark retro');
   await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileDialog').evaluate(el=>getComputedStyle(el).color),'rgb(241, 244, 251)');await page.locator('#profileClose').click();
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();await page.getByText('Custom content & mods',{exact:true}).click();
    const upload=async obj=>{await page.locator('#modFile').setInputFiles({name:'theme.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    await upload({...pack,script:'bad'});assert.match(await page.locator('#modStatus').textContent(),/rejected/);
    await upload(pack);await page.locator('#modList .mod-entry').waitFor();
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('miguru.example:moon-garden');
    await page.locator('#modSafeMode').check();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.example:moon-garden');
    await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    page.once('dialog',d=>d.accept());await page.locator('#modList .mod-remove').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('core:dark');
    const cosmetics=JSON.parse(require('node:fs').readFileSync('examples/star-sprout.json','utf8'));
    await upload(cosmetics);await page.locator('#modList [data-pack="miguru.sprout"]').waitFor();
    const appearance=page.locator('details').filter({has:page.locator('#appearanceChoices')});if(!await appearance.evaluate(e=>e.open))await appearance.locator('summary').click();
    await page.locator('#appearanceChoices [data-form="miguru.sprout:sprout"]').click();
    await page.locator('#cosmeticChoices select[data-slot=head]').selectOption('miguru.sprout:star-pin');
    await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44&&document.querySelector('#equippedItem .mod-accessory img')?.naturalWidth===17);
    const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id);
    await page.locator('#modSafeMode').check();assert.equal(await page.locator('#petArt').getAttribute('src'),'assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).appearance),'miguru.sprout:sprout');
    await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));await page.locator('#profileClose').click();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id),id);await fit('custom appearance');
    await page.locator('#settings').click();await page.getByText('Custom content & mods',{exact:true}).click();
    page.once('dialog',d=>d.accept());await page.locator('#modList [data-pack="miguru.sprout"] .mod-remove').click();await page.waitForFunction(()=>document.querySelector('#petArt').getAttribute('src')==='assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).cosmetics.head),'miguru.sprout:star-pin');
    await upload(cosmetics);await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();
   }
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/starlight-friend.json','utf8'));
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/starlight-friend.json');await page.locator('#modList [data-pack="miguru.starlight"]').waitFor();
    await page.locator('#settingsClose').click();
    const chooseBehavior=async(person,dialogue)=>{await page.locator('#profileOpen').click();await page.locator('#profilePersonality').selectOption(person);await page.locator('#profileDialogue').selectOption(dialogue)};
    await chooseBehavior('miguru.starlight:dreamer','miguru.starlight:stargazer');
    await page.locator('#profilePreviewEvent').selectOption('chatter');await page.locator('#personalityPreview').click();
    const preview=await page.locator('#personalitySample').textContent();assert.ok(pack.dialogues[0].events.chatter.some(l=>l.join(' · ')===preview));
    await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
    await page.evaluate(()=>{const savedRandom=Math.random;try{Math.random=()=>0;document.querySelector('#pet').click()}finally{Math.random=savedRandom}});
    const reaction=await page.locator('#petReactions .pet-reaction').last().textContent();assert.ok(pack.dialogues[0].events.pet.some(l=>reaction.includes(l[0])),'Live petting reaction uses installed dialogue');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#profilePersonality').inputValue(),'miguru.starlight:dreamer');assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();assert.match(await page.locator('#dialogueDescription').textContent(),/Unavailable pack/);
    assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileSave').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profilePreviewEvent').selectOption('encourage');await page.locator('#personalityPreview').click();
    assert.equal(await page.locator('#personalitySample').textContent(),pack.dialogues[0].events.encourage[0].join(' · '));
    await page.locator('#profilePersonality').selectOption('core:custom');await page.locator('#profileDialogue').selectOption('core:default');
    const traits=page.locator('#profileTraits');if(!await traits.isVisible())await page.getByText('Customise twelve traits',{exact:true}).click();
    for(const [key,value] of Object.entries(before.traits))await page.locator('#profileTraits input[data-trait="'+key+'"]').fill(String(value));
    await page.locator('#profileSave').click();await fit('behavior mod profile');
   }
   if(width===390){
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/soft-sparkle.json');await page.locator('#modList [data-pack="miguru.sparkle"]').waitFor();
    await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#soundPack').selectOption('miguru.sparkle:soft-chimes');await page.locator('#animationPack').selectOption('miguru.sparkle:soft-bounce');await page.locator('#profileSave').click();
    await page.emulateMedia({reducedMotion:'no-preference'});
    const motion=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let captured;try{pet.animate=(frames,opts)=>{captured={frames,opts};return original.call(pet,frames,opts)};pet.click();return captured}finally{pet.animate=original}});
    assert.equal(motion.opts.duration,460);assert.equal(motion.frames[1].scale,'1.12 0.92');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#soundPack').inputValue(),'miguru.sparkle:soft-chimes');assert.equal(await page.locator('#animationPack').inputValue(),'miguru.sparkle:soft-bounce');await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.sparkle"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#animationPack option:checked').textContent(),'Unavailable (preserved)');await page.locator('#profileClose').click();
    await page.emulateMedia({reducedMotion:'reduce'});
    const suppressed=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let calls=0;try{pet.animate=()=>{calls++;return {cancel(){}}};pet.click();return calls}finally{pet.animate=original}});
    assert.equal(suppressed,0);await page.emulateMedia({reducedMotion:'no-preference'});
   }
   if(width===390){
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/garden-study.json');await page.locator('#modList [data-pack="miguru.garden"]').waitFor();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#roomPack').selectOption('miguru.garden:little-garden');await page.locator('#profileSave').click();
    await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    assert.equal(await page.locator('#roomDecor').isVisible(),true);
    const roomBox=await page.locator('#roomDecor').boundingBox(),petBox=await page.locator('#pet').boundingBox();
    assert.ok(roomBox.width>0&&roomBox.y<petBox.y+petBox.height&&roomBox.y+roomBox.height>petBox.y,'Room scene overlaps companion row');
    const snapshot=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('miguru-v1'));return {learning:s.learning,wordLearning:s.wordLearning,rewards:s.rewards,friendship:s.friendship,statistics:s.statistics,milestones:s.milestones}});
    const before=await snapshot();await page.locator('#practiceOpen').click();await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').click();
    assert.equal(await page.locator('#communityJapanese').textContent(),'花');assert.equal(await page.locator('#communityAnswer').isVisible(),false);
    await page.locator('#communityReveal').click();assert.equal(await page.locator('#communityEnglish').textContent(),'flower');
    for(let i=0;i<8;i++){if(i>0)await page.locator('#communityReveal').click();await page.locator('#communityNext').click()}
    assert.equal(await page.locator('#communityCount').textContent(),'Deck complete');assert.deepEqual(await snapshot(),before);await page.locator('#practiceClose').click();
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modSafeMode').check();await page.locator('#settingsClose').click();assert.equal(await page.locator('#roomDecor').isVisible(),false);
    await page.locator('#practiceOpen').click();assert.equal(await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').count(),0);await page.locator('#practiceClose').click();
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#roomPack').inputValue(),'miguru.garden:little-garden');assert.match(await page.locator('#roomPack option:checked').textContent(),/Unavailable/);await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();await page.locator('#modSafeMode').uncheck();await page.locator('#settingsClose').click();await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);await fit('community room');
   }
   if(width===390){
    const fs=require('node:fs'),pack=JSON.parse(fs.readFileSync('examples/workshop-garden.json','utf8')),dependency=JSON.parse(fs.readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    const upload=async obj=>{await page.locator('#modFile').setInputFiles({name:'pack.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    const row=page.locator('#modList [data-pack="miguru.workshop-garden"]'),required=page.locator('#modList [data-pack="miguru.example"]');
    await upload(pack);await row.waitFor();assert.equal(await row.getAttribute('data-active'),'false');assert.match(await row.locator('.mod-availability').textContent(),/Missing or incompatible/);
    await upload(dependency);await required.waitFor();assert.equal(await row.getAttribute('data-active'),'true');
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('miguru.workshop-garden:moon-garden');
    await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await row.getAttribute('data-active'),'false');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.workshop-garden:moon-garden');
    await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    const download=page.waitForEvent('download');await row.locator('.mod-export').click();const file=await download;assert.equal(file.suggestedFilename(),'miguru.workshop-garden-v1.0.0.json');const exported=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(exported.workshop,pack.workshop);
    const downgrade=page.waitForEvent('dialog').then(async d=>{assert.match(d.message(),/Downgrade/);await d.accept()});
    await Promise.all([downgrade,upload({...dependency,manifest:{...dependency.manifest,version:'0.9.0'}})]);assert.equal(await row.getAttribute('data-active'),'false');
    const upgrade=page.waitForEvent('dialog').then(d=>d.accept());await Promise.all([upgrade,upload(dependency)]);assert.equal(await row.getAttribute('data-active'),'true');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    await page.locator('#settings').click();if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();await theme('core:dark');await page.locator('#settingsClose').click();await fit('portable mod manager');
   }
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
   assert.equal(saved.profile.id,originalProfile.id);assert.equal(saved.profile.createdDay,originalProfile.createdDay);assert.equal(saved.profile.customGender,'Star spirit');assert.equal(saved.profile.personality,'core:custom');assert.equal(saved.profile.traits.stubbornness,91);
   assert.match(saved.profile.id,/^[a-f0-9]{32}$/);assert.equal(saved.profile.ageBasis,'recorded');
   const backup={format:'miguru',version:1,state:{...saved,themePreferences:{version:1,palette:'core:peach',style:'cozy'},profile:{...saved.profile,name:'ルナ',gender:'nonbinary',pronouns:'they/them'}}};
   await page.locator('#settings').click();await page.getByText('Save data',{exact:true}).first().click();
   const confirmImport=page.waitForEvent('dialog').then(async d=>{assert.equal(d.type(),'confirm');await d.accept()});
   await Promise.all([confirmImport,page.locator('#importSave').setInputFiles({name:'profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))})]);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.name==='ルナ');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).personalWords),backup.state.personalWords);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).kanjiProgress),backup.state.kanjiProgress);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).grammarProgress),backup.state.grammarProgress);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name==='ルナ'||document.getElementById('notice').textContent.includes('Import failed'),{},{timeout:8000}).catch(async e=>{throw Error('Import timeout: '+await page.locator('#notice').textContent()+'; browser errors '+errors.join('; '))});
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name),'ルナ',await page.locator('#notice').textContent());
   await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
   assert.equal(restored.themePreferences.palette,'core:dark');assert.equal(restored.themePreferences.style,'retro');assert.equal(restored.profile.id,saved.profile.id);assert.equal(restored.profile.createdDay,saved.profile.createdDay);assert.equal(restored.profile.pronouns,'they/them');assert.equal(restored.rewards.balance,saved.rewards.balance);assert.deepEqual(restored.rewards.owned,saved.rewards.owned);
   if(width===390){
    await page.addInitScript(()=>{if(sessionStorage.getItem('seed-legacy'))return;sessionStorage.setItem('seed-legacy','yes');const s=JSON.parse(localStorage.getItem('miguru-v1'));delete s.profile;s.statistics.started='2026-01-01';localStorage.setItem('miguru-v1',JSON.stringify(s))});
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    const migrated=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
    assert.equal(migrated.profile.ageBasis,'estimated');assert.equal(migrated.profile.createdDay,'2026-01-01');assert.deepEqual(migrated.rewards.owned,saved.rewards.owned);
    await page.addInitScript(()=>{if(sessionStorage.getItem('seed-future'))return;sessionStorage.setItem('seed-future','yes');const s=JSON.parse(localStorage.getItem('miguru-v1'));s.profile={version:2,futureField:'keep'};localStorage.setItem('miguru-v1',JSON.stringify(s))});
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile),{version:2,futureField:'keep'});
   }
   assert.deepEqual(errors,[],'Browser exceptions');await context.close();console.log('Chromium viewport '+width+' passed');
  }
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
)}).click();
   await page.locator('#grammarUndo').click();assert.equal(await page.locator('#grammarBuilt span').count(),1);
   for(const tile of ['猫','です'])await page.locator('#grammarChoices button').filter({hasText:new RegExp('^'+tile+'
   assert.deepEqual(await dailyProgress(),beforeDaily);
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.locator('#dailyWordOpen').click();assert.equal(await page.locator('#dailyWordWritten').textContent(),dailyWritten);assert.equal(await page.locator('#dailyWordAnswer').isVisible(),false);await page.locator('#dailyWordClose').click();
   await page.locator('#openNotebook').click();await page.locator('#personalTab').click();assert.equal(await page.locator('#personalList .personal-word-row').count(),2);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#kanjiTab').click();assert.match(await page.locator('#kanjiSummary').textContent(),/1 \/ 24 meaning/);await page.locator('#personalTab').click();
   const personalExam=page.locator('#personalList .personal-word-row').filter({hasText:'試験'});await personalExam.getByRole('button',{name:'Edit',exact:true}).click();await page.locator('#personalNote').fill('Exam practice');await page.locator('#personalSave').click();assert.match(await personalExam.textContent(),/Exam practice/);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#closeNotebook').click();

   
   await page.locator('#settings').click();
   assert.equal(await page.locator('#modManager').evaluate(e=>e.open),false);
   assert.equal(await page.locator('#modStorePreview').isVisible(),false);
   assert.equal(await page.locator('#prefs > details').first().getAttribute('id'),'themeStudio');
   const ordering=await page.locator('#prefs > details').evaluateAll(es=>es.map(e=>e.querySelector('summary strong')?.textContent));
   assert.ok(ordering.indexOf('Custom content & mods')>ordering.indexOf('Japanese learning'));
   const libraryBefore=await page.evaluate(()=>localStorage.getItem('miguru-mods-v1'));
   await page.locator('#modManager > summary').click();
   assert.match(await page.locator('#modManager .edition-status').textContent(),/Development access/);
   await page.locator('#modStorePreview > summary').click();
   assert.match(await page.locator('#modStorePreview').textContent(),/Free community creations with purchased, active Full access/);
   assert.match(await page.locator('#modStorePreview').textContent(),/purchased separately through Steam/);
   await page.locator('#editionAbout > summary').click();
   assert.match(await page.locator('#editionAbout').textContent(),/Pricing is not set/);
   assert.equal(await page.locator('#modStorePreview button,#modStorePreview input,#modStorePreview a').count(),0);
   assert.equal(await page.locator('#modFile').isEnabled(),true);
   assert.equal(await page.evaluate(()=>localStorage.getItem('miguru-mods-v1')),libraryBefore);
   await fit('custom content');
   await page.locator('#modStorePreview > summary').click();
   await page.locator('#modManager > summary').click();
   await page.locator('#settingsClose').click();

   await page.locator('#feed').click();
   for(let i=0;i<5;i++){
     const ready=page.locator('#quizActions button',{hasText:'Ready'});
     if(await ready.isVisible())await ready.click();
     const first=page.locator('#quiz .quiz-option').first();
     if(await first.isVisible()){await first.focus();await page.keyboard.press('1')}
     else if(await page.locator('#quiz input').isVisible()){await page.locator('#quiz input').fill('a');await page.locator('#quiz form button').click()}
     else throw Error('No answer control');
     await page.locator('#quizFeedback').waitFor({state:'visible'});
     await page.locator('#quizActions button').last().click();
   }
   await page.locator('#quizActions button',{hasText:'Done'}).click();
   await page.locator('#practiceOpen').click();await page.locator('#practiceModes button').first().click();
   const pad=await page.locator('#writingCanvas').boundingBox();assert.ok(pad);
   await page.mouse.move(pad.x+pad.width*.3,pad.y+pad.height*.3);await page.mouse.down();await page.mouse.move(pad.x+pad.width*.6,pad.y+pad.height*.6,{steps:5});await page.mouse.up();
   await page.locator('#practiceActions button',{hasText:'Done drawing'}).click();assert.match(await page.locator('#practiceFeedback').textContent(),/Compare/);
   await page.locator('#practiceClose').click();
   await page.locator('#shopOpen').click();await page.locator('#shopItems [data-item=chest] button').click();assert.equal(await page.locator('#revealDetails').isVisible(),false);
   await page.locator('#chestOpen').click();await page.locator('#revealEquip').click();assert.match(await page.locator('#collectionCount').textContent(),/1 \/ 20/);await page.locator('#shopClose').click();
   await page.locator('#statisticsOpen').click();assert.equal(await page.locator('#journeyCalendar .journey-day').count(),14);await page.locator('#statisticsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#equippedItem').isVisible(),true);await fit('restored home');
   await page.locator('#focusOpen').click();await page.locator('#focusWork').fill('5');await page.locator('#focusStart').click();
   assert.equal(await page.locator('#focusActive').isVisible(),true);await page.locator('#focusClose').click();
   await page.reload();await page.locator('#focusMini').waitFor({state:'visible'});
   await page.locator('#focusMiniOpen').click();assert.match(await page.locator('#focusTime').textContent(),/^([45]):[0-5][0-9]$/);
   await page.locator('#focusEnd').click();await page.locator('#focusQuiet').click();assert.equal(await page.locator('#focusTime').textContent(),'∞');
   await page.locator('#focusEnd').click();await page.locator('#focusClose').click();await fit('focus complete');
   const originalProfile=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
   await page.locator('#profileOpen').click();await page.locator('#profileName').fill('Hoshi');
   await page.locator('#profileGender').selectOption('custom');await page.locator('#profileGenderCustom').fill('Star spirit');
   await page.locator('#profilePronouns').selectOption('they/them');
   await page.locator('#profilePersonality').selectOption('core:tsundere');
   await page.locator('#personalityPreview').click();assert.match(await page.locator('#personalitySample').textContent(),/ · /);
   await page.getByText('Customise twelve traits',{exact:true}).click();
   await page.locator('#profileTraits input[data-trait=stubbornness]').fill('91');
   assert.equal(await page.locator('#profilePersonality').inputValue(),'core:custom');
   await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Hoshi');
   await page.locator('#profileOpen').click();await page.locator('#profileName').fill('Discard this');await page.locator('#profileCancel').click();
   await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileName').inputValue(),'Hoshi');
   assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));
   assert.equal(await page.locator('#profileAccessory .form-accessory').count(),1);
   await page.locator('#profileClose').click();await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Hoshi');await fit('profile saved');
   await page.locator('#settings').click();await page.getByText('Theme Studio',{exact:true}).click();
   const theme=async id=>{await page.locator('#themeChoices button[data-palette="'+id+'"]').click();await page.waitForFunction(id=>document.documentElement.dataset.theme===id,id)};
   for(const id of (width===390?['core:light','core:sakura','core:matcha','core:ocean','core:lavender','core:night-sky','core:peach','core:dark']:['core:dark'])){
    await theme(id);
    const ratio=await page.evaluate(()=>{const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);const lum=s=>rgb(s).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const e=document.querySelector('#themeStudio .theme-example'),fg=lum(getComputedStyle(e).color),bg=lum(getComputedStyle(e).backgroundColor);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)});
    assert.ok(ratio>=4.5,'Actual theme preview text contrast '+id+' '+ratio);
   }
   await page.locator('#styleChoices button[data-style=retro]').click();assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');
   await page.emulateMedia({colorScheme:'dark'});await page.locator('#themeChoices button[data-palette=system]').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:dark');
   await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
   await theme('core:dark');await page.locator('#settingsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'core:dark');assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');await fit('dark retro');
   await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileDialog').evaluate(el=>getComputedStyle(el).color),'rgb(241, 244, 251)');await page.locator('#profileClose').click();
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();await page.getByText('Custom content & mods',{exact:true}).click();
    const upload=async obj=>{await page.locator('#modFile').setInputFiles({name:'theme.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    await upload({...pack,script:'bad'});assert.match(await page.locator('#modStatus').textContent(),/rejected/);
    await upload(pack);await page.locator('#modList .mod-entry').waitFor();
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('miguru.example:moon-garden');
    await page.locator('#modSafeMode').check();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.example:moon-garden');
    await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    page.once('dialog',d=>d.accept());await page.locator('#modList .mod-remove').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('core:dark');
    const cosmetics=JSON.parse(require('node:fs').readFileSync('examples/star-sprout.json','utf8'));
    await upload(cosmetics);await page.locator('#modList [data-pack="miguru.sprout"]').waitFor();
    const appearance=page.locator('details').filter({has:page.locator('#appearanceChoices')});if(!await appearance.evaluate(e=>e.open))await appearance.locator('summary').click();
    await page.locator('#appearanceChoices [data-form="miguru.sprout:sprout"]').click();
    await page.locator('#cosmeticChoices select[data-slot=head]').selectOption('miguru.sprout:star-pin');
    await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44&&document.querySelector('#equippedItem .mod-accessory img')?.naturalWidth===17);
    const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id);
    await page.locator('#modSafeMode').check();assert.equal(await page.locator('#petArt').getAttribute('src'),'assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).appearance),'miguru.sprout:sprout');
    await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));await page.locator('#profileClose').click();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id),id);await fit('custom appearance');
    await page.locator('#settings').click();await page.getByText('Custom content & mods',{exact:true}).click();
    page.once('dialog',d=>d.accept());await page.locator('#modList [data-pack="miguru.sprout"] .mod-remove').click();await page.waitForFunction(()=>document.querySelector('#petArt').getAttribute('src')==='assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).cosmetics.head),'miguru.sprout:star-pin');
    await upload(cosmetics);await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();
   }
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/starlight-friend.json','utf8'));
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/starlight-friend.json');await page.locator('#modList [data-pack="miguru.starlight"]').waitFor();
    await page.locator('#settingsClose').click();
    const chooseBehavior=async(person,dialogue)=>{await page.locator('#profileOpen').click();await page.locator('#profilePersonality').selectOption(person);await page.locator('#profileDialogue').selectOption(dialogue)};
    await chooseBehavior('miguru.starlight:dreamer','miguru.starlight:stargazer');
    await page.locator('#profilePreviewEvent').selectOption('chatter');await page.locator('#personalityPreview').click();
    const preview=await page.locator('#personalitySample').textContent();assert.ok(pack.dialogues[0].events.chatter.some(l=>l.join(' · ')===preview));
    await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
    await page.evaluate(()=>{const savedRandom=Math.random;try{Math.random=()=>0;document.querySelector('#pet').click()}finally{Math.random=savedRandom}});
    const reaction=await page.locator('#petReactions .pet-reaction').last().textContent();assert.ok(pack.dialogues[0].events.pet.some(l=>reaction.includes(l[0])),'Live petting reaction uses installed dialogue');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#profilePersonality').inputValue(),'miguru.starlight:dreamer');assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();assert.match(await page.locator('#dialogueDescription').textContent(),/Unavailable pack/);
    assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileSave').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profilePreviewEvent').selectOption('encourage');await page.locator('#personalityPreview').click();
    assert.equal(await page.locator('#personalitySample').textContent(),pack.dialogues[0].events.encourage[0].join(' · '));
    await page.locator('#profilePersonality').selectOption('core:custom');await page.locator('#profileDialogue').selectOption('core:default');
    const traits=page.locator('#profileTraits');if(!await traits.isVisible())await page.getByText('Customise twelve traits',{exact:true}).click();
    for(const [key,value] of Object.entries(before.traits))await page.locator('#profileTraits input[data-trait="'+key+'"]').fill(String(value));
    await page.locator('#profileSave').click();await fit('behavior mod profile');
   }
   if(width===390){
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/soft-sparkle.json');await page.locator('#modList [data-pack="miguru.sparkle"]').waitFor();
    await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#soundPack').selectOption('miguru.sparkle:soft-chimes');await page.locator('#animationPack').selectOption('miguru.sparkle:soft-bounce');await page.locator('#profileSave').click();
    await page.emulateMedia({reducedMotion:'no-preference'});
    const motion=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let captured;try{pet.animate=(frames,opts)=>{captured={frames,opts};return original.call(pet,frames,opts)};pet.click();return captured}finally{pet.animate=original}});
    assert.equal(motion.opts.duration,460);assert.equal(motion.frames[1].scale,'1.12 0.92');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#soundPack').inputValue(),'miguru.sparkle:soft-chimes');assert.equal(await page.locator('#animationPack').inputValue(),'miguru.sparkle:soft-bounce');await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.sparkle"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#animationPack option:checked').textContent(),'Unavailable (preserved)');await page.locator('#profileClose').click();
    await page.emulateMedia({reducedMotion:'reduce'});
    const suppressed=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let calls=0;try{pet.animate=()=>{calls++;return {cancel(){}}};pet.click();return calls}finally{pet.animate=original}});
    assert.equal(suppressed,0);await page.emulateMedia({reducedMotion:'no-preference'});
   }
   if(width===390){
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/garden-study.json');await page.locator('#modList [data-pack="miguru.garden"]').waitFor();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#roomPack').selectOption('miguru.garden:little-garden');await page.locator('#profileSave').click();
    await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    assert.equal(await page.locator('#roomDecor').isVisible(),true);
    const roomBox=await page.locator('#roomDecor').boundingBox(),petBox=await page.locator('#pet').boundingBox();
    assert.ok(roomBox.width>0&&roomBox.y<petBox.y+petBox.height&&roomBox.y+roomBox.height>petBox.y,'Room scene overlaps companion row');
    const snapshot=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('miguru-v1'));return {learning:s.learning,wordLearning:s.wordLearning,rewards:s.rewards,friendship:s.friendship,statistics:s.statistics,milestones:s.milestones}});
    const before=await snapshot();await page.locator('#practiceOpen').click();await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').click();
    assert.equal(await page.locator('#communityJapanese').textContent(),'花');assert.equal(await page.locator('#communityAnswer').isVisible(),false);
    await page.locator('#communityReveal').click();assert.equal(await page.locator('#communityEnglish').textContent(),'flower');
    for(let i=0;i<8;i++){if(i>0)await page.locator('#communityReveal').click();await page.locator('#communityNext').click()}
    assert.equal(await page.locator('#communityCount').textContent(),'Deck complete');assert.deepEqual(await snapshot(),before);await page.locator('#practiceClose').click();
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modSafeMode').check();await page.locator('#settingsClose').click();assert.equal(await page.locator('#roomDecor').isVisible(),false);
    await page.locator('#practiceOpen').click();assert.equal(await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').count(),0);await page.locator('#practiceClose').click();
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#roomPack').inputValue(),'miguru.garden:little-garden');assert.match(await page.locator('#roomPack option:checked').textContent(),/Unavailable/);await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();await page.locator('#modSafeMode').uncheck();await page.locator('#settingsClose').click();await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);await fit('community room');
   }
   if(width===390){
    const fs=require('node:fs'),pack=JSON.parse(fs.readFileSync('examples/workshop-garden.json','utf8')),dependency=JSON.parse(fs.readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    const upload=async obj=>{await page.locator('#modFile').setInputFiles({name:'pack.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    const row=page.locator('#modList [data-pack="miguru.workshop-garden"]'),required=page.locator('#modList [data-pack="miguru.example"]');
    await upload(pack);await row.waitFor();assert.equal(await row.getAttribute('data-active'),'false');assert.match(await row.locator('.mod-availability').textContent(),/Missing or incompatible/);
    await upload(dependency);await required.waitFor();assert.equal(await row.getAttribute('data-active'),'true');
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('miguru.workshop-garden:moon-garden');
    await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await row.getAttribute('data-active'),'false');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.workshop-garden:moon-garden');
    await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    const download=page.waitForEvent('download');await row.locator('.mod-export').click();const file=await download;assert.equal(file.suggestedFilename(),'miguru.workshop-garden-v1.0.0.json');const exported=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(exported.workshop,pack.workshop);
    const downgrade=page.waitForEvent('dialog').then(async d=>{assert.match(d.message(),/Downgrade/);await d.accept()});
    await Promise.all([downgrade,upload({...dependency,manifest:{...dependency.manifest,version:'0.9.0'}})]);assert.equal(await row.getAttribute('data-active'),'false');
    const upgrade=page.waitForEvent('dialog').then(d=>d.accept());await Promise.all([upgrade,upload(dependency)]);assert.equal(await row.getAttribute('data-active'),'true');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    await page.locator('#settings').click();if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();await theme('core:dark');await page.locator('#settingsClose').click();await fit('portable mod manager');
   }
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
   assert.equal(saved.profile.id,originalProfile.id);assert.equal(saved.profile.createdDay,originalProfile.createdDay);assert.equal(saved.profile.customGender,'Star spirit');assert.equal(saved.profile.personality,'core:custom');assert.equal(saved.profile.traits.stubbornness,91);
   assert.match(saved.profile.id,/^[a-f0-9]{32}$/);assert.equal(saved.profile.ageBasis,'recorded');
   const backup={format:'miguru',version:1,state:{...saved,themePreferences:{version:1,palette:'core:peach',style:'cozy'},profile:{...saved.profile,name:'ルナ',gender:'nonbinary',pronouns:'they/them'}}};
   await page.locator('#settings').click();await page.getByText('Save data',{exact:true}).first().click();
   const confirmImport=page.waitForEvent('dialog').then(async d=>{assert.equal(d.type(),'confirm');await d.accept()});
   await Promise.all([confirmImport,page.locator('#importSave').setInputFiles({name:'profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))})]);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.name==='ルナ');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).personalWords),backup.state.personalWords);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).kanjiProgress),backup.state.kanjiProgress);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name==='ルナ'||document.getElementById('notice').textContent.includes('Import failed'),{},{timeout:8000}).catch(async e=>{throw Error('Import timeout: '+await page.locator('#notice').textContent()+'; browser errors '+errors.join('; '))});
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name),'ルナ',await page.locator('#notice').textContent());
   await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
   assert.equal(restored.themePreferences.palette,'core:dark');assert.equal(restored.themePreferences.style,'retro');assert.equal(restored.profile.id,saved.profile.id);assert.equal(restored.profile.createdDay,saved.profile.createdDay);assert.equal(restored.profile.pronouns,'they/them');assert.equal(restored.rewards.balance,saved.rewards.balance);assert.deepEqual(restored.rewards.owned,saved.rewards.owned);
   if(width===390){
    await page.addInitScript(()=>{if(sessionStorage.getItem('seed-legacy'))return;sessionStorage.setItem('seed-legacy','yes');const s=JSON.parse(localStorage.getItem('miguru-v1'));delete s.profile;s.statistics.started='2026-01-01';localStorage.setItem('miguru-v1',JSON.stringify(s))});
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    const migrated=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
    assert.equal(migrated.profile.ageBasis,'estimated');assert.equal(migrated.profile.createdDay,'2026-01-01');assert.deepEqual(migrated.rewards.owned,saved.rewards.owned);
    await page.addInitScript(()=>{if(sessionStorage.getItem('seed-future'))return;sessionStorage.setItem('seed-future','yes');const s=JSON.parse(localStorage.getItem('miguru-v1'));s.profile={version:2,futureField:'keep'};localStorage.setItem('miguru-v1',JSON.stringify(s))});
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile),{version:2,futureField:'keep'});
   }
   assert.deepEqual(errors,[],'Browser exceptions');await context.close();console.log('Chromium viewport '+width+' passed');
  }
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
)}).click();
   await page.locator('#grammarCheck').click();assert.match(await page.locator('#grammarFeedback').textContent(),/Correct/);await page.locator('#grammarNext').click();
   assert.match(await page.locator('#grammarSummary').textContent(),/1 \/ 6 lessons/);await page.locator('#grammarLesson').selectOption('1');assert.equal(await page.locator('#grammarStart').isEnabled(),true);
   await fit('grammar notebook');await page.locator('#closeNotebook').click();
   assert.deepEqual(await dailyProgress(),beforeDaily);
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.locator('#dailyWordOpen').click();assert.equal(await page.locator('#dailyWordWritten').textContent(),dailyWritten);assert.equal(await page.locator('#dailyWordAnswer').isVisible(),false);await page.locator('#dailyWordClose').click();
   await page.locator('#openNotebook').click();await page.locator('#personalTab').click();assert.equal(await page.locator('#personalList .personal-word-row').count(),2);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#kanjiTab').click();assert.match(await page.locator('#kanjiSummary').textContent(),/1 \/ 24 meaning/);await page.locator('#personalTab').click();
   const personalExam=page.locator('#personalList .personal-word-row').filter({hasText:'試験'});await personalExam.getByRole('button',{name:'Edit',exact:true}).click();await page.locator('#personalNote').fill('Exam practice');await page.locator('#personalSave').click();assert.match(await personalExam.textContent(),/Exam practice/);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#closeNotebook').click();

   
   await page.locator('#settings').click();
   assert.equal(await page.locator('#modManager').evaluate(e=>e.open),false);
   assert.equal(await page.locator('#modStorePreview').isVisible(),false);
   assert.equal(await page.locator('#prefs > details').first().getAttribute('id'),'themeStudio');
   const ordering=await page.locator('#prefs > details').evaluateAll(es=>es.map(e=>e.querySelector('summary strong')?.textContent));
   assert.ok(ordering.indexOf('Custom content & mods')>ordering.indexOf('Japanese learning'));
   const libraryBefore=await page.evaluate(()=>localStorage.getItem('miguru-mods-v1'));
   await page.locator('#modManager > summary').click();
   assert.match(await page.locator('#modManager .edition-status').textContent(),/Development access/);
   await page.locator('#modStorePreview > summary').click();
   assert.match(await page.locator('#modStorePreview').textContent(),/Free community creations with purchased, active Full access/);
   assert.match(await page.locator('#modStorePreview').textContent(),/purchased separately through Steam/);
   await page.locator('#editionAbout > summary').click();
   assert.match(await page.locator('#editionAbout').textContent(),/Pricing is not set/);
   assert.equal(await page.locator('#modStorePreview button,#modStorePreview input,#modStorePreview a').count(),0);
   assert.equal(await page.locator('#modFile').isEnabled(),true);
   assert.equal(await page.evaluate(()=>localStorage.getItem('miguru-mods-v1')),libraryBefore);
   await fit('custom content');
   await page.locator('#modStorePreview > summary').click();
   await page.locator('#modManager > summary').click();
   await page.locator('#settingsClose').click();

   await page.locator('#feed').click();
   for(let i=0;i<5;i++){
     const ready=page.locator('#quizActions button',{hasText:'Ready'});
     if(await ready.isVisible())await ready.click();
     const first=page.locator('#quiz .quiz-option').first();
     if(await first.isVisible()){await first.focus();await page.keyboard.press('1')}
     else if(await page.locator('#quiz input').isVisible()){await page.locator('#quiz input').fill('a');await page.locator('#quiz form button').click()}
     else throw Error('No answer control');
     await page.locator('#quizFeedback').waitFor({state:'visible'});
     await page.locator('#quizActions button').last().click();
   }
   await page.locator('#quizActions button',{hasText:'Done'}).click();
   await page.locator('#practiceOpen').click();await page.locator('#practiceModes button').first().click();
   const pad=await page.locator('#writingCanvas').boundingBox();assert.ok(pad);
   await page.mouse.move(pad.x+pad.width*.3,pad.y+pad.height*.3);await page.mouse.down();await page.mouse.move(pad.x+pad.width*.6,pad.y+pad.height*.6,{steps:5});await page.mouse.up();
   await page.locator('#practiceActions button',{hasText:'Done drawing'}).click();assert.match(await page.locator('#practiceFeedback').textContent(),/Compare/);
   await page.locator('#practiceClose').click();
   await page.locator('#shopOpen').click();await page.locator('#shopItems [data-item=chest] button').click();assert.equal(await page.locator('#revealDetails').isVisible(),false);
   await page.locator('#chestOpen').click();await page.locator('#revealEquip').click();assert.match(await page.locator('#collectionCount').textContent(),/1 \/ 20/);await page.locator('#shopClose').click();
   await page.locator('#statisticsOpen').click();assert.equal(await page.locator('#journeyCalendar .journey-day').count(),14);await page.locator('#statisticsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#equippedItem').isVisible(),true);await fit('restored home');
   await page.locator('#focusOpen').click();await page.locator('#focusWork').fill('5');await page.locator('#focusStart').click();
   assert.equal(await page.locator('#focusActive').isVisible(),true);await page.locator('#focusClose').click();
   await page.reload();await page.locator('#focusMini').waitFor({state:'visible'});
   await page.locator('#focusMiniOpen').click();assert.match(await page.locator('#focusTime').textContent(),/^([45]):[0-5][0-9]$/);
   await page.locator('#focusEnd').click();await page.locator('#focusQuiet').click();assert.equal(await page.locator('#focusTime').textContent(),'∞');
   await page.locator('#focusEnd').click();await page.locator('#focusClose').click();await fit('focus complete');
   const originalProfile=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
   await page.locator('#profileOpen').click();await page.locator('#profileName').fill('Hoshi');
   await page.locator('#profileGender').selectOption('custom');await page.locator('#profileGenderCustom').fill('Star spirit');
   await page.locator('#profilePronouns').selectOption('they/them');
   await page.locator('#profilePersonality').selectOption('core:tsundere');
   await page.locator('#personalityPreview').click();assert.match(await page.locator('#personalitySample').textContent(),/ · /);
   await page.getByText('Customise twelve traits',{exact:true}).click();
   await page.locator('#profileTraits input[data-trait=stubbornness]').fill('91');
   assert.equal(await page.locator('#profilePersonality').inputValue(),'core:custom');
   await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Hoshi');
   await page.locator('#profileOpen').click();await page.locator('#profileName').fill('Discard this');await page.locator('#profileCancel').click();
   await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileName').inputValue(),'Hoshi');
   assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));
   assert.equal(await page.locator('#profileAccessory .form-accessory').count(),1);
   await page.locator('#profileClose').click();await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Hoshi');await fit('profile saved');
   await page.locator('#settings').click();await page.getByText('Theme Studio',{exact:true}).click();
   const theme=async id=>{await page.locator('#themeChoices button[data-palette="'+id+'"]').click();await page.waitForFunction(id=>document.documentElement.dataset.theme===id,id)};
   for(const id of (width===390?['core:light','core:sakura','core:matcha','core:ocean','core:lavender','core:night-sky','core:peach','core:dark']:['core:dark'])){
    await theme(id);
    const ratio=await page.evaluate(()=>{const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);const lum=s=>rgb(s).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const e=document.querySelector('#themeStudio .theme-example'),fg=lum(getComputedStyle(e).color),bg=lum(getComputedStyle(e).backgroundColor);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)});
    assert.ok(ratio>=4.5,'Actual theme preview text contrast '+id+' '+ratio);
   }
   await page.locator('#styleChoices button[data-style=retro]').click();assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');
   await page.emulateMedia({colorScheme:'dark'});await page.locator('#themeChoices button[data-palette=system]').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:dark');
   await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
   await theme('core:dark');await page.locator('#settingsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'core:dark');assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');await fit('dark retro');
   await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileDialog').evaluate(el=>getComputedStyle(el).color),'rgb(241, 244, 251)');await page.locator('#profileClose').click();
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();await page.getByText('Custom content & mods',{exact:true}).click();
    const upload=async obj=>{await page.locator('#modFile').setInputFiles({name:'theme.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    await upload({...pack,script:'bad'});assert.match(await page.locator('#modStatus').textContent(),/rejected/);
    await upload(pack);await page.locator('#modList .mod-entry').waitFor();
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('miguru.example:moon-garden');
    await page.locator('#modSafeMode').check();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.example:moon-garden');
    await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    page.once('dialog',d=>d.accept());await page.locator('#modList .mod-remove').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('core:dark');
    const cosmetics=JSON.parse(require('node:fs').readFileSync('examples/star-sprout.json','utf8'));
    await upload(cosmetics);await page.locator('#modList [data-pack="miguru.sprout"]').waitFor();
    const appearance=page.locator('details').filter({has:page.locator('#appearanceChoices')});if(!await appearance.evaluate(e=>e.open))await appearance.locator('summary').click();
    await page.locator('#appearanceChoices [data-form="miguru.sprout:sprout"]').click();
    await page.locator('#cosmeticChoices select[data-slot=head]').selectOption('miguru.sprout:star-pin');
    await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44&&document.querySelector('#equippedItem .mod-accessory img')?.naturalWidth===17);
    const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id);
    await page.locator('#modSafeMode').check();assert.equal(await page.locator('#petArt').getAttribute('src'),'assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).appearance),'miguru.sprout:sprout');
    await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));await page.locator('#profileClose').click();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id),id);await fit('custom appearance');
    await page.locator('#settings').click();await page.getByText('Custom content & mods',{exact:true}).click();
    page.once('dialog',d=>d.accept());await page.locator('#modList [data-pack="miguru.sprout"] .mod-remove').click();await page.waitForFunction(()=>document.querySelector('#petArt').getAttribute('src')==='assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).cosmetics.head),'miguru.sprout:star-pin');
    await upload(cosmetics);await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();
   }
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/starlight-friend.json','utf8'));
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/starlight-friend.json');await page.locator('#modList [data-pack="miguru.starlight"]').waitFor();
    await page.locator('#settingsClose').click();
    const chooseBehavior=async(person,dialogue)=>{await page.locator('#profileOpen').click();await page.locator('#profilePersonality').selectOption(person);await page.locator('#profileDialogue').selectOption(dialogue)};
    await chooseBehavior('miguru.starlight:dreamer','miguru.starlight:stargazer');
    await page.locator('#profilePreviewEvent').selectOption('chatter');await page.locator('#personalityPreview').click();
    const preview=await page.locator('#personalitySample').textContent();assert.ok(pack.dialogues[0].events.chatter.some(l=>l.join(' · ')===preview));
    await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
    await page.evaluate(()=>{const savedRandom=Math.random;try{Math.random=()=>0;document.querySelector('#pet').click()}finally{Math.random=savedRandom}});
    const reaction=await page.locator('#petReactions .pet-reaction').last().textContent();assert.ok(pack.dialogues[0].events.pet.some(l=>reaction.includes(l[0])),'Live petting reaction uses installed dialogue');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#profilePersonality').inputValue(),'miguru.starlight:dreamer');assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();assert.match(await page.locator('#dialogueDescription').textContent(),/Unavailable pack/);
    assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileSave').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profilePreviewEvent').selectOption('encourage');await page.locator('#personalityPreview').click();
    assert.equal(await page.locator('#personalitySample').textContent(),pack.dialogues[0].events.encourage[0].join(' · '));
    await page.locator('#profilePersonality').selectOption('core:custom');await page.locator('#profileDialogue').selectOption('core:default');
    const traits=page.locator('#profileTraits');if(!await traits.isVisible())await page.getByText('Customise twelve traits',{exact:true}).click();
    for(const [key,value] of Object.entries(before.traits))await page.locator('#profileTraits input[data-trait="'+key+'"]').fill(String(value));
    await page.locator('#profileSave').click();await fit('behavior mod profile');
   }
   if(width===390){
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/soft-sparkle.json');await page.locator('#modList [data-pack="miguru.sparkle"]').waitFor();
    await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#soundPack').selectOption('miguru.sparkle:soft-chimes');await page.locator('#animationPack').selectOption('miguru.sparkle:soft-bounce');await page.locator('#profileSave').click();
    await page.emulateMedia({reducedMotion:'no-preference'});
    const motion=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let captured;try{pet.animate=(frames,opts)=>{captured={frames,opts};return original.call(pet,frames,opts)};pet.click();return captured}finally{pet.animate=original}});
    assert.equal(motion.opts.duration,460);assert.equal(motion.frames[1].scale,'1.12 0.92');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#soundPack').inputValue(),'miguru.sparkle:soft-chimes');assert.equal(await page.locator('#animationPack').inputValue(),'miguru.sparkle:soft-bounce');await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modList [data-pack="miguru.sparkle"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#animationPack option:checked').textContent(),'Unavailable (preserved)');await page.locator('#profileClose').click();
    await page.emulateMedia({reducedMotion:'reduce'});
    const suppressed=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let calls=0;try{pet.animate=()=>{calls++;return {cancel(){}}};pet.click();return calls}finally{pet.animate=original}});
    assert.equal(suppressed,0);await page.emulateMedia({reducedMotion:'no-preference'});
   }
   if(width===390){
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modFile').setInputFiles('examples/garden-study.json');await page.locator('#modList [data-pack="miguru.garden"]').waitFor();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#roomPack').selectOption('miguru.garden:little-garden');await page.locator('#profileSave').click();
    await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    assert.equal(await page.locator('#roomDecor').isVisible(),true);
    const roomBox=await page.locator('#roomDecor').boundingBox(),petBox=await page.locator('#pet').boundingBox();
    assert.ok(roomBox.width>0&&roomBox.y<petBox.y+petBox.height&&roomBox.y+roomBox.height>petBox.y,'Room scene overlaps companion row');
    const snapshot=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('miguru-v1'));return {learning:s.learning,wordLearning:s.wordLearning,rewards:s.rewards,friendship:s.friendship,statistics:s.statistics,milestones:s.milestones}});
    const before=await snapshot();await page.locator('#practiceOpen').click();await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').click();
    assert.equal(await page.locator('#communityJapanese').textContent(),'花');assert.equal(await page.locator('#communityAnswer').isVisible(),false);
    await page.locator('#communityReveal').click();assert.equal(await page.locator('#communityEnglish').textContent(),'flower');
    for(let i=0;i<8;i++){if(i>0)await page.locator('#communityReveal').click();await page.locator('#communityNext').click()}
    assert.equal(await page.locator('#communityCount').textContent(),'Deck complete');assert.deepEqual(await snapshot(),before);await page.locator('#practiceClose').click();
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    await page.locator('#modSafeMode').check();await page.locator('#settingsClose').click();assert.equal(await page.locator('#roomDecor').isVisible(),false);
    await page.locator('#practiceOpen').click();assert.equal(await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').count(),0);await page.locator('#practiceClose').click();
    await page.locator('#profileOpen').click();assert.equal(await page.locator('#roomPack').inputValue(),'miguru.garden:little-garden');assert.match(await page.locator('#roomPack option:checked').textContent(),/Unavailable/);await page.locator('#profileClose').click();
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();await page.locator('#modSafeMode').uncheck();await page.locator('#settingsClose').click();await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);await fit('community room');
   }
   if(width===390){
    const fs=require('node:fs'),pack=JSON.parse(fs.readFileSync('examples/workshop-garden.json','utf8')),dependency=JSON.parse(fs.readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();if(!await page.locator('#modManager').evaluate(e=>e.open))await page.getByText('Custom content & mods',{exact:true}).click();
    const upload=async obj=>{await page.locator('#modFile').setInputFiles({name:'pack.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    const row=page.locator('#modList [data-pack="miguru.workshop-garden"]'),required=page.locator('#modList [data-pack="miguru.example"]');
    await upload(pack);await row.waitFor();assert.equal(await row.getAttribute('data-active'),'false');assert.match(await row.locator('.mod-availability').textContent(),/Missing or incompatible/);
    await upload(dependency);await required.waitFor();assert.equal(await row.getAttribute('data-active'),'true');
    if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();
    await theme('miguru.workshop-garden:moon-garden');
    await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await row.getAttribute('data-active'),'false');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.workshop-garden:moon-garden');
    await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    const download=page.waitForEvent('download');await row.locator('.mod-export').click();const file=await download;assert.equal(file.suggestedFilename(),'miguru.workshop-garden-v1.0.0.json');const exported=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(exported.workshop,pack.workshop);
    const downgrade=page.waitForEvent('dialog').then(async d=>{assert.match(d.message(),/Downgrade/);await d.accept()});
    await Promise.all([downgrade,upload({...dependency,manifest:{...dependency.manifest,version:'0.9.0'}})]);assert.equal(await row.getAttribute('data-active'),'false');
    const upgrade=page.waitForEvent('dialog').then(d=>d.accept());await Promise.all([upgrade,upload(dependency)]);assert.equal(await row.getAttribute('data-active'),'true');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    await page.locator('#settings').click();if(!await page.locator('#themeStudio').evaluate(e=>e.open))await page.getByText('Theme Studio',{exact:true}).click();await theme('core:dark');await page.locator('#settingsClose').click();await fit('portable mod manager');
   }
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
   assert.equal(saved.profile.id,originalProfile.id);assert.equal(saved.profile.createdDay,originalProfile.createdDay);assert.equal(saved.profile.customGender,'Star spirit');assert.equal(saved.profile.personality,'core:custom');assert.equal(saved.profile.traits.stubbornness,91);
   assert.match(saved.profile.id,/^[a-f0-9]{32}$/);assert.equal(saved.profile.ageBasis,'recorded');
   const backup={format:'miguru',version:1,state:{...saved,themePreferences:{version:1,palette:'core:peach',style:'cozy'},profile:{...saved.profile,name:'ルナ',gender:'nonbinary',pronouns:'they/them'}}};
   await page.locator('#settings').click();await page.getByText('Save data',{exact:true}).first().click();
   const confirmImport=page.waitForEvent('dialog').then(async d=>{assert.equal(d.type(),'confirm');await d.accept()});
   await Promise.all([confirmImport,page.locator('#importSave').setInputFiles({name:'profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))})]);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.name==='ルナ');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).personalWords),backup.state.personalWords);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).kanjiProgress),backup.state.kanjiProgress);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name==='ルナ'||document.getElementById('notice').textContent.includes('Import failed'),{},{timeout:8000}).catch(async e=>{throw Error('Import timeout: '+await page.locator('#notice').textContent()+'; browser errors '+errors.join('; '))});
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name),'ルナ',await page.locator('#notice').textContent());
   await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
   assert.equal(restored.themePreferences.palette,'core:dark');assert.equal(restored.themePreferences.style,'retro');assert.equal(restored.profile.id,saved.profile.id);assert.equal(restored.profile.createdDay,saved.profile.createdDay);assert.equal(restored.profile.pronouns,'they/them');assert.equal(restored.rewards.balance,saved.rewards.balance);assert.deepEqual(restored.rewards.owned,saved.rewards.owned);
   if(width===390){
    await page.addInitScript(()=>{if(sessionStorage.getItem('seed-legacy'))return;sessionStorage.setItem('seed-legacy','yes');const s=JSON.parse(localStorage.getItem('miguru-v1'));delete s.profile;s.statistics.started='2026-01-01';localStorage.setItem('miguru-v1',JSON.stringify(s))});
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    const migrated=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
    assert.equal(migrated.profile.ageBasis,'estimated');assert.equal(migrated.profile.createdDay,'2026-01-01');assert.deepEqual(migrated.rewards.owned,saved.rewards.owned);
    await page.addInitScript(()=>{if(sessionStorage.getItem('seed-future'))return;sessionStorage.setItem('seed-future','yes');const s=JSON.parse(localStorage.getItem('miguru-v1'));s.profile={version:2,futureField:'keep'};localStorage.setItem('miguru-v1',JSON.stringify(s))});
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile),{version:2,futureField:'keep'});
   }
   assert.deepEqual(errors,[],'Browser exceptions');await context.close();console.log('Chromium viewport '+width+' passed');
  }
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
