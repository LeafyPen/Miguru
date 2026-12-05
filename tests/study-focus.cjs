const assert=require('node:assert/strict');
(async()=>{const m=await import('../study-focus.js');let n=0;const check=fn=>{fn();n++};
 check(()=>assert.equal(m.normalizeStudyFocus(undefined,true),'kana'));check(()=>assert.equal(m.normalizeStudyFocus(undefined),'all'));
 for(const bad of [null,{},'N6','n5','__proto__',0])check(()=>assert.equal(m.normalizeStudyFocus(bad),'all'));
 for(const mode of m.STUDY_FOCUSES){const v=m.studyFocusView(mode);check(()=>assert.equal(v.mode,mode));check(()=>assert.equal(v.beginner,mode==='kana'));check(()=>assert.equal(v.extra,mode!=='kana'));check(()=>assert.equal(v.future,['N4','N3','N2','N1'].includes(mode)));check(()=>assert.equal(v.tabs.includes('hiraTab'),mode==='kana'||mode==='all'));check(()=>assert.equal(v.tabs.includes('grammarTab'),mode!=='kana'));check(()=>assert.equal(v.practice.includes('writing'),mode==='kana'||mode==='all'));check(()=>assert.equal(v.practice.includes('building'),mode!=='kana'))}
 const v=m.studyFocusView('kana');v.tabs.push('bad');check(()=>assert.deepEqual(m.studyFocusView('kana').tabs,['hiraTab','kataTab']));
 console.log(n+' reversible study focus and navigation policy checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
