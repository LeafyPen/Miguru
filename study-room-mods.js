import {activeModEntries} from './workshop-packaging.js?v=0925';
// Community flashcards and static room artwork; never part of graded study.
import {validateRaster,rasterPng} from './cosmetic-assets.js?v=0925';
const roomKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
function roomText(s,max){if(typeof s!=='string'||!s.trim()||Array.from(s).length>max||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/.test(s))throw Error('Invalid community text');return s.trim()}
export function validateStudyRoomPayload(raw,kind){
 if(kind==='room'){
  if(!roomKeys(raw,['id','name','image']))throw Error('Invalid room decoration');
  return {id:raw.id,name:roomText(raw.name,60),image:validateRaster(raw.image,'form')};
 }
 if(kind!=='learning'||!roomKeys(raw,['id','name','description','cards'])||!Array.isArray(raw.cards)||raw.cards.length<1||raw.cards.length>60)throw Error('Use 1–60 flashcards in a learning deck');
 const seen=new Set();const cards=raw.cards.map(c=>{
  if(!roomKeys(c,['japanese','reading','english']))throw Error('Each card needs Japanese, reading and English');
  const japanese=roomText(c.japanese,80),reading=roomText(c.reading,120),english=roomText(c.english,160);
  if(!/[\u3040-\u30ff\u3400-\u9fff]/.test(japanese)||seen.has(japanese))throw Error('Japanese text required; duplicate flashcard not allowed');
  seen.add(japanese);return {japanese,reading,english};
 });
 return {id:raw.id,name:roomText(raw.name,60),description:roomText(raw.description,160),cards};
}
export function activeStudyRoom(library,kind){
 if(library.safeMode||!['learning','room'].includes(kind))return [];
 const field=kind==='learning'?'decks':'rooms';
 return activeModEntries(library).flatMap(({pack})=>(pack[field]||[]).map(item=>({...item,id:pack.manifest.id+':'+item.id,packName:pack.name})));
}
export function selectedRoom(library,profile){
 if(profile?.version!==1)return undefined;
 return activeStudyRoom(library,'room').find(room=>room.id===profile.roomPack);
}
export function roomArtwork(room){return room?rasterPng(room.image):null}
