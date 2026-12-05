// Personal study records are separate from built-in curriculum, rewards and achievements.
export const PERSONAL_WORD_LIMIT=250;
const fields=['written','reading','meaning','note'];
const intervals=[0,1,3,7,14,30,60].map(d=>d*86400000);
function textField(value,max,optional=false){
 if(typeof value!=='string'||/[\p{Cc}\p{Cf}<>]/u.test(value))throw Error('Use plain text without markup or control characters.');
 const text=value.normalize('NFC').trim();
 if((!optional&&!text)||Array.from(text).length>max)throw Error('Check the field length (maximum '+max+' characters).');
 return text;
}
export function validatePersonalWord(raw){
 if(!raw||typeof raw!=='object')throw Error('Invalid word.');
 const written=textField(raw.written,80),reading=textField(raw.reading,120),meaning=textField(raw.meaning,160),note=textField(raw.note??'',240,true);
 if(!/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(written))throw Error('Enter a Japanese written form.');
 if(!/^[\p{Script=Hiragana}\p{Script=Katakana}ー・ 　]+$/u.test(reading)||! /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(reading))throw Error('Enter the reading in hiragana or katakana.');
 return {written,reading,meaning,note};
}
const identity=w=>JSON.stringify([w.written.normalize('NFKC'),w.reading.normalize('NFKC')]);
const validId=id=>typeof id==='string'&&/^pw-[1-9]\d{0,14}$/.test(id);
const validTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000;
export function normalizePersonalWords(raw){
 if(raw===undefined)return {version:1,nextId:1,words:[]};
 if(!raw||raw.version!==1||!Array.isArray(raw.words)||raw.words.length>PERSONAL_WORD_LIMIT||!Number.isSafeInteger(raw.nextId)||raw.nextId<1||raw.nextId>999999999999999)throw Error('Unsupported or invalid personal vocabulary data.');
 const ids=new Set(),keys=new Set(),words=[];
 for(const entry of raw.words){
  const word=validatePersonalWord(entry);
  if(!validId(entry.id)||ids.has(entry.id)||keys.has(identity(word))||Number(entry.id.slice(3))>=raw.nextId||!Number.isInteger(entry.level)||entry.level<0||entry.level>6||!validTime(entry.due)||!Number.isSafeInteger(entry.reviews)||entry.reviews<0)throw Error('Invalid personal vocabulary record.');
  ids.add(entry.id);keys.add(identity(word));words.push({...word,id:entry.id,level:entry.level,due:entry.due,reviews:entry.reviews});
 }
 return {version:1,nextId:raw.nextId,words};
}
export function addPersonalWord(raw,input,now=Date.now()){
 const lib=normalizePersonalWords(raw),word=validatePersonalWord(input);
 if(lib.words.length>=PERSONAL_WORD_LIMIT||lib.nextId>=999999999999999)throw Error('Personal notebook is full.');
 if(lib.words.some(w=>identity(w)===identity(word)))throw Error('This spelling and reading are already in My words.');
 if(!validTime(now))throw Error('Invalid review time.');
 const entry={...word,id:'pw-'+lib.nextId,level:0,due:now,reviews:0};return {...lib,nextId:lib.nextId+1,words:[...lib.words,entry]};
}
export function editPersonalWord(raw,id,input,now=Date.now()){
 const lib=normalizePersonalWords(raw),word=validatePersonalWord(input),old=lib.words.find(w=>w.id===id);
 if(!old||!validTime(now))throw Error('Word unavailable.');
 if(lib.words.some(w=>w.id!==id&&identity(w)===identity(word)))throw Error('This spelling and reading are already in My words.');
 // Meaning, reading or spelling changes invalidate previous recall ratings; note-only edits preserve them.
 const changed=fields.slice(0,3).some(k=>old[k]!==word[k]);
 return {...lib,words:lib.words.map(w=>w.id===id?{...w,...word,...(changed?{level:0,due:now,reviews:0}:{})}:w)};
}
export function removePersonalWord(raw,id){
 const lib=normalizePersonalWords(raw);if(!lib.words.some(w=>w.id===id))throw Error('Word unavailable.');
 return {...lib,words:lib.words.filter(w=>w.id!==id)};
}
export function personalDue(raw,now=Date.now()){
 const lib=normalizePersonalWords(raw);return lib.words.filter(w=>w.due<=now).sort((a,b)=>a.due-b.due||Number(a.id.slice(3))-Number(b.id.slice(3)));
}
export function ratePersonalWord(raw,id,rating,now=Date.now()){
 const lib=normalizePersonalWords(raw),old=lib.words.find(w=>w.id===id);
 if(!old||!validTime(now)||!['again','remembered'].includes(rating))throw Error('Invalid review.');
 const level=rating==='again'?Math.max(0,old.level-1):Math.min(6,old.level+1);
 const due=Math.min(8640000000000000,now+(rating==='again'?600000:intervals[level]));
 return {...lib,words:lib.words.map(w=>w.id===id?{...w,level,due,reviews:Math.min(Number.MAX_SAFE_INTEGER,w.reviews+1)}:w)};
}
