const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const {EN_UI_MESSAGES,createUiTranslator}=await import('../localization.js');
 const {JA_UI_DRAFT}=await import('../locales/ja-draft.js');
 const html=fs.readFileSync('index.html','utf8'),app=['app.js','listening-ui.js','conversation-ui.js','learning-path-ui.js','notebook.js','personal-notebook.js','kanji-notebook.js','grammar-notebook.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
 const bound=[...html.matchAll(/\bdata-i18n(?:-aria-label|-title|-placeholder)?="([^"]+)"/g)].map(m=>m[1]);
 const calls=[...app.matchAll(/\b(?:uiText|t|translate)\(([^;\n]*?)(?:,\{|\))/g)].flatMap(m=>[...m[1].matchAll(/'([a-z][a-zA-Z0-9-]*(?:\.[a-zA-Z0-9-]+)+)'/g)].map(k=>k[1]));
 for(const key of new Set([...bound,...calls]))assert.ok(Object.hasOwn(EN_UI_MESSAGES,key),'Unknown UI key: '+key);
 assert.deepEqual(Object.keys(JA_UI_DRAFT).sort(),Object.keys(EN_UI_MESSAGES).sort());
 for(const match of html.matchAll(/<([a-z]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g))assert.ok(!/<[a-z]/i.test(match[3]),'Non-leaf translation binding: '+match[2]);
 const ja=createUiTranslator('ja',JA_UI_DRAFT);assert.equal(ja.t('stats.answerCounts',{right:8,wrong:2}),'正解8・不正解2・未完了の通常のクイズに記録された回答も含みます。');
 const {PERSONALITIES,TRAIT_INFO}=await import('../personality.js');
 for(const p of PERSONALITIES){const k='personality.preset.'+p.id.slice(5);assert.equal(EN_UI_MESSAGES[k+'.name'],p.name);assert.equal(EN_UI_MESSAGES[k+'.description'],p.description)}
 for(const [id,v] of Object.entries(TRAIT_INFO)){assert.equal(EN_UI_MESSAGES['personality.trait.'+id+'.label'],v.label);assert.equal(EN_UI_MESSAGES['personality.trait.'+id+'.description'],v.description)}
 console.log('Localization audit: '+new Set(bound).size+' static keys, '+new Set(calls).size+' detected dynamic keys; '+Object.keys(EN_UI_MESSAGES).length+' registered. Unmarked prose and dynamic expressions still need review.');
})().catch(e=>{console.error(e);process.exitCode=1});
