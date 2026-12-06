const assert=require('node:assert/strict');
async function runDesktopSmoke(win){
 const wc=win.webContents;const {screen}=require('electron');const fs=require('node:fs'),path=require('node:path');
 const run=async source=>{try{return await wc.executeJavaScript(source,true)}catch(e){throw new Error('Renderer test failed: '+source.slice(0,240),{cause:e})}};
 async function ready(){
  for(let i=0;i<60;i++){if(await run("document.querySelectorAll('#appearanceChoices button').length>=3&&!!document.body.dataset.desktopMode&&document.querySelectorAll('#themeChoices button').length>=9"))return;await new Promise(r=>setTimeout(r,100))}
  throw Error('Renderer startup did not complete');
 }
 await ready();
 assert.equal(await run("typeof require"),'undefined','Node integration disabled');
 assert.equal(await run("typeof process"),'undefined','Node process not exposed');
 assert.equal(await run("typeof miguruDesktop.getState"),'function','Restricted desktop bridge exposed');
 assert.equal(await run("typeof miguruDesktop.invoke"),'undefined','No arbitrary IPC exposed');
 assert.ok(await run("document.querySelector('#petArt').complete&&document.querySelector('#petArt').naturalWidth>0"),'Bundled art loaded');
 assert.equal(await run("document.querySelector('#ownerName').value"),'Riku');
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.balance"),1000);
 await run("document.querySelector('#settings').click();document.querySelectorAll('#appearanceChoices button')[1].click();document.querySelector('#settingsClose').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).appearance"),'cat');
 await run("document.querySelector('#shopOpen').click();document.querySelector('#shopItems [data-item=chest] button').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal.opened"),false);
 await win.loadURL(wc.getURL());await ready();
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).appearance"),'cat');
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.balance"),940);
 await run("document.querySelector('#shopOpen').click();document.querySelector('#chestOpen').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal.opened"),false,'Early click must not open paid chest');
 for(let i=0;i<60;i++){if(await run("!document.querySelector('#chestOpen').disabled"))break;await new Promise(r=>setTimeout(r,50))}
 assert.equal(await run("document.querySelector('#chestOpen').disabled"),false,'Chest arms after separate gesture');
 await run("document.querySelector('#chestOpen').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal.opened"),true);
 for(let i=0;i<60;i++){if(await run("!document.querySelector('#revealDetails').hidden"))break;await new Promise(r=>setTimeout(r,50))}
 assert.equal(await run("document.querySelector('#revealDetails').hidden"),false,'Reveal completed');
 await run("document.querySelector('#revealContinue').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal"),null);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length"),1);
 assert.equal(await run("fetch('miguru://app/desktop/main.cjs').then(r=>r.status)"),404);
 assert.equal(await run("fetch('miguru://app/package.json').then(r=>r.status)"),404);
 assert.equal(await run("fetch('miguru://app/app.js?v=0938').then(r=>r.status)"),200);
 assert.equal(await run("fetch('miguru://app/desktop/preload.cjs').then(r=>r.status)"),404);
 await run("document.querySelector('#shopClose').click()");
 const fullBounds=win.getBounds();
 async function waitViewport(){
  let details;
  for(let i=0;i<60;i++){
   const [width,height]=win.getContentSize(),zoom=wc.getZoomFactor();
   const viewport=await run("({width:innerWidth,height:innerHeight})");
   details={width,height,zoom,viewport};
   if(Math.abs(viewport.width-width/zoom)<=2&&Math.abs(viewport.height-height/zoom)<=2){
    await new Promise(r=>setTimeout(r,80));
    const again=await run("({width:innerWidth,height:innerHeight})");
    if(again.width===viewport.width&&again.height===viewport.height)return;
   }
   await new Promise(r=>setTimeout(r,80));
  }
  throw Error('Renderer viewport did not settle: '+JSON.stringify(details));
 }
 async function waitMode(mode){for(let i=0;i<60;i++){if(await run("document.querySelector('#homeLayout').dataset.desktopMode")==mode){await waitViewport();return}await new Promise(r=>setTimeout(r,100))}throw Error('Mode did not change: '+mode)}
 await run("document.querySelector('#desktopFloat').click()");await waitMode('compact');
 assert.equal(win.isAlwaysOnTop(),true,'Floating defaults pinned');
 assert.equal(win.isResizable(),false);
 assert.equal(await run("getComputedStyle(document.body).backgroundColor"),'rgba(0, 0, 0, 0)');
 assert.equal(await run("getComputedStyle(document.querySelector('#stats')).display"),'grid');
 assert.equal(await run("getComputedStyle(document.querySelector('#desktopCompactTools')).display"),'flex');
 const compactBounds=win.getBounds();
 assert.ok(compactBounds.width<=360&&compactBounds.height<=420);
 const before=await run("JSON.parse(localStorage.getItem('miguru-v1')).affection");
 await run("document.querySelector('#pet').click()");
 assert.ok(await run("JSON.parse(localStorage.getItem('miguru-v1')).affection")>before);
 await run("miguruDesktop.setPinned(false)");assert.equal(win.isAlwaysOnTop(),false);
 await run("miguruDesktop.setPinned(true)");assert.equal(win.isAlwaysOnTop(),true);
 const area=screen.getDisplayMatching(win.getBounds()).workArea;
 win.setPosition(area.x+10,area.y+10);await new Promise(r=>setTimeout(r,450));
 await run("document.querySelector('#desktopExpand').click()");await waitMode('full');
 assert.equal(win.isAlwaysOnTop(),false);assert.equal(win.getBounds().width,fullBounds.width);
 await run("document.querySelector('#desktopFloat').click()");await waitMode('compact');
 assert.equal(win.getBounds().x,area.x+10);assert.equal(win.getBounds().y,area.y+10);
 await run("document.querySelector('#desktopStudy').click()");await waitMode('full');
 for(let i=0;i<50;i++){if(await run("!document.querySelector('#quizCard').hidden"))break;await new Promise(r=>setTimeout(r,50))}
 assert.equal(await run("document.querySelector('#quizCard').hidden"),false);
 await run("document.querySelector('#desktopFloat').click()");assert.equal((await run("miguruDesktop.getState()")).mode,'full','Active quiz blocks floating');
 await run("document.querySelector('#endPractice').click()");
 await run("document.querySelector('#desktopFloat').click()");await waitMode('compact');
 const prefs=JSON.parse(fs.readFileSync(path.join(require('electron').app.getPath('userData'),'desktop-preferences.json'),'utf8'));
 assert.equal(prefs.mode,'compact');assert.equal(prefs.pinned,true);
 await win.loadURL(wc.getURL());await ready();await waitMode('compact');
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length"),1);
 await run("document.querySelector('#desktopExpand').click()");await waitMode('full');
 await run("document.querySelector('#focusOpen').click();document.querySelector('#focusQuiet').click();document.querySelector('#focusClose').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).focus.active.kind"),'quiet');
 await run("document.querySelector('#desktopFloat').click()");await waitMode('compact');
 assert.equal(await run("document.querySelector('#focusMiniTime').textContent"),'∞');
 await run("document.querySelector('#focusMiniOpen').click()");await waitMode('full');
 for(let i=0;i<50;i++){if(await run("document.querySelector('#focusDialog').open"))break;await new Promise(r=>setTimeout(r,50))}
 assert.equal(await run("document.querySelector('#focusDialog').open"),true);
 await run("document.querySelector('#focusEnd').click();document.querySelector('#focusClose').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).focus.active"),null);

 // Profile, personality and theme integration in the same native save.
 await run("document.querySelector('#settings').click();document.querySelector('#feedbackPanel').open=true;document.querySelector('#feedbackDescription').value='Native QA';document.querySelector('#feedbackDescription').dispatchEvent(new Event('input'))");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-feedback-draft-v1')).feedbackDescription"),'Native QA');
 await run("document.querySelector('#feedbackClear').click();document.querySelector('#settingsClose').click()");
 const original=await run("JSON.parse(localStorage.getItem('miguru-v1')).profile");
 await run("document.querySelector('#profileOpen').click();document.querySelector('#profileEdit').click();document.querySelector('#profileName').value='Hoshi';document.querySelector('#profilePersonality').value='core:genki';document.querySelector('#profilePersonality').dispatchEvent(new Event('change'));document.querySelector('#profileSave').click()");
 assert.equal(await run("document.querySelector('#desktopName').textContent"),'Hoshi');
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).profile.id"),original.id);
 await run("document.querySelector('#settings').click();document.querySelector('[data-palette=\"core:night-sky\"]').click();document.querySelector('[data-style=\"cozy\"]').click();document.querySelector('#settingsClose').click()");
 assert.equal(await run("document.documentElement.dataset.theme"),'core:night-sky');
 assert.equal(await run("document.documentElement.dataset.uiStyle"),'cozy');
 await run("document.querySelector('#focusOpen').click();document.querySelector('#focusQuiet').click();document.querySelector('#focusClose').click()");
 async function choose(id,mode){await run("document.querySelector('#desktopModeMenu').click();document.querySelector('#"+id+"').click()");await waitMode(mode)}
 async function fit(mode){
  await waitViewport();
  const result=await run("(()=>{const a=document.querySelector('#desktopCompactTools').getBoundingClientRect();const care=document.querySelector('#stats');const c=care.getBoundingClientRect();return {width:document.documentElement.scrollWidth,viewport:innerWidth,bottom:Math.max(a.bottom,getComputedStyle(care).display==='none'?0:c.bottom),height:innerHeight}})()");
  assert.ok(result.width<=result.viewport+1,mode+' horizontal overflow '+JSON.stringify(result));assert.ok(result.bottom<=result.height+1,mode+' controls clipped '+JSON.stringify(result));
 }
 for(const [id,mode,w,h] of [['desktopTiny','tiny',180,250],['desktopPortrait','compact',360,420],['desktopHorizontal','horizontal',420,250]]){
  await choose(id,mode);assert.equal(win.isAlwaysOnTop(),true);assert.equal(win.isResizable(),false);
  const bounds=win.getBounds();console.log('Mode geometry',mode,JSON.stringify(bounds),'zoom',wc.getZoomFactor(),'minimum',JSON.stringify(win.getMinimumSize()));assert.ok(bounds.width<=w&&bounds.height<=h,mode+' exceeds requested '+w+'x'+h+': '+JSON.stringify(bounds));
  assert.equal(await run("document.querySelector('#focusMiniTime').textContent"),'∞');
  assert.equal(await run("document.querySelector('#desktopName').textContent"),'Hoshi');
  await fit(mode);
 }
 await run("miguruDesktop.setTransparent(false)");assert.notEqual(await run("getComputedStyle(document.body).backgroundColor"),'rgba(0, 0, 0, 0)');
 await run("miguruDesktop.setTransparent(true)");assert.equal(await run("getComputedStyle(document.body).backgroundColor"),'rgba(0, 0, 0, 0)');
 await run("miguruDesktop.setScale(125)");await waitViewport();assert.ok(win.getBounds().width<=525);await fit('scaled horizontal');
 await run("miguruDesktop.setScale(100)");await waitViewport();
 await win.loadURL(wc.getURL());await ready();await waitMode('horizontal');
 assert.equal(await run("document.documentElement.dataset.theme"),'core:night-sky');
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).profile.name"),'Hoshi');
 assert.equal(await run("document.querySelector('#focusMiniTime').textContent"),'∞');
 await run("document.querySelector('#desktopExpand').click()");await waitMode('full');
 assert.equal(await run("document.querySelector('#desktopSidebar').hidden"),false);
 await run("document.querySelector('#focusOpen').click();document.querySelector('#focusEnd').click();document.querySelector('#focusClose').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length"),1);
 // Icon-only Tiny mode: restore preferred compact, preserve artwork ratio and earned progress.
 await run("document.querySelector('#desktopFloat').click()");await waitMode('horizontal');
 const prior=await run("JSON.parse(localStorage.getItem('miguru-v1'))");
 await run("document.querySelector('#desktopCollapse').click()");await waitMode('icon');
 assert.ok(win.getBounds().width<=80&&win.getBounds().height<=80,'Icon footprint');
 assert.equal(win.isAlwaysOnTop(),true);assert.equal(win.isResizable(),false);
 assert.equal(await run("getComputedStyle(document.querySelector('#desktopChrome')).display"),'none');
 assert.equal(await run("getComputedStyle(document.querySelector('#stats')).display"),'none');
 assert.equal(await run("getComputedStyle(document.querySelector('.bubble')).display"),'none');
 assert.equal(await run("getComputedStyle(document.body).backgroundColor"),'rgba(0, 0, 0, 0)');
 async function iconFit(){
  const fit=await run("(()=>{const art=document.querySelector('#petArt'),r=art.getBoundingClientRect();return {w:r.width,h:r.height,x:r.x,y:r.y,right:r.right,bottom:r.bottom,viewportW:innerWidth,viewportH:innerHeight,source:art.getAttribute('src')}})()");
  assert.ok(Math.abs(fit.w/fit.h-4/3)<.04,'Preserved artwork ratio: '+JSON.stringify(fit));
  assert.ok(fit.x>=-1&&fit.y>=-1&&fit.right<=fit.viewportW+1&&fit.bottom<=fit.viewportH+1,'Icon artwork fits: '+JSON.stringify(fit));
  assert.equal(fit.source,'assets/cat.svg');
 }
 await iconFit();
 for(const scale of [75,85,115,125,150,100]){await run("miguruDesktop.setScale("+scale+")");await waitViewport();await iconFit()}
 await run("miguruDesktop.setPinned(false)");assert.equal(win.isAlwaysOnTop(),false);await run("miguruDesktop.setPinned(true)");assert.equal(win.isAlwaysOnTop(),true);
 win.setPosition(area.x+40,area.y+40);await new Promise(r=>setTimeout(r,450));
 const iconBounds=win.getBounds();assert.equal(iconBounds.x,area.x+40);assert.equal(iconBounds.y,area.y+40);
 await run("document.querySelector('#pet').click()");await waitMode('horizontal');
 assert.equal(win.getBounds().x,iconBounds.x);assert.equal(win.getBounds().y,iconBounds.y);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).affection"),prior.affection);
 await run("document.querySelector('#desktopCollapse').click()");await waitMode('icon');
 await run("miguruDesktop.resetPosition()");await waitViewport();const recovered=win.getBounds();assert.ok(recovered.x>=area.x&&recovered.y>=area.y&&recovered.x+recovered.width<=area.x+area.width&&recovered.y+recovered.height<=area.y+area.height);
 await win.loadURL(wc.getURL());await ready();await waitMode('icon');await iconFit();
 // Exercise the real scheduling UI and commitment check with a controlled renderer clock.
 win.show();
 await run("document.querySelector('#pet').click()");await waitMode('horizontal');await run("document.querySelector('#desktopExpand').click()");await waitMode('full');
 await run("(()=>{const target=new Date(Date.now()+120000);window.__smokeQuizTime=target.getTime();document.querySelector('#settings').click();document.querySelector('#commitTime').value=String(target.getHours()).padStart(2,'0')+':'+String(target.getMinutes()).padStart(2,'0');document.querySelector('#addCommit').click();document.querySelector('#settingsClose').click()})()");
 assert.ok(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.times.length>0"));
 await run("document.querySelector('#desktopFloat').click()");await waitMode('horizontal');await run("document.querySelector('#desktopCollapse').click()");await waitMode('icon');
 await run("(()=>{const RealDate=Date,target=window.__smokeQuizTime;window.__smokeRealDate=RealDate;window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[target]))}static now(){return target}}})()");
 win.hide();await new Promise(r=>setTimeout(r,300));win.show();
 for(let i=0;i<350;i++){if((await run("miguruDesktop.getState()")).quizAlert)break;await new Promise(r=>setTimeout(r,100))}
 assert.equal((await run("miguruDesktop.getState()")).quizAlert,true,await run("JSON.stringify({hidden:document.hidden,save:JSON.parse(localStorage.getItem('miguru-v1')).rewards.pending,focus:JSON.parse(localStorage.getItem('miguru-v1')).focus.active,quiet:JSON.parse(localStorage.getItem('miguru-v1')).quiet,invite:document.querySelector('#quizCard').className})"));
 if(process.platform==='win32')assert.equal((await run("miguruDesktop.getState()")).overlayApplied,true,'Windows accepted native overlay call');
 assert.equal(await run("document.querySelector('#tinyQuizDot').hidden"),false);
 assert.match(await run("document.querySelector('#pet').getAttribute('aria-label')"),/quiz invitation pending/);
 assert.equal((await run("miguruDesktop.getState()")).mode,'icon','Invitation does not expand icon');
 await run("document.querySelector('#pet').click()");await waitMode('horizontal');
 assert.equal(await run("document.querySelector('#desktopStudy').textContent"),'Quiz ready');
 await run("document.querySelector('#desktopStudy').click()");await waitMode('full');
 assert.equal(await run("document.querySelector('#quizCard').classList.contains('invitation')"),true);
 await run("Array.from(document.querySelector('#quizActions').children).find(b=>b.textContent==='Maybe later').click();window.Date=window.__smokeRealDate;delete window.__smokeRealDate;delete window.__smokeQuizTime");
 for(let i=0;i<30;i++){if(!(await run("miguruDesktop.getState()")).quizAlert)break;await new Promise(r=>setTimeout(r,100))}
 assert.equal((await run("miguruDesktop.getState()")).quizAlert,false);assert.equal((await run("miguruDesktop.getState()")).overlayApplied,false);
 assert.equal(await run("document.querySelector('#tinyQuizDot').hidden"),true);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length"),prior.rewards.owned.length);
 console.log('Icon geometry, aspect ratio, collapse/restore, pin, position, reload and quiz alert lifecycle passed');

 // Integration: bundled local examples exercise the real file input and the same device-local library.
 await waitMode('full');
 await run("document.querySelector('#settings').click();document.querySelector('#modManager').open=true");
 assert.match(await run("document.querySelector('#modManager .edition-status').textContent"),/Development access/);
 const savedBefore=await run("JSON.parse(localStorage.getItem('miguru-v1'))");
 async function install(name,id){
  const result=await run("fetch('examples/"+name+".json').then(async r=>({status:r.status,body:await r.text()})).catch(e=>({error:String(e)}))");assert.equal(result.status,200,JSON.stringify(result));const body=result.body;
  JSON.parse(body);
  const injected=await run("(()=>{try{const input=document.querySelector('#modFile'),dt=new DataTransfer();dt.items.add(new File(["+JSON.stringify(body)+"],"+JSON.stringify(name+'.json')+",{type:'application/json'}));input.files=dt.files;input.dispatchEvent(new Event('change'));return 'ok'}catch(e){return String(e)}})()");assert.equal(injected,'ok');
  for(let i=0;i<80;i++){if(await run("Array.from(document.querySelectorAll('#modList .mod-entry')).some(e=>e.dataset.pack==="+JSON.stringify(id)+")"))return;await new Promise(r=>setTimeout(r,50))}
  throw Error('Native pack install failed '+id+': '+await run("document.querySelector('#modStatus').textContent"));
 }
 console.log('Starting native mod example installation');await install('workshop-garden','miguru.workshop-garden');
 assert.equal(await run("document.querySelector('[data-pack=\"miguru.workshop-garden\"]').dataset.active"),'false');
 console.log('Workshop dependency inactive as expected');await install('moon-garden','miguru.example');
 assert.equal(await run("document.querySelector('[data-pack=\"miguru.workshop-garden\"]').dataset.active"),'true');
 await install('star-sprout','miguru.sprout');await install('starlight-friend','miguru.starlight');await install('soft-sparkle','miguru.sparkle');await install('garden-study','miguru.garden');
 assert.equal(await run("document.querySelectorAll('#modList .mod-entry[data-active=true]').length"),6);console.log('Six bundled examples active');
 await run("document.querySelector('#themeChoices [data-palette=\"miguru.example:moon-garden\"]').click();document.querySelector('#appearanceChoices [data-form=\"miguru.sprout:sprout\"]').click();const x=document.querySelector('#cosmeticChoices select[data-slot=head]');x.value='miguru.sprout:star-pin';x.dispatchEvent(new Event('change'));document.querySelector('#settingsClose').click()");
 for(let i=0;i<50;i++){if(await run("document.querySelector('#petArt').naturalWidth===44"))break;await new Promise(r=>setTimeout(r,50))}
 assert.equal(await run("document.querySelector('#petArt').naturalWidth"),44);
 assert.equal(await run("document.documentElement.dataset.theme"),'miguru.example:moon-garden');
 await run("document.querySelector('#profileOpen').click();document.querySelector('#profileEdit').click();for(const [id,value] of [['profilePersonality','miguru.starlight:dreamer'],['profileDialogue','miguru.starlight:stargazer'],['soundPack','miguru.sparkle:soft-chimes'],['animationPack','miguru.sparkle:soft-bounce'],['roomPack','miguru.garden:little-garden']]){const x=document.getElementById(id);x.value=value;x.dispatchEvent(new Event('change'))}document.querySelector('#profileSave').click()");
 for(let i=0;i<50;i++){if(await run("document.querySelector('#roomDecor').naturalWidth===64"))break;await new Promise(r=>setTimeout(r,50))}
 assert.equal(await run("document.querySelector('#roomDecor').naturalWidth"),64);
 const studyFocusBefore=await run("JSON.parse(localStorage.getItem('miguru-v1')).studyFocus");
 await run("document.querySelector('#practiceOpen').click()");
 assert.equal(await run("document.querySelector('#practiceDialog').open"),true);
 if(await run("!document.querySelector('#studioShowAll').hidden"))await run("document.querySelector('#studioShowAll').click()");
 assert.ok(await run("!!document.querySelector('#practiceModes [data-deck=\\\"miguru.garden:garden-words\\\"]')"),'Community deck available in all activities');
 await run("document.querySelector('#practiceModes [data-deck=\"miguru.garden:garden-words\"]').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).studyFocus"),studyFocusBefore,'Temporary browse does not change saved study focus');
 assert.equal(await run("document.querySelector('#communityJapanese').textContent"),'花');
 await run("document.querySelector('#communityReveal').click()");assert.equal(await run("document.querySelector('#communityEnglish').textContent"),'flower');
 await run("document.querySelector('#practiceClose').click()");
 await run("document.querySelector('#desktopFloat').click()");await waitMode('horizontal');
 await run("document.querySelector('#desktopCollapse').click()");await waitMode('icon');
 assert.equal(await run("getComputedStyle(document.querySelector('#roomDecor')).display"),'none');
 const ratio=await run("(()=>{const r=document.querySelector('#petArt').getBoundingClientRect();return r.width/r.height})()");
 assert.ok(Math.abs(ratio-4/3)<.04,'Mod art preserves icon proportions');
 assert.equal(await run("document.querySelector('#petArt').naturalWidth"),44);
 await win.loadURL(wc.getURL());await ready();await waitMode('icon');
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).appearance"),'miguru.sprout:sprout');
 await run("document.querySelector('#pet').click()");await waitMode('horizontal');await run("document.querySelector('#desktopExpand').click()");await waitMode('full');
 await run("document.querySelector('#settings').click();document.querySelector('#modManager').open=true;const x=document.querySelector('#modSafeMode');x.checked=true;x.dispatchEvent(new Event('change'))");
 assert.equal(await run("document.querySelectorAll('#modList .mod-entry[data-active=true]').length"),0);
 assert.equal(await run("document.querySelector('#petArt').getAttribute('src')"),'assets/miguru.svg');
 assert.equal(await run("document.querySelector('#roomDecor').hidden"),true);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).appearance"),'miguru.sprout:sprout');
 await run("(()=>{const x=document.querySelector('#modSafeMode');x.checked=false;x.dispatchEvent(new Event('change'));document.querySelector('#settingsClose').click()})()");
 assert.equal(await run("document.querySelectorAll('#modList .mod-entry[data-active=true]').length"),6);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).profile.id"),savedBefore.profile.id);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.balance"),savedBefore.rewards.balance);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length"),savedBefore.rewards.owned.length);
 console.log('Native six example packs, all mod categories, dependency activation, Tiny art, fallback, save isolation and reload passed');
 const native=await run("miguruDesktop.getState()");
 assert.equal(native.startupAvailable,false,'Smoke profile cannot change Windows startup');
 if(native.trayAvailable){await run("miguruDesktop.setCloseToTray(true)");assert.equal((await run("miguruDesktop.getState()")).closeToTray,true);win.show();win.close();assert.equal(win.isDestroyed(),false);assert.equal(win.isVisible(),false);win.show();await run("miguruDesktop.setCloseToTray(false)")}

}
module.exports={runDesktopSmoke};
