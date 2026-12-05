const assert=require('node:assert/strict');
(async()=>{const {weeklyRecap}=await import('../weekly-recap.js');let n=0;const check=fn=>{fn();n++};
 const now=new Date(2026,11,6,12);const row=(quizzes,answers,correct,perfect=0,estimated=false)=>({quizzes,answers,correct,perfect,estimated});
 const stats={version:1,started:'2026-11-20',days:{'2026-11-22':row(99,99,99),'2026-11-23':row(2,10,8),'2026-11-29':row(1,5,5,1),'2026-11-30':row(2,10,7),'2026-12-06':row(1,5,5,1),'2026-12-07':row(99,99,99)}};
 const before=JSON.stringify(stats),x=weeklyRecap(stats,now);
 check(()=>assert.equal(x.current.from,'2026-11-30'));check(()=>assert.equal(x.current.to,'2026-12-06'));check(()=>assert.equal(x.previous.from,'2026-11-23'));check(()=>assert.equal(x.previous.to,'2026-11-29'));
 check(()=>assert.equal(x.current.days,2));check(()=>assert.equal(x.current.quizzes,3));check(()=>assert.equal(x.current.answers,15));check(()=>assert.equal(x.current.correct,12));check(()=>assert.equal(x.current.accuracy,80));check(()=>assert.equal(x.current.perfect,1));check(()=>assert.equal(x.previous.quizzes,3));check(()=>assert.equal(x.current.partial,false));check(()=>assert.equal(x.previous.partial,false));check(()=>assert.equal(JSON.stringify(stats),before));check(()=>assert.equal(x.current.rows.length,7));
 const empty=weeklyRecap({version:1,started:'2026-12-06',days:{}},now);
 check(()=>assert.equal(empty.current.accuracy,null));check(()=>assert.equal(empty.current.days,0));check(()=>assert.equal(empty.current.partial,true));check(()=>assert.equal(empty.current.rows[6].known,true));check(()=>assert.equal(empty.current.rows[0].known,false));
 const estimate=weeklyRecap({version:1,started:'2026-11-20',days:{'2026-12-06':row(1,10,10,1,true)}},now);
 check(()=>assert.equal(estimate.current.estimated,true));check(()=>assert.equal(estimate.current.partial,true));check(()=>assert.equal(estimate.current.quizzes,1));check(()=>assert.equal(estimate.current.answers,0));check(()=>assert.equal(estimate.current.accuracy,null));
 const bad=weeklyRecap({version:1,started:'2026-11-20',days:{'2026-12-06':row(1,2,99,99)}},now);
 check(()=>assert.equal(bad.current.correct,2));check(()=>assert.equal(bad.current.perfect,1));check(()=>assert.equal(weeklyRecap(null,now).current.partial,true));check(()=>assert.equal(weeklyRecap({version:2,days:stats.days},now).current.quizzes,0));
 for(const date of [new Date(2026,0,1,12),new Date(2026,9,5,12),new Date(2026,3,6,12)]){const w=weeklyRecap(stats,date);check(()=>assert.equal(w.current.rows.length,7));check(()=>assert.equal(new Set([...w.previous.rows,...w.current.rows].map(d=>d.key)).size,14))}
 console.log(n+' weekly recap date windows, incomplete history and read-only aggregation checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
