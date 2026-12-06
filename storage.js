// Local-only recovery history. Portable save format remains version 1.
export const SAVE_KEY='miguru-v1';
export const BACKUP_KEY='miguru-save-history-v1';
export const BACKUP_LIMIT=3;
export const BACKUP_INTERVAL=6*60*60*1000;
const MAX_SNAPSHOT=700000; // UTF-16 code units; leave room for main save and mods.
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
function parse(raw){try{const value=JSON.parse(raw);return object(value)?value:null}catch{return null}}
const recoverable=value=>object(value)&&object(value.learning);
export function createLocalSaveStore(storage,now=()=>Date.now()){
 let blocked=false,warning='';
 function current(){const raw=storage().getItem(SAVE_KEY);return {raw,value:raw===null?null:parse(raw)}}
 function history(){
  const raw=storage().getItem(BACKUP_KEY);if(raw===null)return [];
  const data=JSON.parse(raw);if(!Array.isArray(data)||data.length>BACKUP_LIMIT||data.some(e=>!object(e)||!Number.isSafeInteger(e.at)||e.at<0||typeof e.raw!=='string'||e.raw.length>MAX_SNAPSHOT||!recoverable(parse(e.raw)))||new Set(data.map(e=>e.at)).size!==data.length)throw Error('Invalid backup history');
  return data.sort((a,b)=>b.at-a.at);
 }
 function checkpoint(previous,force){
  if(!recoverable(previous.value))return;
  const list=history(),latest=list[0],time=now();
  if(latest?.raw===previous.raw)return;
  if(!force&&latest&&time>=latest.at&&time-latest.at<BACKUP_INTERVAL)return;
  if(previous.raw.length>MAX_SNAPSHOT)throw Error('Save too large for automatic backup');
  const at=Math.max(time,(latest?.at??-1)+1);
  storage().setItem(BACKUP_KEY,JSON.stringify([{at,raw:previous.raw},...list].slice(0,BACKUP_LIMIT)));
 }
 function write(state,replace=false){
  try{
   const previous=current();
   if(previous.raw!==null&&!previous.value)blocked=true;
   if(blocked&&!replace)return false;
   const raw=JSON.stringify(state);if(!object(parse(raw)))return false;
   try{checkpoint(previous,replace);warning=''}catch{warning='Automatic backup unavailable. Export a manual backup.';if(replace)return false}
   storage().setItem(SAVE_KEY,raw);blocked=false;return true;
  }catch{return false}
 }
 return {
  read(){try{const p=current();blocked=p.raw!==null&&!p.value;return p.value||{}}catch{blocked=true;return {}}},
  write(state){return write(state)},
  replace(state){return write(state,true)},
  blocked(){return blocked},
  warning(){return warning},
  raw(){try{return current().raw}catch{return null}},
  backups(){try{return history().map(({at,raw})=>({at,state:parse(raw)}))}catch{warning='Backup history unavailable. Export a manual backup.';return []}},
  backup(state){return JSON.stringify({format:'miguru',version:1,state},null,2)}
 };
}
