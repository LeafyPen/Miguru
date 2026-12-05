import {kana,eligibleKana,shuffle} from './learning.js?v=066';
import {eligibleWords} from './words.js?v=091';
export const PRACTICE_MODES=[
 {id:'writing',name:'Writing practice',symbol:'あ',description:'Trace or recall kana on a drawing pad.'},
 {id:'listening',name:'Listening practice',symbol:'♫',description:'Hear a Japanese sound and select its kana.'},
 {id:'building',name:'Word building',symbol:'本',description:'Arrange kana to spell a short word.'},
 {id:'weakness',name:'Weakness training',symbol:'↻',description:'Revisit kana you have confused or are still learning.'}
];
export function practicePool(s,mode){
 const selected=eligibleKana(s),known=selected.filter(k=>{const r=s.learning[k.char];return r&&(r.introduced||r.right||r.wrong)});
 if(mode==='writing')return selected;
 if(mode==='building')return eligibleWords(s).filter(w=>Array.from(w.char).length>=2);
 if(mode==='listening')return known.filter(k=>known.some(x=>x.script===k.script&&x.char!==k.char&&!(k.sound==='o'&&x.sound==='wo')&&!(k.sound==='wo'&&x.sound==='o')));
 if(mode==='weakness')return known.filter(k=>{const r=s.learning[k.char];return r.wrong>0||r.level<10}).sort((a,b)=>{
 const x=s.learning[a.char],y=s.learning[b.char];return Number(y.lastWrong===true)-Number(x.lastWrong===true)||(y.wrong/(y.right+y.wrong||1))-(x.wrong/(x.right+x.wrong||1))||x.level-y.level||x.due-y.due
 });
 return [];
}
export function practiceRound(s,mode,limit=5){
 const pool=practicePool(s,mode);
 return (mode==='weakness'?pool:shuffle([...pool])).slice(0,Math.max(1,Math.min(20,limit)));
}
export function listeningChoices(s,k){
 const others=practicePool(s,'listening').filter(x=>x.script===k.script&&x.char!==k.char&&!(k.sound==='o'&&x.sound==='wo')&&!(k.sound==='wo'&&x.sound==='o'));
 return shuffle([k,...shuffle(others).slice(0,3)]).map(x=>x.char);
}
export function wordTiles(s,w){
 const letters=Array.from(w.char),others=eligibleKana(s).filter(k=>k.script===w.script&&!letters.includes(k.char)&&(s.learning[k.char]?.level||0)>=5);
 return shuffle([...letters,...shuffle(others).slice(0,3).map(k=>k.char)]).map((char,id)=>({char,id}));
}
export function pointOnPad(event,rect){return {x:Math.min(1,Math.max(0,(event.clientX-rect.left)/Math.max(1,rect.width))),y:Math.min(1,Math.max(0,(event.clientY-rect.top)/Math.max(1,rect.height)))}}
