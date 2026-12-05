const {app,BrowserWindow,Menu,protocol,net,session,shell}=require('electron');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const {APP_URL,resolveAsset,isAppPage,isExternalAsk}=require('./policy.cjs');
const smoke=process.argv.includes('--smoke-test');
const testMode=smoke||process.argv.includes('--test-mode');
app.setName('Miguru');
if(smoke){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miguru-alpha-test-'));app.setPath('userData',dir);app.setPath('sessionData',dir)}
protocol.registerSchemesAsPrivileged([{scheme:'miguru',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
let win=null;
const locked=app.requestSingleInstanceLock();
if(!locked)app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.show();win.focus()}});
 app.whenReady().then(async()=>{
   protocol.handle('miguru',async req=>{
     const file=resolveAsset(req.url,app.getAppPath());if(!file||req.method!=='GET')return new Response('Not found',{status:404});
     const response=await net.fetch(pathToFileURL(file).href);
     const headers=new Headers(response.headers);
     headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'; form-action 'self'");
     return new Response(response.body,{status:response.status,headers});
   });
   session.defaultSession.setPermissionRequestHandler((contents,permission,cb)=>cb(isAppPage(contents.getURL())&&permission==='clipboard-sanitized-write'));
   session.defaultSession.setPermissionCheckHandler((contents,permission,origin)=>permission==='clipboard-sanitized-write'&&origin==='miguru://app');
   win=new BrowserWindow({title:'Miguru — Desktop Alpha 1',width:520,height:840,minWidth:340,minHeight:480,show:false,backgroundColor:'#eef5fc',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,spellcheck:false}});
   win.webContents.setWindowOpenHandler(({url})=>{if(isExternalAsk(url))shell.openExternal(url).catch(()=>{});return {action:'deny'}});
   win.webContents.on('will-navigate',(event,url)=>{if(!isAppPage(url))event.preventDefault()});
   win.webContents.on('will-redirect',(event,url)=>{if(!isAppPage(url))event.preventDefault()});
   win.webContents.on('will-attach-webview',event=>event.preventDefault());
   win.on('close',()=>session.defaultSession.flushStorageData());
   win.on('closed',()=>{win=null});
   Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Miguru',submenu:[{label:'Reload',role:'reload'},{label:'Exit',role:'quit'}]},{label:'View',submenu:[{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'}]}]));
   win.once('ready-to-show',()=>{if(!smoke)win?.show()});
   await win.loadURL(APP_URL+(testMode?'?test=1':''));
   if(smoke){try{await require('./smoke.cjs').runDesktopSmoke(win);console.log('Desktop smoke checks passed');app.exit(0)}catch(e){console.error(e);app.exit(1)}}
 }).catch(e=>{console.error(e);app.exit(1)});
 app.on('window-all-closed',()=>app.quit());
}
