// Original, low-level ambient loop synthesized locally. No network, external audio or autoplay.
export function normalizeMusic(s){
 s.musicEnabled=s.musicEnabled===true;
 s.musicVolume=Number.isFinite(s.musicVolume)?Math.max(0,Math.min(1,s.musicVolume)):.25;
}
export function ambientLoop(){
 const rate=12000,beat=.75,beats=16,n=rate*beat*beats,buffer=new Uint8Array(44+n*2),view=new DataView(buffer.buffer);
 const tag=(offset,s)=>{for(let i=0;i<s.length;i++)buffer[offset+i]=s.charCodeAt(i)};
 tag(0,'RIFF');view.setUint32(4,buffer.length-8,true);tag(8,'WAVE');tag(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);tag(36,'data');view.setUint32(40,n*2,true);
 const melody=[72,76,79,76,74,77,81,77,71,74,79,74,72,76,77,76],bass=[48,53,55,48];
 const hz=note=>440*2**((note-69)/12);
 for(let i=0;i<n;i++){
  const t=i/rate,b=Math.floor(t/beat),u=t-b*beat,v=t-Math.floor(b/4)*4*beat;
  const env=Math.min(1,u/.045)*Math.max(0,1-u/beat)**1.6;
  const lowEnv=Math.min(1,v/.12)*Math.max(0,1-v/(4*beat))**1.4;
  const tone=Math.sin(2*Math.PI*hz(melody[b])*u)+.16*Math.sin(4*Math.PI*hz(melody[b])*u);
  const low=Math.sin(2*Math.PI*hz(bass[Math.floor(b/4)])*v);
  const edge=Math.min(1,t/.04,(beats*beat-t)/.06);
  view.setInt16(44+i*2,Math.round(32767*edge*(.12*env*tone+.045*lowEnv*low)),true);
 }
 let bytes='';for(let i=0;i<buffer.length;i+=8192)bytes+=String.fromCharCode(...buffer.subarray(i,i+8192));
 return 'data:audio/wav;base64,'+btoa(bytes);
}
export function createBackgroundMusic(AudioClass,onStatus=()=>{}){
 let audio=null,armed=false,desired=false,revision=0,status='off';
 const report=s=>{status=s;onStatus(s)};
 function pause(s){desired=false;revision++;try{audio?.pause()}catch{}report(s)}
 function update({enabled,volume,visible=true},start=false){
  if(!enabled){armed=false;pause('off');return}
  if(start)armed=true;
  if(!visible){pause('hidden');return}
  if(!(volume>0)){pause('muted');return}
  if(!armed){pause('ready');return}
  if(!AudioClass){pause('unavailable');return}
  try{
   if(!audio){audio=new AudioClass(ambientLoop());audio.loop=true;audio.preload='none';audio.onerror=()=>{armed=false;pause('unavailable')}}
   audio.volume=Math.max(0,Math.min(1,volume));
   if(desired)return;
   desired=true;const ticket=++revision;report('starting');
   const failed=()=>{if(ticket===revision){armed=false;pause('unavailable')}};
   const pending=audio.play();
   if(typeof pending?.then==='function')pending.then(()=>{if(ticket===revision&&desired)report('playing')},failed);
   else {pending?.catch?.(failed);if(ticket===revision&&desired)report('playing')}
  }catch{armed=false;pause('unavailable')}
 }
 return {update,stop:()=>{armed=false;pause('off')},status:()=>status};
}
