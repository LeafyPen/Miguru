// Offline pet-name suggestions. Kana are pronunciation guides, not unique kanji meanings.
export const COMPANION_NAMES=Object.freeze([["Mochi","もち"],["Momo","もも"],["Puchi","ぷち"],["Poko","ぽこ"],["Yuki","ゆき"],["Sora","そら"],["Maru","まる"],["Mugi","むぎ"],["Koro","ころ"],["Niko","にこ"],["Tama","たま"],["Hoshi","ほし"],["Rin","りん"],["Pon","ぽん"],["Hana","はな"],["Haru","はる"],["Aki","あき"],["Natsu","なつ"],["Fuyu","ふゆ"],["Ame","あめ"],["Kumo","くも"],["Tsuki","つき"],["Niji","にじ"],["Umi","うみ"],["Yuzu","ゆず"],["Anzu","あんず"],["Kuri","くり"],["Suzu","すず"],["Kohaku","こはく"],["Komugi","こむぎ"],["Kinako","きなこ"],["Azuki","あずき"],["Dango","だんご"],["Sakura","さくら"],["Sumire","すみれ"],["Kiku","きく"],["Fuwa","ふわ"],["Puku","ぷく"],["Pomu","ぽむ"],["Ruru","るる"],["Kiki","きき"],["Mimi","みみ"],["Mame","まめ"],["Pipi","ぴぴ"],["Sasa","ささ"],["Mikan","みかん"],["Hotaru","ほたる"],["Kona","こな"]].map(([name,kana])=>Object.freeze({name,kana})));
const nameKey=value=>typeof value==='string'?value.normalize('NFKC').trim().toLowerCase():'';
export function suggestCompanionName({current='',previous='',saved='',random=Math.random}={}){
 const excluded=new Set([current,previous,saved].map(nameKey));
 const choices=COMPANION_NAMES.filter(item=>!excluded.has(nameKey(item.name))&&!excluded.has(nameKey(item.kana)));
 const roll=random();
 const index=Number.isFinite(roll)?Math.max(0,Math.min(choices.length-1,Math.floor(roll*choices.length))):0;
 return choices[index];
}
