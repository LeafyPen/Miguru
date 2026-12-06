const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const {createLocaleRuntime}=await import('../locale-runtime.js');
 const {JA_UI_DRAFT}=await import('../locales/ja-draft.js');
 const {EN_UI_MESSAGES}=await import('../localization.js');
 const prefs={interface:'ja',explanations:'match'};
 const release=createLocaleRuntime(prefs);
 assert.deepEqual(release.requested,prefs);assert.deepEqual(release.effective,{interface:'en',explanations:'en'});
 assert.deepEqual(release.availability,{interface:['en'],explanations:['en']});
 assert.equal(release.translator.t('home.settings'),'Settings');assert.equal(release.direction,'ltr');
 const approved={interface:['ja'],explanations:['ja']};
 const fixture=createLocaleRuntime(prefs,{approved,dictionaries:{ja:JA_UI_DRAFT}});
 assert.deepEqual(fixture.effective,{interface:'ja',explanations:'en'});assert.equal(fixture.translator.t('home.settings'),'設定');
 const attr={},root={querySelectorAll:()=>[],documentElement:{setAttribute(k,v){attr[k]=v}}};fixture.apply(root);assert.deepEqual(attr,{lang:'ja',dir:'ltr'});
 for(const dictionaries of [{},{ja:null},{ja:{'home.settings':'設定'}},{ja:{...JA_UI_DRAFT,'study.questions':'質問'}}]){
  const result=createLocaleRuntime(prefs,{approved,dictionaries});assert.equal(result.effective.interface,'en');assert.deepEqual(result.rejected,['ja']);assert.deepEqual(result.requested,prefs);
 }
 const paid={interface:'nl',explanations:'nl'},fake={nl:EN_UI_MESSAGES},paidApproved={interface:['nl'],explanations:[]};
 assert.equal(createLocaleRuntime(paid,{approved:paidApproved,dictionaries:fake}).effective.interface,'en');
 const entitled=createLocaleRuntime(paid,{approved:paidApproved,dictionaries:fake,ownership:{expandedLanguages:'verified-owned'}});
 assert.equal(entitled.effective.interface,'nl');assert.equal(entitled.effective.explanations,'en');assert.equal(entitled.direction,'ltr');
 const removed=createLocaleRuntime({interface:'ar',explanations:'ar'},{approved:{interface:['ar'],explanations:['ar']},dictionaries:{ar:EN_UI_MESSAGES},ownership:{expandedLanguages:'verified-owned'}});assert.deepEqual(removed.effective,{interface:'en',explanations:'en'});assert.deepEqual(removed.availability,{interface:['en'],explanations:['en']});
 assert.equal(createLocaleRuntime(prefs,{approved:{interface:[],explanations:[]},dictionaries:{ja:JA_UI_DRAFT}}).effective.interface,'en');
 assert.ok(!fs.readFileSync('locale-runtime.js','utf8').includes('ja-draft'));assert.ok(!fs.readFileSync('sw.js','utf8').includes('ja-draft'));
 console.log('Locale runtime: release registry, validation, fallback, entitlement, direction and draft isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1});
