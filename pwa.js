// Optional web-only installation; never registers a worker on the native desktop origin.
const panel=document.getElementById('mobileInstallPanel'),status=document.getElementById('mobileOfflineStatus'),install=document.getElementById('mobileInstall'),help=document.getElementById('mobileInstallHelp');
let promptEvent=null,registration=null,failed=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function renderInstall(){
 const controlled=!!navigator.serviceWorker?.controller;
 status.textContent=failed?'Offline setup unavailable; your local save is unchanged.':controlled?(navigator.onLine?'Ready for offline play on this device.':'Offline · playing from saved app files.'):'Preparing offline files; keep this page open online until ready.';
 if(registration?.waiting)status.textContent+=' Update ready; close all Miguru windows and reopen when convenient.';
 install.hidden=!promptEvent||standalone();
 help.textContent=standalone()?'Installed on this device. Progress remains local until cloud sync is implemented.':'To install, use your browser’s Add to Home Screen or Install app command. On iPhone, use Safari’s Share menu. Automatic cross-device sync is not available yet.';
}
if(panel&&['https:','http:'].includes(location.protocol)&&'serviceWorker' in navigator&&window.isSecureContext){
 panel.hidden=false;
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;renderInstall()});
 window.addEventListener('appinstalled',()=>{promptEvent=null;renderInstall()});
 window.addEventListener('online',renderInstall);window.addEventListener('offline',renderInstall);
 navigator.serviceWorker.addEventListener('controllerchange',renderInstall);
 install.onclick=async()=>{if(!promptEvent)return;const event=promptEvent;promptEvent=null;try{await event.prompt();await event.userChoice}catch{}renderInstall()};
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>{
   registration=r;renderInstall();
   r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',renderInstall));
 }).catch(()=>{failed=true;renderInstall()});
 renderInstall();
}
