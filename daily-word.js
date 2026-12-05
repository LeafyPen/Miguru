// Optional daily exposure, independent of the graded curriculum. Local civil day, no network or saved state.
import {localDay} from './rewards.js?v=0931';
// [written form, reading, English gloss, example, example reading, translation]
const dailyRows=[
 ['猫','ねこ','cat','猫がいます。','ねこがいます。','There is a cat.'],
 ['犬','いぬ','dog','犬が好きです。','いぬがすきです。','I like dogs.'],
 ['水','みず','water','水を飲みます。','みずをのみます。','I drink water.'],
 ['本','ほん','book','本を読みます。','ほんをよみます。','I read a book.'],
 ['花','はな','flower','花がきれいです。','はながきれいです。','The flower is pretty.'],
 ['空','そら','sky','空が青いです。','そらがあおいです。','The sky is blue.'],
 ['朝','あさ','morning','朝ごはんを食べます。','あさごはんをたべます。','I eat breakfast.'],
 ['夜','よる','night','夜は静かです。','よるはしずかです。','It is quiet at night.'],
 ['山','やま','mountain','山が見えます。','やまがみえます。','I can see a mountain.'],
 ['海','うみ','sea','海に行きます。','うみにいきます。','I go to the sea.'],
 ['雨','あめ','rain','雨が降っています。','あめがふっています。','It is raining.'],
 ['雪','ゆき','snow','雪が降ります。','ゆきがふります。','Snow falls.'],
 ['星','ほし','star','星を見ます。','ほしをみます。','I look at the stars.'],
 ['月','つき','moon','月がきれいです。','つきがきれいです。','The moon is beautiful.'],
 ['家','いえ','house; home','家に帰ります。','いえにかえります。','I go home.'],
 ['駅','えき','station','駅はどこですか。','えきはどこですか。','Where is the station?'],
 ['友達','ともだち','friend','友達に会います。','ともだちにあいます。','I meet a friend.'],
 ['学校','がっこう','school','学校に行きます。','がっこうにいきます。','I go to school.'],
 ['お茶','おちゃ','tea','お茶を飲みます。','おちゃをのみます。','I drink tea.'],
 ['ご飯','ごはん','cooked rice; meal','ご飯を食べます。','ごはんをたべます。','I eat rice.'],
 ['りんご','りんご','apple','りんごを買います。','りんごをかいます。','I buy an apple.'],
 ['パン','パン','bread','パンを食べます。','パンをたべます。','I eat bread.'],
 ['コーヒー','コーヒー','coffee','コーヒーが好きです。','コーヒーがすきです。','I like coffee.'],
 ['音楽','おんがく','music','音楽を聞きます。','おんがくをききます。','I listen to music.'],
 ['時間','じかん','time','時間があります。','じかんがあります。','I have time.'],
 ['今日','きょう','today','今日は休みです。','きょうはやすみです。','Today is a day off.'],
 ['明日','あした','tomorrow','明日、会いましょう。','あした、あいましょう。','See you tomorrow.'],
 ['散歩','さんぽ','walk; stroll','散歩をします。','さんぽをします。','I take a walk.'],
 ['勉強','べんきょう','study','日本語を勉強します。','にほんごをべんきょうします。','I study Japanese.'],
 ['休み','やすみ','rest; day off','今日は休みです。','きょうはやすみです。','Today is a day off.'],
 ['楽しい','たのしい','fun; enjoyable','勉強は楽しいです。','べんきょうはたのしいです。','Studying is fun.'],
 ['ありがとう','ありがとう','thank you','手伝ってくれてありがとう。','てつだってくれてありがとう。','Thank you for helping me.']
];
export const DAILY_WORDS=Object.freeze(dailyRows.map(([written,reading,meaning,example,exampleReading,translation])=>Object.freeze({written,reading,meaning,example,exampleReading,translation})));
export function wordForDay(day){
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;
 const ms=Date.parse(day+'T00:00:00Z');
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==day)return null;
 const index=((ms/86400000)%DAILY_WORDS.length+DAILY_WORDS.length)%DAILY_WORDS.length;
 return DAILY_WORDS[index];
}
export function dailyWord(now=new Date()){const day=localDay(now),word=wordForDay(day);return word?{day,word}:null}
