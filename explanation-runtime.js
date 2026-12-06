// Display-only educational localization. Stable content IDs, not translated answers.
// Daily words, vocabulary, kanji, grammar and conversation display descriptions.
// No network, mod discovery, changes to question pools, or save mutations.
import {CORE_DIALOGUE_ENTRIES} from './dialogue.js?v=0958';
import {friendDialogue} from './friendship.js?v=0910';
import {TRAIT_INFO} from './personality.js?v=0932';
import {moodLines} from './behavior.js?v=0964';
const supplementalDialogue=Object.freeze({"invite":["おなかすいた！","Onaka suita!","Shall we practise Japanese?"],"later":["またあとでね！","Mata atode ne!","Maybe later!"],"noReviews":["またあとでね！","Mata atode ne!","No reviews available yet. Try again soon or expand your notebook selection."],"expired":["またあとでね！","Mata atode ne!","The committed quiz expired."],"correct":["すごい！","Sugoi!","Amazing!"],"encourage":["だいじょうぶ！","Daijōbu!","It’s okay!"],"meal":["ごちそうさま！","Gochisōsama!","Thank you for the meal!"],"focusWork":["おつかれさま！","Otsukaresama!","Great work! Time for a break."],"focusBreak":["また がんばろう！","Mata ganbarou!","Ready to focus again?"],"shyBond":["えへへ、ありがとう。","Ehehe, arigatō.","Hehe, thank you."]});
export const EXTENDED_DIALOGUE_ENTRIES=Object.freeze([
 ...CORE_DIALOGUE_ENTRIES,
 ...friendDialogue.flatMap(tier=>Object.entries(tier).filter(([kind])=>kind!=='level').flatMap(([kind,lines])=>lines.map((line,i)=>({id:'friend.'+tier.level+'.'+kind+'.'+i,line})))),
 ...Object.entries(TRAIT_INFO).flatMap(([trait,info])=>Object.entries(info).filter(([,line])=>Array.isArray(line)).map(([event,line])=>({id:'trait.'+trait+'.'+event,line}))),
 ...Object.entries(moodLines).flatMap(([mood,lines])=>lines.map((line,i)=>({id:'mood.'+mood+'.'+i,line}))),
 ...Object.entries(supplementalDialogue).map(([id,line])=>({id:'event.'+id,line}))
].map(entry=>Object.freeze({id:entry.id,line:Object.freeze(entry.line.slice(0,3))})));
const composedDialogueParts=new WeakMap(),creatorDialogueLines=new WeakSet();
// Keep the original triplet exactly; only explicit, in-memory composition may be translated.
export function composeDialogue(base,extra){
 if(!extra)return base;
 const combined=base.map((text,i)=>text+' '+extra[i]);
 composedDialogueParts.set(combined,[base,extra]);return combined;
}
export function creatorDialogue(line){if(line)creatorDialogueLines.add(line);return line}
import {LISTENING_ITEMS} from './listening.js?v=0932';
import {GRAMMAR_LESSONS} from './grammar.js?v=0932';
import {CONVERSATION_SCENARIOS} from './conversation.js?v=0932';
import {shortWords} from './words.js?v=0969';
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
export const grammarLessonExplanationId=lesson=>'grammar:lesson:'+lesson.id;
export const grammarExerciseExplanationId=exercise=>'grammar:exercise:'+exercise.id;
export const conversationScenarioExplanationId=scenario=>'conversation:scenario:'+scenario.id;
export const conversationTurnExplanationId=turn=>'conversation:turn:'+turn.id;
export const conversationResponseExplanationId=(turn,response)=>'conversation:response:'+turn.id+':'+response.id;
const grammarLessonFields=Object.freeze(['title','note','translation']);
const grammarExerciseFields=Object.freeze(['translation','explanation']);
const conversationScenarioFields=Object.freeze(['title','role','context']);
const conversationTurnFields=Object.freeze(['meaning','goal','explanation']);
const responseFields=Object.freeze(['meaning']);
const turnRecord=turn=>({id:turn.id,meaning:turn.prompt.meaning,goal:turn.goal,explanation:turn.explanation});
const turns=CONVERSATION_SCENARIOS.flatMap(s=>s.turns);
export const GRAMMAR_LESSON_EXPLANATION_SOURCE=buildExplanationSource(GRAMMAR_LESSONS,grammarLessonExplanationId,grammarLessonFields);
export const GRAMMAR_EXERCISE_EXPLANATION_SOURCE=buildExplanationSource(GRAMMAR_LESSONS.flatMap(l=>l.exercises),grammarExerciseExplanationId,grammarExerciseFields);
export const CONVERSATION_SCENARIO_EXPLANATION_SOURCE=buildExplanationSource(CONVERSATION_SCENARIOS,conversationScenarioExplanationId,conversationScenarioFields);
export const CONVERSATION_TURN_EXPLANATION_SOURCE=buildExplanationSource(turns.map(turnRecord),conversationTurnExplanationId,conversationTurnFields);
export const CONVERSATION_RESPONSE_EXPLANATION_SOURCE=buildExplanationSource(turns.flatMap(turn=>turn.options.map(response=>({id:conversationResponseExplanationId(turn,response),meaning:response.meaning}))),item=>item.id,responseFields);
export const listeningExplanationId=item=>'listening:'+item.id;
const listeningFields=Object.freeze(['meaning','wrong0','wrong1','wrong2']);
const listeningRecord=item=>({id:item.id,meaning:item.meaning,wrong0:item.wrong[0],wrong1:item.wrong[1],wrong2:item.wrong[2]});
export const LISTENING_EXPLANATION_SOURCE=buildExplanationSource(LISTENING_ITEMS.map(listeningRecord),listeningExplanationId,listeningFields);
export const dialogueExplanationId=entry=>'dialogue:'+entry.id;
const dialogueRecords=EXTENDED_DIALOGUE_ENTRIES.map(entry=>({id:entry.id,meaning:entry.line[2]}));
export const DIALOGUE_EXPLANATION_SOURCE=buildExplanationSource(dialogueRecords,dialogueExplanationId,['meaning']);
// Match all three canonical fields, never just a Japanese phrase that may have
// different context-specific meanings. Unknown or composed lines fall back.
const dialogueByTriplet=new Map(EXTENDED_DIALOGUE_ENTRIES.map(entry=>[JSON.stringify(entry.line),entry]));
export const EDUCATIONAL_EXPLANATION_SOURCE=Object.freeze(Object.assign(Object.create(null),DAILY_EXPLANATION_SOURCE,VOCABULARY_EXPLANATION_SOURCE,KANJI_EXPLANATION_SOURCE,GRAMMAR_LESSON_EXPLANATION_SOURCE,GRAMMAR_EXERCISE_EXPLANATION_SOURCE,CONVERSATION_SCENARIO_EXPLANATION_SOURCE,CONVERSATION_TURN_EXPLANATION_SOURCE,CONVERSATION_RESPONSE_EXPLANATION_SOURCE,LISTENING_EXPLANATION_SOURCE,DIALOGUE_EXPLANATION_SOURCE));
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
 // A whole choice set is translated or none of it is. Duplicate labels and
 // incomplete sets fall back together, so language cannot reveal the correct choice.
 function listeningChoices(item){
  const record=listeningRecord(item),source=LISTENING_EXPLANATION_SOURCE[listeningExplanationId(item)];
  const original=listeningFields.map(field=>record[field]);
  if(original.some(value=>typeof value!=='string')||new Set(original).size!==original.length)throw Error('Invalid listening choices');
  const candidate=listeningFields.map(field=>display(record,field,listeningExplanationId,LISTENING_EXPLANATION_SOURCE,listeningFields));
  const normalized=candidate.map(value=>value.text.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase());
  const usePack=!!pack&&!!source&&candidate.every(value=>value.lang===locale)&&new Set(normalized).size===original.length;
  return Object.freeze(original.map((value,index)=>Object.freeze({value,text:usePack?candidate[index].text:value,lang:usePack?locale:'en'})));
 }
 // Canonical choices may correspond to multiple words with the same English
 // meaning. Require every relevant source record to agree; otherwise fall back.
 function meaningChoices(values,items,idFor,source){
  const fallback=()=>Object.freeze(values.map(value=>Object.freeze({value,text:value,lang:'en'})));
  if(!pack||!values.length||new Set(values).size!==values.length)return fallback();
  const normalize=value=>value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  const labels=[];
  for(const value of values){
   const matches=items.filter(item=>item.meaning===value);
   if(!matches.length)return fallback();
   const translations=matches.map(item=>display(item,'meaning',idFor,source,['meaning']));
   if(translations.some(entry=>entry.lang!==locale)||new Set(translations.map(entry=>normalize(entry.text))).size!==1)return fallback();
   labels.push(translations[0].text);
  }
  if(new Set(labels.map(normalize)).size!==values.length)return fallback();
  return Object.freeze(values.map((value,index)=>Object.freeze({value,text:labels[index],lang:locale})));
 }
 function vocabularyChoices(word,values){
  return meaningChoices(values,shortWords.filter(item=>item.script===word.script),vocabularyExplanationId,VOCABULARY_EXPLANATION_SOURCE);
 }
 function kanjiChoices(char,values){
  const item=STARTER_KANJI.find(k=>k.char===char);
  return meaningChoices(values,item?STARTER_KANJI.filter(k=>k.group===item.group):[],kanjiExplanationId,KANJI_EXPLANATION_SOURCE);
 }
 // Reverse vocabulary prompts must not become ambiguous with another offered
 // Japanese answer. Check the complete candidate group, not just the prompt.
 function vocabularyPrompt(word,characters){
  const fallback={text:word.meaning,lang:'en'};
  if(!characters.includes(word.char))return fallback;
  const items=characters.map(char=>shortWords.find(item=>item.char===char));
  if(items.some(item=>!item||item.script!==word.script))return fallback;
  const choices=vocabularyChoices(word,items.map(item=>item.meaning));
  const label=choices.find(entry=>entry.value===word.meaning);
  return label?{text:label.text,lang:label.lang}:fallback;
 }
 function dialogue(line,owner=''){
  const parts=composedDialogueParts.get(line);
  const entry=creatorDialogueLines.has(line)?null:dialogueByTriplet.get(JSON.stringify(line.slice(0,3)));
  let shown=entry?display({id:entry.id,meaning:line[2]},'meaning',dialogueExplanationId,DIALOGUE_EXPLANATION_SOURCE,['meaning']):{text:line[2],lang:'en'};
  if(parts){
   const labels=parts.map(part=>dialogue(part));
   if(labels.every(label=>label.lang===locale)&&pack)shown={text:labels.map(label=>label.text).join(' '),lang:locale};
  }
  return {text:owner?owner+', '+shown.text:shown.text,lang:shown.lang};
 }
 return Object.freeze({locale:pack?locale:'en',
  listeningChoices,vocabularyChoices,kanjiChoices,vocabularyPrompt,dialogue,
  daily:(word,field)=>display(word,field,dailyExplanationId,DAILY_EXPLANATION_SOURCE,explanationFields),
  vocabulary:(word,field='meaning')=>display(word,field,vocabularyExplanationId,VOCABULARY_EXPLANATION_SOURCE,['meaning']),
  kanji:(word,field)=>display(word,field,kanjiExplanationId,KANJI_EXPLANATION_SOURCE,['meaning','radicalMeaning','gloss']),
  grammarLesson:(lesson,field)=>display(lesson,field,grammarLessonExplanationId,GRAMMAR_LESSON_EXPLANATION_SOURCE,grammarLessonFields),
  grammarExercise:(exercise,field)=>display(exercise,field,grammarExerciseExplanationId,GRAMMAR_EXERCISE_EXPLANATION_SOURCE,grammarExerciseFields),
  conversationScenario:(scenario,field)=>display(scenario,field,conversationScenarioExplanationId,CONVERSATION_SCENARIO_EXPLANATION_SOURCE,conversationScenarioFields),
  conversationTurn:(turn,field)=>display(turnRecord(turn),field,conversationTurnExplanationId,CONVERSATION_TURN_EXPLANATION_SOURCE,conversationTurnFields),
  conversationResponse:(turn,response)=>display(response,'meaning',()=>conversationResponseExplanationId(turn,response),CONVERSATION_RESPONSE_EXPLANATION_SOURCE,responseFields)
 });
}
