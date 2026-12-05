// Local SteamPipe PREVIEW generator. No SDK, credentials, process execution or upload.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {PUBLIC_FILES}=require('../desktop/policy.cjs');
const id=v=>typeof v==='string'&&/^[1-9]\d{0,9}$/.test(v)&&Number(v)<=4294967295;
function validateSteamIds(config){
 if(!config||typeof config!=='object'||Array.isArray(config)||Object.keys(config).sort().join(',')!=='appId,depotId,fullDlcId,officialAddOnIds')throw Error('Expected appId, depotId, fullDlcId and officialAddOnIds');
 if(!Array.isArray(config.officialAddOnIds)||config.officialAddOnIds.length>64)throw Error('Invalid official add-on ID list');
 const ids=[config.appId,config.depotId,config.fullDlcId,...config.officialAddOnIds];
 if(!ids.every(id)||new Set(ids).size!==ids.length||ids.includes('480'))throw Error('Use distinct assigned Steam IDs; Spacewar is not Miguru');
 return {appId:config.appId,depotId:config.depotId,fullDlcId:config.fullDlcId,officialAddOnIds:[...config.officialAddOnIds]};
}
function regular(file){const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink())throw Error('Expected regular file: '+file);return s}
function directory(file){const s=fs.lstatSync(file);if(!s.isDirectory()||s.isSymbolicLink())throw Error('Expected real directory: '+file)}
function safePath(p){if(/["\x00-\x1f\x7f*?]/.test(p))throw Error('Unsafe VDF path');return p.replaceAll('\\','/')}
const appFiles=new Set([...PUBLIC_FILES,'package.json','desktop/main.cjs','desktop/policy.cjs','desktop/preferences.cjs','desktop/preload.cjs','desktop/smoke.cjs'].map(p=>'resources/app/'+p));
function inventory(root){
 directory(root);const files=[];
 function visit(dir,rel=''){
  for(const name of fs.readdirSync(dir).sort()){
   const local=rel?rel+'/'+name:name,absolute=path.join(dir,name),s=fs.lstatSync(absolute);
   if(!/^[A-Za-z0-9_. -]+$/.test(name)||name.startsWith('.')||s.isSymbolicLink())throw Error('Unsafe build entry: '+local);
   if(s.isDirectory()){if(!['locales','resources'].includes(local)&&!local.startsWith('resources/app'))throw Error('Unexpected build directory: '+local);visit(absolute,local);continue}
   if(!s.isFile())throw Error('Non-regular build entry: '+local);
   const allowed=appFiles.has(local)||/^locales\/[A-Za-z0-9_-]+\.pak$/.test(local)||local==='resources/default_app.asar'||/^(Miguru\.exe|LICENSE(?:S\.chromium\.html)?|LICENSE\.electron\.txt|START HERE\.txt|version|chrome_100_percent\.pak|chrome_200_percent\.pak|resources\.pak|icudtl\.dat|snapshot_blob\.bin|v8_context_snapshot\.bin|vk_swiftshader_icd\.json|[A-Za-z0-9_-]+\.dll)$/.test(local);
   if(!allowed)throw Error('Unexpected file in fresh build: '+local);
   files.push({path:local,bytes:s.size,sha256:crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex')});
  }
 }
 visit(root);
 const names=new Set(files.map(f=>f.path));
 for(const required of ['Miguru.exe','resources.pak','icudtl.dat',...appFiles])if(!names.has(required))throw Error('Incomplete portable build: '+required);
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'resources/app/package.json'),'utf8'));
 if(pkg.name!=='miguru'||pkg.main!=='desktop/main.cjs'||!/^1\.0\.0-beta\.[1-9]\d*$/.test(pkg.version))throw Error('Not an expected Miguru beta package');
 return {version:pkg.version,files};
}
function prepareSteamPreview(buildDir,config,target){
 const ids=validateSteamIds(config),root=fs.realpathSync(buildDir),dest=path.resolve(target);
 directory(buildDir);
 if(dest===root||dest.startsWith(root+path.sep))throw Error('Output must be outside build folder');
 const data=inventory(root),contentRoot=safePath(root);
 // Resolve parent to prevent a symlink alias from pointing back inside content.
 const parent=fs.realpathSync(path.dirname(dest)),actual=path.join(parent,path.basename(dest));
 if(actual===root||actual.startsWith(root+path.sep))throw Error('Output must be outside build folder');
 const out=safePath(path.join(actual,'output'));
 const app='"AppBuild"\n{\n "AppID" "'+ids.appId+'"\n "Desc" "Miguru '+data.version+' preview only"\n "Preview" "1"\n "ContentRoot" "'+contentRoot+'"\n "BuildOutput" "'+out+'"\n "Depots"\n {\n  "'+ids.depotId+'" "depot_build_'+ids.depotId+'.vdf"\n }\n}\n';
 // Exact mappings, not a wildcard that could pick up new files after review.
 const depot='"DepotBuild"\n{\n "DepotID" "'+ids.depotId+'"\n'+data.files.map(f=>' "FileMapping"\n {\n  "LocalPath" "'+f.path+'"\n  "DepotPath" "'+(path.posix.dirname(f.path)==='.'?'.':path.posix.dirname(f.path))+'"\n  "Recursive" "0"\n }\n').join('')+'}\n';
 fs.mkdirSync(actual); // never overwrite a prior staging directory
 fs.writeFileSync(path.join(actual,'app_build_'+ids.appId+'.vdf'),app,{flag:'wx'});
 fs.writeFileSync(path.join(actual,'depot_build_'+ids.depotId+'.vdf'),depot,{flag:'wx'});
 fs.writeFileSync(path.join(actual,'inventory.json'),JSON.stringify({format:'miguru-steampipe-preview',version:1,preview:true,ids,...data},null,2)+'\n',{flag:'wx'});
 return {version:data.version,files:data.files.length,preview:true};
}
module.exports={validateSteamIds,prepareSteamPreview};
if(require.main===module){try{const [buildDir,config,target,...rest]=process.argv.slice(2);if(!buildDir||!config||!target||rest.length)throw Error('Usage: node tools/prepare-steam-build.cjs portable-build-directory ids.json new-preview-directory');regular(config);if(fs.statSync(config).size>16384)throw Error('Config too large');console.log(prepareSteamPreview(buildDir,JSON.parse(fs.readFileSync(config,'utf8')),target));console.log('Preview files only. Nothing uploaded. Verify the manifest before any future SteamPipe operation.')}catch(e){console.error(e.message);process.exitCode=1}}
