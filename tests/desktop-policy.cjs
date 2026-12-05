const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const {PUBLIC_FILES,resolveAsset,isAppPage,isExternalAsk}=require('../desktop/policy.cjs');
const root=path.resolve(__dirname,'..');
for(const file of PUBLIC_FILES){assert.ok(fs.existsSync(path.join(root,file)),file);assert.equal(resolveAsset('miguru://app/'+file+'?v=099',root),path.join(root,file))}
for(const url of ['file:///C:/Windows/system.ini','https://app/app.js','miguru://evil/app.js','miguru://app/desktop/main.cjs','miguru://app/package.json','miguru://app/%2e%2e/%2e%2e/secret','miguru://app/assets%5c..%5cpackage.json','miguru://user@app/app.js'])assert.equal(resolveAsset(url,root),null,url);
assert.ok(isAppPage('miguru://app/index.html?test=1'));assert.ok(!isAppPage('https://chatgpt.com/'));assert.ok(!isAppPage('miguru://app/app.js'));
assert.ok(isExternalAsk('https://chatgpt.com/?q=Japanese'));for(const url of ['http://chatgpt.com/','https://chatgpt.com.evil.test/','https://chatgpt.com@evil.test/','https://chatgpt.com/other','file:///tmp/test'])assert.ok(!isExternalAsk(url),url);
console.log('Desktop resource and external-navigation policy checks passed');
