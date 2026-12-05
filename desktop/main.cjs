const {app,BrowserWindow,Menu,protocol,net,session,shell,ipcMain,Tray,nativeImage,screen}=require('electron');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {APP_URL,resolveAsset,isAppPage,isExternalAsk}=require('./policy.cjs');
const {MODES,normalizePrefs,clampBounds,iconDragTarget,preferenceStore}=require('./preferences.cjs');
const smoke=process.argv.includes('--smoke-test'),testMode=smoke||process.argv.includes('--test-mode');
app.setName('Miguru');app.setAppUserModelId('com.miguru.desktop');
if(smoke){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miguru-beta-test-'));app.setPath('userData',dir);app.setPath('sessionData',dir)}
protocol.registerSchemesAsPrivileged([{scheme:'miguru',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
let win=null,tray=null,prefs,store,quitting=false,changing=false,positionTimer,ready=false,iconDrag=null,quizAlert=false,overlayApplied=false;
const locked=app.requestSingleInstanceLock();
function startupEnabled(){return process.platform==='win32'&&app.isPackaged&&!smoke&&app.getLoginItemSettings({path:process.execPath}).openAtLogin}
function snapshot(){return {mode:prefs.mode,preferredCompact:prefs.preferredCompact,transparent:prefs.transparent,scale:prefs.scale,pinned:prefs.pinned,closeToTray:prefs.closeToTray,trayAvailable:!!tray,startupAvailable:process.platform==='win32'&&app.isPackaged&&!smoke,startup:startupEnabled(),quizAlert,overlayApplied,saved:true}}
function publish(){if(win&&!win.isDestroyed()&&ready)win.webContents.send('miguru:state',snapshot())}
function persist(){return store.write(prefs)}
function remember(){if(win&&!win.isDestroyed()&&!win.isMinimized()&&!changing){prefs[prefs.mode]=win.getBounds();persist()}}
function areaFor(saved){return saved?screen.getDisplayMatching(saved).workArea:screen.getPrimaryDisplay().workArea}
function applyMode(mode){
 if(!win||!MODES.includes(mode))return;
 clearTimeout(positionTimer);iconDrag=null;remember();const previous=prefs.mode,previousBounds=win.getBounds();changing=true;prefs.mode=mode;if(mode==='compact'||mode==='horizontal')prefs.preferredCompact=mode;
 const anchor=mode==='icon'&&previous!=='icon'||previous==='icon'&&(mode==='compact'||mode==='horizontal');
 const saved=anchor?{...previousBounds,...(prefs[mode]||{}),x:previousBounds.x,y:previousBounds.y}:prefs[mode],b=clampBounds(saved,areaFor(saved),mode,prefs.scale);
 // Unlock the previous mode first: Windows may restore its saved tracking limits when resizability changes.
 win.setResizable(true);win.setMinimumSize(1,1);win.setMaximumSize(10000,10000);win.setBounds(b);
 // Some Windows versions apply size limits after the frame style changes. Reassert the requested geometry before locking.
 win.setSize(b.width,b.height);win.setPosition(b.x,b.y);
 win.setMinimumSize(Math.min(b.width,mode==='full'?540:b.width),Math.min(b.height,mode==='full'?480:b.height));const nominal=require('./preferences.cjs').SIZES[mode];win.webContents.setZoomFactor(mode==='full'?prefs.scale/100:Math.min(prefs.scale/100,b.width/nominal.width,b.height/nominal.height));
 win.setResizable(mode==='full');win.setAlwaysOnTop(mode!=='full'&&prefs.pinned);
 changing=false;prefs[mode]=b;persist();refreshTray();publish();
}
function updateQuizOverlay(){
 overlayApplied=false;if(!win||win.isDestroyed()||process.platform!=='win32')return;
 // A small transparent BGRA bitmap; no renderer-supplied image or text.
 try{if(!quizAlert){win.setOverlayIcon(null,'');return}
  const size=16,bitmap=Buffer.alloc(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const d=Math.hypot(x-7.5,y-7.5),i=(y*size+x)*4;if(d<=7){bitmap[i]=d>5.5?255:70;bitmap[i+1]=d>5.5?255:65;bitmap[i+2]=d>5.5?255:228;bitmap[i+3]=255}}
  win.setOverlayIcon(nativeImage.createFromBitmap(bitmap,{width:size,height:size,scaleFactor:1}),'Japanese quiz invitation pending');overlayApplied=true;
 }catch(e){console.warn('Taskbar overlay unavailable:',e.message)}
}
function show(){if(win){if(win.isMinimized())win.restore();win.show();win.focus();updateQuizOverlay()}}
function dragIcon(action){
 if(prefs.mode!=='icon'){iconDrag=null;return {dragged:false}}
 const cursor=screen.getCursorScreenPoint();
 if(action==='iconDragStart'){iconDrag={start:cursor,origin:win.getBounds(),dragged:false};return {dragged:false}}
 if(!iconDrag)return {dragged:false,cancelled:true};
 const d=iconDrag;
 if(action!=='iconDragCancel'){
  const area=screen.getDisplayNearestPoint(cursor).workArea,target=iconDragTarget(d.origin,d.start,cursor,area,d.dragged?0:5);
  if(target){d.dragged=true;win.setPosition(Math.round(target.x),Math.round(target.y));}
 }
 const result={dragged:d.dragged};
 if(action==='iconDragEnd'||action==='iconDragCancel'){iconDrag=null;remember()}
 return result;
}
function resetPosition(){iconDrag=null;prefs[prefs.mode]=null;const b=clampBounds(null,screen.getPrimaryDisplay().workArea,prefs.mode,prefs.scale);win.setPosition(b.x,b.y);remember();publish()}
function requestMode(mode){show();if(ready)win.webContents.send('miguru:request',mode)}
function quit(){quitting=true;remember();app.quit()}
function refreshTray(){
 if(!tray)return;
 tray.setContextMenu(Menu.buildFromTemplate([
 {label:'Open Miguru',click:()=>requestMode('full')},
 {label:'Tiny icon',click:()=>requestMode('icon')},
 {label:'Mini panel (legacy Tiny)',click:()=>requestMode('tiny')},
 {label:'Portrait companion',click:()=>requestMode('compact')},
 {label:'Horizontal companion',click:()=>requestMode('horizontal')},
 {label:'Always on top (floating)',type:'checkbox',checked:prefs.pinned,click:item=>{prefs.pinned=item.checked;win?.setAlwaysOnTop(prefs.mode!=='full'&&prefs.pinned);persist();publish();refreshTray()}},
 {label:'Reset window position',click:resetPosition},{type:'separator'},{label:'Hide Miguru',click:()=>win?.hide()},{label:'Quit Miguru',click:quit}
 ]));
}
if(!locked)app.quit();
else{
 app.on('second-instance',show);
 app.on('before-quit',()=>{quitting=true;remember()});
 app.whenReady().then(async()=>{
   store=preferenceStore(path.join(app.getPath('userData'),'desktop-preferences.json'));prefs=store.read();
   protocol.handle('miguru',async req=>{
     const file=resolveAsset(req.url,app.getAppPath());if(!file||req.method!=='GET')return new Response('Not found',{status:404});
     const response=await net.fetch(pathToFileURL(file).href);const headers=new Headers(response.headers);
     headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'; form-action 'self'");
     return new Response(response.body,{status:response.status,headers});
   });
   session.defaultSession.setPermissionRequestHandler((contents,permission,cb)=>cb(isAppPage(contents.getURL())&&permission==='clipboard-sanitized-write'));
   session.defaultSession.setPermissionCheckHandler((contents,permission,origin)=>permission==='clipboard-sanitized-write'&&origin==='miguru://app');
   win=new BrowserWindow({title:'Miguru — Desktop Beta 4 candidate',width:900,height:650,frame:false,transparent:true,backgroundColor:'#00000000',show:false,webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,spellcheck:false}});
   try{
     const png='iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAA/0lEQVR4nO2WvQ3CQAyFDWINGjoKxqHOABkAZYKIATJAasahoKNhEKgsHRf/XhwFpHsNBT6/zy+nxABVVStrU3Locnu8uf+u56Orp7lYMp0DoxZQxqfDnq2/P18uEBEgNZdMLTAcxHYp8/wc9whJgAhzKwSbQIS5pc8EACmjzHOIPAUxgVzj0IfWTQCk6bGp1lyqo1JwJbCE/gegabuv37l1bgBPU2udGwDAfgmLAPB9TX1QIoR90++CO4Gm7dgpx6F3xU8CWFPIIbToqekBAHbaIeqlhFOmptLk0jDsPhD1RdR2AvYOpMWll9KykPz2SqaBaApZSr0w3rW8anV9AD4thpb79FIHAAAAAElFTkSuQmCC';
     const appIcon=nativeImage.createFromBuffer(Buffer.from(png,'base64'));win.setIcon(appIcon);tray=new Tray(appIcon);tray.setToolTip('Miguru');tray.on('double-click',()=>requestMode('full'));refreshTray();
   }catch(e){console.warn('Tray unavailable',e.message);tray=null;prefs.closeToTray=false}
   ipcMain.handle('miguru:desktop',(event,action,value)=>{
     if(event.sender!==win?.webContents||!event.senderFrame||event.senderFrame!==win.webContents.mainFrame||!isAppPage(event.senderFrame.url))throw Error('Unauthorized desktop request');
     if(action==='get')return snapshot();
     if(['iconDragStart','iconDragMove','iconDragEnd','iconDragCancel'].includes(action))return dragIcon(action);
     if(action==='quizAlert'&&typeof value==='boolean'){quizAlert=value;updateQuizOverlay();return snapshot()}
     if(action==='resetPosition'){resetPosition();return snapshot()}
     if(action==='mode'&&MODES.includes(value))applyMode(value);
     else if(action==='transparent'&&typeof value==='boolean'){prefs.transparent=value;persist()}
     else if(action==='scale'&&[75,85,100,115,125,150].includes(value)){prefs.scale=value;applyMode(prefs.mode)}
     else if(action==='pin'&&typeof value==='boolean'){prefs.pinned=value;win.setAlwaysOnTop(prefs.mode!=='full'&&value);persist();refreshTray()}
     else if(action==='closeToTray'&&typeof value==='boolean'){prefs.closeToTray=!!tray&&value;persist()}
     else if(action==='startup'&&typeof value==='boolean'&&process.platform==='win32'&&app.isPackaged&&!smoke){app.setLoginItemSettings({openAtLogin:value,path:process.execPath,args:[],name:'Miguru'})}
     else if(action==='minimize')win.minimize();
     else if(action==='hide'){if(tray)win.hide();else win.minimize()}
     else if(action==='quit'){quit();return null}
     else throw Error('Invalid desktop action');
     publish();return snapshot();
   });
   win.webContents.setWindowOpenHandler(({url})=>{if(isExternalAsk(url))shell.openExternal(url).catch(()=>{});return {action:'deny'}});
   win.webContents.on('will-navigate',(event,url)=>{if(!isAppPage(url))event.preventDefault()});
   win.webContents.on('will-redirect',(event,url)=>{if(!isAppPage(url))event.preventDefault()});
   win.webContents.on('will-attach-webview',event=>event.preventDefault());
   win.webContents.on('did-start-loading',()=>{ready=false;iconDrag=null;quizAlert=false;updateQuizOverlay()});
   win.on('show',updateQuizOverlay);win.on('restore',updateQuizOverlay);win.on('blur',()=>{iconDrag=null});
   win.webContents.on('did-finish-load',()=>{ready=true;publish()});
   win.on('close',event=>{remember();session.defaultSession.flushStorageData();if(!quitting&&prefs.closeToTray&&tray){event.preventDefault();win.hide()}});
   win.on('closed',()=>{win=null});
   const schedulePosition=()=>{if(!changing){clearTimeout(positionTimer);positionTimer=setTimeout(remember,250)}};
   win.on('move',schedulePosition);win.on('resize',schedulePosition);
   screen.on('display-removed',()=>applyMode(prefs.mode));screen.on('display-metrics-changed',()=>applyMode(prefs.mode));
   Menu.setApplicationMenu(null);
   // Start with saved mode and positions, without overwriting remembered full bounds.
   changing=true;const initial=clampBounds(prefs[prefs.mode],areaFor(prefs[prefs.mode]),prefs.mode,prefs.scale);win.setBounds(initial);changing=false;applyMode(prefs.mode);
   win.once('ready-to-show',()=>{if(!smoke)win?.show()});
   await win.loadURL(APP_URL+(testMode?'?test=1':''));
   if(smoke){try{await require('./smoke.cjs').runDesktopSmoke(win);console.log('Desktop beta 4 candidate smoke checks passed');app.exit(0)}catch(e){console.error(e);app.exit(1)}}
 }).catch(e=>{console.error(e);app.exit(1)});
 app.on('window-all-closed',()=>{tray?.destroy();app.quit()});
}
