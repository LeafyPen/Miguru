import {activeModEntries} from './workshop-packaging.js?v=0926';
// Data-only media: bounded synthesized notes, raw mono PCM and scale keyframes.
export const MEDIA_KINDS=Object.freeze(['sound','voice','animation']);
export const MEDIA_CUES=Object.freeze(['pet','correct','gentle','mastery','mastered','discovery','complete','achievement','chest','reveal']);
const mediaKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
const mediaText=(s,max)=>typeof s==='string'&&s.trim()&&Array.from(s).length<=max&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/.test(s);
const mediaNumber=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
export function validateMediaPayload(raw,kind){
 const field=kind==='sound'?'cues':kind==='voice'?'clips':kind==='animation'?'motions':null;
 if(!field||!mediaKeys(raw,['id','name',field])||!mediaText(raw.name,60))throw Error('Invalid media descriptor');
 const base={id:raw.id,name:raw.name.trim()};
 if(kind==='voice'){
  if(!Array.isArray(raw.clips)||raw.clips.length<1||raw.clips.length>4)throw Error('Use 1–4 recorded pet phrases');
  const seen=new Set();return {...base,clips:raw.clips.map(c=>{
   if(!mediaKeys(c,['phrase','pcm'])||!mediaText(c.phrase,80)||!/[\u3040-\u30ff\u3400-\u9fff]/.test(c.phrase)||seen.has(c.phrase)||typeof c.pcm!=='string'||c.pcm.length>32000||! /^[A-Za-z0-9+/]+={0,2}$/.test(c.pcm))throw Error('Invalid voice clip');
   const bytes=atob(c.pcm);if(bytes.length<800||bytes.length>24000||btoa(bytes)!==c.pcm)throw Error('Voice PCM must be 0.1–3 seconds at 8 kHz');
   seen.add(c.phrase);return {phrase:c.phrase,pcm:c.pcm};
  })};
 }
 const obj=raw[field];const allowed=kind==='sound'?MEDIA_CUES:['happy','sad','gentle'];
 if(!obj||typeof obj!=='object'||Array.isArray(obj)||!Object.keys(obj).length||Object.keys(obj).some(k=>!allowed.includes(k)))throw Error('Unknown media event');
 const entries=Object.entries(obj).map(([k,v])=>{
  if(kind==='sound'){
   if(!Array.isArray(v)||v.length<1||v.length>8||v.some(n=>!Array.isArray(n)||n.length!==3||!mediaNumber(n[0],0,1.5)||!mediaNumber(n[1],180,1800)||!mediaNumber(n[2],.04,.4)||n[0]+n[2]>2))throw Error('Invalid sound notes');
   return [k,v.map(n=>[...n])];
  }
  if(!mediaKeys(v,['duration','frames'])||!Number.isInteger(v.duration)||v.duration<120||v.duration>1000||!Array.isArray(v.frames)||v.frames.length<3||v.frames.length>8||v.frames.some(n=>!Array.isArray(n)||n.length!==2||n.some(x=>!mediaNumber(x,.8,1.2)))||v.frames[0].some(x=>x!==1)||v.frames.at(-1).some(x=>x!==1))throw Error('Invalid scale animation');
  return [k,{duration:v.duration,frames:v.frames.map(n=>[...n])}];
 });
 return {...base,[field]:Object.fromEntries(entries)};
}
export function activeMedia(library,kind){
 if(library.safeMode||!MEDIA_KINDS.includes(kind))return [];
 const field={sound:'sounds',voice:'voices',animation:'animations'}[kind];
 return activeModEntries(library).flatMap(x=>(x.pack[field]||[]).map(v=>({...v,id:x.pack.manifest.id+':'+v.id,packName:x.pack.name})));
}
export function selectedMedia(library,profile,kind){
 if(profile?.version!==1)return undefined;
 return activeMedia(library,kind).find(v=>v.id===profile[kind+'Pack']);
}
// Construct a canonical PCM WAV instead of accepting compressed/third-party containers.
export function mediaWav(pcm){
 const bytes=atob(pcm),buffer=new Uint8Array(44+bytes.length+(bytes.length%2)),view=new DataView(buffer.buffer);
 const tag=(offset,s)=>{for(let i=0;i<s.length;i++)buffer[offset+i]=s.charCodeAt(i)};
 tag(0,'RIFF');view.setUint32(4,buffer.length-8,true);tag(8,'WAVE');tag(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,8000,true);view.setUint32(28,8000,true);view.setUint16(32,1,true);view.setUint16(34,8,true);tag(36,'data');view.setUint32(40,bytes.length,true);
 for(let i=0;i<bytes.length;i++)buffer[44+i]=128+Math.round((bytes.charCodeAt(i)-128)*.5);
 let data='';for(let i=0;i<buffer.length;i+=8192)data+=String.fromCharCode(...buffer.subarray(i,i+8192));return 'data:audio/wav;base64,'+btoa(data);
}
export function mediaVoiceClips(library,profile){
 const v=selectedMedia(library,profile,'voice');return Object.fromEntries((v?.clips||[]).map(c=>[c.phrase,mediaWav(c.pcm)]));
}
