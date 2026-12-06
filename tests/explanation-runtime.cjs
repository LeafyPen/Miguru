const assert=require('node:assert/strict');
(async()=>{
 const {DAILY_WORDS}=await import('../daily-word.js');
 const {createExplanationRuntime,validateExplanationPack,dailyExplanationId,DAILY_EXPLANATION_SOURCE,vocabularyExplanationId,kanjiExplanationId,VOCABULARY_EXPLANATION_SOURCE,KANJI_EXPLANATION_SOURCE,EDUCATIONAL_EXPLANATION_SOURCE,GRAMMAR_LESSON_EXPLANATION_SOURCE,GRAMMAR_EXERCISE_EXPLANATION_SOURCE,CONVERSATION_SCENARIO_EXPLANATION_SOURCE,CONVERSATION_TURN_EXPLANATION_SOURCE,CONVERSATION_RESPONSE_EXPLANATION_SOURCE,grammarLessonExplanationId,grammarExerciseExplanationId,conversationScenarioExplanationId,conversationTurnExplanationId,conversationResponseExplanationId}=await import('../explanation-runtime.js');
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
 assert.equal(Object.keys(EDUCATIONAL_EXPLANATION_SOURCE).length,Object.keys(DAILY_EXPLANATION_SOURCE).length+Object.keys(VOCABULARY_EXPLANATION_SOURCE).length+Object.keys(KANJI_EXPLANATION_SOURCE).length+Object.keys(GRAMMAR_LESSON_EXPLANATION_SOURCE).length+Object.keys(GRAMMAR_EXERCISE_EXPLANATION_SOURCE).length+Object.keys(CONVERSATION_SCENARIO_EXPLANATION_SOURCE).length+Object.keys(CONVERSATION_TURN_EXPLANATION_SOURCE).length+Object.keys(CONVERSATION_RESPONSE_EXPLANATION_SOURCE).length);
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
 console.log('Explanation runtime: stable IDs, text-only field validation, per-field fallback, ownership and source immutability passed');
})().catch(e=>{console.error(e);process.exitCode=1});
