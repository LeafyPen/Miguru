const assert=require('node:assert/strict');
(async()=>{const m=await import('../listening.js'),{createListeningAudio}=await import('../listening-audio.js');let n=0;const check=fn=>{fn();n++};
 check(()=>assert.equal(m.LISTENING_ITEMS.length,12));check(()=>assert.equal(new Set(m.LISTENING_ITEMS.map(x=>x.id)).size,12));
 for(const kind of ['word','sentence']){const q=m.listeningRound(kind,()=>.5);check(()=>assert.equal(q.length,6));for(const x of q){check(()=>assert.equal(x.kind,kind));check(()=>assert.equal(x.choices.length,4));check(()=>assert.equal(new Set(x.choices).size,4));check(()=>assert.equal(x.choices.filter(c=>c===x.meaning).length,1));check(()=>assert.match(x.reading,/^[\p{Script=Hiragana}\p{Script=Katakana}ー、。]+$/u));}}
 check(()=>assert.throws(()=>m.listeningRound('invalid')));check(()=>assert.deepEqual(m.listeningScore(['correct','incorrect','skipped','correct']),{correct:2,answered:3,skipped:1}));
 const voices=[{lang:'en-US',localService:true,voiceURI:'en'},{lang:'ja-JP',localService:false,voiceURI:'remote'},{lang:'ja-JP',localService:true,voiceURI:'local',name:'Local Japanese'}];let current,settings={allowed:true,volume:.5,voice:'remote'},results=[];
 const engine={getVoices:()=>voices,cancel(){},speak(u){current=u}};
 const audio=createListeningAudio(engine,class{constructor(text){this.text=text}},()=>settings);
 check(()=>assert.equal(audio.available(),true));check(()=>assert.equal(audio.voiceName(),'Local Japanese'));
 audio.play('水',true,x=>results.push(x));check(()=>assert.equal(current.voice.voiceURI,'local'));check(()=>assert.equal(current.rate,.75));check(()=>assert.equal(current.pitch,1));check(()=>assert.equal(current.text,'水'));check(()=>assert.deepEqual(results,[]));current.onend();check(()=>assert.deepEqual(results,[true]));
 audio.play('本',false,x=>results.push(x));check(()=>assert.equal(current.rate,1));current.onerror();check(()=>assert.deepEqual(results,[true,false]));
 audio.play('駅',false,x=>results.push(x));const late=current.onend;audio.stop();late();check(()=>assert.deepEqual(results,[true,false]));
 settings.allowed=false;check(()=>assert.equal(audio.available(),false));audio.play('猫',false,x=>results.push(x));check(()=>assert.deepEqual(results,[true,false,false]));
 settings.allowed=true;voices.pop();check(()=>assert.equal(audio.available(),false));check(()=>assert.equal(createListeningAudio(null,null,()=>settings).available(),false));
 console.log(n+' listening content, scoring and device audio boundary checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
