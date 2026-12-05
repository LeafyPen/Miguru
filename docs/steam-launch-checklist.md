# Steam launch preparation and acceptance checklist

Status: draft, not published. The verified Windows Beta 5 build is a development candidate, not a Steam release. No Steam credentials or IDs are needed to review this file.

## Draft store description

Short description:
Miguru is a Japanese-learning desktop companion. Practise kana and vocabulary, build a friendship with your little companion, collect treasures and personalise its appearance as you study.

About:
Make Japanese practice part of your everyday routine with Miguru. Study at your own pace with adaptive quizzes, review familiar characters, and discover new words. Your companion can sit beside your work in a compact window or as a tiny desktop icon. Take a break, use focus mode, or explore optional practice activities.

Classic is planned to retain learning, friendship, built-in customisation, the in-game points shop and treasure chests. Full is planned as a one-time unlock for free community mods. Optional official developer add-ons are separate Steam purchases requiring Full. Do not advertise Workshop or DLC as available until actual integration and review pass.

Japanese speech availability depends on installed voices. Saves are currently local; do not claim cloud sync, native mobile apps, certified learning outcomes or universal offline ownership verification. Temporary art, final supported Windows requirements and commercial copy require review.

## Account-independent preparation
- [x] Verified Windows Beta 5 portable and installer tests (run 47524026898).
- [x] Local Steam preview and Workshop validation tests on Linux and Windows.
- [x] Actual portable package preview inventory: 118 files (run 47525047123).
- [ ] Replace placeholder artwork with approved final assets.
- [ ] Capture authentic screenshots of the actual dashboard, learning, collection, compact and Tiny layouts on a physical Windows PC. No invented gameplay imagery.
- [ ] Prepare capsule/library artwork, icons and trailer; check current official asset dimensions/rules before production.
- [ ] Determine actual supported Windows versions and minimum/recommended specifications from physical tests.
- [ ] Review accessibility, audio, privacy description, third-party notices and ownership of all art/audio/content.
- [ ] Verify native upgrade and backup/restore with a copy of an existing save, never the only copy.
- [ ] Agree final Full and add-on pricing, legacy mod activation and offline/revocation policy.

## Steamworks account-dependent gates
- [ ] Developer onboarding, agreements, payment/tax identity and assigned IDs. Owner completes private account steps; never place credentials or sensitive onboarding data in repository.
- [ ] Confirm free base Classic + Full DLC architecture and separate official DLCs. Configure actual packages and private test access.
- [ ] Integrate supported SDK in native main process, validate app identity and current user, use DLC ownership/installation checks and expose only narrowly scoped IPC. Test absent client, offline, account switches, refunded/revoked licenses and wrong IDs. Do not treat local save or Workshop metadata as proof of ownership.
- [ ] Connect free ready-to-use Workshop discovery/subscriptions and validation of installed content, preserve safe-mode and library state; test subscribe, update, unsubscribe, missing dependencies and invalid items. No paid community mods.
- [ ] Verify actual SteamPipe preview logs with assigned IDs; then upload privately only with authorization. Existing VDF tool generates Preview=1, no SetLive. No live upload in local tests.
- [ ] Prepare store page and assets, complete Steam review and required timing, conduct private Steam testing before release. Check current Steam Direct terms when onboarding.

## Acceptance matrix (manual Steam QA; not yet run)

| Scenario | Expected behavior |
|---|---|
| Classic, no Full | Built-in features available; optional browse; no community install/use |
| Verified Full | Community mods free; no separately paid add-on granted without its own entitlement |
| Verified Full + one official DLC | Only that purchased official DLC becomes eligible |
| Official DLC without Full | No official add-on activation; clearly explain prerequisite without disrupting core gameplay |
| Full unavailable or revoked | Safe built-in fallback; preserve saves and library/selected IDs; offline and grandfathering policy still to resolve |
| Steam account switch | Re-evaluate facts for current account; no previous user's ownership carried over |
| Workshop missing dependency or invalid update | Retain stored selection and existing valid data; show clear status, no arbitrary code |
| Native Tiny/compact after content change | Maintain proportions, drag/click, focus, pinning and pending quiz alerts |

No live purchase tests, account creation, release date or publication are authorized by this document.

## Official references (reviewed December 2026)
- Steam Direct: https://partner.steamgames.com/steamdirect
- Onboarding: https://partner.steamgames.com/doc/gettingstarted/onboarding
- DLC: https://partner.steamgames.com/doc/store/application/dlc
- Ready-to-use Workshop: https://partner.steamgames.com/doc/features/workshop/readytouse
- Store graphical assets: https://partner.steamgames.com/doc/store/assets/standard
- Library assets: https://partner.steamgames.com/doc/store/assets/libraryassets
