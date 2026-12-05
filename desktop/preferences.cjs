const fs=require('node:fs');const path=require('node:path');
const SIZES={full:{width:520,height:840},compact:{width:320,height:370}};
function cleanBounds(b){return b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>0&&b.height>0?Object.fromEntries(['x','y','width','height'].map(k=>[k,Math.round(b[k])])):null}
function normalizePrefs(raw={}){return {mode:raw?.mode==='compact'?'compact':'full',pinned:raw?.pinned!==false,closeToTray:raw?.closeToTray===true,full:cleanBounds(raw?.full),compact:cleanBounds(raw?.compact)}}
function clampBounds(saved,area,mode){
 const size=SIZES[mode],b=cleanBounds(saved),compact=mode==='compact';
 const width=Math.min(area.width,compact?size.width:Math.max(340,Math.min(1600,b?.width||size.width)));
 const height=Math.min(area.height,compact?size.height:Math.max(480,Math.min(1400,b?.height||size.height)));
 const x=Math.max(area.x,Math.min(area.x+area.width-width,b?.x??area.x+area.width-width-24));
 const y=Math.max(area.y,Math.min(area.y+area.height-height,b?.y??area.y+area.height-height-24));
 return {x,y,width,height};
}
function preferenceStore(file){return {read(){try{return normalizePrefs(JSON.parse(fs.readFileSync(file,'utf8')))}catch{return normalizePrefs()}},write(prefs){try{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(normalizePrefs(prefs),null,2));fs.renameSync(file+'.tmp',file);return true}catch{return false}}}}
module.exports={SIZES,normalizePrefs,clampBounds,preferenceStore};
