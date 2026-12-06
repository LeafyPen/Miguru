import {createUiTranslator} from './localization.js?v=0970';
import {studyFocusView} from './study-focus.js?v=0932';import {kana,mastery,MASTERY_MAX,eligibleKana} from './learning.js?v=0970';
import {shortWords,eligibleWords,familiarWords,matchingWords,WORD_CATEGORIES,wordCategory} from './words.js?v=0970';
// Standard kana table, including the gaps in the Y and W rows.
const rows=[['Vowels',0,5,[0,1,2,3,4]],['K',5,10,[0,1,2,3,4]],['S',10,15,[0,1,2,3,4]],['T',15,20,[0,1,2,3,4]],['N',20,25,[0,1,2,3,4]],['H',25,30,[0,1,2,3,4]],['M',30,35,[0,1,2,3,4]],['Y',35,38,[0,2,4]],['R',38,43,[0,1,2,3,4]],['W',43,45,[0,4]],['N (ん)',45,46,[0]],['G',46,51,[0,1,2,3,4]],['Z',51,56,[0,1,2,3,4]],['D',56,61,[0,1,2,3,4]],['B',61,66,[0,1,2,3,4]],['P',66,71,[0,1,2,3,4]],...['KY','SH','CH','NY','HY','MY','RY','GY','J','BY','PY'].map((label,i)=>[label,71+3*i,74+3*i,[0,1,2]])];
export function mountNotebook(state,play,practice,save,personal,kanjiView,grammarView,translate=createUiTranslator().t,explanations=null,writeSelection=null){
 const el=id=>document.getElementById(id);
 const dialog=el('notebook'),grid=el('kanaGrid'),detail=el('kanaDetail'),summary=el('kanaSummary');
 let script=0,selected=null,draft=null,draftMode='auto',draftExcluded=null,vocab=false,personalMode=false,kanjiMode=false,grammarMode=false;const expanded=new Set();let showAllTabs=false;
 const list=()=>kana.filter(k=>k.script===script);
 const editing=()=>draft!==null;
 const active=k=>draftMode==='auto'?eligibleKana({...state(),poolMode:'auto'}).some(x=>x.char===k.char):draft.has(k.char);
 function toggleGroup(group){
   const all=group.every(k=>draft.has(k.char));
   for(const k of group)if(all)draft.delete(k.char);else draft.add(k.char);
   render();
 }
 function setMode(mode){draftMode=mode;render()}
 function begin(){showAllTabs=true;el('poolSaveStatus').textContent='';
   draftMode=state().poolMode==='custom'?'custom':'auto';
   draft=new Set((state().activeKana||[]).filter(ch=>kana.some(k=>k.char===ch)));
   // When switching from automatic, preserve the current curriculum's eligible alphabet.
   if(draftMode==='auto')draft=new Set(eligibleKana({...state(),poolMode:'auto'}).map(k=>k.char));
   draftExcluded=new Set(state().excludedWords||[]);if(!vocab)draftMode='custom';render();
 }
 function cancel(){draft=null;draftExcluded=null;el('poolSaveStatus').textContent='';render()}
 function commit(){
   if(!editing()||(draftMode==='custom'&&!draft.size))return;
   const changes={poolMode:draftMode,activeKana:kana.filter(k=>draft.has(k.char)).map(k=>k.char),excludedWords:shortWords.filter(w=>draftExcluded.has(w.char)).map(w=>w.char)};
   if(writeSelection){if(!writeSelection(changes)){el('poolSaveStatus').textContent=translate('notebook.selectionSaveFailed');return}}
   else{Object.assign(state(),changes);save()}
   draft=null;draftExcluded=null;el('poolSaveStatus').textContent=translate('notebook.selectionSaved');render();
 }
 function close(){draft=null;dialog.close()}
 function render(){
   const focus=studyFocusView(state().studyFocus),all=showAllTabs||editing()||focus.all;for(const id of ['hiraTab','kataTab','vocabTab','kanjiTab','grammarTab','personalTab'])el(id).hidden=!all&&!focus.tabs.includes(id);el('notebookFocusNote').hidden=focus.all||editing();el('notebookFocusText').textContent=showAllTabs?translate('notebook.focusAll'):translate('notebook.focusOnly');el('notebookShowAll').textContent=showAllTabs?translate('notebook.returnFocus'):translate('notebook.showAll');el('notebookShowAll').setAttribute('aria-pressed',String(showAllTabs));
   el('notebookCurriculum').hidden=personalMode||kanjiMode||grammarMode;el('grammarNotebook').hidden=!grammarMode;el('grammarTab').setAttribute('aria-pressed',String(grammarMode));el('kanjiNotebook').hidden=!kanjiMode;el('kanjiTab').setAttribute('aria-pressed',String(kanjiMode));el('personalNotebook').hidden=!personalMode;el('personalTab').setAttribute('aria-pressed',String(personalMode));
   if(grammarMode){for(const id of ['hiraTab','kataTab','vocabTab','kanjiTab','personalTab'])el(id).setAttribute('aria-pressed','false');grammarView.render();return}
   if(kanjiMode){for(const id of ['hiraTab','kataTab','vocabTab','personalTab'])el(id).setAttribute('aria-pressed','false');kanjiView.render();return}
   if(personalMode){for(const id of ['hiraTab','kataTab','vocabTab'])el(id).setAttribute('aria-pressed','false');personal.render();return}
   const isEdit=editing(),items=list(),records=state().learning,now=Date.now();
   el('poolEdit').hidden=isEdit;el('poolEditor').hidden=!isEdit;el('poolActions').hidden=!isEdit;
   el('kanaLegend').hidden=vocab;detail.hidden=isEdit;el('wordNotebook').hidden=!vocab;el('kanaPanel').hidden=vocab;el('poolAll').hidden=vocab;el('poolNone').hidden=vocab;el('vocabTab').setAttribute('aria-pressed',String(vocab));
   el('hiraTab').setAttribute('aria-pressed',String(!vocab&&script===0));el('kataTab').setAttribute('aria-pressed',String(!vocab&&script===1));
   el('poolStatus').textContent=isEdit?translate('notebook.editing'):state().poolMode==='custom'?translate('notebook.selectedCount',{count:(state().activeKana||[]).length}):translate('notebook.autoCurriculum');
   el('poolMode').value=isEdit?draftMode:state().poolMode;
   const custom=isEdit&&draftMode==='custom';
   const effectiveMode=isEdit?draftMode:state().poolMode;
   const autoEligible=new Set(eligibleKana({...state(),poolMode:'auto'}).map(k=>k.char));
   const selectedKana=new Set(isEdit?draft:state().activeKana||[]);
   const isIncluded=k=>effectiveMode==='custom'?selectedKana.has(k.char):autoEligible.has(k.char);
   const statusFor=k=>effectiveMode==='auto'&&!autoEligible.has(k.char)?'locked':isIncluded(k)?'studying':'available';
   el('notebookStudyCount').textContent=translate('notebook.studyCount',{studying:items.filter(k=>statusFor(k)==='studying').length,available:items.filter(k=>statusFor(k)==='available').length,locked:items.filter(k=>statusFor(k)==='locked').length});
   el('poolAll').disabled=!custom;el('poolNone').disabled=!custom;
   el('poolSave').disabled=isEdit&&draftMode==='custom'&&!draft.size;
   el('poolCount').textContent=isEdit?(draftMode==='auto'?translate('notebook.autoChoose'):translate('notebook.poolCount',{count:draft.size,total:kana.length,alphabet:items.filter(k=>draft.has(k.char)).length})):'';
   el('poolWarning').hidden=!(custom&&!draft.size);
   summary.textContent=isEdit?translate('notebook.saveOnly'):translate('notebook.kanaSummary',{mastered:items.filter(k=>records[k.char]?.level===MASTERY_MAX).length,total:items.length,learning:items.filter(k=>records[k.char]&&records[k.char].level<MASTERY_MAX).length,due:items.filter(k=>records[k.char]&&records[k.char].due<=now).length});
   grid.classList.toggle('editing',isEdit);grid.replaceChildren();
   for(const [label,start,end,positions] of rows){
     if(start===46||start===66||start===71){const heading=document.createElement('h3');heading.className='kana-section-title';heading.textContent=translate(start===46?'notebook.dakuten':start===66?'notebook.handakuten':'notebook.yoon');grid.append(heading)}
     const group=items.slice(start,end);const row=document.createElement('div');row.className='kana-row'+(start>=71?' kana-yoon-row':'');
     const labelText=label==='N (ん)'?(script===0?'ん':'ン'):label==='Vowels'?translate('notebook.vowels'):label;
     const rowLabel=document.createElement(isEdit?'button':'span');rowLabel.className='kana-row-label';rowLabel.textContent=labelText;
     if(isEdit){
       rowLabel.type='button';rowLabel.disabled=!custom;
       const count=group.filter(active).length;rowLabel.setAttribute('aria-pressed',count===group.length?'true':count?'mixed':'false');
       rowLabel.classList.toggle('selected',count===group.length);rowLabel.classList.toggle('partial',count>0&&count<group.length);
       rowLabel.setAttribute('aria-label',translate('notebook.rowToggle',{row:labelText}));rowLabel.onclick=()=>{if(custom)toggleGroup(group)};
     }
     row.append(rowLabel);
     for(let col=0;col<(start>=71?3:5);col++){
       const i=positions.indexOf(col);
       if(i<0){const empty=document.createElement('span');empty.className='kana-gap';empty.setAttribute('aria-hidden','true');row.append(empty);continue}
       const k=group[i],r=records[k.char],b=document.createElement('button');b.type='button';b.className='kana '+(!r?'new':r.level===MASTERY_MAX?'mastered':'learning');b.textContent=k.char;b.dataset.kana=k.char;
       const status=statusFor(k);b.dataset.studyStatus=status;b.classList.add('study-'+status);const sub=document.createElement('small');sub.textContent=k.sound+(r?' · '+mastery[r.level]+'%':'');b.append(sub);
       const marker=document.createElement('span');marker.className='kana-study-marker';marker.textContent=status==='studying'?'✓':status==='locked'?'–':'○';marker.setAttribute('aria-hidden','true');b.append(marker);
       if(isEdit){
         const on=active(k);b.classList.toggle('included',on);b.classList.toggle('excluded',!on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',translate(on?'notebook.kanaIncluded':'notebook.kanaExcluded',{char:k.char,sound:k.sound}));b.disabled=!custom;

         b.onclick=()=>{if(custom){if(draft.has(k.char))draft.delete(k.char);else draft.add(k.char);render()}};
       }else{
         b.setAttribute('aria-label',translate('notebook.kanaStatusLabel',{char:k.char,sound:k.sound,status:translate('notebook.status.'+status)}));
         b.onclick=()=>{selected=k;play(k.char);showDetail()};
       }
       row.append(b);
     }
     grid.append(row);
   }
   if(!isEdit)showDetail();showWords();
 }
 function wordView(){
   const st=state();
   return editing()?{...st,poolMode:draftMode,activeKana:[...draft],excludedWords:[...draftExcluded]}:st;
 }
 function shownWords(st){
   const filter=el('wordFilter').value||'matching',matching=matchingWords(st);
   if(filter==='all')return shortWords;
   if(filter==='learned')return shortWords.filter(w=>st.wordLearning?.[w.char]);
   if(filter==='ready')return familiarWords(st);
   return matching;
 }
 function toggleWords(words){
   if(!editing()||!words.length)return;
   const all=words.every(w=>!draftExcluded.has(w.char));
   for(const w of words)if(all)draftExcluded.add(w.char);else draftExcluded.delete(w.char);
   showWords();
 }
 function showWords(){
   const st=wordView(),shown=shownWords(st),matching=new Set(matchingWords(st).map(w=>w.char)),ready=new Set(familiarWords(st).map(w=>w.char)),excluded=new Set(st.excludedWords||[]),records=st.wordLearning||{},introduced=shortWords.filter(w=>records[w.char]),available=eligibleWords(st);
   const canEdit=editing();
   el('wordsAll').hidden=!canEdit;el('wordsNone').hidden=!canEdit;
   el('wordsAll').disabled=!shown.length;el('wordsNone').disabled=!shown.length;
   el('wordNotebookSummary').textContent=translate('notebook.wordSummary',{ready:available.length,introduced:introduced.length,mastered:introduced.filter(w=>records[w.char].level===MASTERY_MAX).length});
   el('wordHelp').textContent=translate(canEdit?'notebook.wordEditHelp':'notebook.wordBrowseHelp');
   const list=el('wordNotebookList');list.replaceChildren();
   if(!shown.length){list.textContent=translate('notebook.noWords');return}
   for(const category of WORD_CATEGORIES){
     const group=shown.filter(w=>wordCategory(w)===category);if(!group.length)continue;
     const section=document.createElement('section');section.className='vocab-category';section.dataset.category=category;
     const header=document.createElement('div');header.className='vocab-category-header';
     const expand=document.createElement('button');expand.type='button';expand.className='vocab-expand';expand.textContent=translate('notebook.category.'+WORD_CATEGORIES.indexOf(category))+' · '+group.length;expand.setAttribute('aria-expanded',String(expanded.has(category)));expand.onclick=()=>{if(expanded.has(category))expanded.delete(category);else expanded.add(category);showWords()};header.append(expand);
     if(canEdit){const count=group.filter(w=>!excluded.has(w.char)).length;const toggle=document.createElement('button');toggle.type='button';toggle.className='vocab-category-toggle';toggle.textContent=count===group.length?translate('notebook.allCategory'):count?'− '+count+'/'+group.length:translate('notebook.noneCategory');toggle.setAttribute('aria-pressed',count===group.length?'true':count?'mixed':'false');toggle.onclick=()=>toggleWords(group);header.append(toggle)}
     section.append(header);
     const body=document.createElement('div');body.className='vocab-list';body.hidden=!expanded.has(category);
     for(const w of group){
       const r=records[w.char],on=!excluded.has(w.char),line=document.createElement('div');line.className='vocab-row';line.dataset.word=w.char;line.classList.toggle('excluded',!on);
       const name=document.createElement('strong');name.textContent=w.char;
       const gloss=document.createElement('div');gloss.className='vocab-gloss';const meaning=document.createElement('span');{const display=explanations?.vocabulary(w)||{text:w.meaning,lang:'en'};meaning.textContent=display.text;meaning.lang=display.lang;}const sound=document.createElement('small');sound.textContent=w.sound;gloss.append(meaning,sound);
       const status=document.createElement('small');status.className='vocab-status';status.textContent=!on?translate('notebook.excluded'):!matching.has(w.char)?translate('notebook.kanaNotSelected'):!ready.has(w.char)?translate('notebook.locked'):r?mastery[r.level]+'%':translate('notebook.readyStatus');
       const action=document.createElement('button');action.type='button';action.className='vocab-action';
       if(canEdit){action.textContent=on?'✓':'○';action.setAttribute('aria-pressed',String(on));action.setAttribute('aria-label',translate(on?'notebook.excludeWord':'notebook.includeWord',{word:w.char}));action.onclick=()=>toggleWords([w]);line.classList.toggle('included',on)}
       else{action.textContent=translate('common.listen');action.onclick=()=>play(w.char)}
       line.append(name,gloss,status,action);body.append(line);
     }
     section.append(body);list.append(section);
   }
 }
 function showDetail(){
   detail.replaceChildren();if(!selected){detail.textContent=translate('notebook.selectCharacter');return}
   const k=selected,r=state().learning[k.char];const h=document.createElement('h3');h.textContent=k.char+' · '+k.sound;detail.append(h);
   const p=document.createElement('p');p.textContent=r?translate('notebook.kanaDetail',{mastery:mastery[r.level],right:r.right,wrong:r.wrong,date:r.due<=Date.now()?translate('notebook.dueNow'):new Date(r.due).toLocaleString()}):translate('notebook.notIntroduced');detail.append(p);
   if(['じ','ぢ','ジ','ヂ','ず','づ','ズ','ヅ'].includes(k.char)){const note=document.createElement('p');note.textContent=translate(['じ','ぢ','ジ','ヂ'].includes(k.char)?'notebook.sharedJi':'notebook.sharedZu');detail.append(note)}
   if(k.char.length===2){const note=document.createElement('p');note.textContent=translate('notebook.yoonDetail');detail.append(note)}
   const history=document.createElement('p');history.textContent=r?.history?.length?translate('notebook.recentAnswers',{history:r.history.slice(-8).map(x=>translate(x.ok?'notebook.historyCorrect':'notebook.historyIncorrect',{date:new Date(x.at).toLocaleDateString()})).join(' · ')}):translate('notebook.noHistory');detail.append(history);
   if(state().poolMode==='custom'){const info=document.createElement('p');info.textContent=(state().activeKana||[]).includes(k.char)?translate('notebook.included'):translate('notebook.excludedQuiz');detail.append(info)}
   for(const [label,fn] of [[translate('common.listen'),()=>play(k.char)],[translate('notebook.practise'),()=>{if(practice(k))close()}]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;detail.append(b)}
 }
 el('poolEdit').onclick=begin;el('poolCancel').onclick=cancel;el('poolSave').onclick=commit;
 el('poolMode').onchange=e=>{if(editing())setMode(e.target.value)};
 el('poolAll').onclick=()=>{if(editing()&&draftMode==='custom'){for(const k of list())draft.add(k.char);render()}};
 el('poolNone').onclick=()=>{if(editing()&&draftMode==='custom'){for(const k of list())draft.delete(k.char);render()}};
 el('wordFilter').value='matching';el('wordFilter').onchange=showWords;
 el('wordsAll').onclick=()=>{if(editing()){for(const w of shownWords(wordView()))draftExcluded.delete(w.char);showWords()}};
 el('wordsNone').onclick=()=>{if(editing()){for(const w of shownWords(wordView()))draftExcluded.add(w.char);showWords()}};
 el('grammarTab').onclick=()=>{if(editing()&&!confirm(translate('notebook.discard')))return;draft=null;draftExcluded=null;personalMode=false;kanjiMode=false;grammarMode=true;grammarView.reset();render()};
 el('kanjiTab').onclick=()=>{if(editing()&&!confirm(translate('notebook.discard')))return;draft=null;draftExcluded=null;grammarMode=false;personalMode=false;kanjiMode=true;kanjiView.reset();render()};
 el('personalTab').onclick=()=>{if(editing()&&!confirm(translate('notebook.discard')))return;draft=null;draftExcluded=null;grammarMode=false;kanjiMode=false;personalMode=true;personal.reset();render()};
 el('vocabTab').onclick=()=>{grammarMode=false;kanjiMode=false;personalMode=false;vocab=true;render()};
 el('notebookShowAll').onclick=()=>{
  if(editing())return;
  showAllTabs=!showAllTabs;
  if(!showAllTabs){
   const focus=studyFocusView(state().studyFocus),activeTab=grammarMode?'grammarTab':kanjiMode?'kanjiTab':personalMode?'personalTab':vocab?'vocabTab':script?'kataTab':'hiraTab';
   if(!focus.tabs.includes(activeTab)){el(focus.tabs[0]).onclick();return}
  }
  render()
 };
 el('openNotebook').onclick=()=>{el('poolSaveStatus').textContent='';showAllTabs=false;draft=null;draftExcluded=null;grammarMode=false;kanjiMode=false;personalMode=false;personal.reset();kanjiView.reset();grammarView.reset();vocab=!studyFocusView(state().studyFocus).tabs.includes('hiraTab');render();dialog.showModal()};
 el('hiraTab').onclick=()=>{grammarMode=false;kanjiMode=false;personalMode=false;script=0;vocab=false;selected=null;render()};
 el('kataTab').onclick=()=>{grammarMode=false;kanjiMode=false;personalMode=false;script=1;vocab=false;selected=null;render()};
 el('closeNotebook').onclick=close;
 dialog.oncancel=()=>{draft=null};
 dialog.onclose=()=>{draft=null};
}
