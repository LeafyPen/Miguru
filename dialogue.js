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

// Explicit catalogue for display-only localization. IDs remain stable when pools are reordered.
export const CORE_DIALOGUE_ENTRIES=Object.freeze([
 ...Object.entries(lines),
 ['chatter.day',chatter[2]],['chatter.weather',chatter[3]],['chatter.break',chatter[4]],['chatter.japanese',chatter[5]],['chatter.pace',chatter[6]],['chatter.together',chatter[7]],['chatter.activity',chatter[8]],['chatter.goodWork',chatter[9]],
 ['pet.more',petLines[3]],['pet.love',petLines[4]],['return.meet',returnLines[1]],['return.waiting',returnLines[2]],
 ['greeting.sleep',greetings.morning[1]],['greeting.goodDay',greetings.day[1]],['greeting.dayReview',greetings.evening[1]],['greeting.goodNight',greetings.night[0]],['greeting.late',greetings.night[1]],['greeting.lateArrival',openingGreeting(new Date(2026,0,1,23))]
].map(([id,line])=>Object.freeze({id,line:Object.freeze(line.slice(0,3))})));
