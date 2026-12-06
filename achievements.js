import {baseKana,MASTERY_MAX} from './learning.js?v=0969';
import {statisticsSnapshot} from './statistics.js?v=0969';
import {ORIGINAL_ITEMS,ITEMS} from './rewards.js?v=0932';
import {friendshipLevel} from './friendship.js?v=0910';
// Stable IDs for saved achievements. Unlocks are permanent, not recurring rewards.
export const MILESTONES=[
 {id:'first-quiz',name:'First steps',description:'Complete your first standard quiz',group:'Study',icon:'✦',goal:1,metric:'quizzes'},
 {id:'ten-quizzes',name:'Dedicated learner',description:'Complete 10 standard quizzes',group:'Study',icon:'✦',goal:10,metric:'quizzes'},
 {id:'fifty-quizzes',name:'Study companion',description:'Complete 50 standard quizzes',group:'Study',icon:'✦',goal:50,metric:'quizzes'},
 {id:'perfect-quiz',name:'Perfect practice',description:'Complete a quiz with every answer correct',group:'Study',icon:'★',goal:1,metric:'perfect'},
 {id:'first-kana',name:'Little linguist',description:'Master your first kana',group:'Japanese',icon:'あ',goal:1,metric:'kana'},
 {id:'ten-kana',name:'Kana explorer',description:'Master 10 kana at the same time',group:'Japanese',icon:'あ',goal:10,metric:'kana'},
 {id:'hiragana',name:'Hiragana hero',description:'Master all 46 basic hiragana',group:'Japanese',icon:'あ',goal:46,metric:'hiragana'},
 {id:'katakana',name:'Katakana hero',description:'Master all 46 basic katakana',group:'Japanese',icon:'ア',goal:46,metric:'katakana'},
 {id:'first-word',name:'First word',description:'Discover your first vocabulary word',group:'Japanese',icon:'本',goal:1,metric:'words'},
 {id:'master-word',name:'Word wizard',description:'Master your first word',group:'Japanese',icon:'本',goal:1,metric:'masterWords'},
 {id:'streak-3',name:'A little routine',description:'Study for 3 consecutive days',group:'Streaks',icon:'日',goal:3,metric:'streak'},
 {id:'streak-7',name:'A week together',description:'Study for 7 consecutive days',group:'Streaks',icon:'日',goal:7,metric:'streak'},
 {id:'streak-10',name:'Ten days together',description:'Study for 10 consecutive days',group:'Streaks',icon:'日',goal:10,metric:'streak'},
 {id:'streak-30',name:'A month together',description:'Study for 30 consecutive days',group:'Streaks',icon:'日',goal:30,metric:'streak'},
 {id:'friend-2',name:'Getting familiar',description:'Reach friendship level 2',group:'Friendship',icon:'♡',goal:2,metric:'friend'},
 {id:'friend-3',name:'Growing together',description:'Reach friendship level 3',group:'Friendship',icon:'♡',goal:3,metric:'friend'},
 {id:'friend-5',name:'Best friends',description:'Reach friendship level 5',group:'Friendship',icon:'♡',goal:5,metric:'friend'},
 {id:'first-treasure',name:'A little treasure',description:'Collect your first accessory',group:'Collection',icon:'✧',goal:1,metric:'collection'},
 {id:'all-treasures',name:'Treasure hunter',description:'Complete the original five-item collection',group:'Collection',icon:'✧',goal:5,metric:'originalCollection'},
 {id:'expanded-collection',name:'Treasure collector',description:'Collect all 20 accessories',group:'Collection',icon:'✧',goal:ITEMS.length,metric:'collection'}
];
export function milestoneMetrics(s,now=Date.now()){
 const st=statisticsSnapshot(s,now);
 // Keep pending prizes out of achievements until the reveal has been acknowledged.
 return {quizzes:st.quizzes,perfect:st.perfect,kana:st.hiragana.mastered+st.katakana.mastered,hiragana:baseKana.filter(k=>k.script===0&&s.learning[k.char]?.level===MASTERY_MAX).length,katakana:baseKana.filter(k=>k.script===1&&s.learning[k.char]?.level===MASTERY_MAX).length,words:st.words.introduced,masterWords:st.words.mastered,streak:st.best,friend:friendshipLevel(s.friendship),collection:st.collected,originalCollection:ORIGINAL_ITEMS.filter(id=>s.rewards.owned.includes(id)&&s.rewards.pendingReveal?.id!==id).length};
}
export function unlockMilestones(s,now=Date.now(),historical=false){
 const metrics=milestoneMetrics(s,now),newly=[];
 for(const item of MILESTONES){
   if(!Object.prototype.hasOwnProperty.call(s.milestones.earned,item.id)&&metrics[item.metric]>=item.goal){
     s.milestones.earned[item.id]={at:historical?null:now};newly.push(item);
   }
 }
 return newly;
}
export function normalizeMilestones(raw,s,now=Date.now()){
 const earned={};
 if(raw?.version===1&&raw.earned&&typeof raw.earned==='object'){
   for(const m of MILESTONES){const record=raw.earned[m.id];if(record&&Object.prototype.hasOwnProperty.call(raw.earned,m.id)&&(record.at===null||(Number.isFinite(record.at)&&record.at>=0&&record.at<=now)))earned[m.id]={at:record.at}}
 }
 const result={version:1,earned};
 unlockMilestones({...s,milestones:result},now,true);
 return result;
}
export function milestoneProgress(s,now=Date.now()){
 const metrics=milestoneMetrics(s,now);
 return MILESTONES.map(m=>({...m,earned:Object.prototype.hasOwnProperty.call(s.milestones.earned,m.id),at:s.milestones.earned[m.id]?.at,progress:Math.min(m.goal,metrics[m.metric])}));
}
