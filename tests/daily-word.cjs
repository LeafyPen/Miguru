const assert=require('node:assert/strict');
(async()=>{
 const {DAILY_WORDS,wordForDay,dailyWord}=await import('../daily-word.js');
 let checks=0;function check(fn){fn();checks++}
 check(()=>assert.equal(DAILY_WORDS.length,32));check(()=>assert.ok(Object.isFrozen(DAILY_WORDS)));
 const seen=new Set();
 for(const w of DAILY_WORDS){check(()=>assert.ok(Object.isFrozen(w)));check(()=>assert.ok(/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(w.reading)));check(()=>assert.ok(/^[\p{Script=Hiragana}\p{Script=Katakana}ー、。！？]+$/u.test(w.exampleReading)));check(()=>assert.ok(w.written&&w.meaning&&w.example&&w.translation));check(()=>assert.ok(!seen.has(w.written)));seen.add(w.written)}
 const start=new Date(2026,0,1,12),cycle=new Set();
 for(let i=0;i<32;i++){const d=new Date(start);d.setDate(start.getDate()+i);const a=dailyWord(d);cycle.add(a.word.written);const early=new Date(d);early.setHours(0,0,0,0);const late=new Date(d);late.setHours(23,59,59,999);check(()=>assert.deepEqual(dailyWord(early),dailyWord(late)));check(()=>assert.equal(wordForDay(a.day),a.word))}
 check(()=>assert.equal(cycle.size,32));const next=new Date(start);next.setDate(start.getDate()+32);check(()=>assert.equal(dailyWord(next).word,dailyWord(start).word));
 for(const d of ['2026-02-29','2026-04-31','2026-13-01','2026-1-1','',null,123])check(()=>assert.equal(wordForDay(d),null));
 check(()=>assert.ok(wordForDay('2024-02-29')));check(()=>assert.ok(wordForDay('1969-12-31')));check(()=>assert.equal(dailyWord(new Date(NaN)),null));
 console.log(checks+' daily-word date rotation and content structure checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
