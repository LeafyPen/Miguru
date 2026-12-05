// Fixed economy rules, shared by every installation of this build.
export const DAILY_CAP=100, POINTS_PER_CORRECT=10, STRIKE_LIMIT=5, GRACE_MINUTES=10, CHEST_PRICE=60;
export const ITEMS=[{id:'ribbon',name:'Little ribbon',price:40,icon:'🎀'},{id:'flower',name:'Flower crown',price:50,icon:'🌸'},{id:'star',name:'Golden star',price:70,icon:'⭐'},{id:'beret',name:'Little beret',price:80,icon:'🧢'},{id:'bell',name:'Tiny bell',price:90,icon:'🔔'}];
export function localDay(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')}
const int=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)?Math.max(0,Math.min(max,n)):0;
export function normalizeRewards(raw={}){if(!raw||typeof raw!=='object')raw={};const owned=Array.isArray(raw.owned)?[...new Set(raw.owned.filter(id=>ITEMS.some(i=>i.id===id)))]:[];return {balance:int(raw.balance),earned:int(raw.earned,DAILY_CAP),day:typeof raw.day==='string'?raw.day:'',owned,equipped:owned.includes(raw.equipped)?raw.equipped:'',pendingReveal:raw.pendingReveal&&owned.includes(raw.pendingReveal.id)?{id:raw.pendingReveal.id,source:raw.pendingReveal.source==='chest'?'chest':'direct',opened:raw.pendingReveal.opened!==false||raw.pendingReveal.source!=='chest'}:null,strikes:int(raw.strikes,STRIKE_LIMIT-1),cycles:int(raw.cycles),wrong:raw.wrong===true,abandon:raw.abandon===true,missed:raw.missed===true,quizDone:raw.quizDone===true||int(raw.earned)>0,testCredit:raw.testCredit===true,talliesOffV063:raw.talliesOffV063===true,times:Array.isArray(raw.times)?[...new Set(raw.times.filter(t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))].sort().slice(0,24):[],handled:Array.isArray(raw.handled)?raw.handled.filter(x=>typeof x==='string').slice(-100):[],pending:raw.pending&&typeof raw.pending.id==='string'&&Number.isFinite(raw.pending.deadline)?{id:raw.pending.id,deadline:raw.pending.deadline}:null,active:raw.active===true}}
export function rollover(r,now=new Date()){const day=localDay(now);if(day!==r.day){r.day=day;r.earned=0;r.quizDone=false}}
export function award(r,correct,now=new Date()){rollover(r,now);r.quizDone=true;const points=Math.min(DAILY_CAP-r.earned,int(correct)*POINTS_PER_CORRECT,Number.MAX_SAFE_INTEGER-r.balance);r.earned+=points;r.balance+=points;return points}
export function strike(r,reason){if(!['wrong','abandon','missed'].includes(reason)||!r[reason])return null;r.strikes++;if(r.strikes>=STRIKE_LIMIT){r.strikes=0;r.cycles=Math.min(Number.MAX_SAFE_INTEGER,r.cycles+1);return {reset:true,reason}}return {reset:false,reason}}
export function buy(r,id,random=Math.random){let item;const price=id==='chest'?CHEST_PRICE:ITEMS.find(i=>i.id===id)?.price;if(price===undefined)return {error:'Unknown item'};if(r.balance<price)return {error:'Not enough points'};if(id==='chest'){const pool=ITEMS.filter(i=>!r.owned.includes(i.id));if(!pool.length)return {error:'You already own every item'};item=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]}else{item=ITEMS.find(i=>i.id===id);if(r.owned.includes(id))return {error:'Already owned'}}r.balance-=price;r.owned.push(item.id);return {item}}
export function dueCommitment(r,now=new Date()){const day=localDay(now);const time=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');const id=day+' '+time;return r.times.includes(time)&&!r.handled.includes(id)?id:null}
export function markHandled(r,id){r.handled=[...r.handled.filter(x=>x!==id),id].slice(-100)}

export function prepareRewards(raw){const r=normalizeRewards(raw);if(!r.talliesOffV063){r.wrong=r.abandon=r.missed=false;r.talliesOffV063=true}return r}
export function grantTestCredit(r){if(r.testCredit)return 0;const amount=Math.min(1000,Number.MAX_SAFE_INTEGER-r.balance);r.balance+=amount;r.testCredit=true;return amount}

// A reward is committed before any animation. A pending reveal is presentation only.
export function purchaseReward(r,id,random=Math.random){
 if(r.pendingReveal)return {error:'Finish viewing your new item first'};
 const result=buy(r,id,random);if(result.item)r.pendingReveal={id:result.item.id,source:id==='chest'?'chest':'direct',opened:id!=='chest'};
 return result;
}
export function openPurchasedChest(r){if(r.pendingReveal?.source!=='chest'||r.pendingReveal.opened)return false;r.pendingReveal.opened=true;return true}
export function finishReveal(r,equip=false){
 if(r.pendingReveal?.opened===false)return undefined;
 const item=ITEMS.find(i=>i.id===r.pendingReveal?.id&&r.owned.includes(i.id));
 if(item&&equip)r.equipped=item.id;r.pendingReveal=null;return item;
}
