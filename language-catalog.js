// Planning catalogue only. Entries are not claims of translation availability.
// Pack assignment is separate from language IDs and never stored in player saves.
const languageRows=[
 ['en','English','ltr'],['ja','日本語','ltr'],['zh-Hans','简体中文','ltr'],['zh-Hant','繁體中文','ltr'],['ko','한국어','ltr'],['fr','Français','ltr'],['de','Deutsch','ltr'],['es','Español','ltr'],['pt-BR','Português (Brasil)','ltr'],['it','Italiano','ltr'],['id','Bahasa Indonesia','ltr'],['th','ไทย','ltr'],['vi','Tiếng Việt','ltr'],['pl','Polski','ltr'],['nl','Nederlands','ltr'],['sv','Svenska','ltr'],['nb','Norsk bokmål','ltr'],['da','Dansk','ltr'],['fi','Suomi','ltr'],['cs','Čeština','ltr'],['sk','Slovenčina','ltr'],['hu','Magyar','ltr'],['ro','Română','ltr'],['el','Ελληνικά','ltr'],['tr','Türkçe','ltr'],['uk','Українська','ltr'],['ru','Русский','ltr'],['ar','العربية','rtl'],['hi','हिन्दी','ltr'],['fil','Filipino','ltr'],['ms','Bahasa Melayu','ltr'],['pt-PT','Português (Portugal)','ltr']
];
export const LANGUAGES=Object.freeze(languageRows.map(([id,name,direction])=>Object.freeze({id,name,direction})));
export const EXPANDED_LANGUAGE_ADDON='expanded-languages';
const languageIds=new Set(LANGUAGES.map(x=>x.id));
// Provisional research shortlist; edit this list to move a language between packs.
export const PROPOSED_FREE_LANGUAGES=Object.freeze(['en','ja','zh-Hans','zh-Hant','ko','fr','de','es','pt-BR','it','id','th','vi','pl']);
export function createLanguagePlan(free=PROPOSED_FREE_LANGUAGES){
 if(!Array.isArray(free)||free.some(id=>!languageIds.has(id))||new Set(free).size!==free.length||!free.includes('en')||!free.includes('ja'))throw Error('Invalid language allocation');
 const selected=new Set(free);
 return Object.freeze(LANGUAGES.map(language=>Object.freeze({...language,pack:selected.has(language.id)?'standard':EXPANDED_LANGUAGE_ADDON})));
}
// Future entitlement policy only, NOT a live Steam gate. Availability is a separate
// fact (reviewed translation present), and is never inferred from a catalogue entry.
export function languagePackAllowed(id,ownership,plan=createLanguagePlan()){
 const entry=plan.find(x=>x.id===id);
 return !!entry&&(entry.pack==='standard'||(entry.pack===EXPANDED_LANGUAGE_ADDON&&ownership?.expandedLanguages==='verified-owned'));
}
export function normalizeLanguagePreferences(raw){
 return {interface:languageIds.has(raw?.interface)?raw.interface:'en',explanations:raw?.explanations==='match'||languageIds.has(raw?.explanations)?raw.explanations:'match'};
}
// Preserve requested choices even if the pack is unavailable; resolve at runtime.
export function resolveLanguagePreferences(raw,available,ownership,plan=createLanguagePlan()){
 const requested=normalizeLanguagePreferences(raw);
 // Arrays remain supported for callers where both kinds of content are ready.
 const usable=(id,kind)=>{const list=Array.isArray(available)?available:available?.[kind];return id==='en'||(Array.isArray(list)&&list.includes(id)&&languagePackAllowed(id,ownership,plan))};
 const ui=usable(requested.interface,'interface')?requested.interface:'en';
 const target=requested.explanations==='match'?ui:requested.explanations;
 return {interface:ui,explanations:usable(target,'explanations')?target:'en'};
}

// Device-local preference record, deliberately outside the portable gameplay save.
// A valid request may remain unavailable; never overwrite it with effective fallback.
export const LANGUAGE_PREFS_KEY='miguru-language-preferences-v1';
export const RELEASE_LANGUAGE_AVAILABILITY=Object.freeze({interface:Object.freeze(['en']),explanations:Object.freeze(['en'])});
export function createLanguagePreferenceStore(storage){
 return {
  read(){try{return normalizeLanguagePreferences(JSON.parse(storage().getItem(LANGUAGE_PREFS_KEY)||'null'))}catch{return normalizeLanguagePreferences(null)}},
  write(raw){try{storage().setItem(LANGUAGE_PREFS_KEY,JSON.stringify(normalizeLanguagePreferences(raw)));return true}catch{return false}}
 };
}
export function languageChoices(kind,available,ownership,plan=createLanguagePlan()){
 if(!['interface','explanations'].includes(kind))throw Error('Unknown language preference');
 const list=Array.isArray(available)?available:available?.[kind];
 return LANGUAGES.filter(entry=>entry.id==='en'||(Array.isArray(list)&&list.includes(entry.id)&&languagePackAllowed(entry.id,ownership,plan)));
}
