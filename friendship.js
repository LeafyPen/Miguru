import {localDay} from './rewards.js?v=068';
// Permanent relationship progress, independent of care, currency and mastery.
export const FRIEND_LEVELS=[
 {xp:0,name:'Meeting Miguru',unlock:'Friendly everyday conversation'},
 {xp:50,name:'Getting familiar',unlock:'Warmer petting reactions and welcome-backs'},
 {xp:150,name:'Growing closer',unlock:'Personalised study encouragement and chatter'},
 {xp:350,name:'Good friends',unlock:'New greetings and affectionate reactions'},
 {xp:700,name:'Best friends',unlock:'Special friendship phrases'}
];
export const FRIEND_RULES={pet:{cap:10,cooldown:30000},talk:{cap:10,cooldown:300000},study:{cap:40,cooldown:0},focus:{cap:6,cooldown:0}};
const number=(x,max=700)=>Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;
export function friendshipLevel(f){return FRIEND_LEVELS.reduce((lv,t,i)=>f.xp>=t.xp?i+1:lv,1)}
export function normalizeFriendship(raw,state={},now=Date.now()){
 const valid=raw&&typeof raw==='object'&&Number.isFinite(raw.xp);
 // A modest one-time acknowledgement of existing care and study.
 const answers=Object.values(state.learning||{}).concat(Object.values(state.wordLearning||{})).reduce((sum,r)=>sum+number(r?.right,100)+number(r?.wrong,100),0);
 const seed=Math.min(50,Math.floor(number(state.affection,100)/4)+Math.floor(answers/4));
 const f={xp:valid?number(raw.xp):seed,day:valid&&typeof raw.day==='string'?raw.day:localDay(new Date(now)),pet:valid?number(raw.pet,10):0,talk:valid?number(raw.talk,10):0,study:valid?number(raw.study,40):0,focus:valid?number(raw.focus,6):0,lastPet:valid&&Number.isFinite(raw.lastPet)?Math.max(0,Math.min(now,raw.lastPet)):null,lastTalk:valid&&Number.isFinite(raw.lastTalk)?Math.max(0,Math.min(now,raw.lastTalk)):null};
 resetFriendDay(f,now);return f;
}
export function resetFriendDay(f,now=Date.now()){const day=localDay(new Date(now));if(f.day!==day){f.day=day;f.pet=f.talk=f.study=f.focus=0}}
export function earnFriendship(f,source,amount,now=Date.now()){
 const rule=FRIEND_RULES[source],before=friendshipLevel(f);if(!rule)return {gain:0,before,after:before};
 resetFriendDay(f,now);const last=source==='pet'?'lastPet':source==='talk'?'lastTalk':null;
 if(last&&f[last]!==null&&now-f[last]<rule.cooldown)return {gain:0,before,after:before};
 const gain=Math.max(0,Math.min(number(amount),rule.cap-f[source],700-f.xp));
 if(gain){f.xp+=gain;f[source]+=gain;if(last)f[last]=now}
 return {gain,before,after:friendshipLevel(f)};
}
export const friendDialogue=[
 {level:2,pet:[['なでなで、すき！','Nadenade, suki!','I like being petted!'],['えへへ、ありがとう！','Ehehe, arigatō!','Hehe, thank you!']],back:[['またあえてうれしい！','Mata aete ureshii!','I’m happy to see you again!']]},
 {level:3,chatter:[['きみとべんきょうするの、たのしい！','Kimi to benkyō suru no, tanoshii!','Studying with you is fun!'],['すこしずつ、じょうずになってるね！','Sukoshi zutsu, jōzu ni natteru ne!','You’re getting better little by little!']],study:[['よくがんばったね！','Yoku ganbatta ne!','You worked hard!'],['いっしょにおぼえようね！','Issho ni oboeyō ne!','Let’s keep learning together!']]},
 {level:4,pet:[['しあわせだなあ。','Shiawase da nā.','I’m so happy.']],back:[['おかえり、きょうもよろしくね！','Okaeri, kyō mo yoroshiku ne!','Welcome back! Let’s have a good day together.']],chatter:[['きょうもいっしょでうれしいな。','Kyō mo issho de ureshii na.','It’s nice being together today.']]},
 {level:5,pet:[['だいじなともだち！','Daiji na tomodachi!','My dear friend!']],chatter:[['これからも、たのしくべんきょうしよう！','Kore kara mo, tanoshiku benkyō shiyō!','Let’s keep enjoying our studies!']],study:[['いっしょにここまできたね！','Issho ni koko made kita ne!','Look how far we’ve come together!']],back:[['おかえり、しんゆう！','Okaeri, shinyū!','Welcome back, best friend!']]}
];
export function friendshipPool(f,type,base=[]){const level=friendshipLevel(f);return [...base,...friendDialogue.filter(d=>d.level<=level).flatMap(d=>d[type]||[])]}
