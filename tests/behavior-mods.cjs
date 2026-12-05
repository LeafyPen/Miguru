const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const m=await import('../theme-mods.js'),b=await import('../behavior-mods.js'),p=await import('../profile.js'),person=await import('../personality.js');
 const sample=JSON.parse(fs.readFileSync('examples/starlight-friend.json','utf8'));
 let count=0;const check=fn=>{fn();count++};
 const parsed=m.parseModPack(JSON.stringify(sample));const library=m.installModPack(m.emptyModLibrary(),parsed);
 const ref='miguru.starlight:dreamer',dialogue='miguru.starlight:stargazer',base=['base','base','base'];
 const active=b.activeBehaviorPacks(library,'personality');
 const profile=p.normalizeProfile({personality:ref,dialoguePack:dialogue,traits:active[0].traits});
 check(()=>assert.equal(profile.personality,ref));check(()=>assert.equal(profile.dialoguePack,dialogue));
 check(()=>assert.equal(person.personalityPreset(ref,active).name,'Starlight Dreamer'));
 check(()=>assert.ok(person.personalityMotion(profile,active).pace>1));
 check(()=>assert.equal(person.personalityMotion(profile,[]).pace,1));
 for(const event of b.DIALOGUE_EVENTS)check(()=>assert.deepEqual(b.modDialogueLine(profile,event,base,library,{force:true,random:()=>0}),sample.dialogues[0].events[event][0]));
 check(()=>assert.deepEqual(b.modDialogueLine(profile,'pet',base,library,{force:true,random:()=>0,previous:sample.dialogues[0].events.pet[0][0]}),sample.dialogues[0].events.pet[1]));
 check(()=>assert.equal(b.modDialogueLine(profile,'pet',base,library,{random:()=>.99}),base));
 check(()=>assert.equal(b.modDialogueLine(profile,'quiz',base,library,{force:true}),base));
 check(()=>assert.equal(b.modDialogueLine({...profile,version:99},'pet',base,library,{force:true}),base));
 for(const disabled of [m.changeModLibrary(library,'safe',null,true),m.changeModLibrary(library,'enable','miguru.starlight',false),m.changeModLibrary(library,'remove','miguru.starlight')]){
  check(()=>assert.equal(b.activeBehaviorPacks(disabled,'personality').length,0));
  check(()=>assert.equal(b.modDialogueLine(profile,'pet',base,disabled,{force:true}),base));
 }
 check(()=>assert.equal(p.normalizeProfile(profile).dialoguePack,dialogue));
 check(()=>assert.equal(p.normalizeProfile({...profile,dialoguePack:'../evil'}).dialoguePack,'core:default'));
 const persona=sample.personalities[0],d=sample.dialogues[0];
 for(const bad of [
  {...sample,script:'bad'}, {...sample,personalities:[{...persona,traits:{...persona.traits,warmth:101}}]},
  {...sample,personalities:[{...persona,traits:{...persona.traits,warmth:1.5}}]},
  {...sample,personalities:[{...persona,traits:{...persona.traits,extra:10}}]},
  {...sample,personalities:[{...persona,id:'wrong'}]}, {...sample,personalities:[{...persona,name:'<b>bad</b>'}]},
  {...sample,dialogues:[{...d,events:{quiz:[['あ','a','a']]}}]},
  {...sample,dialogues:[{...d,events:{pet:[['not Japanese','a','b']]}}]},
  {...sample,dialogues:[{...d,events:{pet:[['あ','a']]}}]},
  {...sample,dialogues:[{...d,events:{pet:[['あ','a','x'.repeat(161)]]}}]},
  {...sample,dialogues:[{...d,events:{pet:[['あ','a','bad\u0000']]}}]},
  {...sample,dialogues:[{...d,events:{pet:Array(13).fill(['あ','a','a'])}}]},
  {...sample,dialogues:[{...d,events:{pet:[['あ','a','a'],['あ','a','b']]}}]},
  {...sample,dialogues:[{...d,events:{}}]},
  {...sample,dialogues:[{...d,events:{pet:[['あ','a','<img>']]}}]},
 ])check(()=>assert.throws(()=>m.validateModPack(bad)));
 check(()=>assert.throws(()=>m.parseModPack(JSON.stringify(sample)+' '.repeat(65536))));
 const map=new Map();const store=m.createModStore(()=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}));
 check(()=>assert.ok(store.write(library,null).ok));
 check(()=>assert.equal(b.activeBehaviorPacks(store.read().library,'dialogue')[0].id,dialogue));
 console.log(count+' personality/dialogue validation, fallback and persistence checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
