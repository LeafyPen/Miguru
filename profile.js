// Portable identity, independent of owner, appearance, temporary mood and earned bond.
export const PROFILE_SCHEMA=1;
export const PROFILE_GENDERS=['male','female','nonbinary','agender','unspecified','custom'];
export const PROFILE_PRONOUNS=['he/him','she/her','they/them','it/its','any','custom'];
export const TRAIT_DEFAULTS=Object.freeze({cuteness:90,stubbornness:35,shyness:45,genki:85,curiosity:75,mischief:40,patience:70,warmth:90,confidence:65,sleepiness:30,playfulness:80,diligence:75});
const identityPattern=/^[a-f0-9]{32}$/;
const civilDay=now=>{const d=new Date(now);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function civilNumber(day){if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return NaN;const d=new Date(day+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===day?d.getTime()/86400000:NaN}
const shortText=(value,max,fallback='')=>typeof value==='string'?Array.from(value.replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,max).join('')||fallback:fallback;
export function createProfileId(){
 const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
export function profileVersionSupported(raw){return raw==null||(typeof raw==='object'&&!Array.isArray(raw)&&(raw.version===undefined||raw.version===PROFILE_SCHEMA))}
function estimatedStart(saved,today,now){
 const candidates=[saved?.statistics?.started,saved?.rewards?.day,...Object.keys(saved?.statistics?.days||{})];
 if(Number.isFinite(saved?.last)&&saved.last>=0&&saved.last<=now)candidates.push(civilDay(saved.last));
 return candidates.filter(d=>Number.isFinite(civilNumber(d))&&civilNumber(d)<=civilNumber(today)).sort()[0]||null;
}
export function normalizeVisualFilters(raw){
 const bounded=(v,lo,hi,base)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):base;
 return {monochrome:bounded(raw?.monochrome,0,100,0),sepia:bounded(raw?.sepia,0,100,0),contrast:bounded(raw?.contrast,80,140,100)};
}
export function normalizeProfile(raw,saved={},now=Date.now(),makeId=createProfileId){
 if(!profileVersionSupported(raw))throw Error('Unsupported companion profile version; use a newer Miguru version.');
 const today=civilDay(now),legacy=Object.keys(saved||{}).length>0;
 const known=legacy?estimatedStart(saved,today,now):null;
 const existingIdentity=raw?.version===PROFILE_SCHEMA&&typeof raw.id==='string'&&identityPattern.test(raw.id);
 const validDay=Number.isFinite(civilNumber(raw?.createdDay))&&(existingIdentity||civilNumber(raw.createdDay)<=civilNumber(today));
 const createdDay=validDay?raw.createdDay:known||today;
 const ageBasis=validDay&&['recorded','estimated','tracking-started'].includes(raw?.ageBasis)?raw.ageBasis:legacy?(known?'estimated':'tracking-started'):'recorded';
 // Exact creation time is recorded only when known; legacy dates stay estimates.
 const createdAt=Number.isSafeInteger(raw?.createdAt)&&raw.createdAt>=0&&validDay&&raw.ageBasis==='recorded'?raw.createdAt:!legacy&&!validDay?now:null;
 const gender=PROFILE_GENDERS.includes(raw?.gender)?raw.gender:'unspecified';
 const pronouns=PROFILE_PRONOUNS.includes(raw?.pronouns)?raw.pronouns:'it/its';
 const traits=Object.fromEntries(Object.entries(TRAIT_DEFAULTS).map(([key,value])=>[key,Number.isFinite(raw?.traits?.[key])?Math.max(0,Math.min(100,Math.round(raw.traits[key]))):value]));
 const mediaRefs=Object.fromEntries(['sound','voice','animation','room'].map(k=>[k+'Pack',typeof raw?.[k+'Pack']==='string'&&/^[a-z][a-z0-9-]{0,29}\.[a-z][a-z0-9-]{0,29}:[a-z][a-z0-9-]{0,47}$/.test(raw[k+'Pack'])?raw[k+'Pack']:'core:default']));
 return {...mediaRefs,version:PROFILE_SCHEMA,id:typeof raw?.id==='string'&&identityPattern.test(raw.id)?raw.id:makeId(),name:shortText(raw?.name,40,'Miguru'),createdDay,createdAt,ageBasis,visualFilters:normalizeVisualFilters(raw?.visualFilters),gender,customGender:gender==='custom'?shortText(raw.customGender,40):'',pronouns,customPronouns:pronouns==='custom'?shortText(raw.customPronouns,60):'',personality:typeof raw?.personality==='string'&&/^(?:core|[a-z][a-z0-9-]{0,29}\.[a-z][a-z0-9-]{0,29}):[a-z][a-z0-9-]{0,47}$/.test(raw.personality)?raw.personality:'core:classic',dialoguePack:typeof raw?.dialoguePack==='string'&&/^[a-z][a-z0-9-]{0,29}\.[a-z][a-z0-9-]{0,29}:[a-z][a-z0-9-]{0,47}$/.test(raw.dialoguePack)?raw.dialoguePack:'core:default',traits};
}
export function profileAge(profile,now=Date.now()){return Math.max(0,civilNumber(civilDay(now))-civilNumber(profile.createdDay))||0}

export function profileAgeDisplay(profile,now=Date.now()){
 const exact=profile.ageBasis==='recorded'&&Number.isSafeInteger(profile.createdAt)&&profile.createdAt>=0;
 if(exact){const minutes=Math.max(0,Math.floor((now-profile.createdAt)/60000));if(minutes<60)return {unit:'minute',count:minutes};if(minutes<1440)return {unit:'hour',count:Math.floor(minutes/60)};return {unit:'day',count:Math.floor(minutes/1440)}}
 return {unit:'day',count:profileAge(profile,now)};
}
