const assert=require('node:assert/strict');
(async()=>{
 const {kana,singleKana,yoonKana,eligibleKana,kanaChoices,matches,buildQuiz,grade,migrateLearning,LEARNING_SCHEMA}=await import('../learning.js');
 const {practicePool,listeningChoices,wordTiles}=await import('../practice.js');
 assert.equal(yoonKana.length,66);assert.deepEqual([0,1].map(s=>yoonKana.filter(k=>k.script===s).length),[33,33]);assert.equal(new Set(yoonKana.map(k=>k.char)).size,66);
 const expected=['kya','kyu','kyo','sha','shu','sho','cha','chu','cho','nya','nyu','nyo','hya','hyu','hyo','mya','myu','myo','rya','ryu','ryo','gya','gyu','gyo','ja','ju','jo','bya','byu','byo','pya','pyu','pyo'];for(const s of [0,1])assert.deepEqual(yoonKana.filter(k=>k.script===s).map(k=>k.sound),expected);
 for(const k of yoonKana){assert.equal(k.char.length,2);assert.ok(matches(k,k.sound));assert.equal(kanaChoices(k).length,4);assert.ok(kanaChoices(k).every(x=>x.char.length===2));assert.equal(new Set(kanaChoices(k).map(x=>x.sound)).size,4)}
 for(const [c,alias] of [['しゃ','sya'],['ちゅ','tyu'],['じょ','zyo'],['ジャ','jya']])assert.ok(matches(kana.find(k=>k.char===c),alias));
 const initial={learningSchema:LEARNING_SCHEMA,learning:{}};assert.ok(!eligibleKana(initial).some(k=>k.char.length===2));
 const ready={...initial,learning:Object.fromEntries(singleKana.filter(k=>k.script===0).map(k=>[k.char,{level:5,due:1000,right:5,wrong:0}]))};assert.equal(eligibleKana(ready).filter(k=>k.char.length===2).length,33);
 const legacy={...initial,poolMode:'custom',activeKana:['あ','が','カ']};assert.deepEqual(eligibleKana(legacy).map(k=>k.char).sort(),[...legacy.activeKana].sort());
 const custom={...initial,learning:{},poolMode:'custom',activeKana:['きゃ','しゅ','チョ'],quizLength:3};const qs=buildQuiz(custom,1000);assert.equal(qs.length,3);for(const k of qs)grade(custom,k,true,1000);assert.ok(qs.every(k=>custom.learning[k.char].level===1));const copy=JSON.parse(JSON.stringify(custom));assert.equal(migrateLearning(copy),false);assert.deepEqual(copy,custom);
 assert.deepEqual(practicePool(custom,'writing').map(k=>k.char).sort(),[...custom.activeKana].sort());assert.ok(listeningChoices(custom,kana.find(k=>k.char==='きゃ')).includes('きゃ'));
 const tiles=wordTiles({...custom,activeKana:['きゃ','か','な','き'],learning:{'きゃ':{level:5},'か':{level:5},'な':{level:5},'き':{level:5}}},{char:'かな',script:0});assert.ok(tiles.every(t=>t.char.length===1));assert.equal(tiles.filter(t=>t.char==='か').length,1);
 console.log('Yoon: 66 combinations, distinct readings, unlocks, independent records, practice and save compatibility passed');
})().catch(e=>{console.error(e);process.exitCode=1});
