// Original introductory grammar content. Selected patterns, not exhaustive grammar rules.
const lessons=[
 {id:'topic',title:'Topics and polite noun sentences',pattern:'A は B です',note:'Use は (pronounced wa as a particle) to introduce a topic. With a noun, です makes a polite statement. A topic can be omitted when it is understood.',example:'私は学生です。',reading:'わたしはがくせいです。',translation:'I am a student.',exercises:[
  {id:'topic-1',kind:'choice',prompt:'私＿学生です。',translation:'I am a student.',options:['は','を','で','に'],answer:'は',explanation:'は marks 私 as the topic.'},
  {id:'topic-2',kind:'choice',prompt:'これは本＿。',translation:'This is a book. (Polite statement)',options:['です','ます','を','に'],answer:'です',explanation:'本 is a noun; です completes the polite noun statement.'},
  {id:'topic-3',kind:'build',prompt:'Build the pattern A は B です.',translation:'This is a cat.',tiles:['これは','猫','です'],explanation:'これは猫です。 The topic is これ, and 猫です identifies it.'}]},
 {id:'object',title:'Objects and polite verbs',pattern:'Object を verb',note:'を (usually pronounced o) marks the direct object of a verb. In these examples, the object comes before the polite verb ending in ます.',example:'水を飲みます。',reading:'みずをのみます。',translation:'I drink water.',exercises:[
  {id:'object-1',kind:'choice',prompt:'本＿読みます。',translation:'I read a book.',options:['を','に','で','の'],answer:'を',explanation:'本 is the object of 読みます.'},
  {id:'object-2',kind:'choice',prompt:'パンを＿。',translation:'I eat bread.',options:['食べます','行きます','います','帰ります'],answer:'食べます',explanation:'食べます means eat; パン is the thing eaten.'},
  {id:'object-3',kind:'build',prompt:'Build the object + polite verb pattern.',translation:'I listen to music.',tiles:['音楽','を','聞きます'],explanation:'音楽を聞きます。 を marks music as the object.'}]},
 {id:'destination',title:'Destinations and time',pattern:'Place に 行きます / Time に verb',note:'に can mark a destination or a specific time. Relative time words such as 今日 usually do not need に. These exercises focus on the に pattern, not alternative destination particles.',example:'学校に行きます。',reading:'がっこうにいきます。',translation:'I go to school.',exercises:[
  {id:'destination-1',kind:'choice',prompt:'駅＿行きます。',translation:'I go to the station.',options:['に','を','で','の'],answer:'に',explanation:'に marks the destination 駅.'},
  {id:'destination-2',kind:'choice',prompt:'七時＿起きます。',translation:'I get up at seven.',options:['に','を','が','の'],answer:'に',explanation:'A specific clock time can take に.'},
  {id:'destination-3',kind:'build',prompt:'Build the destination + verb pattern.',translation:'I go home.',tiles:['家','に','帰ります'],explanation:'家に帰ります。 に marks home as the destination.'}]},
 {id:'action-place',title:'Where an action happens',pattern:'Place で action',note:'で can mark the place where an action takes place. Contrast this with に for a destination: 学校に行きます means going to school, while 学校で勉強します means studying at school.',example:'図書館で本を読みます。',reading:'としょかんでほんをよみます。',translation:'I read a book at the library.',exercises:[
  {id:'action-place-1',kind:'choice',prompt:'公園＿遊びます。',translation:'I play in the park.',options:['で','に','を','の'],answer:'で',explanation:'公園 is where the action 遊びます occurs.'},
  {id:'action-place-2',kind:'choice',prompt:'学校＿勉強します。',translation:'I study at school.',options:['で','を','が','の'],answer:'で',explanation:'で marks where the studying takes place.'},
  {id:'action-place-3',kind:'build',prompt:'Build the place + action pattern.',translation:'I study at home.',tiles:['家','で','勉強します'],explanation:'家で勉強します。 で identifies the location of the action.'}]},
 {id:'existence',title:'Things and living beings',pattern:'Place に noun が あります / います',note:'が can mark what exists. あります is normally used for inanimate things and plants; います for people and animals. に marks their location in these examples.',example:'部屋に猫がいます。',reading:'へやにねこがいます。',translation:'There is a cat in the room.',exercises:[
  {id:'existence-1',kind:'choice',prompt:'犬が＿。',translation:'There is a dog.',options:['います','あります','です','読みます'],answer:'います',explanation:'Use います for an animal.'},
  {id:'existence-2',kind:'choice',prompt:'机の上に本＿あります。',translation:'There is a book on the desk.',options:['が','を','で','に'],answer:'が',explanation:'が marks 本 as the thing that exists.'},
  {id:'existence-3',kind:'build',prompt:'Build the location + thing + existence pattern.',translation:'There is a book in the room.',tiles:['部屋に','本が','あります'],explanation:'部屋に本があります。 に marks the location, が marks the book.'}]},
 {id:'verb-time',title:'Polite negative and past verbs',pattern:'〜ます / 〜ません / 〜ました / 〜ませんでした',note:'For polite verbs, ません is non-past negative, ました is past affirmative, and ませんでした is past negative. These are verb endings, not the endings for nouns or adjectives.',example:'昨日、本を読みました。',reading:'きのう、ほんをよみました。',translation:'I read a book yesterday.',exercises:[
  {id:'verb-time-1',kind:'choice',prompt:'水を飲み＿。',translation:'I do not drink water. (Polite non-past)',options:['ません','ました','ます','ませんでした'],answer:'ません',explanation:'飲みません is the polite non-past negative.'},
  {id:'verb-time-2',kind:'choice',prompt:'昨日、勉強し＿。',translation:'I studied yesterday.',options:['ました','ません','ます','ませんでした'],answer:'ました',explanation:'勉強しました is the polite past affirmative.'},
  {id:'verb-time-3',kind:'build',prompt:'Build the past negative using the given pattern.',translation:'I did not eat bread.',tiles:['パン','を','食べませんでした'],explanation:'パンを食べませんでした。 The verb is polite past negative.'}]}
];
export const GRAMMAR_LESSONS=Object.freeze(lessons.map(l=>Object.freeze({...l,exercises:Object.freeze(l.exercises.map(e=>Object.freeze({...e,...(e.kind==='choice'?{options:Object.freeze(e.options)}:{tiles:Object.freeze(e.tiles)})})))})));
const allExercises=GRAMMAR_LESSONS.flatMap(l=>l.exercises);
export function normalizeGrammarProgress(raw){
 if(raw===undefined)return {version:1,records:{}};
 if(!raw||raw.version!==1||!raw.records||typeof raw.records!=='object'||Array.isArray(raw.records))throw Error('Unsupported or invalid grammar progress.');
 const records={};
 for(const [id,x] of Object.entries(raw.records)){
  if(!allExercises.some(e=>e.id===id)||!x||!Number.isSafeInteger(x.correct)||!Number.isSafeInteger(x.incorrect)||x.correct<0||x.incorrect<0||!(x.correct||x.incorrect))throw Error('Invalid grammar exercise record.');
  records[id]={correct:x.correct,incorrect:x.incorrect};
 }
 return {version:1,records};
}
export function grammarSummary(raw){
 const p=normalizeGrammarProgress(raw);
 const completed=GRAMMAR_LESSONS.filter(l=>l.exercises.every(e=>(p.records[e.id]?.correct||0)>0)).map(l=>l.id);
 return {completed,correctExercises:allExercises.filter(e=>(p.records[e.id]?.correct||0)>0).length,totalExercises:allExercises.length};
}
export function grammarLessonAvailable(raw,id){
 const index=GRAMMAR_LESSONS.findIndex(l=>l.id===id);
 if(index<0)return false;
 const completed=grammarSummary(raw).completed;
 return GRAMMAR_LESSONS.slice(0,index).every(l=>completed.includes(l.id));
}
export function grammarCheck(id,answer){
 const e=allExercises.find(x=>x.id===id);
 if(!e)throw Error('Unknown grammar exercise.');
 if(e.kind==='choice'){
  if(typeof answer!=='string'||!e.options.includes(answer))throw Error('Choose a listed answer.');
  return answer===e.answer;
 }
 if(!Array.isArray(answer)||answer.length!==e.tiles.length||new Set(answer).size!==e.tiles.length||!answer.every(t=>e.tiles.includes(t)))throw Error('Use every given tile once.');
 return answer.every((t,i)=>t===e.tiles[i]);
}
export function recordGrammarAnswer(raw,id,answer){
 const p=normalizeGrammarProgress(raw),lesson=GRAMMAR_LESSONS.find(l=>l.exercises.some(e=>e.id===id));
 if(!lesson||!grammarLessonAvailable(p,lesson.id))throw Error('Grammar lesson unavailable.');
 const ok=grammarCheck(id,answer),old=p.records[id]||{correct:0,incorrect:0};
 return {...p,records:{...p.records,[id]:{correct:Math.min(Number.MAX_SAFE_INTEGER,old.correct+Number(ok)),incorrect:Math.min(Number.MAX_SAFE_INTEGER,old.incorrect+Number(!ok))}}};
}
