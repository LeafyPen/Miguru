// Future entitlement policy only; NOT a Steam verifier or a live gate.
// Input facts must come from a trusted platform adapter, never from save data,
// mod manifests, URL parameters or a user-selectable edition preference.
// Unknown or unverified ownership grants no paid capabilities.
export function editionCapabilities(ownership){
 const facts=ownership&&typeof ownership==='object'?ownership:{};
 const full=facts.full==='verified-owned';
 const official=full&&facts.officialAddon==='verified-owned';
 return Object.freeze({
  classicFeatures:true,
  browseCommunity:true,
  browseOfficial:true,
  communityInstall:full,
  communityUse:full,
  officialPurchaseEligible:full,
  officialUse:official
 });
}
