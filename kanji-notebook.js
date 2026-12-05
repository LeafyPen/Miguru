import {STARTER_KANJI,KANJI_GROUPS,normalizeKanjiProgress,kanjiUnlocked,kanjiDue,kanjiQuestion,gradeKanji,kanjiSummary} from './kanji.js?v=0929';
export function mountKanji(get,commit,play,canPlay){
 const el=id=>document.getElementById(id);
 let group=0,queue=[],index=0,question=null,answered=false;
 const message=s=>{el('kanjiStatus').textContent=s};
 function render(){
  queue=[];question=null;answered=false;el('kanjiBrowse').hidden=false;el('kanjiRound').hidden=true;message('');
  const list=el('kanjiList');list.replaceChildren();
  try{
   const p=normalizeKanjiProgress(get()),s=kanjiSummary(p),available=kanjiDue(p,Date.now(),group);
   el('kanjiSummary').textContent=s.practised+' / '+STARTER_KANJI.length+' meaning + reading practised · '+s.levelThree+' at level 3 · '+s.unlocked+' / '+KANJI_GROUPS.length+' groups unlocked';
   el('kanjiGroup').replaceChildren();for(let i=0;i<KANJI_GROUPS.length;i++)el('kanjiGroup').append(new Option(KANJI_GROUPS[i]+(i>=s.unlocked?' · preview only':''),String(i)));
   el('kanjiGroup').value=String(group);el('kanjiReview').disabled=!available.length;
   el('kanjiGroupNote').textContent=group>=s.unlocked?'Preview this group. Answer both meanings and contextual readings correctly in the previous groups to unlock practice.':available.length+' due questions in this group.';
   for(const k of STARTER_KANJI.filter(k=>k.group===group)){
    const row=document.createElement('article');row.className='personal-word-row kanji-entry';row.dataset.kanji=k.char;
    const title=document.createElement('strong');title.lang='ja';title.textContent=k.char;
    const meaning=document.createElement('p');meaning.textContent=k.meaning;
    const radical=document.createElement('small');radical.textContent='Dictionary radical: '+k.radical+' ('+k.radicalMeaning+')';
    const readings=document.createElement('small');readings.textContent='On: '+k.on+' · Kun: '+(k.kun||'not listed');
    const word=document.createElement('p');word.textContent=k.word+' · '+k.reading+' · '+k.gloss;
    const levels=document.createElement('small');levels.textContent='Meaning '+(p.records[k.char]?.meaning?.level||0)+'/3 · Reading '+(p.records[k.char]?.reading?.level||0)+'/3';
    const listen=document.createElement('button');listen.type='button';listen.textContent='Listen to example';listen.onclick=()=>{if(canPlay())play(k.reading);else message('Japanese audio is unavailable or paused.')};
    row.append(title,meaning,radical,readings,word,levels,listen);list.append(row);
   }
  }catch(e){el('kanjiSummary').textContent='Kanji progress unavailable';el('kanjiGroup').replaceChildren();el('kanjiReview').disabled=true;message(e.message+' Export a backup before repair or using a newer version.')}
 }
 function next(){
  if(index>=queue.length){render();message('Practice complete. You can return whenever you like.');return}
  const item=queue[index];question=kanjiQuestion(item.char,item.track);answered=false;
  el('kanjiRoundCount').textContent=(index+1)+' / '+queue.length;
  el('kanjiInstruction').textContent=item.track==='meaning'?'What is the meaning of this kanji?':'How do you read this word in kana?';
  el('kanjiPrompt').textContent=question.prompt;el('kanjiFeedback').textContent='';el('kanjiNext').hidden=true;
  const choices=el('kanjiChoices');choices.replaceChildren();
  for(const value of question.choices){const button=document.createElement('button');button.type='button';button.textContent=value;button.dataset.choice=value;button.onclick=()=>{
   if(answered||!question)return;
   try{const ok=value===question.correct;if(!commit(gradeKanji(get(),question.char,question.track,ok)))throw Error('Saving unavailable. Your progress has not changed.');
    answered=true;for(const b of choices.children)b.disabled=true;
    el('kanjiFeedback').textContent=ok?'Correct!':'Keep practising. The answer is '+question.correct+'.';
    el('kanjiNext').hidden=false;el('kanjiNext').textContent=index+1===queue.length?'Finish':'Next';el('kanjiNext').focus();
   }catch(e){message(e.message)}
  };choices.append(button)}
 }
 el('kanjiGroup').onchange=()=>{group=Number(el('kanjiGroup').value);render()};
 el('kanjiReview').onclick=()=>{try{queue=kanjiDue(get(),Date.now(),group).slice(0,6);if(!queue.length){render();return}index=0;message('');el('kanjiBrowse').hidden=true;el('kanjiRound').hidden=false;next()}catch(e){message(e.message)}};
 el('kanjiNext').onclick=()=>{if(answered){index++;next()}};
 el('kanjiBack').onclick=render;
 return {render,reset(){group=0;queue=[];question=null;answered=false}};
}
