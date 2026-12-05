import {localDay} from './rewards.js?v=0931';
// Rolling civil-day windows, not elapsed 24-hour periods. Completed standard quizzes only.
const recapCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const recapAdd=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
export function weeklyRecap(stats,now=new Date()){
 const today=localDay(now);
 const available=stats?.version===1&&stats.days&&typeof stats.days==='object'&&!Array.isArray(stats.days);
 const started=available&&typeof stats.started==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(stats.started)?stats.started:null;
 const days=Array.from({length:14},(_,i)=>{
  const date=new Date(now);date.setDate(date.getDate()-13+i);
  const key=localDay(date),raw=available?stats.days[key]:null;
  const quizzes=recapCount(raw?.quizzes),estimated=quizzes>0&&raw?.estimated===true;
  const answers=quizzes&&!estimated?recapCount(raw?.answers):0;
  return {key,quizzes,answers,correct:Math.min(answers,recapCount(raw?.correct)),perfect:quizzes&&!estimated?Math.min(quizzes,recapCount(raw?.perfect)):0,estimated,known:!!quizzes||!!(started&&key>=started)};
 });
 function summarize(rows){
  const sum=k=>rows.reduce((n,d)=>recapAdd(n,d[k]),0);
  const answers=sum('answers'),correct=sum('correct');
  return {from:rows[0].key,to:rows[rows.length-1].key,days:rows.filter(d=>d.quizzes>0).length,quizzes:sum('quizzes'),answers,correct,perfect:sum('perfect'),accuracy:answers?Math.round(100*correct/answers):null,estimated:rows.some(d=>d.estimated),partial:rows.some(d=>!d.known||d.estimated),rows};
 }
 return {today,current:summarize(days.slice(7)),previous:summarize(days.slice(0,7))};
}
