// Behaviour is deliberately independent of the final character artwork.
export function ambientMood(s){
 if(s.fullness<30)return 'hungry';
 if(s.happiness<35)return 'gentle';
 if(s.fullness>=80&&s.happiness>=75)return 'content';
 return 'calm';
}
export const moodLines={
 hungry:[['おなかがすいてきたな。','Onaka ga suite kita na.','I’m getting a little hungry.'],['あとでいっしょにべんきょうしよう！','Ato de issho ni benkyō shiyō!','Let’s study together later!']],
 gentle:[['ゆっくりしようね。','Yukkuri shiyō ne.','Let’s take it easy.']],
 content:[['おなかいっぱい！','Onaka ippai!','I’m full!'],['のんびりしよう。','Nonbiri shiyō.','Let’s relax.']],
 calm:[['ひとやすみしようか？','Hitoyasumi shiyō ka?','Shall we take a little break?']]
};
export function contextualChatter(s,base,lastJapanese='',random=Math.random){
 const contextual=moodLines[ambientMood(s)]||[];
 const pool=random()<.45?contextual:base;
 const choices=pool.filter(x=>x[0]!==lastJapanese);
 const available=choices.length?choices:base.filter(x=>x[0]!==lastJapanese);
 return available[Math.floor(random()*available.length)]||pool[0]||base[0];
}
export const REACTION_CLIP_LIMIT=160000;
export function normalizeReactionClips(raw,allowed){
 const result={};if(!raw||typeof raw!=='object')return result;
 for(const phrase of allowed){
   const value=raw[phrase];
   if(typeof value==='string'&&value.length<=REACTION_CLIP_LIMIT&&/^data:audio\/(?:mpeg|mp3|wav|wave|x-wav|ogg|webm|mp4|aac|x-m4a|flac);base64,[A-Za-z0-9+/]+={0,2}$/.test(value))result[phrase]=value;
 }
 return result;
}
// Each recorded clip has an independent audio instance. Browser speech synthesis remains serial.
export function createReactionPlayer(AudioClass,max=16){
 const active=new Set(),cache=new Map();
 function release(a){active.delete(a);a.onended=null;a.onerror=null}
 function stop(){for(const a of [...active]){try{a.pause()}catch{}release(a)}}
 function preload(clips){
   for(const [phrase,a] of cache)if(clips[phrase]!==a.src)cache.delete(phrase);
   if(!AudioClass)return;
   for(const [phrase,src] of Object.entries(clips))if(!cache.has(phrase)){try{const a=new AudioClass(src);a.preload='auto';a.load?.();cache.set(phrase,a)}catch{}}
 }
 function play(phrase,clips,volume,rate,fallback){
   const src=clips[phrase];if(!AudioClass||!src||!volume)return false;
   let a;
   try{
     if(active.size>=max){const oldest=active.values().next().value;try{oldest.pause()}catch{}release(oldest)}
     a=cache.get(phrase)?.cloneNode?.(true)||new AudioClass(src);
     a.volume=Math.max(0,Math.min(1,volume));a.playbackRate=Math.max(.5,Math.min(1.5,rate));active.add(a);
     let failed=false;const fail=()=>{if(failed||!active.has(a))return;failed=true;release(a);fallback?.()};
     a.onended=()=>release(a);a.onerror=fail;
     const promise=a.play();promise?.catch(fail);return true;
   }catch{if(a)release(a);return false}
 }
 return {play,preload,stop,count:()=>active.size};
}
