const assert=require('node:assert/strict');
(async()=>{
 const {normalizeRewards,normalizeFreeChest,claimFreeChest,freeChestStatus,openPurchasedChest,finishReveal,ITEMS}=await import('../rewards.js');
 const now=new Date(2026,11,6,12),day='2026-12-06',activity={day,completed:['quiz','talk','word']};
 let r=normalizeRewards({balance:0});assert.equal(freeChestStatus(r,activity,now).daily,true);
 assert.ok(claimFreeChest(r,{day,completed:['quiz','quiz','quiz']},now).error);
 r.freeChest=normalizeFreeChest(null,true);
 assert.ok(claimFreeChest(r,activity,now,()=>0).item);assert.equal(r.balance,0);assert.equal(r.freeChest.welcomeAvailable,false);
 const id=r.pendingReveal.id;r=normalizeRewards(JSON.parse(JSON.stringify(r)));assert.equal(r.pendingReveal.id,id);assert.ok(claimFreeChest(r,activity,now).error);
 openPurchasedChest(r);finishReveal(r);assert.ok(claimFreeChest(r,activity,now,()=>0).item);assert.equal(r.freeChest.claimedDay,day);
 openPurchasedChest(r);finishReveal(r);assert.ok(claimFreeChest(r,activity,now).error);assert.equal(r.owned.length,2);
 assert.ok(claimFreeChest(r,{...activity,day:'2026-12-05'},new Date(2026,11,5)).error);
 assert.ok(claimFreeChest(r,{...activity,day:'2026-12-07'},new Date(2026,11,7),()=>0).item);
 assert.equal(normalizeFreeChest(null,false).welcomeAvailable,false);
 assert.ok(claimFreeChest(normalizeRewards({owned:ITEMS.map(i=>i.id),freeChest:{version:1,welcomeAvailable:true}}),activity,now).error);
 console.log('Free chest claims, no charge, persistence, daily limits and clock rollback passed');
})().catch(e=>{console.error(e);process.exitCode=1});
