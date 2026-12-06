// Planning catalogue only. Entries are not claims of translation availability.
// Pack assignment is separate from language IDs and never stored in player saves.
const rows=[
 ['en','English','ltr'],['ja','日本語','ltr'],['zh-Hans','简体中文','ltr'],['zh-Hant','繁體中文','ltr'],['ko','한국어','ltr'],['fr','Français','ltr'],['de','Deutsch','ltr'],['es','Español','ltr'],['pt-BR','Português (Brasil)','ltr'],['it','Italiano','ltr'],['id','Bahasa Indonesia','ltr'],['th','ไทย','ltr'],['vi','Tiếng Việt','ltr'],['pl','Polski','ltr'],['nl','Nederlands','ltr'],['sv','Svenska','ltr'],['nb','Norsk bokmål','ltr'],['da','Dansk','ltr'],['fi','Suomi','ltr'],['cs','Čeština','ltr'],['sk','Slovenčina','ltr'],['hu','Magyar','ltr'],['ro','Română','ltr'],['el','Ελληνικά','ltr'],['tr','Türkçe','ltr'],['uk','Українська','ltr'],['ru','Русский','ltr'],['ar','العربية','rtl'],['hi','हिन्दी','ltr'],['fil','Filipino','ltr'],['ms','Bahasa Melayu','ltr'],['pt-PT','Português (Portugal)','ltr']
];
export const LANGUAGES=Object.freeze(rows.map(([id,name,direction])=>Object.freeze({id,name,direction})));
export const EXPANDED_LANGUAGE_ADDON='expanded-languages';
const ids=new Set(LANGUAGES.map(x=>x.id));
// Provisional research shortlist; edit this list to move a language between packs.
export const PROPOSED_FREE_LANGUAGES=Object.freeze(['en','ja','zh-Hans','zh-Hant','ko','fr','de','es','pt-BR','it','id','th','vi','pl']);
export function createLanguagePlan(free=PROPOSED_FREE_LANGUAGES){
 if(!Array.isArray(free)||free.some(id=>!ids.has(id))||new Set(free).size!==free.length||!free.includes('en')||!free.includes('ja'))throw Error('Invalid language allocation');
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
 return {interface:ids.has(raw?.interface)?raw.interface:'en',explanations:raw?.explanations==='match'||ids.has(raw?.explanations)?raw.explanations:'match'};
}
// Preserve requested choices even if the pack is unavailable; resolve at runtime.
export function resolveLanguagePreferences(raw,available,ownership,plan=createLanguagePlan()){
 const requested=normalizeLanguagePreferences(raw);
 const usable=id=>id==='en'||(Array.isArray(available)&&available.includes(id)&&languagePackAllowed(id,ownership,plan));
 const ui=usable(requested.interface)?requested.interface:'en';
 const target=requested.explanations==='match'?ui:requested.explanations;
 return {interface:ui,explanations:usable(target)?target:'en'};
}
