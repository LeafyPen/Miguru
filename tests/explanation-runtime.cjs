const assert=require('node:assert/strict');
(async()=>{
 const {DAILY_WORDS}=await import('../daily-word.js');
 const {createExplanationRuntime,validateExplanationPack,dailyExplanationId,DAILY_EXPLANATION_SOURCE,vocabularyExplanationId,kanjiExplanationId,VOCABULARY_EXPLANATION_SOURCE,KANJI_EXPLANATION_SOURCE,EDUCATIONAL_EXPLANATION_SOURCE,GRAMMAR_LESSON_EXPLANATION_SOURCE,GRAMMAR_EXERCISE_EXPLANATION_SOURCE,CONVERSATION_SCENARIO_EXPLANATION_SOURCE,CONVERSATION_TURN_EXPLANATION_SOURCE,CONVERSATION_RESPONSE_EXPLANATION_SOURCE,grammarLessonExplanationId,grammarExerciseExplanationId,conversationScenarioExplanationId,conversationTurnExplanationId,conversationResponseExplanationId,LISTENING_EXPLANATION_SOURCE,listeningExplanationId,DIALOGUE_EXPLANATION_SOURCE,dialogueExplanationId}=await import('../explanation-runtime.js');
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
 assert.equal(Object.keys(EDUCATIONAL_EXPLANATION_SOURCE).length,Object.keys(DAILY_EXPLANATION_SOURCE).length+Object.keys(VOCABULARY_EXPLANATION_SOURCE).length+Object.keys(KANJI_EXPLANATION_SOURCE).length+Object.keys(GRAMMAR_LESSON_EXPLANATION_SOURCE).length+Object.keys(GRAMMAR_EXERCISE_EXPLANATION_SOURCE).length+Object.keys(CONVERSATION_SCENARIO_EXPLANATION_SOURCE).length+Object.keys(CONVERSATION_TURN_EXPLANATION_SOURCE).length+Object.keys(CONVERSATION_RESPONSE_EXPLANATION_SOURCE).length+Object.keys(LISTENING_EXPLANATION_SOURCE).length+Object.keys(DIALOGUE_EXPLANATION_SOURCE).length);
 const view=createExplanationRuntime('fr',{approved:['fr'],packs:{fr:extended}});
 assert.deepEqual(view.vocabulary(vocab),{text:'amour',lang:'fr'});assert.deepEqual(view.kanji(kanji,'gloss'),{text:'une chose',lang:'fr'});
 assert.deepEqual(view.kanji({...kanji,gloss:'changed'},'gloss'),{text:'changed',lang:'en'});
 assert.throws(()=>validateExplanationPack({...extended,entries:{[vid]:{gloss:'not allowed'}}}));
 assert.throws(()=>validateExplanationPack({...extended,entries:{[kid]:{reading:'not allowed'}}}));
 assert.throws(()=>view.kanji(kanji,'reading'));assert.equal(JSON.stringify([shortWords,STARTER_KANJI]),original);
 assert.equal(kanjiQuestion(kanji.char,'meaning').correct,kanji.meaning);
 const {GRAMMAR_LESSONS,grammarCheck}=await import('../grammar.js');
 const {CONVERSATION_SCENARIOS,conversationFeedback}=await import('../conversation.js');
 const lesson=GRAMMAR_LESSONS[0],exercise=lesson.exercises[0],scenario=CONVERSATION_SCENARIOS[0],turn=scenario.turns[0],response=turn.options[0];
 const beforeContent=JSON.stringify([GRAMMAR_LESSONS,CONVERSATION_SCENARIOS]);
 const educational={version:1,locale:'fr',entries:{
  [grammarLessonExplanationId(lesson)]:{note:'Une note de grammaire.'},
  [grammarExerciseExplanationId(exercise)]:{translation:'Je suis étudiant.'},
  [conversationScenarioExplanationId(scenario)]:{title:'Faire connaissance'},
  [conversationTurnExplanationId(turn)]:{meaning:'Enchanté.',goal:'Répondez à la salutation.'},
  [conversationResponseExplanationId(turn,response)]:{meaning:'Enchanté également.'}
 }};
 const display=createExplanationRuntime('fr',{approved:['fr'],packs:{fr:educational}});
 assert.deepEqual(display.grammarLesson(lesson,'note'),{text:'Une note de grammaire.',lang:'fr'});
 assert.deepEqual(display.grammarExercise(exercise,'translation'),{text:'Je suis étudiant.',lang:'fr'});
 assert.deepEqual(display.conversationScenario(scenario,'title'),{text:'Faire connaissance',lang:'fr'});
 assert.deepEqual(display.conversationTurn(turn,'meaning'),{text:'Enchanté.',lang:'fr'});
 assert.deepEqual(display.conversationResponse(turn,response),{text:'Enchanté également.',lang:'fr'});
 assert.deepEqual(display.conversationResponse(scenario.turns[1],scenario.turns[1].options[0]),{text:scenario.turns[1].options[0].meaning,lang:'en'});
 assert.throws(()=>validateExplanationPack({...educational,entries:{[grammarExerciseExplanationId(exercise)]:{answer:'wrong'}}}));
 assert.throws(()=>validateExplanationPack({...educational,entries:{[conversationTurnExplanationId(turn)]:{answer:'response-1'}}}));
 assert.throws(()=>validateExplanationPack({...educational,entries:{[conversationResponseExplanationId(turn,response)]:{japanese:'改変'}}}));
 assert.ok(grammarCheck(exercise.id,exercise.answer));assert.ok(conversationFeedback(turn,response.id).ok);
 assert.equal(JSON.stringify([GRAMMAR_LESSONS,CONVERSATION_SCENARIOS]),beforeContent);
 const {LISTENING_ITEMS,listeningRound}=await import('../listening.js');
 const item=LISTENING_ITEMS[0],lid=listeningExplanationId(item),snapshot=JSON.stringify(LISTENING_ITEMS);
 const translated={meaning:'Eau',wrong0:'Feu',wrong1:'Thé',wrong2:'Lait'};
 const makeView=fields=>createExplanationRuntime('fr',{approved:['fr'],packs:{fr:{version:1,locale:'fr',entries:{[lid]:fields}}}});
 const originalLabels=[item.meaning,...item.wrong];
 const localized=makeView(translated).listeningChoices(item);
 assert.deepEqual(localized.map(x=>x.value),originalLabels);assert.deepEqual(localized.map(x=>x.text),Object.values(translated));assert.ok(localized.every(x=>x.lang==='fr'));
 for(const fields of [{meaning:'Eau'},{...translated,wrong1:' eau '},{...translated,wrong0:'Ｅａｕ'},{...translated,wrong2:''}]){
  const fallback=makeView(fields).listeningChoices(item);assert.deepEqual(fallback.map(x=>x.text),originalLabels);assert.ok(fallback.every(x=>x.lang==='en'));
 }
 assert.deepEqual(makeView(translated).listeningChoices({...item,meaning:'Changed'}).map(x=>x.text),['Changed',...item.wrong]);
 const randomized=listeningRound('word',()=>0.5).find(x=>x.id===item.id);
 assert.equal(randomized.choices.find(x=>x===item.meaning),localized[0].value);
 assert.throws(()=>validateExplanationPack({version:1,locale:'fr',entries:{[lid]:{answer:'Eau'}}}));
 assert.equal(JSON.stringify(LISTENING_ITEMS),snapshot);
 const choices=shortWords.filter(w=>w.script===vocab.script).slice(0,4);
 const labels=choices.map((w,i)=>'Option '+(i+1));
 const all={version:1,locale:'fr',entries:Object.fromEntries(choices.map((w,i)=>[vocabularyExplanationId(w),{meaning:labels[i]}]))};
 const build=pack=>createExplanationRuntime('fr',{approved:['fr'],packs:{fr:pack}});
 const values=choices.map(w=>w.meaning),shown=build(all).vocabularyChoices(choices[0],values);
 assert.deepEqual(shown.map(x=>x.value),values);assert.deepEqual(shown.map(x=>x.text),labels);
 assert.equal(build(all).vocabularyPrompt(choices[0],choices.map(w=>w.char)).text,labels[0]);
 const incomplete={...all,entries:{[vocabularyExplanationId(choices[0])]:{meaning:'Seul'}}};
 assert.deepEqual(build(incomplete).vocabularyChoices(choices[0],values).map(x=>x.text),values);
 const duplicate={...all,entries:Object.fromEntries(choices.map(w=>[vocabularyExplanationId(w),{meaning:'Même'}]))};
 assert.deepEqual(build(duplicate).vocabularyChoices(choices[0],values).map(x=>x.text),values);
 assert.equal(build(duplicate).vocabularyPrompt(choices[0],choices.map(w=>w.char)).text,choices[0].meaning);
 const q=kanjiQuestion(kanji.char,'meaning',()=>0.5),group=STARTER_KANJI.filter(k=>k.group===kanji.group);
 const kanjiPack={version:1,locale:'fr',entries:Object.fromEntries(group.map((k,i)=>[kanjiExplanationId(k),{meaning:'Nombre '+i}]))};
 const displayed=build(kanjiPack).kanjiChoices(kanji.char,q.choices);
 assert.deepEqual(displayed.map(x=>x.value),q.choices);assert.ok(displayed.every(x=>x.lang==='fr'));
 assert.equal(displayed.filter(x=>x.value===q.correct).length,1);
 assert.deepEqual(createExplanationRuntime().kanjiChoices(kanji.char,q.choices).map(x=>x.text),q.choices);
 const {lines,CORE_DIALOGUE_ENTRIES}=await import('../dialogue.js');
 const greeting=CORE_DIALOGUE_ENTRIES.find(entry=>entry.id==='morning'),greetingId=dialogueExplanationId(greeting);
 const beforeDialogue=JSON.stringify(lines);
 assert.equal(Object.keys(DIALOGUE_EXPLANATION_SOURCE).length,CORE_DIALOGUE_ENTRIES.length);
 assert.equal(new Set(CORE_DIALOGUE_ENTRIES.map(e=>JSON.stringify(e.line))).size,CORE_DIALOGUE_ENTRIES.length);
 const dialoguePack={version:1,locale:'fr',entries:{[greetingId]:{meaning:'Bonjour !'}}};
 const voiceView=createExplanationRuntime('fr',{approved:['fr'],packs:{fr:dialoguePack}});
 assert.deepEqual(voiceView.dialogue(lines.morning),{text:'Bonjour !',lang:'fr'});
 assert.deepEqual(voiceView.dialogue([...lines.morning],'Alex'),{text:'Alex, Bonjour !',lang:'fr'});
 assert.deepEqual(voiceView.dialogue(lines.morning,'<name>'),{text:'<name>, Bonjour !',lang:'fr'});
 assert.deepEqual(voiceView.dialogue(lines.thanks),{text:lines.thanks[2],lang:'en'});
 assert.deepEqual(voiceView.dialogue([...lines.morning.slice(0,2),'Changed']),{text:'Changed',lang:'en'});
 assert.deepEqual(createExplanationRuntime().dialogue(lines.morning,'Alex'),{text:'Alex, '+lines.morning[2],lang:'en'});
 assert.throws(()=>validateExplanationPack({...dialoguePack,entries:{[greetingId]:{japanese:'変更'}}}));
 assert.equal(JSON.stringify(lines),beforeDialogue);
 console.log('Explanation runtime: stable IDs, text-only field validation, per-field fallback, ownership and source immutability passed');
})().catch(e=>{console.error(e);process.exitCode=1});
