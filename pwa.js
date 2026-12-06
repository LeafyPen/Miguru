import {createLanguagePreferenceStore} from './language-catalog.js?v=0951';
import {createLocaleRuntime} from './locale-runtime.js?v=0970';
const t=createLocaleRuntime(createLanguagePreferenceStore(()=>localStorage).read()).translator.t;
// Optional web-only installation; never registers a worker on the native desktop origin.
const panel=document.getElementById('mobileInstallPanel'),status=document.getElementById('mobileOfflineStatus'),install=document.getElementById('mobileInstall'),help=document.getElementById('mobileInstallHelp');
let promptEvent=null,registration=null,failed=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function renderInstall(){
 const controlled=!!navigator.serviceWorker?.controller;
 status.textContent=t(failed?'pwa.failed':controlled?(navigator.onLine?'pwa.ready':'pwa.offline'):'pwa.preparing');
 if(registration?.waiting)status.textContent+=t('pwa.update');
 install.hidden=!promptEvent||standalone();
 help.textContent=t(standalone()?'pwa.installed':'pwa.installHelp');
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
