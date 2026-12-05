// Platform boundary: the web adapter owns local storage, not study logic.
// Native and sync implementations must retain the same portable save payload.
export const SAVE_KEY='miguru-v1';
export function createLocalSaveStore(storage){
 return {
   read(){try{const raw=storage().getItem(SAVE_KEY);if(raw===null||raw==='')return {};const parsed=JSON.parse(raw);return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{}}catch{return {}}},
   write(state){try{storage().setItem(SAVE_KEY,JSON.stringify(state));return true}catch{return false}},
   backup(state){return JSON.stringify({format:'miguru',version:1,state},null,2)}
 };
}
