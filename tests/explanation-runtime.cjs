const assert=require('node:assert/strict');
(async()=>{
 const {DAILY_WORDS}=await import('../daily-word.js');
 const {createExplanationRuntime,validateExplanationPack,dailyExplanationId,DAILY_EXPLANATION_SOURCE}=await import('../explanation-runtime.js');
 const word=DAILY_WORDS[0],id=dailyExplanationId(word),before=JSON.stringify(DAILY_WORDS);
 assert.equal(Object.keys(DAILY_EXPLANATION_SOURCE).length,DAILY_WORDS.length);
 const pack={version:1,locale:'fr',entries:{[id]:{meaning:'chat'}}};
 const valid=validateExplanationPack(pack);assert.ok(Object.isFrozen(valid.entries[id]));
 const released=createExplanationRuntime('fr');assert.deepEqual(released.daily(word,'meaning'),{text:word.meaning,lang:'en'});
 const fixture=createExplanationRuntime('fr',{approved:['fr'],packs:{fr:pack}});
 assert.deepEqual(fixture.daily(word,'meaning'),{text:'chat',lang:'fr'});
 assert.deepEqual(fixture.daily(word,'translation'),{text:word.translation,lang:'en'});
 assert.deepEqual(fixture.daily({...word,meaning:'changed'},'meaning'),{text:'changed',lang:'en'});
 assert.equal(JSON.stringify(DAILY_WORDS),before);
 assert.throws(()=>fixture.daily(word,'reading'));
 for(const raw of [null,{...pack,version:2},{...pack,locale:'ar'},{...pack,entries:{bad:{meaning:'x'}}},{...pack,entries:{[id]:{reading:'x'}}},{...pack,entries:{[id]:{meaning:''}}}]){
   assert.throws(()=>validateExplanationPack(raw));
   assert.equal(createExplanationRuntime('fr',{approved:['fr'],packs:{fr:raw}}).locale,'en');
 }
 const paid={...pack,locale:'nl'};
 assert.equal(createExplanationRuntime('nl',{approved:['nl'],packs:{nl:paid}}).locale,'en');
 assert.equal(createExplanationRuntime('nl',{approved:['nl'],packs:{nl:paid},ownership:{expandedLanguages:'verified-owned'}}).locale,'nl');
 assert.equal(createExplanationRuntime('fr',{approved:['fr'],packs:{fr:paid}}).locale,'en');
 assert.deepEqual(createExplanationRuntime('ja').daily(word,'translation'),{text:word.translation,lang:'en'});
 console.log('Explanation runtime: stable IDs, text-only field validation, per-field fallback, ownership and source immutability passed');
})().catch(e=>{console.error(e);process.exitCode=1});
