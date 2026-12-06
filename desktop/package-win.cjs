// Portable unsigned Windows x64 folder; installer built separately.
const fs=require('node:fs');const path=require('node:path');
const {PUBLIC_FILES}=require('./policy.cjs');
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Build on Windows x64');
const root=path.resolve(__dirname,'..'),dest=path.join(root,'dist','Miguru-win-x64');
fs.rmSync(dest,{recursive:true,force:true});
fs.cpSync(path.join(root,'node_modules','electron','dist'),dest,{recursive:true});
fs.renameSync(path.join(dest,'electron.exe'),path.join(dest,'Miguru.exe'));
const target=path.join(dest,'resources','app');fs.mkdirSync(target,{recursive:true});
const pkg={name:'miguru',productName:'Miguru',version:'1.0.0-beta.6',main:'desktop/main.cjs'};
fs.writeFileSync(path.join(target,'package.json'),JSON.stringify(pkg,null,2));
for(const name of [...PUBLIC_FILES,'desktop/main.cjs','desktop/policy.cjs','desktop/preferences.cjs','desktop/preload.cjs','desktop/smoke.cjs']){const out=path.join(target,name);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(path.join(root,name),out)}
fs.writeFileSync(path.join(dest,'START HERE.txt'),'Miguru Desktop Beta 6 candidate\r\nExtract the entire folder, then open Miguru.exe.\r\nUnsigned beta; Windows may show a security warning.\r\nFloat opens your preferred compact layout. Use the title-bar layout button for Tiny icon, Mini panel, Portrait, Horizontal and Dashboard. Click the icon to expand, drag to reposition, or collapse from compact. Drag the title strip in other modes.\r\nUse Open to return to the full app; use the tray to show a hidden window.\r\nYour browser save can be transferred via Settings > Save data > Export/Import.\r\nThis version has local saves only; no Steam or mobile sync yet.\r\n');
console.log('Built '+dest);
