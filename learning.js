const sounds='a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
export const baseKana=['あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん','アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'].flatMap((s,script)=>Array.from(s,(char,i)=>({char,sound:sounds[i],script})));
// Original written IDs and order remain unchanged.
const voicedSounds='ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po'.split(' ');
export const extendedKana=['がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ','ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ'].flatMap((s,script)=>Array.from(s,(char,i)=>({char,sound:voicedSounds[i],script})));
export const singleKana=[...baseKana,...extendedKana];
// Standard contracted sounds: a full-size kana followed by small ya, yu or yo.
const yoonStems=['きしちにひみりぎじびぴ','キシチニヒミリギジビピ'],yoonSmall=['ゃゅょ','ャュョ'];
const yoonPrefixes=['ky','sh','ch','ny','hy','my','ry','gy','j','by','py'];
export const yoonKana=yoonStems.flatMap((stems,script)=>Array.from(stems,(stem,i)=>Array.from(yoonSmall[script],(small,j)=>({char:stem+small,sound:yoonPrefixes[i]+'auo'[j],script}))).flat());
export const kana=[...singleKana,...yoonKana];
const baseReady=(state,script)=>baseKana.filter(k=>k.script===script).every(k=>(state.learning?.[k.char]?.level||0)>=5);
export const kanaSoundGroup=k=>k.sound==='wo'?'o':k.sound;
export function kanaChoices(k,pool=kana.filter(x=>x.char.length===k.char.length)){
 const seen=new Set([kanaSoundGroup(k)]),others=[];
 for(const candidate of shuffle(pool.filter(x=>x.script===k.script&&x.char!==k.char))){const key=kanaSoundGroup(candidate);if(!seen.has(key)){seen.add(key);others.push(candidate)}if(others.length===3)break}
 return shuffle([k,...others]);
}
export const mastery=[0,10,20,30,40,50,60,70,80,90,100];
export const MASTERY_MAX=10, LEARNING_SCHEMA=2;
// Delay after achieving each level, in milliseconds. Maintenance after 100%: 60 minutes.
export const delays=[0,30000,60000,120000,180000,300000,300000,600000,900000,1200000,3600000];
const oldLevels=[0,2,4,6,8,9,10];
export function migrateLearning(state,now=Date.now()){
 if(!state.learning||typeof state.learning!=='object'||Array.isArray(state.learning))state.learning={};
 if(state.learningSchema===LEARNING_SCHEMA)return false;
 for(const k of kana){const r=state.learning[k.char];if(!r||!Number.isInteger(r.level)||r.level<0||r.level>6)continue;
   r.level=oldLevels[r.level];r.due=Math.min(Number.isFinite(r.due)?r.due:now,now+delays[r.level]);
 }
 state.learningSchema=LEARNING_SCHEMA;return true;
}
export function automaticScript(state){
 return baseReady(state,0)?1:0;
}
export function eligibleKana(state){
 if(state.poolMode==='custom'){const selected=new Set(state.activeKana||[]);return kana.filter(k=>selected.has(k.char))}
 const script=automaticScript(state),ready=[baseReady(state,0),baseReady(state,1)];const singleReady=[0,1].map(s=>singleKana.filter(k=>k.script===s).every(k=>(state.learning?.[k.char]?.level||0)>=5));return [...baseKana.filter(k=>k.script<=script),...extendedKana.filter(k=>k.script<=script&&(ready[k.script]||!!state.learning?.[k.char])),...yoonKana.filter(k=>k.script<=script&&(singleReady[k.script]||!!state.learning?.[k.char]))];
}
export function buildQuiz(state,now=Date.now(),questionLimit=state.quizLength??5){
 migrateLearning(state,now);
 const records=state.learning,pool=eligibleKana(state);
 const size=Math.max(1,Math.min(20,Math.floor(questionLimit)));
 const capacity=Math.max(1,Math.min(20,Math.floor(state.learningPoolSize??5)));
 const weak=pool.filter(k=>records[k.char]&&records[k.char].level<5);
 // Each character below 50% occupies one learning slot. A character reaching 50% frees it.
 const openings=Math.max(0,capacity-weak.length);
 const unseen=pool.filter(k=>!records[k.char]);
 const fresh=(state.poolMode==='custom'?shuffle(unseen):unseen).slice(0,openings);
 const due=pool.filter(k=>records[k.char]&&records[k.char].due<=now).sort((a,b)=>{
   const x=records[a.char],y=records[b.char];
   return Number(y.lastWrong===true)-Number(x.lastWrong===true)||Number(x.level===MASTERY_MAX)-Number(y.level===MASTERY_MAX)||x.due-y.due||x.level-y.level;
 });
 const selected=[];
 // Reserve at least one new slot when available, preventing an endless review backlog.
 const newQuota=fresh.length?Math.min(fresh.length,Math.max(1,size-due.length)):0;
 selected.push(...due.slice(0,size-newQuota),...fresh.slice(0,newQuota));
 const extras=shuffle(pool.filter(k=>records[k.char]&&!selected.includes(k)&&records[k.char].level<MASTERY_MAX)).sort((a,b)=>records[a.char].level-records[b.char].level);
 selected.push(...extras.slice(0,Math.max(0,size-selected.length)));
 // Mastered characters are only reviewed when their maintenance interval is due.
 for(const k of selected)if(!records[k.char])records[k.char]={level:0,due:now,right:0,wrong:0};
 return shuffle(selected.slice(0,size));
}
export function grade(state,k,correct,now=Date.now()){
 migrateLearning(state,now);
 gradeRecord(state.learning[k.char],correct,now);
}
export function gradeRecord(r,correct,now=Date.now()){
 if(!r)return;
 (r.history??=[]).push({at:now,ok:correct});r.history=r.history.slice(-200);
 if(correct){
   r.right++;r.lastWrong=false;
   if(now>=r.due){r.level=Math.min(MASTERY_MAX,r.level+1);r.due=now+delays[r.level]}
 }else{
   r.wrong++;r.lastWrong=true;r.level=Math.max(0,r.level-1);
   r.due=now+30000;
 }
}
export function options(k){return kanaChoices(k).map(x=>x.sound)}
export function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function matches(k,value){const a=value.trim().toLowerCase();return a===k.sound||(/^(sh|ch|j)[auo]$/.test(k.sound)&&[k.sound.replace(/^sh/,'sy').replace(/^ch/,'ty').replace(/^j/,'zy'),k.sound.replace(/^j/,'jy'),k.sound.replace(/^sh/,'shy').replace(/^ch/,'chy')].includes(a))||(['ぢ','ヂ'].includes(k.char)&&a==='di')||(['づ','ヅ'].includes(k.char)&&a==='du')||({ji:['zi'],shi:['si'],chi:['ti'],tsu:['tu'],fu:['hu'],wo:['o']}[k.sound]||[]).includes(a)}
