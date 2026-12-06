// Keep this list and cache revision in step with every web release.
// A complete cache is installed atomically. Waiting updates activate only after old clients close.
const ROOT=new URL(self.registration.scope);
const PREFIX='miguru-shell:'+ROOT.pathname+':';
const CACHE=PREFIX+'mobile-73';
const SHELL=['index.html','explanation-runtime.js?v=0970','locale-runtime.js?v=0979','locale-runtime.js?v=0978','locale-runtime.js?v=0977','locale-runtime.js?v=0976','locale-runtime.js?v=0975','locale-runtime.js?v=0974','language-catalog.js?v=0951','localization.js?v=0979','localization.js?v=0978','localization.js?v=0977','localization.js?v=0976','localization.js?v=0975','localization.js?v=0974','localization.js?v=0970','localization.js?v=0964','localization.js?v=0963','localization.js?v=0956','localization.js?v=0952','localization.js?v=0951','localization.js?v=0950','study-focus.js?v=0932','weekly-recap.js?v=0932','learning-path.js?v=0970','learning-path-ui.js?v=0970','conversation.js?v=0932','conversation-ui.js?v=0955','listening.js?v=0932','listening-ui.js?v=0956','listening-audio.js?v=0932','grammar.js?v=0932','grammar-notebook.js?v=0963','daily-word.js?v=0932','kanji.js?v=0932','kanji-notebook.js?v=0963','personal-words.js?v=0932','personal-notebook.js?v=0963','style.css?v=0979','app.js?v=0979','music.js?v=0974','daily-activities.js?v=0975','name-generator.js?v=0933','dialogue.js?v=092','dialogue.js?v=0958','learning.js?v=0970','notebook.js?v=0970','words.js?v=0970','rewards.js?v=0976','rewards.js?v=0972','rewards.js?v=0932','rewards.js?v=068','friendship.js?v=0910','behavior.js?v=0964','statistics.js?v=0970','achievements.js?v=0970','appearance.js?v=097','effects.js?v=0932','practice.js?v=0970','storage.js?v=0950','focus.js?v=0910','profile.js?v=0979','profile.js?v=0978','profile.js?v=0932','personality.js?v=0932','themes.js?v=0915','themes.js?v=0979','themes.js?v=0950','theme-mods.js?v=0970','examples/moon-garden.json','examples/star-sprout.json','examples/starlight-friend.json','behavior-mods.js?v=0932','media-mods.js?v=0932','study-room-mods.js?v=0932','workshop-packaging.js?v=0932','examples/workshop-garden.json','examples/garden-study.json','examples/soft-sparkle.json','cosmetic-assets.js?v=0932','content-registry.js?v=0970','platform-state.js?v=0974','pwa.js?v=14','manifest.webmanifest','assets/miguru.svg','assets/cat.svg','assets/chibi.svg','assets/app-icon.svg'];
const urls=SHELL.map(file=>new URL(file,ROOT).href);
const known=new Set(urls),index=new URL('index.html',ROOT).href;
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);try{await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))}catch(error){await caches.delete(CACHE);throw error}})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const u=new URL(req.url);if(u.origin!==ROOT.origin)return;
 if(req.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===new URL('index.html',ROOT).pathname)){
   event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(index))||fetch(req)})());return;
 }
 if(!known.has(u.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(req))||fetch(req)})());
});
