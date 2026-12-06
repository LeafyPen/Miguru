const assert=require('node:assert/strict');
(async()=>{
 const {kana,baseKana,extendedKana,eligibleKana,automaticScript,kanaChoices,kanaSoundGroup,options,matches,buildQuiz,grade,migrateLearning,LEARNING_SCHEMA,MASTERY_MAX}=await import('../learning.js');
 const {listeningChoices,practicePool}=await import('../practice.js');
 assert.equal(kana.length,208);assert.equal(baseKana.length,92);assert.equal(extendedKana.length,50);assert.equal(new Set(kana.map(k=>k.char)).size,208);
 assert.deepEqual([0,1].map(s=>kana.filter(k=>k.script===s).length),[104,104]);
 const fresh={learning:{},learningSchema:LEARNING_SCHEMA};assert.equal(eligibleKana(fresh).length,46);assert.equal(automaticScript(fresh),0);
 const learned={...fresh,learning:Object.fromEntries(baseKana.filter(k=>k.script===0).map(k=>[k.char,{level:5,due:0,right:1,wrong:0}]))};
 const before=JSON.stringify(learned.learning);assert.equal(automaticScript(learned),1);assert.equal(eligibleKana(learned).length,117);assert.ok(!eligibleKana(learned).some(k=>k.char==='ガ'));assert.equal(migrateLearning(learned),false);assert.equal(JSON.stringify(learned.learning),before);
 const legacyCustom={...fresh,poolMode:'custom',activeKana:['あ','カ']};assert.deepEqual(eligibleKana(legacyCustom).map(k=>k.char),legacyCustom.activeKana);
 const custom={learning:{},learningSchema:LEARNING_SCHEMA,poolMode:'custom',activeKana:['ぢ','づ','パ'],quizLength:3};const quiz=buildQuiz(custom,1000);assert.equal(quiz.length,3);assert.deepEqual(quiz.map(k=>k.char).sort(),[...custom.activeKana].sort());for(const k of quiz)grade(custom,k,true,1000);assert.ok(quiz.every(k=>custom.learning[k.char].level===1));const roundtrip=JSON.parse(JSON.stringify(custom));assert.equal(migrateLearning(roundtrip),false);assert.deepEqual(roundtrip,custom);
 for(const k of kana){for(let i=0;i<4;i++){const choices=kanaChoices(k);assert.equal(choices.length,4);assert.equal(choices.filter(x=>x.char===k.char).length,1);assert.equal(new Set(choices.map(kanaSoundGroup)).size,4);assert.equal(options(k).filter(s=>s===k.sound).length,1)}}
 for(const [char,reading,alternate] of [['ぢ','ji','di'],['づ','zu','du'],['ヂ','ji','di'],['ヅ','zu','du']]){const k=kana.find(x=>x.char===char);assert.equal(k.sound,reading);assert.ok(matches(k,reading)&&matches(k,alternate))}
 const heard={poolMode:'custom',activeKana:['じ','ぢ','ず','づ','が'],learning:Object.fromEntries(['じ','ぢ','ず','づ','が'].map(char=>[char,{introduced:true,level:1}]))};for(const k of practicePool(heard,'listening')){const choices=listeningChoices(heard,k);assert.ok(choices.includes(k.char));assert.equal(new Set(choices.map(c=>kanaSoundGroup(kana.find(x=>x.char===c)))).size,choices.length)}
 const {milestoneMetrics}=await import('../achievements.js');const state={learning:Object.fromEntries(extendedKana.filter(k=>k.script===0).map(k=>[k.char,{level:MASTERY_MAX}])),wordLearning:{},statistics:{days:{}},rewards:{owned:[]},friendship:{xp:0}};assert.equal(milestoneMetrics(state).hiragana,0);assert.equal(milestoneMetrics(state).kana,25);
 console.log('Extended kana catalogue, staged eligibility, grading, homophone-safe choices and legacy achievement checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
