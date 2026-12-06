const path=require('node:path');
const PUBLIC_FILES=new Set(['index.html','conversation-ui.js','conversation.js','daily-word.js','grammar-notebook.js','grammar.js','kanji-notebook.js','kanji.js','learning-path-ui.js','learning-path.js','listening-audio.js','listening-ui.js','listening.js','name-generator.js','personal-notebook.js','personal-words.js','study-focus.js','weekly-recap.js','style.css','app.js','dialogue.js','learning.js','words.js','notebook.js','rewards.js','friendship.js','behavior.js','statistics.js','achievements.js','appearance.js','effects.js','practice.js','storage.js','focus.js','profile.js','personality.js','themes.js','content-registry.js','platform-state.js','assets/miguru.svg','assets/cat.svg','assets/chibi.svg','theme-mods.js','cosmetic-assets.js','behavior-mods.js','media-mods.js','study-room-mods.js','workshop-packaging.js','edition-policy.js','examples/moon-garden.json','examples/star-sprout.json','examples/starlight-friend.json','examples/soft-sparkle.json','examples/garden-study.json','examples/workshop-garden.json']);
const APP_URL='miguru://app/index.html';
function resolveAsset(url,root){
 try{const u=new URL(url);if(u.protocol!=='miguru:'||u.host!=='app'||u.username||u.password)return null;
 const name=decodeURIComponent(u.pathname).replace(/^\//,'')||'index.html';
 return PUBLIC_FILES.has(name)?path.join(root,...name.split('/')):null;
 }catch{return null}
}
function isAppPage(url){try{const u=new URL(url);return u.protocol==='miguru:'&&u.host==='app'&&u.pathname==='/index.html'&&!u.username&&!u.password}catch{return false}}
function isExternalAsk(url){try{const u=new URL(url);return u.origin==='https://chatgpt.com'&&u.pathname==='/'&&!u.username&&!u.password}catch{return false}}
module.exports={PUBLIC_FILES,APP_URL,resolveAsset,isAppPage,isExternalAsk};
