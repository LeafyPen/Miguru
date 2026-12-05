# Phase 8C — Classic and Full design review (approval pending)

## Confirmed user direction
- Classic remains a complete Japanese-learning companion, retaining classic built-in customization, the existing in-game shop and treasure chests.
- Full paid access unlocks mod downloads/installation and expanded customization. Exact boundaries, price, platforms and licensing still require user approval.
- Classic has a visible but gentle way to discover the mod store. Do not make upgrades a major part of normal play. No home banners, Tiny/compact ads, repeated upsell popups or interference with learning, shop, treasure chests or earned rewards.
- Review the Settings placement and appearance of both editions, purchase status and upgrade journey before implementation.

## Existing implementation audit
Web main v0.9.20 places Mods & Workshop first in Settings. It exposes local JSON installation, library/safe mode, examples, compatibility and dependency metadata, and portable export. Steam Workshop publishing/subscriptions and an actual storefront are not connected. Mod selections also appear in Theme Studio, Appearance, Profile and Practice studio. Native Beta 4 is a separate Beta 3-derived candidate and has not integrated these newer web features.

## Proposed UI (not yet approved)
Keep Theme Studio, Appearance, and other ordinary settings prominent. Move the mod entry toward the end of Settings near optional content, rather than first. Use the same ordinary disclosure-row design for both editions: “Custom content & mods”. Classic secondary text: “Discover more ways to personalise Miguru.” Expanded row: small edition status (“Classic edition”), short non-pressuring description, “Explore mod store” text action, optional “About Full access” link. Full expanded row: small status (“Full access unlocked”), “Explore mod store”, “Manage installed mods”, library count, local installation and safe mode/repair/export. Provide status and restore purchase in the relevant edition/account settings if available. No checkout or network behavior in the design prototype. Store is separate from the existing in-game points shop. Do not show price tags on ordinary built-in choices. For existing mod selections after loss of access, propose preserving the IDs/files and using a safe built-in fallback until access returns; never delete progress or quietly charge. This is a proposal, not an entitlement change.

## Decision gate
1. Feature boundary: all existing built-in forms, earned accessories, themes/styles, personality sliders, naming, learning, focus, achievements, shop/chests retained in Classic? What about user-recorded voice clips and other existing non-mod personal customization? Is all community mod activation/creation/install/export paid, or only discovery/download/install and expanded customization?
2. Purchase model: one-time Full upgrade or another model? Price and currency? Should each individual mod be free, paid or both? Are workshop items included with the Full unlock?
3. Distribution: Steam-only first, or standalone Windows and mobile/web too? One entitlement across platforms or separate purchases? No assumption of universal purchase portability.
4. Offline: should verified ownership permit indefinite offline use or time-limited verification? What should happen if license verification is unavailable? Preserve saved selections, no progress loss.
5. Existing users: should already installed local mods remain usable (grandfathered), or be preserved but inactive in Classic? Preserve mod library/selected IDs even if inactive; migration, legacy saves and entitlement transitions must be tested.
6. UI: approve Settings placement/copy, subtle store discoverability, purchase status/restore location, and whether browsing is free before buying.

No production UI, payment, account, pricing, entitlement or store changes until the decisions are approved. Continue non-commercial native integration separately if user requests it. All proposed choices may be revised.
