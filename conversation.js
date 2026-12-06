// Original guided dialogues. Context-specific responses, not open-ended conversation grading.
const scenarios=[
 {id:'introductions',title:'Meeting someone',role:'New acquaintance',context:'You are meeting someone for the first time. Use polite Japanese.',turns:[
  ['はじめまして。','はじめまして。','Nice to meet you.','Return their greeting.',
   ['はじめまして。','はじめまして。','Nice to meet you.'],[['おやすみなさい。','おやすみなさい。','Good night.'],['いただきます。','いただきます。','Said before eating.']],'はじめまして is a natural greeting on a first meeting.'],
  ['お名前は何ですか。','おなまえはなんですか。','What is your name?','Introduce yourself as Alex.',
   ['アレックスです。','アレックスです。','I am Alex.'],[['学生です。','がくせいです。','I am a student.'],['日本語です。','にほんごです。','It is Japanese.']],'A name followed by です is a polite, simple introduction.'],
  ['よろしくお願いします。','よろしくおねがいします。','I look forward to getting to know you.','Respond politely to their introduction.',
   ['こちらこそ、よろしくお願いします。','こちらこそ、よろしくおねがいします。','Likewise, nice to meet you.'],[['いくらですか。','いくらですか。','How much is it?'],['もう一度お願いします。','もういちどおねがいします。','Once more, please.']],'こちらこそ reciprocates the sentiment. よろしくお願いします is a conventional expression with context-dependent translations.']]
 },
 {id:'cafe',title:'Ordering at a café',role:'Café staff',context:'You want a coffee, to drink it here, and to thank the staff.',turns:[
  ['いらっしゃいませ。ご注文は？','いらっしゃいませ。ごちゅうもんは？','Welcome. What would you like to order?','Order a coffee.',
   ['コーヒーをお願いします。','コーヒーをおねがいします。','A coffee, please.'],[['お茶をお願いします。','おちゃをおねがいします。','Tea, please.'],['お会計をお願いします。','おかいけいをおねがいします。','The bill, please.']],'をお願いします is a polite way to request an item.'],
  ['店内でお召し上がりですか。','てんないでおめしあがりですか。','Will you have it here?','Say you will have it here.',
   ['はい、店内で。','はい、てんないで。','Yes, here please.'],[['持ち帰りでお願いします。','もちかえりでおねがいします。','Takeaway, please.'],['いいえ、結構です。','いいえ、けっこうです。','No, thank you.']],'店内で means on the premises; 持ち帰り means takeaway.'],
  ['お待たせしました。','おまたせしました。','Thank you for waiting.','Thank the staff as they serve your order.',
   ['ありがとうございます。','ありがとうございます。','Thank you.'],[['おはようございます。','おはようございます。','Good morning.'],['ごちそうさまでした。','ごちそうさまでした。','Thank you for the meal (after eating).']],'ありがとうございます is a polite thank-you. ごちそうさまでした is typically said after finishing a meal.']]
 },
 {id:'shopping',title:'Shopping',role:'Shop assistant',context:'You want to know the price, purchase the item, and pay by card.',turns:[
  ['何かお探しですか。','なにかおさがしですか。','Are you looking for something?','Ask how much this item costs.',
   ['これはいくらですか。','これはいくらですか。','How much is this?'],[['これは何ですか。','これはなんですか。','What is this?'],['これはどこですか。','これはどこですか。','Where is this?']],'いくら asks the price or amount.'],
  ['千円です。','せんえんです。','It is 1,000 yen.','Say you will take this item.',
   ['これをください。','これをください。','This one, please.'],[['見ているだけです。','みているだけです。','I am just looking.'],['ちょっと高いです。','ちょっとたかいです。','It is a little expensive.']],'これをください requests the item you are indicating.'],
  ['お支払いはどうなさいますか。','おしはらいはどうなさいますか。','How would you like to pay?','Say you will pay by card.',
   ['カードでお願いします。','カードでおねがいします。','By card, please.'],[['現金でお願いします。','げんきんでおねがいします。','In cash, please.'],['袋はいりません。','ふくろはいりません。','I do not need a bag.']],'で can mark the method of payment.']]
 },
 {id:'directions',title:'Asking for directions',role:'Passer-by',context:'You need directions to a station and want to ask for repetition.',turns:[
  ['どうしましたか。','どうしましたか。','How can I help?','Ask where the station is.',
   ['すみません、駅はどこですか。','すみません、えきはどこですか。','Excuse me, where is the station?'],[['駅は何時からですか。','えきはなんじからですか。','From what time is the station open?'],['駅に着きました。','えきにつきました。','I arrived at the station.']],'すみません gets attention politely; どこ asks where.'],
  ['まっすぐ行って、右に曲がってください。','まっすぐいって、みぎにまがってください。','Go straight and turn right.','Ask them to say that again.',
   ['もう一度お願いします。','もういちどおねがいします。','Once more, please.'],[['もう大丈夫です。','もうだいじょうぶです。','I am all right now.'],['左ですね。','ひだりですね。','Left, right?']],'もう一度 requests another repetition.'],
  ['まっすぐ行って、右です。','まっすぐいって、みぎです。','Go straight, then right.','Confirm that you understood and thank them.',
   ['分かりました。ありがとうございます。','わかりました。ありがとうございます。','I understand. Thank you.'],[['分かりません。','わかりません。','I do not understand.'],['右ではありません。','みぎではありません。','It is not right (the direction).']],'分かりました acknowledges that you understood.']]
 }
];
const makeLine=([japanese,reading,meaning])=>Object.freeze({japanese,reading,meaning});
export const CONVERSATION_SCENARIOS=Object.freeze(scenarios.map(s=>Object.freeze({...s,turns:Object.freeze(s.turns.map((t,i)=>Object.freeze({id:s.id+'-'+(i+1),prompt:makeLine(t.slice(0,3)),goal:t[3],options:Object.freeze([t[4],...t[5]].map((a,j)=>Object.freeze({...makeLine(a),id:'response-'+j}))),answer:'response-0',explanation:t[6]})))})));
export function conversationScenario(id){return CONVERSATION_SCENARIOS.find(s=>s.id===id)||null}
export function conversationChoices(turn,random=Math.random){const a=[...turn.options];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function conversationFeedback(turn,id){const choice=turn.options.find(o=>o.id===id);if(!choice)throw Error('Unknown response.');return {ok:id===turn.answer,choice,model:turn.options.find(o=>o.id===turn.answer),explanation:turn.explanation}}
