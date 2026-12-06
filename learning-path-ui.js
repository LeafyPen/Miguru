import {createUiTranslator} from './localization.js?v=0963';
import {PATH_LEVELS,learningPathSnapshot,pathSuggestion} from './learning-path.js?v=0932';
export function mountLearningPath(get,canOpen,openStudy,initialFocus=()=> 'all',t=createUiTranslator().t){
 const el=id=>document.getElementById(id),dialog=el('learningPathDialog');
 let level='N5';
 function render(){
  const p=PATH_LEVELS.find(x=>x.id===level)||PATH_LEVELS[0];
  el('pathTitle').textContent=p.id+' · '+t('path.level.'+p.id+'.title');el('pathDescription').textContent=t('path.level.'+p.id+'.description');el('pathCoverage').textContent=t(p.id==='N5'?'path.starterCoverage':'path.futureCoverage');
  const starter=p.id==='N5';el('pathStarter').hidden=!starter;el('pathFuture').hidden=starter;
  if(!starter)return;
  const metrics=learningPathSnapshot(get()),suggested=pathSuggestion(metrics),list=el('pathMetrics');list.replaceChildren();
  for(const m of metrics){
   const row=document.createElement('article');row.className='personal-word-row';row.dataset.goal=m.id;
   const title=document.createElement('strong');title.textContent=t('path.goal.'+m.id);
   const detail=document.createElement('small');detail.textContent=m.done===null?t('path.progressUnavailable'):t(m.id==='kanji'?'path.unit.kanji':m.id==='grammar'?'path.unit.grammar':'path.unit.mastered',{count:m.done,total:m.total});
   const action=document.createElement('button');action.type='button';action.textContent=t('path.openActivity',{name:t('path.goal.'+m.id)});action.onclick=()=>{dialog.close();openStudy(m.tab)};
   row.append(title,detail);
   if(m.done!==null){const bar=document.createElement('progress');bar.max=m.total;bar.value=m.done;bar.setAttribute('aria-label',t('path.progressLabel',{name:t('path.goal.'+m.id)}));row.append(bar)}
   row.append(action);list.append(row);
  }
  el('pathSuggestion').textContent=suggested?t('path.suggestion',{name:t('path.goal.'+suggested)}):metrics.some(x=>x.done===null)?t('path.someUnavailable'):t('path.complete');
 }
 el('pathLevel').replaceChildren();for(const p of PATH_LEVELS)el('pathLevel').append(new Option(p.id+' — '+t('path.level.'+p.id+'.title'),p.id));
 el('pathLevel').onchange=()=>{level=el('pathLevel').value;render()};
 el('learningPathOpen').onclick=()=>{if(!canOpen())return;level=PATH_LEVELS.some(p=>p.id===initialFocus())?initialFocus():'N5';el('pathLevel').value=level;render();dialog.showModal()};
 el('pathClose').onclick=()=>dialog.close();
 el('pathPractice').onclick=()=>{dialog.close();openStudy('practice')};
 el('pathDaily').onclick=()=>{dialog.close();openStudy('daily')};
}
