const assert=require('node:assert/strict');
async function runDesktopSmoke(win){
 const wc=win.webContents;const {screen}=require('electron');const fs=require('node:fs'),path=require('node:path');
 const run=source=>wc.executeJavaScript(source,true);
 async function ready(){
  for(let i=0;i<60;i++){if(await run("document.querySelectorAll('#appearanceChoices button').length===3"))return;await new Promise(r=>setTimeout(r,100))}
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
 await run("document.querySelector('#shopOpen').click();document.querySelector('#chestOpen').click();document.querySelector('#revealSkip').click();document.querySelector('#revealContinue').click()");
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.pendingReveal"),null);
 assert.equal(await run("JSON.parse(localStorage.getItem('miguru-v1')).rewards.owned.length"),1);
 assert.equal(await run("fetch('miguru://app/desktop/main.cjs').then(r=>r.status)"),404);
 assert.equal(await run("fetch('miguru://app/package.json').then(r=>r.status)"),404);
 assert.equal(await run("fetch('miguru://app/app.js?v=100b2').then(r=>r.status)"),200);
 assert.equal(await run("fetch('miguru://app/desktop/preload.cjs').then(r=>r.status)"),404);
 await run("document.querySelector('#shopClose').click()");
 const fullBounds=win.getBounds();
 async function waitMode(mode){for(let i=0;i<50;i++){if(await run("document.querySelector('#homeLayout').dataset.desktopMode")==mode)return;await new Promise(r=>setTimeout(r,100))}throw Error('Mode did not change: '+mode)}
 await run("document.querySelector('#desktopFloat').click()");await waitMode('compact');
 assert.equal(win.isAlwaysOnTop(),true,'Floating defaults pinned');
 assert.equal(win.isResizable(),false);
 assert.equal(await run("getComputedStyle(document.body).backgroundColor"),'rgba(0, 0, 0, 0)');
 assert.equal(await run("getComputedStyle(document.querySelector('#stats')).display"),'none');
 assert.equal(await run("getComputedStyle(document.querySelector('#desktopCompactTools')).display"),'flex');
 const compactBounds=win.getBounds();
 assert.ok(compactBounds.width<=320&&compactBounds.height<=370);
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
 const native=await run("miguruDesktop.getState()");
 assert.equal(native.startupAvailable,false,'Smoke profile cannot change Windows startup');
 if(native.trayAvailable){await run("miguruDesktop.setCloseToTray(true)");assert.equal((await run("miguruDesktop.getState()")).closeToTray,true);win.show();win.close();assert.equal(win.isDestroyed(),false);assert.equal(win.isVisible(),false);win.show();await run("miguruDesktop.setCloseToTray(false)")}

}
module.exports={runDesktopSmoke};
