import {kana,eligibleKana,shuffle,kanaChoices,kanaSoundGroup} from './learning.js?v=0970';
import {eligibleWords} from './words.js?v=0970';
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
 if(mode==='listening')return known.filter(k=>known.some(x=>x.script===k.script&&kanaSoundGroup(x)!==kanaSoundGroup(k)));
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
 return kanaChoices(k,practicePool(s,'listening')).map(x=>x.char);
}
export function wordTiles(s,w){
 const letters=Array.from(w.char),others=eligibleKana(s).filter(k=>k.script===w.script&&k.char.length===1&&!letters.includes(k.char)&&(s.learning[k.char]?.level||0)>=5);
 return shuffle([...letters,...shuffle(others).slice(0,3).map(k=>k.char)]).map((char,id)=>({char,id}));
}
export function pointOnPad(event,rect){return {x:Math.min(1,Math.max(0,(event.clientX-rect.left)/Math.max(1,rect.width))),y:Math.min(1,Math.max(0,(event.clientY-rect.top)/Math.max(1,rect.height)))}}
