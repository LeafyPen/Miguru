const assert=require('node:assert/strict');
(async()=>{
const {createLocalSaveStore,SAVE_KEY,BACKUP_KEY,BACKUP_INTERVAL,BACKUP_LIMIT}=await import('../storage.js');
let time=100000000,failKey=null;const map=new Map();const storage=()=>({getItem:k=>map.get(k)??null,setItem(k,v){if(k===failKey)throw Error('quota');map.set(k,v)}});
const store=createLocalSaveStore(storage,()=>time),state=n=>({learning:{},ownerName:'Player',n});
assert.deepEqual(store.read(),{});assert.ok(store.write(state(1)));assert.ok(store.write(state(2)));assert.equal(store.backups()[0].state.n,1);
assert.ok(store.write(state(3)));assert.equal(store.backups().length,1);
for(let n=4;n<=8;n++){time+=BACKUP_INTERVAL;assert.ok(store.write(state(n)))}
assert.equal(store.backups().length,BACKUP_LIMIT);assert.equal(store.backups()[0].state.n,7);
assert.ok(store.replace(state(20)));assert.equal(store.backups()[0].state.n,8);
assert.equal(JSON.parse(store.backup(state(20))).version,1);
failKey=BACKUP_KEY;assert.ok(store.write(state(21)));assert.equal(store.replace(state(22)),false);assert.equal(JSON.parse(map.get(SAVE_KEY)).n,21);
failKey=null;assert.ok(store.replace(state(22)));assert.equal(store.backups()[0].state.n,21);
const history=map.get(BACKUP_KEY);map.set(SAVE_KEY,'{broken');const reopened=createLocalSaveStore(storage,()=>time);
assert.deepEqual(reopened.read(),{});assert.ok(reopened.blocked());assert.equal(reopened.write(state(0)),false);assert.equal(map.get(SAVE_KEY),'{broken');assert.equal(map.get(BACKUP_KEY),history);assert.equal(reopened.raw(),'{broken');
assert.ok(reopened.replace(reopened.backups()[0].state));assert.equal(reopened.blocked(),false);assert.equal(JSON.parse(map.get(SAVE_KEY)).n,21);
map.set(SAVE_KEY,'[]');assert.equal(reopened.write(state(0)),false);assert.equal(map.get(SAVE_KEY),'[]');
assert.ok(reopened.replace(state(30)));map.set(BACKUP_KEY,'bad');time+=BACKUP_INTERVAL;assert.ok(reopened.write(state(31)));assert.match(reopened.warning(),/unavailable/);assert.equal(map.get(BACKUP_KEY),'bad');assert.equal(reopened.replace(state(32)),false);
console.log('Save recovery: bounded history, replacement, corruption, storage failure and fallback passed');
})().catch(e=>{console.error(e);process.exitCode=1});
