const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const m=await import('../theme-mods.js'),s=await import('../study-room-mods.js'),p=await import('../profile.js');
 const sample=JSON.parse(fs.readFileSync('examples/garden-study.json','utf8'));
 const library=m.installModPack(m.emptyModLibrary(),m.parseModPack(JSON.stringify(sample)));
 const ref='miguru.garden:little-garden',profile=p.normalizeProfile({roomPack:ref});
 let count=0;const check=fn=>{fn();count++};
 const deck=s.activeStudyRoom(library,'learning')[0],room=s.selectedRoom(library,profile);
 check(()=>assert.equal(deck.id,'miguru.garden:garden-words'));
 check(()=>assert.equal(deck.cards.length,8));
 check(()=>assert.deepEqual(deck.cards[0],{japanese:'花',reading:'hana',english:'flower'}));
 check(()=>assert.equal(room.id,ref));
 const png=Buffer.from(s.roomArtwork(room).split(',')[1],'base64');
 check(()=>assert.equal(png.readUInt32BE(16),64));check(()=>assert.equal(png.readUInt32BE(20),48));
 check(()=>assert.equal(p.normalizeProfile(profile).roomPack,ref));
 check(()=>assert.equal(p.normalizeProfile({}).roomPack,'core:default'));
 check(()=>assert.equal(p.normalizeProfile({roomPack:'../bad'}).roomPack,'core:default'));
 check(()=>assert.equal(s.selectedRoom(library,{...profile,version:9}),undefined));
 for(const disabled of [m.changeModLibrary(library,'safe',null,true),m.changeModLibrary(library,'enable','miguru.garden',false),m.changeModLibrary(library,'remove','miguru.garden')]){
  check(()=>assert.equal(s.activeStudyRoom(disabled,'learning').length,0));
  check(()=>assert.equal(s.selectedRoom(disabled,profile),undefined));
  check(()=>assert.equal(s.roomArtwork(s.selectedRoom(disabled,profile)),null));
 }
 check(()=>assert.equal(s.selectedRoom(m.installModPack(m.changeModLibrary(library,'remove','miguru.garden'),sample),profile).id,ref));
 const d=sample.decks[0],r=sample.rooms[0],card=d.cards[0];
 for(const invalid of [
 {...sample,script:'bad'},
 {...sample,decks:[{...d,id:'wrong'}]},
 {...sample,decks:[{...d,cards:[]}]},
 {...sample,decks:[{...d,cards:Array(61).fill(card)}]},
 {...sample,decks:[{...d,cards:[card,card]}]},
 {...sample,decks:[{...d,cards:[{...card,japanese:'flower'}]}]},
 {...sample,decks:[{...d,cards:[{...card,reading:'<script>'}]}]},
 {...sample,decks:[{...d,cards:[{...card,english:'bad\u0000'}]}]},
 {...sample,decks:[{...d,cards:[{...card,english:'a'.repeat(161)}]}]},
 {...sample,decks:[{...d,cards:[{...card,answer:2}]}]},
 {...sample,rooms:[{...r,image:{...r.image,width:9999}}]},
 {...sample,rooms:[{...r,image:{...r.image,rgba:'AAAA'}}]},
 {...sample,rooms:[{...r,image:{...r.image,url:'https://example.com/a'}}]},
 {...sample,rooms:[{...r,css:'body{display:none}'}]},
 {...sample,manifest:{...sample.manifest,content:sample.manifest.content.slice(1)}}
 ])check(()=>assert.throws(()=>m.validateModPack(invalid)));
 const data=new Map([['miguru-v1','untouched']]);const store=m.createModStore(()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}));
 check(()=>assert.ok(store.write(library,null).ok));
 check(()=>assert.equal(s.selectedRoom(store.read().library,profile).id,ref));
 check(()=>assert.equal(data.get('miguru-v1'),'untouched'));
 console.log(count+' community deck, room, fallback and isolation checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
