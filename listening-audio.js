// Replaceable audio boundary. Current implementation only selects on-device Japanese voices.
// Successful completion means the engine reported end, not proof of audible sound.
export function createListeningAudio(engine,Utterance,settings){
 let active=null;
 function voice(){try{const list=engine?.getVoices?.().filter(v=>/^ja(?:-|$)/i.test(v.lang)&&v.localService===true)||[];return list.find(v=>v.voiceURI===settings().voice)||list[0]||null}catch{return null}}
 function available(){const s=settings();return !!engine&&typeof Utterance==='function'&&s.allowed&&s.volume>0&&!!voice()}
 function stop(){if(!active)return;const task=active;active=null;clearTimeout(task.timer);task.u.onend=task.u.onerror=null;try{engine.cancel()}catch{}}
 function play(text,slow,done){
  stop();if(!available()){done(false);return}
  let task=null;
  try{
   const s=settings(),u=new Utterance(text);u.lang='ja-JP';u.voice=voice();u.volume=s.volume;u.rate=slow?.75:1;u.pitch=1;
   const finish=ok=>{if(active!==task)return;active=null;clearTimeout(task.timer);u.onend=u.onerror=null;if(!ok)try{engine.cancel()}catch{}done(ok)};
   task={u,timer:null};active=task;u.onend=()=>finish(true);u.onerror=()=>finish(false);
   task.timer=setTimeout(()=>finish(false),20000);
   engine.cancel();engine.speak(u);
  }catch{if(task&&active===task){active=null;clearTimeout(task.timer);task.u.onend=task.u.onerror=null}done(false)}
 }
 return {available,play,stop,voiceName:()=>voice()?.name||''};
}
