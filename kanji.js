// Starter kanji curriculum. Contextual readings, not a list of every possible reading.
const kanjiRows=[
 ['一','one','一','one','いち','ひと','一つ','ひとつ','one thing'],
 ['二','two','二','two','に','ふた','二つ','ふたつ','two things'],
 ['三','three','一','one','さん','み','三つ','みっつ','three things'],
 ['四','four','囗','enclosure','し','よん・よ','四つ','よっつ','four things'],
 ['五','five','二','two','ご','いつ','五つ','いつつ','five things'],
 ['六','six','八','eight','ろく','む','六つ','むっつ','six things'],
 ['七','seven','一','one','しち','なな','七つ','ななつ','seven things'],
 ['八','eight','八','eight','はち','や','八つ','やっつ','eight things'],
 ['九','nine','乙','second','きゅう・く','ここの','九つ','ここのつ','nine things'],
 ['十','ten','十','ten','じゅう','とお','十','とお','ten things'],
 ['百','hundred','白','white','ひゃく','','百円','ひゃくえん','100 yen'],
 ['千','thousand','十','ten','せん','ち','千円','せんえん','1,000 yen'],
 ['日','sun; day','日','sun','にち・じつ','ひ・か','日曜日','にちようび','Sunday'],
 ['月','moon; month','月','moon','げつ・がつ','つき','月曜日','げつようび','Monday'],
 ['火','fire','火','fire','か','ひ','火曜日','かようび','Tuesday'],
 ['水','water','水','water','すい','みず','水曜日','すいようび','Wednesday'],
 ['木','tree; wood','木','tree','もく・ぼく','き','木曜日','もくようび','Thursday'],
 ['金','gold; money','金','gold','きん・こん','かね','金曜日','きんようび','Friday'],
 ['人','person','人','person','じん・にん','ひと','日本人','にほんじん','Japanese person'],
 ['山','mountain','山','mountain','さん','やま','山','やま','mountain'],
 ['川','river','巛','river','せん','かわ','川','かわ','river'],
 ['口','mouth','口','mouth','こう・く','くち','入口','いりぐち','entrance'],
 ['目','eye','目','eye','もく','め','目','め','eye'],
 ['田','rice field','田','field','でん','た','田んぼ','たんぼ','rice paddy']
];
export const KANJI_GROUPS=Object.freeze(['Numbers 1–6','Numbers 7–1,000','Nature & weekdays','People & surroundings']);
export const STARTER_KANJI=Object.freeze(kanjiRows.map(([char,meaning,radical,radicalMeaning,on,kun,word,reading,gloss],i)=>Object.freeze({char,meaning,radical,radicalMeaning,on,kun,word,reading,gloss,group:Math.floor(i/6)})));
const kanjiTracks=['meaning','reading'],kanjiIntervals=[0,86400000,3*86400000,7*86400000];
const kanjiTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000;
const kanjiCount=n=>Number.isSafeInteger(n)&&n>=0;
export function normalizeKanjiProgress(raw){
 if(raw===undefined)return {version:1,records:{}};
 if(!raw||raw.version!==1||!raw.records||typeof raw.records!=='object'||Array.isArray(raw.records))throw Error('Unsupported or invalid kanji progress.');
 const records={};
 for(const [char,record] of Object.entries(raw.records)){
  if(!STARTER_KANJI.some(k=>k.char===char)||!record||typeof record!=='object'||Object.keys(record).some(k=>!kanjiTracks.includes(k)))throw Error('Invalid kanji record.');
  const tracks={};
  for(const track of kanjiTracks){const x=record[track];if(x===undefined)continue;
   if(!x||!Number.isInteger(x.level)||x.level<0||x.level>3||!kanjiTime(x.due)||!kanjiCount(x.correct)||!kanjiCount(x.incorrect)||x.level>x.correct)throw Error('Invalid kanji review record.');
   tracks[track]={level:x.level,due:x.due,correct:x.correct,incorrect:x.incorrect};
  }
  records[char]=tracks;
 }
 return {version:1,records};
}
export function kanjiUnlocked(raw){
 const p=normalizeKanjiProgress(raw);
 let count=1;
 while(count<KANJI_GROUPS.length&&STARTER_KANJI.filter(k=>k.group===count-1).every(k=>kanjiTracks.every(t=>(p.records[k.char]?.[t]?.correct||0)>0)))count++;
 return count;
}
export function kanjiDue(raw,now=Date.now(),group=null){
 const p=normalizeKanjiProgress(raw),unlocked=kanjiUnlocked(p);
 return STARTER_KANJI.filter(k=>k.group<unlocked&&(group===null||k.group===group)).flatMap(k=>kanjiTracks.filter(t=>!p.records[k.char]?.[t]||p.records[k.char][t].due<=now).map(track=>({char:k.char,track,due:p.records[k.char]?.[track]?.due??0}))).sort((a,b)=>a.due-b.due);
}
export function kanjiQuestion(char,track,random=Math.random){
 const k=STARTER_KANJI.find(x=>x.char===char);if(!k||!kanjiTracks.includes(track))throw Error('Invalid kanji question.');
 const value=x=>track==='meaning'?x.meaning:x.reading;
 const correct=value(k),other=[...new Set(STARTER_KANJI.filter(x=>x.group===k.group&&x.char!==char).map(value))].filter(x=>x!==correct);
 const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 return {char,track,prompt:track==='meaning'?k.char:k.word,correct,choices:mix([correct,...mix(other).slice(0,3)])};
}
export function gradeKanji(raw,char,track,answer,now=Date.now()){
 const p=normalizeKanjiProgress(raw),k=STARTER_KANJI.find(x=>x.char===char);
 if(!k||!kanjiTracks.includes(track)||typeof answer!=='boolean'||!kanjiTime(now)||k.group>=kanjiUnlocked(p))throw Error('Invalid or locked kanji review.');
 const old=p.records[char]?.[track]||{level:0,due:0,correct:0,incorrect:0};
 if(old.due>now)throw Error('This review is not due yet.');
 const level=answer?Math.min(3,old.level+1):Math.max(0,old.level-1);
 const next={level,due:Math.min(8640000000000000,now+(answer?kanjiIntervals[level]:600000)),correct:Math.min(Number.MAX_SAFE_INTEGER,old.correct+Number(answer)),incorrect:Math.min(Number.MAX_SAFE_INTEGER,old.incorrect+Number(!answer))};
 return {...p,records:{...p.records,[char]:{...p.records[char],[track]:next}}};
}
export function kanjiSummary(raw){
 const p=normalizeKanjiProgress(raw),unlocked=kanjiUnlocked(p);
 return {unlocked,introduced:STARTER_KANJI.filter(k=>kanjiTracks.some(t=>p.records[k.char]?.[t])).length,practised:STARTER_KANJI.filter(k=>kanjiTracks.every(t=>p.records[k.char]?.[t]?.correct>0)).length,levelThree:STARTER_KANJI.filter(k=>kanjiTracks.every(t=>p.records[k.char]?.[t]?.level===3)).length};
}
