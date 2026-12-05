const assert=require('node:assert/strict');
async function runDesktopSmoke(win){
 const wc=win.webContents;
 const run=source=>wc.executeJavaScript(source,true);
 async function ready(){
  for(let i=0;i<60;i++){if(await run("document.querySelectorAll('#appearanceChoices button').length===3"))return;await new Promise(r=>setTimeout(r,100))}
  throw Error('Renderer startup did not complete');
 }
 await ready();
 assert.equal(await run("typeof require"),'undefined','Node integration disabled');
 assert.equal(await run("typeof process"),'undefined','Node process not exposed');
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
 assert.equal(await run("fetch('miguru://app/app.js?v=099').then(r=>r.status)"),200);
}
module.exports={runDesktopSmoke};
