const assert=require('node:assert/strict');
(async()=>{
 const {COMPANION_NAMES,suggestCompanionName}=await import('../name-generator.js');
 let checks=0;const check=fn=>{fn();checks++};
 check(()=>assert.ok(COMPANION_NAMES.length>=40));
 check(()=>assert.equal(new Set(COMPANION_NAMES.map(x=>x.name.toLowerCase())).size,COMPANION_NAMES.length));
 check(()=>assert.ok(Object.isFrozen(COMPANION_NAMES)));
 for(const item of COMPANION_NAMES){
  check(()=>assert.match(item.name,/^[A-Za-z]{1,40}$/));
  check(()=>assert.match(item.kana,/^[ぁ-ゖ]+$/));
  check(()=>assert.ok(Object.isFrozen(item)));
  check(()=>assert.notEqual(suggestCompanionName({current:item.name,random:()=>0}).name,item.name));
  check(()=>assert.notEqual(suggestCompanionName({previous:item.name,random:()=>0}).name,item.name));
 }
 const seen=new Set();
 for(let i=0;i<COMPANION_NAMES.length;i++)seen.add(suggestCompanionName({random:()=>(i+0.5)/COMPANION_NAMES.length}).name);
 check(()=>assert.equal(seen.size,COMPANION_NAMES.length));
 check(()=>assert.equal(suggestCompanionName({current:' ＭＯＣＨＩ ',saved:'もも',previous:'Puchi',random:()=>0}).name,'Poko'));
 check(()=>assert.equal(suggestCompanionName({random:()=>1}).name,COMPANION_NAMES.at(-1).name));
 check(()=>assert.equal(suggestCompanionName({random:()=>NaN}).name,COMPANION_NAMES[0].name));
 console.log(checks+' companion name generator checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
