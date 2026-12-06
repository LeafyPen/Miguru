import {kana,baseKana,eligibleKana,gradeRecord,shuffle,MASTERY_MAX} from './learning.js?v=0969';
// Basic standalone words, written with one or two unmodified kana only.
const vocabulary=[
['あい','love'],['あお','blue'],['あか','red'],['あき','autumn'],['あさ','morning'],['あし','foot'],['あせ','sweat'],['あな','hole'],['あに','older brother'],['あね','older sister'],['あめ','rain'],['いえ','house'],['いけ','pond'],['いし','stone'],['いす','chair'],['いと','thread'],['いぬ','dog'],['いね','rice plant'],['いま','now'],['うえ','above'],['うし','cow'],['うた','song'],['うに','sea urchin'],['うみ','sea'],['うま','horse'],['え','picture'],['えき','station'],['おと','sound'],['おに','ogre'],['おの','axe'],['か','mosquito'],['かお','face'],['かき','persimmon'],['かさ','umbrella'],['かた','shoulder'],['かに','crab'],['かみ','paper'],['かめ','turtle'],['き','tree'],['きく','chrysanthemum'],['きた','north'],['きぬ','silk'],['くち','mouth'],['くつ','shoes'],['くも','cloud'],['け','hair'],['こ','child'],['こい','carp'],['ここ','here'],['こめ','uncooked rice'],['さけ','salmon'],['さと','village'],['した','below'],['すし','sushi'],['すな','sand'],['そと','outside'],['た','rice field'],['たこ','octopus'],['たに','valley'],['ち','blood'],['つき','moon'],['つち','soil'],['て','hand'],['と','door'],['なつ','summer'],['にく','meat'],['ぬの','cloth'],['ねこ','cat'],['は','tooth'],['はな','flower'],['ひ','fire'],['ふね','boat'],['ほし','star'],['まち','town'],['みみ','ear'],['むし','insect'],['め','eye'],['もも','peach'],['やま','mountain'],['ゆ','hot water'],['よる','night'],['りす','squirrel'],['わに','crocodile'],
['エコ','eco-friendly'],['キロ','kilo'],['コア','core'],['ソロ','solo'],['メモ','memo'],['ネコ','cat'],['イヌ','dog'],['タコ','octopus'],['カニ','crab'],['アリ','ant'],['ウシ','cow'],['ウマ','horse'],['カメ','turtle'],['リス','squirrel'],['ワニ','crocodile']
];
export const WORD_CATEGORIES=['Animals','Food & drink','Nature & seasons','People & feelings','Body','Everyday objects','Places & directions','Time & activities','Other'];
const categoryMeanings=[
 ['dog','cat','cow','horse','sea urchin','mosquito','crab','turtle','carp','octopus','insect','squirrel','crocodile','ant','ogre'],
 ['persimmon','uncooked rice','salmon','sushi','meat','peach','hot water'],
 ['blue','red','autumn','rain','pond','stone','rice plant','sea','chrysanthemum','tree','cloud','sand','rice field','valley','moon','soil','summer','flower','fire','star','mountain'],
 ['love','older brother','older sister','child'],
 ['foot','sweat','face','shoulder','mouth','hair','blood','hand','tooth','ear','eye'],
 ['house','chair','thread','picture','axe','umbrella','paper','silk','shoes','door','cloth','boat','memo'],
 ['hole','above','station','north','here','village','below','outside','town'],
 ['morning','now','song','sound','night']
];
export function wordCategory(w){const i=categoryMeanings.findIndex(group=>group.includes(w.meaning));return WORD_CATEGORIES[i<0?8:i]}
export function matchingWords(s){const allowed=new Set(eligibleKana(s).map(k=>k.char));return shortWords.filter(w=>Array.from(w.char).every(c=>allowed.has(c)))}
export const shortWords=vocabulary.map(([char,meaning])=>({char,meaning,sound:Array.from(char,c=>kana.find(k=>k.char===c)?.sound||'').join(''),script:kana.find(k=>k.char===char[0]).script,kind:'word'}));
export const QUIZ_TYPES=['character','sound','english'];
export function normalizeStudyPreferences(s){
 s.quizPreset=s.quizPreset==='custom'?'custom':'classic';
 s.quizTypes=Array.isArray(s.quizTypes)?[...new Set(s.quizTypes.filter(x=>QUIZ_TYPES.includes(x)))]:[...QUIZ_TYPES];
 if(!s.quizTypes.length)s.quizTypes=[...QUIZ_TYPES];
 s.progressionPreset=s.progressionPreset==='custom'?'custom':'classic';
 s.shortWordsEnabled=s.shortWordsEnabled!==false;
 s.wordRows=Number.isInteger(s.wordRows)?Math.max(0,Math.min(11,s.wordRows)):5;
 s.wordShare=Number.isInteger(s.wordShare)?Math.max(0,Math.min(100,s.wordShare)):20;
 s.excludedWords=Array.isArray(s.excludedWords)?[...new Set(s.excludedWords.filter(x=>shortWords.some(w=>w.char===x)))]:[];
 if(!s.wordLearning||typeof s.wordLearning!=='object'||Array.isArray(s.wordLearning))s.wordLearning={};
}
const rowEnds=[0,5,10,15,20,25,30,35,38,43,45,46];
export function familiarWords(s){
 const custom=s.progressionPreset==='custom';
 if(custom&&(!s.shortWordsEnabled||s.wordShare===0))return [];
 const required=rowEnds[custom?s.wordRows:5]??25,allowed=new Set(eligibleKana(s).map(k=>k.char));
 const gate=[0,1].map(script=>baseKana.filter(k=>k.script===script).slice(0,required).every(k=>(s.learning[k.char]?.level||0)>=5));
 return shortWords.filter(w=>gate[w.script]&&Array.from(w.char).every(c=>allowed.has(c)&&(s.learning[c]?.level||0)>=5));
}
export function eligibleWords(s){const excluded=new Set(s.excludedWords||[]);return familiarWords(s).filter(w=>!excluded.has(w.char))}
export function chooseWordQuestions(s,limit,now=Date.now()){
 if(limit<=0)return [];
 const pool=eligibleWords(s),r=s.wordLearning;
 // At least two distinct spellings for a fair listening/translation choice.
 const choices=familiarWords(s);
 const viable=pool.filter(w=>choices.some(x=>x.script===w.script&&x.char!==w.char&&x.meaning!==w.meaning&&x.sound!==w.sound));
 const due=viable.filter(w=>r[w.char]&&r[w.char].due<=now).sort((a,b)=>Number(r[b.char].lastWrong===true)-Number(r[a.char].lastWrong===true)||r[a.char].due-r[b.char].due);
 const unseen=shuffle(viable.filter(w=>!r[w.char]));
 const openings=Math.max(0,3-viable.filter(w=>r[w.char]&&r[w.char].level<5).length);
 const fresh=unseen.slice(0,openings);
 const extra=shuffle(viable.filter(w=>r[w.char]&&r[w.char].level<MASTERY_MAX&&!due.includes(w)));
 const picked=[...due,...fresh,...extra].slice(0,limit);
 for(const w of picked)if(!r[w.char])r[w.char]={level:0,due:now,right:0,wrong:0};
 return picked;
}
export function wordOptions(s,w,type){
 const key=type==='character'?'meaning':'char';
 const other=shuffle(familiarWords(s).filter(x=>x.script===w.script&&x.char!==w.char&&x.meaning!==w.meaning&&x.sound!==w.sound));
 return shuffle([w[key],...new Set(other.map(x=>x[key]))].slice(0,4));
}
export function quizFormats(s,audioAvailable){
 let types=s.quizPreset==='custom'?s.quizTypes:[...QUIZ_TYPES];
 if(!audioAvailable)types=types.filter(t=>t!=='sound');
 return types.length?types:['character'];
}
export function chooseFormat(s,index,audioAvailable){
 const types=quizFormats(s,audioAvailable);
 return types[index%types.length];
}
export function studyQuestions(s,buildKana,now=Date.now()){
 normalizeStudyPreferences(s);
 const size=Math.max(1,Math.min(20,Math.floor(s.quizLength??5))),share=s.progressionPreset==='custom'?s.wordShare:20;
 const limit=share===0?0:share===100?size:size===1?(Math.random()<share/100?1:0):Math.min(size-1,Math.max(1,Math.round(size*share/100)));
 const words=chooseWordQuestions(s,limit,now);
 const chars=words.length<size&&!(share===100&&words.length)?buildKana(s,now,size-words.length):[];
 return shuffle([...chars,...words]);
}
export function gradeWord(s,w,correct,now=Date.now()){gradeRecord(s.wordLearning[w.char],correct,now)}
