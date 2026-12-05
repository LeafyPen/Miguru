// Theme-only data packs. No code, archives, paths, URLs or remote assets are accepted.
import {validatePackManifest,createContentRegistry} from './content-registry.js?v=0915';
import {validateThemeTokens} from './themes.js?v=0915';
export const MOD_STORAGE_KEY='miguru-mods-v1';
export const MOD_LIMITS=Object.freeze({fileBytes:65536,packs:16,themesPerPack:4,storageBytes:1048576});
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
 if(typeof raw!=='string'||modSize(raw)>MOD_LIMITS.fileBytes)throw Error('Theme pack exceeds 64 KiB');
 return validateThemePack(JSON.parse(raw));
}
export function emptyModLibrary(){return {version:1,safeMode:false,packs:[]}}
export function validateModLibrary(raw){
 if(!modKeys(raw,['version','safeMode','packs'])||raw.version!==1||typeof raw.safeMode!=='boolean'||!Array.isArray(raw.packs)||raw.packs.length>MOD_LIMITS.packs)throw Error('Invalid or unsupported mod library');
 const packs=raw.packs.map(entry=>{if(!modKeys(entry,['enabled','pack'])||typeof entry.enabled!=='boolean')throw Error('Invalid library entry');return {enabled:entry.enabled,pack:validateThemePack(entry.pack)}});
 createContentRegistry(packs.map(x=>x.pack.manifest));
 const result={version:1,safeMode:raw.safeMode,packs};
 if(modSize(JSON.stringify(result))>MOD_LIMITS.storageBytes)throw Error('Mod library storage limit reached');
 return result;
}
export function installThemePack(library,raw,{replace=false}={}){
 const pack=validateThemePack(raw),found=library.packs.find(x=>x.pack.manifest.id===pack.manifest.id);
 if(found&&!replace)throw Error('Pack already installed; confirm replacement');
 const packs=found?library.packs.map(x=>x===found?{enabled:x.enabled,pack}:x):[...library.packs,{enabled:true,pack}];
 return validateModLibrary({...library,packs});
}
export function changeModLibrary(library,action,id,value){
 if(action==='safe'&&typeof value==='boolean')return validateModLibrary({...library,safeMode:value});
 if(!library.packs.some(x=>x.pack.manifest.id===id))throw Error('Unknown installed pack');
 if(action==='remove')return validateModLibrary({...library,packs:library.packs.filter(x=>x.pack.manifest.id!==id)});
 if(action==='enable'&&typeof value==='boolean')return validateModLibrary({...library,packs:library.packs.map(x=>x.pack.manifest.id===id?{...x,enabled:value}:x)});
 throw Error('Invalid mod operation');
}
export function enabledModThemes(library){
 if(library.safeMode)return [];
 return library.packs.filter(x=>x.enabled).flatMap(x=>x.pack.themes.map(t=>({...t,id:x.pack.manifest.id+':'+t.id,packName:x.pack.name})));
}
export function createModStore(storage){
 return {
  read(){let raw;try{raw=storage().getItem(MOD_STORAGE_KEY);if(raw===null)return {raw,library:emptyModLibrary(),error:''};if(modSize(raw)>MOD_LIMITS.storageBytes)throw Error('Storage limit exceeded');return {raw,library:validateModLibrary(JSON.parse(raw)),error:''}}catch{return {raw,library:{...emptyModLibrary(),safeMode:true},error:'Stored mods are unavailable or invalid. Built-in themes remain usable. Reset the mod library only if you want to discard installed packs.'}}},
  write(next,expectedRaw){
   try{const valid=validateModLibrary(next),raw=JSON.stringify(valid),target=storage();if(expectedRaw===undefined||target.getItem(MOD_STORAGE_KEY)!==expectedRaw)return {ok:false,error:'Mod library changed or storage is unavailable. Reload and try again.'};target.setItem(MOD_STORAGE_KEY,raw);return {ok:true,raw,library:valid,error:''}}catch(e){return {ok:false,error:'Mod library could not be saved: '+e.message}}
  }
 };
}
