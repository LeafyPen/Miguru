// Portable, platform-neutral metadata and dependency resolution. No Steam API or network access.
export const MOD_APP_VERSION='0.9.24';
export const WORKSHOP_FORMAT_VERSION=1;
const workshopVersion=/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;
const workshopId=/^[a-z][a-z0-9-]{0,29}\.[a-z][a-z0-9-]{0,29}$/;
const workshopKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
const workshopValidVersion=v=>typeof v==='string'&&workshopVersion.test(v);
export function compareModVersions(a,b){
 if(!workshopValidVersion(a)||!workshopValidVersion(b))throw Error('Invalid numeric version');
 const x=a.split('.').map(Number),y=b.split('.').map(Number);
 for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]<y[i]?-1:1;return 0;
}
function workshopText(value,max,empty=false){
 if(typeof value!=='string'||(!empty&&!value.trim())||Array.from(value).length>max||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/.test(value))throw Error('Invalid workshop metadata text');
 return value.trim();
}
function workshopRange(min,max){
 if(!workshopValidVersion(min)||max!==null&&(!workshopValidVersion(max)||compareModVersions(min,max)>0))throw Error('Invalid compatibility version range');
 return {minVersion:min,maxVersion:max};
}
function workshopInRange(version,range){
 return compareModVersions(version,range.minVersion)>=0&&(range.maxVersion===null||compareModVersions(version,range.maxVersion)<=0);
}
export function validateWorkshopMetadata(raw,id){
 if(!workshopKeys(raw,['formatVersion','author','description','tags','minAppVersion','maxAppVersion','dependencies'])||raw.formatVersion!==WORKSHOP_FORMAT_VERSION)throw Error('Invalid or unsupported workshop metadata');
 const author=workshopText(raw.author,60),description=workshopText(raw.description,400,true),range=workshopRange(raw.minAppVersion,raw.maxAppVersion);
 if(!Array.isArray(raw.tags)||raw.tags.length>8||!Array.from(raw.tags).every(t=>typeof t==='string'&&/^[a-z][a-z0-9-]{0,23}$/.test(t))||new Set(raw.tags).size!==raw.tags.length)throw Error('Invalid workshop tags');
 if(!Array.isArray(raw.dependencies)||raw.dependencies.length>8)throw Error('Use up to eight required dependencies');
 const seen=new Set();const dependencies=raw.dependencies.map(d=>{
  if(!workshopKeys(d,['id','minVersion','maxVersion'])||typeof d.id!=='string'||!workshopId.test(d.id)||d.id===id||seen.has(d.id))throw Error('Invalid, duplicate or self dependency');
  seen.add(d.id);return {id:d.id,...workshopRange(d.minVersion,d.maxVersion)};
 });
 return {formatVersion:WORKSHOP_FORMAT_VERSION,author,description,tags:[...raw.tags],minAppVersion:range.minVersion,maxAppVersion:range.maxVersion,dependencies};
}
export function defaultWorkshopMetadata(pack){
 return {formatVersion:WORKSHOP_FORMAT_VERSION,author:pack.manifest.id.split('.')[0],description:'',tags:[...new Set(pack.manifest.content.map(d=>d.kind))].slice(0,8),minAppVersion:MOD_APP_VERSION,maxAppVersion:null,dependencies:[]};
}
// Fixed-point activation: cycles and missing/transitively inactive requirements remain inactive.
// Stored packs and their enabled flags are never modified by this resolver.
export function resolveModAvailability(library,appVersion=MOD_APP_VERSION){
 const entries=library.packs,byId=new Map(entries.map(e=>[e.pack.manifest.id,e])),reasons=new Map(),eligible=[];
 for(const e of entries){
  const id=e.pack.manifest.id,w=e.pack.workshop;
  if(library.safeMode){reasons.set(id,'Safe mode');continue}
  if(!e.enabled){reasons.set(id,'Disabled');continue}
  if(w&&!workshopInRange(appVersion,{minVersion:w.minAppVersion,maxVersion:w.maxAppVersion})){reasons.set(id,'Requires Miguru '+w.minAppVersion+(w.maxAppVersion?'–'+w.maxAppVersion:' or later'));continue}
  const missing=(w?.dependencies||[]).find(d=>!byId.has(d.id)||!workshopInRange(byId.get(d.id).pack.manifest.version,d));
  if(missing){reasons.set(id,'Missing or incompatible dependency: '+missing.id);continue}
  eligible.push(e);
 }
 const active=new Set();
 for(let i=0;i<eligible.length;i++){
  let changed=false;
  for(const e of eligible){const id=e.pack.manifest.id;if(!active.has(id)&&(e.pack.workshop?.dependencies||[]).every(d=>active.has(d.id))){active.add(id);changed=true}}
  if(!changed)break;
 }
 for(const e of eligible){
  const id=e.pack.manifest.id;
  if(active.has(id))reasons.set(id,'Active');
  else{const d=e.pack.workshop.dependencies.find(d=>!active.has(d.id));reasons.set(id,'Inactive or cyclic dependency: '+d.id)}
 }
 return {active,reasons};
}
export function activeModEntries(library){const {active}=resolveModAvailability(library);return library.packs.filter(e=>active.has(e.pack.manifest.id))}
