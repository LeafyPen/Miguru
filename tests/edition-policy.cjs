const assert=require('node:assert/strict');
(async()=>{
 const {editionCapabilities}=await import('../edition-policy.js');
 let count=0;
 const statuses=['verified-owned','verified-not-owned','unverified',undefined,null,true,'owned'];
 for(const full of statuses)for(const officialAddon of statuses){
  const x=editionCapabilities({full,officialAddon});
  const ownsFull=full==='verified-owned';
  assert.equal(x.classicFeatures,true);
  assert.equal(x.browseCommunity,true);
  assert.equal(x.browseOfficial,true);
  assert.equal(x.communityInstall,ownsFull);
  assert.equal(x.communityUse,ownsFull);
  assert.equal(x.officialPurchaseEligible,ownsFull);
  assert.equal(x.officialUse,ownsFull&&officialAddon==='verified-owned');
  assert.ok(Object.isFrozen(x));count+=8;
 }
 for(const data of [undefined,null,{},false,'full',{edition:'full',purchased:true,modsEnabled:true}]){
  const x=editionCapabilities(data);
  assert.equal(x.communityUse,false);assert.equal(x.officialUse,false);count+=2;
 }
 console.log(count+' future edition policy assertions passed (not a live entitlement gate)');
})().catch(e=>{console.error(e);process.exitCode=1});
