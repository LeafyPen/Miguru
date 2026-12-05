const fs=require('node:fs');const path=require('node:path');
const SIZES=Object.freeze({full:{width:900,height:650},compact:{width:360,height:420},horizontal:{width:420,height:250},tiny:{width:180,height:250},icon:{width:80,height:80}});
const MODES=Object.keys(SIZES);
function cleanBounds(b){return b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>0&&b.height>0?Object.fromEntries(['x','y','width','height'].map(k=>[k,Math.round(b[k])])):null}
function normalizePrefs(raw={}){const legacy=raw?.version!==2;const mode=MODES.includes(raw?.mode)?raw.mode:'full';const full=cleanBounds(raw?.full);return {version:2,mode,pinned:raw?.pinned!==false,closeToTray:raw?.closeToTray===true,transparent:raw?.transparent!==false,preferredCompact:raw?.preferredCompact==='horizontal'?'horizontal':'compact',scale:[75,85,100,115,125,150].includes(raw?.scale)?raw.scale:100,full:legacy&&full?{...full,...SIZES.full}:full,compact:cleanBounds(raw?.compact),horizontal:cleanBounds(raw?.horizontal),tiny:cleanBounds(raw?.tiny),icon:cleanBounds(raw?.icon)}}
function clampBounds(saved,area,mode,scale=100){
 const size=SIZES[mode]||SIZES.full,b=cleanBounds(saved),floating=mode!=='full',factor=scale/100;
 const width=Math.min(area.width,floating?Math.round(size.width*factor):Math.max(540,Math.min(1800,b?.width||size.width)));
 const height=Math.min(area.height,floating?Math.round(size.height*factor):Math.max(480,Math.min(1400,b?.height||size.height)));
 const x=Math.max(area.x,Math.min(area.x+area.width-width,b?.x??area.x+area.width-width-24));
 const y=Math.max(area.y,Math.min(area.y+area.height-height,b?.y??area.y+area.height-height-24));
 return {x,y,width,height};
}
// Drag coordinates are native screen DIPs, not renderer CSS pixels.
function iconDragTarget(origin,start,cursor,area,threshold=5){
 const dx=cursor.x-start.x,dy=cursor.y-start.y;
 if(Math.hypot(dx,dy)<threshold)return null;
 return {x:Math.max(area.x,Math.min(area.x+area.width-origin.width,origin.x+dx)),y:Math.max(area.y,Math.min(area.y+area.height-origin.height,origin.y+dy))};
}
function preferenceStore(file){return {read(){try{return normalizePrefs(JSON.parse(fs.readFileSync(file,'utf8')))}catch{return normalizePrefs()}},write(prefs){try{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(normalizePrefs(prefs),null,2));fs.renameSync(file+'.tmp',file);return true}catch{return false}}}}
module.exports={SIZES,MODES,normalizePrefs,clampBounds,iconDragTarget,preferenceStore};
