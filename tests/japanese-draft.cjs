const assert=require('node:assert/strict');
(async()=>{
 const {EN_UI_MESSAGES,createUiTranslator,validateUiMessages}=await import('../localization.js');
 const {JA_UI_DRAFT}=await import('../locales/ja-draft.js');
 const validated=validateUiMessages(JA_UI_DRAFT);
 assert.ok(Object.isFrozen(JA_UI_DRAFT));
 assert.equal(createUiTranslator('ja',validated).t('study.feedNamed',{name:'Riku'}),'勉強してRikuにごはんをあげる');
 assert.deepEqual(Object.keys(validated).sort(),Object.keys(EN_UI_MESSAGES).sort(),'Draft must cover every currently registered UI key');
 const t=createUiTranslator('ja',validated);
 assert.equal(t.t('home.settings'),'設定');
 assert.equal(t.t('study.questions',{count:5}),'最大5問');
 assert.equal(t.t('home.subtitle',{version:'test'}),'日本語学習パートナー · vtest');
 assert.equal(t.t('shop.title',{name:'Riku'}),'Rikuのショップ');
 assert.equal(t.t('prefs.label.show-romaji'),'ローマ字を表示');
 assert.equal(t.t('prefs.label.show-english-translations'),'意味・訳を表示');
 for(const key of Object.keys(EN_UI_MESSAGES))assert.ok(/[\u3040-\u30ff\u3400-\u9fff]/.test(validated[key]),'Missing Japanese text: '+key);
 console.log('Japanese draft: '+Object.keys(validated).length+' keys, coverage and placeholders checked; linguistic review pending');
})().catch(e=>{console.error(e);process.exitCode=1});
