import {createUiTranslator} from './localization.js?v=0951';
import {GRAMMAR_LESSONS,normalizeGrammarProgress,grammarSummary,grammarLessonAvailable,grammarCheck,recordGrammarAnswer} from './grammar.js?v=0932';
export function mountGrammar(get,commit,play,canPlay,translate=createUiTranslator().t,explanations=null){
 const el=id=>document.getElementById(id);
 let lesson=0,index=0,exercise=null,answered=false,built=[],tileButtons=[];
 const message=s=>{el('grammarStatus').textContent=s};
 const lessonText=(lesson,field)=>explanations?.grammarLesson(lesson,field)||{text:lesson[field],lang:'en'};
 const exerciseText=(exercise,field)=>explanations?.grammarExercise(exercise,field)||{text:exercise[field],lang:'en'};
 function setDisplay(id,display){el(id).textContent=display.text;el(id).lang=display.lang}
 function render(){
  exercise=null;answered=false;built=[];tileButtons=[];message('');
  el('grammarBrowse').hidden=false;el('grammarRound').hidden=true;
  const l=GRAMMAR_LESSONS[lesson];
  try{
   const p=normalizeGrammarProgress(get()),summary=grammarSummary(p),available=grammarLessonAvailable(p,l.id);
   el('grammarSummary').textContent=translate('grammar.summary',{count:summary.completed.length,total:GRAMMAR_LESSONS.length,correct:summary.correctExercises,exercises:summary.totalExercises});
   el('grammarLesson').replaceChildren();for(let i=0;i<GRAMMAR_LESSONS.length;i++){const row=GRAMMAR_LESSONS[i];el('grammarLesson').append(new Option(lessonText(row,'title').text+(summary.completed.includes(row.id)?translate('grammar.completeSuffix'):grammarLessonAvailable(p,row.id)?'':translate('grammar.previewSuffix')),String(i)))}
   el('grammarLesson').value=String(lesson);el('grammarStart').disabled=!available;
   el('grammarAccess').textContent=available?translate('grammar.ready'):translate('grammar.preview');
  }catch(e){el('grammarSummary').textContent=translate('grammar.unavailable');el('grammarLesson').replaceChildren();el('grammarStart').disabled=true;el('grammarAccess').textContent='Export a backup before repair or using a newer version.';message(e.message)}
  for(const [id,key] of [['grammarTitle','title'],['grammarExplanation','note'],['grammarTranslation','translation']])setDisplay(id,lessonText(l,key));
  for(const [id,key] of [['grammarPattern','pattern'],['grammarExample','example'],['grammarReading','reading']])el(id).textContent=l[key];
  el('grammarListen').disabled=!canPlay();
 }
 function updateBuilt(){
  const box=el('grammarBuilt');box.replaceChildren();
  for(const t of built){const span=document.createElement('span');span.lang='ja';span.textContent=t;box.append(span)}
  for(const b of tileButtons)b.disabled=answered||built.includes(b.dataset.tile);
  el('grammarUndo').disabled=answered||!built.length;
  el('grammarCheck').disabled=answered||built.length!==exercise.tiles.length;
 }
 function grade(answer){
  if(answered||!exercise)return;
  try{
   const ok=grammarCheck(exercise.id,answer);
   if(!commit(recordGrammarAnswer(get(),exercise.id,answer)))throw Error(translate('notebook.saveFailed'));
   answered=true;for(const b of el('grammarChoices').children)b.disabled=true;
   if(exercise.kind==='build')updateBuilt();
   const feedback=el('grammarFeedback'),display=exerciseText(exercise,'explanation'),detail=document.createElement('span');detail.textContent=display.text;detail.lang=display.lang;feedback.replaceChildren(translate(ok?'listen.correct':'listen.incorrect')+' ',detail);
   el('grammarNext').hidden=false;el('grammarNext').textContent=index+1===GRAMMAR_LESSONS[lesson].exercises.length?translate('common.finish'):translate('common.next');el('grammarNext').focus();message('');
  }catch(e){message(e.message)}
 }
 function next(){
  const l=GRAMMAR_LESSONS[lesson];if(index>=l.exercises.length){render();const complete=grammarSummary(get()).completed.includes(l.id);message(complete?translate('grammar.lessonComplete'):translate('grammar.practiceFinished'));return}
  exercise=l.exercises[index];answered=false;built=[];tileButtons=[];message('');
  el('grammarRoundCount').textContent=(index+1)+' / '+l.exercises.length;el('grammarInstruction').textContent=exercise.kind==='choice'?translate('grammar.choose'):translate('grammar.arrange');
  el('grammarPrompt').textContent=exercise.prompt;setDisplay('grammarTarget',exerciseText(exercise,'translation'));el('grammarFeedback').textContent='';el('grammarNext').hidden=true;
  const choices=el('grammarChoices');choices.replaceChildren();el('grammarAssembly').hidden=exercise.kind!=='build';
  const values=[...(exercise.kind==='choice'?exercise.options:exercise.tiles)];
  for(let i=values.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[values[i],values[j]]=[values[j],values[i]]}
  // Avoid presenting the already-correct tile order.
  if(exercise.kind==='build'&&values.every((t,i)=>t===exercise.tiles[i]))values.push(values.shift());
  for(const value of values){const b=document.createElement('button');b.type='button';b.lang='ja';b.textContent=value;
   if(exercise.kind==='build'){b.dataset.tile=value;tileButtons.push(b);b.onclick=()=>{if(!answered&&!built.includes(value)){built.push(value);updateBuilt()}}}else{b.dataset.choice=value;b.onclick=()=>grade(value)}
   choices.append(b);
  }
  if(exercise.kind==='build')updateBuilt();
 }
 el('grammarLesson').onchange=()=>{lesson=Number(el('grammarLesson').value);render()};
 el('grammarListen').onclick=()=>{if(canPlay())play(GRAMMAR_LESSONS[lesson].example);else message(translate('notebook.audioPaused'))};
 el('grammarStart').onclick=()=>{try{if(!grammarLessonAvailable(get(),GRAMMAR_LESSONS[lesson].id))return;index=0;el('grammarBrowse').hidden=true;el('grammarRound').hidden=false;next()}catch(e){message(e.message)}};
 el('grammarUndo').onclick=()=>{if(exercise?.kind==='build'&&!answered){built.pop();updateBuilt()}};
 el('grammarCheck').onclick=()=>{if(exercise?.kind==='build'&&!answered&&built.length===exercise.tiles.length)grade(built)};
 el('grammarNext').onclick=()=>{if(answered){index++;next()}};
 el('grammarBack').onclick=render;
 return {render,reset(){lesson=0;exercise=null;answered=false;built=[];tileButtons=[]}};
}
