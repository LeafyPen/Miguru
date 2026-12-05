export const lines={morning:['おはよう！','Ohayō!','Good morning!'],day:['こんにちは！','Konnichiwa!','Hello!'],evening:['こんばんは！','Konbanwa!','Good evening!'],back:['おかえり！','Okaeri!','Welcome back!'],hungry:['おなかすいた！','Onaka suita!','I’m hungry!'],thanks:['ありがとう！','Arigatō!','Thank you!'],pet:['うれしい！','Ureshii!','I’m happy!'],hehe:['えへへ！','Ehehe!','Hehe!'],talk:['げんき？','Genki?','How are you?'],together:['いっしょに がんばろう！','Issho ni ganbarō!','Let’s do our best together!']};export function greeting(){const p=period();return pick(greetings[p])}
export const chatter=[lines.talk,lines.together,['きょうはどう？','Kyō wa dō?','How is your day?'],['いいてんきだね！','Ii tenki da ne!','Nice weather, huh?'],['ちょっとひとやすみ？','Chotto hitoyasumi?','A little break?'],['にほんご、たのしいね！','Nihongo, tanoshii ne!','Japanese is fun, isn’t it?'],['ゆっくりでいいよ。','Yukkuri de ii yo.','It’s okay to take your time.'],['いっしょにいようね。','Issho ni iyō ne.','Let’s stay together.'],['なにしてるの？','Nani shiteru no?','What are you doing?'],['おつかれさま！','Otsukaresama!','Good work today!']];
export const petLines=[lines.hehe,lines.pet,lines.thanks,['もっと！','Motto!','More!'],['だいすき！','Daisuki!','I love you!']];
export const returnLines=[lines.back,['またあえたね！','Mata aeta ne!','We meet again!'],['まってたよ！','Matteta yo!','I was waiting for you!']];
export function pick(pool,previous){const choices=pool.filter(x=>x!==previous);return choices[Math.floor(Math.random()*choices.length)]||pool[0]}
export function period(){const h=new Date().getHours();return h<12?'morning':h<18?'day':h<22?'evening':'night'}
const greetings={morning:[lines.morning,['よくねむれた？','Yoku nemureta?','Did you sleep well?']],day:[lines.day,['きょうもよろしくね！','Kyō mo yoroshiku ne!','Let’s have another good day!']],evening:[lines.evening,['きょうはどうだった？','Kyō wa dō datta?','How was your day?']],night:[['おやすみ！','Oyasumi!','Good night!'],['もうおそいね。','Mō osoi ne.','It’s getting late.']]};
// Arrival greetings, never a bedtime farewell when the user has just opened Miguru.
export function openingGreeting(now=new Date()){
 const h=now.getHours();return h<12?lines.morning:h<18?lines.day:h<22?lines.evening:['おかえり！またあえてうれしい！','Okaeri! Mata aete ureshii!','Welcome back! I’m happy to see you!'];
}
