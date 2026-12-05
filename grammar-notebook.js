import {GRAMMAR_LESSONS,normalizeGrammarProgress,grammarSummary,grammarLessonAvailable,grammarCheck,recordGrammarAnswer} from './grammar.js?v=0926';
export function mountGrammar(get,commit,play,canPlay){
 const el=id=>document.getElementById(id);
 let lesson=0,index=0,exercise=null,answered=false,built=[],tileButtons=[];
 const message=s=>{el('grammarStatus').textContent=s};
 function render(){
  exercise=null;answered=false;built=[];tileButtons=[];message('');
  el('grammarBrowse').hidden=false;el('grammarRound').hidden=true;
  const l=GRAMMAR_LESSONS[lesson];
  try{
   const p=normalizeGrammarProgress(get()),summary=grammarSummary(p),available=grammarLessonAvailable(p,l.id);
   el('grammarSummary').textContent=summary.completed.length+' / '+GRAMMAR_LESSONS.length+' lessons completed · '+summary.correctExercises+' / '+summary.totalExercises+' exercises answered correctly';
   el('grammarLesson').replaceChildren();for(let i=0;i<GRAMMAR_LESSONS.length;i++){const row=GRAMMAR_LESSONS[i];el('grammarLesson').append(new Option(row.title+(summary.completed.includes(row.id)?' · Complete':grammarLessonAvailable(p,row.id)?'':' · Preview'),String(i)))}
   el('grammarLesson').value=String(lesson);el('grammarStart').disabled=!available;
   el('grammarAccess').textContent=available?'Three short exercises. Repeat anytime.':'Preview this lesson. Complete the earlier lessons to unlock practice.';
  }catch(e){el('grammarSummary').textContent='Grammar progress unavailable';el('grammarLesson').replaceChildren();el('grammarStart').disabled=true;el('grammarAccess').textContent='Export a backup before repair or using a newer version.';message(e.message)}
  for(const [id,key] of [['grammarTitle','title'],['grammarPattern','pattern'],['grammarExplanation','note'],['grammarExample','example'],['grammarReading','reading'],['grammarTranslation','translation']])el(id).textContent=l[key];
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
   if(!commit(recordGrammarAnswer(get(),exercise.id,answer)))throw Error('Saving unavailable. Your progress has not changed.');
   answered=true;for(const b of el('grammarChoices').children)b.disabled=true;
   if(exercise.kind==='build')updateBuilt();
   el('grammarFeedback').textContent=(ok?'Correct! ':'Keep practising. ')+exercise.explanation;
   el('grammarNext').hidden=false;el('grammarNext').textContent=index+1===GRAMMAR_LESSONS[lesson].exercises.length?'Finish':'Next';el('grammarNext').focus();message('');
  }catch(e){message(e.message)}
 }
 function next(){
  const l=GRAMMAR_LESSONS[lesson];if(index>=l.exercises.length){render();const complete=grammarSummary(get()).completed.includes(l.id);message(complete?'Lesson complete! Try the next lesson or review this one.':'Practice finished. Try again whenever you like.');return}
  exercise=l.exercises[index];answered=false;built=[];tileButtons=[];message('');
  el('grammarRoundCount').textContent=(index+1)+' / '+l.exercises.length;el('grammarInstruction').textContent=exercise.kind==='choice'?'Choose the missing part.':'Arrange the sentence tiles.';
  el('grammarPrompt').textContent=exercise.prompt;el('grammarTarget').textContent=exercise.translation;el('grammarFeedback').textContent='';el('grammarNext').hidden=true;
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
 el('grammarListen').onclick=()=>{if(canPlay())play(GRAMMAR_LESSONS[lesson].example);else message('Japanese audio is unavailable or paused.')};
 el('grammarStart').onclick=()=>{try{if(!grammarLessonAvailable(get(),GRAMMAR_LESSONS[lesson].id))return;index=0;el('grammarBrowse').hidden=true;el('grammarRound').hidden=false;next()}catch(e){message(e.message)}};
 el('grammarUndo').onclick=()=>{if(exercise?.kind==='build'&&!answered){built.pop();updateBuilt()}};
 el('grammarCheck').onclick=()=>{if(exercise?.kind==='build'&&!answered&&built.length===exercise.tiles.length)grade(built)};
 el('grammarNext').onclick=()=>{if(answered){index++;next()}};
 el('grammarBack').onclick=render;
 return {render,reset(){lesson=0;exercise=null;answered=false;built=[];tileButtons=[]}};
}
