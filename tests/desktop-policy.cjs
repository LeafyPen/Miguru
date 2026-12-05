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
assert.deepEqual(clampBounds({x:9999,y:-500,width:300,height:300},{x:0,y:0,width:1280,height:720},'compact'),{x:920,y:0,width:360,height:420});
assert.deepEqual(clampBounds({x:-1900,y:10,width:520,height:840},{x:-1920,y:0,width:1920,height:1080},'full'),{x:-1900,y:10,width:540,height:840});
assert.deepEqual(clampBounds(null,{x:0,y:0,width:280,height:350},'compact'),{x:0,y:0,width:280,height:350});
console.log('Desktop preferences and monitor-clamping checks passed');

const migrated=normalizePrefs({mode:'compact',full:{x:30,y:40,width:520,height:840},compact:{x:10,y:20,width:320,height:370},pinned:false});
assert.equal(migrated.version,2);assert.equal(migrated.preferredCompact,'compact');assert.equal(migrated.pinned,false);assert.deepEqual(migrated.full,{x:30,y:40,width:900,height:650});assert.equal(migrated.compact.x,10);
assert.deepEqual(clampBounds(null,{x:0,y:0,width:1920,height:1080},'tiny'),{x:1716,y:806,width:180,height:250});
assert.deepEqual(clampBounds({x:100,y:100,width:420,height:250},{x:0,y:0,width:1920,height:1080},'horizontal',150),{x:100,y:100,width:630,height:375});
assert.equal(normalizePrefs({version:2,mode:'horizontal',scale:999,preferredCompact:'horizontal'}).scale,100);
assert.equal(normalizePrefs({version:2,mode:'tiny',transparent:false}).transparent,false);
console.log('Four-mode layout migration and scaling checks passed');
