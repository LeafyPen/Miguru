// Original beginner listening material. Explicit word/phrase meaning choices.
const listeningRows=[
 ['word-water','word','水','みず','Water',['Fire','Tea','Milk']],
 ['word-book','word','本','ほん','Book',['Bag','Pen','Desk']],
 ['word-station','word','駅','えき','Station',['School','Hospital','Park']],
 ['word-friend','word','友達','ともだち','Friend',['Teacher','Student','Family']],
 ['word-morning','word','朝','あさ','Morning',['Evening','Night','Noon']],
 ['word-walk','word','散歩','さんぽ','A walk',['A meal','A lesson','A bath']],
 ['sentence-drink','sentence','お茶を飲みます。','おちゃをのみます。','I drink tea.',['I drink water.','I make tea.','I buy tea.']],
 ['sentence-school','sentence','学校に行きます。','がっこうにいきます。','I go to school.',['I go home.','I go to the station.','I study at home.']],
 ['sentence-cat','sentence','猫がいます。','ねこがいます。','There is a cat.',['There is a dog.','There is a book.','There is a bird.']],
 ['sentence-library','sentence','図書館で勉強します。','としょかんでべんきょうします。','I study at the library.',['I study at school.','I read at home.','I go to the library.']],
 ['sentence-past','sentence','昨日、本を読みました。','きのう、ほんをよみました。','I read a book yesterday.',['I read a book today.','I bought a book yesterday.','I did not read a book yesterday.']],
 ['sentence-negative','sentence','パンを食べませんでした。','パンをたべませんでした。','I did not eat bread.',['I ate bread.','I did not buy bread.','I do not drink tea.']]
];
export const LISTENING_ITEMS=Object.freeze(listeningRows.map(([id,kind,japanese,reading,meaning,wrong])=>Object.freeze({id,kind,japanese,reading,meaning,wrong:Object.freeze(wrong)})));
function listeningShuffle(values,random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function listeningRound(kind,random=Math.random){if(!['word','sentence'].includes(kind))throw Error('Unknown listening activity.');return listeningShuffle(LISTENING_ITEMS.filter(x=>x.kind===kind),random).map(x=>({...x,choices:listeningShuffle([x.meaning,...x.wrong],random)}))}
export function listeningScore(results){return {correct:results.filter(x=>x==='correct').length,answered:results.filter(x=>x==='correct'||x==='incorrect').length,skipped:results.filter(x=>x==='skipped').length}}
