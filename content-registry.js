// Catalog metadata only: no loader, executable scripts, files, or gameplay mutation.
import {FORMS} from './appearance.js?v=097';
import {ITEMS} from './rewards.js?v=0932';
import {MILESTONES} from './achievements.js?v=0910';
import {PERSONALITIES} from './personality.js?v=0932';
import {THEMES} from './themes.js?v=0915';
export const CONTENT_API=1;
export const CONTENT_KINDS=Object.freeze(['form','accessory','personality','theme','dialogue','voice','sound','learning','room','animation','widget','achievement']);
const localId=/^[a-z][a-z0-9-]{0,47}$/;
const packId=/^[a-z][a-z0-9-]{0,29}\.[a-z][a-z0-9-]{0,29}$/;
const versionId=/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;
const exactKeys=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(value,k));
const descriptor=(namespace,kind,id)=>Object.freeze({namespace,kind,id,ref:namespace+':'+id});
export function coreContent(){
 return Object.freeze([...FORMS.map(f=>descriptor('core','form',f.id)),...ITEMS.map(i=>descriptor('core','accessory',i.id)),...MILESTONES.map(m=>descriptor('core','achievement',m.id)),...PERSONALITIES.map(p=>descriptor('core','personality',p.id.slice(5))),...THEMES.map(t=>descriptor('core','theme',t.id.slice(5)))]);
}
// A draft manifest contract. The importer must also validate assets and content payloads before use.
export function validatePackManifest(raw){
 if(!exactKeys(raw,['apiVersion','id','version','content'])||raw.apiVersion!==CONTENT_API||typeof raw.id!=='string'||!packId.test(raw.id)||typeof raw.version!=='string'||!versionId.test(raw.version)||!Array.isArray(raw.content)||raw.content.length<1||raw.content.length>256)throw Error('Invalid or incompatible mod manifest');
 const seen=new Set(),content=[];
 for(const entry of raw.content){
   if(!exactKeys(entry,['kind','id'])||!CONTENT_KINDS.includes(entry.kind)||entry.kind==='achievement'||typeof entry.id!=='string'||!localId.test(entry.id))throw Error('Invalid mod content descriptor');
   const key=entry.kind+'/'+entry.id;if(seen.has(key))throw Error('Duplicate mod content ID');seen.add(key);content.push(descriptor(raw.id,entry.kind,entry.id));
 }
 return Object.freeze({apiVersion:CONTENT_API,id:raw.id,version:raw.version,content:Object.freeze(content)});
}
export function createContentRegistry(manifests=[]){
 const entries=new Map(),packs=new Set();
 function add(entry){const key=entry.kind+'/'+entry.ref;if(entries.has(key))throw Error('Duplicate content ID: '+key);entries.set(key,entry)}
 for(const entry of coreContent())add(entry);
 for(const raw of manifests){const pack=validatePackManifest(raw);if(packs.has(pack.id))throw Error('Duplicate mod pack');packs.add(pack.id);for(const entry of pack.content)add(entry)}
 return Object.freeze({get:(kind,ref)=>entries.get(kind+'/'+ref),list:kind=>Object.freeze([...entries.values()].filter(e=>!kind||e.kind===kind))});
}
