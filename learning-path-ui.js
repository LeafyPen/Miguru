import {createUiTranslator} from './localization.js?v=0950';
import {PATH_LEVELS,learningPathSnapshot,pathSuggestion} from './learning-path.js?v=0932';
export function mountLearningPath(get,canOpen,openStudy,initialFocus=()=> 'all',t=createUiTranslator().t){
 const el=id=>document.getElementById(id),dialog=el('learningPathDialog');
 let level='N5';
 function render(){
  const p=PATH_LEVELS.find(x=>x.id===level)||PATH_LEVELS[0];
  el('pathTitle').textContent=p.id+' · '+p.title;el('pathDescription').textContent=p.description;el('pathCoverage').textContent=p.coverage;
  const starter=p.id==='N5';el('pathStarter').hidden=!starter;el('pathFuture').hidden=starter;
  if(!starter)return;
  const metrics=learningPathSnapshot(get()),suggested=pathSuggestion(metrics),list=el('pathMetrics');list.replaceChildren();
  for(const m of metrics){
   const row=document.createElement('article');row.className='personal-word-row';row.dataset.goal=m.id;
   const title=document.createElement('strong');title.textContent=m.label;
   const detail=document.createElement('small');detail.textContent=m.done===null?t('path.progressUnavailable'):m.done+' / '+m.total+' '+m.unit;
   const action=document.createElement('button');action.type='button';action.textContent=t('path.openActivity',{name:m.label});action.onclick=()=>{dialog.close();openStudy(m.tab)};
   row.append(title,detail);
   if(m.done!==null){const bar=document.createElement('progress');bar.max=m.total;bar.value=m.done;bar.setAttribute('aria-label',t('path.progressLabel',{name:m.label}));row.append(bar)}
   row.append(action);list.append(row);
  }
  el('pathSuggestion').textContent=suggested?t('path.suggestion',{name:metrics.find(x=>x.id===suggested).label}):metrics.some(x=>x.done===null)?t('path.someUnavailable'):t('path.complete');
 }
 el('pathLevel').replaceChildren();for(const p of PATH_LEVELS)el('pathLevel').append(new Option(p.id+' — '+p.title,p.id));
 el('pathLevel').onchange=()=>{level=el('pathLevel').value;render()};
 el('learningPathOpen').onclick=()=>{if(!canOpen())return;level=PATH_LEVELS.some(p=>p.id===initialFocus())?initialFocus():'N5';el('pathLevel').value=level;render();dialog.showModal()};
 el('pathClose').onclick=()=>dialog.close();
 el('pathPractice').onclick=()=>{dialog.close();openStudy('practice')};
 el('pathDaily').onclick=()=>{dialog.close();openStudy('daily')};
}
