const assert=require('node:assert/strict');
(async()=>{
 const {EN_UI_MESSAGES,createUiTranslator,validateUiMessages,applyUiTranslations}=await import('../localization.js');
 const en=createUiTranslator();assert.equal(en.t('study.questions',{count:5}),'Up to 5 questions');
 const ja=createUiTranslator('ja',{'home.settings':'設定','study.questions':'最大{count}問'});
 assert.deepEqual(ja.format('home.settings'),{text:'設定',lang:'ja'});assert.deepEqual(ja.format('home.profile'),{text:'Profile',lang:'en'});
 assert.equal(ja.t('study.questions',{count:8}),'最大8問');assert.throws(()=>ja.t('study.questions'));assert.throws(()=>ja.t('constructor'));
 for(const value of [null,[],{'bad.key':'hi'},{'home.settings':''},{'study.questions':'no parameter'},{'home.settings':'{bad}'}])assert.throws(()=>validateUiMessages(value));
 const raw=createUiTranslator('ja',{'home.settings':'<img src=x onerror=alert(1)>'});
 const node={children:[],textContent:'',attrs:{'data-i18n':'home.settings'},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}};
 const root={querySelectorAll(sel){return sel==='[data-i18n]'?[node]:[]}};
 applyUiTranslations(root,raw);assert.equal(node.textContent,'<img src=x onerror=alert(1)>');assert.equal(node.attrs.lang,'ja');node.children.push({});assert.throws(()=>applyUiTranslations(root,raw));
 assert.equal(en.t('shop.title',{name:'ミグル'}),'ミグル’s shop');assert.ok(Object.keys(EN_UI_MESSAGES).length>=100);assert.ok(Object.isFrozen(EN_UI_MESSAGES));console.log('Localization: '+Object.keys(EN_UI_MESSAGES).length+' English keys; fallback, interpolation, validation and text-only binding passed');
})().catch(e=>{console.error(e);process.exitCode=1});
