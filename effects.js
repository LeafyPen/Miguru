// Original short, locally synthesized cues. No audio downloads or paid APIs.
export const SOUND_CUES={
 pet:{priority:1,notes:[[0,420,.07],[.035,560,.09]]},
 correct:{priority:2,notes:[[0,660,.11],[.085,880,.14]]},
 gentle:{priority:2,notes:[[0,440,.12],[.10,520,.14]]},
 mastery:{priority:3,notes:[[0,523,.12],[.10,784,.19]]},
 mastered:{priority:4,notes:[[0,523,.13],[.11,659,.13],[.22,1047,.24]]},
 discovery:{priority:2,notes:[[0,587,.13],[.13,880,.18]]},
 complete:{priority:4,notes:[[0,523,.15],[.12,659,.15],[.24,784,.15],[.37,1047,.27]]},
 achievement:{priority:5,notes:[[0,659,.16],[.14,880,.16],[.28,1047,.16],[.43,1319,.26]]},
 chest:{priority:5,notes:[[0,330,.17],[.29,440,.17],[.56,523,.17],[.80,659,.17],[1.04,784,.19],[1.25,988,.17]]},
 reveal:{priority:6,notes:[[0,523,.25],[0,659,.25],[0,784,.25],[.19,1047,.18],[.33,1319,.26]]}
};
export function normalizeEffects(s){
 s.effectsEnabled=s.effectsEnabled!==false;
 s.effectsVolume=typeof s.effectsVolume==='number'&&Number.isFinite(s.effectsVolume)?Math.max(0,Math.min(1,s.effectsVolume)):.35;
}
export function createEffectsPlayer(Context,clock=()=>Date.now()){
 let ctx=null,active=[],priority=0,until=0,generation=0,lastPet=-Infinity;
 function stop(){
   generation++;for(const node of active){try{node.stop()}catch{}try{node.disconnect();node.effectGain?.disconnect()}catch{}}
   active=[];priority=0;until=0;
 }
 function play(name,volume,customNotes){
   const original=SOUND_CUES[name],cue=original&&customNotes?{...original,notes:customNotes}:original,now=clock();
   if(!Context||!cue||!Number.isFinite(volume)||volume<=0)return false;
   if(name==='pet'&&now-lastPet<180)return false;
   if(now<until&&cue.priority<priority)return false;
   stop();const ticket=generation;
   try{
     ctx??=new Context();
     const run=()=>{
       if(ticket!==generation||ctx.state!=='running')return;
       const start=ctx.currentTime+.012;
       // Low peak amplitude, smooth attack and release; at most three notes overlap.
       for(const [offset,hz,duration] of cue.notes){
         const osc=ctx.createOscillator(),gain=ctx.createGain(),t=start+offset;
         osc.type='sine';osc.frequency.setValueAtTime(hz,t);
         gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(Math.min(1,volume)*(customNotes?Math.min(.075,.225/cue.notes.length):.075),t+.012);
         gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
         osc.effectGain=gain;active.push(osc);osc.connect(gain);gain.connect(ctx.destination);
         osc.onended=()=>{active=active.filter(n=>n!==osc);try{osc.disconnect();gain.disconnect()}catch{}};
         osc.start(t);osc.stop(t+duration+.01);
       }
     };
     priority=cue.priority;until=now+Math.max(...cue.notes.map(n=>n[0]+n[2]))*1000+20;
     if(name==='pet')lastPet=now;
     if(ctx.state==='running')run();else if(ctx.state==='suspended'||ctx.state==='interrupted'){const pending=ctx.resume();pending?.then(()=>{try{run()}catch{stop()}}).catch(()=>{if(ticket===generation)stop()})}else{stop();return false}
     return true;
   }catch{stop();return false}
 }
 return {play,stop,count:()=>active.length};
}
