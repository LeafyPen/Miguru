const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const {PUBLIC_FILES,resolveAsset,isAppPage,isExternalAsk}=require('../desktop/policy.cjs');
const root=path.resolve(__dirname,'..');
for(const file of PUBLIC_FILES){assert.ok(fs.existsSync(path.join(root,file)),file);assert.equal(resolveAsset('miguru://app/'+file+'?v=099',root),path.join(root,file))}
for(const url of ['file:///C:/Windows/system.ini','https://app/app.js','miguru://evil/app.js','miguru://app/desktop/main.cjs','miguru://app/package.json','miguru://app/%2e%2e/%2e%2e/secret','miguru://app/assets%5c..%5cpackage.json','miguru://user@app/app.js'])assert.equal(resolveAsset(url,root),null,url);
assert.ok(isAppPage('miguru://app/index.html?test=1'));assert.ok(!isAppPage('https://chatgpt.com/'));assert.ok(!isAppPage('miguru://app/app.js'));
assert.ok(isExternalAsk('https://chatgpt.com/?q=Japanese'));for(const url of ['http://chatgpt.com/','https://chatgpt.com.evil.test/','https://chatgpt.com@evil.test/','https://chatgpt.com/other','file:///tmp/test'])assert.ok(!isExternalAsk(url),url);
console.log('Desktop resource and external-navigation policy checks passed');

const {normalizePrefs,clampBounds}=require('../desktop/preferences.cjs');
assert.equal(normalizePrefs({mode:'bad',pinned:false,closeToTray:true}).mode,'full');
assert.equal(normalizePrefs({mode:'compact',full:{x:NaN,y:0,width:500,height:600}}).full,null);
assert.deepEqual(clampBounds({x:9999,y:-500,width:300,height:300},{x:0,y:0,width:1280,height:720},'compact'),{x:960,y:0,width:320,height:370});
assert.deepEqual(clampBounds({x:-1900,y:10,width:520,height:840},{x:-1920,y:0,width:1920,height:1080},'full'),{x:-1900,y:10,width:520,height:840});
assert.deepEqual(clampBounds(null,{x:0,y:0,width:280,height:350},'compact'),{x:0,y:0,width:280,height:350});
console.log('Desktop preferences and monitor-clamping checks passed');
