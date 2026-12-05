const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
(async()=>{
 const m=await import('../theme-mods.js'),w=await import('../workshop-packaging.js'),c=await import('../cosmetic-assets.js'),b=await import('../behavior-mods.js'),media=await import('../media-mods.js'),study=await import('../study-room-mods.js');
 const read=n=>JSON.parse(fs.readFileSync('examples/'+n+'.json','utf8')),base=read('moon-garden'),sample=read('workshop-garden'),id=sample.manifest.id,dep=base.manifest.id;
 let count=0;const check=fn=>{fn();count++};
 const reason=(lib,key=id)=>w.resolveModAvailability(lib).reasons.get(key);
 check(()=>assert.equal(w.MOD_APP_VERSION,'0.9.25'));
 check(()=>assert.equal(w.compareModVersions('0.9.9','0.9.20'),-1));
 check(()=>assert.equal(w.compareModVersions('1.2.3','1.2.3'),0));
 check(()=>assert.equal(w.compareModVersions('10.0.0','2.0.0'),1));
 check(()=>assert.throws(()=>w.compareModVersions('01.0.0','1.0.0')));
 let lib=m.installModPack(m.emptyModLibrary(),m.parseModPack(JSON.stringify(sample)));
 check(()=>assert.match(reason(lib),/Missing or incompatible dependency/));
 check(()=>assert.equal(m.enabledModThemes(lib).length,0));
 lib=m.installModPack(lib,base);
 check(()=>assert.equal(reason(lib),'Active'));check(()=>assert.equal(m.enabledModThemes(lib).length,2));
 let off=m.changeModLibrary(lib,'enable',dep,false);
 check(()=>assert.match(reason(off),/Inactive or cyclic dependency/));check(()=>assert.equal(m.enabledModThemes(off).length,0));
 check(()=>assert.equal(off.packs[0].enabled,true));
 check(()=>assert.equal(reason(m.changeModLibrary(off,'enable',dep,true)),'Active'));
 check(()=>assert.match(reason(m.changeModLibrary(lib,'remove',dep)),/Missing/));
 check(()=>assert.equal(reason(m.changeModLibrary(lib,'safe',null,true)),'Safe mode'));
 check(()=>assert.equal(m.enabledModThemes(m.changeModLibrary(lib,'safe',null,true)).length,0));
 const lower={...base,manifest:{...base.manifest,version:'0.9.0'}};
 check(()=>assert.match(reason(m.installModPack(lib,lower,{replace:true})),/Missing or incompatible dependency/));
 const bounded={...sample,workshop:{...sample.workshop,maxAppVersion:'0.9.25',dependencies:[{id:dep,minVersion:'1.0.0',maxVersion:'1.0.0'}]}};
 const boundedLib=m.installModPack(lib,bounded,{replace:true});
 check(()=>assert.equal(reason(boundedLib),'Active'));
 check(()=>assert.match(w.resolveModAvailability(boundedLib,'0.9.26').reasons.get(id),/Requires Miguru/));
 check(()=>assert.match(w.resolveModAvailability(boundedLib,'0.9.19').reasons.get(id),/Requires Miguru/));
 const higher={...base,manifest:{...base.manifest,version:'1.0.1'}};
 check(()=>assert.match(reason(m.installModPack(boundedLib,higher,{replace:true})),/Missing or incompatible dependency/));
 const chain={...sample,manifest:{...sample.manifest,id:'test.chain'},workshop:{...sample.workshop,dependencies:[{id,minVersion:'1.0.0',maxVersion:null}]}};
 const chainLib=m.installModPack(lib,chain);
 check(()=>assert.equal(reason(chainLib,'test.chain'),'Active'));
 check(()=>assert.match(reason(m.changeModLibrary(chainLib,'enable',dep,false),'test.chain'),/Inactive/));
 const cycle={...base,workshop:{...w.defaultWorkshopMetadata(base),dependencies:[{id,minVersion:'1.0.0',maxVersion:null}]}};
 const cycleLib=m.installModPack(chainLib,cycle,{replace:true});
 check(()=>assert.equal(w.activeModEntries(cycleLib).length,0));
 check(()=>assert.match(reason(cycleLib),/cyclic/));
 check(()=>assert.deepEqual(m.parseModPack(m.exportModPackage(sample)),m.validateModPack(sample)));
 const exported=m.parseModPack(m.exportModPackage(base));
 check(()=>assert.equal(exported.workshop.formatVersion,1));check(()=>assert.equal(exported.manifest.id,dep));
 check(()=>assert.deepEqual(exported.themes,base.themes));
 const data=new Map([['miguru-v1','untouched']]),store=m.createModStore(()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}));
 check(()=>assert.ok(store.write(cycleLib,null).ok));check(()=>assert.equal(w.activeModEntries(store.read().library).length,0));check(()=>assert.equal(data.get('miguru-v1'),'untouched'));
 for(const invalid of [
 {...sample.workshop,formatVersion:2},{...sample.workshop,author:'<b>bad</b>'},{...sample.workshop,description:'a'.repeat(401)},{...sample.workshop,tags:['bad tag']},{...sample.workshop,tags:['theme','theme']},{...sample.workshop,minAppVersion:'v1.0.0'},{...sample.workshop,maxAppVersion:'0.9.1'},{...sample.workshop,dependencies:[{id,minVersion:'1.0.0',maxVersion:null}]},{...sample.workshop,dependencies:[...sample.workshop.dependencies,...sample.workshop.dependencies]},{...sample.workshop,dependencies:[{id:'../bad',minVersion:'1.0.0',maxVersion:null}]},{...sample.workshop,dependencies:[{id:dep,minVersion:'2.0.0',maxVersion:'1.0.0'}]},{...sample.workshop,script:'bad'}
 ])check(()=>assert.throws(()=>m.validateModPack({...sample,workshop:invalid})));
 for(const name of ['star-sprout','starlight-friend','soft-sparkle','garden-study']){
  const pack=read(name),future={...pack,workshop:{...w.defaultWorkshopMetadata(pack),minAppVersion:'1.0.0'}},l=m.installModPack(m.emptyModLibrary(),future);
  check(()=>assert.equal(w.activeModEntries(l).length,0));
  check(()=>assert.equal(c.activeCosmetics(l,'form').length,0));check(()=>assert.equal(c.activeCosmetics(l,'accessory').length,0));
  check(()=>assert.equal(b.activeBehaviorPacks(l,'personality').length,0));check(()=>assert.equal(b.activeBehaviorPacks(l,'dialogue').length,0));
  check(()=>assert.equal(media.activeMedia(l,'sound').length,0));check(()=>assert.equal(media.activeMedia(l,'animation').length,0));
  check(()=>assert.equal(study.activeStudyRoom(l,'learning').length,0));check(()=>assert.equal(study.activeStudyRoom(l,'room').length,0));
 }
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'miguru-pack-'));
 try{const out=path.join(tmp,'staging'),run=()=>spawnSync(process.execPath,['tools/prepare-workshop.cjs','examples/workshop-garden.json',out],{encoding:'utf8'});
  check(()=>assert.equal(run().status,0));check(()=>assert.deepEqual(m.parseModPack(fs.readFileSync(path.join(out,'pack.json'),'utf8')),m.validateModPack(sample)));check(()=>assert.equal(JSON.parse(fs.readFileSync(path.join(out,'workshop-info.json'),'utf8')).packId,id));check(()=>assert.notEqual(run().status,0));
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 console.log(count+' workshop metadata, dependency, compatibility, export and staging checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
