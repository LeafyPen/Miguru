// Positive daily goals; independent of points, penalties and chest redemption.
export const DAILY_ACTIVITY_TYPES=Object.freeze(['quiz','talk','pet','word']);
export const DAILY_CHEST_THRESHOLD=3;
const activityDay=now=>{const d=new Date(now);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const validActivityDay=key=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&Number.isFinite(Date.parse(key+'T00:00:00Z'))&&new Date(key+'T00:00:00Z').toISOString().slice(0,10)===key;
export function normalizeDailyActivities(raw,now=Date.now()){
 const today=activityDay(now),valid=raw?.version===1;
 // Keep the latest seen date on clock rollback; do not grant a second daily reset.
 const day=valid&&validActivityDay(raw.day)&&raw.day>=today?raw.day:today;
 const completed=valid&&raw.day===day&&Array.isArray(raw.completed)?DAILY_ACTIVITY_TYPES.filter(k=>raw.completed.includes(k)):[];
 const goal=valid&&Number.isInteger(raw.goal)&&raw.goal>=1&&raw.goal<=DAILY_ACTIVITY_TYPES.length?raw.goal:3;
 return {version:1,day,completed,goal};
}
export function recordDailyActivity(raw,kind,now=Date.now()){
 const next=normalizeDailyActivities(raw,now);
 if(next.day!==activityDay(now)||!DAILY_ACTIVITY_TYPES.includes(kind)||next.completed.includes(kind))return next;
 next.completed=DAILY_ACTIVITY_TYPES.filter(k=>k===kind||next.completed.includes(k));return next;
}
export function dailyActivitySnapshot(raw,now=Date.now()){
 const state=normalizeDailyActivities(raw,now),today=activityDay(now),active=state.day===today;
 const end=new Date(now);end.setHours(24,0,0,0);
 const minutes=Math.max(0,Math.ceil((end.getTime()-now)/60000));
 const count=active?state.completed.length:0;
 return {...state,completed:active?state.completed:[],count,goalMet:active&&count>=state.goal,chestEligible:active&&count>=DAILY_CHEST_THRESHOLD,hours:Math.floor(minutes/60),minutes:minutes%60,clockPaused:!active};
}
