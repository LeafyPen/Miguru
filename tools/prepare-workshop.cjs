// Local staging only. Never uploads or calls Steam; output directory must not exist.
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const [source,target,...extra]=process.argv.slice(2);
 if(!source||!target||extra.length)throw Error('Usage: node tools/prepare-workshop.cjs input.json new-output-directory');
 const m=await import('../theme-mods.js'),stat=fs.statSync(source);
 if(!stat.isFile()||stat.size>m.MOD_LIMITS.fileBytes)throw Error('Input must be a JSON file no larger than 512 KiB');
 const json=m.exportModPackage(m.parseModPack(fs.readFileSync(source,'utf8'))),pack=JSON.parse(json),meta=pack.workshop;
 const info={format:'miguru-workshop-staging',formatVersion:1,packId:pack.manifest.id,packVersion:pack.manifest.version,title:pack.name,...meta,contentFile:'pack.json'};
 // Exclusive directory creation prevents overwriting existing user files.
 fs.mkdirSync(target);
 try{fs.writeFileSync(path.join(target,'pack.json'),json,{flag:'wx'});fs.writeFileSync(path.join(target,'workshop-info.json'),JSON.stringify(info,null,2)+'\n',{flag:'wx'})}catch(e){throw Error('Staging incomplete; inspect new directory: '+e.message)}
 console.log('Validated local staging folder created. No Steam upload performed.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
