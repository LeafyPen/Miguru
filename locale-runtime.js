import {LANGUAGES,RELEASE_LANGUAGE_AVAILABILITY,createLanguagePlan,normalizeLanguagePreferences,resolveLanguagePreferences} from './language-catalog.js?v=0951';
import {EN_UI_MESSAGES,validateUiMessages,createUiTranslator,applyUiTranslations} from './localization.js?v=0967';

// Explicit, build-owned registry. Do not discover packs through URLs, saves or mods.
// Draft Japanese dictionary is intentionally excluded from the release registry.
const RELEASE_UI_DICTIONARIES=Object.freeze({});
export function createLocaleRuntime(raw,{approved=RELEASE_LANGUAGE_AVAILABILITY,dictionaries=RELEASE_UI_DICTIONARIES,ownership=null,plan=createLanguagePlan()}={}){
 const requested=Object.freeze(normalizeLanguagePreferences(raw));
 const ready=Object.create(null),rejected=[];
 const approvedUi=Array.isArray(approved?.interface)?approved.interface:[];
 for(const id of new Set(approvedUi)){
  if(id==='en'||!LANGUAGES.some(entry=>entry.id===id))continue;
  try{
   if(!Object.hasOwn(dictionaries,id))throw Error('Dictionary missing');
   const messages=validateUiMessages(dictionaries[id]);
   if(Object.keys(messages).length!==Object.keys(EN_UI_MESSAGES).length)throw Error('Dictionary incomplete');
   ready[id]=messages;
  }catch{rejected.push(id)}
 }
 // Explanation packs have a different data model. No non-English content adapter yet.
 const availability=Object.freeze({interface:Object.freeze(['en',...Object.keys(ready)]),explanations:Object.freeze(['en'])});
 const effective=Object.freeze(resolveLanguagePreferences(requested,availability,ownership,plan));
 const translator=createUiTranslator(effective.interface,ready[effective.interface]||{});
 const direction='ltr'; // Supported interface languages use horizontal left-to-right layout.
 return Object.freeze({requested,effective,availability,rejected:Object.freeze(rejected),direction,translator,
  apply(root,params){applyUiTranslations(root,translator,params);if(root.documentElement){root.documentElement.setAttribute('lang',effective.interface);root.documentElement.setAttribute('dir',direction)}}
 });
}
