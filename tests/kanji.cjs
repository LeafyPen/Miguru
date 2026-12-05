const assert=require('node:assert/strict');
(async()=>{
 const m=await import('../kanji.js');let count=0;const check=fn=>{fn();count++};const now=Date.UTC(2026,11,6),empty=m.normalizeKanjiProgress(undefined);
 check(()=>assert.equal(m.STARTER_KANJI.length,24));check(()=>assert.equal(new Set(m.STARTER_KANJI.map(k=>k.char)).size,24));check(()=>assert.equal(m.kanjiUnlocked(empty),1));check(()=>assert.equal(m.kanjiDue(empty,now).length,12));
 for(const k of m.STARTER_KANJI){
  check(()=>assert.match(k.char,/^\p{Script=Han}$/u));check(()=>assert.ok(k.word.includes(k.char)));check(()=>assert.match(k.reading,/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u));check(()=>assert.ok(k.radical&&k.radicalMeaning&&k.on&&k.gloss));
  for(const track of ['meaning','reading']){const q=m.kanjiQuestion(k.char,track,()=>.5);check(()=>assert.equal(q.choices.length,4));check(()=>assert.equal(new Set(q.choices).size,4));check(()=>assert.equal(q.choices.filter(x=>x===q.correct).length,1));check(()=>assert.equal(q.prompt,track==='meaning'?k.char:k.word));}
 }
 let p=m.gradeKanji(empty,'一','meaning',true,now);check(()=>assert.equal(p.records['一'].meaning.level,1));check(()=>assert.equal(p.records['一'].meaning.due,now+86400000));check(()=>assert.equal(Object.keys(empty.records).length,0));check(()=>assert.throws(()=>m.gradeKanji(p,'一','meaning',true,now)));
 p=m.gradeKanji(p,'一','reading',false,now);check(()=>assert.equal(p.records['一'].reading.level,0));check(()=>assert.equal(p.records['一'].reading.due,now+600000));check(()=>assert.equal(m.kanjiSummary(p).practised,0));
 check(()=>assert.throws(()=>m.gradeKanji(p,'七','reading',true,now)));check(()=>assert.throws(()=>m.gradeKanji(p,'一','bad',true,now)));check(()=>assert.throws(()=>m.gradeKanji(p,'一','meaning','true',now)));
 p=empty;for(let group=0;group<4;group++){for(const k of m.STARTER_KANJI.filter(x=>x.group===group))for(const track of ['meaning','reading'])p=m.gradeKanji(p,k.char,track,true,now);check(()=>assert.equal(m.kanjiUnlocked(p),Math.min(4,group+2)))}
 check(()=>assert.equal(m.kanjiSummary(p).practised,24));check(()=>assert.equal(m.kanjiDue(p,now).length,0));check(()=>assert.deepEqual(m.normalizeKanjiProgress(JSON.parse(JSON.stringify(p))),p));
 p=m.gradeKanji(p,'一','meaning',false,now+86400000);check(()=>assert.equal(m.kanjiUnlocked(p),4));check(()=>assert.equal(p.records['一'].meaning.level,0));
 for(const raw of [null,{}, {version:2,records:{}},{version:1,records:{偽:{}}},{version:1,records:{一:{bad:{}}}},{version:1,records:{一:{meaning:{level:3,due:0,correct:0,incorrect:0}}}}])check(()=>assert.throws(()=>m.normalizeKanjiProgress(raw)));
 console.log(count+' starter kanji content, staged progression, review and save checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
