import {activeModEntries} from './workshop-packaging.js?v=0924';
// Bounded RGBA8 raster assets. The game constructs a PNG itself; it never parses
// third-party compressed images, SVG, HTML, URLs, or filesystem paths.
export const COSMETIC_SLOTS=Object.freeze(['head','face','neck','charm']);
const cosmeticRef=/^[a-z][a-z0-9-]{0,29}\.[a-z][a-z0-9-]{0,29}:[a-z][a-z0-9-]{0,47}$/;
export function isCosmeticRef(value){return typeof value==='string'&&cosmeticRef.test(value)}
export function normalizeCosmetics(raw){return Object.fromEntries(COSMETIC_SLOTS.filter(slot=>isCosmeticRef(raw?.[slot])).map(slot=>[slot,raw[slot]]))}
const rasterKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
export function validateRaster(raw,kind){
 if(!rasterKeys(raw,['width','height','rgba'])||!Number.isInteger(raw.width)||!Number.isInteger(raw.height)||raw.width<1||raw.height<1)throw Error('Invalid raster dimensions');
 const w=raw.width,h=raw.height;
 if(kind==='form'?(w>220||h>165||w*3!==h*4):(kind!=='accessory'||w>128||h>128))throw Error('Raster exceeds supported dimensions or form is not 4:3');
 const size=w*h*4;
 if(typeof raw.rgba!=='string'||raw.rgba.length!==4*Math.ceil(size/3)||!/^[A-Za-z0-9+/]+={0,2}$/.test(raw.rgba))throw Error('Invalid raster encoding');
 const decoded=atob(raw.rgba);
 if(decoded.length!==size||btoa(decoded)!==raw.rgba)throw Error('Raster length or encoding mismatch');
 return Object.freeze({width:w,height:h,rgba:raw.rgba});
}
const pngCache=new WeakMap();
const uint32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return (crc^0xffffffff)>>>0}
function pngChunk(type,data){const content=Uint8Array.from([...type].map(c=>c.charCodeAt(0)).concat(Array.from(data)));return [...uint32(data.length),...content,...uint32(crc32(content))]}
export function rasterPng(asset){
 if(pngCache.has(asset))return pngCache.get(asset);
 const w=asset.width,h=asset.height,raw=atob(asset.rgba),scan=new Uint8Array(h*(w*4+1));
 for(let y=0;y<h;y++)for(let x=0;x<w*4;x++)scan[y*(w*4+1)+1+x]=raw.charCodeAt(y*w*4+x);
 const z=[0x78,0x01];let a=1,b=0;
 for(let i=0;i<scan.length;i+=65535){const n=Math.min(65535,scan.length-i);z.push(i+n===scan.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255);for(let j=i;j<i+n;j++){const v=scan[j];z.push(v);a=(a+v)%65521;b=(b+a)%65521}}
 z.push(...uint32((b<<16)|a));
 const bytes=[137,80,78,71,13,10,26,10,...pngChunk('IHDR',[...uint32(w),...uint32(h),8,6,0,0,0]),...pngChunk('IDAT',z),...pngChunk('IEND',[])];
 let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.slice(i,i+8192));
 const url='data:image/png;base64,'+btoa(binary);pngCache.set(asset,url);return url;
}
export function validateCosmeticPayload(raw,kind){
 const form=kind==='form';
 if(!rasterKeys(raw,form?['id','name','image','anchors']:['id','name','image','slot','size'])||typeof raw.name!=='string'||!raw.name.trim()||Array.from(raw.name).length>60||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(raw.name))throw Error('Invalid cosmetic descriptor');
 const base={id:raw.id,name:raw.name.trim(),image:validateRaster(raw.image,kind)};
 if(form){if(!rasterKeys(raw.anchors,COSMETIC_SLOTS)||!COSMETIC_SLOTS.every(s=>Array.isArray(raw.anchors[s])&&raw.anchors[s].length===2&&raw.anchors[s].every(n=>Number.isFinite(n)&&n>=0&&n<=100)))throw Error('Invalid form anchors');return {...base,anchors:Object.fromEntries(COSMETIC_SLOTS.map(s=>[s,[...raw.anchors[s]]]))}}
 if(!COSMETIC_SLOTS.includes(raw.slot)||!Number.isFinite(raw.size)||raw.size<5||raw.size>45)throw Error('Invalid accessory slot or size');
 return {...base,slot:raw.slot,size:raw.size};
}
export function activeCosmetics(library,kind){if(library.safeMode)return [];const field=kind==='form'?'forms':'accessories';return activeModEntries(library).flatMap(({pack})=>(pack[field]||[]).map(x=>({...x,id:pack.manifest.id+':'+x.id,packName:pack.name,asset:rasterPng(x.image),alt:x.name+' Miguru'})))}
export function visualEquipment(core,selected,accessories){
 return COSMETIC_SLOTS.map(slot=>accessories.find(a=>a.slot===slot&&a.id===selected?.[slot])||core.find(i=>i.slot===slot)).filter(Boolean);
}
