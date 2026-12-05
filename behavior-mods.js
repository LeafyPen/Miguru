import {activeModEntries} from './workshop-packaging.js?v=0926';
// Declarative companion behaviour packs. All phrases are plain text, not instructions or quiz data.
import {TRAIT_DEFAULTS} from './profile.js?v=0926';
export const DIALOGUE_EVENTS=Object.freeze(['pet','chatter','arrival','correct','encourage']);
const behaviorKeys=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(value,k));
function behaviorText(value,max){
 if(typeof value!=='string'||!value.trim()||Array.from(value).length>max||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/.test(value))throw Error('Invalid plain-text dialogue or label');
 return value.trim();
}
export function validateBehaviorPayload(raw,kind){
 if(kind==='personality'){
  if(!behaviorKeys(raw,['id','name','description','traits'])||!behaviorKeys(raw.traits,Object.keys(TRAIT_DEFAULTS)))throw Error('Invalid personality payload');
  const traits={};for(const key of Object.keys(TRAIT_DEFAULTS)){const v=raw.traits[key];if(!Number.isInteger(v)||v<0||v>100)throw Error('Traits must be integers from 0 to 100');traits[key]=v}
  return {id:raw.id,name:behaviorText(raw.name,60),description:behaviorText(raw.description,160),traits};
 }
 if(kind!=='dialogue'||!behaviorKeys(raw,['id','name','events'])||!raw.events||typeof raw.events!=='object'||Array.isArray(raw.events))throw Error('Invalid dialogue payload');
 const keys=Object.keys(raw.events);if(!keys.length||keys.some(k=>!DIALOGUE_EVENTS.includes(k)))throw Error('Unknown dialogue event');
 const events={};for(const key of keys){
  const pool=raw.events[key];if(!Array.isArray(pool)||pool.length<1||pool.length>12)throw Error('Use 1–12 phrases per event');
  const seen=new Set();events[key]=pool.map(line=>{if(!Array.isArray(line)||line.length!==3)throw Error('Each phrase needs Japanese, romaji and English');const phrase=line.map((v,i)=>behaviorText(v,i===0?80:160));if(!/[\u3040-\u30ff\u3400-\u9fff]/.test(phrase[0])||seen.has(phrase[0]))throw Error('Japanese text required; duplicate phrase not allowed');seen.add(phrase[0]);return phrase});
 }
 return {id:raw.id,name:behaviorText(raw.name,60),events};
}
export function activeBehaviorPacks(library,kind){
 if(library.safeMode)return [];
 const key=kind==='personality'?'personalities':kind==='dialogue'?'dialogues':null;if(!key)return [];
 return activeModEntries(library).flatMap(x=>(x.pack[key]||[]).map(t=>({...t,id:x.pack.manifest.id+':'+t.id,packName:x.pack.name})));
}
export function modDialogueLine(profile,event,base,library,{random=Math.random,previous='',force=false}={}){
 if(!profile||profile.version!==1||!DIALOGUE_EVENTS.includes(event))return base;
 const pack=activeBehaviorPacks(library,'dialogue').find(d=>d.id===profile.dialoguePack);
 const pool=pack?.events[event]?.filter(l=>l[0]!==previous);
 if(!pool?.length||(!force&&random()>=.8))return base;
 return pool[Math.max(0,Math.min(pool.length-1,Math.floor(random()*pool.length)))]||base;
}
