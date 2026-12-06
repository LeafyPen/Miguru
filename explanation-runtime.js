// Display-only educational localization. Stable content IDs, not translated answers.
// Phase 11F.4 pilot: daily word meanings and example translations.
// No network, mod discovery, changes to question pools, or save mutations.
import {DAILY_WORDS} from './daily-word.js?v=0932';
import {LANGUAGES,languagePackAllowed} from './language-catalog.js?v=0951';

const explanationFields=Object.freeze(['meaning','translation']);
export function dailyExplanationId(word){return 'daily:'+word.written+':'+word.reading}
const explanationSource=Object.create(null);
for(const word of DAILY_WORDS){
 const id=dailyExplanationId(word);
 if(Object.hasOwn(explanationSource,id))throw Error('Duplicate daily explanation ID: '+id);
 explanationSource[id]=Object.freeze({meaning:word.meaning,translation:word.translation});
}
export const DAILY_EXPLANATION_SOURCE=Object.freeze(explanationSource);
export function validateExplanationPack(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.version!==1||!LANGUAGES.some(l=>l.id===raw.locale)||raw.locale==='en')throw Error('Invalid explanation pack');
 const entries=raw.entries;
 if(!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Invalid explanation entries');
 const safe=Object.create(null);
 for(const [id,fields] of Object.entries(entries)){
  if(!Object.hasOwn(DAILY_EXPLANATION_SOURCE,id)||!fields||typeof fields!=='object'||Array.isArray(fields))throw Error('Unknown explanation ID: '+id);
  const record=Object.create(null);
  for(const [field,value] of Object.entries(fields)){
   if(!explanationFields.includes(field)||typeof value!=='string'||!value.trim()||value.length>2000)throw Error('Invalid explanation field: '+id+' '+field);
   record[field]=value;
  }
  if(!Object.keys(record).length)throw Error('Empty explanation entry: '+id);
  safe[id]=Object.freeze(record);
 }
 return Object.freeze({version:1,locale:raw.locale,entries:Object.freeze(safe)});
}
// Explicit build-owned list, intentionally empty until educational content is reviewed.
// Availability here is feature-specific: a daily-word pilot is not a complete learning pack.
const RELEASE_DAILY_EXPLANATIONS=Object.freeze({});
export function createExplanationRuntime(locale='en',{packs=RELEASE_DAILY_EXPLANATIONS,approved=[],ownership=null,plan}={}){
 let pack=null;
 if(locale!=='en'&&approved.includes(locale)&&languagePackAllowed(locale,ownership,plan)){
  try{const candidate=validateExplanationPack(packs[locale]);if(candidate.locale===locale)pack=candidate}catch{}
 }
 return Object.freeze({locale:pack?locale:'en',
  daily(word,field){
   if(!explanationFields.includes(field)||!word||typeof word[field]!=='string')throw Error('Unknown daily explanation field');
   const id=dailyExplanationId(word),canonical=DAILY_EXPLANATION_SOURCE[id];
   // An edited source string must be reviewed again, not inherit a stale translation.
   const translated=canonical&&canonical[field]===word[field]?pack?.entries[id]?.[field]:null;
   return {text:translated??word[field],lang:translated===undefined||translated===null?'en':locale};
  }
 });
}
