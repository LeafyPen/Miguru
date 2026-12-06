import {kana,MASTERY_MAX} from './learning.js?v=0970';
import {shortWords} from './words.js?v=0970';
import {localDay,ITEMS} from './rewards.js?v=0932';
// Calendar-day arithmetic uses civil dates, independent of daylight-saving changes.
const dayNumber=key=>{
 if(typeof key!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(key))return NaN;
 const d=new Date(key+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===key?d.getTime()/86400000:NaN;
};
const statsCount=x=>Number.isSafeInteger(x)&&x>=0?x:0;
const statsAdd=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
export function normalizeStatistics(raw,s={},now=Date.now()){
 const today=localDay(new Date(now)),valid=raw?.version===1,days={};
 if(valid&&raw.days&&typeof raw.days==='object'){
   for(const [key,value] of Object.entries(raw.days)){
     if(!Number.isFinite(dayNumber(key))||!value||typeof value!=='object')continue;
     const quizzes=statsCount(value.quizzes);if(!quizzes)continue;
     const answers=statsCount(value.answers);
     days[key]={quizzes,answers,correct:Math.min(answers,statsCount(value.correct)),perfect:Math.min(quizzes,statsCount(value.perfect)),estimated:value.estimated===true};
   }
 }
 // The old save can prove a completed quiz on its saved reward date, but not a total or a streak.
 if(!valid&&s.rewards?.quizDone&&Number.isFinite(dayNumber(s.rewards.day))&&dayNumber(s.rewards.day)<=dayNumber(today))
   days[s.rewards.day]={quizzes:1,answers:0,correct:0,perfect:0,estimated:true};
 return {version:1,started:valid&&Number.isFinite(dayNumber(raw.started))?raw.started:today,days};
}
export function recordCompletedQuiz(stats,total,correct,now=Date.now()){
 const questions=statsCount(total);if(!questions)return;
 const day=localDay(new Date(now)),d=stats.days[day]||{quizzes:0,answers:0,correct:0,perfect:0,estimated:false};
 const right=Math.min(questions,statsCount(correct));
 d.quizzes=statsAdd(d.quizzes,1);d.answers=statsAdd(d.answers,questions);d.correct=statsAdd(d.correct,right);if(right===questions)d.perfect=statsAdd(d.perfect,1);
 stats.days[day]=d;
}
export function studyStreaks(stats,now=Date.now()){
 const today=dayNumber(localDay(new Date(now)));
 const days=Object.keys(stats.days).filter(key=>stats.days[key].quizzes>0&&dayNumber(key)<=today).map(dayNumber).filter(Number.isFinite).sort((a,b)=>a-b);
 let best=0,run=0,previous=null;
 for(const d of days){run=d===previous+1?run+1:1;best=Math.max(best,run);previous=d}
 return {current:previous===today||previous===today-1?run:0,best,days:days.length};
}
export function statisticsSnapshot(s,now=Date.now()){
 const stats=s.statistics,streak=studyStreaks(stats,now);
 const today=dayNumber(localDay(new Date(now)));
 const days=Object.entries(stats.days).filter(([d])=>dayNumber(d)<=today).map(([,v])=>v);
 const sum=k=>days.reduce((n,d)=>statsAdd(n,d[k]),0);
 const records=[...kana.map(k=>s.learning[k.char]),...shortWords.map(w=>s.wordLearning[w.char])].filter(Boolean);
 const right=records.reduce((n,r)=>statsAdd(n,statsCount(r.right)),0),wrong=records.reduce((n,r)=>statsAdd(n,statsCount(r.wrong)),0);
 const masteryGroup=(items,records)=>({total:items.length,introduced:items.filter(k=>records[k.char]&&(records[k.char].introduced||records[k.char].right||records[k.char].wrong)).length,mastered:items.filter(k=>records[k.char]?.level===MASTERY_MAX).length});
 const recent=Array.from({length:14},(_,i)=>{const date=new Date(now);date.setDate(date.getDate()-13+i);const key=localDay(date);return {key,quizzes:stats.days[key]?.quizzes||0,estimated:stats.days[key]?.estimated===true}});
 return {...streak,quizzes:sum('quizzes'),perfect:sum('perfect'),right,wrong,accuracy:right+wrong?Math.round(100*right/(right+wrong)):null,estimated:days.some(d=>d.estimated),recent,hiragana:masteryGroup(kana.filter(k=>k.script===0),s.learning),katakana:masteryGroup(kana.filter(k=>k.script===1),s.learning),words:masteryGroup(shortWords,s.wordLearning),collected:s.rewards.owned.filter(id=>id!==s.rewards.pendingReveal?.id).length,collectionTotal:ITEMS.length};
}
