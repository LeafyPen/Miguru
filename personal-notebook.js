
// Personal notebook view controller: all mutations go through the app's transactional save callback.
import {normalizePersonalWords,addPersonalWord,editPersonalWord,removePersonalWord,personalDue,ratePersonalWord,PERSONAL_WORD_LIMIT} from './personal-words.js?v=0929';
export function mountPersonalWords(get,commit,play,canPlay){
 const el=id=>document.getElementById(id);
 let editId=null,queue=[],reviewIndex=0,reviewCard=null;
 const status=msg=>{el('personalStatus').textContent=msg};
 function library(){return normalizePersonalWords(get())}
 function write(next){if(!commit(next))throw Error('Saving unavailable. Your words have not changed.')}
 function show(mode){el('personalControls').hidden=mode!=='list';el('personalForm').hidden=mode!=='form';el('personalRound').hidden=mode!=='review'}
 function render(){
  show('list');editId=null;queue=[];reviewCard=null;
  const list=el('personalList');list.replaceChildren();status('');
  try{
   const lib=library(),due=personalDue(lib),q=el('personalSearch').value.normalize('NFKC').toLowerCase().trim();
   el('personalCount').textContent=lib.words.length+' / '+PERSONAL_WORD_LIMIT+' words · '+due.length+' due';
   el('personalAdd').disabled=lib.words.length>=PERSONAL_WORD_LIMIT;el('personalReview').disabled=!due.length;
   for(const w of lib.words.filter(w=>[w.written,w.reading,w.meaning,w.note].some(v=>v.normalize('NFKC').toLowerCase().includes(q)))){
    const row=document.createElement('article');row.className='personal-word-row';row.dataset.wordId=w.id;
    const title=document.createElement('strong');title.lang='ja';title.textContent=w.written;
    const gloss=document.createElement('p');gloss.textContent=w.reading+' · '+w.meaning;
    const note=document.createElement('small');note.textContent=w.note;note.hidden=!w.note;
    const review=document.createElement('small');review.textContent=w.due<=Date.now()?'Ready to review':'Next review: '+new Date(w.due).toLocaleString();
    const actions=document.createElement('div');actions.className='personal-actions';
    for(const [label,fn] of [['Listen',()=>{if(canPlay())play(w.reading);else status('Japanese audio is unavailable or paused.')}],['Edit',()=>openForm(w)],['Remove',()=>{if(!confirm('Remove '+w.written+' from My words?'))return;try{write(removePersonalWord(get(),w.id));render();status('Word removed.')}catch(e){status(e.message)}}]]){
     const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=fn;actions.append(button);
    }
    row.append(title,gloss,note,review,actions);list.append(row);
   }
   if(!list.children.length)list.textContent=q?'No matching words.':'Add a word you encounter in everyday life, or save one from Word of the Day.';
  }catch(e){el('personalCount').textContent='Personal vocabulary unavailable';el('personalAdd').disabled=el('personalReview').disabled=true;status(e.message+' Export a backup before using a newer version or repairing the data.')}
 }
 function openForm(w=null){
  editId=w?.id||null;el('personalFormTitle').textContent=editId?'Edit word':'Add a word';
  for(const [id,key] of [['personalWritten','written'],['personalReading','reading'],['personalMeaning','meaning'],['personalNote','note']])el(id).value=w?.[key]||'';
  status('');show('form');el('personalWritten').focus();
 }
 function next(){
  if(reviewIndex>=queue.length){render();status('Review complete. Come back whenever you like.');return}
  const lib=library();reviewCard=lib.words.find(w=>w.id===queue[reviewIndex]);
  if(!reviewCard){reviewIndex++;next();return}
  el('personalReviewCount').textContent=(reviewIndex+1)+' / '+queue.length+' due words';
  el('personalPrompt').textContent=reviewCard.written;el('personalAnswerReading').textContent=reviewCard.reading;el('personalAnswerMeaning').textContent=reviewCard.meaning;el('personalAnswerNote').textContent=reviewCard.note;
  el('personalAnswer').hidden=true;el('personalReveal').hidden=false;el('personalReveal').setAttribute('aria-expanded','false');el('personalListen').disabled=!canPlay();show('review');
 }
 function rate(rating){
  if(!reviewCard||el('personalAnswer').hidden)return;
  try{write(ratePersonalWord(get(),reviewCard.id,rating));reviewIndex++;next()}catch(e){status(e.message)}
 }
 el('personalAdd').onclick=()=>openForm();
 el('personalSearch').oninput=render;
 el('personalCancel').onclick=render;
 el('personalForm').onsubmit=e=>{e.preventDefault();try{
  const word={written:el('personalWritten').value,reading:el('personalReading').value,meaning:el('personalMeaning').value,note:el('personalNote').value};
  write(editId?editPersonalWord(get(),editId,word):addPersonalWord(get(),word));render();status('Word saved.');
 }catch(e){status(e.message)}};
 el('personalReview').onclick=()=>{try{queue=personalDue(get()).map(w=>w.id);reviewIndex=0;status('');next()}catch(e){status(e.message)}};
 el('personalReveal').onclick=()=>{el('personalAnswer').hidden=false;el('personalReveal').hidden=true;el('personalReveal').setAttribute('aria-expanded','true')};
 el('personalListen').onclick=()=>{if(reviewCard&&canPlay())play(reviewCard.reading)};
 el('personalAgain').onclick=()=>rate('again');el('personalRemembered').onclick=()=>rate('remembered');el('personalReviewClose').onclick=render;
 return {render,reset(){queue=[];reviewCard=null;editId=null;el('personalSearch').value='';show('list')}};
}
