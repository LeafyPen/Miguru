const {contextBridge,ipcRenderer}=require('electron');
const invoke=(action,value)=>ipcRenderer.invoke('miguru:desktop',action,value);
contextBridge.exposeInMainWorld('miguruDesktop',Object.freeze({
 getState:()=>invoke('get'),setMode:mode=>invoke('mode',mode),setTransparent:value=>invoke('transparent',value),setScale:value=>invoke('scale',value),setPinned:value=>invoke('pin',value),setCloseToTray:value=>invoke('closeToTray',value),setStartup:value=>invoke('startup',value),hide:()=>invoke('hide'),minimize:()=>invoke('minimize'),quit:()=>invoke('quit'),
 onState:callback=>{ipcRenderer.on('miguru:state',(_,value)=>callback(value))},
 onRequest:callback=>{ipcRenderer.on('miguru:request',(_,value)=>callback(value))}
}));
