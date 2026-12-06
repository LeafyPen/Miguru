const assert=require('node:assert/strict');
(async()=>{
 const {normalizeMusic,ambientLoop,createBackgroundMusic}=await import('../music.js');
 const prefs={musicEnabled:'yes',musicVolume:99};normalizeMusic(prefs);assert.deepEqual(prefs,{musicEnabled:false,musicVolume:1});
 const fresh={};normalizeMusic(fresh);assert.deepEqual(fresh,{musicEnabled:false,musicVolume:.25});
 const data=Buffer.from(ambientLoop().split(',')[1],'base64');assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WAVE');assert.equal(data.readUInt32LE(24),12000);assert.equal(data.readUInt32LE(40),12000*12*2);assert.equal(data.readInt16LE(44),0);assert.ok(Math.abs(data.readInt16LE(data.length-2))<4);assert.ok(data.subarray(44).some(x=>x!==0));
 const tracks=[],pending=[];class Audio{constructor(src){this.src=src;tracks.push(this);this.paused=true}play(){this.paused=false;return new Promise((resolve,reject)=>pending.push({resolve,reject}))}pause(){this.paused=true}}
 const player=createBackgroundMusic(Audio),settings={enabled:true,volume:.25,visible:true};
 player.update(settings);assert.equal(player.status(),'ready');assert.equal(tracks.length,0);
 player.update(settings,true);assert.equal(player.status(),'starting');assert.equal(tracks.length,1);assert.equal(tracks[0].loop,true);
 player.update({...settings,volume:.5});assert.equal(pending.length,1);assert.equal(tracks[0].volume,.5);
 pending.shift().resolve();await Promise.resolve();assert.equal(player.status(),'playing');
 player.update({...settings,visible:false});assert.equal(player.status(),'hidden');assert.ok(tracks[0].paused);
 player.update(settings);assert.equal(pending.length,1);player.update({...settings,enabled:false});pending.shift().resolve();await Promise.resolve();assert.equal(player.status(),'off');assert.ok(tracks[0].paused);
 player.update(settings,true);pending.shift().reject(Error('blocked'));await Promise.resolve();assert.equal(player.status(),'unavailable');assert.ok(tracks[0].paused);
 player.update(settings,true);pending.shift().resolve();await Promise.resolve();assert.equal(player.status(),'playing');
 player.update({...settings,volume:0});assert.equal(player.status(),'muted');assert.ok(tracks[0].paused);player.update(settings);pending.shift().resolve();await Promise.resolve();assert.equal(player.status(),'playing');assert.equal(tracks.length,1);player.stop();assert.ok(tracks[0].paused);
 console.log('Music waveform, preference migration, explicit start, independent volume, visibility, rejected/stale play and mute verified');
})().catch(e=>{console.error(e);process.exitCode=1});
