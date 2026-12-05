# Miguru
A cute Japanese learning virtual pet with adaptive quizzes, spoken dialogue and daily companionship.

## Mobile companion preview (installable web app)
Open Miguru online once. In Settings > Mobile and offline, wait for the ready message. Use the browser's Install app or Add to Home Screen command (on iPhone, Safari Share > Add to Home Screen). The app shell and all current local gameplay assets are cached, so subsequent launches can work without internet. Japanese speech depends on device voices; Ask Miguru requires internet. Device/browser support for installation varies, and the first mobile icon uses placeholder SVG artwork. Save data remains local to that browser or installed app; export backups regularly. Mobile browsers may clear cached/site data. Transfer the existing JSON export manually between desktop and mobile; importing replaces the target save after confirmation, not a merge. No account, network synchronisation or native app-store listing yet.

The offline worker serves one complete cached shell version. When an updated worker is ready, close all Miguru tabs/windows and reopen. For every web release, update sw.js cache revision and the full list of versioned shell assets, including transitive imports. Never cache external destinations or user save contents. Browser QA exercises offline navigation under the /Miguru/ subpath and checks touch interaction and persisted rewards.

## Windows Beta 5 integrated candidate
This branch combines web v0.9.21 with the Beta 4 Electron shell. It keeps the original miguru://app origin, miguru-v1 gameplay save, local desktop preferences and isolated miguru-mods-v1 library. Native build includes six bundled examples and the Settings > Custom content & mods entry. Development installs remain available; no actual Steam access, purchase or licensing implementation. The older Beta 4 build and web main remain separate.

Tiny icon: click to restore compact, drag to reposition, and collapse from compact. Quiz invitations set a red indicator and Windows taskbar overlay where supported. Custom forms retain their intrinsic aspect ratio; room decorations are hidden in Tiny mode. Always-on-top and reset position remain in desktop settings and tray.

For Windows x64 development, run `npm install`, `npm test`, `node tests/desktop-policy.cjs`, `npm run test:desktop`, then `npm run build:win`. Inno Setup 6 builds the unsigned installer. Do not distribute a new candidate until source, portable and installed smoke tests pass. See Actions for status; physical drag, native audio, DPI/multi-monitor and taskbar visual checks remain manual. Export a save before testing an upgrade. Browser/mobile data does not automatically sync; install mods separately on each device.
