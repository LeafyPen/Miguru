// Fixed economy rules, shared by every installation of this build.
export const DAILY_CAP=100, POINTS_PER_CORRECT=10, STRIKE_LIMIT=5, GRACE_MINUTES=10, CHEST_PRICE=60;
export const ITEMS=[{"id":"ribbon","name":"Little ribbon","price":40,"icon":"🎀","slot":"head","rarity":"common"},{"id":"flower","name":"Flower crown","price":50,"icon":"🌸","slot":"head","rarity":"common"},{"id":"star","name":"Golden star","price":70,"icon":"⭐","slot":"charm","rarity":"uncommon"},{"id":"beret","name":"Little beret","price":80,"icon":"🧢","slot":"head","rarity":"uncommon"},{"id":"bell","name":"Tiny bell","price":90,"icon":"🔔","slot":"neck","rarity":"uncommon"},{"id":"leaf","name":"Little leaf","price":40,"icon":"🍃","slot":"head","rarity":"common"},{"id":"glasses","name":"Round glasses","price":60,"icon":"👓","slot":"face","rarity":"common"},{"id":"scarf","name":"Cozy scarf","price":70,"icon":"🧣","slot":"neck","rarity":"common"},{"id":"heart","name":"Pink heart","price":50,"icon":"💗","slot":"charm","rarity":"common"},{"id":"clover","name":"Lucky clover","price":60,"icon":"🍀","slot":"charm","rarity":"common"},{"id":"bowtie","name":"Bow tie","price":60,"icon":"🎀","slot":"neck","rarity":"common"},{"id":"sunglasses","name":"Sunny shades","price":80,"icon":"🕶️","slot":"face","rarity":"uncommon"},{"id":"mushroom","name":"Mushroom hat","price":90,"icon":"🍄","slot":"head","rarity":"uncommon"},{"id":"moon","name":"Moon charm","price":100,"icon":"🌙","slot":"charm","rarity":"uncommon"},{"id":"shell","name":"Ocean necklace","price":100,"icon":"🐚","slot":"neck","rarity":"uncommon"},{"id":"crown","name":"Royal crown","price":160,"icon":"👑","slot":"head","rarity":"rare"},{"id":"gem","name":"Crystal pendant","price":160,"icon":"💎","slot":"neck","rarity":"rare"},{"id":"sparkle","name":"Starlight charm","price":180,"icon":"✨","slot":"charm","rarity":"rare"},{"id":"mask","name":"Festival mask","price":140,"icon":"🎭","slot":"face","rarity":"rare"},{"id":"halo","name":"Golden halo","price":180,"icon":"😇","slot":"head","rarity":"rare"}];
export const ORIGINAL_ITEMS=['ribbon','flower','star','beret','bell'];
export const EQUIPMENT_SLOTS=['head','face','neck','charm'];
export const RARITY_WEIGHTS={common:60,uncommon:30,rare:10};
export function normalizeEquipment(raw,owned){const out={};if(raw.equipment&&typeof raw.equipment==='object'){for(const slot of EQUIPMENT_SLOTS){const id=raw.equipment[slot];if(owned.includes(id)&&ITEMS.some(i=>i.id===id&&i.slot===slot))out[slot]=id}}else{const item=ITEMS.find(i=>i.id===raw.equipped&&owned.includes(i.id));if(item)out[item.slot]=item.id}return out}
export function equippedItems(r){return EQUIPMENT_SLOTS.map(slot=>ITEMS.find(i=>i.id===r.equipment?.[slot]&&r.owned.includes(i.id)&&i.slot===slot)).filter(Boolean)}
export function equipItem(r,id,toggle=false){const item=ITEMS.find(i=>i.id===id&&r.owned.includes(i.id));if(!item||r.pendingReveal)return false;if(!r.equipment)r.equipment={};if(toggle&&r.equipment[item.slot]===id)delete r.equipment[item.slot];else r.equipment[item.slot]=id;r.equipped=equippedItems(r).at(-1)?.id||'';return true}
export function chestOdds(r){const tiers=Object.keys(RARITY_WEIGHTS).map(rarity=>({rarity,weight:RARITY_WEIGHTS[rarity],items:ITEMS.filter(i=>i.rarity===rarity&&!r.owned.includes(i.id))})).filter(t=>t.items.length);const total=tiers.reduce((n,t)=>n+t.weight,0);return tiers.map(t=>({...t,probability:t.weight/total}))}
function drawTreasure(r,random){const tiers=chestOdds(r);if(!tiers.length)return;let roll=Math.max(0,Math.min(.999999,random()));let tier=tiers.at(-1);for(const t of tiers){if(roll<t.probability){tier=t;break}roll-=t.probability}return tier.items[Math.min(tier.items.length-1,Math.max(0,Math.floor(random()*tier.items.length)))]}
export function localDay(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')}
const int=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)?Math.max(0,Math.min(max,n)):0;
export function normalizeRewards(raw={}){if(!raw||typeof raw!=='object')raw={};const owned=Array.isArray(raw.owned)?[...new Set(raw.owned.filter(id=>ITEMS.some(i=>i.id===id)))]:[];const equipment=normalizeEquipment(raw,owned);return {freeChest:normalizeFreeChest(raw.freeChest),equipment,balance:int(raw.balance),earned:int(raw.earned,DAILY_CAP),day:typeof raw.day==='string'?raw.day:'',owned,equipped:Object.values(equipment).at(-1)||'',pendingReveal:raw.pendingReveal&&owned.includes(raw.pendingReveal.id)?{id:raw.pendingReveal.id,source:raw.pendingReveal.source==='chest'?'chest':'direct',opened:raw.pendingReveal.source!=='chest'||raw.pendingReveal.opened===true}:null,strikes:int(raw.strikes,STRIKE_LIMIT-1),cycles:int(raw.cycles),wrong:raw.wrong===true,abandon:raw.abandon===true,missed:raw.missed===true,quizDone:raw.quizDone===true||int(raw.earned)>0,testCredit:raw.testCredit===true,talliesOffV063:raw.talliesOffV063===true,times:Array.isArray(raw.times)?[...new Set(raw.times.filter(t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))].sort().slice(0,24):[],handled:Array.isArray(raw.handled)?raw.handled.filter(x=>typeof x==='string').slice(-100):[],pending:raw.pending&&typeof raw.pending.id==='string'&&Number.isFinite(raw.pending.deadline)?{id:raw.pending.id,deadline:raw.pending.deadline}:null,active:raw.active===true}}
export function rollover(r,now=new Date()){const day=localDay(now);if(day!==r.day){r.day=day;r.earned=0;r.quizDone=false}}
export function award(r,correct,now=new Date()){rollover(r,now);r.quizDone=true;const points=Math.min(DAILY_CAP-r.earned,int(correct)*POINTS_PER_CORRECT,Number.MAX_SAFE_INTEGER-r.balance);r.earned+=points;r.balance+=points;return points}
// Legacy API: negative tallies are permanently retired in this candidate.
export function strike(){return null}
export function buy(r,id,random=Math.random){let item;const price=id==='chest'?CHEST_PRICE:ITEMS.find(i=>i.id===id)?.price;if(price===undefined)return {error:'Unknown item'};if(r.balance<price)return {error:'Not enough points'};if(id==='chest'){item=drawTreasure(r,random);if(!item)return {error:'You already own every item'}}else{item=ITEMS.find(i=>i.id===id);if(r.owned.includes(id))return {error:'Already owned'}}r.balance-=price;r.owned.push(item.id);return {item}}
export function dueCommitment(r,now=new Date()){const day=localDay(now);const time=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');const id=day+' '+time;return r.times.includes(time)&&!r.handled.includes(id)?id:null}
export function markHandled(r,id){r.handled=[...r.handled.filter(x=>x!==id),id].slice(-100)}

export function prepareRewards(raw){const r=normalizeRewards(raw);r.wrong=r.abandon=r.missed=false;r.talliesOffV063=true;if(r.pending)markHandled(r,r.pending.id);r.pending=null;r.active=false;return r}
export function grantTestCredit(r){if(r.testCredit)return 0;const amount=Math.min(1000,Number.MAX_SAFE_INTEGER-r.balance);r.balance+=amount;r.testCredit=true;return amount}

// Free chest claims share the existing sealed reveal transaction.
export function normalizeFreeChest(raw,fresh=false){
 const valid=raw?.version===1;
 const day=valid&&typeof raw.claimedDay==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.claimedDay)?raw.claimedDay:'';
 return {version:1,welcomeAvailable:valid?raw.welcomeAvailable===true:fresh,claimedDay:day};
}
export function freeChestStatus(r,activity,now=new Date()){
 const c=normalizeFreeChest(r.freeChest),day=localDay(now);
 const count=activity?.day===day&&Array.isArray(activity.completed)?new Set(activity.completed.filter(k=>['quiz','talk','pet','word'].includes(k))).size:0;
 const welcome=c.welcomeAvailable,daily=count>=3&&c.claimedDay<day;
 return {welcome,daily,count,claimed:c.claimedDay>=day,available:(welcome||daily)&&!r.pendingReveal&&r.owned.length<ITEMS.length};
}
export function claimFreeChest(r,activity,now=new Date(),random=Math.random){
 const status=freeChestStatus(r,activity,now);
 if(!status.available)return {error:'Free chest unavailable'};
 const item=drawTreasure(r,random);if(!item)return {error:'You already own every item'};
 const c=normalizeFreeChest(r.freeChest);
 if(status.welcome)c.welcomeAvailable=false;else c.claimedDay=localDay(now);
 r.freeChest=c;r.owned.push(item.id);r.pendingReveal={id:item.id,source:'chest',opened:false};
 return {item};
}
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
 r.pendingReveal=null;if(item&&equip)equipItem(r,item.id);return item;
}
