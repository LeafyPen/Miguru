// Verify every static local ES module dependency and HTML asset URL in the app shell.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const shell=fs.readFileSync('sw.js','utf8').match(/const SHELL=\[([^\]]+)\];/);assert.ok(shell,'Service worker shell manifest');
const cached=new Set([...shell[1].matchAll(/'([^']+)'/g)].map(m=>m[1]));
const clean=url=>url.split('?')[0],seen=new Set();
function visit(url,from='entry'){
 assert.ok(cached.has(url),from+' references uncached '+url);
 if(seen.has(url))return;seen.add(url);
 assert.ok(fs.existsSync(clean(url)),'Missing cached file '+url);
 if(!url.includes('.js'))return;
 const source=fs.readFileSync(clean(url),'utf8');
 for(const m of source.matchAll(/(?:from\s*|import\s*)['"](\.\/[^'"]+)['"]/g)){
  const resolved=path.posix.normalize(path.posix.join(path.posix.dirname(clean(url)),m[1]));
  visit(resolved,url);
 }
}
const html=fs.readFileSync('index.html','utf8');
for(const m of html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g))visit(m[1],'index.html');
for(const url of cached)visit(url,'SHELL');
console.log('Verified '+seen.size+' offline shell URLs and transitive module dependencies');
