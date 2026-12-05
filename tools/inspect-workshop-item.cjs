// Validate a staged Workshop item locally. No subscriptions, activation or writes.
const fs=require('node:fs'),path=require('node:path');
async function inspectWorkshopFolder(folder){
 const root=fs.lstatSync(folder);
 if(!root.isDirectory()||root.isSymbolicLink())throw Error('Expected a real Workshop item directory');
 const names=fs.readdirSync(folder);
 if(!names.includes('pack.json')||names.some(n=>!['pack.json','workshop-info.json'].includes(n)))throw Error('Only pack.json and optional workshop-info.json are accepted');
 for(const name of names){const file=fs.lstatSync(path.join(folder,name));if(!file.isFile()||file.isSymbolicLink()||file.size>(name==='pack.json'?524288:16384))throw Error('Invalid item file: '+name)}
 const m=await import('../theme-mods.js');
 const pack=m.parseModPack(fs.readFileSync(path.join(folder,'pack.json'),'utf8'));
 // Sidecar metadata is advisory, not ownership or origin proof. Validate from the pack.
 return {id:pack.manifest.id,version:pack.manifest.version,name:pack.name,content:pack.manifest.content,workshop:pack.workshop||null};
}
module.exports={inspectWorkshopFolder};
if(require.main===module){const [folder,...rest]=process.argv.slice(2);if(!folder||rest.length){console.error('Usage: node tools/inspect-workshop-item.cjs item-directory');process.exitCode=1}else inspectWorkshopFolder(folder).then(result=>console.log(JSON.stringify(result,null,2))).catch(e=>{console.error(e.message);process.exitCode=1})}
