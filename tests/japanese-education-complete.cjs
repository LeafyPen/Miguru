const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {JA_EDUCATION_DRAFT_A:a}=await import('../locales/ja-education-draft-a.js');
 const {JA_EDUCATION_DRAFT_B:b}=await import('../locales/ja-education-draft-b.js');
 const {createExplanationRuntime,validateExplanationPack,EDUCATIONAL_EXPLANATION_SOURCE,EXTENDED_DIALOGUE_ENTRIES,composeDialogue,creatorDialogue,GRAMMAR_LESSON_EXPLANATION_SOURCE,GRAMMAR_EXERCISE_EXPLANATION_SOURCE,CONVERSATION_SCENARIO_EXPLANATION_SOURCE,CONVERSATION_TURN_EXPLANATION_SOURCE,CONVERSATION_RESPONSE_EXPLANATION_SOURCE,DIALOGUE_EXPLANATION_SOURCE}=await import('../explanation-runtime.js');
 const {GRAMMAR_LESSONS,grammarCheck}=await import('../grammar.js');
 const {CONVERSATION_SCENARIOS,conversationFeedback}=await import('../conversation.js');
 const source={...GRAMMAR_LESSON_EXPLANATION_SOURCE,...GRAMMAR_EXERCISE_EXPLANATION_SOURCE,...CONVERSATION_SCENARIO_EXPLANATION_SOURCE,...CONVERSATION_TURN_EXPLANATION_SOURCE,...CONVERSATION_RESPONSE_EXPLANATION_SOURCE,...DIALOGUE_EXPLANATION_SOURCE};
 assert.deepEqual(Object.keys(b.entries).sort(),Object.keys(source).sort());
 assert.ok(Object.keys(a.entries).every(id=>!Object.hasOwn(b.entries,id)),'Draft batches do not overlap');
 const pack={version:1,locale:'ja',entries:{...a.entries,...b.entries}};
 const checked=validateExplanationPack(pack),view=createExplanationRuntime('ja',{approved:['ja'],packs:{ja:pack}}),release=createExplanationRuntime('ja');
 assert.equal(view.locale,'ja');assert.equal(release.locale,'en');
 assert.deepEqual(Object.keys(checked.entries).sort(),Object.keys(EDUCATIONAL_EXPLANATION_SOURCE).sort());
 const counts={};
 for(const [id,fields] of Object.entries(EDUCATIONAL_EXPLANATION_SOURCE)){
  assert.deepEqual(Object.keys(checked.entries[id]).sort(),Object.keys(fields).sort(),id);
  for(const [key,text] of Object.entries(checked.entries[id])){
   assert.match(text,/[\u3040-\u30ff\u3400-\u9fff]/,id+' '+key);assert.notEqual(text,fields[key],id+' '+key);
  }
  const domain=id.split(':')[0];counts[domain]??={records:0,fields:0};counts[domain].records++;counts[domain].fields+=Object.keys(fields).length;
 }
 const canonical=JSON.stringify({grammar:GRAMMAR_LESSONS,conversation:CONVERSATION_SCENARIOS,dialogue:EXTENDED_DIALOGUE_ENTRIES});
 const normalize=text=>text.normalize('NFKC').trim().replace(/\s+/g,'');
 for(const lesson of GRAMMAR_LESSONS){
  for(const field of ['title','note','translation']){assert.equal(view.grammarLesson(lesson,field).lang,'ja');assert.equal(release.grammarLesson(lesson,field).text,lesson[field])}
  for(const exercise of lesson.exercises){
   for(const field of ['translation','explanation'])assert.equal(view.grammarExercise(exercise,field).lang,'ja');
   assert.notEqual(normalize(view.grammarExercise(exercise,'translation').text),normalize(exercise.kind==='build'?exercise.tiles.join(''):exercise.prompt.replace('＿',exercise.answer)),exercise.id+' target must not simply copy the full answer');
   assert.equal(grammarCheck(exercise.id,exercise.kind==='build'?exercise.tiles:exercise.answer),true);
  }
 }
 for(const scenario of CONVERSATION_SCENARIOS){
  for(const field of ['title','role','context'])assert.equal(view.conversationScenario(scenario,field).lang,'ja');
  for(const turn of scenario.turns){
   for(const field of ['meaning','goal','explanation'])assert.equal(view.conversationTurn(turn,field).lang,'ja');
   const labels=turn.options.map(response=>view.conversationResponse(turn,response));assert.ok(labels.every(x=>x.lang==='ja'));assert.equal(new Set(labels.map(x=>normalize(x.text))).size,turn.options.length);
   for(const response of turn.options)assert.equal(conversationFeedback(turn,response.id).ok,response.id===turn.answer);
  }
 }
 for(const entry of EXTENDED_DIALOGUE_ENTRIES){assert.equal(view.dialogue(entry.line).lang,'ja',entry.id);assert.equal(release.dialogue(entry.line).text,entry.line[2]);assert.notEqual(normalize(view.dialogue(entry.line).text),normalize(entry.line[0]));}
 const morning=EXTENDED_DIALOGUE_ENTRIES.find(e=>e.id==='morning').line,extra=EXTENDED_DIALOGUE_ENTRIES.find(e=>e.id==='trait.genki.arrival').line;
 const combined=composeDialogue(morning,extra);
 assert.equal(view.dialogue(combined,'Alex').lang,'ja');assert.ok(view.dialogue(combined,'Alex').text.startsWith('Alex, '));assert.equal(combined[0],morning[0]+' '+extra[0]);
 assert.deepEqual(view.dialogue(creatorDialogue([...morning])),{text:morning[2],lang:'en'});
 assert.deepEqual(view.dialogue([...combined]),{text:combined[2],lang:'en'});
 assert.equal(JSON.stringify({grammar:GRAMMAR_LESSONS,conversation:CONVERSATION_SCENARIOS,dialogue:EXTENDED_DIALOGUE_ENTRIES}),canonical);
 for(const path of ['app.js','locale-runtime.js','explanation-runtime.js','sw.js','index.html'])assert.ok(!fs.readFileSync(path,'utf8').includes('ja-education-draft-'),path+' must not load draft');
 console.log('Japanese educational draft A+B: '+Object.keys(checked.entries).length+' records, '+Object.values(checked.entries).reduce((n,v)=>n+Object.keys(v).length,0)+' fields. '+JSON.stringify(counts)+'; linguistic review pending.');
})().catch(e=>{console.error(e);process.exitCode=1});
