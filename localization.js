// Text-only interface localization. English is the canonical fallback.
// No remote loaders, executable packs, commerce or learning-answer changes.
export const EN_UI_MESSAGES=Object.freeze({
 "home.subtitle": "Japanese learning companion · v{version}",
 "home.settings": "Settings",
 "home.profile": "Profile",
 "home.talk": "Talk",
 "home.notebook": "Notebook",
 "home.stats": "Stats",
 "home.shop": "Shop",
 "home.ask": "Ask",
 "home.quietOff": "Quiet mode",
 "home.quietOn": "Quiet mode: on",
 "home.actions": "Companion actions",
 "home.dismiss": "Dismiss dialogue",
 "home.replay": "Replay Japanese phrase",
 "home.dismissTitle": "Dismiss",
 "home.replayTitle": "Replay",
 "home.pet": "Pet Miguru",
 "home.friendship": "View friendship",
 "study.eyebrow": "Japanese practice",
 "study.title": "Study together",
 "study.continue": "Keep learning together",
 "study.focus": "Study focus",
 "study.all": "Show all activities",
 "study.feed": "Study & feed Miguru",
 "study.ownPace": "Study at your own pace",
 "study.kanaNotebook": "Hiragana & katakana notebook",
 "study.japaneseNotebook": "Japanese notebook",
 "study.advancedNotebook": "Vocabulary, kanji & grammar",
 "study.kanaNotice": "Focus on kana. Choose Show all to explore more.",
 "study.futureNotice": "This level is a future curriculum goal. Available activities are starter content.",
 "study.allNotice": "All learning activities are visible.",
 "study.advancedNotice": "Focus on vocabulary, kanji and grammar. Kana review is still available.",
 "study.questions": "Up to {count} questions",
 "study.done": "✓ Daily quiz done",
 "study.available": "Daily quiz available",
 "study.reviewOne": "{count} review ready. A little practice goes a long way.",
 "study.reviewMany": "{count} reviews ready. A little practice goes a long way.",
 "study.choose": "Choose characters in your notebook to get started.",
 "study.masteredNext": "All selected items mastered. Next review in about {minutes} min.",
 "study.masteredReady": "All selected items mastered. Review when you feel ready.",
 "study.familiar": "Practise familiar kana and discover new ones at your own pace.",
 "settings.title": "Settings",
 "settings.done": "Done",
 "settings.autosave": "Changes save automatically.",
 "settings.appearance": "Appearance & companion",
 "settings.audio": "Audio & dialogue",
 "settings.learning": "Learning",
 "settings.device": "Device & storage",
 "settings.content": "Custom content",
 "settings.help": "Help & feedback"
});
const localeOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const localeTokens=text=>[...text.matchAll(/\{([a-z][a-zA-Z0-9]*)\}/g)].map(m=>m[1]).sort().join('|');
export function validateUiMessages(dictionary){
 if(!dictionary||typeof dictionary!=='object'||Array.isArray(dictionary))throw Error('Invalid UI dictionary');
 const safe=Object.create(null);
 for(const [key,value] of Object.entries(dictionary)){
  if(!localeOwn(EN_UI_MESSAGES,key)||typeof value!=='string'||!value.trim()||value.length>2000||localeTokens(value)!==localeTokens(EN_UI_MESSAGES[key]))throw Error('Invalid translation: '+key);
  safe[key]=value;
 }
 return Object.freeze(safe);
}
export function createUiTranslator(locale='en',dictionary={}){
 const translated=validateUiMessages(dictionary);
 const format=(key,params={})=>{
  if(!localeOwn(EN_UI_MESSAGES,key))throw Error('Unknown UI key: '+key);
  const own=locale!=='en'&&localeOwn(translated,key);
  const message=own?translated[key]:EN_UI_MESSAGES[key];
  const text=message.replace(/\{([a-z][a-zA-Z0-9]*)\}/g,(_,name)=>{
   if(!localeOwn(params,name)||!['string','number'].includes(typeof params[name]))throw Error('Missing UI parameter: '+name);
   return String(params[name]);
  });
  return {text,lang:own?locale:'en'};
 };
 return Object.freeze({format,t:(key,params)=>format(key,params).text});
}
// Bind text-only leaf elements and allowlisted accessibility attributes. Never innerHTML.
export function applyUiTranslations(root,translator,params={}){
 for(const node of root.querySelectorAll('[data-i18n]')){
  if(node.children.length)throw Error('Translation target must be a text-only leaf');
  const result=translator.format(node.getAttribute('data-i18n'),params);
  node.textContent=result.text;node.setAttribute('lang',result.lang);
 }
 for(const attr of ['aria-label','title']){
  const marker='data-i18n-'+attr;
  for(const node of root.querySelectorAll('['+marker+']'))node.setAttribute(attr,translator.t(node.getAttribute(marker),params));
 }
}
