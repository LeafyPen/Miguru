import {createUiTranslator} from './localization.js?v=0963';
import {STARTER_KANJI,KANJI_GROUPS,normalizeKanjiProgress,kanjiUnlocked,kanjiDue,kanjiQuestion,gradeKanji,kanjiSummary} from './kanji.js?v=0932';
export function mountKanji(get,commit,play,canPlay,translate=createUiTranslator().t,explanations=null){
 const el=id=>document.getElementById(id);
 let group=0,queue=[],index=0,question=null,answered=false;
 const message=s=>{el('kanjiStatus').textContent=s};
 function render(){
  queue=[];question=null;answered=false;el('kanjiBrowse').hidden=false;el('kanjiRound').hidden=true;message('');
  const list=el('kanjiList');list.replaceChildren();
  try{
   const p=normalizeKanjiProgress(get()),s=kanjiSummary(p),available=kanjiDue(p,Date.now(),group);
   el('kanjiSummary').textContent=translate('kanji.summary',{count:s.practised,total:STARTER_KANJI.length,level:s.levelThree,groups:s.unlocked,groupTotal:KANJI_GROUPS.length});
   el('kanjiGroup').replaceChildren();for(let i=0;i<KANJI_GROUPS.length;i++)el('kanjiGroup').append(new Option(translate('kanji.group.'+i)+(i>=s.unlocked?translate('kanji.previewOnly'):''),String(i)));
   el('kanjiGroup').value=String(group);el('kanjiReview').disabled=!available.length;
   el('kanjiGroupNote').textContent=group>=s.unlocked?translate('kanji.previewNote'):translate('kanji.due',{count:available.length});
   for(const k of STARTER_KANJI.filter(k=>k.group===group)){
    const row=document.createElement('article');row.className='personal-word-row kanji-entry';row.dataset.kanji=k.char;
    const title=document.createElement('strong');title.lang='ja';title.textContent=k.char;
    const meaning=document.createElement('p');{const display=explanations?.kanji(k,'meaning')||{text:k.meaning,lang:'en'};meaning.textContent=display.text;meaning.lang=display.lang;}
    const radical=document.createElement('small');{const display=explanations?.kanji(k,'radicalMeaning')||{text:k.radicalMeaning,lang:'en'};radical.append(translate('kanji.radicalPrefix',{radical:k.radical}));const gloss=document.createElement('span');gloss.textContent=display.text;gloss.lang=display.lang;radical.append(gloss,')')}
    const readings=document.createElement('small');readings.textContent=translate('kanji.readings',{on:k.on,kun:k.kun||translate('kanji.notListed')});
    const word=document.createElement('p');{const display=explanations?.kanji(k,'gloss')||{text:k.gloss,lang:'en'};word.append(k.word+' · '+k.reading+' · ');const gloss=document.createElement('span');gloss.textContent=display.text;gloss.lang=display.lang;word.append(gloss)}
    const levels=document.createElement('small');levels.textContent=translate('kanji.levels',{meaning:p.records[k.char]?.meaning?.level||0,reading:p.records[k.char]?.reading?.level||0});
    const listen=document.createElement('button');listen.type='button';listen.textContent=translate('common.listenExample');listen.onclick=()=>{if(canPlay())play(k.reading);else message(translate('notebook.audioPaused'))};
    row.append(title,meaning,radical,readings,word,levels,listen);list.append(row);
   }
  }catch(e){el('kanjiSummary').textContent=translate('kanji.unavailable');el('kanjiGroup').replaceChildren();el('kanjiReview').disabled=true;message(e.message+' '+translate('notebook.repairBackup'))}
 }
 function next(){
  if(index>=queue.length){render();message(translate('notebook.practiceComplete'));return}
  const item=queue[index];question=kanjiQuestion(item.char,item.track);answered=false;
  el('kanjiRoundCount').textContent=(index+1)+' / '+queue.length;
  el('kanjiInstruction').textContent=item.track==='meaning'?translate('kanji.meaningQuestion'):translate('kanji.readingQuestion');
  el('kanjiPrompt').textContent=question.prompt;el('kanjiFeedback').textContent='';el('kanjiNext').hidden=true;
  const choices=el('kanjiChoices');choices.replaceChildren();
  const labels=question.track==='meaning'&&explanations?explanations.kanjiChoices(question.char,question.choices):question.choices.map(value=>({value,text:value,lang:question.track==='reading'?'ja':'en'}));
  for(const entry of labels){const value=entry.value,button=document.createElement('button');button.type='button';button.textContent=entry.text;button.lang=entry.lang;button.dataset.choice=value;button.onclick=()=>{
   if(answered||!question)return;
   try{const ok=value===question.correct;if(!commit(gradeKanji(get(),question.char,question.track,ok)))throw Error(translate('notebook.saveFailed'));
    answered=true;for(const b of choices.children)b.disabled=true;
    el('kanjiFeedback').textContent=ok?translate('listen.correct'):translate('kanji.incorrect',{answer:labels.find(entry=>entry.value===question.correct)?.text||question.correct});
    el('kanjiNext').hidden=false;el('kanjiNext').textContent=index+1===queue.length?translate('common.finish'):translate('common.next');el('kanjiNext').focus();
   }catch(e){message(e.message)}
  };choices.append(button)}
 }
 el('kanjiGroup').onchange=()=>{group=Number(el('kanjiGroup').value);render()};
 el('kanjiReview').onclick=()=>{try{queue=kanjiDue(get(),Date.now(),group).slice(0,6);if(!queue.length){render();return}index=0;message('');el('kanjiBrowse').hidden=true;el('kanjiRound').hidden=false;next()}catch(e){message(e.message)}};
 el('kanjiNext').onclick=()=>{if(answered){index++;next()}};
 el('kanjiBack').onclick=render;
 return {render,reset(){group=0;queue=[];question=null;answered=false}};
}
