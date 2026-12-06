const assert=require('node:assert/strict');
(async()=>{
 const {LANGUAGES,PROPOSED_FREE_LANGUAGES,EXPANDED_LANGUAGE_ADDON,createLanguagePlan,languagePackAllowed,normalizeLanguagePreferences,resolveLanguagePreferences}=await import('../language-catalog.js');
 const plan=createLanguagePlan();
 assert.equal(LANGUAGES.length,32);assert.equal(new Set(LANGUAGES.map(x=>x.id)).size,32);
 assert.equal(plan.filter(x=>x.pack==='standard').length,14);
 assert.equal(plan.filter(x=>x.pack===EXPANDED_LANGUAGE_ADDON).length,18);
 assert.equal(plan.find(x=>x.id==='ar').direction,'rtl');
 assert.ok(Object.isFrozen(plan)&&plan.every(Object.isFrozen));
 for(const id of ['en','ja'])assert.ok(languagePackAllowed(id,null,plan));
 for(const status of [undefined,null,true,'owned','unverified','verified-not-owned','verified-owned']){
  for(const x of plan)assert.equal(languagePackAllowed(x.id,{expandedLanguages:status},plan),x.pack==='standard'||status==='verified-owned');
 }
 assert.equal(languagePackAllowed('unknown',{expandedLanguages:'verified-owned'},plan),false);
 assert.equal(languagePackAllowed('nl',{full:'verified-owned'},plan),false);
 assert.equal(languagePackAllowed('nl',{expandedLanguages:'verified-owned'},plan),true);
 const moved=createLanguagePlan(PROPOSED_FREE_LANGUAGES.filter(x=>x!=='it').concat('nl'));
 assert.ok(languagePackAllowed('nl',null,moved));assert.equal(languagePackAllowed('it',null,moved),false);
 assert.equal(languagePackAllowed('it',{expandedLanguages:'verified-owned'},moved),true);
 for(const invalid of [null,[],['en'],['ja'],['en','ja','en'],['en','ja','unknown']])assert.throws(()=>createLanguagePlan(invalid));
 const prefs={interface:'ja',explanations:'fr'};
 assert.deepEqual(normalizeLanguagePreferences(prefs),prefs);
 assert.deepEqual(normalizeLanguagePreferences({interface:'bad',explanations:'bad'}),{interface:'en',explanations:'match'});
 assert.deepEqual(resolveLanguagePreferences(prefs,['ja','fr'],null),prefs);
 assert.deepEqual(resolveLanguagePreferences(prefs,[],null),{interface:'en',explanations:'en'});
 assert.deepEqual(resolveLanguagePreferences({interface:'nl',explanations:'match'},['nl'],null),{interface:'en',explanations:'en'});
 assert.deepEqual(resolveLanguagePreferences({interface:'nl',explanations:'match'},['nl'],null,moved),{interface:'nl',explanations:'nl'});
 assert.deepEqual(resolveLanguagePreferences({interface:'nl',explanations:'it'},['nl','it'],{expandedLanguages:'verified-owned'},moved),{interface:'nl',explanations:'it'});
 assert.deepEqual(prefs,{interface:'ja',explanations:'fr'});
 console.log('Language catalogue, movable allocation, future entitlement and fallback checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
