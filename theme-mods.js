// Declarative theme and raster cosmetic packs. No code, archives, paths or remote assets.
import {validatePackManifest,createContentRegistry} from './content-registry.js?v=0926';
import {validateThemeTokens} from './themes.js?v=0915';
import {validateCosmeticPayload} from './cosmetic-assets.js?v=0926';
import {validateBehaviorPayload} from './behavior-mods.js?v=0926';
import {validateMediaPayload} from './media-mods.js?v=0926';
import {validateStudyRoomPayload} from './study-room-mods.js?v=0926';
import {validateWorkshopMetadata,defaultWorkshopMetadata,activeModEntries} from './workshop-packaging.js?v=0926';
export const MOD_STORAGE_KEY='miguru-mods-v1';
export const MOD_LIMITS=Object.freeze({fileBytes:524288,themeBytes:65536,behaviorBytes:65536,packs:16,themesPerPack:4,storageBytes:1048576});
const modKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
const modSize=s=>new TextEncoder().encode(s).length;
const modName=s=>typeof s==='string'&&s.trim().length>0&&Array.from(s).length<=60&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s);
export function validateThemePack(raw){
 if(!modKeys(raw,['manifest','name','themes'])||!modName(raw.name))throw Error('Invalid theme pack');
 const m=validatePackManifest(raw.manifest);
 if(!Array.isArray(raw.themes)||raw.themes.length<1||raw.themes.length>MOD_LIMITS.themesPerPack||m.content.length!==raw.themes.length||m.content.some(x=>x.kind!=='theme'))throw Error('Only 1–4 declared themes are supported');
 const ids=new Set(),themes=[];
 for(const t of raw.themes){
  if(!modKeys(t,['id','name','dark','tokens'])||!modName(t.name)||typeof t.dark!=='boolean'||!m.content.some(d=>d.id===t.id)||ids.has(t.id))throw Error('Invalid or duplicate theme payload');
  ids.add(t.id);themes.push({id:t.id,name:t.name.trim(),dark:t.dark,tokens:validateThemeTokens(t.tokens)});
 }
 return {manifest:{apiVersion:m.apiVersion,id:m.id,version:m.version,content:m.content.map(({kind,id})=>({kind,id}))},name:raw.name.trim(),themes};
}
export function parseThemePack(raw){
 if(typeof raw!=='string'||modSize(raw)>MOD_LIMITS.themeBytes)throw Error('Theme pack exceeds 64 KiB');
 return validateThemePack(JSON.parse(raw));
}
export function validateModPack(raw){
 if(raw&&typeof raw==='object'&&!Array.isArray(raw)&&Object.hasOwn(raw,'workshop')){
  const {workshop,...payload}=raw,pack=validateModPack(payload);
  if(modSize(JSON.stringify(payload))>(pack.themes||pack.personalities?MOD_LIMITS.themeBytes:MOD_LIMITS.fileBytes))throw Error('Mod payload exceeds its size limit');
  const result={...pack,workshop:validateWorkshopMetadata(workshop,pack.manifest.id)};
  if(modSize(JSON.stringify(result))>MOD_LIMITS.fileBytes)throw Error('Pack with metadata exceeds 512 KiB');return result;
 }
 if(modKeys(raw,['manifest','name','themes']))return validateThemePack(raw);
 if(modKeys(raw,['manifest','name','decks','rooms'])){
  if(!modName(raw.name))throw Error('Invalid study or room pack name');
  const m=validatePackManifest(raw.manifest),fields={learning:'decks',room:'rooms'};
  if(Object.values(fields).some(k=>!Array.isArray(raw[k])||raw[k].length>(k==='decks'?4:2))||raw.decks.length+raw.rooms.length!==m.content.length||m.content.some(d=>!Object.hasOwn(fields,d.kind)))throw Error('Use up to four decks and two rooms');
  const result={manifest:{apiVersion:m.apiVersion,id:m.id,version:m.version,content:m.content.map(({kind,id})=>({kind,id}))},name:raw.name.trim()};
  for(const [kind,field] of Object.entries(fields)){const seen=new Set();result[field]=raw[field].map(item=>{if(!item||!m.content.some(d=>d.kind===kind&&d.id===item.id)||seen.has(item.id))throw Error('Undeclared or duplicate study/room ID');seen.add(item.id);return validateStudyRoomPayload(item,kind)})}
  if(modSize(JSON.stringify(result))>MOD_LIMITS.fileBytes)throw Error('Study and room pack exceeds 512 KiB');return result;
 }
 if(modKeys(raw,['manifest','name','sounds','voices','animations'])){
  if(!modName(raw.name))throw Error('Invalid media pack name');
  const m=validatePackManifest(raw.manifest),fields={sound:'sounds',voice:'voices',animation:'animations'};
  if(Object.values(fields).some(k=>!Array.isArray(raw[k])||raw[k].length>2)||Object.values(fields).reduce((n,k)=>n+raw[k].length,0)!==m.content.length||m.content.some(d=>!Object.hasOwn(fields,d.kind)))throw Error('Use up to two sets of each media kind');
  const result={manifest:{apiVersion:m.apiVersion,id:m.id,version:m.version,content:m.content.map(({kind,id})=>({kind,id}))},name:raw.name.trim()};
  for(const [kind,field] of Object.entries(fields)){const seen=new Set();result[field]=raw[field].map(item=>{if(!item||!m.content.some(d=>d.kind===kind&&d.id===item.id)||seen.has(item.id))throw Error('Undeclared or duplicate media ID');seen.add(item.id);return validateMediaPayload(item,kind)})}
  if(modSize(JSON.stringify(result))>MOD_LIMITS.fileBytes)throw Error('Media pack exceeds 512 KiB');return result;
 }
 if(modKeys(raw,['manifest','name','personalities','dialogues'])){
  if(!modName(raw.name))throw Error('Invalid behavior pack name');
  const m=validatePackManifest(raw.manifest);
  if(!Array.isArray(raw.personalities)||!Array.isArray(raw.dialogues)||raw.personalities.length>4||raw.dialogues.length>4||raw.personalities.length+raw.dialogues.length!==m.content.length||m.content.some(d=>!['personality','dialogue'].includes(d.kind)))throw Error('Use up to 4 personalities and 4 dialogue sets');
  const validate=(list,kind)=>{const seen=new Set();return list.map(item=>{if(!item||!m.content.some(d=>d.kind===kind&&d.id===item.id)||seen.has(item.id))throw Error('Undeclared or duplicate behavior ID');seen.add(item.id);return validateBehaviorPayload(item,kind)})};
  const result={manifest:{apiVersion:m.apiVersion,id:m.id,version:m.version,content:m.content.map(({kind,id})=>({kind,id}))},name:raw.name.trim(),personalities:validate(raw.personalities,'personality'),dialogues:validate(raw.dialogues,'dialogue')};
  if(modSize(JSON.stringify(result))>MOD_LIMITS.behaviorBytes)throw Error('Behavior pack exceeds 64 KiB');return result;
 }
 if(!modKeys(raw,['manifest','name','forms','accessories'])||!modName(raw.name))throw Error('Invalid cosmetic pack');
 const m=validatePackManifest(raw.manifest);
 if(!Array.isArray(raw.forms)||!Array.isArray(raw.accessories)||raw.forms.length>2||raw.accessories.length>4||raw.forms.length+raw.accessories.length!==m.content.length||m.content.some(d=>!['form','accessory'].includes(d.kind)))throw Error('Only up to 2 forms and 4 accessories are supported');
 const validate=(list,kind)=>{const seen=new Set();return list.map(item=>{if(!item||!m.content.some(d=>d.kind===kind&&d.id===item.id)||seen.has(item.id))throw Error('Undeclared or duplicate cosmetic ID');seen.add(item.id);return validateCosmeticPayload(item,kind)})};
 const result={manifest:{apiVersion:m.apiVersion,id:m.id,version:m.version,content:m.content.map(({kind,id})=>({kind,id}))},name:raw.name.trim(),forms:validate(raw.forms,'form'),accessories:validate(raw.accessories,'accessory')};
 if(modSize(JSON.stringify(result))>MOD_LIMITS.fileBytes)throw Error('Cosmetic pack exceeds 512 KiB');
 return result;
}
export function parseModPack(raw){
 if(typeof raw!=='string'||modSize(raw)>MOD_LIMITS.fileBytes)throw Error('Mod pack exceeds 512 KiB');
 const obj=JSON.parse(raw);
 if(modKeys(obj,['manifest','name','themes']))return parseThemePack(raw);
 if(modKeys(obj,['manifest','name','personalities','dialogues'])&&modSize(raw)>MOD_LIMITS.behaviorBytes)throw Error('Behavior pack exceeds 64 KiB');
 return validateModPack(obj);
}
export function exportModPackage(raw){
 const pack=validateModPack(raw);
 const result=JSON.stringify(validateModPack({...pack,workshop:pack.workshop||defaultWorkshopMetadata(pack)}));
 return result;
}
export function emptyModLibrary(){return {version:1,safeMode:false,packs:[]}}
export function validateModLibrary(raw){
 if(!modKeys(raw,['version','safeMode','packs'])||raw.version!==1||typeof raw.safeMode!=='boolean'||!Array.isArray(raw.packs)||raw.packs.length>MOD_LIMITS.packs)throw Error('Invalid or unsupported mod library');
 const packs=raw.packs.map(entry=>{if(!modKeys(entry,['enabled','pack'])||typeof entry.enabled!=='boolean')throw Error('Invalid library entry');return {enabled:entry.enabled,pack:validateModPack(entry.pack)}});
 createContentRegistry(packs.map(x=>x.pack.manifest));
 const result={version:1,safeMode:raw.safeMode,packs};
 if(modSize(JSON.stringify(result))>MOD_LIMITS.storageBytes)throw Error('Mod library storage limit reached');
 return result;
}
export function installModPack(library,raw,{replace=false}={}){
 const pack=validateModPack(raw),found=library.packs.find(x=>x.pack.manifest.id===pack.manifest.id);
 if(found&&!replace)throw Error('Pack already installed; confirm replacement');
 const packs=found?library.packs.map(x=>x===found?{enabled:x.enabled,pack}:x):[...library.packs,{enabled:true,pack}];
 return validateModLibrary({...library,packs});
}
export function installThemePack(library,raw,options){return installModPack(library,validateThemePack(raw),options)}
export function changeModLibrary(library,action,id,value){
 if(action==='safe'&&typeof value==='boolean')return validateModLibrary({...library,safeMode:value});
 if(!library.packs.some(x=>x.pack.manifest.id===id))throw Error('Unknown installed pack');
 if(action==='remove')return validateModLibrary({...library,packs:library.packs.filter(x=>x.pack.manifest.id!==id)});
 if(action==='enable'&&typeof value==='boolean')return validateModLibrary({...library,packs:library.packs.map(x=>x.pack.manifest.id===id?{...x,enabled:value}:x)});
 throw Error('Invalid mod operation');
}
export function enabledModThemes(library){
 if(library.safeMode)return [];
 return activeModEntries(library).flatMap(x=>(x.pack.themes||[]).map(t=>({...t,id:x.pack.manifest.id+':'+t.id,packName:x.pack.name})));
}
export function createModStore(storage){
 return {
  read(){let raw;try{raw=storage().getItem(MOD_STORAGE_KEY);if(raw===null)return {raw,library:emptyModLibrary(),error:''};if(modSize(raw)>MOD_LIMITS.storageBytes)throw Error('Storage limit exceeded');return {raw,library:validateModLibrary(JSON.parse(raw)),error:''}}catch{return {raw,library:{...emptyModLibrary(),safeMode:true},error:'Stored mods are unavailable or invalid. Built-in themes remain usable. Reset the mod library only if you want to discard installed packs.'}}},
  write(next,expectedRaw){
   try{const valid=validateModLibrary(next),raw=JSON.stringify(valid),target=storage();if(expectedRaw===undefined||target.getItem(MOD_STORAGE_KEY)!==expectedRaw)return {ok:false,error:'Mod library changed or storage is unavailable. Reload and try again.'};target.setItem(MOD_STORAGE_KEY,raw);return {ok:true,raw,library:valid,error:''}}catch(e){return {ok:false,error:'Mod library could not be saved: '+e.message}}
  }
 };
}
