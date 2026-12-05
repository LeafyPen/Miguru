const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const m=await import('../theme-mods.js'),{resolveTheme}=await import('../themes.js'),c=await import('../cosmetic-assets.js');
 const example=JSON.parse(fs.readFileSync('examples/moon-garden.json','utf8')),id='miguru.example',ref=id+':moon-garden';
 let library=m.emptyModLibrary(),count=0;
 function check(fn){fn();count++}
 check(()=>assert.equal(m.parseThemePack(JSON.stringify(example)).name,'Moon Garden'));
 library=m.installThemePack(library,example);
 check(()=>assert.equal(m.enabledModThemes(library)[0].id,ref));
 check(()=>assert.equal(resolveTheme({palette:ref},false,m.enabledModThemes(library)).id,ref));
 check(()=>assert.throws(()=>m.installThemePack(library,example)));
 for(const action of ['safe','enable']){
  const disabled=m.changeModLibrary(library,action,id,action==='safe');
  check(()=>assert.equal(m.enabledModThemes(disabled).length,0));
  check(()=>assert.equal(resolveTheme({palette:ref},false,m.enabledModThemes(disabled)).id,'core:light'));
  check(()=>assert.equal(m.enabledModThemes(m.changeModLibrary(disabled,action,id,action==='enable'))[0].id,ref));
 }
 const disabled=m.changeModLibrary(library,'enable',id,false);
 check(()=>assert.equal(m.installThemePack(disabled,example,{replace:true}).packs[0].enabled,false));
 check(()=>assert.equal(m.changeModLibrary(library,'remove',id).packs.length,0));
 const invalid=[
  {...example,script:'alert(1)'},{...example,manifest:{...example.manifest,apiVersion:99}},
  {...example,manifest:{...example.manifest,id:'core'}},{...example,manifest:{...example.manifest,content:[{kind:'form',id:'moon-garden'}]}},
  {...example,themes:[{...example.themes[0],id:'../path'}]},
  {...example,themes:[{...example.themes[0],tokens:{...example.themes[0].tokens,text:'url(https://example.com)'}}]},
  {...example,themes:[{...example.themes[0],tokens:{...example.themes[0].tokens,text:example.themes[0].tokens.surface}}]},
  {...example,themes:[{...example.themes[0],dark:'true'}]},
  {...example,themes:[{...example.themes[0],css:'body{display:none}'}]},
  {...example,themes:[]},{...example,name:'a'.repeat(61)}
 ];
 for(const bad of invalid)check(()=>assert.throws(()=>m.validateThemePack(bad)));
 check(()=>assert.throws(()=>m.parseThemePack(' '.repeat(m.MOD_LIMITS.fileBytes+1))));
 check(()=>assert.throws(()=>m.validateModLibrary({...library,packs:[library.packs[0],library.packs[0]]})));
 let many=m.emptyModLibrary();for(let i=0;i<16;i++)many=m.installThemePack(many,{...example,manifest:{...example.manifest,id:'test.pack'+i}});
 check(()=>assert.throws(()=>m.installThemePack(many,example)));
 const data=new Map([['miguru-v1','untouched']]);let fail=false;
 const store=m.createModStore(()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');data.set(k,v)}}));
 const first=store.read();check(()=>assert.equal(first.raw,null));
 const saved=store.write(library,first.raw);check(()=>assert.ok(saved.ok));
 check(()=>assert.equal(store.read().library.packs[0].pack.name,'Moon Garden'));
 check(()=>assert.equal(data.get('miguru-v1'),'untouched'));
 check(()=>assert.equal(store.write(m.emptyModLibrary(),first.raw).ok,false));
 fail=true;check(()=>assert.equal(store.write(m.emptyModLibrary(),saved.raw).ok,false));fail=false;
 check(()=>assert.equal(store.read().raw,saved.raw));
 data.set(m.MOD_STORAGE_KEY,'broken');const corrupted=store.read();
 check(()=>assert.ok(corrupted.error&&corrupted.library.safeMode&&corrupted.raw==='broken'));
 check(()=>assert.equal(data.get(m.MOD_STORAGE_KEY),'broken'));
 check(()=>assert.ok(store.write(m.emptyModLibrary(),corrupted.raw).ok));

 const sprite=JSON.parse(fs.readFileSync('examples/star-sprout.json','utf8'));
 const fref='miguru.sprout:sprout',aref='miguru.sprout:star-pin';
 let both=m.installModPack(library,m.parseModPack(JSON.stringify(sprite)));
 check(()=>assert.equal(m.enabledModThemes(both).length,1));
 check(()=>assert.equal(c.activeCosmetics(both,'form')[0].id,fref));
 const art=c.activeCosmetics(both,'form')[0];
 const png=Buffer.from(art.asset.split(',')[1],'base64');
 check(()=>assert.equal(png.readUInt32BE(16),44));check(()=>assert.equal(png.readUInt32BE(20),33));
 const chunks=[];for(let i=8;i<png.length;){const n=png.readUInt32BE(i);if(png.toString('ascii',i+4,i+8)==='IDAT')chunks.push(png.subarray(i+8,i+8+n));i+=12+n}
 const scan=require('node:zlib').inflateSync(Buffer.concat(chunks));
 check(()=>assert.equal(scan.length,33*(44*4+1)));
 const pixels=Buffer.concat(Array.from({length:33},(_,y)=>scan.subarray(y*177+1,(y+1)*177)));
 check(()=>assert.equal(pixels.toString('base64'),sprite.forms[0].image.rgba));
 const core=[{id:'ribbon',slot:'head'}],selection=c.normalizeCosmetics({head:aref,invalid:aref,face:'bad'});
 check(()=>assert.deepEqual(selection,{head:aref}));
 check(()=>assert.equal(c.visualEquipment(core,selection,c.activeCosmetics(both,'accessory'))[0].id,aref));
 const off=m.changeModLibrary(both,'enable','miguru.sprout',false);
 check(()=>assert.equal(c.visualEquipment(core,selection,c.activeCosmetics(off,'accessory'))[0].id,'ribbon'));
 check(()=>assert.equal(c.activeCosmetics(off,'form').length,0));
 check(()=>assert.equal(c.activeCosmetics(m.changeModLibrary(both,'safe',null,true),'form').length,0));
 const form=sprite.forms[0],acc=sprite.accessories[0];
 for(const bad of [
  {...sprite,forms:[{...form,image:{...form.image,width:99999}}]},
  {...sprite,forms:[{...form,image:{...form.image,rgba:'AAAA'}}]},
  {...sprite,forms:[{...form,image:{...form.image,url:'https://example.com/a.png'}}]},
  {...sprite,forms:[{...form,anchors:{...form.anchors,head:[101,0]}}]},
  {...sprite,accessories:[{...acc,slot:'body'}]},
  {...sprite,accessories:[{...acc,size:100}]},
  {...sprite,accessories:[{...acc,id:'unknown'}]},
  {...sprite,forms:[{...form,script:'alert(1)'}]}
 ])check(()=>assert.throws(()=>m.validateModPack(bad)));
 check(()=>assert.ok(m.validateModLibrary(both).packs.length===2));
 console.log(count+' mod validation, raster, isolation and recovery checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
