// Display-only educational localization. Stable content IDs, not translated answers.
// Daily words, vocabulary and kanji display descriptions.
// No network, mod discovery, changes to question pools, or save mutations.
import {shortWords} from './words.js?v=091';
import {STARTER_KANJI} from './kanji.js?v=0932';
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
export const vocabularyExplanationId=word=>'vocab:'+word.char;
export const kanjiExplanationId=word=>'kanji:'+word.char;
function buildExplanationSource(items,idFor,fields){
 const result=Object.create(null);
 for(const item of items){
  const id=idFor(item);
  if(Object.hasOwn(result,id))throw Error('Duplicate explanation ID: '+id);
  result[id]=Object.freeze(Object.fromEntries(fields.map(field=>[field,item[field]])));
 }
 return Object.freeze(result);
}
export const VOCABULARY_EXPLANATION_SOURCE=buildExplanationSource(shortWords,vocabularyExplanationId,['meaning']);
export const KANJI_EXPLANATION_SOURCE=buildExplanationSource(STARTER_KANJI,kanjiExplanationId,['meaning','radicalMeaning','gloss']);
export const EDUCATIONAL_EXPLANATION_SOURCE=Object.freeze(Object.assign(Object.create(null),DAILY_EXPLANATION_SOURCE,VOCABULARY_EXPLANATION_SOURCE,KANJI_EXPLANATION_SOURCE));
export function validateExplanationPack(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.version!==1||!LANGUAGES.some(l=>l.id===raw.locale)||raw.locale==='en')throw Error('Invalid explanation pack');
 const entries=raw.entries;
 if(!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Invalid explanation entries');
 const safe=Object.create(null);
 for(const [id,fields] of Object.entries(entries)){
  if(!Object.hasOwn(EDUCATIONAL_EXPLANATION_SOURCE,id)||!fields||typeof fields!=='object'||Array.isArray(fields))throw Error('Unknown explanation ID: '+id);
  const record=Object.create(null);
  for(const [field,value] of Object.entries(fields)){
   if(!Object.hasOwn(EDUCATIONAL_EXPLANATION_SOURCE[id],field)||typeof value!=='string'||!value.trim()||value.length>2000)throw Error('Invalid explanation field: '+id+' '+field);
   record[field]=value;
  }
  if(!Object.keys(record).length)throw Error('Empty explanation entry: '+id);
  safe[id]=Object.freeze(record);
 }
 return Object.freeze({version:1,locale:raw.locale,entries:Object.freeze(safe)});
}
// Explicit build-owned list, intentionally empty until educational content is reviewed.
// Availability here is feature-specific: a daily-word pilot is not a complete learning pack.
const RELEASE_EDUCATIONAL_EXPLANATIONS=Object.freeze({});
export function createExplanationRuntime(locale='en',{packs=RELEASE_EDUCATIONAL_EXPLANATIONS,approved=[],ownership=null,plan}={}){
 let pack=null;
 if(locale!=='en'&&approved.includes(locale)&&languagePackAllowed(locale,ownership,plan)){
  try{const candidate=validateExplanationPack(packs[locale]);if(candidate.locale===locale)pack=candidate}catch{}
 }
 function display(item,field,idFor,source,fields){
  if(!fields.includes(field)||!item||typeof item[field]!=='string')throw Error('Unknown explanation field');
  const id=idFor(item),canonical=source[id];
  const translated=canonical&&canonical[field]===item[field]?pack?.entries[id]?.[field]:null;
  return {text:translated??item[field],lang:translated===undefined||translated===null?'en':locale};
 }
 return Object.freeze({locale:pack?locale:'en',
  daily:(word,field)=>display(word,field,dailyExplanationId,DAILY_EXPLANATION_SOURCE,explanationFields),
  vocabulary:(word,field='meaning')=>display(word,field,vocabularyExplanationId,VOCABULARY_EXPLANATION_SOURCE,['meaning']),
  kanji:(word,field)=>display(word,field,kanjiExplanationId,KANJI_EXPLANATION_SOURCE,['meaning','radicalMeaning','gloss'])
 });
}
