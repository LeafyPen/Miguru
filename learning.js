const sounds='a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
export const kana=['あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん','アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'].flatMap((s,script)=>Array.from(s,(char,i)=>({char,sound:sounds[i],script})));
export const mastery=[0,20,40,60,80,90,100];
const delays=[0,600000,86400000,259200000,604800000,1209600000,2592000000];
export function dayKey(now=Date.now()){return new Date(now).toDateString()}
export function buildQuiz(state,now=Date.now()){
 const records=state.learning; if(state.introDay!==dayKey(now)){state.introDay=dayKey(now);state.introCount=0}
 const script=kana.slice(0,46).every(k=>(records[k.char]?.level||0)>=6)?1:0;
 const pool=kana.filter(k=>state.poolMode==='custom'?(state.activeKana||[]).includes(k.char):k.script<=script);
 const due=pool.filter(k=>records[k.char]&&records[k.char].due<=now).sort((a,b)=>records[a.char].due-records[b.char].due);
 const fresh=(state.poolMode==='custom'?shuffle(pool.filter(k=>!records[k.char])):pool.filter(k=>!records[k.char])).slice(0,Math.max(0,(state.newPerDay??5)-state.introCount));
 const selected=[...due,...fresh].slice(0,state.quizLength??5);
 for(const k of selected)if(!records[k.char]){records[k.char]={level:0,due:now,right:0,wrong:0};state.introCount++}
 const extra=pool.filter(k=>records[k.char]&&!selected.includes(k)).sort((a,b)=>records[a.char].level-records[b.char].level);
 return shuffle([...selected,...extra].slice(0,state.quizLength??5));
}
export function grade(state,k,correct,now=Date.now()){
 const r=state.learning[k.char]; if(!r)return;
 (r.history??=[]).push({at:now,ok:correct});r.history=r.history.slice(-200);if(correct){r.right++;if(now>=r.due){r.level=Math.min(6,r.level+1);r.due=now+delays[r.level]}}
 else{r.wrong++;r.level=Math.max(0,r.level-1);r.due=now+600000}
}
export function options(k){const choices=[...new Set(kana.filter(x=>x.script===k.script&&x.sound!==k.sound&&!(k.sound==='wo'&&x.sound==='o')).map(x=>x.sound))];shuffle(choices);return shuffle([k.sound,...choices.slice(0,3)])}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function matches(k,value){const a=value.trim().toLowerCase();return a===k.sound||({shi:['si'],chi:['ti'],tsu:['tu'],fu:['hu'],wo:['o']}[k.sound]||[]).includes(a)}
