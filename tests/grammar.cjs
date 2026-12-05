const assert=require('node:assert/strict');
(async()=>{
 const m=await import('../grammar.js');let count=0;const check=fn=>{fn();count++};const empty=m.normalizeGrammarProgress(undefined);
 check(()=>assert.equal(m.GRAMMAR_LESSONS.length,6));check(()=>assert.equal(m.grammarSummary(empty).totalExercises,18));
 check(()=>assert.equal(m.grammarLessonAvailable(empty,'topic'),true));check(()=>assert.equal(m.grammarLessonAvailable(empty,'object'),false));
 check(()=>assert.equal(m.grammarLessonAvailable(empty,'no-such-lesson'),false));
 const ids=new Set();let p=empty;
 for(const l of m.GRAMMAR_LESSONS){
  check(()=>assert.ok(l.example&&l.reading&&l.translation&&l.note));check(()=>assert.equal(m.grammarLessonAvailable(p,l.id),true));
  for(const e of l.exercises){
   check(()=>assert.ok(!ids.has(e.id)));ids.add(e.id);check(()=>assert.ok(e.translation&&e.explanation));
   const answer=e.kind==='choice'?e.answer:e.tiles;
   const wrong=e.kind==='choice'?e.options.find(o=>o!==e.answer):[...e.tiles].reverse();
   check(()=>assert.equal(m.grammarCheck(e.id,answer),true));check(()=>assert.equal(m.grammarCheck(e.id,wrong),false));
   check(()=>assert.throws(()=>m.grammarCheck(e.id,e.kind==='choice'?'invalid':e.tiles.slice(1))));
   if(e.kind==='build')check(()=>assert.throws(()=>m.grammarCheck(e.id,e.tiles.map(()=>e.tiles[0]))));
   p=m.recordGrammarAnswer(p,e.id,wrong);check(()=>assert.equal(p.records[e.id].incorrect,1));check(()=>assert.equal(p.records[e.id].correct,0));
   p=m.recordGrammarAnswer(p,e.id,answer);check(()=>assert.equal(p.records[e.id].correct,1));
  }
  check(()=>assert.ok(m.grammarSummary(p).completed.includes(l.id)));
 }
 check(()=>assert.equal(m.grammarSummary(p).completed.length,6));check(()=>assert.equal(m.grammarSummary(p).correctExercises,18));
 check(()=>assert.deepEqual(m.normalizeGrammarProgress(JSON.parse(JSON.stringify(p))),p));check(()=>assert.deepEqual(empty,{version:1,records:{}}));
 p=m.recordGrammarAnswer(p,'topic-1','を');check(()=>assert.equal(m.grammarLessonAvailable(p,'verb-time'),true));
 check(()=>assert.throws(()=>m.recordGrammarAnswer(empty,'object-1','を')));check(()=>assert.throws(()=>m.recordGrammarAnswer(empty,'bad','は')));
 for(const raw of [null,{}, {version:2,records:{}},{version:1,records:{bad:{correct:1,incorrect:0}}},{version:1,records:{'topic-1':{correct:-1,incorrect:0}}},{version:1,records:{'topic-1':{correct:0,incorrect:0}}},{version:1,records:{'topic-1':{correct:1.5,incorrect:0}}}])check(()=>assert.throws(()=>m.normalizeGrammarProgress(raw)));
 console.log(count+' introductory grammar content, sentence assembly, progression and save checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
