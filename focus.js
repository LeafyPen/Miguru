// Focus sessions are optional, wall-clock timed and separate from study.
export const FOCUS_LIMITS={work:[5,120],rest:[1,30]};
const bounded=(n,min,max,fallback)=>Number.isFinite(n)?Math.max(min,Math.min(max,Math.floor(n))):fallback;
export function normalizeFocus(raw,now=Date.now()){
 const f={work:bounded(raw?.work,5,120,25),rest:bounded(raw?.rest,1,30,5),sessions:bounded(raw?.sessions,0,1000000,0),minutes:bounded(raw?.minutes,0,120000000,0),active:null};
 const a=raw?.active;
 if(a&&['work','rest','quiet'].includes(a.kind)&&Number.isFinite(a.started)&&a.started>=0&&a.started<=now){
   if(a.kind==='quiet')f.active={kind:'quiet',started:a.started,end:null,minutes:0};
   else if(Number.isInteger(a.minutes)&&a.minutes>=FOCUS_LIMITS[a.kind][0]&&a.minutes<=FOCUS_LIMITS[a.kind][1]&&a.end===a.started+a.minutes*60000)f.active={kind:a.kind,started:a.started,end:a.end,minutes:a.minutes};
 }
 return f;
}
export function startFocus(f,kind,now=Date.now()){
 if(f.active||!['work','rest','quiet'].includes(kind))return false;
 const minutes=kind==='quiet'?0:f[kind];
 f.active={kind,started:now,end:kind==='quiet'?null:now+minutes*60000,minutes};return true;
}
export function stopFocus(f){if(!f.active)return false;f.active=null;return true}
export function focusRemaining(f,now=Date.now()){return f.active?.end==null?null:Math.max(0,Math.ceil((f.active.end-now)/1000))}
export function finishFocus(f,now=Date.now()){
 const a=f.active;if(!a||a.end===null||now<a.end)return null;
 f.active=null;
 if(a.kind==='work'){f.sessions=Math.min(1000000,f.sessions+1);f.minutes=Math.min(120000000,f.minutes+a.minutes)}
 return a;
}
