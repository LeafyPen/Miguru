const assert=require('node:assert/strict');
(async()=>{
 const {DAILY_WORDS}=await import('../daily-word.js');
 const {createExplanationRuntime,validateExplanationPack,dailyExplanationId,DAILY_EXPLANATION_SOURCE,vocabularyExplanationId,kanjiExplanationId,VOCABULARY_EXPLANATION_SOURCE,KANJI_EXPLANATION_SOURCE,EDUCATIONAL_EXPLANATION_SOURCE}=await import('../explanation-runtime.js');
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
 const {shortWords,wordOptions}=await import('../words.js');const {STARTER_KANJI,kanjiQuestion}=await import('../kanji.js');
 const vocab=shortWords[0],kanji=STARTER_KANJI[0],vid=vocabularyExplanationId(vocab),kid=kanjiExplanationId(kanji);
 const original=JSON.stringify([shortWords,STARTER_KANJI]);
 const extended={version:1,locale:'fr',entries:{[vid]:{meaning:'amour'},[kid]:{meaning:'un',radicalMeaning:'un',gloss:'une chose'}}};
 assert.equal(Object.keys(VOCABULARY_EXPLANATION_SOURCE).length,shortWords.length);assert.equal(Object.keys(KANJI_EXPLANATION_SOURCE).length,STARTER_KANJI.length);
 assert.equal(Object.keys(EDUCATIONAL_EXPLANATION_SOURCE).length,DAILY_WORDS.length+shortWords.length+STARTER_KANJI.length);
 const view=createExplanationRuntime('fr',{approved:['fr'],packs:{fr:extended}});
 assert.deepEqual(view.vocabulary(vocab),{text:'amour',lang:'fr'});assert.deepEqual(view.kanji(kanji,'gloss'),{text:'une chose',lang:'fr'});
 assert.deepEqual(view.kanji({...kanji,gloss:'changed'},'gloss'),{text:'changed',lang:'en'});
 assert.throws(()=>validateExplanationPack({...extended,entries:{[vid]:{gloss:'not allowed'}}}));
 assert.throws(()=>validateExplanationPack({...extended,entries:{[kid]:{reading:'not allowed'}}}));
 assert.throws(()=>view.kanji(kanji,'reading'));assert.equal(JSON.stringify([shortWords,STARTER_KANJI]),original);
 assert.equal(kanjiQuestion(kanji.char,'meaning').correct,kanji.meaning);
 console.log('Explanation runtime: stable IDs, text-only field validation, per-field fallback, ownership and source immutability passed');
})().catch(e=>{console.error(e);process.exitCode=1});
