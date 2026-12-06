const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {JA_EDUCATION_DRAFT_A:pack}=await import('../locales/ja-education-draft-a.js');
 const {createExplanationRuntime,validateExplanationPack,EDUCATIONAL_EXPLANATION_SOURCE,DAILY_EXPLANATION_SOURCE,VOCABULARY_EXPLANATION_SOURCE,KANJI_EXPLANATION_SOURCE,LISTENING_EXPLANATION_SOURCE}=await import('../explanation-runtime.js');
 const {DAILY_WORDS}=await import('../daily-word.js');
 const {shortWords}=await import('../words.js');
 const {STARTER_KANJI,kanjiQuestion}=await import('../kanji.js');
 const {LISTENING_ITEMS}=await import('../listening.js');
 const source={...DAILY_EXPLANATION_SOURCE,...VOCABULARY_EXPLANATION_SOURCE,...KANJI_EXPLANATION_SOURCE,...LISTENING_EXPLANATION_SOURCE};
 const checked=validateExplanationPack(pack),view=createExplanationRuntime('ja',{approved:['ja'],packs:{ja:pack}});
 assert.equal(view.locale,'ja');
 assert.deepEqual(Object.keys(checked.entries).sort(),Object.keys(source).sort());
 const counts={};
 for(const [id,fields] of Object.entries(source)){
  assert.deepEqual(Object.keys(checked.entries[id]).sort(),Object.keys(fields).sort(),id);
  for(const [key,text] of Object.entries(checked.entries[id])){
   assert.match(text,/[\u3040-\u30ff\u3400-\u9fff]/,id+' '+key);
   assert.notEqual(text,fields[key],id+' '+key);
  }
  const domain=id.split(':')[0];counts[domain]??={records:0,fields:0};counts[domain].records++;counts[domain].fields+=Object.keys(fields).length;
 }
 const normalize=text=>text.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 for(const word of DAILY_WORDS){assert.equal(view.daily(word,'meaning').lang,'ja');assert.equal(view.daily(word,'translation').lang,'ja')}
 for(const word of shortWords){
  const label=view.vocabulary(word);assert.equal(label.lang,'ja');assert.notEqual(normalize(label.text),normalize(word.char));
 }
 for(const script of [0,1]){
  const group=shortWords.filter(w=>w.script===script),values=[...new Set(group.map(w=>w.meaning))],labels=view.vocabularyChoices(group[0],values);
  assert.ok(labels.every(x=>x.lang==='ja'),'Unambiguous vocabulary choices for script '+script);
  assert.deepEqual(labels.map(x=>x.value),values);assert.equal(new Set(labels.map(x=>normalize(x.text))).size,values.length);
  const words=group.slice(0,4);assert.equal(view.vocabularyPrompt(words[0],words.map(w=>w.char)).lang,'ja');
 }
 for(const k of STARTER_KANJI){
  for(const field of ['meaning','radicalMeaning','gloss'])assert.equal(view.kanji(k,field).lang,'ja');
  const group=STARTER_KANJI.filter(w=>w.group===k.group),values=group.map(w=>w.meaning),labels=view.kanjiChoices(k.char,values);
  assert.ok(labels.every(x=>x.lang==='ja'),'Unambiguous kanji group '+k.group);assert.deepEqual(labels.map(x=>x.value),values);
  const q=kanjiQuestion(k.char,'meaning',()=>.5),choices=view.kanjiChoices(k.char,q.choices);
  assert.equal(choices.filter(x=>x.value===q.correct).length,1);
 }
 for(const item of LISTENING_ITEMS){
  const labels=view.listeningChoices(item);assert.ok(labels.every(x=>x.lang==='ja'),item.id);
  assert.deepEqual(labels.map(x=>x.value),[item.meaning,...item.wrong]);assert.equal(new Set(labels.map(x=>normalize(x.text))).size,4);
  assert.ok(labels.every(x=>normalize(x.text)!==normalize(item.japanese)),item.id+' must not use the verbatim prompt as an option');
 }
 const release=createExplanationRuntime('ja');
 assert.equal(release.locale,'en');assert.equal(release.daily(DAILY_WORDS[0],'meaning').lang,'en');
 for(const path of ['app.js','locale-runtime.js','explanation-runtime.js','sw.js','index.html'])assert.ok(!fs.readFileSync(path,'utf8').includes('ja-education-draft-a'),path+' must not load draft');
 console.log('Japanese educational draft A:',JSON.stringify(counts),'of',Object.keys(EDUCATIONAL_EXPLANATION_SOURCE).length,'source records. Linguistic review pending.');
})().catch(e=>{console.error(e);process.exitCode=1});
