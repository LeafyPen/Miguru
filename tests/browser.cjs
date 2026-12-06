// Run from repo root with Playwright installed: node tests/browser.cjs
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
async function settingsPage(page,id){if(!await page.locator('#settingsPage-'+id).isVisible()){if(await page.locator('#settingsBack').isVisible())await page.locator('#settingsBack').click();await page.locator('#settingsMenu-'+id).click()}}
async function settingsGroup(page,id,group){await settingsPage(page,id);const detail=page.locator('#'+group);if(!await detail.evaluate(e=>e.open))await detail.locator(':scope > summary').click()}

async function openArchive(page){if(await page.locator('#archivedActivities').getAttribute('open')===null)await page.locator('#archivedActivities > summary').click()}

(async()=>{
 const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
 let browser;
 try{
  for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:8765/',{method:'HEAD'})).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  browser=await chromium.launch({headless:true});
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8765/?test=1');
   await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.match(await page.locator('header small').first().textContent(),/v0\.9\.79/);
   assert.equal(await page.locator('#petArt').evaluate(img=>img.complete&&img.naturalWidth>0),true);
   const fit=async label=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' viewport overflow '+width);
   await fit('home');
   assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
   assert.ok(await page.locator('#profileDialog [data-i18n]').count()>=30);assert.ok(await page.locator('#shopDialog [data-i18n]').count()>=20);assert.ok(await page.locator('#statisticsDialog [data-i18n]').count()>=10);assert.equal(await page.locator('#profileGender option[value=male]').textContent(),'Male');
   assert.ok(await page.locator('#practiceDialog [data-i18n]').count()>=20);assert.ok(await page.locator('#notebook [data-i18n]').count()>=25);assert.equal(await page.locator('#practiceBack').textContent(),'Modes');
   assert.ok(await page.locator('[data-i18n]').count()>=100);assert.equal(await page.locator('#settings').textContent(),'Settings');assert.equal(await page.locator('#settings').getAttribute('lang'),'en');assert.equal(await page.locator('#speak').getAttribute('aria-label'),'Replay Japanese phrase');assert.equal(await page.locator('#talk span[aria-hidden=true]').count(),1);
   assert.equal(await page.locator('dialog').count(),10);assert.equal(await page.locator('#askOpen,#askDialog,#studyNotebookOpen').count(),0);assert.equal(await page.locator('a[href*="chatgpt.com"]').count(),0);assert.equal(await page.locator('.home-nav button').count(),4);assert.equal(await page.locator('#archivedActivities').getAttribute('open'),null);assert.equal(await page.locator('#practiceOpen').isVisible(),false);assert.equal(await page.locator('#focusOpen').isVisible(),false);
   assert.ok(await page.locator('dialog').evaluateAll(es=>es.every(e=>{const id=e.getAttribute('aria-labelledby'),heading=document.getElementById(id);return heading&&e.contains(heading)&&heading.textContent.trim()})),'Every dialog has a visible heading as accessible name');
   await page.locator('#settings').click();assert.equal(await page.getByRole('dialog',{name:'Settings',exact:true}).count(),1);
   assert.equal(await page.locator('#settingsMenu button').count(),8);assert.equal(await page.locator('#prefs > section:visible').count(),0);assert.equal(await page.locator('#settingsDialog #appearanceChoices').count(),0);assert.equal(await page.locator('#profileDialog #appearanceChoices').count(),1);const settingsBox=await page.locator('#settingsDialog').boundingBox();await settingsGroup(page,'language','languagePanel');assert.deepEqual(await page.locator('#settingsDialog').boundingBox(),settingsBox,'Settings bounds stay fixed when expanding a category');await page.locator('#settingsBack').click();assert.equal(await page.locator('#settingsMenu').isVisible(),true);await page.locator('#settingsClose').focus();await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'settingsMenu-help');await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'settingsClose');
   await settingsGroup(page,'learning','learningOptions');assert.equal(await page.locator('#quizTypeChoices').isVisible(),false);assert.equal(await page.locator('#advancedLearning').evaluate(e=>e.open),false);await page.locator('#quizPreset').selectOption('sound');assert.equal(await page.locator('#quizTypeChoices').isVisible(),false);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).quizTypes),['sound']);await page.locator('#quizPreset').selectOption('custom');assert.equal(await page.locator('#quizTypeChoices').isVisible(),true);await page.locator('#quizTypeCharacter').check();await page.locator('#quizTypeEnglish').check();await page.locator('#quizPreset').selectOption('classic');assert.equal(await page.locator('#quizTypeChoices').isVisible(),false);assert.equal(await page.locator('#settingsDialog').isVisible(),true);await page.locator('#advancedLearning > summary').click();assert.equal(await page.locator('#progressionChoices').isVisible(),false);await page.locator('#progressionPreset').selectOption('custom');assert.equal(await page.locator('#progressionChoices').isVisible(),true);await page.locator('#progressionPreset').selectOption('classic');await page.locator('#settingsClose').click();
   assert.equal(await page.locator('#studyFocusSelect').inputValue(),'kana');assert.equal(await page.locator('#dailyWordOpen').isVisible(),true);assert.equal(await page.locator('#learningPathOpen').isVisible(),false);
   const core=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('miguru-v1'));return {learning:s.learning,wordLearning:s.wordLearning,rewards:s.rewards,activeKana:s.activeKana,poolMode:s.poolMode,quizTypes:s.quizTypes,shortWordsEnabled:s.shortWordsEnabled}});
   const initialCore=await core();
   await page.locator('#openNotebook').click();assert.equal(await page.locator('#hiraTab').isVisible(),true);assert.equal(await page.locator('#kanaGrid [data-study-status=studying]').count(),46);await page.locator('#kataTab').click();assert.equal(await page.locator('#kanaGrid [data-study-status=locked]').count(),104);await page.locator('#hiraTab').click();assert.equal(await page.locator('#kanaGrid [data-study-status=locked]').count(),58);assert.equal(await page.locator('#kanaGrid [data-kana="ぱ"]').count(),1);assert.equal(await page.locator('#kanaGrid [data-kana="が"]').count(),1);assert.equal(await page.locator('#kanaGrid [data-kana="きゃ"]').count(),1);assert.equal(await page.locator('#kanaGrid .kana-yoon-row').count(),11);await page.locator('#poolEdit').click();await page.locator('#kanaGrid [data-kana="きゃ"]').click();assert.equal(await page.locator('#kanaGrid [data-kana="きゃ"]').getAttribute('aria-pressed'),'true');await page.locator('#kanaGrid [data-kana="きゃ"]').click();await page.locator('#kanaGrid [data-kana="あ"]').click();assert.equal(await page.locator('#kanaGrid [data-study-status=available]').count(),59);await page.locator('#poolCancel').click();assert.equal(await page.locator('#kanaGrid [data-study-status=studying]').count(),46);await page.locator('#closeNotebook').click();await page.locator('#openNotebook').click();assert.equal(await page.locator('#grammarTab').isVisible(),false);const notebookBox=await page.locator('#notebook').boundingBox();await page.locator('#notebookShowAll').click();assert.equal(await page.locator('#grammarTab').isVisible(),true);await page.locator('#grammarTab').click();assert.deepEqual(await page.locator('#notebook').boundingBox(),notebookBox,'Notebook bounds stay fixed across tabs');await page.locator('#notebookShowAll').click();assert.equal(await page.locator('#grammarNotebook').isVisible(),false);assert.equal(await page.locator('#hiraTab').getAttribute('aria-pressed'),'true');await page.locator('#closeNotebook').click();
   await openArchive(page);await page.locator('#practiceOpen').click();assert.equal(await page.locator('#studioListeningMenu').isVisible(),false);assert.equal(await page.locator('#studioConversationMenu').isVisible(),false);await page.locator('#studioShowAll').click();assert.equal(await page.locator('#studioConversationMenu').isVisible(),true);await page.locator('#challengeWords').click();await page.locator('#challengeBack').click();assert.equal(await page.locator('#studioShowAll').getAttribute('aria-pressed'),'true');await page.locator('#studioShowAll').click();assert.equal(await page.locator('#studioConversationMenu').isVisible(),false);await page.locator('#studioShowAll').click();await page.locator('#practiceClose').click();await openArchive(page);await page.locator('#practiceOpen').click();assert.equal(await page.locator('#studioListeningMenu').isVisible(),false);await page.locator('#practiceClose').click();
   await openArchive(page);await page.locator('#studyFocusSelect').selectOption('N3');assert.match(await page.locator('#studyFocusNotice').textContent(),/future curriculum/);await openArchive(page);await page.locator('#learningPathOpen').click();assert.equal(await page.locator('#pathLevel').inputValue(),'N3');assert.equal(await page.locator('#pathFuture').isVisible(),true);await page.locator('#pathClose').click();await page.locator('#openNotebook').click();assert.equal(await page.locator('#hiraTab').isVisible(),false);assert.equal(await page.locator('#grammarTab').isVisible(),true);assert.equal(await page.locator('#wordNotebook').isVisible(),true);await page.locator('#closeNotebook').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});assert.equal(await page.locator('#studyFocusSelect').inputValue(),'N3');await openArchive(page);await page.locator('#studyFocusAll').click();assert.equal(await page.locator('#studyFocusSelect').inputValue(),'all');assert.deepEqual(await core(),initialCore);
 
   // Default headless browser has no local Japanese speech; no score without audio.
   await openArchive(page);await page.locator('#practiceOpen').click();await page.locator('#challengeWords').click();
   assert.equal(await page.locator('#challengeJapanese').textContent(),'');
   assert.equal(await page.locator('#challengeChoices button:enabled').count(),0);
   await page.locator('#challengeReveal').click();assert.match(await page.locator('#challengeFeedback').textContent(),/not scored/);assert.ok(await page.locator('#challengeJapanese').textContent());
   await page.locator('#challengeBack').click();await page.locator('#challengeSentences').click();assert.equal(await page.locator('#challengeAnswer').isVisible(),false);await fit('listening challenge');await page.locator('#practiceClose').click();
 
   const dailyProgress=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('miguru-v1'));return {learning:s.learning,wordLearning:s.wordLearning,rewards:s.rewards,friendship:s.friendship,statistics:s.statistics,milestones:s.milestones}});
   const beforeDaily=await dailyProgress();
   assert.match(await page.locator('#learningPathOpen').textContent(),/JLPT learning paths/);
   await page.locator('#statisticsOpen').click();assert.equal(await page.locator('#weeklyCalendar .journey-day').count(),7);assert.equal(await page.locator('#weeklyDays').count(),0);assert.ok(await page.locator('#statsHomeStreak').textContent());assert.match(await page.locator('#weeklyNote').textContent(),/completed standard quizzes/);assert.ok(await page.locator('#weeklyMessage').textContent());await fit('weekly recap');await page.locator('#statisticsClose').click();assert.deepEqual(await dailyProgress(),beforeDaily);
 
   await openArchive(page);await page.locator('#learningPathOpen').click();assert.equal(await page.locator('#pathMetrics [data-goal]').count(),5);assert.match(await page.locator('#pathCoverage').textContent(),/additional study/);assert.match(await page.locator('#pathMetrics [data-goal="hiragana"]').textContent(),/104 mastered/);
   for(const level of ['N4','N3','N2','N1']){await page.locator('#pathLevel').selectOption(level);assert.equal(await page.locator('#pathStarter').isVisible(),false);assert.equal(await page.locator('#pathFuture').isVisible(),true)}
   await page.locator('#pathLevel').selectOption('N5');await fit('learning paths');await page.locator('#pathMetrics [data-goal="grammar"] button').click();assert.equal(await page.locator('#grammarNotebook').isVisible(),true);await page.locator('#closeNotebook').click();
   await openArchive(page);await page.locator('#learningPathOpen').click();await page.locator('#pathPractice').click();assert.equal(await page.locator('#practiceMenu').isVisible(),true);await page.locator('#practiceClose').click();assert.deepEqual(await dailyProgress(),beforeDaily);
 
   await openArchive(page);await page.locator('#practiceOpen').click();await page.locator('#conversationSelect').selectOption('cafe');await page.locator('#conversationStart').click();
   assert.match(await page.locator('#conversationCount').textContent(),/Ordering at a café/);assert.equal(await page.locator('#conversationHintText').isVisible(),false);
   await page.locator('#conversationHint').click();assert.ok(await page.locator('#conversationMeaning').textContent());assert.equal(await page.locator('#conversationHintText').isVisible(),true);
   await page.locator('#conversationChoices button[data-response="response-1"]').click();assert.match(await page.locator('#conversationResult').textContent(),/different/);
   await page.locator('#conversationRetry').click();await page.locator('#conversationChoices button[data-response="response-0"]').click();assert.match(await page.locator('#conversationResult').textContent(),/Good response/);await page.locator('#conversationNext').click();
   for(let i=0;i<2;i++){await page.locator('#conversationChoices button[data-response="response-0"]').click();await page.locator('#conversationNext').click()}
   assert.match(await page.locator('#conversationSummary').textContent(),/2 \/ 3 correct on the first attempt/);await fit('conversation practice');
   await page.locator('#conversationBack').click();await page.locator('#conversationSelect').selectOption('directions');await page.locator('#conversationStart').click();assert.equal(await page.locator('#conversationHintText').isVisible(),false);await page.locator('#practiceClose').click();assert.deepEqual(await dailyProgress(),beforeDaily);
 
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
   for(const tile of ['これは','猫'])await page.locator('#grammarChoices').getByRole('button',{name:tile,exact:true}).click();
   await page.locator('#grammarUndo').click();assert.equal(await page.locator('#grammarBuilt span').count(),1);
   for(const tile of ['猫','です'])await page.locator('#grammarChoices').getByRole('button',{name:tile,exact:true}).click();
   await page.locator('#grammarCheck').click();assert.match(await page.locator('#grammarFeedback').textContent(),/Correct/);await page.locator('#grammarNext').click();
   assert.match(await page.locator('#grammarSummary').textContent(),/1 \/ 6 lessons/);await page.locator('#grammarLesson').selectOption('1');assert.equal(await page.locator('#grammarStart').isEnabled(),true);
   await fit('grammar notebook');await page.locator('#closeNotebook').click();
   assert.deepEqual(await dailyProgress(),beforeDaily);
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   await page.locator('#dailyWordOpen').click();assert.equal(await page.locator('#dailyWordWritten').textContent(),dailyWritten);assert.equal(await page.locator('#dailyWordAnswer').isVisible(),false);await page.locator('#dailyWordClose').click();
   await page.locator('#openNotebook').click();await page.locator('#personalTab').click();assert.equal(await page.locator('#personalList .personal-word-row').count(),2);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#kanjiTab').click();assert.match(await page.locator('#kanjiSummary').textContent(),/1 \/ 24 meaning/);await page.locator('#grammarTab').click();assert.match(await page.locator('#grammarSummary').textContent(),/1 \/ 6 lessons/);await page.locator('#personalTab').click();
   const personalExam=page.locator('#personalList .personal-word-row').filter({hasText:'試験'});await personalExam.getByRole('button',{name:'Edit',exact:true}).click();await page.locator('#personalNote').fill('Exam practice');await page.locator('#personalSave').click();assert.match(await personalExam.textContent(),/Exam practice/);assert.match(await page.locator('#personalCount').textContent(),/0 due/);
   await page.locator('#closeNotebook').click();

   
   await page.locator('#settings').click();await settingsGroup(page,'help','feedbackPanel');await page.locator('#feedbackDescription').fill('Test report');assert.match(await page.locator('#feedbackStatus').textContent(),/Not submitted/);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-feedback-draft-v1')).feedbackDescription),'Test report');await page.locator('#feedbackClear').click();assert.equal(await page.evaluate(()=>localStorage.getItem('miguru-feedback-draft-v1')),null);await page.locator('#settingsClose').click();
   await page.locator('#settings').click();
   assert.equal(await page.locator('#modManager').evaluate(e=>e.open),false);
   assert.equal(await page.locator('#modStorePreview').isVisible(),false);
   assert.equal(await page.locator('#prefs > section > details').first().getAttribute('id'),'themeStudio');
   const ordering=await page.locator('#prefs > section > details').evaluateAll(es=>es.map(e=>e.querySelector('summary strong')?.textContent));
   assert.deepEqual(ordering,['Theme Studio','Language','Japanese learning','Voice','Gentle study reminders','Owner','Speech bubbles and chatter','Mobile and offline','Custom content & mods','Save data','Help & feedback']);
   assert.equal(await page.locator('#prefs > section').count(),8);assert.equal(await page.locator('#strikeWrong,#strikeAbandon,#strikeMissed,#strikeDots,#strikeCycles').count(),0);await settingsGroup(page,'behavior','reminderSettings');assert.equal(await page.locator('#inviteInterval').isVisible(),true);await page.locator('#quietSetting').check();assert.equal(await page.locator('#quietToggle').getAttribute('aria-pressed'),'true');await page.locator('#quietSetting').uncheck();await settingsGroup(page,'audio','voiceSettings');const savedVolume=await page.locator('#volume').inputValue();await page.locator('#voiceMuted').check();assert.equal(await page.locator('#volume').inputValue(),savedVolume);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).voiceMuted),true);await page.locator('#voiceMuted').uncheck();assert.equal(await page.locator('#musicEnabled').isChecked(),false);assert.equal(await page.locator('#musicStart').isDisabled(),true);await page.locator('#musicEnabled').check();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).musicEnabled),true);await page.locator('#musicEnabled').uncheck();assert.equal(await page.locator('#musicStatus').textContent(),'Music off.');assert.equal(await page.locator('#volume').inputValue(),savedVolume);await settingsGroup(page,'behavior','reminderSettings');await page.locator('#commitTime').fill('18:30');await page.locator('#addCommit').click();assert.match(await page.locator('#commitTimes').textContent(),/18:30/);await page.locator('#commitTimes button').click();assert.match(await page.locator('#commitTimes').textContent(),/No scheduled reminders/);
   await settingsGroup(page,'language','languagePanel');assert.equal(await page.locator('#interfaceLanguage option').count(),1);assert.equal(await page.locator('#explanationLanguage').inputValue(),'match');const progressBeforeLanguage=await core();await page.locator('#explanationLanguage').selectOption('en');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-language-preferences-v1'))),{interface:'en',explanations:'en'});assert.deepEqual(await core(),progressBeforeLanguage);await page.locator('#explanationLanguage').selectOption('match');assert.equal(await page.locator('#settingsPage-language').isVisible(),true);await page.locator('#settingsBack').click();
   assert.equal(await page.locator('#feedbackCategory option').first().getAttribute('value'),'General');assert.equal(await page.locator('#ownerName').getAttribute('placeholder'),'Your name');assert.equal(await page.locator('#quizPreset option').first().getAttribute('value'),'classic');assert.ok(await page.locator('#prefs [data-i18n]').count()>=90);
   assert.equal(await page.locator('#prefs #feedbackPanel').count(),1);
   assert.equal(await page.locator('#prefs #exportSave').count(),1);
   assert.ok(await page.locator('#saveHistory option').count()>=1);assert.equal(await page.locator('#restoreSave').isEnabled(),true);assert.equal(await page.locator('#saveRecoveryWarning').isVisible(),false);
   assert.equal(await page.locator('#prefs #mobileInstallPanel').count(),1);
   await fit('settings categories');
   const libraryBefore=await page.evaluate(()=>localStorage.getItem('miguru-mods-v1'));
   await settingsGroup(page,'content','modManager');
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
   await openArchive(page);await page.locator('#practiceOpen').click();await page.locator('#practiceModes button').first().click();
   const pad=await page.locator('#writingCanvas').boundingBox();assert.ok(pad);
   await page.mouse.move(pad.x+pad.width*.3,pad.y+pad.height*.3);await page.mouse.down();await page.mouse.move(pad.x+pad.width*.6,pad.y+pad.height*.6,{steps:5});await page.mouse.up();
   await page.locator('#practiceActions button',{hasText:'Done drawing'}).click();assert.match(await page.locator('#practiceFeedback').textContent(),/Compare/);
   await page.locator('#practiceClose').click();
   await page.locator('#shopOpen').click();await page.locator('#shopItems [data-item=chest] button').click();assert.equal(await page.locator('#revealDetails').isVisible(),false);
   // Purchase and open must be distinct actions, even without motion.
   const sealed=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).rewards);
   const paid=await sealed();assert.equal(paid.pendingReveal.opened,false);
   assert.equal(await page.locator('#revealHeading').evaluate(e=>document.activeElement===e),true);
   await page.keyboard.down('Enter');await page.keyboard.down('Enter');await page.keyboard.up('Enter');
   await page.waitForTimeout(1700);assert.equal((await sealed()).pendingReveal.opened,false);assert.equal(await page.locator('#revealDetails').isVisible(),false);
   await page.locator('#shopClose').click();await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});await page.locator('#shopOpen').click();
   await page.waitForTimeout(500);assert.deepEqual((await sealed()).pendingReveal,paid.pendingReveal);assert.equal((await sealed()).balance,paid.balance);
   assert.equal(await page.locator('#revealDetails').isVisible(),false);
   await page.locator('#chestOpen').click();await page.locator('#revealEquip').click();assert.match(await page.locator('#collectionCount').textContent(),/1 \/ 20/);await page.locator('#shopClose').click();
   await page.locator('#statisticsOpen').click();assert.equal(await page.locator('#journeyCalendar .journey-day').count(),14);await page.locator('#statisticsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#equippedItem').isVisible(),true);await fit('restored home');
   await openArchive(page);await page.locator('#focusOpen').click();await page.locator('#focusWork').fill('5');await page.locator('#focusStart').click();
   assert.equal(await page.locator('#focusActive').isVisible(),true);await page.locator('#focusClose').click();
   await page.reload();await page.locator('#focusMini').waitFor({state:'visible'});
   await page.locator('#focusMiniOpen').click();assert.match(await page.locator('#focusTime').textContent(),/^([45]):[0-5][0-9]$/);
   await page.locator('#focusEnd').click();await page.locator('#focusQuiet').click();assert.equal(await page.locator('#focusTime').textContent(),'∞');
   await page.locator('#focusEnd').click();await page.locator('#focusClose').click();await fit('focus complete');
   const originalProfile=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
   await page.locator('#profileOpen').click();
   assert.equal(await page.locator('#profileForm').isVisible(),false);
   await page.locator('#profileEdit').click();await page.locator('#profileName').fill('ほし');
   await page.locator('#profileGenerateName').click();const firstSuggestion=await page.locator('#profileName').inputValue();assert.notEqual(firstSuggestion,'ほし');
   await page.locator('#profileGenerateName').click();assert.notEqual(await page.locator('#profileName').inputValue(),firstSuggestion);
   await page.locator('#profileRandomise').click();assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile),originalProfile);
   await page.locator('#profileCancel').click();
   await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#profileName').inputValue(),originalProfile.name);
   await page.locator('#profileName').fill('ほし');await page.locator('#profileSave').click();assert.equal(await page.locator('#companionHeading').textContent(),'Miguru');
   await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();await page.locator('#profileName').fill('Hoshi');
   await page.locator('#profileGender').selectOption('custom');await page.locator('#profileGenderCustom').fill('Star spirit');
   await page.locator('#profilePronouns').selectOption('they/them');
   await page.locator('#profilePersonality').selectOption('core:tsundere');
   await page.locator('#personalityPreview').click();assert.match(await page.locator('#personalitySample').textContent(),/ · /);
   await page.getByText('Customise twelve traits',{exact:true}).click();
   await page.locator('#profileTraits input[data-trait=stubbornness]').fill('91');
   assert.equal(await page.locator('#profilePersonality').inputValue(),'core:custom');
   await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Miguru');
   await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();await page.locator('#profileName').fill('Discard this');await page.locator('#profileCancel').click();
   await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#profileName').inputValue(),'Hoshi');
   assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));
   assert.equal(await page.locator('#profileAccessory .form-accessory').count(),1);
   await page.locator('#profileClose').click();await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#companionHeading').textContent(),'Miguru');await fit('profile saved');
   await page.locator('#settings').click();await settingsGroup(page,'appearance','themeStudio');
   const theme=async id=>{await settingsGroup(page,'appearance','themeStudio');await page.locator('#themeChoices button[data-palette="'+id+'"]').click();await page.waitForFunction(id=>document.documentElement.dataset.theme===id,id)};
   for(const id of (width===390?['core:light','core:sakura','core:matcha','core:ocean','core:lavender','core:night-sky','core:peach','core:dark']:['core:dark'])){
    await theme(id);
    const ratio=await page.evaluate(()=>{const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);const lum=s=>rgb(s).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const e=document.querySelector('#themeStudio .theme-example'),fg=lum(getComputedStyle(e).color),bg=lum(getComputedStyle(e).backgroundColor);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)});
    assert.ok(ratio>=4.5,'Actual theme preview text contrast '+id+' '+ratio);
   }
   await page.locator('#jpFont').selectOption('mincho');await page.locator('#latinFont').selectOption('serif');
   assert.match(await page.locator('.font-preview [lang=ja]').evaluate(e=>getComputedStyle(e).fontFamily),/Yu Mincho/);
   assert.match(await page.locator('.font-preview [lang=en]').evaluate(e=>getComputedStyle(e).fontFamily),/Georgia/);
   await page.locator('#styleChoices button[data-style=manga]').click();
   assert.equal(await page.locator('html').getAttribute('data-ui-style'),'manga');
   for(const palette of ['core:light','core:dark','core:sakura']){
    await theme(palette);
    assert.equal(await page.locator('html').getAttribute('data-ui-style'),'manga');
    assert.equal(await page.locator('.stage').evaluate(e=>getComputedStyle(e).borderTopWidth),'4px');
    assert.equal(await page.locator('.stage').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
    assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).getPropertyValue('--ui-text').trim()),'#111111');
    assert.match(await page.locator('.stage').evaluate(e=>getComputedStyle(e).backgroundImage),/radial-gradient/);
    await fit('manga '+palette);
   }
   await page.locator('#settingsClose').click();await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-ui-style'),'manga');
   assert.equal(await page.locator('html').getAttribute('data-theme'),'core:sakura');
   assert.equal(await page.locator('html').getAttribute('data-jp-font'),'mincho');assert.equal(await page.locator('html').getAttribute('data-latin-font'),'serif');
   await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();await fit('manga profile');await page.locator('#profileMonochrome').fill('65');assert.match(await page.locator('#profileArt').evaluate(e=>getComputedStyle(e).filter),/grayscale\(0.65\)/);await page.locator('#profileClose').click();assert.match(await page.locator('#petArt').evaluate(e=>getComputedStyle(e).filter),/grayscale\(0\)/);
   await page.locator('#settings').click();await settingsGroup(page,'appearance','themeStudio');
   await page.locator('#fontReset').click();assert.equal(await page.locator('html').getAttribute('data-jp-font'),'default');await page.locator('#styleChoices button[data-style=retro]').click();assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');
   assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).getPropertyValue('--ui-text').trim()),'#61374d');
   await page.emulateMedia({colorScheme:'dark'});await page.locator('#themeChoices button[data-palette=system]').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:dark');
   await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
   await theme('core:dark');await page.locator('#settingsClose').click();
   await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'core:dark');assert.equal(await page.locator('html').getAttribute('data-ui-style'),'retro');await fit('dark retro');
   await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#profileDialog').evaluate(el=>getComputedStyle(el).color),'rgb(241, 244, 251)');await page.locator('#profileClose').click();
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    const upload=async obj=>{await settingsGroup(page,'content','modManager');await page.locator('#modFile').setInputFiles({name:'theme.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    await upload({...pack,script:'bad'});assert.match(await page.locator('#modStatus').textContent(),/rejected/);
    await upload(pack);await page.locator('#modList .mod-entry').waitFor();
    await settingsGroup(page,'appearance','themeStudio');
    await theme('miguru.example:moon-garden');
    await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').check();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.example:moon-garden');
    await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    await page.locator('#modList .mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.example:moon-garden');
    page.once('dialog',d=>d.accept());await page.locator('#modList .mod-remove').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    await settingsGroup(page,'appearance','themeStudio');
    await theme('core:dark');
    const cosmetics=JSON.parse(require('node:fs').readFileSync('examples/star-sprout.json','utf8'));
    await upload(cosmetics);await page.locator('#modList [data-pack="miguru.sprout"]').waitFor();
    await page.locator('#settingsClose').click();await page.locator('#profileOpen').click();await page.locator('#profileAppearancePanel > summary').click();
    await page.locator('#appearanceChoices [data-form="miguru.sprout:sprout"]').click();
    await page.locator('#cosmeticChoices select[data-slot=head]').selectOption('miguru.sprout:star-pin');
    await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44&&document.querySelector('#equippedItem .mod-accessory img')?.naturalWidth===17);
    const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id);
    await page.locator('#profileClose').click();await page.locator('#settings').click();await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').check();assert.equal(await page.locator('#petArt').getAttribute('src'),'assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).appearance),'miguru.sprout:sprout');
    await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').uncheck();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#profileArt').getAttribute('src'),await page.locator('#petArt').getAttribute('src'));await page.locator('#profileClose').click();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.id),id);await fit('custom appearance');
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    page.once('dialog',d=>d.accept());await page.locator('#modList [data-pack="miguru.sprout"] .mod-remove').click();await page.waitForFunction(()=>document.querySelector('#petArt').getAttribute('src')==='assets/miguru.svg');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).cosmetics.head),'miguru.sprout:star-pin');
    await upload(cosmetics);await page.waitForFunction(()=>document.querySelector('#petArt').naturalWidth===44);
    await page.locator('#settingsClose').click();
   }
   if(width===390){
    const pack=JSON.parse(require('node:fs').readFileSync('examples/starlight-friend.json','utf8'));
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile);
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await page.locator('#modFile').setInputFiles('examples/starlight-friend.json');await page.locator('#modList [data-pack="miguru.starlight"]').waitFor();
    await page.locator('#settingsClose').click();
    const chooseBehavior=async(person,dialogue)=>{await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();await page.locator('#profilePersonality').selectOption(person);await page.locator('#profileDialogue').selectOption(dialogue)};
    await chooseBehavior('miguru.starlight:dreamer','miguru.starlight:stargazer');
    await page.locator('#profilePreviewEvent').selectOption('chatter');await page.locator('#personalityPreview').click();
    const preview=await page.locator('#personalitySample').textContent();assert.ok(pack.dialogues[0].events.chatter.some(l=>l.join(' · ')===preview));
    await page.locator('#profileSave').click();await page.locator('#profileDialog').waitFor({state:'hidden'});
    await page.evaluate(()=>{const savedRandom=Math.random;try{Math.random=()=>0;document.querySelector('#pet').click()}finally{Math.random=savedRandom}});
    const reaction=await page.locator('#petReactions .pet-reaction').last().textContent();assert.ok(pack.dialogues[0].events.pet.some(l=>reaction.includes(l[0])),'Live petting reaction uses installed dialogue');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#profilePersonality').inputValue(),'miguru.starlight:dreamer');assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileClose').click();
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.match(await page.locator('#dialogueDescription').textContent(),/Unavailable pack/);
    assert.equal(await page.locator('#profileDialogue').inputValue(),'miguru.starlight:stargazer');await page.locator('#profileSave').click();
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await page.locator('#modList [data-pack="miguru.starlight"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();await page.locator('#profilePreviewEvent').selectOption('encourage');await page.locator('#personalityPreview').click();
    assert.equal(await page.locator('#personalitySample').textContent(),pack.dialogues[0].events.encourage[0].join(' · '));
    await page.locator('#profilePersonality').selectOption('core:custom');await page.locator('#profileDialogue').selectOption('core:default');
    const traits=page.locator('#profileTraits');if(!await traits.isVisible())await page.getByText('Customise twelve traits',{exact:true}).click();
    for(const [key,value] of Object.entries(before.traits))await page.locator('#profileTraits input[data-trait="'+key+'"]').fill(String(value));
    await page.locator('#profileSave').click();await fit('behavior mod profile');
   }
   if(width===390){
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await page.locator('#modFile').setInputFiles('examples/soft-sparkle.json');await page.locator('#modList [data-pack="miguru.sparkle"]').waitFor();
    await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();await page.locator('#soundPack').selectOption('miguru.sparkle:soft-chimes');await page.locator('#animationPack').selectOption('miguru.sparkle:soft-bounce');await page.locator('#profileSave').click();
    await page.emulateMedia({reducedMotion:'no-preference'});
    const motion=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let captured;try{pet.animate=(frames,opts)=>{captured={frames,opts};return original.call(pet,frames,opts)};pet.click();return captured}finally{pet.animate=original}});
    assert.equal(motion.opts.duration,460);assert.equal(motion.frames[1].scale,'1.12 0.92');
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#soundPack').inputValue(),'miguru.sparkle:soft-chimes');assert.equal(await page.locator('#animationPack').inputValue(),'miguru.sparkle:soft-bounce');await page.locator('#profileClose').click();
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await page.locator('#modList [data-pack="miguru.sparkle"] .mod-toggle').click();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#animationPack option:checked').textContent(),'Unavailable (preserved)');await page.locator('#profileClose').click();
    await page.emulateMedia({reducedMotion:'reduce'});
    const suppressed=await page.evaluate(()=>{const pet=document.getElementById('pet'),original=pet.animate;let calls=0;try{pet.animate=()=>{calls++;return {cancel(){}}};pet.click();return calls}finally{pet.animate=original}});
    assert.equal(suppressed,0);await page.emulateMedia({reducedMotion:'no-preference'});
   }
   if(width===390){
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await page.locator('#modFile').setInputFiles('examples/garden-study.json');await page.locator('#modList [data-pack="miguru.garden"]').waitFor();await page.locator('#settingsClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();await page.locator('#roomPack').selectOption('miguru.garden:little-garden');await page.locator('#profileSave').click();
    await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    assert.equal(await page.locator('#roomDecor').isVisible(),true);
    const roomBox=await page.locator('#roomDecor').boundingBox(),petBox=await page.locator('#pet').boundingBox();
    assert.ok(roomBox.width>0&&roomBox.y<petBox.y+petBox.height&&roomBox.y+roomBox.height>petBox.y,'Room scene overlaps companion row');
    const snapshot=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('miguru-v1'));return {learning:s.learning,wordLearning:s.wordLearning,rewards:s.rewards,friendship:s.friendship,statistics:s.statistics,milestones:s.milestones}});
    const before=await snapshot();await openArchive(page);await page.locator('#practiceOpen').click();await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').click();
    assert.equal(await page.locator('#communityJapanese').textContent(),'花');assert.equal(await page.locator('#communityAnswer').isVisible(),false);
    await page.locator('#communityReveal').click();assert.equal(await page.locator('#communityEnglish').textContent(),'flower');
    for(let i=0;i<8;i++){if(i>0)await page.locator('#communityReveal').click();await page.locator('#communityNext').click()}
    assert.equal(await page.locator('#communityCount').textContent(),'Deck complete');assert.deepEqual(await snapshot(),before);await page.locator('#practiceClose').click();
    await page.reload();await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').check();await page.locator('#settingsClose').click();assert.equal(await page.locator('#roomDecor').isVisible(),false);
    await openArchive(page);await page.locator('#practiceOpen').click();assert.equal(await page.locator('#practiceModes [data-deck="miguru.garden:garden-words"]').count(),0);await page.locator('#practiceClose').click();
    await page.locator('#profileOpen').click();await page.locator('#profileEdit').click();assert.equal(await page.locator('#roomPack').inputValue(),'miguru.garden:little-garden');assert.match(await page.locator('#roomPack option:checked').textContent(),/Unavailable/);await page.locator('#profileClose').click();
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');await page.locator('#modSafeMode').uncheck();await page.locator('#settingsClose').click();await page.waitForFunction(()=>document.getElementById('roomDecor').naturalWidth===64);await fit('community room');
   }
   if(width===390){
    const fs=require('node:fs'),pack=JSON.parse(fs.readFileSync('examples/workshop-garden.json','utf8')),dependency=JSON.parse(fs.readFileSync('examples/moon-garden.json','utf8'));
    await page.locator('#settings').click();await settingsGroup(page,'content','modManager');
    const upload=async obj=>{await settingsGroup(page,'content','modManager');await page.locator('#modFile').setInputFiles({name:'pack.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});await page.waitForFunction(()=>!document.querySelector('#modFile').disabled)};
    const row=page.locator('#modList [data-pack="miguru.workshop-garden"]'),required=page.locator('#modList [data-pack="miguru.example"]');
    await upload(pack);await row.waitFor();assert.equal(await row.getAttribute('data-active'),'false');assert.match(await row.locator('.mod-availability').textContent(),/Missing or incompatible/);
    await upload(dependency);await required.waitFor();assert.equal(await row.getAttribute('data-active'),'true');
    await settingsGroup(page,'appearance','themeStudio');
    await theme('miguru.workshop-garden:moon-garden');
    await settingsGroup(page,'content','modManager');await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='core:light');
    assert.equal(await row.getAttribute('data-active'),'false');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).themePreferences.palette),'miguru.workshop-garden:moon-garden');
    await required.locator('.mod-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    const download=page.waitForEvent('download');await row.locator('.mod-export').click();const file=await download;assert.equal(file.suggestedFilename(),'miguru.workshop-garden-v1.0.0.json');const exported=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(exported.workshop,pack.workshop);
    const downgrade=page.waitForEvent('dialog').then(async d=>{assert.match(d.message(),/Downgrade/);await d.accept()});
    await Promise.all([downgrade,upload({...dependency,manifest:{...dependency.manifest,version:'0.9.0'}})]);assert.equal(await row.getAttribute('data-active'),'false');
    const upgrade=page.waitForEvent('dialog').then(d=>d.accept());await Promise.all([upgrade,upload(dependency)]);assert.equal(await row.getAttribute('data-active'),'true');
    await page.locator('#settingsClose').click();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='miguru.workshop-garden:moon-garden');
    await page.locator('#settings').click();await settingsGroup(page,'appearance','themeStudio');await theme('core:dark');await page.locator('#settingsClose').click();await fit('portable mod manager');
   }
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));
   assert.equal(saved.profile.id,originalProfile.id);assert.equal(saved.profile.createdDay,originalProfile.createdDay);assert.equal(saved.profile.customGender,'Star spirit');assert.equal(saved.profile.personality,'core:custom');assert.equal(saved.profile.traits.stubbornness,91);
   assert.match(saved.profile.id,/^[a-f0-9]{32}$/);assert.equal(saved.profile.ageBasis,'recorded');
   const combinedRecord={level:3,due:Date.now()+100000,right:4,wrong:1,lastWrong:false,introduced:true,history:[]};const backup={format:'miguru',version:1,state:{...saved,learning:{...saved.learning,'きゃ':combinedRecord},poolMode:'custom',activeKana:[...new Set([...(saved.activeKana||[]),'きゃ'])],themePreferences:{version:1,palette:'core:peach',style:'cozy'},profile:{...saved.profile,name:'ルナ',gender:'nonbinary',pronouns:'they/them'}}};
   await page.locator('#settings').click();await settingsPage(page,'device');if(!await page.locator('#settingsPage-device details').evaluate(e=>e.open))await page.locator('#settingsPage-device details > summary').click();
   const confirmImport=page.waitForEvent('dialog').then(async d=>{assert.equal(d.type(),'confirm');await d.accept()});
   await Promise.all([confirmImport,page.locator('#importSave').setInputFiles({name:'profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))})]);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile.name==='ルナ');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).personalWords),backup.state.personalWords);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).kanjiProgress),backup.state.kanjiProgress);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).grammarProgress),backup.state.grammarProgress);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name==='ルナ'||document.getElementById('notice').textContent.includes('Import failed'),{},{timeout:8000}).catch(async e=>{throw Error('Import timeout: '+await page.locator('#notice').textContent()+'; browser errors '+errors.join('; '))});
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')).profile?.name),'ルナ',await page.locator('#notice').textContent());
   await page.locator('#appearanceChoices button').first().waitFor({state:'attached'});
   const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('miguru-v1')));assert.deepEqual(restored.learning['きゃ'],combinedRecord);assert.ok(restored.activeKana.includes('きゃ'));assert.equal(restored.poolMode,'custom');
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
  // Deterministic device-speech test double: verify UI event sequencing, not sound quality.
  const speechContext=await browser.newContext({viewport:{width:390,height:850},reducedMotion:'reduce'});
  await speechContext.addInitScript(()=>{
   const mockVoice={lang:'ja-JP',localService:true,voiceURI:'mock-ja',name:'Mock Japanese'};
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[mockVoice],speaking:false,pending:false,cancel(){},speak(u){window.__lastSpeech=u},addEventListener(){},removeEventListener(){}}});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
  });
  const speechPage=await speechContext.newPage();await speechPage.goto('http://127.0.0.1:8765/');
  await speechPage.locator('#appearanceChoices button').first().waitFor({state:'attached'});
  await openArchive(speechPage);await speechPage.locator('#studyFocusAll').click();await openArchive(speechPage);await speechPage.locator('#practiceOpen').click();await speechPage.locator('#challengeWords').click();
  assert.equal(await speechPage.locator('#challengePlay').isEnabled(),true);
  await speechPage.locator('#challengeSlow').click();assert.equal(await speechPage.evaluate(()=>window.__lastSpeech.rate),.75);
  assert.equal(await speechPage.locator('#challengeChoices button:enabled').count(),0);
  await speechPage.evaluate(()=>window.__lastSpeech.onerror({error:'synthesis-failed'}));
  assert.match(await speechPage.locator('#challengeStatus').textContent(),/did not complete/);
  assert.equal(await speechPage.locator('#challengeChoices button:enabled').count(),0);
  await speechPage.locator('#challengePlay').click();assert.equal(await speechPage.evaluate(()=>window.__lastSpeech.rate),1);
  await speechPage.evaluate(()=>window.__lastSpeech.onend());
  assert.equal(await speechPage.locator('#challengeChoices button:enabled').count(),4);
  await speechPage.locator('#challengeChoices button').first().click();assert.equal(await speechPage.locator('#challengeAnswer').isVisible(),true);
  assert.equal(await speechPage.locator('#challengeChoices button:enabled').count(),0);
  await speechPage.locator('#challengeNext').click();assert.equal(await speechPage.locator('#challengeAnswer').isVisible(),false);
  await speechPage.locator('#challengePlay').click();await speechPage.evaluate(()=>{window.__lateEnd=window.__lastSpeech.onend});
  await speechPage.locator('#challengeBack').click();await speechPage.evaluate(()=>window.__lateEnd());
  await speechPage.locator('#challengeSentences').click();assert.equal(await speechPage.locator('#challengeChoices button:enabled').count(),0);
  await speechPage.locator('#practiceClose').click();await speechContext.close();
  console.log('Mock device speech: slow/normal playback, failure, completion gating and stale callback checks passed');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
