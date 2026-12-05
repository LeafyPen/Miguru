const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {validateSteamIds,prepareSteamPreview}=require('../tools/prepare-steam-build.cjs');
const {inspectWorkshopFolder}=require('../tools/inspect-workshop-item.cjs');
const {PUBLIC_FILES}=require('../desktop/policy.cjs');
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'miguru-steam-preview-'));
 let count=0;const check=(fn)=>{fn();count++};
 try{
 const ids={appId:'99999991',depotId:'99999992',fullDlcId:'99999993',officialAddOnIds:['99999994']};
 check(()=>assert.deepEqual(validateSteamIds(ids),ids));
 for(const appId of ['','480','0','0001','4294967296','1"','1\n',1,null])check(()=>assert.throws(()=>validateSteamIds({...ids,appId})));
 for(const config of [{...ids,depotId:ids.appId},{...ids,officialAddOnIds:[ids.fullDlcId]},{...ids,officialAddOnIds:'123'},{...ids,secret:'not allowed'},{}])check(()=>assert.throws(()=>validateSteamIds(config)));
 const build=path.join(root,'build'),out=path.join(root,'preview');fs.mkdirSync(build);
 function write(rel,content='fixture'){const p=path.join(build,rel);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,content)}
 for(const p of PUBLIC_FILES)write('resources/app/'+p);
 for(const p of ['main','policy','preferences','preload','smoke'])write('resources/app/desktop/'+p+'.cjs');
 write('resources/app/package.json',JSON.stringify({name:'miguru',version:'1.0.0-beta.5',main:'desktop/main.cjs'}));write('Miguru.exe');write('resources.pak');write('icudtl.dat');write('locales/en-US.pak');
 const x=prepareSteamPreview(build,ids,out);
 check(()=>assert.equal(x.preview,true));check(()=>assert.equal(x.version,'1.0.0-beta.5'));
 const app=fs.readFileSync(path.join(out,'app_build_'+ids.appId+'.vdf'),'utf8'),depot=fs.readFileSync(path.join(out,'depot_build_'+ids.depotId+'.vdf'),'utf8'),inv=JSON.parse(fs.readFileSync(path.join(out,'inventory.json'),'utf8'));
 check(()=>assert.match(app,/"Preview" "1"/));check(()=>assert.doesNotMatch(app,/SetLive|Password|Login/));check(()=>assert.doesNotMatch(depot,/"LocalPath" "\*"/));check(()=>assert.match(depot,/"LocalPath" "resources\/app\/app.js"/));check(()=>assert.equal(inv.files.length,x.files));
 check(()=>assert.equal(inv.files.find(f=>f.path==='Miguru.exe').sha256,crypto.createHash('sha256').update('fixture').digest('hex')));
 check(()=>assert.throws(()=>prepareSteamPreview(build,ids,out)));check(()=>assert.throws(()=>prepareSteamPreview(build,ids,path.join(build,'new'))));
 write('resources/app/secret.json');check(()=>assert.throws(()=>prepareSteamPreview(build,ids,path.join(root,'bad')),/Unexpected file/));fs.unlinkSync(path.join(build,'resources/app/secret.json'));
 write('save.json');check(()=>assert.throws(()=>prepareSteamPreview(build,ids,path.join(root,'bad')),/Unexpected file/));fs.unlinkSync(path.join(build,'save.json'));
 fs.unlinkSync(path.join(build,'Miguru.exe'));check(()=>assert.throws(()=>prepareSteamPreview(build,ids,path.join(root,'bad')),/Incomplete/));
 const item=path.join(root,'item');fs.mkdirSync(item);const source=fs.readFileSync('examples/workshop-garden.json','utf8');fs.writeFileSync(path.join(item,'pack.json'),source);
 const valid=await inspectWorkshopFolder(item);check(()=>assert.equal(valid.id,'miguru.workshop-garden'));
 fs.writeFileSync(path.join(item,'workshop-info.json'),'{"full":"verified-owned","officialAddon":"verified-owned"}');const ignored=await inspectWorkshopFolder(item);check(()=>assert.deepEqual(valid,ignored));
 fs.writeFileSync(path.join(item,'run.js'),'bad');await assert.rejects(inspectWorkshopFolder(item),/Only pack.json/);count++;fs.unlinkSync(path.join(item,'run.js'));
 fs.writeFileSync(path.join(item,'pack.json'),'{"script":"bad"}');await assert.rejects(inspectWorkshopFolder(item));count++;
 fs.writeFileSync(path.join(item,'pack.json'),Buffer.alloc(524289));await assert.rejects(inspectWorkshopFolder(item),/Invalid item file/);count++;
 if(process.platform!=='win32'){fs.unlinkSync(path.join(item,'pack.json'));fs.symlinkSync(path.resolve('examples/workshop-garden.json'),path.join(item,'pack.json'));await assert.rejects(inspectWorkshopFolder(item),/Invalid item file/);count++}
 console.log(count+' Steam preview staging and Workshop inspection checks passed; no Steam calls');
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
