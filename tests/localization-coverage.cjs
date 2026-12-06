// Development-only inventory. Candidates include intentional English, placeholders,
// names and content. This is not a percentage of translation completeness.
const fs=require('node:fs'),assert=require('node:assert/strict');
const modules=["app.js","notebook.js","personal-notebook.js","kanji-notebook.js","grammar-notebook.js","conversation-ui.js","listening-ui.js","learning-path-ui.js","pwa.js"];
const scanStatic=html=>{
 const hits=[];
 const pattern=/<(button|summary|h[1-6]|p|small|strong|label|legend|option|span|a)\b([^>]*)>([^<>]+)<\/\1>/gi;
 for(const m of html.matchAll(pattern)){
  const [,tag,attrs,body]=m;
  if(/\bdata-i18n=|\blang\s*=\s*["']ja\b/i.test(attrs))continue;
  const value=body.replace(/&(?:amp|nbsp|quot|apos|lt|gt);/g,' ').replace(/\s+/g,' ').trim();
  if(!/[A-Za-z]{2,}/.test(value))continue;
  hits.push({tag,id:attrs.match(/\bid="([^"]+)"/)?.[1]||'',text:value});
 }
 return hits;
};
const scanDynamic=source=>{
 const hits=[];
 // A conservative literal-assignment scan; not a parser or coverage guarantee.
 for(const m of source.matchAll(/\b(?:textContent|placeholder|title)\s*=\s*(['"])((?:\\.|(?!\1)[^\\\r\n])*?)\1/g)){
  const value=m[2];
  if(!/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(value))continue;
  hits.push({line:source.slice(0,m.index).split('\n').length,text:value});
 }
 return hits;
};
(async()=>{
 const {EN_UI_MESSAGES}=await import('../localization.js');
 const {JA_UI_DRAFT}=await import('../locales/ja-draft.js');
 const {EDUCATIONAL_EXPLANATION_SOURCE}=await import('../explanation-runtime.js');
 const {createLocaleRuntime}=await import('../locale-runtime.js');
 const html=fs.readFileSync('index.html','utf8');
 const uiKeys=Object.keys(EN_UI_MESSAGES);
 assert.deepEqual(Object.keys(JA_UI_DRAFT).sort(),uiKeys.sort());
 assert.equal(createLocaleRuntime({interface:'ja',explanations:'ja'}).effective.interface,'en');
 const domains={};
 for(const [id,fields] of Object.entries(EDUCATIONAL_EXPLANATION_SOURCE)){
  const name=id.split(':')[0];const d=domains[name]??={records:0,fields:0};d.records++;d.fields+=Object.keys(fields).length;
 }
 const report={registeredUiKeys:uiKeys.length,japaneseDraftKeys:Object.keys(JA_UI_DRAFT).length,
  educationalSourceDomains:domains,staticCandidates:scanStatic(html),dynamicCandidates:Object.fromEntries(modules.map(p=>[p,scanDynamic(fs.readFileSync(p,'utf8'))]))};
 assert.ok(report.staticCandidates.length>0,'Review scan finds remaining candidate text');
 assert.ok(report.dynamicCandidates['app.js'].length>0);
 assert.ok(Object.keys(domains).length>=7);
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
