const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const m=await import('../theme-mods.js'),media=await import('../media-mods.js'),profile=await import('../profile.js');
 const sample=JSON.parse(fs.readFileSync('examples/soft-sparkle.json','utf8')),pcm=Buffer.alloc(801,160).toString('base64');
 const pack={...sample,manifest:{...sample.manifest,content:[...sample.manifest.content,{kind:'voice',id:'voice'}]},voices:[{id:'voice',name:'Test fixture',clips:[{phrase:'ありがとう！',pcm}]}]};
 const library=m.installModPack(m.emptyModLibrary(),m.parseModPack(JSON.stringify(pack)));
 const refs=profile.normalizeProfile({soundPack:'miguru.sparkle:soft-chimes',voicePack:'miguru.sparkle:voice',animationPack:'miguru.sparkle:soft-bounce'});
 let count=0;const check=fn=>{fn();count++};
 check(()=>assert.equal(media.selectedMedia(library,refs,'sound').name,'Soft Chimes'));
 check(()=>assert.equal(media.selectedMedia(library,refs,'animation').motions.happy.duration,460));
 check(()=>assert.equal(media.activeMedia(library,'voice').length,1));
 const wav=Buffer.from(media.mediaVoiceClips(library,refs)['ありがとう！'].split(',')[1],'base64');
 check(()=>assert.equal(wav.toString('ascii',0,4),'RIFF'));
 check(()=>assert.equal(wav.readUInt32LE(4),wav.length-8));
 check(()=>assert.equal(wav.toString('ascii',8,12),'WAVE'));
 check(()=>assert.equal(wav.readUInt32LE(24),8000));
 check(()=>assert.equal(wav.readUInt16LE(34),8));
 check(()=>assert.equal(wav.readUInt32LE(40),801));
 check(()=>assert.equal(wav[44],144));
 check(()=>assert.equal(wav.length,846));
 for(const inactive of [m.changeModLibrary(library,'safe',null,true),m.changeModLibrary(library,'enable','miguru.sparkle',false),m.changeModLibrary(library,'remove','miguru.sparkle')]){
  for(const kind of media.MEDIA_KINDS)check(()=>assert.equal(media.selectedMedia(inactive,refs,kind),undefined));
  check(()=>assert.deepEqual(media.mediaVoiceClips(inactive,refs),{}));
 }
 check(()=>assert.equal(profile.normalizeProfile(refs).voicePack,refs.voicePack));
 check(()=>assert.equal(profile.normalizeProfile({voicePack:'../evil'}).voicePack,'core:default'));
 check(()=>assert.equal(profile.normalizeProfile({}).soundPack,'core:default'));
 const sound=pack.sounds[0],voice=pack.voices[0],animation=pack.animations[0];
 for(const invalid of [
 {...pack,script:'x'},{...pack,sounds:[{...sound,cues:{unknown:[[0,440,.2]]}}]},
 {...pack,sounds:[{...sound,cues:{pet:[[0,3000,.2]]}}]},
 {...pack,sounds:[{...sound,cues:{pet:[[0,440,9]]}}]},
 {...pack,sounds:[{...sound,cues:{pet:[[0,440,.01]]}}]},
 {...pack,sounds:[{...sound,cues:{pet:Array(9).fill([0,440,.2])}}]},
 {...pack,voices:[{...voice,clips:[{phrase:'bad',pcm}]}]},
 {...pack,voices:[{...voice,clips:[{phrase:'あ',pcm:'AAAA'}]}]},
 {...pack,voices:[{...voice,clips:[{phrase:'あ',pcm:'data:audio/wav;base64,'+pcm}]}]},
 {...pack,voices:[{...voice,clips:[{phrase:'あ',pcm},{phrase:'あ',pcm}]}]},
 {...pack,animations:[{...animation,motions:{happy:{duration:9999,frames:[[1,1],[1.1,1],[1,1]]}}}]},
 {...pack,animations:[{...animation,motions:{happy:{duration:300,frames:[[1,1],[5,1],[1,1]]}}}]},
 {...pack,animations:[{...animation,motions:{happy:{duration:300,frames:[[1,1],[1.1,1],[1.1,1]]}}}]},
 {...pack,animations:[{...animation,motions:{happy:{duration:300,frames:[[1,1],[1.1,1],[1,1]],script:'bad'}}}]},
 {...pack,manifest:{...pack.manifest,content:pack.manifest.content.slice(1)}}
 ])check(()=>assert.throws(()=>m.validateModPack(invalid)));
 const reinstalled=m.installModPack(m.changeModLibrary(library,'remove','miguru.sparkle'),pack);
 check(()=>assert.equal(media.selectedMedia(reinstalled,refs,'voice').id,refs.voicePack));
 check(()=>assert.equal(m.validateModLibrary(library).packs.length,1));
 console.log(count+' media validation, PCM WAV, fallback and profile checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
